import * as SQLite from 'expo-sqlite';
import type { OfflineSyncRepository, OutboxMutation } from './contracts';

const DB_NAME = 'i2_universe_offline.db';

export class SqliteDurableOutbox implements OfflineSyncRepository {
  private dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = (async () => {
        const db = await SQLite.openDatabaseAsync(DB_NAME);
        await db.execAsync(`
          PRAGMA journal_mode = WAL;
          CREATE TABLE IF NOT EXISTS sync_outbox (
            id TEXT PRIMARY KEY NOT NULL,
            entity_type TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            operation TEXT NOT NULL,
            payload_json TEXT NOT NULL,
            version INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            retry_count INTEGER NOT NULL DEFAULT 0,
            next_retry_at TEXT NOT NULL,
            created_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS kv_cache (
            cache_key TEXT PRIMARY KEY NOT NULL,
            payload_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
        `);
        return db;
      })();
    }
    return this.dbPromise;
  }

  async enqueue(
    mutation: Omit<OutboxMutation, 'status' | 'retryCount' | 'nextRetryAt' | 'createdAt'>
  ): Promise<void> {
    const db = await this.getDb();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT OR REPLACE INTO sync_outbox
        (id, entity_type, entity_id, operation, payload_json, version, status, retry_count, next_retry_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)`,
      mutation.id,
      mutation.entityType,
      mutation.entityId,
      mutation.operation,
      mutation.payloadJson,
      mutation.version,
      now,
      now
    );
  }

  async getPending(): Promise<OutboxMutation[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      id: string;
      entity_type: string;
      entity_id: string;
      operation: 'upsert' | 'delete';
      payload_json: string;
      version: number;
      status: OutboxMutation['status'];
      retry_count: number;
      next_retry_at: string;
      created_at: string;
    }>(`SELECT * FROM sync_outbox WHERE status IN ('pending', 'failed') ORDER BY created_at ASC`);

    return rows.map((r) => ({
      id: r.id,
      entityType: r.entity_type,
      entityId: r.entity_id,
      operation: r.operation,
      payloadJson: r.payload_json,
      version: r.version,
      status: r.status,
      retryCount: r.retry_count,
      nextRetryAt: r.next_retry_at,
      createdAt: r.created_at,
    }));
  }

  async flushOutbox(sender?: (m: OutboxMutation) => Promise<void>): Promise<{ flushed: number; failed: number }> {
    const db = await this.getDb();
    const pending = await this.getPending();
    const nowMs = Date.now();
    let flushed = 0;
    let failed = 0;

    for (const item of pending) {
      if (Date.parse(item.nextRetryAt) > nowMs) continue;
      try {
        if (sender) {
          await sender(item);
        }
        await db.runAsync(`DELETE FROM sync_outbox WHERE id = ?`, item.id);
        flushed += 1;
      } catch {
        const nextRetryCount = item.retryCount + 1;
        const backoffMs = Math.min(300_000, 1000 * 2 ** nextRetryCount);
        const nextRetryAt = new Date(Date.now() + backoffMs).toISOString();
        await db.runAsync(
          `UPDATE sync_outbox SET status = 'failed', retry_count = ?, next_retry_at = ? WHERE id = ?`,
          nextRetryCount,
          nextRetryAt,
          item.id
        );
        failed += 1;
      }
    }
    return { flushed, failed };
  }
}

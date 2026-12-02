import type {
  ConflictStrategy,
  OfflineSyncEngine,
  OutboxMutation,
  SyncDiagnostics,
} from '../contracts/repositories.ts';

const OUTBOX_KEY = 'i2_durable_outbox_v2';
const CACHE_PREFIX = 'i2_perm_cache_v2:';
const META_KEY = 'i2_sync_meta_v2';

export function generateStableId(prefix = 'i2'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function resolveRecordConflict<T extends { updatedAt?: string; version?: number }>(
  local: T,
  remote: T,
  strategy: ConflictStrategy = 'last_write_wins'
): T {
  if (strategy === 'owner_authoritative') {
    return remote;
  }
  const localVer = Number(local.version ?? 0);
  const remoteVer = Number(remote.version ?? 0);
  if (strategy === 'field_merge') {
    const newer =
      remoteVer > localVer ||
      (remoteVer === localVer && Date.parse(remote.updatedAt ?? '') >= Date.parse(local.updatedAt ?? ''))
        ? remote
        : local;
    const older = newer === remote ? local : remote;
    return {
      ...older,
      ...newer,
      version: Math.max(localVer, remoteVer) + 1,
    };
  }
  // last_write_wins
  const localTs = Date.parse(local.updatedAt ?? '1970-01-01T00:00:00Z');
  const remoteTs = Date.parse(remote.updatedAt ?? '1970-01-01T00:00:00Z');
  if (remoteVer > localVer) return remote;
  if (localVer > remoteVer) return local;
  return remoteTs >= localTs ? remote : local;
}

export function computeRetryDelayMs(retryCount: number): number {
  // Bounded exponential backoff: 2s, 4s, 8s, 16s, 32s, max 120s
  const base = 2000 * Math.pow(2, Math.min(retryCount, 6));
  return Math.min(base, 120_000);
}

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export class WebDurableOfflineSyncEngine implements OfflineSyncEngine {
  private memOutbox: OutboxMutation[] = [];

  private loadQueue(): OutboxMutation[] {
    if (typeof localStorage === 'undefined') return this.memOutbox;
    return readStorageJson<OutboxMutation[]>(OUTBOX_KEY, []);
  }

  private saveQueue(queue: OutboxMutation[]): void {
    this.memOutbox = queue;
    writeStorageJson(OUTBOX_KEY, queue);
  }

  async enqueue<TPayload>(
    mutation: Omit<
      OutboxMutation<TPayload>,
      'id' | 'createdAt' | 'updatedAt' | 'status' | 'retryCount' | 'nextRetryAt' | 'lastError'
    >
  ): Promise<OutboxMutation<TPayload>> {
    const now = new Date().toISOString();
    const record: OutboxMutation<TPayload> = {
      ...mutation,
      id: generateStableId('mut'),
      createdAt: now,
      updatedAt: now,
      status: 'pending',
      retryCount: 0,
      nextRetryAt: null,
      lastError: null,
    };
    const queue = this.loadQueue();
    queue.push(record as OutboxMutation);
    this.saveQueue(queue);
    return record;
  }

  async flush(
    dispatcher: (mutation: OutboxMutation) => Promise<void>
  ): Promise<{ flushed: number; failed: number }> {
    const queue = this.loadQueue();
    if (queue.length === 0) return { flushed: 0, failed: 0 };

    const nowMs = Date.now();
    const nextQueue: OutboxMutation[] = [];
    let flushed = 0;
    let failed = 0;

    for (const item of queue) {
      if (item.nextRetryAt && Date.parse(item.nextRetryAt) > nowMs) {
        nextQueue.push(item);
        continue;
      }
      try {
        await dispatcher(item);
        flushed += 1;
      } catch (err) {
        failed += 1;
        const retries = item.retryCount + 1;
        nextQueue.push({
          ...item,
          status: retries >= 5 ? 'error' : 'retrying',
          retryCount: retries,
          nextRetryAt: new Date(nowMs + computeRetryDelayMs(retries)).toISOString(),
          lastError: err instanceof Error ? err.message : 'Sync failed',
          updatedAt: new Date().toISOString(),
        });
      }
    }

    this.saveQueue(nextQueue);
    if (flushed > 0) {
      writeStorageJson(META_KEY, { lastSuccessfulSyncAt: new Date().toISOString() });
    }
    return { flushed, failed };
  }

  async getQueue(): Promise<OutboxMutation[]> {
    return this.loadQueue();
  }

  async getDiagnostics(): Promise<SyncDiagnostics> {
    const q = this.loadQueue();
    const meta = readStorageJson<{ lastSuccessfulSyncAt: string | null }>(META_KEY, {
      lastSuccessfulSyncAt: null,
    });
    const online = typeof navigator === 'undefined' ? true : navigator.onLine;
    return {
      online,
      pendingCount: q.filter((x) => x.status === 'pending').length,
      retryingCount: q.filter((x) => x.status === 'retrying' || x.status === 'error').length,
      conflictCount: q.filter((x) => x.status === 'conflict').length,
      lastSuccessfulSyncAt: meta.lastSuccessfulSyncAt,
      driver: typeof localStorage !== 'undefined' ? 'web_local_indexed' : 'memory',
    };
  }

  resolveConflict<T extends { updatedAt?: string; version?: number }>(
    local: T,
    remote: T,
    strategy: ConflictStrategy
  ): T {
    return resolveRecordConflict(local, remote, strategy);
  }

  setCachedPartition(category: string, payload: unknown): void {
    writeStorageJson(`${CACHE_PREFIX}${category}`, {
      cachedAt: new Date().toISOString(),
      payload,
    });
  }

  getCachedPartition<T>(category: string): T | null {
    const entry = readStorageJson<{ cachedAt: string; payload: T } | null>(
      `${CACHE_PREFIX}${category}`,
      null
    );
    return entry ? entry.payload : null;
  }

  async clearPartitionOnConsentRevoked(category: string): Promise<void> {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(`${CACHE_PREFIX}${category}`);
      }
    } catch {
      // ignore
    }
  }
}

export const webSyncEngine = new WebDurableOfflineSyncEngine();

// ==================== PORTABLE ENCRYPTED BACKUP (AES-GCM + PBKDF2) ====================

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export interface EncryptedPortableBackupEnvelope {
  format: 'i2-universe-encrypted-backup';
  version: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-256-GCM';
  saltB64: string;
  ivB64: string;
  ciphertextB64: string;
  exportedAt: string;
}

export async function encryptPortableBackup(
  payload: unknown,
  passphrase: string
): Promise<EncryptedPortableBackupEnvelope> {
  if (!passphrase || passphrase.length < 6) {
    throw new Error('Passphrase must be at least 6 characters.');
  }
  const subtle = globalThis.crypto.subtle;
  const enc = new TextEncoder();
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const iterations = 120_000;

  const keyMaterial = await subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, [
    'deriveKey',
  ]);
  const aesKey = await subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const plaintext = enc.encode(JSON.stringify(payload));
  const ciphertext = await subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plaintext);

  return {
    format: 'i2-universe-encrypted-backup',
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations,
    cipher: 'AES-256-GCM',
    saltB64: toBase64(salt),
    ivB64: toBase64(iv),
    ciphertextB64: toBase64(new Uint8Array(ciphertext)),
    exportedAt: new Date().toISOString(),
  };
}

export async function decryptPortableBackup<T = Record<string, unknown>>(
  envelope: EncryptedPortableBackupEnvelope,
  passphrase: string
): Promise<T> {
  if (envelope.format !== 'i2-universe-encrypted-backup' || envelope.version !== 1) {
    throw new Error('Unsupported backup envelope.');
  }
  const subtle = globalThis.crypto.subtle;
  const enc = new TextEncoder();
  const salt = fromBase64(envelope.saltB64);
  const iv = fromBase64(envelope.ivB64);
  const ciphertext = fromBase64(envelope.ciphertextB64);

  const keyMaterial = await subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, [
    'deriveKey',
  ]);
  const aesKey = await subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: envelope.iterations || 120_000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const decrypted = await subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    aesKey,
    ciphertext as BufferSource
  );
  return JSON.parse(new TextDecoder().decode(decrypted)) as T;
}

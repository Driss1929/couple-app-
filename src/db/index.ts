import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

const getConnectionString = () =>
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.STORAGE_DATABASE_URL ||
  process.env.STORAGE_URL ||
  '';

export const isDatabaseConfigured = () =>
  Boolean(getConnectionString() || process.env.SQL_HOST);

export const createPool = () => {
  if (!global._postgresPool) {
    const connectionString = getConnectionString();
    try {
      global._postgresPool = connectionString
        ? new Pool({
            connectionString,
            ssl:
              connectionString.includes('localhost') ||
              connectionString.includes('127.0.0.1')
                ? false
                : { rejectUnauthorized: false },
            max: 10,
            connectionTimeoutMillis: 15000,
          })
        : new Pool({
            host: process.env.SQL_HOST,
            user: process.env.SQL_USER,
            password: process.env.SQL_PASSWORD,
            database: process.env.SQL_DB_NAME,
            max: 10,
            connectionTimeoutMillis: 15000,
          });

      global._postgresPool.on('error', (err) => {
        console.error('Unexpected error on idle SQL pool client:', err);
      });
    } catch {
      console.warn('[AI Studio] PostgreSQL pool not initialized — using in-memory store');
    }
  }
  return global._postgresPool;
};

const pool = createPool();

export const db = pool ? drizzle(pool, { schema }) : ({} as ReturnType<typeof drizzle<typeof schema>>);

export type DbOrTx = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Executes a callback inside a PostgreSQL transaction with transaction-local
 * Row-Level Security context (`app.current_user_id`), guaranteeing that PostgreSQL
 * RLS policies prevent unrevealed partner answers or future-locked secret letters
 * from ever leaving the database layer.
 */
export async function withUserRls<T>(
  userId: number,
  fn: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT set_config('app.current_user_id', ${String(userId)}, true)`
    );
    return fn(tx);
  });
}

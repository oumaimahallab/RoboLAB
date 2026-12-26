import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let cachedSql: NeonQueryFunction<false, false> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

/**
 * Returns true when a Neon PostgreSQL connection string is configured.
 */
export function isNeonConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && (url.startsWith("postgres://") || url.startsWith("postgresql://")));
}

/**
 * Returns a memoized Neon serverless SQL client.
 * Throws if DATABASE_URL is not configured.
 */
export function getNeonSql(): NeonQueryFunction<false, false> {
  if (!isNeonConfigured()) {
    throw new Error("DATABASE_URL (Neon PostgreSQL) is not configured.");
  }
  if (!cachedSql) {
    cachedSql = neon(process.env.DATABASE_URL!.trim());
  }
  return cachedSql;
}

/**
 * Ensures all required Neon PostgreSQL tables exist (idempotent, runs once per process).
 */
export async function ensureNeonSchema(): Promise<void> {
  if (!isNeonConfigured()) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getNeonSql();
      await sql`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          sort_order INT NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS categories (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          sort_order INT NOT NULL DEFAULT 0
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS brands (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          src TEXT NOT NULL,
          sort_order INT NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS rubriques (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS quotes (
          id TEXT PRIMARY KEY,
          quote_reference TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Nouveau',
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS contacts (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS site_kv (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts (created_at DESC)
      `;
    })().catch((err) => {
      // Allow retry on transient connection error
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

export async function getKv<T>(key: string): Promise<T | null> {
  await ensureNeonSchema();
  const sql = getNeonSql();
  const rows = await sql`SELECT value FROM site_kv WHERE key = ${key} LIMIT 1`;
  if (!rows || rows.length === 0) return null;
  return rows[0].value as T;
}

export async function setKv(key: string, value: unknown): Promise<void> {
  await ensureNeonSchema();
  const sql = getNeonSql();
  const serialized = JSON.stringify(value);
  await sql`
    INSERT INTO site_kv (key, value, updated_at)
    VALUES (${key}, ${serialized}::jsonb, NOW())
    ON CONFLICT (key)
    DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;
}

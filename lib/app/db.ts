import { Pool, type PoolClient } from "pg";

/**
 * Postgres persistence for the portal document.
 *
 * The whole portal state is one JSONB document, updated inside a transaction
 * that takes a row lock. That keeps every write atomic and serialised without
 * a schema migration for each new feature. Uploaded files still live on the
 * data volume; Postgres stores the metadata.
 */

const globalForDb = globalThis as unknown as {
  edzoroPool?: Pool;
  edzoroSchemaReady?: Promise<void>;
};

export function postgresEnabled() {
  return Boolean(process.env.DATABASE_URL);
}

function pool(): Pool {
  if (!globalForDb.edzoroPool) {
    globalForDb.edzoroPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalForDb.edzoroPool;
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function ensureStateTable(): Promise<void> {
  if (!globalForDb.edzoroSchemaReady) {
    globalForDb.edzoroSchemaReady = (async () => {
      let lastError: unknown;
      // The web container can start a moment before Postgres accepts
      // connections; retry briefly instead of failing the first request.
      for (let attempt = 0; attempt < 20; attempt += 1) {
        try {
          await pool().query(`
            CREATE TABLE IF NOT EXISTS app_state (
              id integer PRIMARY KEY,
              doc jsonb NOT NULL,
              updated_at timestamptz NOT NULL DEFAULT now()
            )
          `);
          return;
        } catch (error) {
          lastError = error;
          await sleep(500);
        }
      }
      globalForDb.edzoroSchemaReady = undefined;
      throw lastError;
    })();
  }
  return globalForDb.edzoroSchemaReady;
}

export async function readState(): Promise<unknown | null> {
  await ensureStateTable();
  const { rows } = await pool().query<{ doc: unknown }>(
    "SELECT doc FROM app_state WHERE id = 1",
  );
  return rows[0]?.doc ?? null;
}

/** Seeds the document only if the table is still empty; returns the winner. */
export async function initState(doc: unknown): Promise<unknown> {
  await ensureStateTable();
  const inserted = await pool().query<{ doc: unknown }>(
    `INSERT INTO app_state (id, doc, updated_at) VALUES (1, $1, now())
     ON CONFLICT (id) DO NOTHING
     RETURNING doc`,
    [doc],
  );
  if (inserted.rows[0]) return inserted.rows[0].doc;
  const { rows } = await pool().query<{ doc: unknown }>(
    "SELECT doc FROM app_state WHERE id = 1",
  );
  return rows[0]?.doc ?? doc;
}

export async function writeState(doc: unknown): Promise<void> {
  await ensureStateTable();
  await pool().query(
    `INSERT INTO app_state (id, doc, updated_at) VALUES (1, $1, now())
     ON CONFLICT (id) DO UPDATE SET doc = EXCLUDED.doc, updated_at = now()`,
    [doc],
  );
}

/**
 * Runs `fn` against the latest document while holding a row lock, then stores
 * the returned document. Concurrent writers are serialised, so two teachers
 * grading at the same moment cannot overwrite each other.
 */
export async function withStateLock<R>(
  fn: (state: unknown | null) => Promise<{ state: unknown; result: R }>,
): Promise<R> {
  await ensureStateTable();
  const client: PoolClient = await pool().connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<{ doc: unknown }>(
      "SELECT doc FROM app_state WHERE id = 1 FOR UPDATE",
    );
    const current = rows[0]?.doc ?? null;
    const { state, result } = await fn(current);
    await client.query(
      `INSERT INTO app_state (id, doc, updated_at) VALUES (1, $1, now())
       ON CONFLICT (id) DO UPDATE SET doc = EXCLUDED.doc, updated_at = now()`,
      [state],
    );
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

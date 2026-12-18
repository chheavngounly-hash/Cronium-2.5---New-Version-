import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';
import { config } from './config';

const { Pool } = pg;

// Return BIGINT/COUNT(*) values as numbers; our counts stay far below 2^53.
pg.types.setTypeParser(20, (value) => Number(value));

export const isEmbeddedDb = !config.databaseUrl;

const PGLITE_QUERY_OPTIONS = {
  parsers: {
    20: (value: string) => Number(value),
  },
};

function createEmbeddedPool(): pg.Pool {
  const dataDir = path.resolve(process.cwd(), '.data', 'pglite');
  let instancePromise: Promise<PGlite> | null = null;
  let closed = false;

  const getInstance = async (): Promise<PGlite> => {
    if (closed) {
      throw new Error('Embedded PostgreSQL database is closed.');
    }
    if (!instancePromise) {
      instancePromise = (async () => {
        fs.mkdirSync(path.dirname(dataDir), { recursive: true });
        const db = new PGlite(dataDir);
        await db.waitReady;
        return db;
      })().catch((err) => {
        instancePromise = null;
        throw err;
      });
    }
    return instancePromise;
  };

  // Serialize exclusive checkouts and top-level queries because PGlite runs on
  // a single PostgreSQL backend connection.
  let lockTail: Promise<void> = Promise.resolve();
  const acquireLock = (): Promise<() => void> => {
    let release!: () => void;
    const next = new Promise<void>((resolve) => {
      release = resolve;
    });
    const prev = lockTail;
    lockTail = prev.then(() => next);
    return prev.then(() => {
      let released = false;
      return () => {
        if (released) return;
        released = true;
        release();
      };
    });
  };

  const execute = async <T extends pg.QueryResultRow = any>(
    textOrConfig: string | pg.QueryConfig<any[]>,
    values?: any[]
  ): Promise<pg.QueryResult<T>> => {
    const db = await getInstance();
    const sql = typeof textOrConfig === 'string' ? textOrConfig : textOrConfig.text;
    const params = typeof textOrConfig === 'string' ? values : textOrConfig.values;

    if (params && params.length > 0) {
      const res = await db.query<T>(sql, params, PGLITE_QUERY_OPTIONS);
      return {
        rows: res.rows,
        rowCount: res.affectedRows ?? res.rows.length,
        command: '',
        oid: 0,
        fields: [],
      };
    }

    const results = await db.exec(sql, PGLITE_QUERY_OPTIONS);
    const last = results[results.length - 1];
    const rows = (last?.rows ?? []) as T[];
    return {
      rows,
      rowCount: last?.affectedRows ?? rows.length,
      command: '',
      oid: 0,
      fields: [],
    };
  };

  const embeddedPool = {
    async query<T extends pg.QueryResultRow = any>(
      textOrConfig: string | pg.QueryConfig<any[]>,
      values?: any[]
    ): Promise<pg.QueryResult<T>> {
      const release = await acquireLock();
      try {
        return await execute<T>(textOrConfig, values);
      } finally {
        release();
      }
    },

    async connect(): Promise<pg.PoolClient> {
      const releaseLock = await acquireLock();
      try {
        await getInstance();
      } catch (err) {
        releaseLock();
        throw err;
      }

      const client = {
        query<T extends pg.QueryResultRow = any>(
          textOrConfig: string | pg.QueryConfig<any[]>,
          values?: any[]
        ): Promise<pg.QueryResult<T>> {
          return execute<T>(textOrConfig, values);
        },
        release() {
          releaseLock();
        },
      };
      return client as unknown as pg.PoolClient;
    },

    async end(): Promise<void> {
      if (closed) return;
      closed = true;
      const pending = instancePromise;
      instancePromise = null;
      if (pending) {
        const db = await pending.catch(() => null);
        if (db) await db.close();
      }
    },

    on() {
      return embeddedPool;
    },
  };

  return embeddedPool as unknown as pg.Pool;
}

export const pool: pg.Pool = config.databaseUrl
  ? new Pool({
      connectionString: config.databaseUrl,
      ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined,
      max: Number(process.env.DATABASE_POOL_MAX) > 0 ? Number(process.env.DATABASE_POOL_MAX) : 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    })
  : createEmbeddedPool();

pool.on('error', (err) => {
  // An idle client errored (for example the database restarted). The pool
  // discards it; log so the problem is visible without crashing the process.
  console.error('[db] idle client error:', err.message);
});

export type Queryable = Pick<pg.PoolClient, 'query'>;

export async function query<T extends pg.QueryResultRow = any>(
  text: string,
  params: unknown[] = [],
  client: Queryable = pool
): Promise<T[]> {
  const result = await client.query<T>(text, params as any[]);
  return result.rows;
}

export async function queryOne<T extends pg.QueryResultRow = any>(
  text: string,
  params: unknown[] = [],
  client: Queryable = pool
): Promise<T | null> {
  const rows = await query<T>(text, params, client);
  return rows[0] ?? null;
}

/** Runs `fn` inside a transaction, rolling back if it throws. */
export async function withTransaction<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

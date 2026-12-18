import { Router, type Response } from 'express';
import pg from 'pg';
import { config } from './config';
import { requireAuth } from './auth';
import { pool, type Queryable } from './db';

/**
 * Server-sent events for live updates (new messages, reactions, read receipts).
 * Events travel through Postgres LISTEN/NOTIFY so every app instance delivers
 * them to its own connected browsers, even when several instances run.
 */
const CHANNEL = 'cronium_events';
const clients = new Map<string, Set<Response>>();
let listener: pg.Client | null = null;
let listenerReady: Promise<void> | null = null;

export interface RealtimeEvent {
  to: string[];
  type: string;
  data: unknown;
}

function deliver(evt: RealtimeEvent) {
  const payload = `event: ${evt.type}\ndata: ${JSON.stringify(evt.data)}\n\n`;
  for (const userId of evt.to) {
    for (const res of clients.get(userId) ?? []) {
      res.write(payload);
    }
  }
}

async function ensureListener(): Promise<void> {
  if (!config.databaseUrl) return;
  if (listenerReady) return listenerReady;
  listenerReady = (async () => {
    const client = new pg.Client({
      connectionString: config.databaseUrl,
      ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined,
    });
    client.on('notification', (msg) => {
      if (msg.channel !== CHANNEL || !msg.payload) return;
      try {
        deliver(JSON.parse(msg.payload));
      } catch {
        // ignore malformed payloads
      }
    });
    client.on('error', (err) => {
      console.error('[realtime] listener error, reconnecting:', err.message);
      listener = null;
      listenerReady = null;
      setTimeout(() => void ensureListener().catch(() => undefined), 2000);
    });
    await client.connect();
    await client.query(`LISTEN ${CHANNEL}`);
    listener = client;
  })().catch((err) => {
    listenerReady = null;
    throw err;
  });
  return listenerReady;
}

/** Publishes an event to the given users on every instance. Never throws. */
export async function publish(evt: RealtimeEvent, db: Queryable = pool): Promise<void> {
  if (evt.to.length === 0) return;
  if (!config.databaseUrl) {
    deliver(evt);
    return;
  }
  let payload = JSON.stringify(evt);
  // NOTIFY payloads are capped near 8 KB; large items are sent as a nudge
  // and the browser refetches.
  if (payload.length > 7500) {
    payload = JSON.stringify({ to: evt.to, type: `${evt.type}:refresh`, data: summarize(evt.data) });
  }
  try {
    await db.query('SELECT pg_notify($1, $2)', [CHANNEL, payload]);
  } catch (err) {
    console.error('[realtime] publish failed:', (err as Error).message);
  }
}

function summarize(data: unknown) {
  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    return { conversationId: d.conversationId, id: d.id };
  }
  return {};
}

export function realtimeRouter(): Router {
  const router = Router();
  router.get('/events', requireAuth, async (req, res) => {
    try {
      await ensureListener();
    } catch {
      res.status(503).json({ error: 'Live updates are unavailable right now.', code: 'unavailable' });
      return;
    }
    const userId = req.userId!;
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write('retry: 5000\n\n');
    let set = clients.get(userId);
    if (!set) {
      set = new Set();
      clients.set(userId, set);
    }
    set.add(res);
    const heartbeat = setInterval(() => res.write(': ping\n\n'), 25_000);
    req.on('close', () => {
      clearInterval(heartbeat);
      const s = clients.get(userId);
      s?.delete(res);
      if (s && s.size === 0) clients.delete(userId);
    });
  });
  return router;
}

export async function closeRealtime(): Promise<void> {
  for (const set of clients.values()) for (const res of set) res.end();
  clients.clear();
  if (listener) await listener.end().catch(() => undefined);
  listener = null;
  listenerReady = null;
}

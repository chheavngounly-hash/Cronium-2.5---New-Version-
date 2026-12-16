import { Router } from 'express';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth';
import { query, queryOne, withTransaction } from '../db';
import { asyncHandler, badRequest, forbidden, parse } from '../http';
import { newId } from '../ids';
import { publicUser, type UserRow } from '../serializers';
import { idParam } from '../validation';
import { USER_WITH_COUNTS } from './users';

/** A nest as the app shows it. Kept as a JSON snapshot; size-limited. */
const nestData = z
  .record(z.string(), z.unknown())
  .refine((d) => JSON.stringify(d).length <= 200_000, { message: 'That nest is too large to save.' });

const joinSchema = z.object({ data: nestData.default({}) });
const bootstrapSchema = z.object({
  nests: z.array(z.object({ key: idParam, data: nestData })).max(50),
});

function serializeMembership(row: { nest_key: string; data: Record<string, unknown>; joined_at: Date }) {
  return { key: row.nest_key, data: row.data, joinedAt: new Date(row.joined_at).toISOString() };
}

async function isMember(nestKey: string, userId: string): Promise<boolean> {
  return !!(await queryOne('SELECT 1 FROM nest_members WHERE nest_key = $1 AND user_id = $2', [nestKey, userId]));
}

export function nestsRouter(): Router {
  const router = Router();
  router.use('/nests', requireAuth);

  // The signed-in person's nests, newest first.
  router.get(
    '/nests/memberships',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const [rows, user] = await Promise.all([
        query('SELECT nest_key, data, joined_at FROM nest_members WHERE user_id = $1 ORDER BY joined_at DESC', [me]),
        queryOne<{ nests_initialized_at: Date | null }>('SELECT nests_initialized_at FROM users WHERE id = $1', [me]),
      ]);
      res.json({ initialized: !!user?.nests_initialized_at, nests: rows.map(serializeMembership) });
    })
  );

  // Saves the starting nests once per account; later calls change nothing.
  router.post(
    '/nests/bootstrap',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const { nests } = parse(bootstrapSchema, req.body);
      await withTransaction(async (db) => {
        const claimed = await queryOne(
          'UPDATE users SET nests_initialized_at = now() WHERE id = $1 AND nests_initialized_at IS NULL RETURNING id',
          [me],
          db
        );
        if (!claimed) return;
        for (const n of nests) {
          await query(
            `INSERT INTO nest_members (nest_key, user_id, data) VALUES ($1, $2, $3)
             ON CONFLICT (nest_key, user_id) DO NOTHING`,
            [n.key, me, n.data],
            db
          );
        }
      });
      const rows = await query(
        'SELECT nest_key, data, joined_at FROM nest_members WHERE user_id = $1 ORDER BY joined_at DESC',
        [me]
      );
      res.json({ initialized: true, nests: rows.map(serializeMembership) });
    })
  );

  // Join a nest (or update the saved copy of it).
  router.put(
    '/nests/:key/membership',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const key = parse(idParam, req.params.key);
      const { data } = parse(joinSchema, req.body);
      await query('UPDATE users SET nests_initialized_at = COALESCE(nests_initialized_at, now()) WHERE id = $1', [me]);
      const row = await queryOne(
        `INSERT INTO nest_members (nest_key, user_id, data) VALUES ($1, $2, $3)
         ON CONFLICT (nest_key, user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
         RETURNING nest_key, data, joined_at`,
        [key, me, data]
      );
      res.json({ nest: serializeMembership(row) });
    })
  );

  // Leave a nest; you also stop receiving its channel messages.
  router.delete(
    '/nests/:key/membership',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const key = parse(idParam, req.params.key);
      await withTransaction(async (db) => {
        await query('UPDATE users SET nests_initialized_at = COALESCE(nests_initialized_at, now()) WHERE id = $1', [me], db);
        await query('DELETE FROM nest_members WHERE nest_key = $1 AND user_id = $2', [key, me], db);
        await query(
          `DELETE FROM conversation_members cm USING conversations c
            WHERE c.id = cm.conversation_id AND c.kind = 'channel' AND c.nest_key = $1 AND cm.user_id = $2`,
          [key, me],
          db
        );
      });
      res.status(204).end();
    })
  );

  // People with accounts who are in this nest.
  router.get(
    '/nests/:key/members',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const key = parse(idParam, req.params.key);
      const rows = await query<UserRow>(
        `${USER_WITH_COUNTS}
          JOIN nest_members nm ON nm.user_id = u.id AND nm.nest_key = $2
          ORDER BY u.last_seen_at DESC NULLS LAST
          LIMIT 200`,
        [me, key]
      );
      const total = await queryOne<{ n: string }>('SELECT count(*) AS n FROM nest_members WHERE nest_key = $1', [key]);
      res.json({ members: rows.map(publicUser), count: Number(total?.n ?? 0) });
    })
  );

  // Opens a channel's conversation. Only nest members can read and post.
  router.post(
    '/nests/:key/channels/:channel/open',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const key = parse(idParam, req.params.key);
      const channel = parse(idParam, req.params.channel);
      if (!(await isMember(key, me))) throw forbidden('Join this nest to read and post in its channels.');
      const conversationId = await withTransaction(async (db) => {
        let row = await queryOne<{ id: string }>(
          `SELECT id FROM conversations WHERE kind = 'channel' AND nest_key = $1 AND channel_key = $2`,
          [key, channel],
          db
        );
        if (!row) {
          row = await queryOne<{ id: string }>(
            `INSERT INTO conversations (id, kind, nest_key, channel_key) VALUES ($1, 'channel', $2, $3)
             ON CONFLICT (nest_key, channel_key) WHERE kind = 'channel' DO NOTHING RETURNING id`,
            [newId('conv'), key, channel],
            db
          );
          row ??= await queryOne<{ id: string }>(
            `SELECT id FROM conversations WHERE kind = 'channel' AND nest_key = $1 AND channel_key = $2`,
            [key, channel],
            db
          );
        }
        if (!row) throw badRequest('That channel could not be opened.');
        await query(
          `INSERT INTO conversation_members (conversation_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [row.id, me],
          db
        );
        return row.id;
      });
      res.json({ conversationId });
    })
  );

  return router;
}

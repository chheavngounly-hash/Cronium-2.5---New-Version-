import { Router } from 'express';
import { notify } from '../notifications';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth';
import { query, queryOne, withTransaction } from '../db';
import { asyncHandler, forbidden, notFound, parse } from '../http';
import { newId } from '../ids';
import { idParam, imageRef } from '../validation';

const eventSchema = z.object({
  title: z.string().trim().min(1, 'Give the event a title.').max(140),
  description: z.string().trim().max(2000).default(''),
  dateStr: z.string().trim().min(1, 'Pick a date and time.').max(120),
  locationType: z.enum(['in-person', 'virtual', 'hybrid']),
  venueOrPlatform: z.string().trim().max(200).default(''),
  coverImage: z.union([imageRef, z.literal('')]).default(''),
  communityId: idParam.optional(),
  rsvp: z.boolean().default(true),
  /** Everything else the event screen shows (schedule, tags, host details...). */
  extra: z
    .record(z.string(), z.unknown())
    .refine((d) => JSON.stringify(d).length <= 50_000, { message: 'That event has too much detail to save.' })
    .default({}),
});

const EVENT_SELECT = `
  SELECT e.*, u.name AS creator_name, u.avatar_url AS creator_avatar,
         (SELECT count(*) FROM event_rsvps r WHERE r.event_key = e.id) AS attendees,
         EXISTS (SELECT 1 FROM event_rsvps r WHERE r.event_key = e.id AND r.user_id = $1) AS is_rsvpd
    FROM events e JOIN users u ON u.id = e.creator_id`;

function serializeEvent(row: any, me: string) {
  return {
    ...row.data,
    id: row.id,
    communityId: row.nest_key ?? row.data.communityId,
    attendeesCount: Number(row.attendees),
    isRsvpd: row.is_rsvpd,
    isMine: row.creator_id === me,
    hostName: row.data.hostName || row.creator_name,
    hostAvatar: row.data.hostAvatar || row.creator_avatar || undefined,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export function eventsRouter(): Router {
  const router = Router();
  router.use('/community-events', requireAuth);

  // Events people created, plus the keys of every event you are going to.
  router.get(
    '/community-events',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const [rows, rsvps] = await Promise.all([
        query(`${EVENT_SELECT} WHERE e.deleted_at IS NULL ORDER BY e.created_at DESC LIMIT 200`, [me]),
        query<{ event_key: string }>('SELECT event_key FROM event_rsvps WHERE user_id = $1', [me]),
      ]);
      res.json({ events: rows.map((r) => serializeEvent(r, me)), rsvps: rsvps.map((r) => r.event_key) });
    })
  );

  router.post(
    '/community-events',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const input = parse(eventSchema, req.body);
      const id = newId('evt');
      const { rsvp, extra, communityId, ...fields } = input;
      const data = { ...extra, ...fields, communityId };
      await withTransaction(async (db) => {
        await query('INSERT INTO events (id, creator_id, nest_key, data) VALUES ($1, $2, $3, $4)', [
          id,
          me,
          communityId ?? null,
          data,
        ], db);
        if (rsvp) await query('INSERT INTO event_rsvps (event_key, user_id) VALUES ($1, $2)', [id, me], db);
      });
      const row = await queryOne(`${EVENT_SELECT} WHERE e.id = $2`, [me, id]);
      res.status(201).json({ event: serializeEvent(row, me) });
    })
  );

  router.delete(
    '/community-events/:id',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const id = parse(idParam, req.params.id);
      const row = await queryOne<{ creator_id: string }>(
        'SELECT creator_id FROM events WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );
      if (!row) throw notFound('We could not find that event.');
      if (row.creator_id !== me) throw forbidden('Only the host can delete this event.');
      await query('UPDATE events SET deleted_at = now() WHERE id = $1', [id]);
      res.status(204).end();
    })
  );

  // Going / not going. Works for created events and the app's sample events.
  async function rsvpResponse(key: string, me: string) {
    const count = await queryOne<{ n: string }>('SELECT count(*) AS n FROM event_rsvps WHERE event_key = $1', [key]);
    const going = await queryOne('SELECT 1 FROM event_rsvps WHERE event_key = $1 AND user_id = $2', [key, me]);
    return { isRsvpd: !!going, attendeesCount: Number(count?.n ?? 0) };
  }

  router.put(
    '/community-events/:key/rsvp',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const key = parse(idParam, req.params.key);
      let event: { creator_id: string; title: string } | null = null;
      if (key.startsWith('evt_')) {
        event = await queryOne(
          `SELECT creator_id, data->>'title' AS title FROM events WHERE id = $1 AND deleted_at IS NULL`,
          [key]
        );
        if (!event) throw notFound('That event is no longer available.');
      }
      const added = await queryOne(
        'INSERT INTO event_rsvps (event_key, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING 1',
        [key, me]
      );
      if (added && event) {
        const title = event.title;
        await notify({
          userId: event.creator_id,
          actorId: me,
          kind: 'rsvp',
          title: (name) => `${name} is going to ${title}`,
          data: { eventId: key },
          dedupeKey: `rsvp:${key}:${me}`,
        });
      }
      res.json(await rsvpResponse(key, me));
    })
  );

  router.delete(
    '/community-events/:key/rsvp',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const key = parse(idParam, req.params.key);
      await query('DELETE FROM event_rsvps WHERE event_key = $1 AND user_id = $2', [key, me]);
      res.json(await rsvpResponse(key, me));
    })
  );

  return router;
}

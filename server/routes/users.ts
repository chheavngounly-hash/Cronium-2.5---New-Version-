import { Router } from 'express';
import { notify } from '../notifications';
import { z } from 'zod';
import { currentUserId, loadSelf, requireAuth } from '../auth';
import { query, queryOne } from '../db';
import { asyncHandler, badRequest, conflict, notFound, parse } from '../http';
import { publicUser, type UserRow } from '../serializers';
import { idParam, imageRef } from '../validation';

export const USER_WITH_COUNTS = `
  SELECT u.*,
         (SELECT count(*) FROM follows f WHERE f.followee_id = u.id) AS followers_count,
         (SELECT count(*) FROM follows f WHERE f.follower_id = u.id) AS following_count,
         (SELECT count(*) FROM posts p WHERE p.author_id = u.id AND p.deleted_at IS NULL) AS posts_count,
         EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = $1 AND f.followee_id = u.id) AS is_following
    FROM users u`;

const profileUpdate = z
  .object({
    name: z.string().trim().min(1, 'Enter your name.').max(100),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,30}$/, 'Usernames use 3 to 30 letters, numbers or underscores.'),
    headline: z.string().trim().max(160),
    bio: z.string().trim().max(600),
    organization: z.string().trim().max(200),
    location: z.string().trim().max(120),
    skills: z.array(z.string().trim().min(1).max(40)).max(30),
    avatar: imageRef,
    coverUrl: imageRef,
    settings: z
      .record(z.string(), z.unknown())
      .refine((v) => JSON.stringify(v).length <= 1_000_000, 'Your profile settings are too large.'),
  })
  .partial()
  .strict();

const COLUMN: Record<string, string> = {
  name: 'name',
  username: 'username',
  headline: 'headline',
  bio: 'bio',
  organization: 'organization',
  location: 'location',
  skills: 'skills',
  avatar: 'avatar_url',
  coverUrl: 'cover_url',
  settings: 'profile_settings',
};

export function usersRouter(): Router {
  const router = Router();

  // Update the signed-in person's profile.
  router.patch(
    '/me',
    requireAuth,
    asyncHandler(async (req, res) => {
      const userId = currentUserId(req);
      const input = parse(profileUpdate, req.body);
      const entries = Object.entries(input).filter(([, v]) => v !== undefined);
      if (entries.length === 0) throw badRequest('Nothing to update.');
      if (input.username) {
        const taken = await queryOne('SELECT 1 FROM users WHERE username = $1 AND id <> $2', [
          input.username,
          userId,
        ]);
        if (taken) throw conflict('That username is taken. Try another one.');
      }
      const sets = entries.map(([key], i) => `${COLUMN[key]} = $${i + 2}`);
      await query(`UPDATE users SET ${sets.join(', ')}, updated_at = now() WHERE id = $1`, [
        userId,
        ...entries.map(([, v]) => v),
      ]);
      res.json({ user: await loadSelf(userId) });
    })
  );

  // Delete the signed-in account and everything it owns.
  router.delete(
    '/me',
    requireAuth,
    asyncHandler(async (req, res) => {
      await query('DELETE FROM users WHERE id = $1', [currentUserId(req)]);
      res.clearCookie('cronium_sid', { path: '/' });
      res.json({ ok: true });
    })
  );

  // Earn Nests and feed milestone progress for the signed-in person.
  router.get(
    '/me/rewards',
    requireAuth,
    asyncHandler(async (req, res) => {
      const row = await queryOne<{ rewards_state: Record<string, unknown> }>(
        'SELECT rewards_state FROM users WHERE id = $1',
        [currentUserId(req)]
      );
      res.json({ state: row?.rewards_state ?? {} });
    })
  );

  router.put(
    '/me/rewards',
    requireAuth,
    asyncHandler(async (req, res) => {
      const { state } = parse(
        z.object({
          state: z
            .record(z.string(), z.unknown())
            .refine((d) => JSON.stringify(d).length <= 150_000, { message: 'Rewards progress is too large to save.' }),
        }),
        req.body
      );
      await query('UPDATE users SET rewards_state = $2 WHERE id = $1', [currentUserId(req), state]);
      res.status(204).end();
    })
  );

  // People search (name or username prefix / contains).
  router.get(
    '/users',
    asyncHandler(async (req, res) => {
      const { q, limit } = parse(
        z.object({ q: z.string().trim().max(100).default(''), limit: z.coerce.number().int().min(1).max(50).default(20) }),
        req.query
      );
      const like = `%${q.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      const rows = await query<UserRow>(
        `${USER_WITH_COUNTS}
          WHERE ($2 = '%%' OR lower(u.name) LIKE $2 OR u.username LIKE $2 OR lower(u.headline) LIKE $2)
          ORDER BY u.is_demo ASC, u.created_at DESC
          LIMIT $3`,
        [req.userId ?? '', like, limit]
      );
      res.json({ users: rows.map(publicUser) });
    })
  );

  router.get(
    '/users/:id',
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const row = await queryOne<UserRow>(`${USER_WITH_COUNTS} WHERE u.id = $2 OR u.username = lower($2)`, [
        req.userId ?? '',
        id,
      ]);
      if (!row) throw notFound('We could not find that person.');
      res.json({ user: publicUser(row) });
    })
  );

  router.get(
    '/users/:id/followers',
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const rows = await query<UserRow>(
        `${USER_WITH_COUNTS} JOIN follows x ON x.follower_id = u.id WHERE x.followee_id = $2
          ORDER BY x.created_at DESC LIMIT 200`,
        [req.userId ?? '', id]
      );
      res.json({ users: rows.map(publicUser) });
    })
  );

  router.get(
    '/users/:id/following',
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const rows = await query<UserRow>(
        `${USER_WITH_COUNTS} JOIN follows x ON x.followee_id = u.id WHERE x.follower_id = $2
          ORDER BY x.created_at DESC LIMIT 200`,
        [req.userId ?? '', id]
      );
      res.json({ users: rows.map(publicUser) });
    })
  );

  // Ids the signed-in person follows (drives every Follow button in the app).
  router.get(
    '/follows',
    requireAuth,
    asyncHandler(async (req, res) => {
      const rows = await query<{ followee_id: string }>(
        'SELECT followee_id FROM follows WHERE follower_id = $1 ORDER BY created_at',
        [currentUserId(req)]
      );
      res.json({ ids: rows.map((r) => r.followee_id) });
    })
  );

  router.put(
    '/follows/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const target = parse(idParam, req.params.id);
      if (target === me) throw badRequest('You cannot follow yourself.');
      const exists = await queryOne('SELECT 1 FROM users WHERE id = $1', [target]);
      if (!exists) throw notFound('We could not find that person.');
      const added = await queryOne(
        'INSERT INTO follows (follower_id, followee_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING 1',
        [me, target]
      );
      if (added) {
        await notify({
          userId: target,
          actorId: me,
          kind: 'follow',
          title: (name) => `${name} followed you`,
          data: { userId: me },
          dedupeKey: `follow:${me}:${target}`,
        });
      }
      res.json({ following: true });
    })
  );

  router.delete(
    '/follows/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const target = parse(idParam, req.params.id);
      await query('DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2', [currentUserId(req), target]);
      res.json({ following: false });
    })
  );

  return router;
}

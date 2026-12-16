import { Router } from 'express';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth';
import { query, queryOne } from '../db';
import { asyncHandler, parse } from '../http';
import { NOTIFICATION_SELECT, serializeNotification } from '../notifications';
import { idParam } from '../validation';

export function notificationsRouter(): Router {
  const router = Router();
  router.use('/notifications', requireAuth);

  router.get(
    '/notifications',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const { limit } = parse(z.object({ limit: z.coerce.number().int().min(1).max(100).default(50) }), req.query);
      const [rows, unread] = await Promise.all([
        query(`${NOTIFICATION_SELECT} WHERE n.user_id = $1 ORDER BY n.created_at DESC LIMIT $2`, [me, limit]),
        queryOne<{ n: string }>('SELECT count(*) AS n FROM notifications WHERE user_id = $1 AND read_at IS NULL', [me]),
      ]);
      res.json({ notifications: rows.map(serializeNotification), unreadCount: Number(unread?.n ?? 0) });
    })
  );

  // Marks the given notifications as read, or all of them when no ids are sent.
  router.post(
    '/notifications/read',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const { ids } = parse(z.object({ ids: z.array(idParam).max(200).optional() }), req.body ?? {});
      if (ids && ids.length > 0) {
        await query('UPDATE notifications SET read_at = now() WHERE user_id = $1 AND id = ANY($2) AND read_at IS NULL', [me, ids]);
      } else if (!ids) {
        await query('UPDATE notifications SET read_at = now() WHERE user_id = $1 AND read_at IS NULL', [me]);
      }
      res.status(204).end();
    })
  );

  return router;
}

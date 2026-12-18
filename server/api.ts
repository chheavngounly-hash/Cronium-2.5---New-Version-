import express, { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { authRouter, loadSession, verifyOrigin } from './auth';
import { apiErrorHandler } from './http';
import { realtimeRouter } from './realtime';
import { conversationsRouter } from './routes/conversations';
import { nestsRouter } from './routes/nests';
import { eventsRouter } from './routes/events';
import { notificationsRouter } from './routes/notifications';
import { postsRouter } from './routes/posts';
import { usersRouter } from './routes/users';
import { pool } from './db';

/**
 * The data API: accounts, profiles, follows, feed and direct messages.
 * Mounted at /api. Requests it does not handle fall through to the next
 * handlers (the AI and feedback routes in server.ts).
 */
export function createApiRouter(): Router {
  const router = Router();

  // Larger bodies only where photos or AI attachments are uploaded; everything else stays small.
  router.use('/ai/agent-chat', express.json({ limit: '25mb' }));
  router.use(/^\/(posts|me|conversations|nests|community-events)(\/|$)/, express.json({ limit: '4mb' }));
  router.use(express.json({ limit: '128kb' }));

  router.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 300,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'You are going a bit fast. Please wait a moment.', code: 'rate_limited' },
    })
  );
  router.use(verifyOrigin);
  router.use(loadSession);

  router.get('/status', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ ok: true, database: 'up' });
    } catch {
      res.status(503).json({ ok: false, database: 'down' });
    }
  });

  router.use('/auth', authRouter());
  router.use(usersRouter());
  router.use(postsRouter());
  router.use(conversationsRouter());
  router.use(nestsRouter());
  router.use(eventsRouter());
  router.use(notificationsRouter());
  router.use(realtimeRouter());

  router.use(apiErrorHandler);
  return router;
}

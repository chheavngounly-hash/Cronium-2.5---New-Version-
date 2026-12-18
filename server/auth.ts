import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { config, SESSION_COOKIE } from './config';
import { query, queryOne } from './db';
import { asyncHandler, conflict, forbidden, parse, unauthorized, HttpError } from './http';
import { newId } from './ids';
import { describeUserAgent, selfUser, type UserRow } from './serializers';

const BCRYPT_COST = 12;
// A real hash of a random string: comparing against it when the account does
// not exist keeps response times equal, so emails cannot be probed by timing.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), BCRYPT_COST);

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
      sessionTokenHash?: string;
    }
  }
}

const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

function isHttpsRequest(req: Request): boolean {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return req.secure || forwardedProto === 'https' || config.cookieSecure;
}

function cookieBaseOptions(req: Request) {
  const secure = isHttpsRequest(req);
  return {
    httpOnly: true,
    secure,
    sameSite: (secure ? 'none' : 'lax') as 'none' | 'lax',
    ...(secure ? { partitioned: true } : {}),
    path: '/',
  };
}

function setSessionCookie(req: Request, res: Response, token: string, maxAgeMs: number) {
  res.cookie(SESSION_COOKIE, token, {
    ...cookieBaseOptions(req),
    maxAge: maxAgeMs,
  });
}

function clearSessionCookie(req: Request, res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieBaseOptions(req));
}

async function createSession(req: Request, res: Response, userId: string, userAgent: string) {
  const token = crypto.randomBytes(32).toString('base64url');
  const ttlMs = config.sessionTtlDays * 24 * 60 * 60 * 1000;
  await query(
    `INSERT INTO sessions (token_hash, user_id, user_agent, expires_at)
     VALUES ($1, $2, $3, now() + ($4 || ' milliseconds')::interval)`,
    [hashToken(token), userId, userAgent.slice(0, 300), String(ttlMs)]
  );
  setSessionCookie(req, res, token, ttlMs);
}

/**
 * Reads the session cookie (if any) and sets `req.userId`. Never rejects:
 * routes that need a user add `requireAuth`.
 */
export const loadSession = asyncHandler(async (req, _res, next) => {
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
  if (token && token.length <= 128) {
    const tokenHash = hashToken(token);
    const row = await queryOne<{ user_id: string }>(
      'SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > now()',
      [tokenHash]
    );
    if (row) {
      req.userId = row.user_id;
      req.sessionTokenHash = tokenHash;
      // Presence: at most one write per minute per user.
      void query(
        `UPDATE users SET last_seen_at = now()
          WHERE id = $1 AND (last_seen_at IS NULL OR last_seen_at < now() - interval '1 minute')`,
        [row.user_id]
      ).catch(() => undefined);
    }
  }
  next();
});

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.userId) {
    next(unauthorized());
    return;
  }
  next();
}

/** The signed-in user's id; only call after `requireAuth`. */
export function currentUserId(req: Request): string {
  if (!req.userId) throw unauthorized();
  return req.userId;
}

/**
 * CSRF defence for cookie-authenticated writes: the browser's Origin (or
 * Referer) must match this server or an explicitly allowed origin. Combined
 * with SameSite=Lax cookies and JSON-only bodies this blocks cross-site forms.
 */
export function verifyOrigin(req: Request, _res: Response, next: NextFunction) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const source = req.headers.origin || req.headers.referer;
  if (!source) {
    // Non-browser clients (curl, server-to-server) send neither header.
    next();
    return;
  }
  let origin: string;
  try {
    origin = new URL(source).origin;
  } catch {
    next(forbidden('This request came from an unknown site.'));
    return;
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const selfOrigins = [`https://${host}`, `http://${host}`];
  if (selfOrigins.includes(origin) || config.allowedOrigins.includes(origin)) {
    next();
    return;
  }
  next(forbidden('This request came from an unknown site.'));
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.', code: 'rate_limited' },
});

const email = z.string().trim().toLowerCase().email('Enter a valid email address.').max(254);
const password = z
  .string()
  .min(8, 'Use at least 8 characters for your password.')
  .max(128, 'Use at most 128 characters for your password.');

const signupSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100),
  email,
  password,
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, 'Usernames use 3 to 30 letters, numbers or underscores.')
    .optional(),
});

const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password.').max(128) });

async function uniqueUsername(base: string): Promise<string> {
  const cleaned = base.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24) || 'member';
  const stem = cleaned.length >= 3 ? cleaned : `${cleaned}user`.slice(0, 24);
  for (let i = 0; i < 20; i++) {
    const candidate = i === 0 ? stem : `${stem}_${crypto.randomInt(100, 99999)}`;
    const taken = await queryOne('SELECT 1 FROM users WHERE username = $1', [candidate]);
    if (!taken) return candidate;
  }
  return `${stem.slice(0, 18)}_${crypto.randomBytes(4).toString('hex')}`;
}

export async function loadSelf(userId: string) {
  const row = await queryOne<UserRow>(
    `SELECT u.*,
            (SELECT count(*) FROM follows WHERE followee_id = u.id) AS followers_count,
            (SELECT count(*) FROM follows WHERE follower_id = u.id) AS following_count,
            (SELECT count(*) FROM posts WHERE author_id = u.id AND deleted_at IS NULL) AS posts_count
       FROM users u WHERE u.id = $1`,
    [userId]
  );
  return row ? selfUser(row) : null;
}

export function authRouter(): Router {
  const router = Router();

  router.post(
    '/signup',
    authLimiter,
    asyncHandler(async (req, res) => {
      const input = parse(signupSchema, req.body);
      const existing = await queryOne('SELECT 1 FROM users WHERE lower(email) = $1', [input.email]);
      if (existing) throw conflict('An account with this email already exists. Try signing in.');
      if (input.username) {
        const taken = await queryOne('SELECT 1 FROM users WHERE username = $1', [input.username]);
        if (taken) throw conflict('That username is taken. Try another one.');
      }
      const username = input.username ?? (await uniqueUsername(input.email.split('@')[0]));
      const id = newId('user');
      const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
      await query(
        `INSERT INTO users (id, email, password_hash, name, username, last_seen_at)
         VALUES ($1, $2, $3, $4, $5, now())`,
        [id, input.email, passwordHash, input.name, username]
      );
      await createSession(req, res, id, String(req.headers['user-agent'] || ''));
      res.status(201).json({ user: await loadSelf(id) });
    })
  );

  router.post(
    '/login',
    authLimiter,
    asyncHandler(async (req, res) => {
      const input = parse(loginSchema, req.body);
      const row = await queryOne<{ id: string; password_hash: string | null }>(
        'SELECT id, password_hash FROM users WHERE lower(email) = $1 AND NOT is_demo',
        [input.email]
      );
      const ok = await bcrypt.compare(input.password, row?.password_hash ?? DUMMY_HASH);
      if (!row || !ok) {
        throw new HttpError(401, 'That email and password do not match an account.', 'invalid_credentials');
      }
      await createSession(req, res, row.id, String(req.headers['user-agent'] || ''));
      res.json({ user: await loadSelf(row.id) });
    })
  );

  router.post(
    '/logout',
    asyncHandler(async (req, res) => {
      if (req.sessionTokenHash) {
        await query('DELETE FROM sessions WHERE token_hash = $1', [req.sessionTokenHash]);
      }
      clearSessionCookie(req, res);
      res.json({ ok: true });
    })
  );

  router.get(
    '/me',
    asyncHandler(async (req, res) => {
      if (!req.userId) {
        res.json({ user: null });
        return;
      }
      const user = await loadSelf(req.userId);
      if (!user) clearSessionCookie(req, res);
      res.json({ user });
    })
  );

  router.post(
    '/password',
    requireAuth,
    authLimiter,
    asyncHandler(async (req, res) => {
      const input = parse(z.object({ currentPassword: z.string().min(1).max(128), newPassword: password }), req.body);
      const row = await queryOne<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = $1', [
        req.userId,
      ]);
      if (!row || !(await bcrypt.compare(input.currentPassword, row.password_hash))) {
        throw new HttpError(400, 'Your current password is not right.', 'invalid_credentials');
      }
      await query('UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1', [
        req.userId,
        await bcrypt.hash(input.newPassword, BCRYPT_COST),
      ]);
      // Sign out every other device.
      await query('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [
        req.userId,
        req.sessionTokenHash,
      ]);
      res.json({ ok: true });
    })
  );

  // Signed-in devices (shown on the Synced Devices screen).
  router.get(
    '/sessions',
    requireAuth,
    asyncHandler(async (req, res) => {
      const rows = await query<{ token_hash: string; user_agent: string; created_at: Date }>(
        'SELECT token_hash, user_agent, created_at FROM sessions WHERE user_id = $1 AND expires_at > now() ORDER BY created_at DESC',
        [req.userId]
      );
      res.json({
        sessions: rows.map((r) => ({
          id: r.token_hash.slice(0, 16),
          ...describeUserAgent(r.user_agent),
          createdAt: new Date(r.created_at).toISOString(),
          isCurrent: r.token_hash === req.sessionTokenHash,
        })),
      });
    })
  );

  // Sign out every other device.
  router.post(
    '/sessions/revoke-others',
    requireAuth,
    asyncHandler(async (req, res) => {
      await query('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [req.userId, req.sessionTokenHash]);
      res.json({ ok: true });
    })
  );

  return router;
}

/** Deletes expired sessions; called periodically by the server. */
export async function purgeExpiredSessions(): Promise<void> {
  await query('DELETE FROM sessions WHERE expires_at < now()');
}

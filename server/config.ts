/**
 * Central runtime configuration. Every value is read once at startup so a
 * misconfigured deployment fails fast instead of failing on the first request.
 */
const env = process.env;

const isProduction = env.NODE_ENV === 'production';

function readDatabaseUrl(): string {
  const url = env.DATABASE_URL?.trim();
  if (url) return url;
  if (isProduction) {
    throw new Error('DATABASE_URL must be set in production.');
  }
  return 'postgres://cronium:cronium@localhost:5432/cronium';
}

export const config = {
  isProduction,
  databaseUrl: readDatabaseUrl(),
  /** Use TLS to the database (most managed Postgres providers require it). */
  databaseSsl: env.DATABASE_SSL === 'true',
  /** Session lifetime in days. */
  sessionTtlDays: Number(env.SESSION_TTL_DAYS) > 0 ? Number(env.SESSION_TTL_DAYS) : 30,
  /** Secure cookies need HTTPS; on by default in production. */
  cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProduction,
  /** Extra origins allowed to send state-changing requests (comma separated). */
  allowedOrigins: (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  /** Run SQL migrations automatically when the server starts. */
  autoMigrate: env.AUTO_MIGRATE !== 'false',
} as const;

export const SESSION_COOKIE = 'cronium_sid';

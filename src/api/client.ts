/**
 * Thin client for the Cronium data API. Every call sends the session cookie,
 * speaks JSON, and turns failures into an ApiError with a message that is
 * safe to show in a toast.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string = 'error'
  ) {
    super(message);
  }
}

const NETWORK_MESSAGE = 'You seem to be offline. Check your connection and try again.';

/** Called when any request comes back 401, so the app can show sign-in. */
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export async function api<T = any>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal; skipAuthRedirect?: boolean } = {}
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
      credentials: 'same-origin',
      headers: options.body === undefined ? { Accept: 'application/json' } : { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    throw new ApiError(0, NETWORK_MESSAGE, 'network');
  }

  let data: any = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && !options.skipAuthRedirect) onUnauthorized?.();
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      (res.status >= 500 ? 'Something went wrong on our side. Please try again.' : 'That did not work. Please try again.');
    throw new ApiError(res.status, message, data?.code);
  }
  return data as T;
}

/** A short message for a toast, whatever was thrown. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return 'Something went wrong. Please try again.';
}

/** "Just now", "5m", "3h", "2d", then a date — matching the prototype's style. */
export function relativeTime(iso: string | number | undefined | null): string {
  if (!iso) return '';
  const then = typeof iso === 'number' ? iso : Date.parse(iso);
  if (Number.isNaN(then)) return '';
  const diff = Math.max(0, Date.now() - then);
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(then).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** "12:34 PM" in the viewer's locale, used for chat bubbles. */
export function clockTime(ms: number): string {
  return new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

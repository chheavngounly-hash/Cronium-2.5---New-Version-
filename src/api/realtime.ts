/**
 * One shared live connection to the server (server-sent events). Screens
 * subscribe to event types such as 'message', 'message:update' and 'read'.
 * The browser reconnects by itself; on reconnect, subscribers get a
 * 'reconnect' event so they can reload anything they may have missed.
 */
type Handler = (data: any) => void;

const handlers = new Map<string, Set<Handler>>();
let source: EventSource | null = null;
let wasOpen = false;
const KNOWN_TYPES = ['message', 'message:update', 'read', 'refresh'];

function emit(type: string, data: unknown) {
  handlers.get(type)?.forEach((h) => {
    try {
      h(data);
    } catch (err) {
      console.error('[realtime] handler failed', err);
    }
  });
}

function connect() {
  if (source || typeof window === 'undefined' || typeof EventSource === 'undefined') return;
  source = new EventSource('/api/events', { withCredentials: true });
  source.onopen = () => {
    if (wasOpen) emit('reconnect', null);
    wasOpen = true;
  };
  for (const type of KNOWN_TYPES) {
    source.addEventListener(type, (e) => {
      try {
        emit(type, JSON.parse((e as MessageEvent).data));
      } catch {
        // ignore malformed events
      }
    });
  }
}

export function subscribe(type: string, handler: Handler): () => void {
  if (!handlers.has(type)) handlers.set(type, new Set());
  handlers.get(type)!.add(handler);
  connect();
  return () => {
    handlers.get(type)?.delete(handler);
  };
}

export function disconnectRealtime() {
  source?.close();
  source = null;
  wasOpen = false;
}

/**
 * Removes everything this app keeps in the browser for the signed-in person
 * (cached profile, preferences). Called on sign-out so the next person who
 * uses this browser never sees the previous person's data.
 * The anonymous device id is kept so the Synced Devices list stays stable.
 */
const KEEP_KEYS = new Set(['cronium_device_id_v1', 'cronium_preload_reload_ts']);

export function clearLocalAppState(): void {
  if (typeof window === 'undefined') return;
  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      const keys: string[] = [];
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (key && !KEEP_KEYS.has(key)) keys.push(key);
      }
      keys.forEach((key) => store.removeItem(key));
    } catch {
      // Storage can be blocked in private or embedded browsers.
    }
  }
}

/**
 * Runs as the very first module import in `src/main.tsx` (before any service
 * singletons or components evaluate) so that every page refresh reverts all
 * user edits, plans, add-ons, follows, DMs, privacy toggles, and preferences
 * cleanly back to their default prototype state.
 */
const PRELOAD_RELOAD_KEY = 'cronium_preload_reload_ts';

if (typeof window !== 'undefined') {
  try {
    const localKeysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (
        key &&
        !key.startsWith('firebase:') &&
        key !== 'cronium_device_id_v1'
      ) {
        localKeysToRemove.push(key);
      }
    }
    localKeysToRemove.forEach((key) => window.localStorage.removeItem(key));

    const sessionKeysToRemove: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const sKey = window.sessionStorage.key(i);
      if (
        sKey &&
        !sKey.startsWith('firebase:') &&
        sKey !== PRELOAD_RELOAD_KEY
      ) {
        sessionKeysToRemove.push(sKey);
      }
    }
    sessionKeysToRemove.forEach((sKey) => window.sessionStorage.removeItem(sKey));
  } catch {
    // Ignore storage access errors in restricted sandboxed contexts
  }
}

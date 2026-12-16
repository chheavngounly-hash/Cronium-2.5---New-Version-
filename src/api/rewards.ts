import { api } from './client';
import { gamificationService } from '../utils/gamificationService';

let stopSync: (() => void) | null = null;

/**
 * Loads the account's Earn Nests progress, then saves every change (batched
 * every two seconds) so progress follows the person across devices.
 */
export async function startRewardsSync(onError: (message: string) => void): Promise<void> {
  stopRewardsSync();
  const { state } = await api<{ state: Record<string, unknown> }>('/me/rewards');
  if (state && Object.keys(state).length > 0) gamificationService.importState(state);
  let timer: number | undefined;
  let failed = false;
  const unsubscribe = gamificationService.subscribe(() => {
    // Save at most every two seconds, even while progress keeps changing.
    if (timer !== undefined) return;
    timer = window.setTimeout(() => {
      timer = undefined;
      api('/me/rewards', { method: 'PUT', body: { state: gamificationService.exportState() } })
        .then(() => {
          failed = false;
        })
        .catch(() => {
          if (!failed) onError('Your Earn Nests progress could not be saved. It will try again on your next action.');
          failed = true;
        });
    }, 1000);
  });
  stopSync = () => {
    window.clearTimeout(timer);
    unsubscribe();
  };
}

export function stopRewardsSync(): void {
  stopSync?.();
  stopSync = null;
}

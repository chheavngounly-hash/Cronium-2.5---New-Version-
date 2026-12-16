/**
 * Follow Service
 * Keeps following state in step across Feed, Servers, DMs and Profile screens.
 *
 * People who have a Cronium account are followed on the server, so it lasts
 * across devices. Sample people that only exist in the app's built-in
 * directory (not yet backed by accounts) are followed for this visit only.
 * Changes show at once and are rolled back if the server refuses them.
 */
import { api, errorMessage } from '../api/client';
import { reportError } from '../components/ErrorToast';

const ACCOUNT_ID = /^user_[0-9a-f]{32}$/;

export function isAccountUserId(id: string): boolean {
  return ACCOUNT_ID.test(id);
}

class FollowService {
  private followingIds = new Set<string>();
  private listeners: ((ids: Set<string>) => void)[] = [];
  /** Latest requested state per person, so rapid taps settle on the last one. */
  private pending = new Map<string, boolean>();

  public getFollowingIds(): Set<string> {
    return new Set(this.followingIds);
  }

  public isFollowing(userId: string): boolean {
    return Boolean(userId) && this.followingIds.has(userId);
  }

  /** Loads who the signed-in person follows. */
  public async load(): Promise<void> {
    try {
      const { ids } = await api<{ ids: string[] }>('/follows');
      const localOnly = [...this.followingIds].filter((id) => !isAccountUserId(id));
      this.followingIds = new Set([...ids, ...localOnly]);
      this.notifyListeners();
    } catch {
      // Keep whatever is shown; the next load will catch up.
    }
  }

  public toggleFollow(userId: string, _userName?: string): boolean {
    if (!userId) return false;
    const next = !this.followingIds.has(userId);
    this.apply(userId, next);
    if (isAccountUserId(userId)) void this.persist(userId, next);
    return next;
  }

  public reset(): void {
    this.followingIds.clear();
    this.pending.clear();
    this.notifyListeners();
  }

  public subscribe(cb: (ids: Set<string>) => void): () => void {
    this.listeners.push(cb);
    cb(new Set(this.followingIds));
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private apply(userId: string, following: boolean) {
    if (following) this.followingIds.add(userId);
    else this.followingIds.delete(userId);
    this.notifyListeners();
  }

  private async persist(userId: string, following: boolean) {
    const alreadyRunning = this.pending.has(userId);
    this.pending.set(userId, following);
    if (alreadyRunning) return;
    let sent: boolean | undefined;
    try {
      while (this.pending.get(userId) !== sent) {
        sent = this.pending.get(userId)!;
        await api(`/follows/${encodeURIComponent(userId)}`, { method: sent ? 'PUT' : 'DELETE' });
      }
    } catch (err) {
      this.apply(userId, !sent);
      reportError(errorMessage(err));
    } finally {
      this.pending.delete(userId);
    }
  }

  private notifyListeners() {
    const copy = new Set(this.followingIds);
    this.listeners.forEach((cb) => {
      try {
        cb(copy);
      } catch (e) {
        console.error('Error in follow listener', e);
      }
    });
  }
}

export const followService = new FollowService();

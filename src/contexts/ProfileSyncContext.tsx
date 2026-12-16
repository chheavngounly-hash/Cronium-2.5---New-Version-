import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, errorMessage, relativeTime, setUnauthorizedHandler } from '../api/client';
import type { ApiSession, ApiUser } from '../api/types';
import {
  SyncedProfileState,
  detectCurrentDeviceInfo,
  getDefaultProfileState,
  hydrateProfileState,
  saveLocalProfileState,
  serializeProfileForStorage,
  subscribeLocalProfileTabs,
} from '../services/profileSyncService';
import { clearLocalAppState } from '../utils/resetSessionStorage';
import { CURRENT_USER } from '../data/mockData';
import { followService } from '../utils/followService';
import type { SyncDevice } from '../types';

export type ProfileSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export interface SaveProfileResult {
  savedLocally: boolean;
  syncedToCloud: boolean;
  error?: string;
}

/** The signed-in account, shaped like the fields the screens read. */
export interface AuthAccount {
  uid: string;
  email: string;
  displayName: string;
}

interface ProfileSyncContextValue {
  profile: SyncedProfileState;
  /** The full account record from the server, or null when signed out. */
  account: ApiUser | null;
  authUser: AuthAccount | null;
  authReady: boolean;
  isSigningIn: boolean;
  syncStatus: ProfileSyncStatus;
  lastSyncedAt: number | null;
  syncError: string | null;
  syncedDevices: SyncDevice[];
  currentDeviceName: string;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  updateProfile: (patch: Partial<SyncedProfileState>) => Promise<SaveProfileResult>;
  resetProfileToDefaults: () => Promise<void>;
  /** Kept for the existing screens; the app is always signed in once it shows. */
  signInWithGoogle: () => Promise<boolean>;
  signOutAndReset: () => Promise<void>;
  forceSyncNow: () => Promise<boolean>;
  signOutOtherDevices: () => Promise<boolean>;
  clearSyncError: () => void;
}

const ProfileSyncContext = createContext<ProfileSyncContextValue | null>(null);

const EMPTY_METRICS = { honors: '', patents: '', contributor: '' };

/** Starting profile for a person, built from their account rather than the demo persona. */
function profileForAccount(user: ApiUser): SyncedProfileState {
  const base = getDefaultProfileState();
  const stored = user.settings && Object.keys(user.settings).length > 0 ? hydrateProfileState(user.settings) : null;
  const profile: SyncedProfileState = stored ?? {
    ...base,
    workEmail: user.email ?? '',
    linkedinUrl: '',
    githubUrl: '',
    achievements: [],
    achievementMetrics: { ...EMPTY_METRICS },
  };
  // The account's own columns are the source of truth for identity fields.
  return {
    ...profile,
    userName: user.name,
    userTitle: user.headline ?? '',
    userBio: user.bio ?? '',
    userOrganization: user.company ?? '',
    avatarUrl: user.avatar,
    userPlan: 'free',
  };
}

/** Points the shared CURRENT_USER record (read across the app) at the signed-in person. */
function applyToCurrentUser(user: ApiUser, profile?: SyncedProfileState) {
  CURRENT_USER.id = user.id;
  CURRENT_USER.name = profile?.userName || user.name;
  CURRENT_USER.avatar = profile?.avatarUrl || user.avatar;
  CURRENT_USER.customStatus = profile?.userTitle ?? user.headline;
  CURRENT_USER.bio = profile?.userBio ?? user.bio;
  CURRENT_USER.status = 'online';
}

function toAuthAccount(user: ApiUser): AuthAccount {
  return { uid: user.id, email: user.email ?? '', displayName: user.name };
}

function toDevices(sessions: ApiSession[]): SyncDevice[] {
  return sessions.map((s) => ({
    id: s.id,
    name: s.name,
    type: s.type,
    os: s.os,
    lastSync: s.isCurrent ? 'This device' : `Signed in ${relativeTime(s.createdAt)}`,
    isCurrent: s.isCurrent,
    status: 'synced',
  }));
}

/** Accepted by the server as a profile photo: web, app asset or a raster data URL. */
function isStorableImage(url: string): boolean {
  return (
    /^https:\/\//i.test(url) ||
    /^\/(assets|src)\//.test(url) ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(url)
  );
}

export const ProfileSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [account, setAccount] = useState<ApiUser | null>(null);
  const [profile, setProfile] = useState<SyncedProfileState>(() => getDefaultProfileState());
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [syncStatus, setSyncStatus] = useState<ProfileSyncStatus>('local');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncedDevices, setSyncedDevices] = useState<SyncDevice[]>([]);

  const profileRef = useRef(profile);
  const accountRef = useRef(account);
  const saveChainRef = useRef<Promise<unknown>>(Promise.resolve());

  const adoptAccount = useCallback((user: ApiUser) => {
    const next = profileForAccount(user);
    applyToCurrentUser(user, next);
    accountRef.current = user;
    profileRef.current = next;
    setAccount(user);
    setProfile(next);
    setSyncStatus('synced');
    setLastSyncedAt(Date.now());
    setSyncError(null);
    saveLocalProfileState(next);
  }, []);

  const loadDevices = useCallback(async () => {
    try {
      const { sessions } = await api<{ sessions: ApiSession[] }>('/auth/sessions');
      setSyncedDevices(toDevices(sessions));
    } catch {
      // The device list is informational; keep the last one shown.
    }
  }, []);

  // Restore the session on load.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { user } = await api<{ user: ApiUser | null }>('/auth/me', { skipAuthRedirect: true });
        if (!cancelled && user) adoptAccount(user);
      } catch (err) {
        if (!cancelled) setSyncError(errorMessage(err));
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [adoptAccount]);

  const accountId = account?.id;
  useEffect(() => {
    if (!accountId) return;
    void loadDevices();
    void followService.load();
  }, [accountId, loadDevices]);

  // If the session ends on the server (expired, or signed out elsewhere), return to sign-in.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!accountRef.current) return;
      clearLocalAppState();
      window.location.reload();
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // Keep other tabs of this browser in step.
  useEffect(
    () =>
      subscribeLocalProfileTabs((incoming) => {
        setProfile((prev) => (incoming.localUpdatedAt && incoming.localUpdatedAt < prev.localUpdatedAt ? prev : incoming));
      }),
    []
  );

  useEffect(() => {
    profileRef.current = profile;
    if (account) {
      CURRENT_USER.name = profile.userName;
      CURRENT_USER.avatar = profile.avatarUrl;
    }
  }, [profile, account]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setIsSigningIn(true);
      try {
        const { user } = await api<{ user: ApiUser }>('/auth/login', { body: { email, password }, skipAuthRedirect: true });
        adoptAccount(user);
      } finally {
        setIsSigningIn(false);
      }
    },
    [adoptAccount]
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      setIsSigningIn(true);
      try {
        const { user } = await api<{ user: ApiUser }>('/auth/signup', { body: { name, email, password }, skipAuthRedirect: true });
        adoptAccount(user);
      } finally {
        setIsSigningIn(false);
      }
    },
    [adoptAccount]
  );

  const pushProfile = useCallback(async (next: SyncedProfileState): Promise<SaveProfileResult> => {
    const current = accountRef.current;
    if (!current) return { savedLocally: true, syncedToCloud: false };

    const { avatarUrl: _avatar, ...settings } = serializeProfileForStorage(next);
    const body: Record<string, unknown> = {
      name: next.userName.trim() || current.name,
      headline: next.userTitle.slice(0, 160),
      bio: next.userBio.slice(0, 600),
      organization: next.userOrganization.slice(0, 200),
      settings: { ...settings, localUpdatedAt: next.localUpdatedAt },
    };
    if (next.avatarUrl !== current.avatar && isStorableImage(next.avatarUrl)) body.avatar = next.avatarUrl;

    setSyncStatus('syncing');
    try {
      const { user } = await api<{ user: ApiUser }>('/me', { method: 'PATCH', body });
      accountRef.current = user;
      setAccount(user);
      setSyncStatus('synced');
      setLastSyncedAt(Date.now());
      setSyncError(null);
      return { savedLocally: true, syncedToCloud: true };
    } catch (err) {
      const message = errorMessage(err);
      setSyncStatus('error');
      setSyncError(`Saved on this device, but not to your account yet: ${message}`);
      return { savedLocally: true, syncedToCloud: false, error: message };
    }
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<SyncedProfileState>): Promise<SaveProfileResult> => {
      const next: SyncedProfileState = {
        ...profileRef.current,
        ...patch,
        lastDeviceName: detectCurrentDeviceInfo().name,
        localUpdatedAt: Date.now(),
      };
      profileRef.current = next;
      setProfile(next);
      saveLocalProfileState(next);
      // Saves run one after another so an older save never lands after a newer one.
      const run = saveChainRef.current.then(() => pushProfile(profileRef.current));
      saveChainRef.current = run.catch(() => undefined);
      return run;
    },
    [pushProfile]
  );

  const resetProfileToDefaults = useCallback(async () => {
    const current = accountRef.current;
    if (!current) return;
    const fresh = profileForAccount({ ...current, settings: {} });
    await updateProfile(fresh);
  }, [updateProfile]);

  const signOutAndReset = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST', skipAuthRedirect: true });
    } catch {
      // Even if the server is unreachable, clear this browser.
    }
    clearLocalAppState();
    // A full reload clears every in-memory cache of the previous person's data.
    window.location.reload();
  }, []);

  const forceSyncNow = useCallback(async () => {
    try {
      setSyncStatus('syncing');
      const { user } = await api<{ user: ApiUser | null }>('/auth/me');
      if (!user) return false;
      adoptAccount(user);
      await loadDevices();
      return true;
    } catch (err) {
      setSyncStatus('error');
      setSyncError(errorMessage(err));
      return false;
    }
  }, [adoptAccount, loadDevices]);

  const signOutOtherDevices = useCallback(async () => {
    try {
      await api('/auth/sessions/revoke-others', { method: 'POST' });
      await loadDevices();
      return true;
    } catch (err) {
      setSyncError(errorMessage(err));
      return false;
    }
  }, [loadDevices]);

  const signInWithGoogle = useCallback(async () => Boolean(accountRef.current), []);
  const clearSyncError = useCallback(() => setSyncError(null), []);

  const value = useMemo<ProfileSyncContextValue>(
    () => ({
      profile,
      account,
      authUser: account ? toAuthAccount(account) : null,
      authReady,
      isSigningIn,
      syncStatus,
      lastSyncedAt,
      syncError,
      syncedDevices,
      currentDeviceName: detectCurrentDeviceInfo().name,
      signIn,
      signUp,
      updateProfile,
      resetProfileToDefaults,
      signInWithGoogle,
      signOutAndReset,
      forceSyncNow,
      signOutOtherDevices,
      clearSyncError,
    }),
    [
      profile,
      account,
      authReady,
      isSigningIn,
      syncStatus,
      lastSyncedAt,
      syncError,
      syncedDevices,
      signIn,
      signUp,
      updateProfile,
      resetProfileToDefaults,
      signInWithGoogle,
      signOutAndReset,
      forceSyncNow,
      signOutOtherDevices,
      clearSyncError,
    ]
  );

  return <ProfileSyncContext.Provider value={value}>{children}</ProfileSyncContext.Provider>;
};

export function useProfileSync(): ProfileSyncContextValue {
  const ctx = useContext(ProfileSyncContext);
  if (!ctx) throw new Error('useProfileSync must be used within ProfileSyncProvider');
  return ctx;
}

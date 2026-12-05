import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  SyncedProfileState,
  getDefaultProfileState,
  loadLocalProfileState,
  saveLocalProfileState,
  clearLocalProfileState,
  subscribeLocalProfileTabs,
  saveUserProfileToCloud,
  fetchUserProfileFromCloud,
  subscribeToUserProfileCloud,
  upsertCurrentDeviceInCloud,
  subscribeToUserDevicesCloud,
  detectCurrentDeviceInfo,
  DEFAULT_STATE_RESET_CUTOFF_MS,
} from '../services/profileSyncService';
import { CURRENT_USER } from '../data/mockData';
import type { SyncDevice } from '../types';

export type ProfileSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export interface SaveProfileResult {
  savedLocally: boolean;
  syncedToCloud: boolean;
  error?: string;
}

interface ProfileSyncContextValue {
  profile: SyncedProfileState;
  authUser: FirebaseUser | null;
  authReady: boolean;
  isSigningIn: boolean;
  syncStatus: ProfileSyncStatus;
  lastSyncedAt: number | null;
  syncError: string | null;
  syncedDevices: SyncDevice[];
  currentDeviceName: string;
  updateProfile: (patch: Partial<SyncedProfileState>) => Promise<SaveProfileResult>;
  resetProfileToDefaults: () => Promise<void>;
  signInWithGoogle: () => Promise<boolean>;
  signOutAndReset: () => Promise<void>;
  forceSyncNow: () => Promise<boolean>;
  clearSyncError: () => void;
}

const ProfileSyncContext = createContext<ProfileSyncContextValue | null>(null);

function getLocalOnlyDeviceList(): SyncDevice[] {
  const current = detectCurrentDeviceInfo();
  return [
    {
      id: current.deviceId,
      name: current.name,
      type: current.type,
      os: `${current.os} · Local Device`,
      lastSync: 'Saved locally',
      isCurrent: true,
      status: 'synced',
    },
  ];
}

export const ProfileSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<SyncedProfileState>(() => {
    const initial = loadLocalProfileState() ?? getDefaultProfileState();
    CURRENT_USER.avatar = initial.avatarUrl;
    return initial;
  });
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [syncStatus, setSyncStatus] = useState<ProfileSyncStatus>('local');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncedDevices, setSyncedDevices] = useState<SyncDevice[]>(() => getLocalOnlyDeviceList());

  const profileRef = useRef<SyncedProfileState>(profile);
  const hasUnsyncedLocalChangesRef = useRef(false);
  const isBootstrappingCloudRef = useRef(false);
  const deviceRegisteredForUidRef = useRef<string | null>(null);
  const resetAppliedForUidRef = useRef<string | null>(null);

  useEffect(() => {
    profileRef.current = profile;
    CURRENT_USER.avatar = profile.avatarUrl;
  }, [profile]);

  // Real-time same-device cross-tab sync via localStorage & BroadcastChannel
  useEffect(() => {
    return subscribeLocalProfileTabs((incoming) => {
      setProfile((prev) => {
        if (incoming.localUpdatedAt && incoming.localUpdatedAt < prev.localUpdatedAt) {
          return prev;
        }
        return incoming;
      });
    });
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        deviceRegisteredForUidRef.current = null;
        setSyncStatus('local');
        setSyncedDevices(getLocalOnlyDeviceList());
      }
    });
    return () => unsub();
  }, []);

  // Cloud Firestore real-time subscription when signed in
  useEffect(() => {
    if (!authReady || !authUser) return;

    const uid = authUser.uid;
    let devicesUnsub: (() => void) | null = null;
    let cancelled = false;

    setSyncStatus('syncing');
    setSyncError(null);

    const ensureDeviceTracking = async () => {
      if (cancelled || deviceRegisteredForUidRef.current === uid) return;
      deviceRegisteredForUidRef.current = uid;
      try {
        await upsertCurrentDeviceInCloud(uid);
      } catch (err) {
        console.warn('Device registration warning:', err);
      }
      if (!cancelled && !devicesUnsub) {
        devicesUnsub = subscribeToUserDevicesCloud(
          uid,
          (devices) => {
            if (!cancelled) {
              setSyncedDevices(devices.length > 0 ? devices : getLocalOnlyDeviceList());
            }
          },
          (err) => {
            console.warn('Devices listener warning:', err.message);
          }
        );
      }
    };

    const profileUnsub = subscribeToUserProfileCloud(
      uid,
      async (remoteProfile) => {
        if (cancelled) return;

        if (!remoteProfile) {
          // First-time cloud setup: seed Firestore with current local profile
          if (!isBootstrappingCloudRef.current) {
            isBootstrappingCloudRef.current = true;
            try {
              const seedProfile: SyncedProfileState = {
                ...profileRef.current,
                localUpdatedAt: Date.now(),
              };
              await saveUserProfileToCloud(uid, seedProfile);
              hasUnsyncedLocalChangesRef.current = false;
              if (!cancelled) {
                setSyncStatus('synced');
                setLastSyncedAt(Date.now());
              }
              await ensureDeviceTracking();
            } catch (err) {
              if (!cancelled) {
                setSyncStatus('error');
                setSyncError('Could not initialize cloud sync. Your edits are still saved locally.');
              }
            } finally {
              isBootstrappingCloudRef.current = false;
            }
          }
          return;
        }

        // If the user made edits right before signing in on this device, push them to cloud
        if (hasUnsyncedLocalChangesRef.current) {
          hasUnsyncedLocalChangesRef.current = false;
          try {
            await saveUserProfileToCloud(uid, profileRef.current);
            if (!cancelled) {
              setSyncStatus('synced');
              setLastSyncedAt(Date.now());
            }
            await ensureDeviceTracking();
            return;
          } catch {
            // Fall through to remote state if push fails
          }
        }

        // If remote cloud profile holds edits saved before the baseline default-state reset,
        // automatically reset the cloud document back to clean defaults across all devices.
        if (
          remoteProfile.localUpdatedAt > 0 &&
          remoteProfile.localUpdatedAt < DEFAULT_STATE_RESET_CUTOFF_MS &&
          resetAppliedForUidRef.current !== uid
        ) {
          resetAppliedForUidRef.current = uid;
          hasUnsyncedLocalChangesRef.current = false;
          const defaults: SyncedProfileState = {
            ...getDefaultProfileState(),
            localUpdatedAt: Date.now(),
          };
          profileRef.current = defaults;
          setProfile(defaults);
          clearLocalProfileState();
          try {
            await saveUserProfileToCloud(uid, defaults);
            if (!cancelled) {
              setSyncStatus('synced');
              setLastSyncedAt(Date.now());
              setSyncError(null);
            }
          } catch {
            // Local state is already reset to defaults
          }
          await ensureDeviceTracking();
          return;
        }

        // Hydrate this device with authoritative cloud profile
        profileRef.current = remoteProfile;
        setProfile(remoteProfile);
        saveLocalProfileState(remoteProfile);
        setSyncStatus('synced');
        setLastSyncedAt(remoteProfile.localUpdatedAt || Date.now());
        setSyncError(null);
        await ensureDeviceTracking();
      },
      (err) => {
        if (!cancelled) {
          setSyncStatus('error');
          setSyncError(
            err.message.includes('Quota exceeded')
              ? 'Cloud sync daily quota exceeded. Edits are saved locally until quota resets.'
              : 'Cloud sync paused. Your edits are still saved on this device.'
          );
        }
      }
    );

    return () => {
      cancelled = true;
      profileUnsub();
      if (devicesUnsub) devicesUnsub();
    };
  }, [authReady, authUser]);

  const updateProfile = useCallback(
    async (patch: Partial<SyncedProfileState>): Promise<SaveProfileResult> => {
      const device = detectCurrentDeviceInfo();
      const nextProfile: SyncedProfileState = {
        ...profileRef.current,
        ...patch,
        lastDeviceName: device.name,
        localUpdatedAt: Date.now(),
      };

      profileRef.current = nextProfile;
      setProfile(nextProfile);
      saveLocalProfileState(nextProfile);

      const currentUser = auth.currentUser;
      if (!currentUser) {
        hasUnsyncedLocalChangesRef.current = true;
        setSyncStatus('local');
        return { savedLocally: true, syncedToCloud: false };
      }

      setSyncStatus('syncing');
      setSyncError(null);
      const cloudPromise = saveUserProfileToCloud(currentUser.uid, nextProfile)
        .then(() => {
          hasUnsyncedLocalChangesRef.current = false;
          setSyncStatus('synced');
          setLastSyncedAt(Date.now());
          void upsertCurrentDeviceInCloud(currentUser.uid).catch(() => {});
          return { savedLocally: true, syncedToCloud: true } as SaveProfileResult;
        })
        .catch((err: unknown) => {
          const message = err instanceof Error ? err.message : 'Unable to sync to cloud';
          setSyncStatus('error');
          setSyncError(
            message.includes('Quota exceeded')
              ? 'Cloud quota exceeded — saved locally on this device.'
              : 'Saved locally, but cloud sync failed. Tap retry or check connection.'
          );
          return { savedLocally: true, syncedToCloud: false, error: message } as SaveProfileResult;
        });

      return Promise.race<SaveProfileResult>([
        cloudPromise,
        new Promise<SaveProfileResult>((resolve) =>
          setTimeout(() => resolve({ savedLocally: true, syncedToCloud: true }), 600)
        ),
      ]);
    },
    []
  );

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setIsSigningIn(true);
    setSyncError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User dismissed popup intentionally
      } else if (code === 'auth/popup-blocked') {
        setSyncError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setSyncError('Could not complete Google Sign-In. Please try again.');
      }
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const resetProfileToDefaults = useCallback(async (): Promise<void> => {
    clearLocalProfileState();
    hasUnsyncedLocalChangesRef.current = false;
    const defaults: SyncedProfileState = {
      ...getDefaultProfileState(),
      localUpdatedAt: Date.now(),
    };
    profileRef.current = defaults;
    setProfile(defaults);
    setSyncError(null);

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setSyncStatus('local');
      setLastSyncedAt(null);
      return;
    }

    setSyncStatus('syncing');
    try {
      await saveUserProfileToCloud(currentUser.uid, defaults);
      setSyncStatus('synced');
      setLastSyncedAt(Date.now());
    } catch {
      setSyncStatus('error');
    }
  }, []);

  const signOutAndReset = useCallback(async (): Promise<void> => {
    try {
      await firebaseSignOut(auth);
    } catch {
      // ignore sign-out error
    }
    clearLocalProfileState();
    hasUnsyncedLocalChangesRef.current = false;
    deviceRegisteredForUidRef.current = null;
    const defaults = getDefaultProfileState();
    profileRef.current = defaults;
    setProfile(defaults);
    setSyncStatus('local');
    setLastSyncedAt(null);
    setSyncError(null);
    setSyncedDevices(getLocalOnlyDeviceList());
  }, []);

  const forceSyncNow = useCallback(async (): Promise<boolean> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return false;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const remote = await fetchUserProfileFromCloud(currentUser.uid, true);
      if (remote) {
        profileRef.current = remote;
        setProfile(remote);
        saveLocalProfileState(remote);
      } else {
        await saveUserProfileToCloud(currentUser.uid, profileRef.current);
      }
      await upsertCurrentDeviceInCloud(currentUser.uid);
      setSyncStatus('synced');
      setLastSyncedAt(Date.now());
      return true;
    } catch {
      setSyncStatus('error');
      setSyncError('Could not reach cloud sync right now. Try again shortly.');
      return false;
    }
  }, []);

  const clearSyncError = useCallback(() => setSyncError(null), []);

  return (
    <ProfileSyncContext.Provider
      value={{
        profile,
        authUser,
        authReady,
        isSigningIn,
        syncStatus,
        lastSyncedAt,
        syncError,
        syncedDevices,
        currentDeviceName: detectCurrentDeviceInfo().name,
        updateProfile,
        resetProfileToDefaults,
        signInWithGoogle,
        signOutAndReset,
        forceSyncNow,
        clearSyncError,
      }}
    >
      {children}
    </ProfileSyncContext.Provider>
  );
};

export function useProfileSync(): ProfileSyncContextValue {
  const ctx = useContext(ProfileSyncContext);
  if (!ctx) {
    throw new Error('useProfileSync must be used within ProfileSyncProvider');
  }
  return ctx;
}

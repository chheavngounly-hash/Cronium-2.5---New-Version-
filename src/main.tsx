import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { ProfileSyncProvider } from './contexts/ProfileSyncContext';
import {
  DEFAULT_STATE_RESET_EPOCH,
  STATE_RESET_EPOCH_STORAGE_KEY,
} from './services/profileSyncService';
import './index.css';

declare global {
  interface Window {
    __CRONIUM_MOUNTED__?: boolean;
  }
}

const PRELOAD_RELOAD_KEY = 'cronium_preload_reload_ts';

function attemptStaleChunkRecovery() {
  try {
    const now = Date.now();
    const lastReload = Number(window.sessionStorage.getItem(PRELOAD_RELOAD_KEY) || '0');
    // Guard against reload loops: at most one automatic recovery reload per 30 seconds
    if (!Number.isNaN(lastReload) && now - lastReload < 30_000) {
      return;
    }
    window.sessionStorage.setItem(PRELOAD_RELOAD_KEY, String(now));
  } catch {
    // If sessionStorage is blocked (strict privacy/WebView), avoid blind infinite reloads
    return;
  }
  window.location.reload();
}

if (typeof window !== 'undefined') {
  try {
    const appliedResetEpoch = window.localStorage.getItem(STATE_RESET_EPOCH_STORAGE_KEY);
    const shouldResetAllPersistedEdits = appliedResetEpoch !== DEFAULT_STATE_RESET_EPOCH;

    // Preserve cross-device synced profile and persistent device identity across reloads
    // AFTER the baseline default-state reset epoch has been applied.
    const PRESERVED_STORAGE_KEYS = shouldResetAllPersistedEdits
      ? new Set(['cronium_device_id_v1'])
      : new Set([
          'cronium_synced_profile_v2',
          'cronium_device_id_v1',
          STATE_RESET_EPOCH_STORAGE_KEY,
        ]);

    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('cronium_') && !PRESERVED_STORAGE_KEYS.has(key)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));

    if (shouldResetAllPersistedEdits) {
      window.localStorage.setItem(STATE_RESET_EPOCH_STORAGE_KEY, DEFAULT_STATE_RESET_EPOCH);
      try {
        const sessionKeysToRemove: string[] = [];
        for (let i = 0; i < window.sessionStorage.length; i++) {
          const sKey = window.sessionStorage.key(i);
          if (sKey && sKey.startsWith('cronium_')) {
            sessionKeysToRemove.push(sKey);
          }
        }
        sessionKeysToRemove.forEach((sKey) => window.sessionStorage.removeItem(sKey));
      } catch {
        // ignore restricted sessionStorage
      }
    }
  } catch {
    // ignore restricted storage environments
  }

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    attemptStaleChunkRecovery();
  });

  window.addEventListener('unhandledrejection', (event) => {
    const message = String(event.reason?.message || event.reason || '');
    if (
      message.includes('Failed to fetch dynamically imported module') ||
      message.includes('Importing a module script failed') ||
      message.includes('ChunkLoadError')
    ) {
      attemptStaleChunkRecovery();
    }
  });

  // Lock screen in place: block browser pinch/double-tap/wheel zoom everywhere
  // EXCEPT inside explicit zoomable media viewers (post photos/videos, profile images, cover backgrounds).
  const isInsideZoomableMedia = (target: EventTarget | null): boolean => {
    return target instanceof Element && Boolean(target.closest('[data-allow-zoom="true"]'));
  };

  const preventGestureZoom = (event: Event) => {
    if (!isInsideZoomableMedia(event.target)) {
      event.preventDefault();
    }
  };
  document.addEventListener('gesturestart', preventGestureZoom, { passive: false });
  document.addEventListener('gesturechange', preventGestureZoom, { passive: false });
  document.addEventListener('gestureend', preventGestureZoom, { passive: false });

  document.addEventListener(
    'touchmove',
    (event: TouchEvent) => {
      if (event.touches.length > 1 && !isInsideZoomableMedia(event.target)) {
        event.preventDefault();
      }
    },
    { passive: false }
  );

  let lastTouchEndTs = 0;
  document.addEventListener(
    'touchend',
    (event: TouchEvent) => {
      if (isInsideZoomableMedia(event.target)) return;
      const now = Date.now();
      if (now - lastTouchEndTs <= 300) {
        const target = event.target;
        const isInteractiveInput =
          target instanceof Element &&
          Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
        if (!isInteractiveInput) {
          event.preventDefault();
        }
      }
      lastTouchEndTs = now;
    },
    { passive: false }
  );

  window.addEventListener(
    'wheel',
    (event: WheelEvent) => {
      if ((event.ctrlKey || event.metaKey) && !isInsideZoomableMedia(event.target)) {
        event.preventDefault();
      }
    },
    { passive: false }
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  window.__CRONIUM_MOUNTED__ = true;
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <ProfileSyncProvider>
          <App />
        </ProfileSyncProvider>
      </AppErrorBoundary>
    </React.StrictMode>
  );
}

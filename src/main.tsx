import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { ProfileSyncProvider } from './contexts/ProfileSyncContext';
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
  // Always reset all user edits back to default state whenever the page is refreshed
  try {
    const localKeysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('cronium_') && key !== 'cronium_device_id_v1') {
        localKeysToRemove.push(key);
      }
    }
    localKeysToRemove.forEach((key) => window.localStorage.removeItem(key));

    const sessionKeysToRemove: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const sKey = window.sessionStorage.key(i);
      if (sKey && sKey.startsWith('cronium_') && sKey !== PRELOAD_RELOAD_KEY) {
        sessionKeysToRemove.push(sKey);
      }
    }
    sessionKeysToRemove.forEach((sKey) => window.sessionStorage.removeItem(sKey));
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

  // Lock screen zoom ONLY on smartphones (laptops, desktops & tablets retain normal zoom).
  // On smartphones, zoom remains enabled inside explicit zoomable media viewers (photos, videos in posts, profile images, backgrounds).
  const isSmartphoneDevice = (): boolean => {
    const ua = navigator.userAgent || '';
    const isPhoneUa = /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry/i.test(ua);
    const isCoarseSmall =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse) and (max-width: 767px)').matches;
    return isPhoneUa || isCoarseSmall;
  };

  const isInsideZoomableMedia = (target: EventTarget | null): boolean => {
    return target instanceof Element && Boolean(target.closest('[data-allow-zoom="true"]'));
  };

  const preventSmartphoneGestureZoom = (event: Event) => {
    if (isSmartphoneDevice() && !isInsideZoomableMedia(event.target)) {
      event.preventDefault();
    }
  };
  document.addEventListener('gesturestart', preventSmartphoneGestureZoom, { passive: false });
  document.addEventListener('gesturechange', preventSmartphoneGestureZoom, { passive: false });
  document.addEventListener('gestureend', preventSmartphoneGestureZoom, { passive: false });

  document.addEventListener(
    'touchmove',
    (event: TouchEvent) => {
      if (isSmartphoneDevice() && event.touches.length > 1 && !isInsideZoomableMedia(event.target)) {
        event.preventDefault();
      }
    },
    { passive: false }
  );

  let lastTouchEndTs = 0;
  document.addEventListener(
    'touchend',
    (event: TouchEvent) => {
      if (!isSmartphoneDevice() || isInsideZoomableMedia(event.target)) return;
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

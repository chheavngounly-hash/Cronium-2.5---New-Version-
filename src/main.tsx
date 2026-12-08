import './utils/resetSessionStorage';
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
    if (event.cancelable && isSmartphoneDevice() && !isInsideZoomableMedia(event.target)) {
      event.preventDefault();
    }
  };
  document.addEventListener('gesturestart', preventSmartphoneGestureZoom, { passive: false });
  document.addEventListener('gesturechange', preventSmartphoneGestureZoom, { passive: false });
  document.addEventListener('gestureend', preventSmartphoneGestureZoom, { passive: false });

  // Attach a non-passive touchmove guard ONLY while 2+ fingers are on screen on a smartphone.
  // Keeping single-finger scrolling completely free of non-passive document touch listeners
  // prevents mobile Safari / Chrome compositor scroll stalls and screen locks during navigation.
  let multiTouchGuardAttached = false;

  const preventSmartphonePinchMove = (event: TouchEvent) => {
    if (
      event.touches.length > 1 &&
      event.cancelable &&
      isSmartphoneDevice() &&
      !isInsideZoomableMedia(event.target)
    ) {
      event.preventDefault();
    }
  };

  const detachMultiTouchGuard = () => {
    if (!multiTouchGuardAttached) return;
    document.removeEventListener('touchmove', preventSmartphonePinchMove);
    multiTouchGuardAttached = false;
  };

  document.addEventListener(
    'touchstart',
    (event: TouchEvent) => {
      if (
        event.touches.length > 1 &&
        isSmartphoneDevice() &&
        !isInsideZoomableMedia(event.target)
      ) {
        if (!multiTouchGuardAttached) {
          document.addEventListener('touchmove', preventSmartphonePinchMove, { passive: false });
          multiTouchGuardAttached = true;
        }
      } else {
        detachMultiTouchGuard();
      }
    },
    { passive: true }
  );

  const handleTouchRelease = (event: TouchEvent) => {
    if (event.touches.length <= 1) {
      detachMultiTouchGuard();
    }
  };

  document.addEventListener('touchend', handleTouchRelease, { passive: true });
  document.addEventListener('touchcancel', handleTouchRelease, { passive: true });

  // Keep the app root synced to the real visible viewport across iOS Safari, Android Chrome,
  // portrait/landscape rotation, tablet split-view, desktop resize, and virtual keyboard toggles.
  const VIEWPORT_LOCKED_CONTENT =
    'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover';

  let lastZoomResetAt = 0;
  const resetSmartphoneViewportZoomIfNeeded = () => {
    if (!isSmartphoneDevice()) return;
    const vv = window.visualViewport;
    if (!vv || vv.scale <= 1.01) return;
    if (isInsideZoomableMedia(document.activeElement)) return;
    const now = Date.now();
    if (now - lastZoomResetAt < 250) return;
    lastZoomResetAt = now;

    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (meta) {
      meta.setAttribute(
        'content',
        'width=device-width, initial-scale=1.0, maximum-scale=1.01, user-scalable=no, viewport-fit=cover'
      );
      window.requestAnimationFrame(() => {
        meta.setAttribute('content', VIEWPORT_LOCKED_CONTENT);
        window.scrollTo(0, 0);
      });
    } else {
      window.scrollTo(0, 0);
    }
  };

  let viewportSyncRaf: number | null = null;
  const syncAppViewport = () => {
    if (viewportSyncRaf !== null) {
      window.cancelAnimationFrame(viewportSyncRaf);
    }
    viewportSyncRaf = window.requestAnimationFrame(() => {
      viewportSyncRaf = null;
      const vv = window.visualViewport;
      const onPhone = isSmartphoneDevice();
      const isZoomedIn = Boolean(vv && vv.scale > 1.01);

      if (onPhone && isZoomedIn) {
        resetSmartphoneViewportZoomIfNeeded();
      }

      const nextHeight =
        vv && !isZoomedIn ? Math.round(vv.height) : Math.round(window.innerHeight);

      if (nextHeight > 120) {
        document.documentElement.style.setProperty('--app-height', `${nextHeight}px`);
      }

      // Prevent iOS Safari from leaving the fixed shell shifted horizontally or vertically
      if ((onPhone || !isZoomedIn) && (window.scrollY !== 0 || window.scrollX !== 0)) {
        window.scrollTo(0, 0);
      }
    });
  };

  syncAppViewport();
  window.addEventListener('resize', syncAppViewport, { passive: true });
  window.addEventListener('orientationchange', () => {
    syncAppViewport();
    window.setTimeout(syncAppViewport, 180);
  });
  window.visualViewport?.addEventListener('resize', syncAppViewport, { passive: true });
  window.visualViewport?.addEventListener('scroll', syncAppViewport, { passive: true });
  document.addEventListener(
    'focusin',
    () => {
      if (isSmartphoneDevice()) {
        window.setTimeout(syncAppViewport, 60);
      }
    },
    { passive: true }
  );
  document.addEventListener(
    'focusout',
    () => {
      window.setTimeout(() => {
        resetSmartphoneViewportZoomIfNeeded();
        syncAppViewport();
      }, 120);
    },
    { passive: true }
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

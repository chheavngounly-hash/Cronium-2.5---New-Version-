import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Smartphone,
  Laptop,
  Tablet,
  RefreshCw,
  CheckCircle2,
  Shield,
  ArrowLeft,
  Wifi,
  Cloud,
  LogOut,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { syncService } from '../services/sync';
import { useProfileSync } from '../contexts/ProfileSyncContext';

interface DeviceSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeviceSyncModal: React.FC<DeviceSyncModalProps> = ({ isOpen, onClose }) => {
  const {
    authUser,
    isSigningIn,
    syncStatus,
    lastSyncedAt,
    syncError,
    syncedDevices,
    signInWithGoogle,
    signOutAndReset,
    forceSyncNow,
  } = useProfileSync();

  const [syncing, setSyncing] = useState(false);

  if (!isOpen) return null;

  const handleForceSync = async () => {
    setSyncing(true);
    syncService.broadcast('DEVICE_PING', { ping: Date.now() });
    if (authUser) {
      await forceSyncNow();
    } else {
      await new Promise((r) => setTimeout(r, 450));
    }
    setSyncing(false);
  };

  const formattedLastSync = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : authUser
    ? 'Live'
    : 'Local only';

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'desktop':
        return <Laptop className="w-5 h-5 text-indigo-500" />;
      case 'tablet':
        return <Tablet className="w-5 h-5 text-sky-500" />;
      default:
        return <Smartphone className="w-5 h-5 text-emerald-500" />;
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 h-[100dvh] z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[436px] max-h-[min(88dvh,736px)] bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 text-left relative overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <RefreshCw className={`w-4 h-4 ${syncing || syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[16px] font-bold text-slate-900 dark:text-white font-display truncate">
                Cross-Device Cloud Sync
              </h3>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                <Wifi className={`w-3 h-3 shrink-0 ${authUser ? 'text-emerald-500' : 'text-amber-500'}`} />
                <span className="truncate">
                  {authUser
                    ? `Synced to ${authUser.email || 'Google Account'}`
                    : 'Sign in with Google to sync phone & laptop'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="px-5 py-4 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-4">
          {!authUser ? (
            <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/70 space-y-3">
              <div className="flex items-start gap-2.5">
                <Cloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-bold text-slate-900 dark:text-white">
                    Sync your profile across smartphone &amp; laptop
                  </p>
                  <p className="text-[12px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    Sign in with the same Google account on your phone and laptop so every profile edit, photo, frame, link, and achievement stays identical everywhere.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={isSigningIn}
                className="w-full py-2.5 px-4 rounded-xl bg-[#633BF5] hover:bg-[#522CD6] disabled:opacity-60 text-white text-[13px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer touch-manipulation"
              >
                {isSigningIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <Cloud className="w-4 h-4" />
                    <span>Sign in with Google to Sync</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[12.5px] font-bold text-slate-900 dark:text-white block truncate">
                    {syncStatus === 'syncing' ? 'Syncing changes...' : 'Profile synced across devices'}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                    {authUser.email}
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono shrink-0">
                {formattedLastSync}
              </span>
            </div>
          )}

          {syncError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-[12px] text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{syncError}</span>
            </div>
          )}

          {/* Device List */}
          <div className="space-y-2.5">
            <span className="text-[11.5px] font-semibold text-slate-400 uppercase tracking-wider block">
              Synced Devices ({syncedDevices.length})
            </span>
            {syncedDevices.map((device) => (
              <div
                key={device.id}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition-colors ${
                  device.isCurrent
                    ? 'bg-slate-50 dark:bg-slate-800/80 border-indigo-200 dark:border-indigo-800/60'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {getDeviceIcon(device.type)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[13px] font-bold text-slate-900 dark:text-white truncate">
                        {device.name}
                      </span>
                      {device.isCurrent && (
                        <span className="text-[10px] font-semibold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full shrink-0">
                          This device
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                      {device.os} · {device.lastSync}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px]">{authUser ? 'Live' : 'Local'}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Security Info */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-[11.5px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
            <Shield className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <p>
              Profile customizations, photos, links, and achievements are stored privately under your authenticated account and updated in real time across devices.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {authUser ? (
            <>
              <button
                type="button"
                onClick={async () => {
                  await signOutAndReset();
                  onClose();
                }}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-rose-600 dark:text-rose-400 text-[12.5px] font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer touch-manipulation"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
              <button
                type="button"
                onClick={() => void handleForceSync()}
                disabled={syncing}
                className="flex-1 py-2.5 px-4 bg-[#633BF5] hover:bg-[#522CD6] active:scale-[0.98] disabled:opacity-60 text-white text-[13px] font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer touch-manipulation"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[13px] font-bold rounded-xl transition-colors cursor-pointer touch-manipulation"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};

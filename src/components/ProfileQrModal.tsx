import React, { useState, useMemo } from 'react';
import { Sun, ArrowLeft, Check, Link2, Share } from 'lucide-react';
import { UserPlan } from '../types';
import { notificationService } from '../services/notifications';
import { getProfileBadgeStyle } from '../utils/profileBadge';

interface ProfileQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  username: string;
  avatar: string;
  title?: string;
  status?: 'online' | 'away' | 'offline';
  meshKey: string;
  isCurrentUser?: boolean;
  userPlan?: UserPlan;
}

const QR_SIZE = 25;

function isFinderZone(r: number, c: number): boolean {
  const topLeft = r <= 7 && c <= 7;
  const topRight = r <= 7 && c >= QR_SIZE - 8;
  const bottomLeft = r >= QR_SIZE - 8 && c <= 7;
  const centerLogo = r >= 10 && r <= 14 && c >= 10 && c <= 14;
  return topLeft || topRight || bottomLeft || centerLogo;
}

function generateQrCells(seed: string): Array<{ r: number; c: number }> {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < QR_SIZE; r++) {
    for (let c = 0; c < QR_SIZE; c++) {
      if (isFinderZone(r, c)) continue;
      // Timing patterns along row 6 and col 6 for authentic QR geometry
      if (r === 6 || c === 6) {
        if ((r + c) % 2 === 0) cells.push({ r, c });
        continue;
      }
      // Small bottom-right alignment marker typical of Version 2 (25x25) QR codes
      if (r >= 16 && r <= 20 && c >= 16 && c <= 20) {
        const dr = Math.abs(r - 18);
        const dc = Math.abs(c - 18);
        if (dr === 2 || dc === 2 || (dr === 0 && dc === 0)) {
          cells.push({ r, c });
        }
        continue;
      }
      h = Math.imul(h ^ (r * 37 + c * 19 + 11), 1664525) + 1013904223;
      if (((h >>> 16) & 127) < 66) {
        cells.push({ r, c });
      }
    }
  }
  return cells;
}

function deriveHandshakeKey(meshKey: string): string {
  const hexChars = meshKey.replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
  const base = (hexChars || '7F9B48C2E390812F').padEnd(16, 'A');
  const reversed = base.split('').reverse().join('');
  return `0x${reversed.slice(0, 4)}${reversed.slice(4, 8)}${reversed.slice(8, 12)}${reversed.slice(12, 16)}`;
}

export const ProfileQrModal: React.FC<ProfileQrModalProps> = ({
  isOpen,
  onClose,
  name,
  username,
  avatar,
  title,
  status = 'online',
  meshKey,
  isCurrentUser,
  userPlan,
}) => {
  const [activeTab, setActiveTab] = useState<'connect' | 'handshake'>('connect');
  const [maxBrightness, setMaxBrightness] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<'link' | 'share' | null>(null);

  const normalizedHandle = username.startsWith('@') ? username : `@${username}`;
  const cleanHandle = normalizedHandle.replace(/^@/, '');
  const handshakeKey = useMemo(() => deriveHandshakeKey(meshKey), [meshKey]);
  const activeKey = activeTab === 'connect' ? meshKey.replace(/\s*·\s*/g, '') : handshakeKey;

  const qrCells = useMemo(
    () => generateQrCells(`${name}::${activeKey}::${activeTab}`),
    [name, activeKey, activeTab]
  );

  if (!isOpen) return null;

  const statusDotClass =
    status === 'online' ? 'bg-[#10B981]' : status === 'away' ? 'bg-orange-500' : 'bg-slate-400';

  const shortTitle = title
    ? title.split('•')[0].split('&')[0].trim()
    : 'Verified Member';

  const passUrl = `https://cronium.network/pass/@${cleanHandle}?mode=${activeTab}&key=${activeKey}`;

  const handleCopyValue = (value: string, target: 'link' | 'share') => {
    try {
      navigator.clipboard?.writeText(value);
      notificationService.playSentChime();
    } catch {
      // ignore clipboard errors
    }
    setCopiedTarget(target);
    setTimeout(() => setCopiedTarget(null), 2000);
  };

  const handleSharePass = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${name} (${normalizedHandle}) · Cronium Pass`,
          text:
            activeTab === 'connect'
              ? `Connect & verify ${name} on Cronium`
              : `Start a direct encrypted handshake with ${name} on Cronium`,
          url: passUrl,
        });
        notificationService.playSentChime();
        setCopiedTarget('share');
        setTimeout(() => setCopiedTarget(null), 2000);
        return;
      } catch {
        // Fallback to copying link if native share is cancelled or unavailable in iframe
      }
    }
    handleCopyValue(passUrl, 'share');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name} QR Pass`}
      className={`fixed inset-0 z-[90] flex items-center justify-center p-3 animate-in fade-in duration-150 transition-colors ${
        maxBrightness ? 'bg-slate-950/85 backdrop-blur-sm' : 'bg-slate-950/55 backdrop-blur-[2px]'
      }`}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className={`w-full max-w-[430px] max-h-[90dvh] rounded-[30px] px-5 pt-2.5 pb-6 relative transition-all text-center flex flex-col justify-between overflow-y-auto ${
          maxBrightness
            ? 'bg-white text-slate-950 border border-white shadow-[0_0_60px_rgba(255,255,255,0.5)]'
            : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-800 shadow-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Section: Grab Handle, Controls & Identity */}
        <div>
          {/* Subtle Top Grab Handle */}
          <div
            className={`w-10 h-1 rounded-full mx-auto mb-3.5 ${
              maxBrightness ? 'bg-slate-200' : 'bg-slate-200/90 dark:bg-slate-700'
            }`}
          />

          {/* Top Bar: Left Back Arrow + Max Brightness Pill */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer active:scale-95 ${
                maxBrightness
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  : 'bg-[#F5F7FA] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
              aria-label="Back from QR card"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => setMaxBrightness((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-[12px] font-medium transition-all cursor-pointer active:scale-95 ${
                maxBrightness
                  ? 'bg-amber-50 border-amber-300 text-amber-700 shadow-2xs'
                  : 'bg-[#F8FAFC] dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-pressed={maxBrightness}
            >
              <Sun
                className={`w-3.5 h-3.5 ${
                  maxBrightness ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'
                }`}
              />
              <span>Max Brightness</span>
            </button>
          </div>

          {/* Centered Profile Identity */}
          <div className="mt-2.5 flex flex-col items-center">
            <div className="relative">
              <img
                src={avatar}
                alt={name}
                className={`w-[74px] h-[74px] rounded-full object-cover object-top shadow-sm bg-slate-100 ${
                  maxBrightness
                    ? 'ring-[3px] ring-white'
                    : 'ring-[3px] ring-white dark:ring-slate-900'
                }`}
              />
              <span
                className={`absolute bottom-0 right-0 w-[18px] h-[18px] ${statusDotClass} rounded-full border-[3px] ${
                  maxBrightness ? 'border-white' : 'border-white dark:border-slate-900'
                }`}
              />
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 max-w-full px-2">
              <h3
                className={`text-[21px] font-bold tracking-[-0.025em] leading-tight truncate ${
                  maxBrightness ? 'text-slate-950' : 'text-slate-950 dark:text-white'
                }`}
              >
                {name}
              </h3>
              {(() => {
                const badge = getProfileBadgeStyle(name, { isCurrentUser, userPlan });
                return (
                  <span
                    title={badge.title}
                    className={`w-[20px] h-[20px] rounded-full inline-flex items-center justify-center shrink-0 text-white ${badge.bgClass}`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                );
              })()}
            </div>

            <p
              className={`mt-1 text-[13px] font-normal truncate max-w-[380px] ${
                maxBrightness ? 'text-slate-500' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {normalizedHandle} · {shortTitle}
            </p>
          </div>
        </div>

        {/* Middle Section: Clean Framed QR Pass Container */}
        <div
          className={`my-5 px-4.5 pt-5 pb-7 rounded-[28px] border flex flex-col items-center ${
            maxBrightness
              ? 'bg-[#F8FAFD] border-slate-200/75'
              : 'bg-[#F8FAFD] dark:bg-slate-800/45 border-slate-200/75 dark:border-slate-800'
          }`}
        >
          {/* Segmented Pill Tab Switcher */}
          <div
            className={`w-full grid grid-cols-2 p-1 rounded-full ${
              maxBrightness ? 'bg-[#EEF1F6]' : 'bg-[#EEF1F6] dark:bg-slate-800/90'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('connect')}
              className={`py-2 px-3 rounded-full text-[12.5px] transition-all cursor-pointer ${
                activeTab === 'connect'
                  ? maxBrightness
                    ? 'bg-white text-slate-950 font-semibold shadow-2xs'
                    : 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-semibold shadow-2xs'
                  : maxBrightness
                  ? 'text-slate-500 font-medium hover:text-slate-700'
                  : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Connect &amp; Verify
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('handshake')}
              className={`py-2 px-3 rounded-full text-[12.5px] transition-all cursor-pointer ${
                activeTab === 'handshake'
                  ? maxBrightness
                    ? 'bg-white text-slate-950 font-semibold shadow-2xs'
                    : 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-semibold shadow-2xs'
                  : maxBrightness
                  ? 'text-slate-500 font-medium hover:text-slate-700'
                  : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Direct Handshake
            </button>
          </div>

          {/* Elevated Pure White Square QR Card */}
          <div className="mt-6 w-[280px] h-[280px] rounded-[26px] bg-white p-5 shadow-[0_10px_32px_rgba(15,23,42,0.06)] border border-slate-100/80 flex items-center justify-center relative">
            <svg
              viewBox={`0 0 ${QR_SIZE * 10} ${QR_SIZE * 10}`}
              className="w-full h-full"
              role="img"
              aria-label={`QR code for ${name}`}
            >
              {/* Top-Left Finder Pattern */}
              <rect x="0" y="0" width="70" height="70" rx="14" fill="#0F172A" />
              <rect x="10" y="10" width="50" height="50" rx="8" fill="#FFFFFF" />
              <rect x="20" y="20" width="30" height="30" rx="5" fill="#0F172A" />

              {/* Top-Right Finder Pattern */}
              <rect x={(QR_SIZE - 7) * 10} y="0" width="70" height="70" rx="14" fill="#0F172A" />
              <rect x={(QR_SIZE - 6) * 10} y="10" width="50" height="50" rx="8" fill="#FFFFFF" />
              <rect x={(QR_SIZE - 5) * 10} y="20" width="30" height="30" rx="5" fill="#0F172A" />

              {/* Bottom-Left Finder Pattern */}
              <rect x="0" y={(QR_SIZE - 7) * 10} width="70" height="70" rx="14" fill="#0F172A" />
              <rect x="10" y={(QR_SIZE - 6) * 10} width="50" height="50" rx="8" fill="#FFFFFF" />
              <rect x="20" y={(QR_SIZE - 5) * 10} width="30" height="30" rx="5" fill="#0F172A" />

              {/* High-Density Deterministic Matrix Modules */}
              {qrCells.map((cell) => (
                <rect
                  key={`${cell.r}-${cell.c}`}
                  x={cell.c * 10 + 0.75}
                  y={cell.r * 10 + 0.75}
                  width="8.5"
                  height="8.5"
                  rx="2.1"
                  fill="#0F172A"
                />
              ))}
            </svg>

            {/* Centered Soft Lavender Cronium Emblem */}
            <div className="absolute w-10 h-10 rounded-xl bg-[#F5F2FF] border-[3px] border-white flex items-center justify-center shadow-2xs">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4.5 5.2L19.8 11.1L12.9 13.4L10.6 20.3L4.5 5.2Z"
                  fill="#633BF5"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom Dual Action Pills */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handleSharePass}
            className="py-3.5 px-4 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(99,59,245,0.28)] transition-all cursor-pointer active:scale-[0.98]"
          >
            {copiedTarget === 'share' ? (
              <>
                <Check className="w-4 h-4 text-emerald-300 stroke-[2.4]" />
                <span>Pass Shared</span>
              </>
            ) : (
              <>
                <Share className="w-4 h-4 stroke-[2.1]" />
                <span>Share Pass</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleCopyValue(passUrl, 'link')}
            className={`py-3.5 px-4 rounded-full border text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
              maxBrightness
                ? 'bg-[#FAFBFD] hover:bg-slate-50 border-slate-200/90 text-slate-950'
                : 'bg-[#FAFBFD] dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-slate-200/85 dark:border-slate-700 text-slate-950 dark:text-white'
            }`}
          >
            {copiedTarget === 'link' ? (
              <>
                <Check className="w-4 h-4 text-emerald-500 stroke-[2.4]" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4 text-slate-500 dark:text-slate-400 stroke-[2]" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

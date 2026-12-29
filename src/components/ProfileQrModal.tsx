import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Sun,
  ArrowLeft,
  Check,
  Link2,
  Share,
  Hand,
  Camera,
  RefreshCw,
  ShieldCheck,
  Lock,
  ScanLine,
  RotateCcw,
} from 'lucide-react';
import { UserPlan } from '../types';
import { notificationService } from '../services/notifications';
import { getProfileBadgeStyle } from '../utils/profileBadge';
import { VerificationBadge } from './VerificationBadge';
import { CroniumLogo } from './CroniumLogo';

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
  zIndexClass?: string;
}

interface RegisteredHandprint {
  palmId: string;
  hand: 'Right' | 'Left';
  registeredAt: string;
  ownerName: string;
}

interface ScannedPeerMatch {
  name: string;
  handle: string;
  avatar: string;
  role: string;
  palmHash: string;
}

const HANDPRINT_STORAGE_KEY = 'cronium_registered_handprint_v1';

const NEARBY_HANDPRINT_PEERS: ScannedPeerMatch[] = [
  {
    name: 'Elena Rostova',
    handle: '@elena.rostova',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=240&h=240&fit=crop&crop=faces',
    role: 'Applied Cryptography Researcher',
    palmHash: 'PLM-8E4A-91C2',
  },
  {
    name: 'Dr. Marcus Vance',
    handle: '@marcus.vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&h=240&fit=crop&crop=faces',
    role: 'Distributed Systems Fellow',
    palmHash: 'PLM-3F7B-40D8',
  },
  {
    name: 'Maya Lin',
    handle: '@mayalin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&h=240&fit=crop&crop=faces',
    role: 'Staff ML Architect',
    palmHash: 'PLM-6A2D-77E5',
  },
];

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

function derivePalmId(meshKey: string): string {
  const hexChars = meshKey.replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
  const base = (hexChars || '7F9B48C2E390').padEnd(12, 'A');
  return `PLM-${base.slice(0, 4)}-${base.slice(4, 8)}`;
}

function loadRegisteredHandprint(): RegisteredHandprint | null {
  try {
    const raw = localStorage.getItem(HANDPRINT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RegisteredHandprint;
    if (parsed && typeof parsed.palmId === 'string' && parsed.palmId.length > 0) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

const PalmOutlineSvg: React.FC<{
  className?: string;
  active?: boolean;
  verified?: boolean;
}> = ({ className = 'w-40 h-40', active = false, verified = false }) => {
  const strokeClass = verified
    ? 'stroke-emerald-400'
    : active
    ? 'stroke-[#A78BFA]'
    : 'stroke-white/80';

  return (
    <svg
      viewBox="0 0 160 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Anatomical open palm silhouette */}
      <path
        d="M52 160 C46 150 40 136 38 118 L34 86 C33 78 39 74 44 77 C48 80 50 88 52 98 L53 46 C53 38 64 38 64 46 L65 86 L67 30 C67 22 79 22 79 30 L80 84 L84 26 C84 18 96 18 96 26 L96 86 L101 40 C102 32 113 33 112 42 L108 98 C113 92 121 84 127 81 C133 78 139 84 135 92 L120 124 C114 139 108 151 102 160"
        className={`${strokeClass} transition-colors duration-300`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={verified ? undefined : '5 4'}
      />
      {/* Subtle palm crease & vein geometry nodes */}
      <path
        d="M58 112 C69 107 85 107 98 113"
        className={`${strokeClass} opacity-65`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M61 124 C74 120 87 123 96 131"
        className={`${strokeClass} opacity-50`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle
        cx="78"
        cy="115"
        r="3.2"
        className={verified ? 'fill-emerald-400' : active ? 'fill-[#A78BFA]' : 'fill-white/75'}
      />
      <circle
        cx="64"
        cy="103"
        r="2.4"
        className={verified ? 'fill-emerald-400' : active ? 'fill-[#A78BFA]' : 'fill-white/60'}
      />
      <circle
        cx="93"
        cy="104"
        r="2.4"
        className={verified ? 'fill-emerald-400' : active ? 'fill-[#A78BFA]' : 'fill-white/60'}
      />
    </svg>
  );
};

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
  zIndexClass = 'z-[110]',
}) => {
  const [activeTab, setActiveTab] = useState<'connect' | 'handprint'>('connect');
  const [maxBrightness, setMaxBrightness] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<'link' | 'share' | null>(null);

  // Handprint registration & live camera scanner state
  const [registeredHandprint, setRegisteredHandprint] = useState<RegisteredHandprint | null>(() =>
    loadRegisteredHandprint()
  );
  const [selectedHand, setSelectedHand] = useState<'Right' | 'Left'>('Right');
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollProgress, setEnrollProgress] = useState(0);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [cameraState, setCameraState] = useState<'idle' | 'starting' | 'active' | 'fallback'>('idle');
  const [isScanningOther, setIsScanningOther] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scannedMatch, setScannedMatch] = useState<ScannedPeerMatch | null>(null);
  const peerIndexRef = useRef(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const normalizedHandle = username.startsWith('@') ? username : `@${username}`;
  const cleanHandle = normalizedHandle.replace(/^@/, '');
  const activeKey = meshKey.replace(/\s*·\s*/g, '');

  const qrCells = useMemo(
    () => generateQrCells(`${name}::${activeKey}::connect`),
    [name, activeKey]
  );

  const clearActiveTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraState('idle');
  }, []);

  const startCamera = useCallback(
    async (mode: 'user' | 'environment') => {
      stopCamera();
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        setCameraState('fallback');
        return;
      }

      setCameraState('starting');
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { exact: mode },
              width: { ideal: 720 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: mode },
              width: { ideal: 720 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraState('active');
      } catch {
        setCameraState('fallback');
      }
    },
    [stopCamera]
  );

  // Determine whether camera should be live right now
  const shouldRunCamera =
    isOpen &&
    activeTab === 'handprint' &&
    !scannedMatch &&
    (isEnrolling || Boolean(registeredHandprint));

  useEffect(() => {
    if (!shouldRunCamera) {
      stopCamera();
      return;
    }
    void startCamera(facingMode);
    return () => {
      stopCamera();
    };
  }, [shouldRunCamera, facingMode, startCamera, stopCamera]);

  // Clean up timers and transient state when modal closes
  useEffect(() => {
    if (!isOpen) {
      clearActiveTimer();
      stopCamera();
      setIsEnrolling(false);
      setEnrollProgress(0);
      setIsScanningOther(false);
      setScanProgress(0);
      setScannedMatch(null);
    }
  }, [isOpen, clearActiveTimer, stopCamera]);

  // Ensure cleanup on unmount
  useEffect(() => {
    return () => {
      clearActiveTimer();
      stopCamera();
    };
  }, [clearActiveTimer, stopCamera]);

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
              : `Verify via handprint scan with ${name} on Cronium`,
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

  const handleBeginEnrollment = () => {
    clearActiveTimer();
    setScannedMatch(null);
    setIsScanningOther(false);
    setScanProgress(0);
    setEnrollProgress(0);
    setFacingMode('environment');
    setIsEnrolling(true);
  };

  const handleCaptureHandprintEnrollment = () => {
    if (enrollProgress > 0 && enrollProgress < 100) return;
    clearActiveTimer();
    setEnrollProgress(8);
    timerRef.current = window.setInterval(() => {
      setEnrollProgress((prev) => {
        const next = Math.min(100, prev + 11);
        if (next >= 100) {
          clearActiveTimer();
          const record: RegisteredHandprint = {
            palmId: derivePalmId(`${meshKey}-${selectedHand}`),
            hand: selectedHand,
            registeredAt: new Date().toISOString(),
            ownerName: name,
          };
          try {
            localStorage.setItem(HANDPRINT_STORAGE_KEY, JSON.stringify(record));
          } catch {
            // ignore storage errors
          }
          setRegisteredHandprint(record);
          setIsEnrolling(false);
          setEnrollProgress(0);
          notificationService.playSentChime();
        }
        return next;
      });
    }, 180);
  };

  const handleCancelEnrollment = () => {
    clearActiveTimer();
    setIsEnrolling(false);
    setEnrollProgress(0);
  };

  const handleStartScanOtherHand = () => {
    if (!registeredHandprint || isScanningOther) return;
    clearActiveTimer();
    setScannedMatch(null);
    setIsScanningOther(true);
    setScanProgress(10);

    timerRef.current = window.setInterval(() => {
      setScanProgress((prev) => {
        const next = Math.min(100, prev + 12);
        if (next >= 100) {
          clearActiveTimer();
          setIsScanningOther(false);
          setScanProgress(0);
          const match: ScannedPeerMatch = !isCurrentUser
            ? {
                name,
                handle: normalizedHandle,
                avatar,
                role: shortTitle,
                palmHash: derivePalmId(`${meshKey}-${name}`),
              }
            : NEARBY_HANDPRINT_PEERS[peerIndexRef.current++ % NEARBY_HANDPRINT_PEERS.length];
          setScannedMatch(match);
          notificationService.playSentChime();
        }
        return next;
      });
    }, 170);
  };

  const handleResetRegistration = () => {
    clearActiveTimer();
    setScannedMatch(null);
    setIsScanningOther(false);
    setScanProgress(0);
    setEnrollProgress(0);
    setIsEnrolling(true);
  };

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name} QR Pass`}
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-3 animate-in fade-in duration-150 transition-colors ${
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
                  ? 'bg-white border-slate-200/80 text-slate-700 shadow-2xs'
                  : 'bg-[#F8FAFC] dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-pressed={maxBrightness}
            >
              <Sun
                className={`w-3.5 h-3.5 ${
                  maxBrightness ? 'text-slate-500' : 'text-slate-500 dark:text-slate-400'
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
                className={`text-[19.5px] min-[410px]:text-[22.5px] font-bold tracking-[-0.025em] leading-tight truncate ${
                  maxBrightness ? 'text-slate-950' : 'text-slate-950 dark:text-white'
                }`}
              >
                {name}
              </h3>
              {(() => {
                const badge = getProfileBadgeStyle(name, { isCurrentUser, userPlan });
                return (
                  <VerificationBadge tier={badge.tier} size={21} title={badge.title} />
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

        {/* Middle Section: Clean Framed Pass / Handprint Scanner Container */}
        <div
          className={`my-5 px-4.5 pt-5 pb-6 rounded-[28px] border flex flex-col items-center ${
            maxBrightness
              ? 'bg-[#F8FAFD] border-slate-200/80'
              : 'bg-[#F8FAFD] dark:bg-slate-800/45 border-slate-200/80 dark:border-slate-800'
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
              onClick={() => {
                clearActiveTimer();
                setIsEnrolling(false);
                setIsScanningOther(false);
                setActiveTab('connect');
              }}
              className={`py-2.5 px-2.5 rounded-full text-[13px] whitespace-nowrap transition-all cursor-pointer ${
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
              onClick={() => setActiveTab('handprint')}
              className={`py-2.5 px-2.5 rounded-full text-[13px] whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'handprint'
                  ? maxBrightness
                    ? 'bg-white text-slate-950 font-semibold shadow-2xs'
                    : 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-semibold shadow-2xs'
                  : maxBrightness
                  ? 'text-slate-500 font-medium hover:text-slate-700'
                  : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Handprint Scan
            </button>
          </div>

          {activeTab === 'connect' ? (
            /* Elevated Pure White Square QR Card */
            <div className="mt-6 w-[280px] h-[280px] rounded-[26px] bg-white p-5 shadow-[0_10px_32px_rgba(15,23,42,0.06)] border border-slate-200/80 flex items-center justify-center relative">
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

              {/* Centered Cronium Brand Emblem */}
              <div className="absolute w-11 h-11 rounded-xl bg-white border-[3px] border-white flex items-center justify-center shadow-sm">
                <CroniumLogo variant="app-icon" className="w-full h-full rounded-lg border border-slate-200/70" />
              </div>
            </div>
          ) : !registeredHandprint && !isEnrolling ? (
            /* Step 1: Must Register Handprint Before Scanning Others */
            <div className="mt-5 w-full max-w-[300px] min-h-[280px] rounded-[26px] bg-white dark:bg-slate-900 px-5 py-6 shadow-[0_10px_32px_rgba(15,23,42,0.06)] border border-slate-200/80 dark:border-slate-800 flex flex-col items-center justify-center">
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-2xl bg-[#F5F7FA] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200">
                  <Hand className="w-8 h-8 stroke-[1.75]" />
                </div>
                <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#6C2CF6] text-white ring-2 ring-white dark:ring-slate-900 flex items-center justify-center shadow-xs">
                  <Lock className="w-3 h-3 stroke-[2.4]" />
                </span>
              </div>

              <h4 className="text-[16px] font-bold text-slate-950 dark:text-white tracking-tight leading-snug">
                Register Handprint First
              </h4>
              <p className="mt-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-[235px]">
                Enroll your palm with the camera first to unlock scanning other hands and instant verification.
              </p>

              {/* Hand Preference Selector */}
              <div className="mt-4 inline-flex items-center p-1 rounded-full bg-[#EEF1F6] dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                {(['Right', 'Left'] as const).map((hand) => (
                  <button
                    key={hand}
                    type="button"
                    onClick={() => setSelectedHand(hand)}
                    className={`px-3.5 py-1 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                      selectedHand === hand
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {hand} Hand
                  </button>
                ))}
              </div>
            </div>
          ) : scannedMatch ? (
            /* Verified Match Result After Scanning Another Hand */
            <div className="mt-5 w-full max-w-[300px] min-h-[280px] rounded-[26px] bg-white dark:bg-slate-900 px-5 py-6 shadow-[0_10px_32px_rgba(15,23,42,0.06)] border border-emerald-200 dark:border-emerald-800/70 flex flex-col items-center justify-center animate-in fade-in duration-200">
              <div className="relative">
                <img
                  src={scannedMatch.avatar}
                  alt={scannedMatch.name}
                  className="w-20 h-20 rounded-full object-cover object-top ring-4 ring-emerald-500/20 shadow-sm"
                />
                <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-slate-900 flex items-center justify-center shadow-xs">
                  <Check className="w-4 h-4 stroke-[2.8]" />
                </span>
              </div>

              <span className="mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11.5px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Handprint Verified</span>
              </span>

              <h4 className="mt-2.5 text-[17px] font-bold text-slate-950 dark:text-white tracking-tight leading-tight">
                {scannedMatch.name}
              </h4>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-full">
                {scannedMatch.handle} · {scannedMatch.role}
              </p>
              <span className="mt-2.5 text-[11px] font-mono text-slate-400 dark:text-slate-500">
                Palm Key · {scannedMatch.palmHash}
              </span>
            </div>
          ) : (
            /* Live Camera Viewfinder (Used for Both Registration & Scanning Other Hands) */
            <div className="mt-5 w-full flex flex-col items-center">
              {/* Compact Status Strip */}
              <div className="w-full max-w-[292px] flex items-center justify-between gap-2 mb-2.5 px-1">
                {isEnrolling ? (
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-[#6C2CF6] animate-pulse" />
                    <span>Registering {selectedHand} Hand</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="truncate">
                      Registered ({registeredHandprint?.hand} Hand)
                    </span>
                  </span>
                )}

                {isEnrolling ? (
                  <button
                    type="button"
                    onClick={() => setSelectedHand((prev) => (prev === 'Right' ? 'Left' : 'Right'))}
                    className="text-[11.5px] font-semibold text-[#6C2CF6] dark:text-indigo-400 hover:underline cursor-pointer shrink-0"
                  >
                    Switch Hand
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetRegistration}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Re-register</span>
                  </button>
                )}
              </div>

              {/* Camera Viewport */}
              <div className="w-[280px] h-[280px] rounded-[26px] bg-slate-950 overflow-hidden relative shadow-[0_12px_32px_rgba(15,23,42,0.22)] border border-slate-800 flex items-center justify-center">
                {/* Live Video Stream */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    cameraState === 'active' ? 'opacity-100' : 'opacity-0'
                  } ${facingMode === 'user' ? '-scale-x-100' : ''}`}
                />

                {/* Graceful Fallback Backdrop when Camera Permission is Unavailable */}
                {cameraState !== 'active' && (
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#262C3B_0%,#111520_75%,#090B11_100%)] flex flex-col items-center justify-center">
                    {cameraState === 'starting' && (
                      <span className="absolute top-3.5 left-3.5 text-[11px] font-medium text-white/75 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full">
                        Starting camera...
                      </span>
                    )}
                    {cameraState === 'fallback' && (
                      <button
                        type="button"
                        onClick={() => void startCamera(facingMode)}
                        className="absolute top-3 left-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-white/85 bg-white/10 hover:bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 cursor-pointer transition-colors z-20"
                      >
                        <Camera className="w-3 h-3" />
                        <span>Enable Camera</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Dark Vignette for Palm Contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/35 pointer-events-none" />

                {/* Corner Scanner Brackets */}
                <div className="absolute inset-4 pointer-events-none">
                  <span className="absolute top-0 left-0 w-5 h-5 border-t-[2.5px] border-l-[2.5px] border-white/80 rounded-tl-lg" />
                  <span className="absolute top-0 right-0 w-5 h-5 border-t-[2.5px] border-r-[2.5px] border-white/80 rounded-tr-lg" />
                  <span className="absolute bottom-0 left-0 w-5 h-5 border-b-[2.5px] border-l-[2.5px] border-white/80 rounded-bl-lg" />
                  <span className="absolute bottom-0 right-0 w-5 h-5 border-b-[2.5px] border-r-[2.5px] border-white/80 rounded-br-lg" />
                </div>

                {/* Flip Camera Button (Top Right) */}
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md text-white/90 border border-white/15 flex items-center justify-center cursor-pointer transition-colors z-20"
                  title="Flip camera"
                  aria-label="Flip camera"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>

                {/* Centered Palm Alignment Guide */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-4">
                  <PalmOutlineSvg
                    className={`w-36 h-40 transition-transform duration-300 ${
                      (isEnrolling && enrollProgress > 0) || isScanningOther ? 'scale-[1.03]' : ''
                    } ${selectedHand === 'Left' && isEnrolling ? '-scale-x-100' : ''}`}
                    active={Boolean((isEnrolling && enrollProgress > 0) || isScanningOther)}
                    verified={enrollProgress >= 100 || scanProgress >= 100}
                  />
                </div>

                {/* Animated Laser Scan Sweep Line */}
                {((isEnrolling && enrollProgress > 0) || isScanningOther) && (
                  <div
                    className="absolute inset-x-5 h-[2px] bg-gradient-to-r from-transparent via-[#A78BFA] to-transparent shadow-[0_0_12px_#8B5CF6] pointer-events-none transition-all duration-150"
                    style={{
                      top: `${16 + ((isEnrolling ? enrollProgress : scanProgress) * 0.64)}%`,
                    }}
                  />
                )}

                {/* Bottom Viewfinder Guidance & Progress Bar */}
                <div className="absolute inset-x-3.5 bottom-3 flex flex-col items-center gap-1.5 z-10">
                  {((isEnrolling && enrollProgress > 0) || isScanningOther) ? (
                    <div className="w-full px-3 py-2 rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/10">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-white/95 mb-1">
                        <span>
                          {isEnrolling ? 'Mapping palm geometry...' : 'Scanning handprint...'}
                        </span>
                        <span className="tabular-nums">
                          {isEnrolling ? enrollProgress : scanProgress}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] transition-all duration-150"
                          style={{ width: `${isEnrolling ? enrollProgress : scanProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-[11.5px] font-medium text-white/90 bg-slate-950/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                      {isEnrolling
                        ? `Hold your ${selectedHand.toLowerCase()} palm inside the outline`
                        : "Point camera at another person's palm"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Pills */}
        {activeTab === 'connect' ? (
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
                  ? 'bg-[#FAFBFD] hover:bg-slate-50 border-slate-200/80 text-slate-950'
                  : 'bg-[#FAFBFD] dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-slate-200/80 dark:border-slate-800 text-slate-950 dark:text-white'
              }`}
            >
              {copiedTarget === 'link' ? (
                <>
                  <Check className="w-4 h-4 text-slate-400 dark:text-slate-500 stroke-[2.4]" />
                  <span className="text-slate-400 dark:text-slate-500">Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4 text-slate-500 dark:text-slate-400 stroke-[2]" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        ) : !registeredHandprint && !isEnrolling ? (
          <div className="pt-1">
            <button
              type="button"
              onClick={handleBeginEnrollment}
              className="w-full py-3.5 px-4 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(99,59,245,0.28)] transition-all cursor-pointer active:scale-[0.98]"
            >
              <Camera className="w-4 h-4 stroke-[2.1]" />
              <span>Register Handprint</span>
            </button>
          </div>
        ) : isEnrolling ? (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleCancelEnrollment}
              className={`py-3.5 px-4 rounded-full border text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
                maxBrightness
                  ? 'bg-[#FAFBFD] hover:bg-slate-50 border-slate-200/80 text-slate-950'
                  : 'bg-[#FAFBFD] dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-slate-200/80 dark:border-slate-800 text-slate-950 dark:text-white'
              }`}
            >
              <span>Cancel</span>
            </button>

            <button
              type="button"
              onClick={handleCaptureHandprintEnrollment}
              disabled={enrollProgress > 0 && enrollProgress < 100}
              className="py-3.5 px-4 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-65 text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(99,59,245,0.28)] transition-all cursor-pointer active:scale-[0.98]"
            >
              <Hand className="w-4 h-4 stroke-[2.1]" />
              <span>{enrollProgress > 0 ? 'Capturing...' : 'Capture Palm'}</span>
            </button>
          </div>
        ) : scannedMatch ? (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setScannedMatch(null)}
              className="py-3.5 px-4 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(99,59,245,0.28)] transition-all cursor-pointer active:scale-[0.98]"
            >
              <ScanLine className="w-4 h-4 stroke-[2.1]" />
              <span>Scan Another</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className={`py-3.5 px-4 rounded-full border text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
                maxBrightness
                  ? 'bg-[#FAFBFD] hover:bg-slate-50 border-slate-200/80 text-slate-950'
                  : 'bg-[#FAFBFD] dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-slate-200/80 dark:border-slate-800 text-slate-950 dark:text-white'
              }`}
            >
              <span>Done</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleStartScanOtherHand}
              disabled={isScanningOther}
              className="py-3.5 px-4 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-65 text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(99,59,245,0.28)] transition-all cursor-pointer active:scale-[0.98]"
            >
              <ScanLine className="w-4 h-4 stroke-[2.1]" />
              <span>{isScanningOther ? 'Scanning...' : 'Scan Hand'}</span>
            </button>

            <button
              type="button"
              onClick={handleFlipCamera}
              className={`py-3.5 px-4 rounded-full border text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
                maxBrightness
                  ? 'bg-[#FAFBFD] hover:bg-slate-50 border-slate-200/80 text-slate-950'
                  : 'bg-[#FAFBFD] dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border-slate-200/80 dark:border-slate-800 text-slate-950 dark:text-white'
              }`}
            >
              <RefreshCw className="w-4 h-4 text-slate-500 dark:text-slate-400 stroke-[2]" />
              <span>Flip Camera</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};

import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  ShieldCheck,
  ChevronDown,
  Maximize2,
  Headphones,
  SwitchCamera,
} from 'lucide-react';
import { CURRENT_USER, getHighResPortraitUrl } from '../data/mockData';

interface CallModalProps {
  call?: {
    active?: boolean;
    type: 'voice' | 'video';
    user: { name: string; avatar: string };
  } | null;
  onEndCall?: () => void;
  callType?: 'voice' | 'video';
  calleeName?: string;
  calleeAvatar?: string;
  calleeSubtitle?: string;
  isServerHuddle?: boolean;
  onClose?: (duration?: number) => void;
}

type AudioRoute = 'airpods' | 'speaker' | 'earpiece';

const WAVEFORM_BARS = [
  { heightClass: 'h-[3px]', colorClass: 'bg-white/30', delay: '0ms' },
  { heightClass: 'h-[3px]', colorClass: 'bg-white/35', delay: '60ms' },
  { heightClass: 'h-[4px]', colorClass: 'bg-white/45', delay: '120ms' },
  { heightClass: 'h-[8px]', colorClass: 'bg-white/55', delay: '180ms' },
  { heightClass: 'h-[12px]', colorClass: 'bg-white/65', delay: '240ms' },
  { heightClass: 'h-[16px]', colorClass: 'bg-white/75', delay: '300ms' },
  { heightClass: 'h-[10px]', colorClass: 'bg-white/60', delay: '140ms' },
  { heightClass: 'h-[14px]', colorClass: 'bg-white/75', delay: '80ms' },
  { heightClass: 'h-[9px]', colorClass: 'bg-white/70', delay: '210ms' },
  { heightClass: 'h-[20px]', colorClass: 'bg-white/85', delay: '40ms' },
  { heightClass: 'h-[28px]', colorClass: 'bg-white/95', delay: '110ms' },
  {
    heightClass: 'h-[34px]',
    colorClass: 'bg-white shadow-[0_0_12px_rgba(255,255,255,0.4)]',
    delay: '20ms',
  },
  { heightClass: 'h-[26px]', colorClass: 'bg-white/95', delay: '150ms' },
  { heightClass: 'h-[16px]', colorClass: 'bg-white/85', delay: '90ms' },
  { heightClass: 'h-[11px]', colorClass: 'bg-white/70', delay: '220ms' },
  { heightClass: 'h-[8px]', colorClass: 'bg-white/65', delay: '170ms' },
  { heightClass: 'h-[12px]', colorClass: 'bg-white/75', delay: '70ms' },
  { heightClass: 'h-[16px]', colorClass: 'bg-white/75', delay: '260ms' },
  { heightClass: 'h-[10px]', colorClass: 'bg-white/60', delay: '130ms' },
  { heightClass: 'h-[6px]', colorClass: 'bg-white/50', delay: '190ms' },
  { heightClass: 'h-[4px]', colorClass: 'bg-white/40', delay: '250ms' },
  { heightClass: 'h-[3px]', colorClass: 'bg-white/35', delay: '50ms' },
  { heightClass: 'h-[3px]', colorClass: 'bg-white/30', delay: '100ms' },
];

const HangUpHandsetIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M21.2 15.1c-2.5-2.1-5.8-3.3-9.2-3.3s-6.7 1.2-9.2 3.3c-.6.5-.7 1.4-.2 2l1.4 1.6c.5.6 1.4.6 2 .2l2.1-1.5c.5-.3.7-.9.6-1.5l-.3-1.4c1.7-.4 3.5-.4 5.2 0l-.3 1.4c-.1.6.1 1.2.6 1.5l2.1 1.5c.6.4 1.5.4 2-.2l1.4-1.6c.5-.6.4-1.5-.2-2z" />
  </svg>
);

export const CallModal: React.FC<CallModalProps> = ({
  call,
  onEndCall,
  callType,
  calleeName,
  calleeAvatar,
  calleeSubtitle,
  onClose,
}) => {
  const initialType = call?.type || callType || 'voice';

  const [seconds, setSeconds] = useState(0);
  const [isVideoActive, setIsVideoActive] = useState(initialType === 'video');
  const [isMuted, setIsMuted] = useState(false);
  const [audioRoute, setAudioRoute] = useState<AudioRoute>(
    initialType === 'video' ? 'airpods' : 'speaker'
  );
  const [hasManuallyChangedAudio, setHasManuallyChangedAudio] = useState(false);
  const [isCameraFlipped, setIsCameraFlipped] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const peerName = call?.user?.name || calleeName || 'Member';
  const rawPeerAvatar = call?.user?.avatar || calleeAvatar || '';
  const peerAvatar = getHighResPortraitUrl(rawPeerAvatar, peerName, 'video');
  const selfAvatar = getHighResPortraitUrl(CURRENT_USER.avatar, CURRENT_USER.name, 'video');
  const displaySubtitle =
    calleeSubtitle &&
    calleeSubtitle !== 'Direct Encrypted Voice Call' &&
    calleeSubtitle !== 'Direct Encrypted Video Call'
      ? calleeSubtitle
      : 'Cronium Network Member';

  const handleEnd = () => {
    onEndCall?.();
    onClose?.(seconds);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDuration = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleVideo = () => {
    setIsVideoActive((prev) => {
      const next = !prev;
      if (!hasManuallyChangedAudio) {
        setAudioRoute(next ? 'airpods' : 'speaker');
      }
      return next;
    });
  };

  const handleToggleAudioRoute = () => {
    setHasManuallyChangedAudio(true);
    if (isVideoActive) {
      setAudioRoute((prev) => (prev === 'airpods' ? 'speaker' : 'airpods'));
    } else {
      setAudioRoute((prev) =>
        prev === 'speaker' ? 'airpods' : prev === 'airpods' ? 'earpiece' : 'speaker'
      );
    }
  };

  // Minimized floating call pill
  if (isMinimized) {
    return (
      <div className="fixed bottom-20 right-4 z-50 bg-[#1E2538]/92 backdrop-blur-xl text-white rounded-2xl p-3 shadow-2xl border border-white/15 flex items-center gap-3 animate-slideUp">
        <div className="relative">
          <img
            src={peerAvatar}
            alt={peerName}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-white/25"
          />
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full ring-2 ring-[#1E2538]" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold leading-tight truncate max-w-[130px]">{peerName}</div>
          <div className="text-[11px] text-white tabular-nums font-medium">
            {formatDuration(seconds)} · {isVideoActive ? 'HD Video' : 'HD Voice'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="p-1.5 rounded-xl bg-white/12 hover:bg-white/22 text-white transition-colors cursor-pointer"
          title="Return to call"
          aria-label="Return to call"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleEnd}
          className="p-2 rounded-xl bg-[#F42B56] hover:bg-[#E11D48] text-white transition-colors cursor-pointer"
          title="End call"
          aria-label="End call"
        >
          <HangUpHandsetIcon className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const audioRouteLabel =
    audioRoute === 'airpods' ? 'AirPods Pro' : audioRoute === 'speaker' ? 'Speaker' : 'Phone';

  return (
    <div className="cronium-device-stage fixed inset-0 z-50 flex justify-center bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
      <div className="cronium-device-shell bg-[#1B2030] overflow-hidden flex flex-col relative text-white font-sans select-none">
        {/* Full-Bleed Edge-to-Edge Visual Stage */}
        {isVideoActive ? (
          <>
            <img
              src={peerAvatar}
              alt={peerName}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            {/* Measured Top & Bottom Contrast Scrims over Full-Bleed Video */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-slate-950/65 via-slate-950/28 to-transparent pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-slate-950/45 via-slate-950/15 to-transparent pointer-events-none"
            />
          </>
        ) : (
          <>
            {/* Matte Charcoal-Slate Voice Call Backdrop with Centered Soft Mist Glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#171B24] pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(120,118,136,0.44)_0%,rgba(62,66,82,0.28)_44%,rgba(21,25,35,0.96)_84%)] pointer-events-none"
            />
          </>
        )}

        {/* Floating Translucent Top Overlay Header (Identical geometry for Video & Voice) */}
        <header className="relative z-20 px-4 pt-4 pb-2 flex items-center justify-between gap-3 shrink-0">
          {/* Left: Frosted Minimize Chevron */}
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            className="w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/15 active:scale-95 flex items-center justify-center text-white transition-all cursor-pointer shrink-0 shadow-[0_4px_16px_rgba(15,23,42,0.18)]"
            title="Minimize call"
            aria-label="Minimize call"
          >
            <ChevronDown className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* Center: Emerald Shield + Caller Name + Live Duration · HD Video/Voice */}
          <div className="min-w-0 flex-1 text-center">
            <div className="flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-[18px] h-[18px] text-[#22C55E] shrink-0 stroke-[2.3] drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)]" />
              <h2 className="text-[17px] font-bold text-white tracking-[-0.015em] truncate drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]">
                {peerName}
              </h2>
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[13px] text-white/90 tabular-nums font-medium drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
              <span>{formatDuration(seconds)}</span>
              <span className="text-white/75" aria-hidden="true">
                ·
              </span>
              <span>{isVideoActive ? 'HD Video' : 'HD Voice'}</span>
            </div>
          </div>

          {/* Right: Camera Flip (Video) or Symmetrical Spacer (Voice) */}
          {isVideoActive ? (
            <button
              type="button"
              onClick={() => setIsCameraFlipped((prev) => !prev)}
              className="w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/15 active:scale-95 flex items-center justify-center text-white transition-all cursor-pointer shrink-0 shadow-[0_4px_16px_rgba(15,23,42,0.18)]"
              title="Flip camera"
              aria-label="Flip camera"
            >
              <SwitchCamera className="w-[20px] h-[20px] stroke-[1.9]" />
            </button>
          ) : (
            <div className="w-11 h-11 shrink-0" aria-hidden="true" />
          )}
        </header>

        {/* Middle Call Stage */}
        {isVideoActive ? (
          <div className="relative z-10 flex-1 px-4 pt-3 flex items-start justify-end pointer-events-none">
            {/* Clean Top-Right Picture-in-Picture Self View */}
            <button
              type="button"
              onClick={() => setIsCameraFlipped((prev) => !prev)}
              title="Tap to flip camera"
              aria-label="Self video preview, tap to flip camera"
              className="pointer-events-auto relative w-[96px] h-[138px] min-[400px]:w-[106px] min-[400px]:h-[150px] rounded-[20px] overflow-hidden border border-white/30 shadow-[0_14px_34px_rgba(15,23,42,0.4)] bg-[#23283A] shrink-0 cursor-pointer active:scale-[0.98] transition-transform"
            >
              <img
                src={selfAvatar}
                alt={CURRENT_USER.name}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-top transition-transform duration-300 ${
                  isCameraFlipped ? '-scale-x-100' : ''
                }`}
              />
              <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-slate-950/65 backdrop-blur-md text-[11.5px] font-medium text-white leading-tight">
                You
              </span>
            </button>
          </div>
        ) : (
          <div className="relative z-10 flex-1 flex flex-col items-center px-6 text-center">
            {/* Centered Caller Portrait with Concentric Frosted-Grey Rings, Identity & Symmetrical Waveform */}
            <div className="flex-1 flex flex-col items-center justify-center pb-6">
              <div className="p-[16px] rounded-full bg-white/[0.11] ring-1 ring-white/[0.18] shadow-[0_20px_56px_rgba(0,0,0,0.34)]">
                <div className="p-[11px] rounded-full bg-white/[0.15] ring-1 ring-white/[0.24]">
                  <div className="w-[128px] h-[128px] rounded-full overflow-hidden ring-[2px] ring-white/55 bg-[#23283A]">
                    <img
                      src={peerAvatar}
                      alt={peerName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top block"
                    />
                  </div>
                </div>
              </div>

              <h3 className="mt-6 text-[25px] font-bold text-white tracking-[-0.02em] leading-tight">
                {peerName}
              </h3>

              <p className="mt-1.5 text-[13.5px] font-normal text-white/75 leading-snug max-w-[290px] truncate">
                {displaySubtitle}
              </p>

              {/* 23-Bar Tapering Voice Waveform */}
              <div
                className="mt-6 flex items-center justify-center gap-[5px] h-9"
                aria-label={isMuted ? 'Microphone muted' : 'Voice audio active'}
              >
                {WAVEFORM_BARS.map((bar, idx) => (
                  <span
                    key={idx}
                    style={{ animationDelay: bar.delay }}
                    className={`w-[3px] rounded-full transition-all duration-300 ${
                      isMuted
                        ? 'h-[3px] bg-white/35'
                        : `${bar.heightClass} ${bar.colorClass} animate-pulse`
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Floating Frosted Light-Glass Bottom Control Dock (Shared by Video & Voice Calls) */}
        <div className="relative z-20 px-4 pb-3 pt-2 shrink-0">
          <div className="rounded-[32px] bg-white/82 backdrop-blur-2xl border border-white/65 px-1.5 py-3.5 shadow-[0_18px_46px_rgba(15,23,42,0.24)] grid grid-cols-4 divide-x divide-slate-900/[0.06] items-center">
            {/* 1. Mute */}
            <div className="flex flex-col items-center justify-center px-1">
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                  isMuted
                    ? 'bg-[#1E2235] text-white shadow-[0_6px_16px_rgba(15,23,42,0.26)]'
                    : 'bg-white/92 hover:bg-white text-[#1E2235] shadow-[0_4px_14px_rgba(15,23,42,0.08)]'
                }`}
                title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                aria-pressed={isMuted}
              >
                {isMuted ? (
                  <MicOff className="w-[21px] h-[21px] stroke-[2]" />
                ) : (
                  <Mic className="w-[21px] h-[21px] stroke-[2]" />
                )}
              </button>
              <span className="mt-1.5 text-[12px] font-medium text-[#1E2235] whitespace-nowrap">
                {isMuted ? 'Unmute' : 'Mute'}
              </span>
            </div>

            {/* 2. Video */}
            <div className="flex flex-col items-center justify-center px-1">
              <button
                type="button"
                onClick={handleToggleVideo}
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                  isVideoActive
                    ? 'bg-white/92 hover:bg-white text-[#1E2235] shadow-[0_4px_14px_rgba(15,23,42,0.08)]'
                    : 'bg-white/65 hover:bg-white/90 text-[#475569] shadow-[0_2px_10px_rgba(15,23,42,0.05)]'
                }`}
                title={isVideoActive ? 'Turn camera off' : 'Turn camera on'}
                aria-label={isVideoActive ? 'Turn camera off' : 'Turn camera on'}
                aria-pressed={isVideoActive}
              >
                {isVideoActive ? (
                  <Video className="w-[21px] h-[21px] stroke-[2]" />
                ) : (
                  <VideoOff className="w-[21px] h-[21px] stroke-[2]" />
                )}
              </button>
              <span className="mt-1.5 text-[12px] font-medium text-[#1E2235] whitespace-nowrap">
                Video
              </span>
            </div>

            {/* 3. Audio Output (AirPods Pro / Speaker / Phone) */}
            <div className="flex flex-col items-center justify-center px-1">
              <button
                type="button"
                onClick={handleToggleAudioRoute}
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                  audioRoute === 'earpiece'
                    ? 'bg-white/65 hover:bg-white/90 text-[#475569] shadow-[0_2px_10px_rgba(15,23,42,0.05)]'
                    : 'bg-white/92 hover:bg-white text-[#1E2235] shadow-[0_4px_14px_rgba(15,23,42,0.08)]'
                }`}
                title={`Audio output: ${audioRouteLabel}. Tap to switch`}
                aria-label={`Switch audio output, currently ${audioRouteLabel}`}
              >
                {audioRoute === 'airpods' ? (
                  <Headphones className="w-[21px] h-[21px] stroke-[2]" />
                ) : audioRoute === 'speaker' ? (
                  <Volume2 className="w-[21px] h-[21px] stroke-[2]" />
                ) : (
                  <VolumeX className="w-[21px] h-[21px] stroke-[2]" />
                )}
              </button>
              <span className="mt-1.5 text-[12px] font-medium text-[#1E2235] whitespace-nowrap truncate max-w-full">
                {audioRouteLabel}
              </span>
            </div>

            {/* 4. End Call */}
            <div className="flex flex-col items-center justify-center px-1">
              <button
                type="button"
                onClick={handleEnd}
                className="w-[50px] h-[50px] rounded-full bg-[#F42B56] hover:bg-[#E11D48] active:scale-95 text-white flex items-center justify-center shadow-[0_8px_22px_rgba(244,43,86,0.42)] transition-all cursor-pointer"
                title="End call"
                aria-label="End call"
              >
                <HangUpHandsetIcon className="w-[23px] h-[23px]" />
              </button>
              <span className="mt-1.5 text-[12px] font-medium text-[#1E2235] whitespace-nowrap">
                End
              </span>
            </div>
          </div>

          {/* Bottom Home Indicator */}
          <div className="pt-3 flex justify-center pointer-events-none">
            <div className="w-[134px] h-[5px] rounded-full bg-white/80" />
          </div>
        </div>
      </div>
    </div>
  );
};

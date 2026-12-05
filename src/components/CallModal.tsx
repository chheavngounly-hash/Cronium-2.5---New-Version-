import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  PhoneOff,
  ShieldCheck,
  ChevronDown,
  Maximize2,
  Headphones,
  SwitchCamera,
  RefreshCw,
} from 'lucide-react';
import { CURRENT_USER, resolveGenderMatchedAvatar } from '../data/mockData';
import { IPhoneStatusBar } from './IPhoneStatusBar';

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

type AudioRoute = 'speaker' | 'airpods' | 'earpiece';

const WAVEFORM_BARS = [
  { heightClass: 'h-[14px]', colorClass: 'bg-[#9D8DF8]', delay: '0ms' },
  { heightClass: 'h-[12px]', colorClass: 'bg-[#B4A7FF]', delay: '140ms' },
  {
    heightClass: 'h-[24px]',
    colorClass: 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.45)]',
    delay: '70ms',
  },
  { heightClass: 'h-[10px]', colorClass: 'bg-[#9D8DF8]', delay: '210ms' },
  { heightClass: 'h-[13px]', colorClass: 'bg-[#A798FA]', delay: '110ms' },
];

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
  const peerAvatar =
    (rawPeerAvatar && rawPeerAvatar.trim()) ||
    resolveGenderMatchedAvatar(peerName, rawPeerAvatar);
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
      setAudioRoute((prev) => (prev === 'speaker' ? 'earpiece' : 'speaker'));
    }
  };

  const handleHeaderSpeakerToggle = () => {
    setHasManuallyChangedAudio(true);
    setAudioRoute((prev) => (prev === 'earpiece' ? 'speaker' : 'earpiece'));
  };

  // Minimized floating call pill
  if (isMinimized) {
    return (
      <div className="fixed bottom-20 right-4 z-50 bg-[#121623]/95 backdrop-blur-xl text-white rounded-2xl p-3 shadow-2xl border border-white/10 flex items-center gap-3 animate-slideUp">
        <div className="relative">
          <img
            src={peerAvatar}
            alt={peerName}
            className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-violet-400/60"
          />
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full ring-2 ring-[#121623]" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold leading-tight truncate max-w-[130px]">{peerName}</div>
          <div className="text-[11px] text-emerald-400 tabular-nums font-medium">
            {formatDuration(seconds)} · {isVideoActive ? '1080p' : 'HD Voice'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          title="Return to call"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleEnd}
          className="p-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white transition-colors cursor-pointer"
          title="End call"
        >
          <PhoneOff className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const isAudioButtonHighlighted = isVideoActive
    ? audioRoute === 'airpods' || audioRoute === 'speaker'
    : audioRoute === 'speaker';

  const videoStatusText = isMuted
    ? 'Microphone muted · 1080p HD'
    : isCameraFlipped
    ? 'Rear camera active · 1080p HD'
    : 'Camera turned on · 1080p HD';

  return (
    <div className="fixed inset-0 z-50 flex justify-center sm:items-center p-0 sm:py-2.5 sm:px-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="w-full sm:w-[440px] sm:max-w-[440px] h-full sm:h-[min(calc(100dvh-3.75rem),924px)] sm:max-h-[924px] bg-[#0B0E17] sm:rounded-[52px] sm:shadow-[0_28px_72px_rgba(15,23,42,0.45)] sm:border-[6px] sm:border-[#1A1E26] overflow-hidden flex flex-col relative text-white font-sans select-none">
        {/* Top Dark Obsidian Header + iPhone Status Bar */}
        <div className="bg-[#0B0E17] shrink-0 z-20">
          <IPhoneStatusBar
            overlay={false}
            textClassName="text-white"
            bgClassName="bg-[#0B0E17]"
          />

          <div
            className={`px-5 pt-2 pb-3.5 flex items-center justify-between gap-3 ${
              !isVideoActive ? 'border-b border-white/[0.07]' : ''
            }`}
          >
            {/* Minimize Button */}
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] active:scale-95 flex items-center justify-center text-white/90 transition-all cursor-pointer shrink-0"
              title="Minimize call"
              aria-label="Minimize call"
            >
              <ChevronDown className="w-5 h-5 stroke-[2]" />
            </button>

            {/* Centered Encrypted Caller Identity & Timer */}
            <div className="min-w-0 flex-1 text-center">
              <div className="flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 stroke-[2.2]" />
                <h2 className="text-[15px] font-bold text-white tracking-tight truncate">
                  {peerName}
                </h2>
              </div>
              <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[12px] text-slate-400 tabular-nums font-medium">
                <span>{formatDuration(seconds)}</span>
                <span className="text-slate-500">·</span>
                <span>{isVideoActive ? '1080p' : 'HD Voice'}</span>
              </div>
            </div>

            {/* Right Action Button: Camera Flip (Video) or Speaker Toggle (Voice) */}
            {isVideoActive ? (
              <button
                type="button"
                onClick={() => setIsCameraFlipped((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] active:scale-95 flex items-center justify-center text-white/90 transition-all cursor-pointer shrink-0"
                title="Flip camera"
                aria-label="Flip camera"
              >
                <SwitchCamera className="w-[19px] h-[19px] stroke-[1.9]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleHeaderSpeakerToggle}
                className={`w-10 h-10 rounded-full active:scale-95 flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  audioRoute === 'earpiece'
                    ? 'bg-white/20 text-slate-300'
                    : 'bg-white/[0.08] hover:bg-white/[0.15] text-white/90'
                }`}
                title={audioRoute === 'earpiece' ? 'Turn speaker on' : 'Mute speaker'}
                aria-label="Toggle speaker"
              >
                {audioRoute === 'earpiece' ? (
                  <VolumeX className="w-[18px] h-[18px] stroke-[1.9]" />
                ) : (
                  <Volume2 className="w-[18px] h-[18px] stroke-[1.9]" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Main Body: Video Call Stage OR Voice Call Stage */}
        {isVideoActive ? (
          <div className="relative flex-1 overflow-hidden bg-slate-950">
            {/* Full-Bleed Remote Caller Video Portrait */}
            <img
              src={peerAvatar}
              alt={peerName}
              className="w-full h-full object-cover object-top"
            />

            {/* Subtle Top & Bottom Gradient Scrim for Crisp Readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/75 pointer-events-none" />

            {/* Top-Center Floating Status Pill */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
              <div className="whitespace-nowrap rounded-full bg-[#111624]/82 backdrop-blur-md border border-white/[0.12] px-4 py-1.5 text-[12px] font-medium text-white shadow-lg">
                {videoStatusText}
              </div>
            </div>

            {/* Top-Right Picture-in-Picture (PiP) Self View */}
            <div className="absolute top-4 right-3.5 z-10 w-[104px] h-[148px] rounded-[20px] overflow-hidden border border-white/20 shadow-[0_14px_34px_rgba(0,0,0,0.65)] bg-slate-900">
              <img
                src={CURRENT_USER.avatar}
                alt={CURRENT_USER.name}
                className={`w-full h-full object-cover object-top transition-transform duration-300 ${
                  isCameraFlipped ? '-scale-x-100' : ''
                }`}
              />
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
              <button
                type="button"
                onClick={() => setIsCameraFlipped((prev) => !prev)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md flex items-center justify-center text-white transition-colors cursor-pointer"
                title="Switch camera"
                aria-label="Switch self camera"
              >
                <RefreshCw className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>
              <span className="absolute bottom-2 left-2.5 text-[11.5px] font-semibold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                You
              </span>
            </div>

            {/* Floating Bottom Control Dock (Video Call Layout) */}
            <div className="absolute bottom-7 inset-x-4 z-20 rounded-[28px] bg-[#131724]/86 backdrop-blur-xl border border-white/[0.1] px-2 py-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.6)] grid grid-cols-4 items-center">
              {/* Mute */}
              <div className="flex flex-col items-center justify-center">
                <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                    isMuted
                      ? 'bg-white text-slate-950 shadow-md'
                      : 'bg-transparent hover:bg-white/[0.08] text-white'
                  }`}
                  title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                >
                  {isMuted ? (
                    <MicOff className="w-[22px] h-[22px] stroke-[2]" />
                  ) : (
                    <Mic className="w-[22px] h-[22px] stroke-[1.9]" />
                  )}
                </button>
                <span className="mt-1.5 text-[11.5px] font-medium text-slate-300">Mute</span>
              </div>

              {/* Video (Active White Circle -> turns camera off into Voice Call) */}
              <div className="flex flex-col items-center justify-center">
                <button
                  type="button"
                  onClick={handleToggleVideo}
                  className="w-12 h-12 rounded-full bg-white hover:bg-slate-100 text-slate-950 shadow-md flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                  title="Turn camera off"
                >
                  <Video className="w-[22px] h-[22px] stroke-[2]" />
                </button>
                <span className="mt-1.5 text-[11.5px] font-medium text-slate-300">Video</span>
              </div>

              {/* AirPods Pro / Speaker Audio Output */}
              <div className="flex flex-col items-center justify-center">
                <button
                  type="button"
                  onClick={handleToggleAudioRoute}
                  className="w-12 h-12 rounded-full bg-white hover:bg-slate-100 text-slate-950 shadow-md flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                  title="Switch audio output"
                >
                  {audioRoute === 'airpods' ? (
                    <Headphones className="w-[22px] h-[22px] stroke-[2]" />
                  ) : (
                    <Volume2 className="w-[22px] h-[22px] stroke-[2]" />
                  )}
                </button>
                <span className="mt-1.5 text-[11.5px] font-medium text-slate-300 whitespace-nowrap">
                  {audioRoute === 'airpods' ? 'AirPods Pro' : 'Speaker'}
                </span>
              </div>

              {/* End Call */}
              <div className="flex flex-col items-center justify-center">
                <button
                  type="button"
                  onClick={handleEnd}
                  className="w-12 h-12 rounded-full bg-[#E11D48] hover:bg-[#BE123C] active:scale-95 text-white flex items-center justify-center shadow-[0_0_24px_rgba(225,29,72,0.45)] transition-all cursor-pointer"
                  title="End call"
                >
                  <PhoneOff className="w-[21px] h-[21px] stroke-[2]" />
                </button>
                <span className="mt-1.5 text-[11.5px] font-medium text-slate-300">End</span>
              </div>
            </div>

            {/* Bottom Home Indicator */}
            <div className="absolute bottom-2 inset-x-0 flex justify-center z-20 pointer-events-none">
              <div className="w-[134px] h-[5px] rounded-full bg-white/45" />
            </div>
          </div>
        ) : (
          <div className="relative flex-1 flex flex-col justify-between overflow-hidden bg-[#0B0E17]">
            {/* Ambient Radial Violet Glow Behind Caller Portrait */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_42%,rgba(91,62,184,0.24)_0%,rgba(11,14,23,0)_60%)]"
            />

            {/* Center Caller Portrait, Name, Role & Waveform */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center pb-4">
              {/* Concentric Violet Halo Rings */}
              <div className="p-2.5 rounded-full bg-[#24194A]/55 ring-1 ring-violet-400/20 shadow-[0_0_64px_rgba(109,74,226,0.22)]">
                <div className="p-2 rounded-full bg-[#2D1F5E]/70 ring-1 ring-violet-300/25">
                  <img
                    src={peerAvatar}
                    alt={peerName}
                    className="w-[126px] h-[126px] rounded-full object-cover object-top block bg-slate-900"
                  />
                </div>
              </div>

              <h3 className="mt-6 text-[24px] font-bold text-white tracking-tight leading-snug">
                {peerName}
              </h3>

              <p className="mt-1 text-[13.5px] font-normal text-slate-400 leading-snug max-w-[290px]">
                {displaySubtitle}
              </p>

              {/* 5-Bar Centered Voice Waveform */}
              <div
                className="mt-6 flex items-center justify-center gap-[6px] h-7"
                aria-label={isMuted ? 'Microphone muted' : 'Voice audio active'}
              >
                {WAVEFORM_BARS.map((bar, idx) => (
                  <span
                    key={idx}
                    style={{ animationDelay: bar.delay }}
                    className={`w-[3.5px] rounded-full transition-all duration-300 ${
                      isMuted
                        ? 'h-1.5 bg-slate-600/70'
                        : `${bar.heightClass} ${bar.colorClass} animate-pulse`
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Bottom Floating Control Dock (Voice Call Layout) */}
            <div className="relative z-10 px-5 pb-2">
              <div className="rounded-[28px] bg-[#131724]/92 backdrop-blur-xl border border-white/[0.08] px-2 py-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.55)] grid grid-cols-4 items-center">
                {/* Mute */}
                <div className="flex flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setIsMuted((prev) => !prev)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                      isMuted
                        ? 'bg-white text-slate-950 shadow-md'
                        : 'bg-transparent hover:bg-white/[0.08] text-white'
                    }`}
                    title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                  >
                    {isMuted ? (
                      <MicOff className="w-[22px] h-[22px] stroke-[2]" />
                    ) : (
                      <Mic className="w-[22px] h-[22px] stroke-[1.9]" />
                    )}
                  </button>
                  <span className="mt-1.5 text-[11.5px] font-medium text-slate-300">Mute</span>
                </div>

                {/* Video (Switches into Video Call View) */}
                <div className="flex flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={handleToggleVideo}
                    className="w-12 h-12 rounded-full bg-transparent hover:bg-white/[0.08] text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                    title="Turn camera on"
                  >
                    <VideoOff className="w-[22px] h-[22px] stroke-[1.9]" />
                  </button>
                  <span className="mt-1.5 text-[11.5px] font-medium text-slate-300">Video</span>
                </div>

                {/* Speaker */}
                <div className="flex flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={handleToggleAudioRoute}
                    className={`w-12 h-12 rounded-full flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
                      isAudioButtonHighlighted
                        ? 'bg-white hover:bg-slate-100 text-slate-950 shadow-md'
                        : 'bg-transparent hover:bg-white/[0.08] text-white'
                    }`}
                    title={isAudioButtonHighlighted ? 'Turn speaker off' : 'Turn speaker on'}
                  >
                    {audioRoute === 'earpiece' ? (
                      <VolumeX className="w-[22px] h-[22px] stroke-[1.9]" />
                    ) : (
                      <Volume2 className="w-[22px] h-[22px] stroke-[2]" />
                    )}
                  </button>
                  <span className="mt-1.5 text-[11.5px] font-medium text-slate-300">Speaker</span>
                </div>

                {/* End Call with subtle left hairline divider */}
                <div className="flex flex-col items-center justify-center border-l border-white/[0.08]">
                  <button
                    type="button"
                    onClick={handleEnd}
                    className="w-12 h-12 rounded-full bg-[#E11D48] hover:bg-[#BE123C] active:scale-95 text-white flex items-center justify-center shadow-[0_0_24px_rgba(225,29,72,0.45)] transition-all cursor-pointer"
                    title="End call"
                  >
                    <PhoneOff className="w-[21px] h-[21px] stroke-[2]" />
                  </button>
                  <span className="mt-1.5 text-[11.5px] font-medium text-slate-300">End</span>
                </div>
              </div>

              {/* Bottom Home Indicator */}
              <div className="pt-3 pb-1 flex justify-center pointer-events-none">
                <div className="w-[134px] h-[5px] rounded-full bg-white/35" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

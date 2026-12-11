import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface FeedVideoPlayerProps {
  postId: string;
  mediaUrl: string;
  mediaThumbnail?: string;
  videoDuration?: string;
  onOpenFullscreen: () => void;
  aspectClassName?: string;
}

const parseDurationToSeconds = (duration?: string): number => {
  if (!duration) return 66;
  const cleaned = duration.replace(/[^0-9:]/g, '');
  const parts = cleaned.split(':').map((n) => parseInt(n, 10));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return Math.max(5, parts[0] * 60 + parts[1]);
  }
  if (parts.length === 1 && !Number.isNaN(parts[0])) {
    return Math.max(5, parts[0]);
  }
  return 66;
};

const formatTime = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const isNativeVideoUrl = (url: string): boolean =>
  url.startsWith('blob:') ||
  url.startsWith('data:video/') ||
  /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);

// Choose between the frosted-light play button (best on dark/low-key frames like circuit boards)
// and the translucent-dark LinkedIn-style play button (best on bright/mid-tone scenes like Mars, ocean, or daytime shots).
const getCenterButtonStyle = (postId: string, mediaUrl: string): 'light' | 'dark' => {
  const darkBackgroundSnippets = [
    'photo-1518770660439', // PCB circuit board (dark)
    'photo-1598488035139', // Audio studio (dark)
    'photo-1550751827', // Neon/WebGPU (dark)
    'photo-1523170335258', // Watch macro (dark)
    'photo-1536440136628', // Cinema/film (dark)
  ];
  const brightBackgroundSnippets = [
    'photo-1614728894747', // Mars bright center
    'photo-1518837695005', // Ocean daylight
    'photo-1508614589041', // Mountain drone daylight
    'photo-1513519245088', // Bright glass studio
    'photo-1559757175', // Light lab/neurotech
  ];

  if (darkBackgroundSnippets.some((snippet) => mediaUrl.includes(snippet))) {
    return 'light';
  }
  if (brightBackgroundSnippets.some((snippet) => mediaUrl.includes(snippet))) {
    return 'dark';
  }

  let hash = 0;
  for (let i = 0; i < postId.length; i += 1) {
    hash = (hash * 31 + postId.charCodeAt(i)) % 997;
  }
  return hash % 2 === 0 ? 'light' : 'dark';
};

export const FeedVideoPlayer: React.FC<FeedVideoPlayerProps> = ({
  postId,
  mediaUrl,
  mediaThumbnail,
  videoDuration,
  onOpenFullscreen,
  aspectClassName = 'aspect-[16/10]',
}) => {
  const nativeVideo = useMemo(() => isNativeVideoUrl(mediaUrl), [mediaUrl]);
  const centerStyle = useMemo(
    () => getCenterButtonStyle(postId, mediaThumbnail || mediaUrl),
    [postId, mediaThumbnail, mediaUrl]
  );

  const initialTotalSeconds = useMemo(
    () => parseDurationToSeconds(videoDuration),
    [videoDuration]
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(initialTotalSeconds);

  useEffect(() => {
    setDurationSeconds(initialTotalSeconds);
  }, [initialTotalSeconds]);

  // Simulated smooth playback for thumbnail-backed video posts
  useEffect(() => {
    if (nativeVideo || !isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= durationSeconds) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [nativeVideo, isPlaying, durationSeconds]);

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (nativeVideo && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nativeVideo && videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const nextSeconds = ratio * durationSeconds;
    setCurrentTime(nextSeconds);
    if (nativeVideo && videoRef.current) {
      videoRef.current.currentTime = nextSeconds;
    }
  };

  const progressPct = durationSeconds > 0 ? Math.min(100, (currentTime / durationSeconds) * 100) : 0;
  const bufferedPct = Math.min(100, Math.max(22, progressPct + 20));
  const formattedTotal = formatTime(durationSeconds);
  const formattedCurrent = formatTime(currentTime);

  return (
    <div
      onClick={togglePlay}
      className={`relative group cursor-pointer overflow-hidden w-full ${aspectClassName} bg-slate-950 select-none`}
    >
      {nativeVideo ? (
        <video
          ref={videoRef}
          src={mediaUrl}
          poster={mediaThumbnail}
          playsInline
          muted={isMuted}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (d && Number.isFinite(d)) {
              setDurationSeconds(Math.round(d));
            }
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          className="w-full h-full object-cover bg-black block"
        />
      ) : (
        <img
          src={mediaUrl}
          alt="Video preview"
          className={`w-full h-full object-cover transition-transform duration-500 block ${
            isPlaying ? 'scale-[1.03]' : 'group-hover:scale-[1.015]'
          }`}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=80';
          }}
        />
      )}

      {/* Subtle ambient dim */}
      <div
        className={`absolute inset-0 transition-colors pointer-events-none ${
          isPlaying ? 'bg-black/10' : 'bg-black/15 group-hover:bg-black/25'
        }`}
      />

      {/* Top-Right Floating Controls: Sound Toggle + Duration Pill */}
      <div
        className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={toggleMute}
          className="w-7 h-7 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 stroke-[2.2]" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 stroke-[2.2]" />
          )}
        </button>
        <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-xs text-white text-[11px] font-medium tabular-nums leading-none">
          {formattedTotal}
        </span>
      </div>

      {/* Center Play / Pause Button (Alternates appropriately between frosted light & translucent dark styles) */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-200 ${
          isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
        }`}
      >
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-150 ${
            centerStyle === 'light'
              ? 'bg-white/90 text-slate-900 group-hover:bg-white group-hover:scale-105'
              : 'bg-black/60 backdrop-blur-sm ring-1 ring-white/25 text-white group-hover:bg-black/80 group-hover:ring-white/40 group-hover:scale-105'
          } ${isPlaying ? '' : 'pl-1'}`}
        >
          {isPlaying ? (
            <Pause
              className={`w-5 h-5 ${
                centerStyle === 'light'
                  ? 'fill-slate-900 text-slate-900'
                  : 'fill-white text-white'
              }`}
            />
          ) : (
            <Play
              className={`w-6 h-6 ${
                centerStyle === 'light'
                  ? 'fill-slate-900 text-slate-900'
                  : 'fill-white text-white'
              }`}
            />
          )}
        </div>
      </div>

      {/* Bottom Scrubber & Controls Bar (Sound control intentionally omitted next to Fullscreen) */}
      <div
        className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent pt-7 pb-2.5 px-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Interactive Scrubber */}
        <div
          role="slider"
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={durationSeconds}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          onClick={handleSeek}
          className="relative w-full py-1.5 cursor-pointer group/scrub"
        >
          <div className="relative w-full h-[3.5px] rounded-full bg-white/30">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white/45 transition-all duration-300"
              style={{ width: `${bufferedPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#F43F5E] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#F43F5E] border-2 border-white shadow-sm transition-transform group-hover/scrub:scale-110"
              style={{ left: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Bottom Control Row */}
        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlay}
              className="text-white hover:text-white/85 transition-colors cursor-pointer flex items-center justify-center"
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-white text-white" />
              ) : (
                <Play className="w-4 h-4 fill-white text-white" />
              )}
            </button>

            <span className="text-[11.5px] font-medium text-white tabular-nums leading-none">
              {formattedCurrent}{' '}
              <span className="text-white/70">/ {formattedTotal}</span>
            </span>

            <span className="px-1.5 py-[2px] rounded bg-white/20 text-white text-[9.5px] font-semibold tracking-wide leading-none">
              HD
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFullscreen();
            }}
            className="text-white/90 hover:text-white transition-colors cursor-pointer p-0.5"
            aria-label="Open Fullscreen View"
            title="Fullscreen"
          >
            <Maximize className="w-4 h-4 stroke-[2.1]" />
          </button>
        </div>
      </div>
    </div>
  );
};

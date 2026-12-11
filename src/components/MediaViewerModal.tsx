import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Play, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { Post } from '../types/social';

const MIN_SCALE = 1;
const MAX_SCALE = 4;

interface ZoomableStageProps {
  children: React.ReactNode;
  scale: number;
  offset: { x: number; y: number };
  onChangeZoom: (nextScale: number, nextOffset: { x: number; y: number }) => void;
}

const ZoomableStage: React.FC<ZoomableStageProps> = ({
  children,
  scale,
  offset,
  onChangeZoom,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pinchStartRef = useRef<{
    dist: number;
    scale: number;
    offset: { x: number; y: number };
    midX: number;
    midY: number;
  } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false);

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const clampOffset = (x: number, y: number, targetScale: number) => {
    if (targetScale <= 1.01) return { x: 0, y: 0 };
    const rect = stageRef.current?.getBoundingClientRect();
    const halfW = rect ? rect.width / 2 : 220;
    const halfH = rect ? rect.height / 2 : 300;
    const maxPanX = Math.max(120, halfW * (targetScale - 1) + 40);
    const maxPanY = Math.max(120, halfH * (targetScale - 1) + 40);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    };
  };

  const computeFocalZoom = (
    clientX: number,
    clientY: number,
    nextScale: number,
    baseScale: number,
    baseOffset: { x: number; y: number },
    panDelta: { x: number; y: number } = { x: 0, y: 0 }
  ) => {
    const clampedScale = clampScale(nextScale);
    if (clampedScale <= 1.01) {
      return { scale: 1, offset: { x: 0, y: 0 } };
    }
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return {
        scale: clampedScale,
        offset: clampOffset(baseOffset.x + panDelta.x, baseOffset.y + panDelta.y, clampedScale),
      };
    }

    // Coordinates relative to the stage center so zooming keeps the exact touched/clicked point anchored
    const focalX = clientX - (rect.left + rect.width / 2);
    const focalY = clientY - (rect.top + rect.height / 2);
    const ratio = clampedScale / Math.max(0.01, baseScale);
    const rawX = focalX - (focalX - baseOffset.x) * ratio + panDelta.x;
    const rawY = focalY - (focalY - baseOffset.y) * ratio + panDelta.y;
    return {
      scale: clampedScale,
      offset: clampOffset(rawX, rawY, clampedScale),
    };
  };

  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const getTouchMidpoint = (touches: React.TouchList) => ({
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2,
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.stopPropagation();
      const mid = getTouchMidpoint(e.touches);
      pinchStartRef.current = {
        dist: Math.max(1, getTouchDistance(e.touches)),
        scale,
        offset: { ...offset },
        midX: mid.x,
        midY: mid.y,
      };
      dragStartRef.current = null;
      setIsInteracting(true);
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const now = Date.now();
      const tapDist = Math.hypot(touch.clientX - lastTapRef.current.x, touch.clientY - lastTapRef.current.y);
      if (now - lastTapRef.current.time < 300 && tapDist < 42) {
        // Double-tap zooms directly into the tapped point (or resets to 1x)
        lastTapRef.current = { time: 0, x: 0, y: 0 };
        setIsInteracting(false);
        if (scale > 1.05) {
          onChangeZoom(1, { x: 0, y: 0 });
        } else {
          const result = computeFocalZoom(touch.clientX, touch.clientY, 2.5, scale, offset);
          onChangeZoom(result.scale, result.offset);
        }
        return;
      }
      lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };

      if (scale > 1) {
        dragStartRef.current = {
          x: touch.clientX,
          y: touch.clientY,
          ox: offset.x,
          oy: offset.y,
        };
        setIsInteracting(true);
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      e.stopPropagation();
      const start = pinchStartRef.current;
      const dist = getTouchDistance(e.touches);
      const mid = getTouchMidpoint(e.touches);
      const targetScale = clampScale(start.scale * (dist / start.dist));
      const result = computeFocalZoom(
        start.midX,
        start.midY,
        targetScale,
        start.scale,
        start.offset,
        { x: mid.x - start.midX, y: mid.y - start.midY }
      );
      onChangeZoom(result.scale, result.offset);
      return;
    }

    if (e.touches.length === 1 && dragStartRef.current && scale > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      const clamped = clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy, scale);
      onChangeZoom(scale, clamped);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
    }
    if (e.touches.length === 1 && scale > 1.02) {
      dragStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        ox: offset.x,
        oy: offset.y,
      };
      return;
    }
    if (e.touches.length === 0) {
      dragStartRef.current = null;
      setIsInteracting(false);
      if (scale < 1.03) {
        onChangeZoom(1, { x: 0, y: 0 });
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.3 : -0.3;
    const nextScale = clampScale(Number((scale + delta).toFixed(2)));
    const result = computeFocalZoom(e.clientX, e.clientY, nextScale, scale, offset);
    onChangeZoom(result.scale, result.offset);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    e.preventDefault();
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    setIsInteracting(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragStartRef.current || scale <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const clamped = clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy, scale);
    onChangeZoom(scale, clamped);
  };

  const handleMouseUp = () => {
    dragStartRef.current = null;
    setIsInteracting(false);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsInteracting(false);
    if (scale > 1.05) {
      onChangeZoom(1, { x: 0, y: 0 });
    } else {
      const result = computeFocalZoom(e.clientX, e.clientY, 2.5, scale, offset);
      onChangeZoom(result.scale, result.offset);
    }
  };

  return (
    <div
      ref={stageRef}
      data-allow-zoom="true"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      className={`relative w-full flex items-center justify-center max-h-[82vh] overflow-hidden rounded-2xl bg-black/40 shadow-2xl select-none ${
        scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
      }`}
    >
      <div
        className={`w-full flex items-center justify-center will-change-transform ${
          isInteracting ? 'transition-none' : 'transition-transform duration-150 ease-out'
        }`}
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface ZoomControlsBarProps {
  scale: number;
  onZoomOut: () => void;
  onReset: () => void;
  onZoomIn: () => void;
}

const ZoomControlsBar: React.FC<ZoomControlsBarProps> = ({
  scale,
  onZoomOut,
  onReset,
  onZoomIn,
}) => (
  <div
    data-allow-zoom="true"
    className="h-10 flex items-center gap-1.5 px-2.5 rounded-full bg-white/12 backdrop-blur-md border border-white/15 shadow-lg text-white shrink-0"
  >
    <button
      type="button"
      onClick={onZoomOut}
      disabled={scale <= MIN_SCALE}
      className="p-1.5 rounded-full hover:bg-white/15 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-default"
      aria-label="Zoom out"
      title="Zoom out"
    >
      <ZoomOut className="w-4 h-4" />
    </button>
    <button
      type="button"
      onClick={onReset}
      className="px-2 py-0.5 rounded-full hover:bg-white/15 text-[11.5px] font-semibold tabular-nums flex items-center gap-1 cursor-pointer transition-colors"
      title="Reset zoom"
    >
      <span>{Math.round(scale * 100)}%</span>
      {scale > 1.02 && <RotateCcw className="w-3 h-3 opacity-80" />}
    </button>
    <button
      type="button"
      onClick={onZoomIn}
      disabled={scale >= MAX_SCALE}
      className="p-1.5 rounded-full hover:bg-white/15 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-default"
      aria-label="Zoom in"
      title="Zoom in"
    >
      <ZoomIn className="w-4 h-4" />
    </button>
  </div>
);

interface MediaViewerModalProps {
  post: Post | null;
  isOpen: boolean;
  onClose: () => void;
}

export const MediaViewerModal: React.FC<MediaViewerModalProps> = ({
  post,
  isOpen,
  onClose,
}) => {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [isOpen, post?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !post) return null;

  const isVideo = post.mediaType === 'video' || !!post.videoUrl;
  const mediaSrc = post.videoUrl || post.mediaUrl;
  const isNativeVideo =
    isVideo &&
    !!mediaSrc &&
    (mediaSrc.startsWith('blob:') ||
      mediaSrc.startsWith('data:video/') ||
      /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(mediaSrc));

  const stepZoom = (delta: number) => {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number((scale + delta).toFixed(2))));
    setScale(next);
    if (next <= 1) setOffset({ x: 0, y: 0 });
  };

  return createPortal(
    <div
      data-allow-zoom="true"
      className="fixed top-0 left-0 right-0 h-[var(--app-height,100dvh)] w-full z-[130] flex flex-col bg-black/95 backdrop-blur-md overflow-hidden animate-in fade-in duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Background click to close */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Consistent Non-Clipped Top Bar across smartphones, tablets, and laptops */}
      <header className="relative z-20 shrink-0 w-full flex items-center justify-between gap-3 px-4 pt-[max(16px,env(safe-area-inset-top,0px))] pb-3">
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all cursor-pointer shadow-lg active:scale-95 flex items-center justify-center shrink-0"
          aria-label="Back"
          title="Back (Esc)"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <ZoomControlsBar
          scale={scale}
          onZoomOut={() => stepZoom(-0.5)}
          onReset={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
          onZoomIn={() => stepZoom(0.5)}
        />
      </header>

      {/* Pure Media Display with Pinch/Wheel/Button Zoom */}
      <div className="relative z-10 flex-1 min-h-0 w-full max-w-5xl mx-auto px-4 pb-[max(20px,env(safe-area-inset-bottom,0px))] flex flex-col items-center justify-center pointer-events-none">
        <div className="w-full max-h-full flex flex-col items-center justify-center pointer-events-auto">
          <ZoomableStage
            scale={scale}
            offset={offset}
            onChangeZoom={(nextScale, nextOffset) => {
              setScale(nextScale);
              setOffset(nextOffset);
            }}
          >
            {isNativeVideo ? (
              <video
                src={mediaSrc}
                controls
                autoPlay
                playsInline
                className="max-h-[calc(var(--app-height,100dvh)-168px)] max-w-full rounded-2xl object-contain bg-black shadow-2xl"
              />
            ) : isVideo ? (
              <div className="relative w-full h-full max-h-[calc(var(--app-height,100dvh)-168px)] flex items-center justify-center bg-black rounded-2xl overflow-hidden">
                <img
                  src={mediaSrc || post.mediaUrl}
                  alt={post.authorName}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="max-h-[calc(var(--app-height,100dvh)-168px)] max-w-full object-contain rounded-2xl select-none"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-sm text-white shadow-2xl flex items-center justify-center pl-1">
                    <Play className="w-8 h-8 fill-white text-white" />
                  </div>
                </div>
                {post.videoDuration && (
                  <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-lg bg-black/80 text-white text-xs font-mono backdrop-blur-sm shadow-md pointer-events-none">
                    ▶ Playing {post.videoDuration}
                  </div>
                )}
              </div>
            ) : (
              <img
                src={mediaSrc || post.mediaUrl}
                alt={post.authorName}
                referrerPolicy="no-referrer"
                draggable={false}
                className="max-h-[calc(var(--app-height,100dvh)-168px)] max-w-full object-contain rounded-2xl shadow-2xl select-none"
              />
            )}
          </ZoomableStage>

          {/* Clean Done Button */}
          <div className="mt-4 flex items-center justify-center shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold backdrop-blur-md transition-all cursor-pointer shadow-lg border border-white/20 active:scale-95"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

interface ZoomableImageModalProps {
  src: string | null;
  alt?: string;
  label?: string;
  circular?: boolean;
  onClose: () => void;
}

/**
 * Reusable zoomable fullscreen viewer for profile images & cover backgrounds.
 */
export const ZoomableImageModal: React.FC<ZoomableImageModalProps> = ({
  src,
  alt = 'Zoomed image',
  label,
  circular = false,
  onClose,
}) => {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [src]);

  useEffect(() => {
    if (!src) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  const stepZoom = (delta: number) => {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number((scale + delta).toFixed(2))));
    setScale(next);
    if (next <= 1) setOffset({ x: 0, y: 0 });
  };

  return createPortal(
    <div
      data-allow-zoom="true"
      className="fixed top-0 left-0 right-0 h-[var(--app-height,100dvh)] w-full z-[130] flex flex-col bg-black/95 backdrop-blur-md overflow-hidden animate-in fade-in duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      <header className="relative z-20 shrink-0 w-full flex items-center justify-between gap-3 px-4 pt-[max(16px,env(safe-area-inset-top,0px))] pb-3">
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all cursor-pointer shadow-lg active:scale-95 flex items-center justify-center shrink-0"
          aria-label="Close image viewer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <ZoomControlsBar
          scale={scale}
          onZoomOut={() => stepZoom(-0.5)}
          onReset={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
          onZoomIn={() => stepZoom(0.5)}
        />
      </header>

      <div className="relative z-10 flex-1 min-h-0 w-full max-w-4xl mx-auto px-4 pb-[max(20px,env(safe-area-inset-bottom,0px))] flex flex-col items-center justify-center pointer-events-none">
        <div className="w-full max-h-full flex flex-col items-center justify-center pointer-events-auto">
          <ZoomableStage
            scale={scale}
            offset={offset}
            onChangeZoom={(nextScale, nextOffset) => {
              setScale(nextScale);
              setOffset(nextOffset);
            }}
          >
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              draggable={false}
              className={
                circular && scale <= 1.05
                  ? 'w-[min(82vw,360px)] h-[min(82vw,360px)] object-cover object-top rounded-full shadow-2xl border-2 border-white/15 select-none'
                  : 'max-h-[calc(var(--app-height,100dvh)-180px)] max-w-full object-contain rounded-2xl shadow-2xl select-none'
              }
            />
          </ZoomableStage>

          <div className="mt-4 flex flex-col items-center gap-2 shrink-0">
            {label && (
              <span className="text-xs font-medium text-white/70">
                {label} · Pinch or double-tap to zoom
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold backdrop-blur-md transition-all cursor-pointer shadow-lg border border-white/20 active:scale-95"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

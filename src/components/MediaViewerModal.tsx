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
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(1);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.stopPropagation();
      pinchStartDistRef.current = getTouchDistance(e.touches);
      pinchStartScaleRef.current = scale;
      dragStartRef.current = null;
      return;
    }

    if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        // Double-tap toggles between 1x and 2.25x zoom
        lastTapRef.current = 0;
        if (scale > 1.05) {
          onChangeZoom(1, { x: 0, y: 0 });
        } else {
          onChangeZoom(2.25, { x: 0, y: 0 });
        }
        return;
      }
      lastTapRef.current = now;

      if (scale > 1) {
        dragStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          ox: offset.x,
          oy: offset.y,
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      e.stopPropagation();
      const dist = getTouchDistance(e.touches);
      const nextScale = clampScale(pinchStartScaleRef.current * (dist / pinchStartDistRef.current));
      onChangeZoom(nextScale, nextScale <= 1.02 ? { x: 0, y: 0 } : offset);
      return;
    }

    if (e.touches.length === 1 && dragStartRef.current && scale > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      const maxPan = (scale - 1) * 180;
      const nx = Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.ox + dx));
      const ny = Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.oy + dy));
      onChangeZoom(scale, { x: nx, y: ny });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStartDistRef.current = null;
    }
    if (e.touches.length === 0) {
      dragStartRef.current = null;
      if (scale < 1.03) {
        onChangeZoom(1, { x: 0, y: 0 });
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    const nextScale = clampScale(Number((scale + delta).toFixed(2)));
    onChangeZoom(nextScale, nextScale <= 1 ? { x: 0, y: 0 } : offset);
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
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragStartRef.current || scale <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const maxPan = (scale - 1) * 220;
    const nx = Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.ox + dx));
    const ny = Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.oy + dy));
    onChangeZoom(scale, { x: nx, y: ny });
  };

  const handleMouseUp = () => {
    dragStartRef.current = null;
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (scale > 1.05) {
      onChangeZoom(1, { x: 0, y: 0 });
    } else {
      onChangeZoom(2.25, { x: 0, y: 0 });
    }
  };

  return (
    <div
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
        className="w-full flex items-center justify-center transition-transform duration-100 ease-out will-change-transform"
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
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
    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/15 shadow-lg text-white"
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
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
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

  return (
    <div
      data-allow-zoom="true"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      {/* Background click to close */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Floating Back Button Top Left */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 left-4 z-20 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all cursor-pointer shadow-lg active:scale-95"
        aria-label="Back"
        title="Back (Esc)"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      {/* Top-Right Zoom Controls */}
      <div className="absolute top-4 right-4 z-20">
        <ZoomControlsBar
          scale={scale}
          onZoomOut={() => stepZoom(-0.5)}
          onReset={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
          onZoomIn={() => stepZoom(0.5)}
        />
      </div>

      {/* Pure Media Display with Pinch/Wheel/Button Zoom */}
      <div className="relative z-10 w-full max-w-5xl max-h-[92vh] flex flex-col items-center justify-center pointer-events-auto">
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
              className="max-h-[82vh] max-w-full rounded-2xl object-contain bg-black shadow-2xl"
            />
          ) : isVideo ? (
            <div className="relative w-full h-full max-h-[82vh] flex items-center justify-center bg-black rounded-2xl overflow-hidden">
              <img
                src={mediaSrc || post.mediaUrl}
                alt={post.authorName}
                referrerPolicy="no-referrer"
                draggable={false}
                className="max-h-[82vh] max-w-full object-contain rounded-2xl select-none"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none">
                <div className="w-16 h-16 rounded-full bg-white/90 text-slate-900 shadow-2xl flex items-center justify-center pl-1 backdrop-blur-xs">
                  <Play className="w-8 h-8 fill-current text-indigo-600" />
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
              className="max-h-[82vh] max-w-full object-contain rounded-2xl shadow-2xl select-none"
            />
          )}
        </ZoomableStage>

        {/* Clean Done Button */}
        <div className="mt-4 flex items-center justify-center">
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
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 left-4 z-20 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all cursor-pointer shadow-lg active:scale-95"
        aria-label="Close image viewer"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="absolute top-4 right-4 z-20">
        <ZoomControlsBar
          scale={scale}
          onZoomOut={() => stepZoom(-0.5)}
          onReset={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
          onZoomIn={() => stepZoom(0.5)}
        />
      </div>

      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] flex flex-col items-center justify-center pointer-events-auto">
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
                : 'max-h-[80vh] max-w-full object-contain rounded-2xl shadow-2xl select-none'
            }
          />
        </ZoomableStage>

        <div className="mt-4 flex flex-col items-center gap-2">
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
    </div>,
    document.body
  );
};

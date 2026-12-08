import React, { useEffect, useState } from 'react';
import stylizedWinterSpruceImg from '../assets/images/stylized_winter_spruce_1796715507687.jpg';
import stylizedLitTreeImg from '../assets/images/stylized_lit_tree_1796715507495.jpg';
import stylizedWhiteSnowmanImg from '../assets/images/stylized_white_snowman_1796715508792.jpg';
import presentsSetFreeImg from '../assets/images/presents_set_free_1796715509418.jpg';
import presentsSetPlusImg from '../assets/images/presents_set_plus_1796715514742.jpg';
import presentsSetProImg from '../assets/images/presents_set_pro_1796715511212.jpg';

export type ChristmasCornerVariant = 'free' | 'custom' | 'plus' | 'pro';

interface ChristmasCornerDecorProps {
  variant: ChristmasCornerVariant;
}

// Module-level cache of cleanly trimmed, alpha-transparent PNG data URLs
const trimmedCutoutCache = new Map<string, string>();
const inFlightTrimPromises = new Map<string, Promise<string>>();

/**
 * Border-seeded BFS flood-fill removes ONLY the outer white studio background
 * (preserving opaque white snow inside snowmen/trees and white ribbon accents)
 * and auto-crops tightly to the exact non-transparent silhouette.
 */
function trimWhiteBackgroundCleanly(src: string): Promise<string> {
  const cached = trimmedCutoutCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = inFlightTrimPromises.get(src);
  if (pending) return pending;

  const promise = new Promise<string>((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(src);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 512;
        const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round((img.naturalWidth || 1) * ratio));
        const h = Math.max(1, Math.round((img.naturalHeight || 1) * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const total = w * h;
        const removed = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isNearWhite = (idx: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          return r >= 232 && g >= 232 && b >= 232 && max - min <= 22;
        };

        const enqueue = (idx: number) => {
          if (removed[idx]) return;
          if (!isNearWhite(idx)) return;
          removed[idx] = 1;
          queue[tail++] = idx;
        };

        // Seed flood-fill from all 4 outer borders
        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) enqueue(idx - 1);
          if (x < w - 1) enqueue(idx + 1);
          if (y > 0) enqueue(idx - w);
          if (y < h - 1) enqueue(idx + w);
        }

        // Clear removed outer background pixels & softly feather 1-2px bright anti-aliased fringes
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let idx = 0; idx < total; idx++) {
          const p = idx * 4;
          if (removed[idx]) {
            data[p + 3] = 0;
            continue;
          }
          const x = idx % w;
          const y = (idx - x) / w;
          const touchesRemoved =
            (x > 0 && removed[idx - 1]) ||
            (x < w - 1 && removed[idx + 1]) ||
            (y > 0 && removed[idx - w]) ||
            (y < h - 1 && removed[idx + w]);

          if (touchesRemoved) {
            const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
            if (lum > 224) {
              data[p + 3] = Math.round(Math.max(0, (250 - lum) / 26) * 255);
            } else if (lum > 208) {
              data[p + 3] = Math.round(data[p + 3] * 0.72);
            }
          }

          if (data[p + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }

        ctx.putImageData(imageData, 0, 0);

        if (maxX <= minX || maxY <= minY) {
          resolve(src);
          return;
        }

        const pad = 2;
        const cx = Math.max(0, minX - pad);
        const cy = Math.max(0, minY - pad);
        const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
        const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

        const cropped = document.createElement('canvas');
        cropped.width = cw;
        cropped.height = ch;
        const cctx = cropped.getContext('2d');
        if (!cctx) {
          resolve(src);
          return;
        }
        cctx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
        const out = cropped.toDataURL('image/png');
        trimmedCutoutCache.set(src, out);
        resolve(out);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  inFlightTrimPromises.set(src, promise);
  return promise;
}

const CleanCutoutImage: React.FC<{
  src: string;
  className?: string;
}> = ({ src, className = '' }) => {
  const [trimmedSrc, setTrimmedSrc] = useState<string>(() => trimmedCutoutCache.get(src) || src);
  const isTrimmed = trimmedSrc !== src;

  useEffect(() => {
    let active = true;
    trimWhiteBackgroundCleanly(src).then((out) => {
      if (active) setTrimmedSrc(out);
    });
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <img
      src={trimmedSrc}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      className={`pointer-events-none select-none object-contain ${
        isTrimmed ? 'drop-shadow-[0_2px_4px_rgba(15,23,42,0.12)]' : 'mix-blend-multiply'
      } ${className}`}
    />
  );
};

/**
 * Detailed 6-branch crystalline snowflake (varied small, medium, and large sizes)
 */
const CrystalSnowflake: React.FC<{
  x: number;
  y: number;
  size?: number;
  opacity?: number;
  color?: string;
  rotate?: number;
}> = ({ x, y, size = 6, opacity = 0.85, color = '#7DD3FC', rotate = 0 }) => {
  const angles = [0, 60, 120, 180, 240, 300];
  const isDetailed = size >= 5.5;
  const strokeW = size >= 9 ? 1.15 : size >= 6 ? 1.0 : 0.85;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate})`} opacity={opacity}>
      {angles.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line
            x1="0"
            y1="0"
            x2="0"
            y2={-size}
            stroke={color}
            strokeWidth={strokeW}
            strokeLinecap="round"
          />
          {isDetailed && (
            <>
              <line
                x1="0"
                y1={-size * 0.58}
                x2={size * 0.28}
                y2={-size * 0.82}
                stroke={color}
                strokeWidth={strokeW * 0.85}
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1={-size * 0.58}
                x2={-size * 0.28}
                y2={-size * 0.82}
                stroke={color}
                strokeWidth={strokeW * 0.85}
                strokeLinecap="round"
              />
            </>
          )}
          {size >= 9 && (
            <>
              <line
                x1="0"
                y1={-size * 0.34}
                x2={size * 0.2}
                y2={-size * 0.5}
                stroke={color}
                strokeWidth={strokeW * 0.75}
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1={-size * 0.34}
                x2={-size * 0.2}
                y2={-size * 0.5}
                stroke={color}
                strokeWidth={strokeW * 0.75}
                strokeLinecap="round"
              />
            </>
          )}
        </g>
      ))}
      <circle cx="0" cy="0" r={Math.max(0.7, size * 0.14)} fill="#FFFFFF" stroke={color} strokeWidth="0.6" />
    </g>
  );
};

/**
 * Crisp 4-point twinkling winter star
 */
const TwinkleStar: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, size = 5, color = '#FBBF24', opacity = 0.85 }) => (
  <g transform={`translate(${x}, ${y})`} opacity={opacity}>
    <path
      d={`M0 ${-size} Q0 0 ${size} 0 Q0 0 0 ${size} Q0 0 ${-size} 0 Q0 0 0 ${-size} Z`}
      fill={color}
    />
    <circle cx="0" cy="0" r={size * 0.22} fill="#FFFBEB" />
  </g>
);

/**
 * Slightly stylized, cleanly trimmed winter Christmas trees, white snowman, distinct gift boxes,
 * twinkling stars, and abundant small-to-big crystal snowflakes across open spare spaces of every plan.
 */
export const ChristmasCornerDecor: React.FC<ChristmasCornerDecorProps> = ({ variant }) => {
  if (variant === 'free') {
    // Free tier:
    // - Open top-center gap: distinct teal-striped & yellow-dot presents + stars & crystal snowflakes
    // - Mid-to-lower right open space: single slightly stylized snowy spruce (smaller tree removed) + varied crystal snowflakes & stars
    return (
      <>
        {/* Abundant stars & small-to-big crystal snowflakes across open free areas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-90 dark:opacity-75"
        >
          {/* Top-center free gap */}
          <CrystalSnowflake x={122} y={18} size={7.5} color="#60A5FA" opacity={0.62} rotate={15} />
          <CrystalSnowflake x={144} y={34} size={4.2} color="#93C5FD" opacity={0.72} />
          <CrystalSnowflake x={238} y={24} size={5.2} color="#7DD3FC" opacity={0.65} rotate={25} />
          <TwinkleStar x={135} y={13} size={4.8} color="#F59E0B" opacity={0.78} />
          <TwinkleStar x={228} y={14} size={3.8} color="#FBBF24" opacity={0.72} />

          {/* Right-side free zone around the tree (well clear of left bullets) */}
          <CrystalSnowflake x={246} y={76} size={9.5} color="#60A5FA" opacity={0.48} rotate={10} />
          <CrystalSnowflake x={274} y={56} size={5.8} color="#7DD3FC" opacity={0.68} rotate={30} />
          <CrystalSnowflake x={338} y={52} size={6.8} color="#93C5FD" opacity={0.62} />
          <CrystalSnowflake x={236} y={118} size={5.0} color="#7DD3FC" opacity={0.6} rotate={20} />
          <CrystalSnowflake x={256} y={144} size={3.6} color="#60A5FA" opacity={0.68} />
          <CrystalSnowflake x={344} y={122} size={4.4} color="#93C5FD" opacity={0.65} />
          <TwinkleStar x={264} y={96} size={5.2} color="#F59E0B" opacity={0.75} />
          <TwinkleStar x={324} y={70} size={4.2} color="#FBBF24" opacity={0.82} />
          <TwinkleStar x={244} y={154} size={3.6} color="#F59E0B" opacity={0.7} />
        </svg>

        {/* Distinct Free-tier presents (teal striped + yellow polka-dot) in top spare gap */}
        <div className="absolute top-[7px] left-[45%] w-[52px] h-[36px] pointer-events-none select-none flex items-end justify-center">
          <CleanCutoutImage src={presentsSetFreeImg} className="w-full h-full" />
        </div>

        {/* Single slightly stylized winter Christmas tree in lower-right open space */}
        <div className="absolute right-3 bottom-[56px] w-[78px] h-[98px] pointer-events-none select-none flex items-end justify-end">
          <CleanCutoutImage src={stylizedWinterSpruceImg} className="w-full h-full" />
        </div>
      </>
    );
  }

  if (variant === 'custom') {
    // Only pay for what you need: stars + abundant crystal snowflakes (small to big) + white snowman in open free space
    return (
      <>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 132"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-90 dark:opacity-75"
        >
          <defs>
            <linearGradient id="custom_bottom_snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M0 118 Q80 106, 168 118 T360 114 L360 132 L0 132 Z"
            fill="url(#custom_bottom_snow)"
          />
          {/* Small-to-big crystal snowflakes & twinkling stars in free corners & open right margin */}
          <CrystalSnowflake x={274} y={20} size={8.8} color="#818CF8" opacity={0.44} rotate={15} />
          <CrystalSnowflake x={296} y={40} size={4.8} color="#60A5FA" opacity={0.64} />
          <CrystalSnowflake x={346} y={64} size={6.5} color="#7DD3FC" opacity={0.58} rotate={25} />
          <CrystalSnowflake x={252} y={70} size={3.6} color="#93C5FD" opacity={0.62} />
          <CrystalSnowflake x={18} y={66} size={6.2} color="#818CF8" opacity={0.38} rotate={12} />
          <CrystalSnowflake x={38} y={84} size={3.5} color="#7DD3FC" opacity={0.58} />
          <CrystalSnowflake x={218} y={102} size={8.2} color="#60A5FA" opacity={0.44} rotate={20} />
          <CrystalSnowflake x={196} y={114} size={4.2} color="#818CF8" opacity={0.56} />
          <CrystalSnowflake x={244} y={118} size={5.2} color="#7DD3FC" opacity={0.58} rotate={30} />
          <CrystalSnowflake x={342} y={120} size={4.0} color="#60A5FA" opacity={0.55} />

          <TwinkleStar x={258} y={15} size={4.8} color="#F59E0B" opacity={0.78} />
          <TwinkleStar x={302} y={64} size={4.0} color="#FBBF24" opacity={0.76} />
          <TwinkleStar x={232} y={88} size={5.2} color="#F59E0B" opacity={0.72} />
          <TwinkleStar x={28} y={18} size={3.6} color="#FBBF24" opacity={0.7} />
          <TwinkleStar x={182} y={106} size={3.8} color="#F59E0B" opacity={0.74} />
        </svg>

        {/* Cleanly trimmed white snowman tucked in the open right gap below the chevron and above Customize & Buy */}
        <div className="absolute right-3.5 top-[50px] w-[32px] h-[38px] pointer-events-none select-none flex items-end justify-end">
          <CleanCutoutImage src={stylizedWhiteSnowmanImg} className="w-full h-full" />
        </div>
      </>
    );
  }

  if (variant === 'plus') {
    // Cronium Plus:
    // - Top spare gap between POPULAR & price: distinct plum-snowflake + mint-snowflake presents
    // - Mid-right: single slightly stylized lit winter Christmas tree pushed comfortably right (clear of text & edge)
    // - Abundant small-to-big crystal snowflakes & twinkling stars in all free open areas
    return (
      <>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 280"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-90 dark:opacity-75"
        >
          {/* Top-center free gap */}
          <CrystalSnowflake x={174} y={18} size={5.2} color="#6366F1" opacity={0.5} rotate={15} />
          <TwinkleStar x={165} y={36} size={4.2} color="#F59E0B" opacity={0.8} />
          <TwinkleStar x={254} y={24} size={4.8} color="#FBBF24" opacity={0.82} />

          {/* Open right-hand margin above, around, and below the single tree */}
          <CrystalSnowflake x={262} y={68} size={9.8} color="#60A5FA" opacity={0.48} rotate={10} />
          <CrystalSnowflake x={294} y={58} size={4.6} color="#818CF8" opacity={0.62} />
          <CrystalSnowflake x={346} y={70} size={6.4} color="#60A5FA" opacity={0.58} rotate={25} />
          <CrystalSnowflake x={248} y={114} size={5.4} color="#818CF8" opacity={0.55} rotate={18} />
          <CrystalSnowflake x={258} y={156} size={3.8} color="#60A5FA" opacity={0.65} />
          <CrystalSnowflake x={294} y={206} size={10.2} color="#6366F1" opacity={0.4} rotate={22} />
          <CrystalSnowflake x={332} y={198} size={6.0} color="#60A5FA" opacity={0.6} />
          <CrystalSnowflake x={258} y={214} size={4.5} color="#7DD3FC" opacity={0.66} rotate={12} />

          <TwinkleStar x={282} y={84} size={5.4} color="#F59E0B" opacity={0.82} />
          <TwinkleStar x={254} y={138} size={4.0} color="#FBBF24" opacity={0.78} />
          <TwinkleStar x={344} y={142} size={4.6} color="#F59E0B" opacity={0.8} />
          <TwinkleStar x={316} y={218} size={5.0} color="#FBBF24" opacity={0.82} />
          <TwinkleStar x={274} y={196} size={3.6} color="#F59E0B" opacity={0.75} />
        </svg>

        {/* Distinct Cronium Plus presents (plum & mint snowflake boxes) in top spare gap */}
        <div className="absolute top-[8px] left-[52%] w-[52px] h-[38px] pointer-events-none select-none flex items-end justify-center">
          <CleanCutoutImage src={presentsSetPlusImg} className="w-full h-full" />
        </div>

        {/* Single lit winter Christmas tree pushed comfortably right (safe gap from text & right border) */}
        <div className="absolute right-3.5 top-[72px] w-[82px] h-[112px] pointer-events-none select-none flex items-end justify-end">
          <CleanCutoutImage src={stylizedLitTreeImg} className="w-full h-full" />
        </div>
      </>
    );
  }

  // Cronium Pro:
  // - Mid-right: cute slightly stylized white snowman (replacing the top two trees)
  // - Lower-right: slightly stylized lit winter Christmas tree + distinct ruby/navy/blush presents
  // - Abundant small-to-big crystal snowflakes & twinkling stars in all free open areas
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 360 340"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-92 dark:opacity-78"
      >
        {/* Top spare gap between BEST VALUE and price */}
        <CrystalSnowflake x={218} y={22} size={6.5} color="#A855F7" opacity={0.44} rotate={18} />
        <CrystalSnowflake x={238} y={36} size={4.0} color="#60A5FA" opacity={0.62} />
        <TwinkleStar x={206} y={15} size={4.6} color="#F59E0B" opacity={0.82} />
        <TwinkleStar x={246} y={18} size={3.6} color="#FBBF24" opacity={0.78} />

        {/* Upper-right free space around the snowman */}
        <CrystalSnowflake x={246} y={76} size={9.8} color="#818CF8" opacity={0.44} rotate={12} />
        <CrystalSnowflake x={274} y={64} size={5.2} color="#60A5FA" opacity={0.65} rotate={25} />
        <CrystalSnowflake x={346} y={72} size={6.8} color="#A855F7" opacity={0.46} />
        <CrystalSnowflake x={242} y={128} size={5.0} color="#7DD3FC" opacity={0.66} rotate={20} />
        <TwinkleStar x={262} y={100} size={5.2} color="#F59E0B" opacity={0.82} />
        <TwinkleStar x={342} y={118} size={4.2} color="#FBBF24" opacity={0.8} />

        {/* Middle-right gap between snowman and lower tree */}
        <CrystalSnowflake x={276} y={182} size={8.4} color="#60A5FA" opacity={0.48} rotate={15} />
        <CrystalSnowflake x={312} y={176} size={4.6} color="#A855F7" opacity={0.5} />
        <CrystalSnowflake x={342} y={186} size={6.0} color="#7DD3FC" opacity={0.6} rotate={28} />
        <TwinkleStar x={254} y={178} size={4.2} color="#F59E0B" opacity={0.78} />
        <TwinkleStar x={326} y={194} size={4.8} color="#FBBF24" opacity={0.82} />

        {/* Lower-right free area near tree & presents */}
        <CrystalSnowflake x={202} y={248} size={7.2} color="#818CF8" opacity={0.46} rotate={10} />
        <CrystalSnowflake x={228} y={226} size={4.8} color="#60A5FA" opacity={0.64} />
        <CrystalSnowflake x={182} y={268} size={4.2} color="#A855F7" opacity={0.48} rotate={22} />
        <TwinkleStar x={218} y={264} size={5.0} color="#F59E0B" opacity={0.82} />
        <TwinkleStar x={256} y={214} size={4.0} color="#FBBF24" opacity={0.78} />
        <TwinkleStar x={346} y={228} size={4.4} color="#F59E0B" opacity={0.8} />
      </svg>

      {/* Area 1: Cute slightly stylized white snowman replacing the top two Christmas trees */}
      <div className="absolute right-3.5 top-[72px] w-[78px] h-[96px] pointer-events-none select-none flex items-end justify-end">
        <CleanCutoutImage src={stylizedWhiteSnowmanImg} className="w-full h-full" />
      </div>

      {/* Area 2: Lower-right open space — slightly stylized lit winter tree + distinct ruby/navy/blush presents */}
      <div className="absolute right-3.5 bottom-[54px] w-[136px] h-[102px] pointer-events-none select-none flex items-end justify-end">
        <div className="relative z-20 w-[56px] h-[42px] -mr-2 mb-0.5">
          <CleanCutoutImage src={presentsSetProImg} className="w-full h-full" />
        </div>
        <div className="relative z-10 w-[76px] h-[100px]">
          <CleanCutoutImage src={stylizedLitTreeImg} className="w-full h-full" />
        </div>
      </div>
    </>
  );
};

export type RetailGapAccentKind =
  | 'snowman'
  | 'spruce'
  | 'litTree'
  | 'presentsFree'
  | 'presentsPlus'
  | 'presentsPro'
  | 'treeAndPresents';

const RETAIL_SNOW_PATTERNS: Array<{
  flakes: Array<{ x: number; y: number; size: number; color: string; opacity: number; rotate?: number }>;
  stars: Array<{ x: number; y: number; size: number; color: string; opacity: number }>;
  snowmanPos?: { className: string };
}> = [
  // 0: Multi-Buy Quick Select bar (compact)
  {
    flakes: [
      { x: 14, y: 18, size: 5.5, color: '#60A5FA', opacity: 0.52, rotate: 12 },
      { x: 132, y: 12, size: 7.2, color: '#818CF8', opacity: 0.42, rotate: 24 },
      { x: 158, y: 34, size: 4.0, color: '#7DD3FC', opacity: 0.62 },
      { x: 242, y: 14, size: 5.2, color: '#60A5FA', opacity: 0.5, rotate: 18 },
      { x: 348, y: 36, size: 6.0, color: '#93C5FD', opacity: 0.56, rotate: 30 },
    ],
    stars: [
      { x: 118, y: 32, size: 3.8, color: '#F59E0B', opacity: 0.72 },
      { x: 224, y: 36, size: 4.2, color: '#FBBF24', opacity: 0.76 },
    ],
  },
  // 1: Curated Servers
  {
    flakes: [
      { x: 16, y: 20, size: 6.2, color: '#60A5FA', opacity: 0.48, rotate: 15 },
      { x: 188, y: 18, size: 8.8, color: '#818CF8', opacity: 0.36, rotate: 10 },
      { x: 246, y: 26, size: 4.6, color: '#7DD3FC', opacity: 0.64, rotate: 22 },
      { x: 346, y: 58, size: 7.4, color: '#60A5FA', opacity: 0.52, rotate: 28 },
      { x: 32, y: 118, size: 4.4, color: '#93C5FD', opacity: 0.58 },
      { x: 222, y: 126, size: 9.2, color: '#60A5FA', opacity: 0.36, rotate: 18 },
      { x: 338, y: 132, size: 5.0, color: '#818CF8', opacity: 0.52 },
    ],
    stars: [
      { x: 212, y: 14, size: 4.4, color: '#F59E0B', opacity: 0.78 },
      { x: 334, y: 44, size: 3.8, color: '#FBBF24', opacity: 0.74 },
      { x: 196, y: 124, size: 4.6, color: '#F59E0B', opacity: 0.76 },
    ],
    snowmanPos: { className: 'right-3 top-2.5 w-[42px] h-[50px] opacity-[0.24] dark:opacity-[0.2]' },
  },
  // 2: Extra Daily Feed Time
  {
    flakes: [
      { x: 22, y: 58, size: 7.6, color: '#60A5FA', opacity: 0.42, rotate: 14 },
      { x: 204, y: 16, size: 5.4, color: '#7DD3FC', opacity: 0.62, rotate: 20 },
      { x: 256, y: 34, size: 9.0, color: '#60A5FA', opacity: 0.36, rotate: 12 },
      { x: 344, y: 66, size: 5.8, color: '#93C5FD', opacity: 0.58, rotate: 26 },
      { x: 164, y: 124, size: 6.4, color: '#7DD3FC', opacity: 0.5, rotate: 16 },
      { x: 248, y: 130, size: 4.2, color: '#60A5FA', opacity: 0.6 },
      { x: 346, y: 120, size: 4.8, color: '#93C5FD', opacity: 0.55 },
    ],
    stars: [
      { x: 234, y: 18, size: 4.6, color: '#FBBF24', opacity: 0.8 },
      { x: 328, y: 50, size: 4.0, color: '#F59E0B', opacity: 0.74 },
      { x: 184, y: 132, size: 3.8, color: '#FBBF24', opacity: 0.74 },
    ],
  },
  // 3: Extra Daily Connections
  {
    flakes: [
      { x: 18, y: 24, size: 5.0, color: '#818CF8', opacity: 0.48, rotate: 18 },
      { x: 218, y: 20, size: 8.6, color: '#60A5FA', opacity: 0.38, rotate: 12 },
      { x: 266, y: 42, size: 4.2, color: '#A855F7', opacity: 0.46 },
      { x: 348, y: 54, size: 6.8, color: '#7DD3FC', opacity: 0.54, rotate: 24 },
      { x: 26, y: 126, size: 6.0, color: '#60A5FA', opacity: 0.44, rotate: 10 },
      { x: 194, y: 128, size: 4.6, color: '#818CF8', opacity: 0.56 },
      { x: 260, y: 120, size: 8.2, color: '#7DD3FC', opacity: 0.4, rotate: 20 },
    ],
    stars: [
      { x: 196, y: 14, size: 4.2, color: '#F59E0B', opacity: 0.76 },
      { x: 336, y: 46, size: 4.4, color: '#FBBF24', opacity: 0.78 },
      { x: 236, y: 132, size: 3.8, color: '#F59E0B', opacity: 0.72 },
    ],
    snowmanPos: { className: 'left-2.5 bottom-7 w-[40px] h-[48px] opacity-[0.22] dark:opacity-[0.18]' },
  },
  // 4: Ads Control & Verification Badge
  {
    flakes: [
      { x: 16, y: 66, size: 6.8, color: '#60A5FA', opacity: 0.44, rotate: 16 },
      { x: 228, y: 18, size: 5.6, color: '#7DD3FC', opacity: 0.6, rotate: 24 },
      { x: 260, y: 42, size: 8.4, color: '#60A5FA', opacity: 0.36, rotate: 12 },
      { x: 346, y: 74, size: 5.2, color: '#93C5FD', opacity: 0.58 },
      { x: 174, y: 124, size: 7.4, color: '#818CF8', opacity: 0.4, rotate: 22 },
      { x: 244, y: 134, size: 4.2, color: '#60A5FA', opacity: 0.62 },
      { x: 344, y: 132, size: 5.8, color: '#7DD3FC', opacity: 0.54, rotate: 14 },
    ],
    stars: [
      { x: 246, y: 16, size: 4.4, color: '#FBBF24', opacity: 0.8 },
      { x: 334, y: 58, size: 3.8, color: '#F59E0B', opacity: 0.76 },
      { x: 204, y: 128, size: 4.6, color: '#FBBF24', opacity: 0.76 },
    ],
    snowmanPos: { className: 'right-3 top-3 w-[42px] h-[50px] opacity-[0.24] dark:opacity-[0.2]' },
  },
  // 5: Boost Impressions & Profile Viewers
  {
    flakes: [
      { x: 20, y: 20, size: 5.6, color: '#60A5FA', opacity: 0.5, rotate: 10 },
      { x: 238, y: 22, size: 9.2, color: '#7DD3FC', opacity: 0.38, rotate: 20 },
      { x: 348, y: 62, size: 6.4, color: '#60A5FA', opacity: 0.52, rotate: 15 },
      { x: 26, y: 124, size: 4.8, color: '#93C5FD', opacity: 0.56 },
      { x: 186, y: 126, size: 8.6, color: '#60A5FA', opacity: 0.38, rotate: 25 },
      { x: 246, y: 118, size: 4.4, color: '#818CF8', opacity: 0.58 },
      { x: 342, y: 130, size: 5.2, color: '#7DD3FC', opacity: 0.56 },
    ],
    stars: [
      { x: 214, y: 16, size: 4.2, color: '#F59E0B', opacity: 0.78 },
      { x: 332, y: 48, size: 4.6, color: '#FBBF24', opacity: 0.8 },
      { x: 224, y: 132, size: 4.0, color: '#F59E0B', opacity: 0.76 },
    ],
  },
  // 6: Smarter Matching Algorithms
  {
    flakes: [
      { x: 16, y: 62, size: 7.4, color: '#A855F7', opacity: 0.36, rotate: 18 },
      { x: 222, y: 16, size: 5.4, color: '#818CF8', opacity: 0.54, rotate: 12 },
      { x: 258, y: 38, size: 8.6, color: '#60A5FA', opacity: 0.38, rotate: 26 },
      { x: 346, y: 68, size: 5.8, color: '#7DD3FC', opacity: 0.56 },
      { x: 178, y: 126, size: 6.2, color: '#A855F7', opacity: 0.38, rotate: 14 },
      { x: 248, y: 132, size: 4.2, color: '#60A5FA', opacity: 0.62 },
      { x: 342, y: 124, size: 6.0, color: '#818CF8', opacity: 0.48, rotate: 22 },
    ],
    stars: [
      { x: 240, y: 14, size: 4.8, color: '#FBBF24', opacity: 0.82 },
      { x: 332, y: 52, size: 3.8, color: '#F59E0B', opacity: 0.74 },
      { x: 206, y: 130, size: 4.2, color: '#FBBF24', opacity: 0.76 },
    ],
    snowmanPos: { className: 'left-3 bottom-8 w-[40px] h-[48px] opacity-[0.22] dark:opacity-[0.18]' },
  },
  // 7: AI Job-Driven Application (3-in-1)
  {
    flakes: [
      { x: 18, y: 24, size: 6.0, color: '#818CF8', opacity: 0.46, rotate: 12 },
      { x: 236, y: 20, size: 8.8, color: '#A855F7', opacity: 0.36, rotate: 22 },
      { x: 348, y: 58, size: 7.0, color: '#60A5FA', opacity: 0.52, rotate: 16 },
      { x: 322, y: 84, size: 4.4, color: '#7DD3FC', opacity: 0.62 },
      { x: 22, y: 124, size: 5.6, color: '#60A5FA', opacity: 0.46, rotate: 20 },
      { x: 188, y: 128, size: 8.4, color: '#818CF8', opacity: 0.38, rotate: 14 },
      { x: 254, y: 132, size: 4.6, color: '#A855F7', opacity: 0.48 },
      { x: 344, y: 130, size: 5.8, color: '#7DD3FC', opacity: 0.56, rotate: 28 },
    ],
    stars: [
      { x: 218, y: 14, size: 4.6, color: '#F59E0B', opacity: 0.82 },
      { x: 334, y: 44, size: 4.8, color: '#FBBF24', opacity: 0.82 },
      { x: 224, y: 126, size: 4.4, color: '#F59E0B', opacity: 0.78 },
    ],
    snowmanPos: { className: 'right-3 top-[46px] w-[32px] h-[38px] opacity-90' },
  },
  // 8: AI Profile & Post Editing
  {
    flakes: [
      { x: 16, y: 22, size: 5.4, color: '#60A5FA', opacity: 0.5, rotate: 14 },
      { x: 206, y: 18, size: 8.4, color: '#818CF8', opacity: 0.38, rotate: 20 },
      { x: 256, y: 34, size: 4.6, color: '#7DD3FC', opacity: 0.62 },
      { x: 346, y: 66, size: 6.8, color: '#60A5FA', opacity: 0.52, rotate: 24 },
      { x: 178, y: 122, size: 7.4, color: '#7DD3FC', opacity: 0.44, rotate: 12 },
      { x: 248, y: 130, size: 4.2, color: '#60A5FA', opacity: 0.6 },
      { x: 340, y: 126, size: 5.0, color: '#818CF8', opacity: 0.5 },
    ],
    stars: [
      { x: 230, y: 16, size: 4.4, color: '#FBBF24', opacity: 0.8 },
      { x: 332, y: 50, size: 4.0, color: '#F59E0B', opacity: 0.76 },
      { x: 202, y: 128, size: 4.2, color: '#FBBF24', opacity: 0.76 },
    ],
  },
  // 9: Expanded Links & Talent Showcases
  {
    flakes: [
      { x: 20, y: 56, size: 6.4, color: '#7DD3FC', opacity: 0.48, rotate: 18 },
      { x: 214, y: 18, size: 5.8, color: '#60A5FA', opacity: 0.56, rotate: 10 },
      { x: 258, y: 36, size: 9.0, color: '#818CF8', opacity: 0.36, rotate: 24 },
      { x: 346, y: 64, size: 6.0, color: '#7DD3FC', opacity: 0.54, rotate: 16 },
      { x: 174, y: 126, size: 5.2, color: '#60A5FA', opacity: 0.54 },
      { x: 244, y: 124, size: 8.2, color: '#7DD3FC', opacity: 0.4, rotate: 20 },
      { x: 342, y: 128, size: 4.4, color: '#93C5FD', opacity: 0.58 },
    ],
    stars: [
      { x: 238, y: 16, size: 4.6, color: '#F59E0B', opacity: 0.8 },
      { x: 334, y: 48, size: 4.2, color: '#FBBF24', opacity: 0.78 },
      { x: 204, y: 132, size: 4.0, color: '#F59E0B', opacity: 0.74 },
    ],
    snowmanPos: { className: 'right-3 top-2.5 w-[42px] h-[50px] opacity-[0.24] dark:opacity-[0.2]' },
  },
];

/**
 * Festive crystal snowflake, twinkling star, snowdrift, and subtle snowman layout decoration
 * applied across the retail sell bars inside "Only pay for what you need".
 */
export const RetailCardSnowDecor: React.FC<{ seed: number; compact?: boolean }> = ({
  seed,
  compact = false,
}) => {
  const pattern = RETAIL_SNOW_PATTERNS[seed % RETAIL_SNOW_PATTERNS.length];
  const gradId = `retail_snow_drift_${seed}`;
  const viewH = compact ? 48 : 140;

  return (
    <>
      <svg
        aria-hidden="true"
        viewBox={`0 0 360 ${viewH}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-90 dark:opacity-75"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0.38" />
          </linearGradient>
        </defs>
        {!compact && (
          <path
            d={`M0 ${viewH - 12} Q90 ${viewH - 22}, 180 ${viewH - 12} T360 ${viewH - 14} L360 ${viewH} L0 ${viewH} Z`}
            fill={`url(#${gradId})`}
          />
        )}
        {pattern.flakes.map((f, idx) => (
          <CrystalSnowflake
            key={`f_${idx}`}
            x={f.x}
            y={f.y}
            size={f.size}
            color={f.color}
            opacity={f.opacity}
            rotate={f.rotate || 0}
          />
        ))}
        {pattern.stars.map((s, idx) => (
          <TwinkleStar
            key={`s_${idx}`}
            x={s.x}
            y={s.y}
            size={s.size}
            color={s.color}
            opacity={s.opacity}
          />
        ))}
      </svg>

      {!compact && pattern.snowmanPos && (
        <div
          className={`absolute pointer-events-none select-none flex items-end justify-end ${pattern.snowmanPos.className}`}
        >
          <CleanCutoutImage src={stylizedWhiteSnowmanImg} className="w-full h-full" />
        </div>
      )}
    </>
  );
};

/**
 * Cleanly trimmed Christmas trees, distinct present sets, or snowmen positioned strictly
 * inside text-excluded open flex gaps (never overlapping labels or buttons).
 */
export const RetailGapHolidayAccent: React.FC<{ kind: RetailGapAccentKind }> = ({ kind }) => {
  if (kind === 'snowman') {
    return (
      <div
        aria-hidden="true"
        className="hidden min-[340px]:flex flex-1 items-end justify-center min-w-[30px] h-[30px] px-1 pointer-events-none select-none overflow-visible"
      >
        <CleanCutoutImage src={stylizedWhiteSnowmanImg} className="w-[28px] h-[32px] -my-0.5" />
      </div>
    );
  }

  if (kind === 'spruce') {
    return (
      <div
        aria-hidden="true"
        className="hidden min-[340px]:flex flex-1 items-end justify-center min-w-[30px] h-[30px] px-1 pointer-events-none select-none overflow-visible"
      >
        <CleanCutoutImage src={stylizedWinterSpruceImg} className="w-[28px] h-[34px] -my-0.5" />
      </div>
    );
  }

  if (kind === 'litTree') {
    return (
      <div
        aria-hidden="true"
        className="hidden min-[340px]:flex flex-1 items-end justify-center min-w-[30px] h-[30px] px-1 pointer-events-none select-none overflow-visible"
      >
        <CleanCutoutImage src={stylizedLitTreeImg} className="w-[28px] h-[34px] -my-0.5" />
      </div>
    );
  }

  if (kind === 'treeAndPresents') {
    return (
      <div
        aria-hidden="true"
        className="hidden min-[360px]:flex flex-1 items-end justify-center min-w-[54px] h-[30px] px-1 pointer-events-none select-none overflow-visible"
      >
        <div className="flex items-end justify-center">
          <CleanCutoutImage src={presentsSetProImg} className="w-[32px] h-[24px] -mr-1.5 relative z-10" />
          <CleanCutoutImage src={stylizedLitTreeImg} className="w-[26px] h-[33px] -my-0.5" />
        </div>
      </div>
    );
  }

  const presentSrc =
    kind === 'presentsPlus'
      ? presentsSetPlusImg
      : kind === 'presentsPro'
      ? presentsSetProImg
      : presentsSetFreeImg;

  return (
    <div
      aria-hidden="true"
      className="hidden min-[340px]:flex flex-1 items-end justify-center min-w-[36px] h-[28px] px-1 pointer-events-none select-none overflow-visible"
    >
      <CleanCutoutImage src={presentSrc} className="w-[38px] h-[27px]" />
    </div>
  );
};

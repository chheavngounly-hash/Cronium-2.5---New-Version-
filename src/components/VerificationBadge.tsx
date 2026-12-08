import React, { useId } from 'react';
import { ProfileBadgeTier } from '../utils/profileBadge';

interface VerificationBadgeProps {
  tier?: ProfileBadgeTier;
  size?: number;
  className?: string;
  title?: string;
}

interface Palette {
  sideDeep: string;
  sideMid: string;
  sideLight: string;
  faceTop: string;
  faceMid: string;
  faceBottom: string;
  rimStroke: string;
  rimInner: string;
  checkDepth: string;
  checkFaceTop: string;
  checkFaceBottom: string;
  checkStroke: string;
  glow: string;
}

const PALETTES: Record<ProfileBadgeTier, Palette> = {
  // Cronium Plus — vibrant glossy 3D crystal emerald green
  green: {
    sideDeep: '#047857',
    sideMid: '#10B981',
    sideLight: '#34D399',
    faceTop: '#FFFFFF',
    faceMid: '#D1FAE5',
    faceBottom: '#6EE7B7',
    rimStroke: '#10B981',
    rimInner: '#A7F3D0',
    checkDepth: '#065F46',
    checkFaceTop: '#ECFDF5',
    checkFaceBottom: '#6EE7B7',
    checkStroke: '#059669',
    glow: 'rgba(16, 185, 129, 0.34)',
  },
  // Cronium Pro — rich glossy 3D crystal amber-gold
  gold: {
    sideDeep: '#B45309',
    sideMid: '#D97706',
    sideLight: '#FBBF24',
    faceTop: '#FFFDF5',
    faceMid: '#FEF3C7',
    faceBottom: '#FCD34D',
    rimStroke: '#D97706',
    rimInner: '#FDE68A',
    checkDepth: '#92400E',
    checkFaceTop: '#FFFBEB',
    checkFaceBottom: '#FBBF24',
    checkStroke: '#D97706',
    glow: 'rgba(217, 119, 6, 0.34)',
  },
  // Free tier — crisp glossy 3D crystal cool silver / slate
  standard: {
    sideDeep: '#475569',
    sideMid: '#64748B',
    sideLight: '#94A3B8',
    faceTop: '#FFFFFF',
    faceMid: '#F1F5F9',
    faceBottom: '#CBD5E1',
    rimStroke: '#64748B',
    rimInner: '#E2E8F0',
    checkDepth: '#334155',
    checkFaceTop: '#F8FAFC',
    checkFaceBottom: '#CBD5E1',
    checkStroke: '#64748B',
    glow: 'rgba(100, 116, 139, 0.28)',
  },
};

// Smooth 12-point scalloped verification star seal path centered near (52, 50)
const SEAL_PATH =
  'M 52 5.5 ' +
  'C 55.2 5.5 58.2 12.6 62.6 13.7 ' +
  'C 67.0 14.9 73.6 10.6 76.2 12.6 ' +
  'C 78.8 14.6 77.7 22.3 80.7 25.5 ' +
  'C 83.8 28.7 91.5 28.1 92.8 31.1 ' +
  'C 94.1 34.1 89.2 40.3 90.0 44.7 ' +
  'C 90.8 49.1 97.6 52.7 97.1 55.9 ' +
  'C 96.6 59.1 89.2 61.9 87.7 66.1 ' +
  'C 86.2 70.4 90.1 77.2 87.9 79.6 ' +
  'C 85.7 82.1 78.1 80.4 74.6 83.2 ' +
  'C 71.1 86.0 71.0 93.7 67.9 94.8 ' +
  'C 64.8 95.8 59.1 90.4 54.6 90.9 ' +
  'C 50.1 91.3 45.9 97.7 42.7 97.0 ' +
  'C 39.6 96.2 37.4 88.6 33.4 86.8 ' +
  'C 29.3 84.9 22.1 88.2 19.9 85.8 ' +
  'C 17.7 83.4 19.9 75.9 17.5 72.1 ' +
  'C 15.0 68.4 7.3 67.6 6.6 64.5 ' +
  'C 5.8 61.3 11.7 56.1 11.6 51.6 ' +
  'C 11.5 47.1 5.5 42.3 6.5 39.2 ' +
  'C 7.5 36.1 15.3 34.7 17.5 30.8 ' +
  'C 19.8 26.9 17.2 19.4 19.8 17.4 ' +
  'C 22.4 15.4 29.7 18.2 33.6 16.0 ' +
  'C 37.6 13.9 39.0 6.3 42.2 5.8 ' +
  'C 45.4 5.3 48.8 5.5 52 5.5 Z';

// Bold rounded checkmark path sitting in the center of the seal
const CHECK_PATH =
  'M 34.5 52.8 ' +
  'L 46.8 64.8 ' +
  'L 71.5 39.5';

/**
 * 3D glossy translucent scalloped verification seal modeled on the crystal-blue
 * reference badge, styled per Cronium subscription tier:
 * - `blue`: Cronium Plus
 * - `gold`: Cronium Pro
 * - `standard`: Free tier (silver / cool slate)
 */
export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  tier = 'standard',
  size = 18,
  className = '',
  title,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const p = PALETTES[tier] ?? PALETTES.standard;

  return (
    <span
      title={title}
      aria-label={title || 'Verified badge'}
      className={`inline-flex items-center justify-center shrink-0 align-middle select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 104 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        style={{ filter: `drop-shadow(0 1.25px 2px ${p.glow})` }}
      >
        <defs>
          {/* 3D beveled side extrusion gradient */}
          <linearGradient id={`${uid}-side`} x1="8" y1="10" x2="94" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.sideLight} />
            <stop offset="48%" stopColor={p.sideMid} />
            <stop offset="100%" stopColor={p.sideDeep} />
          </linearGradient>

          {/* Translucent crystal glass front face gradient */}
          <linearGradient id={`${uid}-face`} x1="16" y1="8" x2="86" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.faceTop} />
            <stop offset="52%" stopColor={p.faceMid} />
            <stop offset="100%" stopColor={p.faceBottom} />
          </linearGradient>

          {/* Glossy diagonal glass sheen */}
          <linearGradient id={`${uid}-sheen`} x1="20" y1="6" x2="72" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Embossed checkmark glossy top surface */}
          <linearGradient id={`${uid}-chk`} x1="34" y1="36" x2="72" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.checkFaceTop} />
            <stop offset="100%" stopColor={p.checkFaceBottom} />
          </linearGradient>
        </defs>

        {/* Back 3D extruded crystal rim (shifted slightly left/down for authentic 3D depth) */}
        <g transform="translate(-4.5, 2.2)">
          <path
            d={SEAL_PATH}
            fill={`url(#${uid}-side)`}
            stroke={p.sideDeep}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </g>

        {/* Front translucent crystal face */}
        <g transform="translate(1.8, -0.5)">
          <path
            d={SEAL_PATH}
            fill={`url(#${uid}-face)`}
            stroke={p.rimStroke}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Inner bright crystal rim bevel */}
          <path
            d={SEAL_PATH}
            fill="none"
            stroke={p.rimInner}
            strokeWidth="1.6"
            strokeLinejoin="round"
            opacity="0.85"
            transform="translate(52 51) scale(0.92) translate(-52 -51)"
          />

          {/* Specular glass reflection sweep */}
          <ellipse
            cx="48"
            cy="33"
            rx="27"
            ry="17"
            transform="rotate(-18 48 33)"
            fill={`url(#${uid}-sheen)`}
          />

          {/* 3D extruded checkmark depth shadow (shifted left/down) */}
          <path
            d={CHECK_PATH}
            transform="translate(-3.4, 2.0)"
            stroke={p.checkDepth}
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Crisp outer rim of embossed checkmark */}
          <path
            d={CHECK_PATH}
            stroke={p.checkStroke}
            strokeWidth="13.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Glossy translucent top face of embossed checkmark */}
          <path
            d={CHECK_PATH}
            stroke={`url(#${uid}-chk)`}
            strokeWidth="9.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Fine bright specular highlight along checkmark ridge */}
          <path
            d="M 35.5 52.0 L 46.8 63.0 L 70.2 39.2"
            stroke="#FFFFFF"
            strokeOpacity="0.88"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
};

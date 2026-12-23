import React, { useId } from 'react';
import { ProfileBadgeTier } from '../utils/profileBadge';

interface VerificationBadgeProps {
  tier?: ProfileBadgeTier;
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Outlined scalloped verification tick badge for subscribed members.
 * - `none` / `standard`: Returns null (no badge for users without a subscription plan)
 * - `purple`: Luminous metallic Cronium purple scalloped tick (Cronium Pro); shines brightly like Gold in dark mode
 * - `gold`: Lustrous metallic amber-gold scalloped tick (Cronium Ultra)
 */
export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  tier = 'purple',
  size = 18,
  className = '',
  title,
}) => {
  const uid = useId().replace(/:/g, '');

  if (!tier || tier === 'none' || tier === 'standard') {
    return null;
  }

  const isGold = tier === 'gold';
  const prefix = isGold ? 'gold' : 'purple';
  const strokeGradId = `vb_stroke_${uid}`;
  const sheenFillId = `vb_sheen_${uid}`;

  return (
    <span
      title={title}
      aria-label={title || 'Verified badge'}
      className={`inline-flex items-center justify-center shrink-0 align-middle select-none transition-[filter] duration-200 ${className}`}
      style={{
        width: size,
        height: size,
        filter: `var(--vb-${prefix}-glow)`,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient
            id={strokeGradId}
            x1="2"
            y1="2"
            x2="22"
            y2="22"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" style={{ stopColor: `var(--vb-${prefix}-stop-1)` }} />
            <stop offset="34%" style={{ stopColor: `var(--vb-${prefix}-stop-2)` }} />
            <stop offset="70%" style={{ stopColor: `var(--vb-${prefix}-stop-3)` }} />
            <stop offset="100%" style={{ stopColor: `var(--vb-${prefix}-stop-4)` }} />
          </linearGradient>
          <linearGradient
            id={sheenFillId}
            x1="3"
            y1="3"
            x2="21"
            y2="21"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0%"
              style={{
                stopColor: `var(--vb-${prefix}-fill-1)`,
                stopOpacity: `var(--vb-${prefix}-fill-1-op)`,
              }}
            />
            <stop
              offset="46%"
              style={{
                stopColor: `var(--vb-${prefix}-fill-2)`,
                stopOpacity: `var(--vb-${prefix}-fill-2-op)`,
              }}
            />
            <stop
              offset="100%"
              style={{
                stopColor: `var(--vb-${prefix}-fill-3)`,
                stopOpacity: `var(--vb-${prefix}-fill-3-op)`,
              }}
            />
          </linearGradient>
        </defs>

        {/* Scalloped verification seal with glossy sheen fill and metallic gradient stroke */}
        <path
          d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
          fill={`url(#${sheenFillId})`}
          stroke={`url(#${strokeGradId})`}
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Upper-left specular gleam arc for metallic shine (intensifies in dark mode) */}
        <path
          d="M7.6 6.75a5.6 5.6 0 0 1 4.35-1.15"
          stroke="#FFFFFF"
          style={{ strokeOpacity: `var(--vb-${prefix}-gleam-op)` }}
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Subtle dark-mode glint dot for extra metallic sparkle */}
        <circle
          cx="17.2"
          cy="7.1"
          r="0.85"
          fill="#FFFFFF"
          style={{ fillOpacity: `var(--vb-${prefix}-sparkle-op)` }}
        />

        {/* Checkmark tick */}
        <path
          d="m9 12 2 2 4-4"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

import React, { useId } from 'react';
import { ProfileBadgeTier } from '../utils/profileBadge';

interface VerificationBadgeProps {
  tier?: ProfileBadgeTier;
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Clean hollow outlined scalloped verification tick badge for subscribed members.
 * - `none` / `standard`: Returns null (no badge for users without a subscription plan)
 * - `purple`: Hollow luminous Cronium purple scalloped tick (Cronium Pro)
 * - `gold`: Hollow metallic amber-gold scalloped tick (Cronium Ultra)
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
  const strokeGradId = `vb_stroke_${uid}`;

  const glowFilter = isGold
    ? 'drop-shadow(0 0 2.5px rgba(245, 158, 11, 0.45))'
    : 'drop-shadow(0 0 2.5px rgba(139, 92, 246, 0.48))';

  return (
    <span
      title={title}
      aria-label={title || 'Verified badge'}
      className={`inline-flex items-center justify-center shrink-0 align-middle select-none ${className}`}
      style={{ width: size, height: size, filter: glowFilter }}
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
          {isGold ? (
            <linearGradient id={strokeGradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="35%" stopColor="#F59E0B" />
              <stop offset="72%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#FCD34D" />
            </linearGradient>
          ) : (
            <linearGradient id={strokeGradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C4A5FF" />
              <stop offset="32%" stopColor="#8B5CF6" />
              <stop offset="68%" stopColor="#633BF5" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          )}
        </defs>

        {/* Hollow scalloped verification seal */}
        <path
          d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
          fill="none"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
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

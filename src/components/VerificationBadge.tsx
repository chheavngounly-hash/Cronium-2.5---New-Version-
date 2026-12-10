import React from 'react';
import { ProfileBadgeTier } from '../utils/profileBadge';

interface VerificationBadgeProps {
  tier?: ProfileBadgeTier;
  size?: number;
  className?: string;
  title?: string;
}

const CIRCLE_FILLS: Record<ProfileBadgeTier, string> = {
  green: '#10B981', // Emerald green — Cronium Plus & verified tick
  standard: '#94A3B8', // Neutral grey — standard / free profile tick
  gold: '#F59E0B', // Amber gold — Cronium Pro
  blue: '#3B82F6', // Legacy fallback
};

/**
 * Clean solid circular verification tick badge with a crisp white checkmark.
 * - `standard`: Neutral grey circle with white checkmark (Standard / Jennie's default profile)
 * - `green`: Emerald green circle with white checkmark (Cronium Plus / Verified)
 * - `gold`: Amber gold circle with white checkmark (Cronium Pro)
 */
export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  tier = 'green',
  size = 18,
  className = '',
  title,
}) => {
  const fill = CIRCLE_FILLS[tier] ?? CIRCLE_FILLS.green;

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
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <circle cx="12" cy="12" r="11" fill={fill} />
        <path
          d="M7.3 12.3L10.5 15.5L16.8 9.0"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

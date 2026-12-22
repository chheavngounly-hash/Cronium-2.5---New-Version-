import React from 'react';
import { ProfileBadgeTier } from '../utils/profileBadge';

interface VerificationBadgeProps {
  tier?: ProfileBadgeTier;
  size?: number;
  className?: string;
  title?: string;
}

const BADGE_STROKES: Partial<Record<ProfileBadgeTier, string>> = {
  purple: '#674DE9', // Slightly softer Cronium purple — Cronium Pro verification badge
  green: '#674DE9', // Legacy alias -> purple
  blue: '#674DE9', // Legacy alias -> purple
  gold: '#F59E0B', // Amber gold — Cronium Ultra verification badge
};

/**
 * Outlined scalloped verification tick badge for subscribed members.
 * - `none` / `standard`: Returns null (no badge for users without a subscription plan)
 * - `purple`: Softened Cronium purple (#674DE9) scalloped tick (Cronium Pro)
 * - `gold`: Amber gold (#F59E0B) scalloped tick (Cronium Ultra)
 */
export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  tier = 'purple',
  size = 18,
  className = '',
  title,
}) => {
  if (!tier || tier === 'none' || tier === 'standard') {
    return null;
  }

  const strokeColor = BADGE_STROKES[tier] ?? BADGE_STROKES.purple!;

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
        <path
          d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
          stroke={strokeColor}
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m9 12 2 2 4-4"
          stroke={strokeColor}
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

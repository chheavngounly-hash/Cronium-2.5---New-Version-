import React from 'react';

export type ChristmasCornerVariant = 'free' | 'custom' | 'plus' | 'pro';

interface ChristmasCornerDecorProps {
  variant: ChristmasCornerVariant;
}

interface RealisticPineProps {
  idPrefix: string;
  x: number;
  y: number;
  scale?: number;
  withLights?: boolean;
  withStar?: boolean;
  tint?: 'emerald' | 'spruce' | 'alpine';
}

/**
 * Painterly, layered evergreen fir tree with scalloped drooping boughs,
 * volumetric snow-laden branches, soft snow shadow, and optional warm lights.
 */
const RealisticPine: React.FC<RealisticPineProps> = ({
  idPrefix,
  x,
  y,
  scale = 1,
  withLights = false,
  withStar = false,
  tint = 'spruce',
}) => {
  const darkColor =
    tint === 'alpine' ? '#13433A' : tint === 'emerald' ? '#114232' : '#163D34';
  const midColor =
    tint === 'alpine' ? '#21685A' : tint === 'emerald' ? '#1F6B50' : '#245E4F';
  const lightColor =
    tint === 'alpine' ? '#368775' : tint === 'emerald' ? '#348C6B' : '#3A7F6A';

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${idPrefix}_foliage`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={lightColor} />
          <stop offset="52%" stopColor={midColor} />
          <stop offset="100%" stopColor={darkColor} />
        </linearGradient>
        <linearGradient id={`${idPrefix}_snow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#EFF6FF" />
          <stop offset="100%" stopColor="#C8DDF2" />
        </linearGradient>
        <radialGradient id={`${idPrefix}_glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft snow cast shadow */}
      <ellipse cx="30" cy="84" rx="22" ry="4.5" fill="#94B2D4" fillOpacity="0.34" />

      {/* Textured wooden trunk */}
      <path d="M27 72 L33 72 L34.2 84 L25.8 84 Z" fill="#5C3D2E" />
      <path d="M27.5 72 L29.5 72 L29.2 84 L26.5 84 Z" fill="#7A533F" fillOpacity="0.7" />

      {/* Bottom bough tier (feathered pine silhouette) */}
      <path
        d="M30 43 C23 51, 13 58, 4 68 C10 70, 15 68.5, 19 72 C24 70, 27 73, 30 71.5 C33 73, 36 70, 41 72 C45 68.5, 50 70, 56 68 C47 58, 37 51, 30 43 Z"
        fill={`url(#${idPrefix}_foliage)`}
      />
      {/* Shadow under middle tier */}
      <path
        d="M15 56 Q30 62 45 56 Q30 59 15 56 Z"
        fill={darkColor}
        fillOpacity="0.5"
      />
      {/* Snow draped naturally on bottom boughs */}
      <path
        d="M12 61 C15 59, 19 61, 23 59.5 C26 62, 33 62, 37 59.5 C41 61, 45 59, 48 61 C51 64, 53 66, 55 67.5 C49 69, 44 67, 40 69 C35 66.5, 32 68.5, 30 67.5 C28 68.5, 25 66.5, 20 69 C16 67, 11 69, 5 67.5 C7 65.5, 9 63.5, 12 61 Z"
        fill={`url(#${idPrefix}_snow)`}
        fillOpacity="0.92"
      />

      {/* Middle bough tier */}
      <path
        d="M30 24 C24 32, 16 39, 9 49 C14 51, 19 49.5, 23 52.5 C26.5 51, 28.5 53, 30 52 C31.5 53, 33.5 51, 37 52.5 C41 49.5, 46 51, 51 49 C44 39, 36 32, 30 24 Z"
        fill={`url(#${idPrefix}_foliage)`}
      />
      {/* Snow draped on middle boughs */}
      <path
        d="M15 41 C19 40, 23 42.5, 27 40.5 C30 43, 33 40.5, 37 42.5 C41 40, 44 41, 46 43 C48 45.5, 49.5 47, 50.5 48.5 C45 49.5, 41 47.5, 37 49.5 C33 47.5, 31 49, 30 48.2 C29 49, 27 47.5, 23 49.5 C19 47.5, 15 49.5, 9.5 48.5 C11 46, 13 43.5, 15 41 Z"
        fill={`url(#${idPrefix}_snow)`}
        fillOpacity="0.94"
      />

      {/* Upper bough tier */}
      <path
        d="M30 10 C25.5 17.5, 20 24, 15 32.5 C19 34, 23 32.5, 26 35 C28 34, 29.5 35.2, 30 34.5 C30.5 35.2, 32 34, 34 35 C37 32.5, 41 34, 45 32.5 C40 24, 34.5 17.5, 30 10 Z"
        fill={`url(#${idPrefix}_foliage)`}
      />
      {/* Snow crown on upper boughs & apex */}
      <path
        d="M30 10 C27.5 14, 24.5 17.5, 21.5 21.5 C24.5 22.8, 27.5 21.2, 30 22.8 C32.5 21.2, 35.5 22.8, 38.5 21.5 C35.5 17.5, 32.5 14, 30 10 Z"
        fill={`url(#${idPrefix}_snow)`}
        fillOpacity="0.96"
      />
      <path
        d="M17.5 28.5 C21 27.5, 24 29.5, 27 28 C30 30, 33 28, 36 29.5 C39 27.5, 41.5 28.5, 44.2 31.8 C40 32.8, 37 31.2, 34 33 C31.5 31.5, 30.5 32.5, 30 32 C29.5 32.5, 28.5 31.5, 26 33 C23 31.2, 20 32.8, 15.8 31.8 Z"
        fill={`url(#${idPrefix}_snow)`}
        fillOpacity="0.9"
      />

      {/* Optional delicate warm fairy lights */}
      {withLights && (
        <>
          <circle cx="24" cy="30" r="4.5" fill={`url(#${idPrefix}_glow)`} />
          <circle cx="24" cy="30" r="1.4" fill="#FEF08A" />
          <circle cx="37" cy="43" r="4.5" fill={`url(#${idPrefix}_glow)`} />
          <circle cx="37" cy="43" r="1.4" fill="#FDE047" />
          <circle cx="21" cy="54" r="4.5" fill={`url(#${idPrefix}_glow)`} />
          <circle cx="21" cy="54" r="1.35" fill="#FDA4AF" />
          <circle cx="39" cy="60" r="5" fill={`url(#${idPrefix}_glow)`} />
          <circle cx="39" cy="60" r="1.45" fill="#FEF08A" />
          <circle cx="29" cy="65" r="4" fill={`url(#${idPrefix}_glow)`} />
          <circle cx="29" cy="65" r="1.3" fill="#FBBF24" />
        </>
      )}

      {/* Optional warm golden tree-top star */}
      {withStar && (
        <>
          <circle cx="30" cy="8.5" r="7" fill={`url(#${idPrefix}_glow)`} />
          <polygon
            points="30,3.2 31.4,6.7 35.1,7 32.2,9.3 33.1,12.9 30,10.9 26.9,12.9 27.8,9.3 24.9,7 28.6,6.7"
            fill="#FBBF24"
          />
          <polygon
            points="30,4.8 30.8,7.1 33.2,7.3 31.3,8.8 31.9,11.1 30,9.8 28.1,11.1 28.7,8.8 26.8,7.3 29.2,7.1"
            fill="#FEF9C3"
          />
        </>
      )}
    </g>
  );
};

/**
 * Crisp 6-point delicate snowflake vector
 */
const SnowflakeCrystal: React.FC<{ x: number; y: number; size?: number; opacity?: number }> = ({
  x,
  y,
  size = 4,
  opacity = 0.85,
}) => (
  <g
    transform={`translate(${x}, ${y})`}
    opacity={opacity}
    className="stroke-sky-200 dark:stroke-sky-200/75"
    strokeWidth="1.05"
    strokeLinecap="round"
  >
    <line x1="0" y1={-size} x2="0" y2={size} />
    <line x1={-size * 0.86} y1={-size * 0.5} x2={size * 0.86} y2={size * 0.5} />
    <line x1={-size * 0.86} y1={size * 0.5} x2={size * 0.86} y2={-size * 0.5} />
  </g>
);

/**
 * Realistic, varied-size snow & evergreen Christmas trees placed cleanly
 * in the open spaces of each subscription plan card (never overlapping text or prices).
 */
export const ChristmasCornerDecor: React.FC<ChristmasCornerDecorProps> = ({ variant }) => {
  if (variant === 'free') {
    // Free tier:
    // 1. Top-center open gap (between "Free tier" and "$0 / Month"): soft snow drift + varied snowflakes + tiny pine tip
    // 2. Mid-to-lower right open space (beside bullet points, above "Current Plan"): realistic medium + petite alpine pines on sculpted snowbank
    return (
      <>
        {/* Area 1: Top-center open gap */}
        <svg
          aria-hidden="true"
          viewBox="0 0 150 42"
          className="absolute top-0 left-[34%] w-[124px] h-[36px] pointer-events-none select-none opacity-90 dark:opacity-55"
        >
          <defs>
            <linearGradient id="free_top_snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path
            d="M4 0 C22 14, 52 10, 76 16 C102 22, 126 10, 146 0 Z"
            fill="url(#free_top_snow)"
          />
          <SnowflakeCrystal x={30} y={24} size={4.2} opacity={0.85} />
          <SnowflakeCrystal x={108} y={22} size={3.2} opacity={0.75} />
          <circle cx="58" cy="27" r="2" fill="#BAE6FD" fillOpacity="0.85" />
          <circle cx="84" cy="31" r="1.4" fill="#E0F2FE" />
          <circle cx="128" cy="18" r="1.7" fill="#BAE6FD" fillOpacity="0.75" />
        </svg>

        {/* Area 2: Mid-to-lower right open space (above Current Plan button) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 120"
          className="absolute right-1.5 bottom-[54px] w-[122px] h-[106px] pointer-events-none select-none opacity-95 dark:opacity-75"
        >
          <defs>
            <linearGradient id="free_snowbank" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#EDF5FD" />
              <stop offset="100%" stopColor="#D6E6F6" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          {/* Soft sculpted snowbank */}
          <path
            d="M12 114 C34 94, 72 90, 136 96 L136 118 L8 118 Z"
            fill="url(#free_snowbank)"
          />
          {/* Varied-size realistic pines: medium + petite */}
          <RealisticPine idPrefix="free_p1" x={66} y={22} scale={0.96} tint="spruce" />
          <RealisticPine idPrefix="free_p2" x={32} y={56} scale={0.62} tint="alpine" />
          {/* Gentle falling snow */}
          <SnowflakeCrystal x={24} y={32} size={4.2} opacity={0.8} />
          <SnowflakeCrystal x={56} y={16} size={3.2} opacity={0.7} />
          <circle cx="122" cy="26" r="2" fill="#BAE6FD" fillOpacity="0.85" />
          <circle cx="44" cy="44" r="1.5" fill="#E0F2FE" />
          <circle cx="16" cy="78" r="1.8" fill="#CBD5E1" fillOpacity="0.65" />
        </svg>
      </>
    );
  }

  if (variant === 'custom') {
    // Only pay for what you need: subtle snowy ground curl + snowflakes keeping 100% clear of "Customize & Buy"
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 360 30"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-7 pointer-events-none select-none opacity-80 dark:opacity-35"
      >
        <defs>
          <linearGradient id="custom_bottom_snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path
          d="M0 24 Q70 10, 150 22 T360 18 L360 30 L0 30 Z"
          fill="url(#custom_bottom_snow)"
        />
        <circle cx="185" cy="14" r="1.8" fill="#BAE6FD" />
        <circle cx="218" cy="9" r="1.4" fill="#CBD5E1" />
        <circle cx="242" cy="17" r="1.5" fill="#BAE6FD" />
      </svg>
    );
  }

  if (variant === 'plus') {
    // Cronium Plus: Mid-right open space beside the bullet list (tall + medium + tiny spruce grove in sculpted snow)
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 148 148"
        className="absolute right-1.5 top-[66px] w-[126px] h-[126px] pointer-events-none select-none opacity-95 dark:opacity-78"
      >
        <defs>
          <linearGradient id="plus_snowbank" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E6F0FC" />
            <stop offset="100%" stopColor="#C7DCF5" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {/* Sculpted snowy mound */}
        <path
          d="M14 134 C42 110, 86 106, 144 114 L144 142 L10 142 Z"
          fill="url(#plus_snowbank)"
        />
        {/* 3 varied-size realistic evergreen trees */}
        <RealisticPine idPrefix="plus_p1" x={76} y={14} scale={1.12} tint="emerald" withLights />
        <RealisticPine idPrefix="plus_p2" x={40} y={48} scale={0.78} tint="spruce" />
        <RealisticPine idPrefix="plus_p3" x={18} y={76} scale={0.5} tint="alpine" />
        {/* Drifting snowflakes */}
        <SnowflakeCrystal x={32} y={24} size={4.5} opacity={0.85} />
        <SnowflakeCrystal x={64} y={18} size={3.2} opacity={0.75} />
        <SnowflakeCrystal x={132} y={36} size={3.6} opacity={0.8} />
        <circle cx="22" cy="54" r="1.8" fill="#FFFFFF" />
        <circle cx="54" cy="40" r="1.5" fill="#BAE6FD" />
        <circle cx="136" cy="74" r="2" fill="#E0F2FE" />
      </svg>
    );
  }

  // Cronium Pro:
  // 1. Mid-right open space (beside Daily Seeds / Unlimited connections / AI-powered editing): tall + petite snowy firs with warm fairy lights
  // 2. Lower-right open space (beside Gold badge / No ads, above Switch to Cronium Pro): star-topped medium fir + mini baby spruce on a glowing snowbank
  return (
    <>
      {/* Area 1: Mid-right open space */}
      <svg
        aria-hidden="true"
        viewBox="0 0 132 116"
        className="absolute right-1.5 top-[78px] w-[112px] h-[98px] pointer-events-none select-none opacity-95 dark:opacity-78"
      >
        <defs>
          <linearGradient id="pro_mid_snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#EDE9FE" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#DDD6FE" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M16 106 C42 88, 80 86, 128 92 L128 112 L12 112 Z"
          fill="url(#pro_mid_snow)"
        />
        <RealisticPine idPrefix="pro_mid_1" x={62} y={10} scale={0.98} tint="alpine" withLights />
        <RealisticPine idPrefix="pro_mid_2" x={30} y={48} scale={0.58} tint="spruce" />
        <SnowflakeCrystal x={26} y={24} size={4.2} opacity={0.85} />
        <circle cx="52" cy="18" r="1.7" fill="#FDE68A" fillOpacity="0.85" />
        <circle cx="118" cy="24" r="1.8" fill="#FFFFFF" />
      </svg>

      {/* Area 2: Lower-right open space (just above Switch to Cronium Pro) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 144 106"
        className="absolute right-1.5 bottom-[54px] w-[124px] h-[92px] pointer-events-none select-none opacity-95 dark:opacity-80"
      >
        <defs>
          <linearGradient id="pro_low_snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F3E8FF" />
            <stop offset="100%" stopColor="#E9D5FF" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path
          d="M10 98 C44 76, 88 74, 140 82 L140 104 L6 104 Z"
          fill="url(#pro_low_snow)"
        />
        <RealisticPine idPrefix="pro_low_1" x={76} y={10} scale={0.92} tint="emerald" withLights withStar />
        <RealisticPine idPrefix="pro_low_2" x={44} y={40} scale={0.6} tint="alpine" withLights />
        <RealisticPine idPrefix="pro_low_3" x={20} y={56} scale={0.42} tint="spruce" />
        <SnowflakeCrystal x={28} y={22} size={3.8} opacity={0.8} />
        <SnowflakeCrystal x={66} y={14} size={3.2} opacity={0.75} />
        <circle cx="132" cy="28" r="1.8" fill="#FDE68A" fillOpacity="0.85" />
        <circle cx="16" cy="42" r="1.6" fill="#FFFFFF" />
      </svg>
    </>
  );
};

import React from 'react';
import winterSnowyPineImg from '../assets/images/winter_snowy_pine_1796708302507.jpg';
import winterChristmasTreeLitImg from '../assets/images/winter_christmas_tree_lit_1796708314801.jpg';
import realWhiteSnowmanImg from '../assets/images/real_white_snowman_1796708311248.jpg';
import coloredChristmasPresentsImg from '../assets/images/colored_christmas_presents_1796708310459.jpg';

export type ChristmasCornerVariant = 'free' | 'custom' | 'plus' | 'pro';

interface ChristmasCornerDecorProps {
  variant: ChristmasCornerVariant;
}

/**
 * Crisp 6-point delicate winter snowflake crystal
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

const BLEND_CUTOUT_CLASS =
  'pointer-events-none select-none object-contain mix-blend-multiply brightness-[1.03] contrast-[1.04] dark:mix-blend-normal dark:rounded-2xl dark:opacity-85 [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_100%)]';

/**
 * Realistic winter snowy Christmas trees, real white snowman, and colorful wrapped presents
 * placed strictly in spare open spaces of each subscription plan card with zero text overlap.
 */
export const ChristmasCornerDecor: React.FC<ChristmasCornerDecorProps> = ({ variant }) => {
  if (variant === 'free') {
    // Free tier:
    // 1. Top-center open gap (between "Free tier" and "$0 / Month"): soft snow drift + small colored presents cluster
    // 2. Mid-to-lower right open space (above "Current Plan"): ONE single realistic snow-dusted winter spruce (smaller tree removed)
    return (
      <>
        {/* Area 1: Top-center open gap — gentle snow & colored presents in spare space */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 38"
          className="absolute top-0 left-[32%] w-[118px] h-[34px] pointer-events-none select-none opacity-85 dark:opacity-50"
        >
          <defs>
            <linearGradient id="free_top_snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          <path d="M4 0 C24 13, 52 9, 76 15 C100 20, 122 10, 136 0 Z" fill="url(#free_top_snow)" />
          <SnowflakeCrystal x={22} y={21} size={3.6} opacity={0.8} />
          <SnowflakeCrystal x={112} y={19} size={3.1} opacity={0.75} />
          <circle cx="94" cy="26" r="1.5" fill="#BAE6FD" fillOpacity="0.8" />
        </svg>

        <img
          src={coloredChristmasPresentsImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className={`absolute top-[7px] left-[45%] w-[54px] h-[38px] ${BLEND_CUTOUT_CLASS}`}
        />

        {/* Area 2: Lower-right open space — single realistic snowy winter pine (smaller tree removed) */}
        <div
          aria-hidden="true"
          className="absolute right-3 bottom-[54px] w-[92px] h-[112px] pointer-events-none select-none flex items-end justify-end"
        >
          <svg
            viewBox="0 0 110 112"
            className="absolute inset-0 w-full h-full opacity-90 dark:opacity-55"
          >
            <defs>
              <linearGradient id="free_snowbank" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#EDF5FD" />
                <stop offset="100%" stopColor="#D6E6F6" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <path d="M8 106 C30 92, 68 90, 108 96 L108 112 L4 112 Z" fill="url(#free_snowbank)" />
            <SnowflakeCrystal x={16} y={24} size={3.6} opacity={0.78} />
            <circle cx="96" cy="18" r="1.8" fill="#BAE6FD" fillOpacity="0.8" />
          </svg>
          <img
            src={winterSnowyPineImg}
            alt=""
            referrerPolicy="no-referrer"
            className={`relative z-10 w-[82px] h-[106px] ${BLEND_CUTOUT_CLASS}`}
          />
        </div>
      </>
    );
  }

  if (variant === 'custom') {
    // Only pay for what you need: subtle snowy ground curl keeping 100% clear of "Customize & Buy"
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
    // Cronium Plus:
    // 1. Top-center open gap (between "POPULAR" and "$0 1st mo"): colorful wrapped presents in spare space
    // 2. Mid-right open space: second & smallest trees removed; remaining realistic winter lit Christmas tree pushed
    //    comfortably to the right with clean breathing room from both the text and the right edge of the card.
    return (
      <>
        {/* Top spare space between POPULAR badge and price */}
        <img
          src={coloredChristmasPresentsImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className={`absolute top-[9px] left-[52%] w-[52px] h-[38px] ${BLEND_CUTOUT_CLASS}`}
        />

        {/* Mid-right single realistic winter Christmas tree pushed right (safe margin from edge & clear of text) */}
        <div
          aria-hidden="true"
          className="absolute right-3 top-[68px] w-[96px] h-[126px] pointer-events-none select-none flex items-end justify-end"
        >
          <svg
            viewBox="0 0 110 126"
            className="absolute inset-0 w-full h-full opacity-90 dark:opacity-55"
          >
            <defs>
              <linearGradient id="plus_snowbank" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#E6F0FC" />
                <stop offset="100%" stopColor="#C7DCF5" stopOpacity="0.2" />
              </linearGradient>
            </defs>
            <path d="M12 118 C34 104, 72 102, 108 108 L108 124 L8 124 Z" fill="url(#plus_snowbank)" />
            <SnowflakeCrystal x={18} y={20} size={3.8} opacity={0.82} />
            <SnowflakeCrystal x={98} y={28} size={3.2} opacity={0.76} />
            <circle cx="14" cy="52" r="1.6" fill="#BAE6FD" fillOpacity="0.8" />
          </svg>
          <img
            src={winterChristmasTreeLitImg}
            alt=""
            referrerPolicy="no-referrer"
            className={`relative z-10 w-[86px] h-[118px] ${BLEND_CUTOUT_CLASS}`}
          />
        </div>
      </>
    );
  }

  // Cronium Pro:
  // 1. Mid-right open space (replacing the top two Christmas trees): a real white snowman in winter
  // 2. Lower-right open space (above "Switch to Cronium Pro"): realistic lit winter Christmas tree + colored presents
  //    tucked cleanly in spare space without conflicting with any text.
  return (
    <>
      {/* Area 1: Real white snowman replacing the top two Christmas trees */}
      <div
        aria-hidden="true"
        className="absolute right-3 top-[74px] w-[92px] h-[108px] pointer-events-none select-none flex items-end justify-end"
      >
        <svg
          viewBox="0 0 100 108"
          className="absolute inset-0 w-full h-full opacity-90 dark:opacity-55"
        >
          <SnowflakeCrystal x={16} y={18} size={3.8} opacity={0.82} />
          <SnowflakeCrystal x={88} y={24} size={3.2} opacity={0.75} />
          <circle cx="12" cy="46" r="1.6" fill="#BAE6FD" fillOpacity="0.85" />
        </svg>
        <img
          src={realWhiteSnowmanImg}
          alt=""
          referrerPolicy="no-referrer"
          className={`relative z-10 w-[86px] h-[104px] ${BLEND_CUTOUT_CLASS}`}
        />
      </div>

      {/* Area 2: Lower-right open space — realistic lit winter Christmas tree + colorful wrapped presents */}
      <div
        aria-hidden="true"
        className="absolute right-3 bottom-[54px] w-[142px] h-[108px] pointer-events-none select-none flex items-end justify-end"
      >
        <svg
          viewBox="0 0 152 108"
          className="absolute inset-0 w-full h-full opacity-90 dark:opacity-55"
        >
          <defs>
            <linearGradient id="pro_low_snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F3E8FF" />
              <stop offset="100%" stopColor="#E9D5FF" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <path d="M12 100 C46 84, 96 82, 148 88 L148 106 L8 106 Z" fill="url(#pro_low_snow)" />
          <SnowflakeCrystal x={44} y={20} size={3.5} opacity={0.78} />
          <circle cx="140" cy="24" r="1.7" fill="#FDE68A" fillOpacity="0.85" />
        </svg>
        {/* Colored presents tucked cleanly in the open lower-right spare space beside "No ads" */}
        <img
          src={coloredChristmasPresentsImg}
          alt=""
          referrerPolicy="no-referrer"
          className={`relative z-20 w-[56px] h-[42px] -mr-2.5 mb-0.5 ${BLEND_CUTOUT_CLASS}`}
        />
        {/* Realistic lit winter Christmas tree */}
        <img
          src={winterChristmasTreeLitImg}
          alt=""
          referrerPolicy="no-referrer"
          className={`relative z-10 w-[80px] h-[104px] ${BLEND_CUTOUT_CLASS}`}
        />
      </div>
    </>
  );
};

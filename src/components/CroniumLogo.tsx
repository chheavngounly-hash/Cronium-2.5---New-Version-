import React, { useState } from 'react';

export interface CroniumLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | string;
  variant?: 'app-icon' | 'badge' | 'default' | 'mark' | string;
}

const CRONIUM_LOGO_SRC = '/assets/aistudio/Cronium_brand_new_logo_18b0ec17.jpeg';

export const CroniumLogo: React.FC<CroniumLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'app-icon',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeMap: Record<string, string> = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const resolvedSize = sizeMap[size] || size || 'w-9 h-9';
  const isBareMark = variant === 'mark';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden select-none ${
        isBareMark
          ? 'bg-transparent'
          : 'bg-white border border-slate-200/80 dark:border-slate-700/80 shadow-[0_1px_4px_rgba(99,59,245,0.12)]'
      } ${resolvedSize} ${className}`}
      title="Cronium"
    >
      {!imgFailed ? (
        <img
          src={CRONIUM_LOGO_SRC}
          alt="Cronium logo"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain scale-[1.18] pointer-events-none select-none"
        />
      ) : (
        <svg
          viewBox="0 0 120 120"
          className="w-[82%] h-[82%] block select-none"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="croniumHexGradA" x1="16" y1="14" x2="104" y2="104" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9333EA" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#633BF5" />
            </linearGradient>
            <linearGradient id="croniumHexGradB" x1="95" y1="20" x2="36" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <path
            d="M55 12C58.1 10.2 61.9 10.2 65 12L97 30.5C100.1 32.3 102 35.6 102 39.2V45.8C102 49.4 100.1 52.7 97 54.5L63.5 73.8L56 69.5V56.8L78.5 43.8L60 33.1L40 44.7V75.3L60 86.9L89.5 69.9L102 77.1V80.8C102 84.4 100.1 87.7 97 89.5L65 108C61.9 109.8 58.1 109.8 55 108L23 89.5C19.9 87.7 18 84.4 18 80.8V39.2C18 35.6 19.9 32.3 23 30.5L55 12Z"
            fill="url(#croniumHexGradA)"
          />
          <path
            d="M74 17.2L97 30.5C100.1 32.3 102 35.6 102 39.2V45.8C102 49.4 100.1 52.7 97 54.5L63.5 73.8L56 69.5V56.8L81.5 42C85.5 39.7 85.2 33.5 81 26.8L74 17.2Z"
            fill="url(#croniumHexGradB)"
          />
        </svg>
      )}
    </div>
  );
};

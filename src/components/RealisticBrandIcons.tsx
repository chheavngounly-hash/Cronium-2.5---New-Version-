import React from 'react';

export type BrandIconKind =
  | 'email'
  | 'linkedin'
  | 'github'
  | 'x'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'discord'
  | 'website'
  | 'portfolio'
  | 'substack'
  | 'other';

interface RealisticBrandIconProps {
  kind: BrandIconKind;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const RealisticBrandIcon: React.FC<RealisticBrandIconProps> = ({
  kind,
  size = 'md',
  className = '',
}) => {
  const sizeClass =
    size === 'xs'
      ? 'w-4 h-4 rounded-[5px]'
      : size === 'sm'
        ? 'w-7 h-7 rounded-[8px]'
        : 'w-11 h-11 rounded-[13px]';

  switch (kind) {
    case 'email':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-white dark:bg-slate-100 border border-slate-200/90 shadow-[0_1px_4px_rgba(15,23,42,0.08)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 48 48" className="w-[74%] h-[74%]">
            <path fill="#4285F4" d="M6 14.5v22c0 1.9 1.6 3.5 3.5 3.5H13V21.5L6 14.5z" />
            <path fill="#34A853" d="M42 14.5v22c0 1.9-1.6 3.5-3.5 3.5H35V21.5l7-7z" />
            <path fill="#FBBC04" d="M35 21.5V11l5.1-3.8c1.6-1.2 3.9-.1 3.9 1.9v5.4l-9 7z" />
            <path fill="#EA4335" d="M13 21.5V11l11 8.2L35 11v10.5L24 29.8 13 21.5z" />
            <path fill="#C5221F" d="M4 9.1c0-2 2.3-3.1 3.9-1.9L13 11v10.5l-9-7V9.1z" />
          </svg>
        </span>
      );

    case 'linkedin':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-[#0A66C2] shadow-[0_2px_6px_rgba(10,102,194,0.28)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="#FFFFFF">
            <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3C4.14 3 3.25 3.89 3.25 5C3.25 6.1 4.14 7 5.25 7C6.35 7 7.25 6.1 7.25 5C7.25 3.89 6.35 3 5.25 3ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
          </svg>
        </span>
      );

    case 'github':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-[#181717] dark:bg-[#24292F] shadow-[0_2px_6px_rgba(15,23,42,0.28)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[64%] h-[64%]" fill="#FFFFFF">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.59 2 12.253c0 4.53 2.865 8.372 6.839 9.728.5.095.682-.222.682-.493 0-.244-.009-.89-.014-1.747-2.782.619-3.369-1.374-3.369-1.374-.455-1.184-1.11-1.499-1.11-1.499-.908-.636.069-.623.069-.623 1.004.072 1.532 1.057 1.532 1.057.892 1.566 2.341 1.114 2.91.852.091-.663.349-1.114.635-1.37-2.22-.259-4.555-1.139-4.555-5.069 0-1.12.39-2.035 1.029-2.752-.103-.259-.446-1.304.098-2.718 0 0 .84-.276 2.75 1.051A9.35 9.35 0 0 1 12 6.957c.85.004 1.705.118 2.504.346 1.909-1.327 2.748-1.051 2.748-1.051.546 1.414.202 2.459.1 2.718.64.717 1.028 1.632 1.028 2.752 0 3.94-2.339 4.807-4.566 5.061.359.317.678.943.678 1.9 0 1.372-.012 2.478-.012 2.815 0 .274.18.594.688.492C19.138 20.62 22 16.78 22 12.253 22 6.59 17.523 2 12 2Z"
            />
          </svg>
        </span>
      );

    case 'x':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-[#000000] shadow-[0_2px_6px_rgba(15,23,42,0.28)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[56%] h-[56%]" fill="#FFFFFF">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </span>
      );

    case 'instagram':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center shrink-0 overflow-hidden shadow-[0_2px_7px_rgba(214,41,118,0.3)] ${className}`}
          style={{
            background:
              'radial-gradient(circle at 30% 107%, #FDF497 0%, #FDF497 5%, #FD5949 45%, #D6249F 60%, #285AEB 90%)',
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="5.2" stroke="#FFFFFF" strokeWidth="2.1" />
            <circle cx="12" cy="12" r="4.1" stroke="#FFFFFF" strokeWidth="2.1" />
            <circle cx="17.3" cy="6.7" r="1.25" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case 'youtube':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-[#FF0000] shadow-[0_2px_7px_rgba(255,0,0,0.28)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[66%] h-[66%]" fill="#FFFFFF">
            <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81ZM10 15.1V8.9l5.3 3.1-5.3 3.1Z" />
          </svg>
        </span>
      );

    case 'tiktok':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-[#010101] shadow-[0_2px_6px_rgba(15,23,42,0.3)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]">
            <path
              fill="#25F4EE"
              d="M15.7 3h-2.5v11.2a2.4 2.4 0 1 1-1.7-2.3V9.3a5 5 0 1 0 4.2 4.9V8.5a6.6 6.6 0 0 0 3.8 1.2V7.2a4 4 0 0 1-3.8-4.2Z"
              transform="translate(-0.7 -0.5)"
            />
            <path
              fill="#FE2C55"
              d="M15.7 3h-2.5v11.2a2.4 2.4 0 1 1-1.7-2.3V9.3a5 5 0 1 0 4.2 4.9V8.5a6.6 6.6 0 0 0 3.8 1.2V7.2a4 4 0 0 1-3.8-4.2Z"
              transform="translate(0.7 0.5)"
            />
            <path
              fill="#FFFFFF"
              d="M15.7 3h-2.5v11.2a2.4 2.4 0 1 1-1.7-2.3V9.3a5 5 0 1 0 4.2 4.9V8.5a6.6 6.6 0 0 0 3.8 1.2V7.2a4 4 0 0 1-3.8-4.2Z"
            />
          </svg>
        </span>
      );

    case 'discord':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-[#5865F2] shadow-[0_2px_7px_rgba(88,101,242,0.3)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[64%] h-[64%]" fill="#FFFFFF">
            <path d="M19.27 5.33A16.9 16.9 0 0 0 15.1 4c-.18.32-.39.75-.53 1.09a15.7 15.7 0 0 0-4.74 0C9.69 4.75 9.48 4.32 9.3 4a16.9 16.9 0 0 0-4.17 1.33C2.48 9.28 1.76 13.13 2.12 16.93a17.1 17.1 0 0 0 5.1 2.58c.41-.56.78-1.15 1.09-1.78a11 11 0 0 1-1.72-.83c.14-.11.29-.22.42-.33a12.1 12.1 0 0 0 10.38 0c.14.11.28.22.42.33-.55.33-1.13.61-1.73.83.31.63.68 1.22 1.09 1.78a17 17 0 0 0 5.11-2.58c.42-4.4-.72-8.22-3.01-11.6ZM8.68 14.59c-1 0-1.82-.92-1.82-2.05s.8-2.05 1.82-2.05c1.02 0 1.84.93 1.82 2.05 0 1.13-.8 2.05-1.82 2.05Zm6.64 0c-1 0-1.82-.92-1.82-2.05s.8-2.05 1.82-2.05c1.02 0 1.84.93 1.82 2.05 0 1.13-.8 2.05-1.82 2.05Z" />
          </svg>
        </span>
      );

    case 'substack':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-[#FF6719] shadow-[0_2px_6px_rgba(255,103,25,0.3)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[56%] h-[56%]" fill="#FFFFFF">
            <path d="M4 4h16v2.4H4V4Zm0 4.4h16v2.4H4V8.4Zm0 4.4h16V21l-8-4.5L4 21v-8.2Z" />
          </svg>
        </span>
      );

    case 'website':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#0284C7] shadow-[0_2px_6px_rgba(14,165,233,0.3)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8M3.6 15h16.8" />
            <path d="M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" />
          </svg>
        </span>
      );

    case 'portfolio':
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-gradient-to-br from-[#5B35F8] to-[#7C3AED] shadow-[0_2px_6px_rgba(91,53,248,0.3)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[60%] h-[60%]" fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="7" width="18" height="13" rx="2.5" />
            <path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7" />
            <path d="M3 12.5h18" />
          </svg>
        </span>
      );

    default:
      return (
        <span
          className={`${sizeClass} inline-flex items-center justify-center bg-gradient-to-br from-[#0284C7] to-[#06B6D4] shadow-[0_2px_6px_rgba(6,182,212,0.28)] shrink-0 overflow-hidden ${className}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[60%] h-[60%]" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l2.92-2.92a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-2.92 2.92a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </span>
      );
  }
};

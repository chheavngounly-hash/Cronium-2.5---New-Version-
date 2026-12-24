import React from 'react';

interface HashtagTextProps {
  text: string;
  onHashtagClick?: (tag: string) => void;
  className?: string;
}

const HASHTAG_REGEX = /(#[A-Za-z0-9_&-]+)/g;

export const HashtagText: React.FC<HashtagTextProps> = ({
  text,
  onHashtagClick,
  className = '',
}) => {
  if (!text) return null;
  const parts = text.split(HASHTAG_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (/^#[A-Za-z0-9_&-]+$/.test(part) && part.length > 1) {
          const cleanTag = part.slice(1);
          return (
            <button
              key={`${idx}-${part}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onHashtagClick?.(cleanTag);
              }}
              className="inline text-[length:inherit] leading-[inherit] p-0 m-0 bg-transparent border-0 font-semibold text-[#633BF5] dark:text-[#9D78FF] hover:text-[#552EE8] dark:hover:text-[#C4ADFF] hover:underline cursor-pointer"
            >
              {part}
            </button>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};

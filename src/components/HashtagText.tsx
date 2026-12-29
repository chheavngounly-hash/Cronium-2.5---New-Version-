import React from 'react';

interface HashtagTextProps {
  text: string;
  onHashtagClick?: (tag: string) => void;
  className?: string;
}

const HASHTAG_REGEX = /(#[A-Za-z0-9_&-]+)/g;

const renderInlineHashtags = (
  segment: string,
  keyPrefix: string,
  onHashtagClick?: (tag: string) => void
) => {
  const parts = segment.split(HASHTAG_REGEX);
  return parts.map((part, idx) => {
    if (/^#[A-Za-z0-9_&-]+$/.test(part) && part.length > 1) {
      const cleanTag = part.slice(1);
      return (
        <button
          key={`${keyPrefix}-${idx}-${part}`}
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
    return <React.Fragment key={`${keyPrefix}-${idx}`}>{part}</React.Fragment>;
  });
};

export const HashtagText: React.FC<HashtagTextProps> = ({
  text,
  onHashtagClick,
  className = '',
}) => {
  if (!text) return null;
  const lines = text.split('\n');

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => {
        const bulletMatch = line.match(/^([ \t]*)•[ \t]+(.*)$/);
        return (
          <React.Fragment key={lineIdx}>
            {lineIdx > 0 && '\n'}
            {bulletMatch ? (
              <>
                {bulletMatch[1]}
                <span className="inline-block mr-2 select-none">•</span>
                {renderInlineHashtags(bulletMatch[2], `l${lineIdx}`, onHashtagClick)}
              </>
            ) : (
              renderInlineHashtags(line, `l${lineIdx}`, onHashtagClick)
            )}
          </React.Fragment>
        );
      })}
    </span>
  );
};

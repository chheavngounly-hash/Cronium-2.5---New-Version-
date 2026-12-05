import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Copy, Check, Repeat2, Globe, ChevronDown, Users, Lock } from 'lucide-react';
import { Post } from '../types/social';
import { CURRENT_USER } from '../data/mockData';

interface SharePostModalProps {
  post: Post | null;
  onClose: () => void;
  onRepost: (post: Post, thoughts: string) => void;
  onCopyLink?: (post: Post) => void;
}

type ShareAudience = 'anyone' | 'connections' | 'community';

const AUDIENCE_OPTIONS: Array<{
  id: ShareAudience;
  label: string;
  description: string;
}> = [
  { id: 'anyone', label: 'Anyone on Cronium', description: 'Visible to everyone across the network' },
  { id: 'connections', label: 'Connections Only', description: 'Only people connected with you' },
  { id: 'community', label: 'Community Members', description: 'Members of this post’s community' },
];

function getFirstName(fullName: string): string {
  const cleaned = fullName
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .trim();
  return cleaned.split(/\s+/)[0] || fullName;
}

function getShortHeadline(headline: string): string {
  const part = headline.split(/[•|@]/)[0]?.trim() || headline.trim();
  return part.length > 26 ? `${part.slice(0, 24).trim()}…` : part;
}

function getShortTimestamp(ts: string): string {
  return ts
    .replace(/\s+ago$/i, '')
    .replace(/\s*hours?/i, 'h')
    .replace(/\s*mins?(utes?)?/i, 'm')
    .replace(/\s*days?/i, 'd')
    .trim();
}

function buildQuickSuggestions(post: Post): [string, string] {
  const firstName = getFirstName(post.authorName);
  const firstChip = `Great milestone, ${firstName}!`;

  const rawTag = (post.tags?.[0] || post.communityName || '').replace(/^#/, '');
  const spacedTag = rawTag
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase();

  let secondChip = 'Key insight worth sharing:';
  if (post.content.toLowerCase().includes('latency') && post.content.toLowerCase().includes('cluster')) {
    secondChip = 'Key insight on cluster latency:';
  } else if (spacedTag) {
    const conciseTopic = spacedTag.split(/\s+/).slice(0, 2).join(' ');
    secondChip = `Key insight on ${conciseTopic}:`;
  }

  return [firstChip, secondChip];
}

export const SharePostModal: React.FC<SharePostModalProps> = ({
  post,
  onClose,
  onRepost,
  onCopyLink,
}) => {
  const [thoughts, setThoughts] = useState('');
  const [copied, setCopied] = useState(false);
  const [audience, setAudience] = useState<ShareAudience>('anyone');
  const [showAudienceMenu, setShowAudienceMenu] = useState(false);

  useEffect(() => {
    if (post) {
      setThoughts('');
      setCopied(false);
      setAudience('anyone');
      setShowAudienceMenu(false);
    }
  }, [post]);

  const quickSuggestions = useMemo(() => (post ? buildQuickSuggestions(post) : ['', '']), [post]);

  if (!post) return null;

  const activeAudience =
    AUDIENCE_OPTIONS.find((opt) => opt.id === audience) || AUDIENCE_OPTIONS[0];
  const primaryTag = post.tags?.[0]
    ? post.tags[0].startsWith('#')
      ? post.tags[0]
      : `#${post.tags[0]}`
    : post.communityName
    ? `#${post.communityName.replace(/\s+/g, '')}`
    : null;

  const handleCopy = () => {
    try {
      const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
      navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    onCopyLink?.(post);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplySuggestion = (snippet: string) => {
    setThoughts((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return snippet.slice(0, 280);
      if (trimmed.includes(snippet)) return prev;
      return `${trimmed} ${snippet}`.slice(0, 280);
    });
  };

  const handleRepostClick = () => {
    onRepost(post, thoughts.trim());
    setThoughts('');
    onClose();
  };

  const renderAudienceIcon = (id: ShareAudience) => {
    if (id === 'connections') return <Users className="w-3.5 h-3.5 text-[#633BF5] dark:text-indigo-400 shrink-0" />;
    if (id === 'community') return <Lock className="w-3.5 h-3.5 text-[#633BF5] dark:text-indigo-400 shrink-0" />;
    return <Globe className="w-3.5 h-3.5 text-[#633BF5] dark:text-indigo-400 shrink-0" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share to Network"
      onClick={onClose}
      className="fixed inset-0 z-[75] bg-slate-950/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (showAudienceMenu) setShowAudienceMenu(false);
        }}
        className="w-full max-w-[464px] bg-white dark:bg-slate-900 rounded-t-[32px] sm:rounded-[32px] border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden text-left animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
      >
        {/* Top Grab Handle */}
        <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mt-3 shrink-0" />

        {/* Header Row */}
        <div className="px-5 pt-3.5 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Back from share dialog"
          >
            <ArrowLeft className="w-4.5 h-4.5 stroke-[2]" />
          </button>
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <img
              src={CURRENT_USER.avatar}
              alt={CURRENT_USER.name}
              className="w-11 h-11 rounded-full object-cover ring-1 ring-slate-200/80 dark:ring-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-slate-950 dark:text-white font-display tracking-[-0.02em] leading-tight truncate">
                Share to Network
              </h3>
              <div className="relative mt-1 inline-block">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAudienceMenu((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200/85 dark:border-slate-700 text-[12px] font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {renderAudienceIcon(audience)}
                  <span>{activeAudience.label}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showAudienceMenu && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-0 top-full mt-1.5 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-xl py-1.5 z-30 animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    {AUDIENCE_OPTIONS.map((opt) => {
                      const isSelected = opt.id === audience;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setAudience(opt.id);
                            setShowAudienceMenu(false);
                          }}
                          className={`w-full px-3.5 py-2 text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#F5F2FF] dark:bg-indigo-950/60'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <div className="mt-0.5">{renderAudienceIcon(opt.id)}</div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-bold leading-tight ${
                                isSelected
                                  ? 'text-[#633BF5] dark:text-indigo-300'
                                  : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {opt.label}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {opt.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="px-5 pt-4 pb-5 space-y-4">
          {/* Commentary Textarea */}
          <textarea
            value={thoughts}
            onChange={(e) => setThoughts(e.target.value.slice(0, 280))}
            placeholder="Add commentary to this post... (optional)"
            rows={3}
            maxLength={280}
            className="w-full min-h-[82px] text-[14.5px] leading-relaxed bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-none"
          />

          {/* Quick Suggestion Chips & Character Count */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
              {quickSuggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleApplySuggestion(chip)}
                  className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-[11.5px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors cursor-pointer active:scale-95 shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>
            <span className="text-[11.5px] font-medium text-slate-400 dark:text-slate-500 tabular-nums shrink-0 pl-1">
              {thoughts.length} / 280
            </span>
          </div>

          {/* Embedded Post Preview Card */}
          <div className="p-3.5 rounded-[20px] bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/85 dark:border-slate-700/80 space-y-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                decoding="async"
                className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200/80 dark:ring-slate-700 shrink-0"
              />
              <div className="flex items-center gap-1.5 min-w-0 flex-1 text-[12.5px]">
                <span className="font-bold text-slate-950 dark:text-white shrink-0">
                  {post.authorName}
                </span>
                <span className="w-4 h-4 rounded-full bg-[#633BF5] text-white inline-flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  · {getShortHeadline(post.authorHeadline)} · {getShortTimestamp(post.timestamp)}
                </span>
              </div>
            </div>

            <p className="text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed line-clamp-2">
              {post.content}
            </p>

            {primaryTag && (
              <div className="pt-0.5">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#F5F2FF] dark:bg-indigo-950/70 text-[#633BF5] dark:text-indigo-300 text-[11.5px] font-semibold leading-none">
                  {primaryTag}
                </span>
              </div>
            )}
          </div>

          {/* Bottom Action Row: Copy Link + Repost Now (Find my communities colour bar) */}
          <div className="pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-3 rounded-full bg-white dark:bg-slate-900 border border-slate-200/95 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2 transition-colors active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500 stroke-[2.5]" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRepostClick}
              className="relative overflow-hidden group flex-1 py-3 px-6 rounded-full bg-[#633BF5] text-white font-bold text-[14px] flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(99,59,245,0.28)] hover:shadow-[0_10px_26px_rgba(91,60,245,0.36)] hover:scale-[1.01] active:scale-[0.98] transition-all duration-300 cursor-pointer"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-[#4F32E6] to-[#5C2DE8] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <Repeat2 className="relative z-10 w-4 h-4 stroke-[2.2]" />
              <span className="relative z-10">Repost Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

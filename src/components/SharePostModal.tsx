import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Copy, Check, Globe, ChevronDown, Users, Lock, Share2 } from 'lucide-react';
import { Post } from '../types/social';
import {
  CURRENT_USER,
  portraitAnnaSan,
  portraitMarcusVance,
  portraitElenaRostova,
  portraitHiroshiTanaka,
  portraitPriyaPatel,
  portraitLiamChen,
  portraitMayaLin,
  portraitAlexanderPatrick,
} from '../data/mockData';
import { RealisticBrandIcon, BrandIconKind } from './RealisticBrandIcons';

interface SharePostModalProps {
  post: Post | null;
  onClose: () => void;
  onRepost?: (post: Post, thoughts: string) => void;
  onCopyLink?: (post: Post) => void;
  onHashtagClick?: (tag: string) => void;
}

type ShareAudience = 'anyone' | 'connections' | 'community';

interface SharePerson {
  id: string;
  name: string;
  shortName: string;
  avatar: string;
  role: string;
}

const SHARE_PEOPLE: SharePerson[] = [
  { id: 'share_anna', name: 'Anna San', shortName: 'Anna', avatar: portraitAnnaSan, role: 'AI Design Lead' },
  { id: 'share_marcus', name: 'Marcus Vance', shortName: 'Marcus', avatar: portraitMarcusVance, role: 'Systems Engineer' },
  { id: 'share_elena', name: 'Elena Rostova', shortName: 'Elena', avatar: portraitElenaRostova, role: 'ML Researcher' },
  { id: 'share_hiroshi', name: 'Hiroshi Tanaka', shortName: 'Hiroshi', avatar: portraitHiroshiTanaka, role: 'Robotics Architect' },
  { id: 'share_priya', name: 'Priya Patel', shortName: 'Priya', avatar: portraitPriyaPatel, role: 'Product Strategist' },
  { id: 'share_liam', name: 'Liam Chen', shortName: 'Liam', avatar: portraitLiamChen, role: 'Distributed Systems' },
  { id: 'share_maya', name: 'Maya Lin', shortName: 'Maya', avatar: portraitMayaLin, role: 'Design Technologist' },
  { id: 'share_alex', name: 'Alexander Patrick', shortName: 'Alex', avatar: portraitAlexanderPatrick, role: 'Founder & Advisor' },
];

type ShareAppOption =
  | { id: 'copy'; label: string; kind: 'copy' }
  | { id: 'share_via'; label: string; kind: 'share_via' }
  | { id: 'messages'; label: string; kind: 'messages' }
  | { id: 'whatsapp'; label: string; kind: 'whatsapp' }
  | { id: string; label: string; kind: BrandIconKind };

const SHARE_APPS: ShareAppOption[] = [
  { id: 'copy', label: 'Copy Link', kind: 'copy' },
  { id: 'share_via', label: 'Share via', kind: 'share_via' },
  { id: 'messages', label: 'Messages', kind: 'messages' },
  { id: 'whatsapp', label: 'WhatsApp', kind: 'whatsapp' },
  { id: 'x', label: 'X', kind: 'x' },
  { id: 'linkedin', label: 'LinkedIn', kind: 'linkedin' },
  { id: 'instagram', label: 'Instagram', kind: 'instagram' },
  { id: 'discord', label: 'Discord', kind: 'discord' },
  { id: 'email', label: 'Email', kind: 'email' },
];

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
  onCopyLink,
  onHashtagClick,
}) => {
  const [thoughts, setThoughts] = useState('');
  const [copied, setCopied] = useState(false);
  const [audience, setAudience] = useState<ShareAudience>('anyone');
  const [showAudienceMenu, setShowAudienceMenu] = useState(false);
  const [sentPeopleIds, setSentPeopleIds] = useState<string[]>([]);
  const [sentAppIds, setSentAppIds] = useState<string[]>([]);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (post) {
      setThoughts('');
      setCopied(false);
      setAudience('anyone');
      setShowAudienceMenu(false);
      setSentPeopleIds([]);
      setSentAppIds([]);
      setShareFeedback(null);
    }
  }, [post]);

  const quickSuggestions = useMemo(() => (post ? buildQuickSuggestions(post) : ['', '']), [post]);

  const shareablePeople = useMemo(() => {
    if (!post) return SHARE_PEOPLE;
    const authorLower = post.authorName.trim().toLowerCase();
    return SHARE_PEOPLE.filter((p) => p.name.trim().toLowerCase() !== authorLower);
  }, [post]);

  if (!post) return null;

  const activeAudience =
    AUDIENCE_OPTIONS.find((opt) => opt.id === audience) || AUDIENCE_OPTIONS[0];
  const postHashtags =
    post.tags && post.tags.length > 0
      ? post.tags.map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
      : post.communityName
      ? [`#${post.communityName.replace(/\s+/g, '')}`]
      : [];

  const showTempFeedback = (msg: string) => {
    setShareFeedback(msg);
    setTimeout(() => {
      setShareFeedback((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const copyPostText = (withCommentary = false) => {
    const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
    const payload =
      withCommentary && thoughts.trim()
        ? `${thoughts.trim()}\n\n${shareUrl}`
        : shareUrl;
    try {
      navigator.clipboard?.writeText(payload);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopy = () => {
    if (copied) {
      setCopied(false);
      showTempFeedback('Removed copied link');
      return;
    }
    copyPostText(false);
    setCopied(true);
    onCopyLink?.(post);
    showTempFeedback('Link copied to clipboard');
  };

  const handleApplySuggestion = (snippet: string) => {
    setThoughts((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return snippet.slice(0, 280);
      if (trimmed.includes(snippet)) {
        return trimmed
          .replace(snippet, '')
          .replace(/\s{2,}/g, ' ')
          .trim();
      }
      return `${trimmed} ${snippet}`.slice(0, 280);
    });
  };

  const handleSendToPerson = (person: SharePerson) => {
    const alreadySent = sentPeopleIds.includes(person.id);
    if (alreadySent) {
      setSentPeopleIds((prev) => prev.filter((id) => id !== person.id));
      showTempFeedback(`Removed ${person.name}`);
      return;
    }
    setSentPeopleIds((prev) => [...prev, person.id]);
    showTempFeedback(`Sent to ${person.name}`);
  };

  const handleShareViaSystem = async () => {
    const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
    const shareText = thoughts.trim()
      ? `${thoughts.trim()}\n\n${post.authorName}: ${post.content}`
      : `${post.authorName}: ${post.content}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${post.authorName} on Cronium`,
          text: shareText.slice(0, 280),
          url: shareUrl,
        });
        setSentAppIds((prev) => (prev.includes('share_via') ? prev : [...prev, 'share_via']));
        showTempFeedback('Shared via device share sheet');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          return;
        }
      }
    }

    copyPostText(true);
    setSentAppIds((prev) => (prev.includes('share_via') ? prev : [...prev, 'share_via']));
    showTempFeedback('Share link copied — ready to share anywhere');
  };

  const handleShareViaApp = (app: ShareAppOption) => {
    if (app.kind === 'copy') {
      handleCopy();
      return;
    }
    if (app.kind === 'share_via') {
      void handleShareViaSystem();
      return;
    }
    const alreadySent = sentAppIds.includes(app.id);
    if (alreadySent) {
      setSentAppIds((prev) => prev.filter((id) => id !== app.id));
      showTempFeedback(`Removed ${app.label}`);
      return;
    }
    setSentAppIds((prev) => [...prev, app.id]);
    copyPostText(true);
    showTempFeedback(`Sent via ${app.label}`);
  };

  const handleClickHashtag = (rawTag: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const cleaned = rawTag.replace(/^#+/, '').trim();
    if (!cleaned) return;
    onClose();
    onHashtagClick?.(cleaned);
  };

  const renderPreviewContentWithHashtags = (content: string) => {
    const parts = content.split(/(#[A-Za-z0-9_]+)/g);
    return parts.map((part, idx) => {
      if (/^#[A-Za-z0-9_]+$/.test(part)) {
        return (
          <button
            key={`${part}-${idx}`}
            type="button"
            onClick={(e) => handleClickHashtag(part, e)}
            className="text-[13px] font-semibold text-[#633BF5] dark:text-[#9D78FF] hover:underline cursor-pointer inline"
          >
            {part}
          </button>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const renderAudienceIcon = (id: ShareAudience) => {
    if (id === 'connections') return <Users className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />;
    if (id === 'community') return <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />;
    return <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />;
  };

  const renderAppIcon = (app: ShareAppOption) => {
    if (app.kind === 'copy') {
      return (
        <span
          className={`w-11 h-11 rounded-[13px] inline-flex items-center justify-center border transition-colors shrink-0 ${
            copied
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400'
              : 'bg-[#EFF3F8] dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-[#334155] dark:text-slate-200'
          }`}
          aria-hidden="true"
        >
          {copied ? (
            <Check className="w-5 h-5 stroke-[2.3]" />
          ) : (
            <Copy className="w-5 h-5 stroke-[1.9]" />
          )}
        </span>
      );
    }

    if (app.kind === 'share_via') {
      const isSharedVia = sentAppIds.includes('share_via');
      return (
        <span
          className={`w-11 h-11 rounded-[13px] inline-flex items-center justify-center border transition-colors shrink-0 ${
            isSharedVia
              ? 'bg-[#E2E8F0] dark:bg-slate-700 border-slate-300/90 dark:border-slate-600 text-slate-900 dark:text-white'
              : 'bg-[#EFF3F8] dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-[#334155] dark:text-slate-200'
          }`}
          aria-hidden="true"
        >
          <Share2 className="w-5 h-5 stroke-[1.9]" />
        </span>
      );
    }

    if (app.kind === 'messages') {
      return (
        <span
          className="w-11 h-11 rounded-[13px] inline-flex items-center justify-center bg-gradient-to-b from-[#4ADE80] to-[#16A34A] shadow-[0_2px_6px_rgba(22,163,74,0.28)] shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="#FFFFFF">
            <path d="M12 3C6.48 3 2 6.84 2 11.58c0 2.55 1.3 4.84 3.36 6.41-.14 1.15-.64 2.25-1.41 3.06-.16.17-.03.45.2.43 1.88-.15 3.63-.77 4.94-1.63.92.22 1.9.33 2.91.33 5.52 0 10-3.84 10-8.6C22 6.84 17.52 3 12 3Z" />
          </svg>
        </span>
      );
    }

    if (app.kind === 'whatsapp') {
      return (
        <span
          className="w-11 h-11 rounded-[13px] inline-flex items-center justify-center bg-[#25D366] shadow-[0_2px_6px_rgba(37,211,102,0.3)] shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="#FFFFFF">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.07c-.24.68-1.41 1.31-1.95 1.39-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2.02.89 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.26 1.64 2.04 1.13 1 2.08 1.31 2.37 1.46.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
          </svg>
        </span>
      );
    }

    return <RealisticBrandIcon kind={app.kind} size="md" className="!w-11 !h-11 !rounded-[13px]" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share to Network"
      onClick={onClose}
      className="fixed inset-0 z-[75] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-3 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (showAudienceMenu) setShowAudienceMenu(false);
        }}
        className="w-full max-w-[430px] max-h-[min(90dvh,760px)] bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col text-left animate-in zoom-in-95 duration-200"
      >
        {/* Top Grab Handle */}
        <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mt-3 shrink-0" />

        {/* Header Row */}
        <div className="px-5 pt-3.5 pb-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-3 shrink-0">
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
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover ring-1 ring-slate-200/85 dark:ring-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-[14.5px] font-bold text-slate-950 dark:text-white font-display tracking-[-0.02em] leading-tight truncate">
                Share to Network
              </h3>
              <div className="relative mt-1 inline-block">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAudienceMenu((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-[12px] font-medium text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  {renderAudienceIcon(audience)}
                  <span>{activeAudience.label}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showAudienceMenu && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-0 top-full mt-1.5 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl py-1.5 z-30 animate-in fade-in slide-in-from-top-1 duration-150"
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
                              ? 'bg-slate-100 dark:bg-slate-800'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <div className="mt-0.5">{renderAudienceIcon(opt.id)}</div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-bold leading-tight ${
                                isSelected
                                  ? 'text-slate-900 dark:text-white'
                                  : 'text-slate-700 dark:text-slate-200'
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

        {/* Scrollable Body Content */}
        <div className="px-5 pt-4 pb-5 space-y-4 overflow-y-auto overscroll-contain flex-1 min-h-0">
          {/* Commentary Textarea */}
          <textarea
            value={thoughts}
            onChange={(e) => setThoughts(e.target.value.slice(0, 280))}
            placeholder="Add a note before sharing... (optional)"
            data-share-commentary="true"
            rows={2}
            maxLength={280}
            className="w-full min-h-[60px] text-[13px] placeholder:text-[13px] font-normal leading-relaxed bg-transparent text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-none"
          />

          {/* Quick Suggestion Chips & Character Count */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
              {quickSuggestions.map((chip) => {
                const isApplied = thoughts.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleApplySuggestion(chip)}
                    className={`px-3 py-1.5 rounded-full border text-[11.5px] font-medium whitespace-nowrap transition-colors cursor-pointer active:scale-95 shrink-0 ${
                      isApplied
                        ? 'bg-[#EFF3F8] dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-semibold'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
            <span className="text-[11.5px] font-medium text-slate-400 dark:text-slate-500 tabular-nums shrink-0 pl-1">
              {thoughts.length} / 280
            </span>
          </div>

          {/* Embedded Post Preview Card */}
          <div className="p-3.5 rounded-[20px] bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200/85 dark:ring-slate-700 shrink-0"
              />
              <div className="flex items-center gap-1.5 min-w-0 flex-1 text-[12.5px]">
                <span className="font-bold text-slate-950 dark:text-white shrink-0">
                  {post.authorName}
                </span>
                <span className="text-slate-500 dark:text-slate-400 truncate">
                  · {getShortHeadline(post.authorHeadline)} · {getShortTimestamp(post.timestamp)}
                </span>
              </div>
            </div>

            <p className="text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed line-clamp-2">
              {renderPreviewContentWithHashtags(post.content)}
            </p>

            {postHashtags.length > 0 && (
              <div className="pt-0.5 flex items-center gap-1.5 flex-wrap">
                {postHashtags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={(e) => handleClickHashtag(tag, e)}
                    className="text-[12.5px] font-semibold text-[#633BF5] dark:text-[#9D78FF] hover:underline leading-snug cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Inline Share Confirmation */}
          {shareFeedback && (
            <div className="px-3.5 py-2 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[12px] font-semibold text-[#334155] dark:text-slate-200 flex items-center gap-2 animate-in fade-in duration-150">
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[2.5] shrink-0" />
              <span className="truncate">{shareFeedback}</span>
            </div>
          )}

          {/* Share to People List */}
          <div className="pt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-bold text-slate-900 dark:text-white tracking-tight">
                Send to people
              </span>
              {sentPeopleIds.length > 0 && (
                <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                  Sent to {sentPeopleIds.length}
                </span>
              )}
            </div>

            <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-0.5">
              {shareablePeople.map((person) => {
                const isSent = sentPeopleIds.includes(person.id);
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => handleSendToPerson(person)}
                    className="flex flex-col items-center gap-1.5 w-[62px] shrink-0 group cursor-pointer active:scale-95 transition-transform"
                    title={isSent ? `Sent to ${person.name}` : `Send to ${person.name}`}
                  >
                    <div className="relative">
                      <img
                        src={person.avatar}
                        alt={person.name}
                        referrerPolicy="no-referrer"
                        className={`w-12 h-12 rounded-full object-cover transition-all ${
                          isSent
                            ? 'ring-2 ring-emerald-500 dark:ring-emerald-400 opacity-90'
                            : 'ring-1 ring-slate-200 dark:ring-slate-700 group-hover:ring-2 group-hover:ring-slate-400 dark:group-hover:ring-slate-500'
                        }`}
                      />
                      {isSent && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-emerald-500 text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11.5px] leading-tight text-center truncate w-full ${
                        isSent
                          ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                          : 'font-medium text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isSent ? 'Sent' : person.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Share to Other Apps */}
          <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-bold text-slate-900 dark:text-white tracking-tight">
                Share to other apps
              </span>
              {sentAppIds.length > 0 && (
                <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                  Sent to {sentAppIds.length}
                </span>
              )}
            </div>

            <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-0.5">
              {SHARE_APPS.map((app) => {
                const isAppSent = app.kind === 'copy' ? copied : sentAppIds.includes(app.id);
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleShareViaApp(app)}
                    className="flex flex-col items-center gap-1.5 w-[62px] shrink-0 group cursor-pointer active:scale-95 transition-transform"
                    title={
                      app.kind === 'copy'
                        ? copied
                          ? 'Remove copied link'
                          : 'Copy Link'
                        : app.kind === 'share_via'
                        ? 'Share via device apps'
                        : isAppSent
                        ? `Remove share via ${app.label}`
                        : `Share via ${app.label}`
                    }
                  >
                    <div className="relative">
                      <div
                        className={`rounded-[13px] transition-all ${
                          isAppSent && app.kind !== 'copy' && app.kind !== 'share_via'
                            ? 'ring-2 ring-emerald-500 dark:ring-emerald-400 opacity-90'
                            : ''
                        }`}
                      >
                        {renderAppIcon(app)}
                      </div>
                      {isAppSent && app.kind !== 'copy' && app.kind !== 'share_via' && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-emerald-500 text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11.5px] leading-tight text-center truncate w-full transition-colors duration-200 ${
                        app.kind === 'copy' && copied
                          ? 'font-medium text-slate-400 dark:text-slate-500'
                          : isAppSent && app.kind !== 'share_via'
                          ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                          : 'font-medium text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {app.kind === 'copy'
                        ? copied
                          ? 'Copied!'
                          : app.label
                        : app.kind === 'share_via'
                        ? app.label
                        : isAppSent
                        ? 'Sent'
                        : app.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

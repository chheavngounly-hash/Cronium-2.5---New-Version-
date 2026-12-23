import React, { useState, useEffect } from 'react';
import {
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Play,
  MessageSquare,
  Share2,
  UserPlus,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';
import { Post, PostReactionType } from '../types/social';
import { CURRENT_USER } from '../data/mockData';
import { followService } from '../utils/followService';
import { HashtagText } from './HashtagText';
import { PostReactionControl } from './PostReactionControl';
import { resolvePostReaction } from '../utils/postReactions';
import { FeedVideoPlayer } from './FeedVideoPlayer';

interface FeedPostCardProps {
  post: Post;
  currentUserId?: string;
  isFollowingOverride?: boolean;
  onToggleFollowOverride?: () => void;
  onOpenMedia?: (post: Post) => void;
  onOpenComments?: (post: Post) => void;
  onOpenProfile?: (authorId: string, authorName: string, authorAvatar: string, authorHeadline: string) => void;
  onOpenHashtag?: (tag: string) => void;
  onShare?: (post: Post) => void;
  onDelete?: (post: Post) => void;
  className?: string;
}

export const FeedPostCard: React.FC<FeedPostCardProps> = React.memo(({
  post,
  currentUserId = CURRENT_USER.id,
  isFollowingOverride,
  onToggleFollowOverride,
  onOpenMedia,
  onOpenComments,
  onOpenProfile,
  onOpenHashtag,
  onShare,
  onDelete,
  className = '',
}) => {
  const [isContentExpanded, setIsContentExpanded] = useState(false);
  const [currentReaction, setCurrentReaction] = useState<PostReactionType | null>(
    post.userReaction || null
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFollowing, setIsFollowing] = useState<boolean>(() =>
    followService.isFollowing(post.authorId)
  );

  useEffect(() => {
    const unsub = followService.subscribe((ids) => {
      setIsFollowing(ids.has(post.authorId));
    });
    return unsub;
  }, [post.authorId]);

  const effectiveIsFollowing =
    typeof isFollowingOverride === 'boolean' ? isFollowingOverride : isFollowing;

  const isMyPost =
    post.authorId === currentUserId ||
    post.authorId === 'user_jennies' ||
    post.authorName === CURRENT_USER.name;

  // Comments count
  const displayCommentsCount = post.totalCommentsCount || 100 + (post.comments?.length || 0);

  // Reactions count
  const rawReactions = Object.values(post.reactions || {}).reduce((a, b) => a + (b || 0), 0);
  const baseReactions = rawReactions >= displayCommentsCount
    ? Math.max(1, displayCommentsCount - 15)
    : rawReactions;
  const reactionDelta = (currentReaction ? 1 : 0) - (post.userReaction ? 1 : 0);
  const totalReactions = Math.max(0, baseReactions + reactionDelta);

  const userReactionObj = resolvePostReaction(currentReaction);

  // Compute truncated preview and only allow expand/collapse if additional text is actually hidden
  const fullContent = post.content.trimEnd();
  const paragraphs = fullContent.split('\n\n').filter((l) => l.trim());
  const firstParagraph = (paragraphs[0] || fullContent).trimEnd();
  const rawPreview =
    paragraphs.length > 1
      ? firstParagraph.length <= 260
        ? firstParagraph
        : firstParagraph.slice(0, 220).replace(/\s+\S*$/, '').trimEnd()
      : fullContent.length > 260
        ? fullContent.slice(0, 220).replace(/\s+\S*$/, '').trimEnd()
        : fullContent;
  const previewText = rawPreview.replace(/(?:\.\.\.|…)+$/, '').trimEnd();
  const hasMoreContent = fullContent.length > previewText.length + 12;

  const handleToggleReaction = (key: PostReactionType) => {
    setCurrentReaction((prev) => (prev === key ? null : key));
  };

  const handleToggleFollow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleFollowOverride) {
      onToggleFollowOverride();
      return;
    }
    const nextVal = followService.toggleFollow(post.authorId, post.authorName);
    setIsFollowing(nextVal);
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const fallbackCopy = () => {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = post.content;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, post.content.length);
        document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        // ignore
      }
    };

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(post.content).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    setIsMenuOpen(false);
  };

  return (
    <article
      className={`feed-card-opt bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-visible transition-shadow duration-150 hover:shadow-sm text-left ${className}`}
    >
      {/* Author & Community Header (Exact match to image_4ac67c5e.png) */}
      <div className="p-4 pb-2 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <img
            src={post.authorAvatar}
            alt={post.authorName}
            loading="lazy"
            decoding="async"
            onClick={() =>
              onOpenProfile?.(
                post.authorId,
                post.authorName,
                post.authorAvatar,
                post.authorHeadline
              )
            }
            className="w-11 h-11 rounded-full object-cover border border-slate-200/80 dark:border-slate-800 shrink-0 mt-0.5 cursor-pointer hover:ring-2 hover:ring-indigo-400 transition-all"
            title={`View ${post.authorName}'s Profile`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3
                onClick={() =>
                  onOpenProfile?.(
                    post.authorId,
                    post.authorName,
                    post.authorAvatar,
                    post.authorHeadline
                  )
                }
                className="text-[15px] font-bold text-slate-900 dark:text-white truncate cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {post.authorName}
              </h3>

              {/* Author tag: "· Author" or "+ Follow" */}
              {isMyPost ? (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
                    ·
                  </span>
                  <span>Author</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleToggleFollow}
                  className={
                    effectiveIsFollowing
                      ? 'px-2.5 min-[380px]:px-3 min-[410px]:px-3.5 py-[5px] min-[410px]:py-1.5 rounded-full text-[12px] min-[410px]:text-[13px] font-semibold inline-flex items-center gap-1 min-[410px]:gap-1.5 whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.03)] bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-800 text-[#334155] dark:text-slate-200 transition-colors cursor-pointer active:scale-95'
                      : 'flex items-center gap-1 text-[14px] font-semibold px-2.5 py-0.5 rounded-full text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors cursor-pointer'
                  }
                >
                  {effectiveIsFollowing ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 stroke-[2.4] shrink-0" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>+ Follow</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 line-clamp-1 leading-normal">
              {post.authorHeadline}
            </p>

            <div className="flex items-center gap-1.5 mt-1 text-[11.5px] text-slate-400 min-w-0 flex-nowrap">
              <span className="whitespace-nowrap shrink-0 leading-none">{post.timestamp}</span>
              {post.communityName && (
                <>
                  <span className="shrink-0 leading-none" aria-hidden="true">•</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenHashtag?.(post.communityName!);
                    }}
                    className={`min-w-0 max-w-full px-2 py-0.5 rounded-md font-medium border text-[11.5px] leading-tight truncate hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer ${
                      post.communityColor ||
                      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200/80 dark:border-slate-800'
                    }`}
                    title={`Explore #${post.communityName}`}
                  >
                    #{post.communityName}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Post Options Menu Dropdown Container */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Post options"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(false);
                }}
              />
              <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200/80 dark:border-slate-800 py-1 z-30 animate-in fade-in slide-in-from-top-1 duration-150">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onShare?.(post);
                  }}
                  className="w-full px-3 py-2 text-left text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Share2 className="w-4 h-4 text-slate-500" />
                  <span>Share / Repost</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full px-3 py-2 text-left text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-500" />
                      <span>Copy Post Text</span>
                    </>
                  )}
                </button>

                {isMyPost && onDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMenuOpen(false);
                      onDelete(post);
                    }}
                    className="w-full px-3 py-2 text-left text-[13px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 flex items-center gap-2 cursor-pointer transition-colors border-t border-slate-200/80 dark:border-slate-800"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Post</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Post Content Text with inline "...See more" and "...See less" */}
      <div className="px-4 py-2 text-[14px] text-slate-800 dark:text-slate-200 leading-[1.5]">
        {hasMoreContent && !isContentExpanded ? (
          <div className="whitespace-pre-line">
            <HashtagText
              text={previewText}
              onHashtagClick={onOpenHashtag}
            />
            <button
              type="button"
              onClick={() => setIsContentExpanded(true)}
              className="inline p-0 m-0 bg-transparent border-0 text-[14px] font-normal leading-[1.5] text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:underline cursor-pointer select-none transition-colors"
            >
              ...See more
            </button>
          </div>
        ) : (
          <div className="whitespace-pre-line">
            <HashtagText text={fullContent} onHashtagClick={onOpenHashtag} />
            {hasMoreContent && (
              <>
                {' '}
                <button
                  type="button"
                  onClick={() => setIsContentExpanded(false)}
                  className="inline p-0 m-0 bg-transparent border-0 text-[14px] font-normal leading-[1.5] text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:underline cursor-pointer select-none transition-colors"
                >
                  See less
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Hashtags Bar */}
      {post.tags && post.tags.length > 0 && (
        <div className="px-4 pb-2.5 flex items-center gap-1.5 flex-wrap">
          {post.tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenHashtag?.(t);
              }}
              className="text-[12.5px] font-semibold text-[#633BF5] dark:text-[#9D78FF] hover:text-[#552EE8] dark:hover:text-[#C4ADFF] hover:underline cursor-pointer transition-colors"
            >
              #{t}
            </button>
          ))}
        </div>
      )}

      {/* Media Attachment (Video or Image) */}
      {(post.mediaUrl || (post as any).media?.url) && (
        <div className="relative bg-slate-950 overflow-hidden border-y border-slate-200/80 dark:border-slate-800">
          {post.mediaType === 'video' ? (
            <FeedVideoPlayer
              postId={post.id}
              mediaUrl={post.mediaUrl || (post as any).media?.url || ''}
              mediaThumbnail={post.mediaThumbnail}
              videoDuration={post.videoDuration}
              onOpenFullscreen={() => onOpenMedia?.(post)}
            />
          ) : (
            <div
              onClick={() => onOpenMedia?.(post)}
              className="relative group cursor-pointer overflow-hidden min-h-[220px] max-h-[460px] bg-slate-900 flex items-center justify-center"
            >
              <img
                src={post.mediaUrl || (post as any).media?.url}
                alt="Post media"
                className="w-full h-auto min-h-[220px] max-h-[460px] object-cover group-hover:scale-[1.01] transition-transform duration-300 block"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80';
                }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-medium backdrop-blur-sm transition-opacity flex items-center gap-1.5 shadow-lg">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>View Full Image</span>
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reactions Count & Summary Bar (reactions left, comments centered above Comment, reposts right) */}
      <div className="px-4 py-2 grid grid-cols-3 items-center gap-2 text-[12.5px] text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-start gap-1.5 min-w-0">
          <div className="flex -space-x-1 shrink-0">
            <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-[9px] flex items-center justify-center shadow-xs">
              👍
            </span>
            <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] flex items-center justify-center shadow-xs">
              💡
            </span>
            <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center shadow-xs">
              ❤️
            </span>
            {userReactionObj &&
              !['like', 'insightful', 'love'].includes(userReactionObj.key) && (
                <span
                  className={`w-4 h-4 rounded-full ${userReactionObj.badgeBg} text-white text-[9px] flex items-center justify-center shadow-xs`}
                >
                  {userReactionObj.emoji}
                </span>
              )}
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
            {totalReactions}
          </span>
        </div>

        <div className="flex items-center justify-center min-w-0">
          <button
            type="button"
            onClick={() => onOpenComments?.(post)}
            className="hover:underline hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer font-medium whitespace-nowrap"
          >
            {displayCommentsCount} comments
          </button>
        </div>

        <div className="flex items-center justify-end min-w-0">
          <span className="whitespace-nowrap">{post.sharesCount || 78} reposts</span>
        </div>
      </div>

      {/* Action Bar (React, Comment, Share) */}
      <div className="px-3 py-2 grid grid-cols-3 items-center gap-2 border-t border-slate-200/80 dark:border-slate-800">
        {/* Reaction Button with Floating Tray + More Emojis Picker */}
        <PostReactionControl
          currentReaction={currentReaction}
          onSelectReaction={handleToggleReaction}
        />

        {/* Comment Button */}
        <button
          type="button"
          onClick={() => onOpenComments?.(post)}
          className="w-full py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#334155] dark:text-slate-200 shrink-0" />
          <span>Comment</span>
        </button>

        {/* Share Button */}
        <button
          type="button"
          onClick={() => onShare?.(post)}
          className="w-full py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Share2 className="w-4 h-4 shrink-0" />
          <span>Share</span>
        </button>
      </div>
    </article>
  );
});

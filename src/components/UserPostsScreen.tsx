import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  X,
  CheckCircle2,
  Trash2,
  Check,
} from 'lucide-react';
import { Post } from '../types/social';
import { UserPlan } from '../types';
import { FeedPostCard } from './FeedPostCard';
import { MediaViewerModal } from './MediaViewerModal';
import { PostCommentsModal } from './PostCommentsModal';
import { SharePostModal } from './SharePostModal';
import { HashtagPageView } from './HashtagPageView';
import { UserProfileModal } from './UserProfileModal';
import { VerificationBadge } from './VerificationBadge';
import { CURRENT_USER } from '../data/mockData';
import { getMemberProfile, MemberProfileDetail } from '../data/mockMemberProfiles';
import { followService } from '../utils/followService';
import {
  addCommentOrReplyInPost,
  toggleCommentReactionInPost,
  toggleReplyReactionInPost,
  deleteCommentInPost,
  deleteReplyInPost,
} from '../utils/commentsManager';
import { gamificationService } from '../utils/gamificationService';
import { getProfileBadgeStyle } from '../utils/profileBadge';

interface UserPostsScreenProps {
  user: {
    id: string;
    name: string;
    avatar: string;
    headline?: string;
    username?: string;
    organization?: string;
  };
  posts: Post[];
  isOpen: boolean;
  onClose: () => void;
  targetPostId?: string | null;
  onStartDirectMessage?: (member: { id: string; name: string; avatar: string; role?: string }) => void;
  onDeletePost?: (postId: string) => void;
  onRepostPost?: (post: Post, thoughts: string) => void;
  isAuthorFollowing?: boolean;
  onToggleAuthorFollow?: () => void;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
}

export const UserPostsScreen: React.FC<UserPostsScreenProps> = ({
  user,
  posts,
  isOpen,
  onClose,
  targetPostId,
  onStartDirectMessage,
  onDeletePost,
  onRepostPost,
  isAuthorFollowing,
  onToggleAuthorFollow,
  userPlan = 'free',
  onUnlockPlan,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'media' | 'discussed'>('all');
  const [selectedMediaPost, setSelectedMediaPost] = useState<Post | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<MemberProfileDetail | null>(null);
  const [selectedCommentsPost, setSelectedCommentsPost] = useState<Post | null>(null);
  const [shareModalPost, setShareModalPost] = useState<Post | null>(null);
  const [postToDelete, setPostToDelete] = useState<Post | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 1000);
  };

  const filteredPosts = useMemo(() => {
    let list = [...posts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.communityName?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (activeFilter === 'media') {
      list = list.filter((p) => Boolean(p.mediaUrl));
    } else if (activeFilter === 'discussed') {
      list = list.filter((p) => (p.totalCommentsCount || p.comments?.length || 0) > 0);
    }

    return list;
  }, [posts, searchQuery, activeFilter]);

  if (!isOpen) return null;

  const handleConfirmDelete = () => {
    if (!postToDelete || !onDeletePost) return;
    onDeletePost(postToDelete.id);
    setPostToDelete(null);
    showToast('Post deleted successfully');
  };

  const handleExecuteRepost = (post: Post, thoughts: string) => {
    onRepostPost?.(post, thoughts);
    showToast('Reposted to your network!');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-slate-950 overflow-hidden animate-in fade-in duration-150"
    >
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/98 dark:bg-slate-900/98 border-b border-slate-200/80 dark:border-slate-800 px-4 py-3 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="p-2 -ml-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 text-xs font-bold transition-colors duration-150 cursor-pointer active:scale-95"
            title="Return to profile"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Profile</span>
          </button>

          <div className="flex items-center gap-2.5">
            <img
              src={user.avatar}
              alt={user.name}
              decoding="async"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/30 border border-slate-200/80 dark:border-slate-800"
            />
            <div className="text-left">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-1.5">
                <span>{user.name}</span>
                {(() => {
                  const badge = getProfileBadgeStyle(user.name);
                  return (
                    <VerificationBadge tier={badge.tier} size={18} title={badge.title} />
                  );
                })()}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                {user.username || `@${user.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold font-mono">
            {posts.length} {posts.length === 1 ? 'Post' : 'Posts'}
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 max-w-lg mx-auto w-full space-y-4">
        {/* Search & Filter Toolbar */}
        <div className="space-y-2">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-search-bar-font="13"
              placeholder={`Search keywords in ${user.name.split(' ')[0]}'s posts...`}
              className="w-full h-11 pl-10 pr-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[13px] placeholder:text-[13px] text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-hidden focus:border-[#6C3BF5] focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              All Posts ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('media')}
              className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                activeFilter === 'media'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              With Media ({posts.filter((p) => Boolean(p.mediaUrl)).length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('discussed')}
              className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                activeFilter === 'discussed'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              Discussions ({posts.filter((p) => (p.totalCommentsCount || p.comments?.length || 0) > 0).length})
            </button>
          </div>
        </div>

        {/* Posts Feed rendered with EXACT same style and structure as Feed */}
        {filteredPosts.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              No matching posts found
            </p>
            <p className="text-xs text-slate-400">
              Try adjusting your search terms or filter selection.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => {
              const displayPost: Post = {
                ...post,
                authorAvatar: user.avatar || post.authorAvatar,
                authorName: user.name || post.authorName,
                authorHeadline: user.headline || post.authorHeadline,
              };
              return (
                <FeedPostCard
                  key={post.id}
                  post={displayPost}
                  isFollowingOverride={isAuthorFollowing}
                  onToggleFollowOverride={onToggleAuthorFollow}
                  onOpenMedia={(p) => setSelectedMediaPost(p)}
                  onOpenComments={(p) => setSelectedCommentsPost(p)}
                  onOpenHashtag={(tag) => setActiveHashtag(tag)}
                  onShare={(p) => setShareModalPost(p)}
                  onDelete={onDeletePost ? (p) => setPostToDelete(p) : undefined}
                  className={targetPostId && post.id === targetPostId ? 'ring-2 ring-indigo-500' : ''}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Share Post to Network Modal */}
      <SharePostModal
        post={shareModalPost}
        onClose={() => setShareModalPost(null)}
        onRepost={handleExecuteRepost}
        onCopyLink={() => showToast('Post link copied to clipboard!')}
        onHashtagClick={(tag) => setActiveHashtag(tag)}
      />

      {/* LinkedIn-Style Hashtag Topic Page */}
      <HashtagPageView
        initialHashtag={activeHashtag}
        allPosts={posts}
        onClose={() => setActiveHashtag(null)}
        onRepostPost={handleExecuteRepost}
        onStartDirectChatWithUser={
          onStartDirectMessage
            ? (targetUser) => {
                setActiveHashtag(null);
                onClose();
                onStartDirectMessage({
                  id: targetUser.id,
                  name: targetUser.name,
                  avatar: targetUser.avatar,
                  role: targetUser.customStatus,
                });
              }
            : undefined
        }
        userPlan={userPlan}
        onUnlockPlan={onUnlockPlan}
      />

      {/* Delete Confirmation Modal */}
      {postToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPostToDelete(null)}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-[24px] w-full max-w-[390px] p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-5 text-left"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#475569] dark:text-slate-300 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 stroke-[1.8]" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[18px] font-bold text-[#0F172A] dark:text-white tracking-[-0.015em] leading-snug">
                  Delete post?
                </h3>
                <p className="text-[14px] text-[#64748B] dark:text-slate-400 leading-[1.5] mt-1.5">
                  This will permanently remove this post from your profile and feed. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="px-4 py-3.5 rounded-[14px] bg-white dark:bg-slate-800/50 border border-slate-200/90 dark:border-slate-700/80 text-[14px] text-[#0F172A] dark:text-slate-100 leading-snug truncate">
              &ldquo;{postToDelete.content}&rdquo;
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPostToDelete(null)}
                className="px-3.5 py-2.5 rounded-xl text-[14.5px] font-semibold text-[#5A6577] hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-[14px] bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300/90 dark:border-slate-600 text-[#0F172A] dark:text-white text-[14.5px] font-semibold transition-colors active:scale-95 cursor-pointer"
              >
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Media Viewer Modal */}
      {selectedMediaPost && (
        <MediaViewerModal
          post={selectedMediaPost}
          isOpen={!!selectedMediaPost}
          onClose={() => setSelectedMediaPost(null)}
        />
      )}

      {/* Dedicated Post Comments Modal Interface */}
      {selectedCommentsPost && (
        <PostCommentsModal
          post={selectedCommentsPost}
          isOpen={!!selectedCommentsPost}
          onClose={() => setSelectedCommentsPost(null)}
          onAddComment={(_postId, text, replyToCommentId, replyToAuthorName) => {
            if (selectedCommentsPost) {
              gamificationService.recordPeerReply(selectedCommentsPost.id, text);
            }
            setSelectedCommentsPost((curr) =>
              curr
                ? addCommentOrReplyInPost(
                    curr,
                    {
                      id: CURRENT_USER.id,
                      name: CURRENT_USER.name,
                      avatar: CURRENT_USER.avatar,
                      headline:
                        CURRENT_USER.customStatus || 'Head of AI Product & Systems Architecture',
                    },
                    text,
                    replyToCommentId,
                    replyToAuthorName
                  )
                : curr
            );
          }}
          onToggleCommentLike={() => {}}
          onToggleCommentReaction={(_postId, commentId, emoji) => {
            setSelectedCommentsPost((curr) =>
              curr ? toggleCommentReactionInPost(curr, commentId, emoji) : curr
            );
          }}
          onToggleReplyLike={() => {}}
          onToggleReplyReaction={(_postId, commentId, replyId, emoji) => {
            setSelectedCommentsPost((curr) =>
              curr ? toggleReplyReactionInPost(curr, commentId, replyId, emoji) : curr
            );
          }}
          onDeleteComment={(_postId, commentId) => {
            setSelectedCommentsPost((curr) =>
              curr ? deleteCommentInPost(curr, commentId) : curr
            );
            showToast('Comment deleted');
          }}
          onDeleteReply={(_postId, commentId, replyId) => {
            setSelectedCommentsPost((curr) =>
              curr ? deleteReplyInPost(curr, commentId, replyId) : curr
            );
            showToast('Reply deleted');
          }}
          onViewProfile={(authorId, authorName, authorAvatar, authorHeadline) => {
            setSelectedProfile(getMemberProfile(authorId, authorName, authorAvatar, authorHeadline));
          }}
        />
      )}

      {selectedProfile && (
        <UserProfileModal
          profile={selectedProfile}
          isOpen={!!selectedProfile}
          onClose={() => setSelectedProfile(null)}
          isFollowing={followService.isFollowing(selectedProfile.id)}
          onToggleFollow={(authorId, authorName) => {
            const nowFollowing = followService.toggleFollow(authorId, authorName);
            showToast(nowFollowing ? `Following ${authorName}` : `Unfollowed ${authorName}`);
          }}
          onStartDirectMessage={
            onStartDirectMessage
              ? (member) => {
                  setSelectedProfile(null);
                  setSelectedCommentsPost(null);
                  onClose();
                  onStartDirectMessage(member);
                }
              : undefined
          }
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[80]"
        />
      )}

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold px-4 py-2 rounded-full shadow-xl flex items-center gap-2 animate-in fade-in">
          <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

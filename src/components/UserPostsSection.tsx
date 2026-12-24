import React, { useState, useMemo } from 'react';
import { ArrowRight, Trash2, Check } from 'lucide-react';
import { Post } from '../types/social';
import { UserPlan } from '../types';
import { FeedPostCard } from './FeedPostCard';
import { MediaViewerModal } from './MediaViewerModal';
import { PostCommentsModal } from './PostCommentsModal';
import { SharePostModal } from './SharePostModal';
import { HashtagPageView } from './HashtagPageView';
import { UserProfileModal } from './UserProfileModal';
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
import { notificationService } from '../services/notifications';

interface UserPostsSectionProps {
  authorName: string;
  posts: Post[];
  isAuthorFollowing?: boolean;
  onToggleAuthorFollow?: () => void;
  onOpenAllPosts: (targetPostId?: string) => void;
  onOpenProfile?: (authorId: string, authorName: string, authorAvatar: string, authorHeadline: string) => void;
  onStartDirectMessage?: (member: { id: string; name: string; avatar: string; role?: string }) => void;
  onDeletePost?: (postId: string) => void;
  onRepostPost?: (post: Post, thoughts: string) => void;
  className?: string;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
}

export const UserPostsSection: React.FC<UserPostsSectionProps> = ({
  authorName: _authorName,
  posts,
  isAuthorFollowing,
  onToggleAuthorFollow,
  onOpenAllPosts,
  onOpenProfile,
  onStartDirectMessage,
  onDeletePost,
  onRepostPost,
  className = '',
  userPlan = 'free',
  onUnlockPlan,
}) => {
  const [selectedMediaPost, setSelectedMediaPost] = useState<Post | null>(null);
  const [selectedCommentsPost, setSelectedCommentsPost] = useState<Post | null>(null);
  const [shareModalPost, setShareModalPost] = useState<Post | null>(null);
  const [postToDelete, setPostToDelete] = useState<Post | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'recent' | 'top'>('recent');
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<MemberProfileDetail | null>(null);
  const [isFollowingProfile, setIsFollowingProfile] = useState(false);

  const handleOpenLocalProfile = (
    authorId: string,
    authorName: string,
    authorAvatar: string,
    authorHeadline: string
  ) => {
    const profile = getMemberProfile(authorId, authorName, authorAvatar, authorHeadline);
    setSelectedProfile(profile);
    setIsFollowingProfile(followService.isFollowing(profile.id));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 1000);
  };

  const sortedPosts = useMemo(() => {
    if (!posts) return [];
    if (sortBy === 'recent') return posts;
    const getEngagementScore = (post: Post) => {
      const reactionsSum = Object.values(post.reactions || {}).reduce<number>(
        (acc, val) => acc + (typeof val === 'number' ? val : 0),
        0
      );
      return reactionsSum + (post.totalCommentsCount || post.comments?.length || 0) + (post.sharesCount || 0);
    };
    return [...posts].sort((a, b) => getEngagementScore(b) - getEngagementScore(a));
  }, [posts, sortBy]);

  if (!posts || posts.length === 0) {
    if (!onDeletePost) return null;
    return (
      <div className={`space-y-3 ${className}`}>
        <div className="flex items-center justify-between px-1">
          <div className="flex items-baseline gap-2">
            <h3 className="text-[16px] font-bold text-slate-900 dark:text-white leading-tight">
              Posts
            </h3>
            <span className="text-[13px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
              0
            </span>
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-1">
          <p className="text-[14px] font-bold text-slate-700 dark:text-slate-300">No posts yet</p>
          <p className="text-[12.5px] text-slate-400">
            Posts you share with the Cronium network will appear here.
          </p>
        </div>
      </div>
    );
  }

  // Show up to 3 posts on the profile preview
  const displayedPosts = sortedPosts.slice(0, 3);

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
    <div className={`space-y-4 ${className}`}>
      {/* Clean Posts Section Header with Recent / Top Pill Toggle */}
      <div className="flex items-center justify-between px-3 pt-1">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[16px] font-bold text-slate-900 dark:text-white leading-tight">
            Posts
          </h3>
          <span className="text-[13px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
            {posts.length}
          </span>
        </div>

        <div className="flex items-center p-1 bg-[#F1F5F9] dark:bg-slate-800 rounded-full">
          <button
            type="button"
            onClick={() => setSortBy('recent')}
            className={`px-3.5 py-1 rounded-full text-[13px] transition-all cursor-pointer ${
              sortBy === 'recent'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
            }`}
          >
            Recent
          </button>
          <button
            type="button"
            onClick={() => setSortBy('top')}
            className={`px-3.5 py-1 rounded-full text-[13px] transition-all cursor-pointer ${
              sortBy === 'top'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
            }`}
          >
            Top
          </button>
        </div>
      </div>

      {/* The Posts rendered with the EXACT same style and structure as in the Feed */}
      <div className="space-y-4">
        {displayedPosts.map((post) => (
          <FeedPostCard
            key={post.id}
            post={post}
            isFollowingOverride={isAuthorFollowing}
            onToggleFollowOverride={onToggleAuthorFollow}
            onOpenMedia={(p) => setSelectedMediaPost(p)}
            onOpenComments={(p) => setSelectedCommentsPost(p)}
            onOpenProfile={onOpenProfile || handleOpenLocalProfile}
            onOpenHashtag={(tag) => setActiveHashtag(tag)}
            onShare={(p) => setShareModalPost(p)}
            onDelete={onDeletePost ? (p) => setPostToDelete(p) : undefined}
          />
        ))}
      </div>

      {/* "View all posts" button if there are more than 3 posts */}
      {posts.length > 3 && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onOpenAllPosts()}
            className="w-full py-3 px-4 rounded-2xl bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs active:scale-[0.98] group"
          >
            <span>View all posts</span>
            <span className="px-2 py-0.5 rounded-full bg-[#DCE4EE] dark:bg-slate-700 text-[11.5px] font-bold text-[#334155] dark:text-slate-100">
              {posts.length}
            </span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      )}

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
            ? (user) => {
                setActiveHashtag(null);
                onStartDirectMessage({
                  id: user.id,
                  name: user.name,
                  avatar: user.avatar,
                  role: user.customStatus,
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
              const unlockedDiscussions = gamificationService.recordPeerReply(
                selectedCommentsPost.id,
                text
              );
              if (unlockedDiscussions) {
                notificationService.notify({
                  title: 'Mission Ready to Claim!',
                  body: 'You completed "Contribute to Peer Discussions". Open Earn Nests to claim +1 slot!',
                  targetTab: 'profile',
                  targetAction: 'earn-nests',
                });
              }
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
          onViewProfile={handleOpenLocalProfile}
        />
      )}

      {/* Clickable Commenter & Member Profile Modal (sits cleanly above PostCommentsModal z-[70]) */}
      {selectedProfile && (
        <UserProfileModal
          profile={selectedProfile}
          isOpen={!!selectedProfile}
          onClose={() => setSelectedProfile(null)}
          isFollowing={isFollowingProfile}
          onToggleFollow={() => {
            const nextVal = followService.toggleFollow(selectedProfile.id, selectedProfile.name);
            setIsFollowingProfile(nextVal);
          }}
          onStartDirectMessage={
            onStartDirectMessage
              ? (member) => {
                  setSelectedProfile(null);
                  setSelectedCommentsPost(null);
                  onStartDirectMessage(member);
                }
              : undefined
          }
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[85]"
        />
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold px-4 py-2 rounded-full shadow-xl flex items-center gap-2 animate-in fade-in">
          <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

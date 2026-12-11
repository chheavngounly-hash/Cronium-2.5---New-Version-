import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  Search,
  Plus,
  Image as ImageIcon,
  Video,
  ThumbsUp,
  Heart,
  MessageSquare,
  Share2,
  Send,
  MoreHorizontal,
  Bookmark,
  Check,
  Play,
  Maximize2,
  Copy,
  Repeat2,
  UserCheck,
  UserPlus,
  Smile,
  X,
  ChevronDown,
  ChevronUp,
  Trash2,
  Calendar,
  AlertTriangle,
  Briefcase,
  Compass,
  Coffee,
  Crown,
  ArrowLeft,
} from 'lucide-react';
import { Post, PostComment, PostCommentReply, PostReactionType } from '../types/social';
import { INITIAL_SOCIAL_POSTS } from '../data/mockSocialPosts';
import {
  CURRENT_USER,
  portraitAnnaSan,
  portraitAlexanderPatrick,
  portraitElenaRostova,
  portraitHiroshiTanaka,
  portraitCamilleLaurent,
  resolveGenderMatchedAvatar,
} from '../data/mockData';
import { MediaViewerModal } from './MediaViewerModal';
import { CreatePostModal, CreatePostMode } from './CreatePostModal';
import { PostCommentsModal } from './PostCommentsModal';
import { UserProfileModal } from './UserProfileModal';
import { SharePostModal } from './SharePostModal';
import { PremiumUnlockModal } from './PremiumUnlockModal';
import { GamificationDashboard } from './GamificationDashboard';
import { MemberProfileDetail, getMemberProfile } from '../data/mockMemberProfiles';
import { PeoplePromptPanel, PeoplePromptToggleButton } from './PeoplePromptSearch';
import { resolvePromptPersonProfile } from '../utils/peoplePromptMatcher';
import { User, UserPlan } from '../types';
import { followService } from '../utils/followService';
import { notificationService } from '../services/notifications';
import { COMPREHENSIVE_FRESH_POSTS } from '../data/freshFeedPostsData';
import {
  sanitizePostReactionsAndComments,
  toggleCommentReactionInPost,
  toggleReplyReactionInPost,
  addCommentOrReplyInPost,
  deleteCommentInPost,
  deleteReplyInPost,
} from '../utils/commentsManager';
import { gamificationService } from '../utils/gamificationService';
import { HashtagPageView } from './HashtagPageView';
import { HashtagText } from './HashtagText';
import { PostReactionControl } from './PostReactionControl';
import { resolvePostReaction } from '../utils/postReactions';

const FRESH_COMMUNITY_POSTS = COMPREHENSIVE_FRESH_POSTS;

const FILTER_TAGS = [
  { id: 'all', label: 'For You' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'workplace', label: 'Workplace & Culture' },
  { id: 'hiking', label: 'Hiking & Outdoors' },
  { id: 'lifestyle', label: 'Daily Lifestyle' },
  { id: 'video', label: 'Videos' },
  { id: 'startups', label: 'Startups' },
  { id: 'robotics', label: 'Robotics & AI' },
];

const COMMENT_QUICK_EMOJIS = ['👏', '🔥', '🚀', '💡', '💯', '❤️', '🙌', '🎯'];

const getTimeUntilFeedReset = (): string => {
  const now = new Date();
  const nextReset = new Date(now);
  const nextCycleHour = Math.floor(now.getHours() / 6) * 6 + 6;
  nextReset.setHours(nextCycleHour, 0, 0, 0);
  const diffMs = Math.max(60_000, nextReset.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
};

interface SocialFeedScreenProps {
  feedClickCounter?: number;
  onNavigateToProfile?: () => void;
  onNavigateToHome?: () => void;
  onNavigateToServers?: () => void;
  onStartDirectChatWithUser?: (user: User) => void;
  hasPrompted?: boolean;
  hasJoinedServer?: boolean;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  isActiveView?: boolean;
  resetTrigger?: number;
  onSubViewChange?: (inSubView: boolean) => void;
}

export const SocialFeedScreen: React.FC<SocialFeedScreenProps> = ({
  feedClickCounter,
  onNavigateToProfile,
  onNavigateToHome,
  onNavigateToServers,
  onStartDirectChatWithUser,
  hasPrompted = false,
  hasJoinedServer = false,
  userPlan = 'free',
  onUnlockPlan,
  resetTrigger,
  onSubViewChange,
}) => {
  const canViewFeed = hasJoinedServer;
  const feedContainerRef = useRef<HTMLDivElement>(null);
  const [selectedProfile, setSelectedProfile] = useState<MemberProfileDetail | null>(null);
  const [freshPostIndex, setFreshPostIndex] = useState(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showMilestonesModal, setShowMilestonesModal] = useState(false);
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);
  const [createPostInitialTag, setCreatePostInitialTag] = useState<string | null>(null);
  const [bonusFeedViews, setBonusFeedViews] = useState<number>(() =>
    gamificationService.getBonusFeedViews()
  );
  const [resetCountdown, setResetCountdown] = useState<string>(() => getTimeUntilFeedReset());

  useEffect(() => {
    const interval = setInterval(() => {
      setResetCountdown(getTimeUntilFeedReset());
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    gamificationService.resetFeedGamification();
    setBonusFeedViews(0);
    return gamificationService.subscribe(() => {
      const updated = gamificationService.getBonusFeedViews();
      setBonusFeedViews(updated);
    });
  }, []);

  // Listen for Earn Servers mission triggers targeting Feed
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ missionId?: string }>).detail;
      if (detail?.missionId === 'task_publish_feed') {
        setCreateModalMode('post');
      } else if (detail?.missionId === 'task_engage_discussions') {
        const status = gamificationService.getMissionStatus('task_engage_discussions');
        showToast(`Tap Comments on posts to write 10 comments & replies across 5 discussions (${status.progressText})`);
      }
    };
    window.addEventListener('cronium:mission-action', handler);
    return () => window.removeEventListener('cronium:mission-action', handler);
  }, []);

  const normalizeInitialReactionsBelowComments = (post: Post): Post => {
    const displayCommentsCount = post.totalCommentsCount || 100 + (post.comments?.length || 0);
    const reactionsCopy = { ...post.reactions };
    const rawSum = Object.values(reactionsCopy).reduce((a, b) => a + (b || 0), 0);
    if (rawSum >= displayCommentsCount) {
      const targetTotal = Math.max(1, displayCommentsCount - 15);
      const keys = Object.keys(reactionsCopy) as PostReactionType[];
      let assigned = 0;
      keys.forEach((key, idx) => {
        if (idx === keys.length - 1) {
          reactionsCopy[key] = Math.max(0, targetTotal - assigned);
        } else {
          const scaled = Math.max(0, Math.floor(((reactionsCopy[key] || 0) / rawSum) * targetTotal));
          reactionsCopy[key] = scaled;
          assigned += scaled;
        }
      });
      // Guarantee active userReaction bucket has at least 1 so untoggling cleanly decrements it
      if (post.userReaction && (reactionsCopy[post.userReaction] || 0) < 1) {
        const donorKey = keys.find((k) => k !== post.userReaction && (reactionsCopy[k] || 0) > 1);
        if (donorKey) {
          reactionsCopy[donorKey] = Math.max(0, (reactionsCopy[donorKey] ?? 0) - 1);
        }
        reactionsCopy[post.userReaction] = 1;
      }
    }
    return {
      ...post,
      reactions: reactionsCopy,
    };
  };

  const sanitizePostAvatars = (post: Post): Post => {
    const sanitized = normalizeInitialReactionsBelowComments(
      sanitizePostReactionsAndComments(post)
    );
    return {
      ...sanitized,
      authorAvatar: resolveGenderMatchedAvatar(sanitized.authorName, sanitized.authorAvatar),
      comments: (sanitized.comments || []).map((c) => ({
        ...c,
        authorAvatar: resolveGenderMatchedAvatar(c.authorName, c.authorAvatar),
        replies: (c.replies || []).map((r) => ({
          ...r,
          authorAvatar: resolveGenderMatchedAvatar(r.authorName, r.authorAvatar),
        })),
      })),
    };
  };

  const [posts, setPosts] = useState<Post[]>(() =>
    INITIAL_SOCIAL_POSTS.map(sanitizePostAvatars)
  );

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [isSearchPromptMode, setIsSearchPromptMode] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(
    () => new Set(INITIAL_SOCIAL_POSTS.slice(0, 2).map((p) => p.id))
  );
  const [expandedContentPostIds, setExpandedContentPostIds] = useState<Set<string>>(new Set());
  const [commentsModalPost, setCommentsModalPost] = useState<Post | null>(null);
  const [selectedMediaPost, setSelectedMediaPost] = useState<Post | null>(null);
  const [createModalMode, setCreateModalMode] = useState<CreatePostMode | null>(null);

  const handleToggleSavePost = (postId: string) => {
    setSavedPostIds((prev) => {
      const next = new Set(prev);
      const isNowSaved = !next.has(postId);
      if (isNowSaved) {
        next.add(postId);
        gamificationService.recordFeedSaveOrShare(postId);
      } else {
        next.delete(postId);
      }
      showToast(isNowSaved ? 'Saved to bookmarks' : 'Removed from saved posts');
      return next;
    });
  };
  const [followingAuthorIds, setFollowingAuthorIds] = useState<Set<string>>(() => followService.getFollowingIds());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Comments expansion state: beyond first 2 comments per post
  const [expandedPostCommentsPostIds, setExpandedPostCommentsPostIds] = useState<Set<string>>(new Set());
  // Individual comment replies expansion state ("View more" on each comment)
  const [expandedRepliesCommentIds, setExpandedRepliesCommentIds] = useState<Set<string>>(new Set());
  // Inline comment drafts per post
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  // Inline reply drafts per comment
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    const unsub = followService.subscribe((ids) => setFollowingAuthorIds(ids));
    return unsub;
  }, []);
  const [shareModalPost, setShareModalPost] = useState<Post | null>(null);
  const [repostThoughts, setRepostThoughts] = useState('');

  // Dropdown menu state for post actions
  const [activeMenuPostId, setActiveMenuPostId] = useState<string | null>(null);
  // Post delete confirmation modal state
  const [postToDelete, setPostToDelete] = useState<Post | null>(null);
  const filterStripRef = useRef<HTMLDivElement | null>(null);
  const filterButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Smoothly bring the active feed section to the front of the row whenever changing sections
  useEffect(() => {
    if (showSavedOnly) return;
    const strip = filterStripRef.current;
    const activeBtn = filterButtonRefs.current[activeFilter];
    if (!strip || !activeBtn) return;
    const isFirst = FILTER_TAGS[0]?.id === activeFilter;
    const targetLeft = isFirst ? 0 : Math.max(0, activeBtn.offsetLeft - 16);
    strip.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [activeFilter, showSavedOnly]);

  const isInFeedSubView = Boolean(
    showSavedOnly ||
      showSearchBar ||
      isSearchPromptMode ||
      searchQuery.trim().length > 0 ||
      activeHashtag ||
      selectedProfile ||
      commentsModalPost ||
      selectedMediaPost ||
      createModalMode ||
      shareModalPost ||
      showUpgradeModal ||
      showMilestonesModal ||
      postToDelete
  );

  useEffect(() => {
    onSubViewChange?.(isInFeedSubView);
  }, [isInFeedSubView, onSubViewChange]);

  const lastResetTriggerRef = useRef<number>(resetTrigger ?? 0);
  useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger !== lastResetTriggerRef.current) {
      lastResetTriggerRef.current = resetTrigger;
      setShowSavedOnly(false);
      setShowSearchBar(false);
      setIsSearchPromptMode(false);
      setSearchQuery('');
      setActiveHashtag(null);
      setSelectedProfile(null);
      setCommentsModalPost(null);
      setSelectedMediaPost(null);
      setCreateModalMode(null);
      setCreatePostInitialTag(null);
      setShareModalPost(null);
      setShowUpgradeModal(false);
      setShowMilestonesModal(false);
      setPostToDelete(null);
      setActiveMenuPostId(null);
    }
  }, [resetTrigger]);

  // During Feed scrolling, when users click on the Feeds icon:
  // 1. Show new posts from new people (zero duplicates, unique authors, topics, images/videos)
  // 2. Smoothly scroll container to top so Network Feed header is visible again
  const lastFeedClickRef = useRef<number | undefined>(feedClickCounter);
  useEffect(() => {
    if (
      canViewFeed &&
      feedClickCounter !== undefined &&
      feedClickCounter > 0 &&
      feedClickCounter !== lastFeedClickRef.current
    ) {
      lastFeedClickRef.current = feedClickCounter;
      // Scroll to the very top cleanly
      feedContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

      // Find an unseen post from COMPREHENSIVE_FRESH_POSTS whose authorName is not currently in the feed
      const existingAuthorNames = new Set(posts.slice(0, 20).map((p) => p.authorName.trim().toLowerCase()));
      const availableUnseen = COMPREHENSIVE_FRESH_POSTS.filter(
        (p) => !existingAuthorNames.has(p.authorName.trim().toLowerCase())
      );

      const postTemplate =
        availableUnseen.length > 0
          ? availableUnseen[freshPostIndex % availableUnseen.length]
          : COMPREHENSIVE_FRESH_POSTS[freshPostIndex % COMPREHENSIVE_FRESH_POSTS.length];

      const newPostItem: Post = normalizeInitialReactionsBelowComments(
        sanitizePostReactionsAndComments({
          ...postTemplate,
          id: `fresh_post_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          timestamp: 'Just now',
        })
      );
      setFreshPostIndex((idx) => idx + 1);
      setPosts((prev) => [newPostItem, ...prev]);
      showToast(`✨ New post from ${postTemplate.authorName}!`);
    }
  }, [feedClickCounter, freshPostIndex, posts]);

  const handleOpenProfile = (
    authorId: string,
    authorName: string,
    authorAvatar: string,
    authorHeadline: string
  ) => {
    const profile = getMemberProfile(authorId, authorName, authorAvatar, authorHeadline);
    setSelectedProfile(profile);
  };

  // Close active dropdown menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.post-options-dropdown-container')) {
        setActiveMenuPostId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // Feed posts are intentionally kept session-only in memory so reloads return to original form

  // Toast auto-clear
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const toggleExpandContent = (postId: string) => {
    setExpandedContentPostIds((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
  };

  const handleToggleReaction = (postId: string, reactionType: PostReactionType) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const currentReaction = post.userReaction;
        const newReactions = { ...post.reactions };

        if (currentReaction === reactionType) {
          // Untoggle: strictly drop count by 1
          if ((newReactions[reactionType] ?? 0) > 0) {
            newReactions[reactionType] = (newReactions[reactionType] ?? 0) - 1;
          } else {
            const fallbackKey = (Object.keys(newReactions) as PostReactionType[]).find(
              (k) => (newReactions[k] ?? 0) > 0
            );
            if (fallbackKey) {
              newReactions[fallbackKey] = (newReactions[fallbackKey] ?? 0) - 1;
            }
          }
          return {
            ...post,
            userReaction: null,
            reactions: newReactions,
          };
        } else {
          // Decrement previous if switching emojis
          if (currentReaction && (newReactions[currentReaction] ?? 0) > 0) {
            newReactions[currentReaction] = (newReactions[currentReaction] ?? 0) - 1;
          }
          // Increment new emoji by 1
          newReactions[reactionType] = (newReactions[reactionType] ?? 0) + 1;
          gamificationService.recordFeedReaction(postId);

          return {
            ...post,
            userReaction: reactionType,
            reactions: newReactions,
          };
        }
      })
    );
  };

  const handleToggleFollow = (authorId: string, authorName: string) => {
    const isNowFollowing = followService.toggleFollow(authorId, authorName);
    if (isNowFollowing) {
      gamificationService.recordPeerFollowOrGreeting(authorId);
    }
    showToast(isNowFollowing ? `Following ${authorName}` : `Unfollowed ${authorName}`);
  };

  const handleAddCommentFromModal = (
    postId: string,
    text: string,
    replyToCommentId?: string,
    replyToAuthorName?: string
  ) => {
    if (!text.trim()) return;

    let createdTopCommentId: string | null = null;

    setPosts((prev) => {
      const updated = prev.map((post) => {
        if (post.id !== postId) return post;
        const nextPost = addCommentOrReplyInPost(
          post,
          {
            id: CURRENT_USER.id,
            name: CURRENT_USER.name,
            avatar: CURRENT_USER.avatar,
            headline: CURRENT_USER.customStatus || 'Head of AI Product & Systems Architecture',
          },
          text,
          replyToCommentId,
          replyToAuthorName
        );
        if (!replyToCommentId && nextPost.comments.length > 0) {
          createdTopCommentId = nextPost.comments[0].id;
        }
        setCommentsModalPost((curr) => (curr?.id === postId ? nextPost : curr));
        return nextPost;
      });

      return updated;
    });

    const unlockedDiscussions = gamificationService.recordPeerReply(postId, text);
    if (unlockedDiscussions) {
      showToast('Mission Ready to Claim: Contribute to Peer Discussions!');
      notificationService.notify(
        'Mission Ready to Claim!',
        'You completed "Contribute to Peer Discussions". Open Earn Nests to claim +1 slot!'
      );
    } else {
      showToast(replyToCommentId ? 'Reply published!' : 'Comment published!');
    }

    // Simulate active peer reply and trigger notification when someone comments on them
    const peerReplies = [
      {
        name: 'Anna San',
        avatar: portraitAnnaSan,
        headline: 'Founding Engineer @ Modal Labs',
        text: 'Great point @Jennies Vance! Totally aligned with this approach.',
      },
      {
        name: 'Alexander Patrick',
        avatar: portraitAlexanderPatrick,
        headline: 'Distributed Systems & WebCrypto Architect',
        text: 'Strongly agree with your insight @Jennies! The consensus latency confirms it.',
      },
      {
        name: 'Elena Rostova',
        avatar: portraitElenaRostova,
        headline: 'VP of AI Infrastructure & Hardware Acceleration',
        text: 'Spot on @Jennies Vance! We saw identical gains on our testbed.',
      },
    ];
    const chosen = peerReplies[Math.floor(Math.random() * peerReplies.length)];

    setTimeout(() => {
      const targetCommentId = replyToCommentId || createdTopCommentId;
      if (!targetCommentId) return;

      const newSimReply: PostCommentReply = {
        id: `reply_${Date.now()}_sim`,
        commentId: targetCommentId,
        authorId: `user_${chosen.name.toLowerCase().replace(/\s+/g, '_')}`,
        authorName: chosen.name,
        authorAvatar: chosen.avatar,
        authorHeadline: chosen.headline,
        text: chosen.text,
        timestamp: 'Just now',
        likes: 1,
        hasLiked: false,
        reactions: { '👍': 1 },
        userReactions: [],
        replyToAuthorName: CURRENT_USER.name,
      };

      let replyAttached = false;
      setPosts((prev) => {
        const updated = prev.map((p) => {
          if (p.id !== postId) return p;
          if (!p.comments.some((c) => c.id === targetCommentId)) return p;
          replyAttached = true;
          const updatedComments = p.comments.map((c) => {
            if (c.id !== targetCommentId) return c;
            return {
              ...c,
              replies: [...(c.replies || []), newSimReply],
            };
          });
          const postWithReply = {
            ...p,
            comments: updatedComments,
            totalCommentsCount: (p.totalCommentsCount || 100) + 1,
          };
          setCommentsModalPost((curr) => (curr?.id === postId ? postWithReply : curr));
          return postWithReply;
        });

        return updated;
      });

      if (replyAttached) {
        notificationService.notify({
          title: `${chosen.name} commented on your discussion`,
          body: `"${chosen.text}"`,
          avatar: chosen.avatar,
          type: 'comment',
        });
      }
    }, 3600);
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const updatedPost = deleteCommentInPost(post, commentId);
        setCommentsModalPost((curr) => (curr?.id === postId ? updatedPost : curr));
        return updatedPost;
      })
    );
    showToast('Comment deleted');
  };

  const handleDeleteReply = (postId: string, commentId: string, replyId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const updatedPost = deleteReplyInPost(post, commentId, replyId);
        setCommentsModalPost((curr) => (curr?.id === postId ? updatedPost : curr));
        return updatedPost;
      })
    );
    showToast('Reply deleted');
  };

  const handleToggleCommentLike = (postId: string, commentId: string) => {
    setPosts((prev) => {
      const updated = prev.map((post) => {
        if (post.id !== postId) return post;
        const updatedComments = post.comments.map((c) => {
          if (c.id !== commentId) return c;
          const hasLiked = !c.hasLiked;
          return {
            ...c,
            hasLiked,
            likes: hasLiked ? c.likes + 1 : Math.max(0, c.likes - 1),
          };
        });
        const updatedPost = { ...post, comments: updatedComments };
        if (commentsModalPost?.id === postId) {
          setCommentsModalPost(updatedPost);
        }
        return updatedPost;
      });
      return updated;
    });
  };

  const handleToggleCommentReaction = (postId: string, commentId: string, emoji: string) => {
    setPosts((prev) => {
      const updated = prev.map((post) => {
        if (post.id !== postId) return post;
        const updatedPost = toggleCommentReactionInPost(post, commentId, emoji);
        setCommentsModalPost((curr) => (curr?.id === postId ? updatedPost : curr));
        return updatedPost;
      });
      return updated;
    });
  };

  const handleToggleReplyLike = (postId: string, commentId: string, replyId: string) => {
    setPosts((prev) => {
      const updated = prev.map((post) => {
        if (post.id !== postId) return post;
        const updatedComments = post.comments.map((c) => {
          if (c.id !== commentId) return c;
          return {
            ...c,
            replies: (c.replies || []).map((r) => {
              if (r.id !== replyId) return r;
              const hasLiked = !r.hasLiked;
              return {
                ...r,
                hasLiked,
                likes: hasLiked ? r.likes + 1 : Math.max(0, r.likes - 1),
              };
            }),
          };
        });
        const updatedPost = { ...post, comments: updatedComments };
        if (commentsModalPost?.id === postId) {
          setCommentsModalPost(updatedPost);
        }
        return updatedPost;
      });
      return updated;
    });
  };

  const handleToggleReplyReaction = (
    postId: string,
    commentId: string,
    replyId: string,
    emoji: string
  ) => {
    setPosts((prev) => {
      const updated = prev.map((post) => {
        if (post.id !== postId) return post;
        const updatedPost = toggleReplyReactionInPost(post, commentId, replyId, emoji);
        setCommentsModalPost((curr) => (curr?.id === postId ? updatedPost : curr));
        return updatedPost;
      });
      return updated;
    });
  };

  const toggleExpandPostComments = (postId: string) => {
    setExpandedPostCommentsPostIds((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return next;
    });
  };

  const toggleExpandReplies = (commentId: string) => {
    setExpandedRepliesCommentIds((prev) => {
      const next = new Set(prev);
      if (next.has(commentId)) {
        next.delete(commentId);
      } else {
        next.add(commentId);
      }
      return next;
    });
  };

  const handleInlineSubmitComment = (postId: string) => {
    const text = commentDrafts[postId]?.trim();
    if (!text) return;
    handleAddCommentFromModal(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleQuickEmojiComment = (postId: string, emoji: string) => {
    handleAddCommentFromModal(postId, emoji);
  };

  const handleInlineSubmitReply = (postId: string, commentId: string, authorName: string) => {
    const text = replyDrafts[commentId]?.trim();
    if (!text) return;
    handleAddCommentFromModal(postId, text, commentId, authorName);
    setReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
  };

  const handlePublishNewPost = (newPost: Post) => {
    setPosts((prev) => [newPost, ...prev]);
    const unlockedPost = gamificationService.recordTechnicalPostPublished(
      newPost.content,
      Boolean(newPost.mediaUrl)
    );
    if (unlockedPost) {
      showToast('Post published · Mission Ready to Claim in Earn Nests!');
      notificationService.notify(
        'Mission Ready to Claim!',
        'You completed "Publish a Technical Insight". Open Earn Nests to claim +1 slot!'
      );
    } else {
      showToast('Post published to network!');
    }

    // Simulate peer commenting on user's newly published post
    setTimeout(() => {
      const peerComments = [
        {
          authorName: 'Anna San',
          authorAvatar: portraitAnnaSan,
          authorHeadline: 'Founding Engineer @ Modal Labs',
          text: 'Brilliant update @Jennies Vance! Excited to see this deployed across the cluster.',
        },
        {
          authorName: 'Dr. Hiroshi Tanaka',
          authorAvatar: portraitHiroshiTanaka,
          authorHeadline: 'Principal AI Scientist & Quantum ML Researcher',
          text: 'Fascinating architecture. Our lab is eager to benchmark this formulation.',
        },
        {
          authorName: 'Camille Laurent',
          authorAvatar: portraitCamilleLaurent,
          authorHeadline: 'Lead Neural Codec Researcher @ SoundAI',
          text: 'Very impressive progress! The latency benchmarks look incredible.',
        },
      ];
      const chosen = peerComments[Math.floor(Math.random() * peerComments.length)];
      const simulatedComment: PostComment = {
        id: `comm_${Date.now()}_sim`,
        authorId: `user_${chosen.authorName.toLowerCase().replace(/\s+/g, '_')}`,
        authorName: chosen.authorName,
        authorAvatar: chosen.authorAvatar,
        authorHeadline: chosen.authorHeadline,
        text: chosen.text,
        timestamp: 'Just now',
        likes: 1,
        hasLiked: false,
        reactions: { '👏': 1 },
        userReactions: [],
        replies: [],
      };

      setPosts((prev) => {
        const updated = prev.map((p) => {
          if (p.id === newPost.id) {
            return {
              ...p,
              comments: [simulatedComment, ...p.comments],
              totalCommentsCount: (p.totalCommentsCount || 0) + 1,
            };
          }
          return p;
        });
        return updated;
      });

      notificationService.notify({
        title: `${chosen.authorName} commented on your post`,
        body: `"${chosen.text}"`,
        avatar: chosen.authorAvatar,
        type: 'comment',
      });
    }, 4000);
  };

  const handleExecuteRepost = (targetPost?: Post, customThoughts?: string) => {
    const postToShare = targetPost || shareModalPost;
    if (!postToShare) return;
    const commentary = (customThoughts !== undefined ? customThoughts : repostThoughts).trim();

    const repostItem: Post = {
      id: `post_repost_${Date.now()}`,
      authorId: CURRENT_USER.id,
      authorName: CURRENT_USER.name,
      authorAvatar: CURRENT_USER.avatar,
      authorHeadline: CURRENT_USER.customStatus || 'Head of AI Product & Systems Architecture',
      communityId: postToShare.communityId,
      communityName: postToShare.communityName,
      communityColor: postToShare.communityColor,
      timestamp: 'Just now',
      content: commentary
        ? `${commentary}\n\n---\nReposting @${postToShare.authorName}:\n${postToShare.content}`
        : `Reposting from @${postToShare.authorName}:\n\n${postToShare.content}`,
      tags: postToShare.tags,
      mediaType: postToShare.mediaType,
      mediaUrl: postToShare.mediaUrl,
      mediaThumbnail: postToShare.mediaThumbnail,
      videoDuration: postToShare.videoDuration,
      reactions: {
        like: 1,
        insightful: 0,
        celebrate: 0,
        love: 0,
        support: 0,
        brilliant: 0,
      },
      userReaction: 'like',
      comments: [],
      totalCommentsCount: Math.floor(Math.random() * (240 - 110 + 1)) + 110,
      sharesCount: 0,
      hasShared: false,
      repostOf: {
        authorName: postToShare.authorName,
        authorHeadline: postToShare.authorHeadline,
        content: postToShare.content,
      },
    };

    setPosts((prev) => [
      repostItem,
      ...prev.map((p) =>
        p.id === postToShare.id ? { ...p, sharesCount: (p.sharesCount || 0) + 1, hasShared: true } : p
      ),
    ]);

    gamificationService.recordFeedSaveOrShare(postToShare.id);
    setShareModalPost(null);
    setRepostThoughts('');
    showToast('Reposted to your network feed!');
  };

  const copyTextReliably = (text: string) => {
    const fallbackCopy = () => {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, text.length);
        document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        // ignore clipboard errors
      }
    };

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  const handleCopyPostText = (post: Post) => {
    copyTextReliably(post.content);
    gamificationService.recordFeedSaveOrShare(post.id);
    showToast('Post text copied to clipboard!');
    setActiveMenuPostId(null);
  };

  const handleCopyPostLink = (post: Post) => {
    copyTextReliably(`${window.location.origin}/#post-${post.id}`);
    gamificationService.recordFeedSaveOrShare(post.id);
    showToast('Link copied to clipboard!');
    setShareModalPost(null);
    setActiveMenuPostId(null);
  };

  // Delete Post handler
  const handleConfirmDeletePost = () => {
    if (!postToDelete) return;

    setPosts((prev) => prev.filter((p) => p.id !== postToDelete.id));

    showToast('Post deleted successfully');
    setPostToDelete(null);
    setActiveMenuPostId(null);
  };

  // Filter posts (memoized so comment typing & UI state changes stay 60fps on mobile)
  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (showSavedOnly && !savedPostIds.has(post.id)) {
        return false;
      }

      if (q) {
        const matchText = `${post.authorName} ${post.authorHeadline} ${post.content} ${post.tags.join(' ')} ${post.communityName || ''}`.toLowerCase();
        if (!matchText.includes(q)) return false;
      }

      if (activeFilter === 'all') return true;
      if (activeFilter === 'hackathons') {
        return (
          post.tags.some((t) =>
            ['hackathon', 'hackathons', 'sprint', 'demo day', 'competition'].some((k) =>
              t.toLowerCase().includes(k)
            )
          ) ||
          ['hackathon', 'sprint', 'demo day', 'whiteboard', '48 hours'].some((k) =>
            post.content.toLowerCase().includes(k)
          )
        );
      }
      if (activeFilter === 'workplace') {
        return (
          post.tags.some((t) =>
            ['workplace', 'remotework', 'wellbeing', 'ergonomics', 'desksetup', 'culture', 'hiring'].some(
              (k) => t.toLowerCase().includes(k)
            )
          ) ||
          ['workplace', 'remote', 'meeting', 'ergonomic', 'desk', 'posture', 'team'].some((k) =>
            post.content.toLowerCase().includes(k)
          )
        );
      }
      if (activeFilter === 'hiking') {
        return (
          post.tags.some((t) =>
            ['hiking', 'outdoors', 'trailrunning', 'trail', 'nature', 'camping', 'retreat'].some((k) =>
              t.toLowerCase().includes(k)
            )
          ) ||
          ['hiking', 'trail', 'mountain', 'ridge', 'summit', 'elevation', 'backpacking'].some((k) =>
            post.content.toLowerCase().includes(k)
          )
        );
      }
      if (activeFilter === 'lifestyle') {
        return (
          post.tags.some((t) =>
            ['lifestyle', 'coffee', 'cooking', 'sourdough', 'slowliving', 'mindfulness', 'weekend'].some(
              (k) => t.toLowerCase().includes(k)
            )
          ) ||
          ['coffee', 'sourdough', 'cooking', 'ritual', 'morning', 'mindful', 'offline', 'baking'].some((k) =>
            post.content.toLowerCase().includes(k)
          )
        );
      }
      if (activeFilter === 'video') return post.mediaType === 'video';
      if (activeFilter === 'startups') {
        return (
          post.tags.some((t) =>
            ['startup', 'founder', 'funding', 'venture', 'ycombinator', 'a16z'].some((k) =>
              t.toLowerCase().includes(k)
            )
          ) ||
          post.communityName?.toLowerCase().includes('startup') ||
          ['y combinator', 'a16z', 'funding', 'series a', 'venture capital'].some((k) =>
            post.content.toLowerCase().includes(k)
          )
        );
      }
      if (activeFilter === 'robotics') {
        return (
          post.tags.some((t) =>
            t.toLowerCase().includes('robot') || t.toLowerCase().includes('ai') || t.toLowerCase().includes('machine')
          ) ||
          post.communityName?.toLowerCase().includes('robot') ||
          post.communityName?.toLowerCase().includes('machine')
        );
      }

      return true;
    });
  }, [posts, searchQuery, activeFilter, showSavedOnly, savedPostIds]);

  const baseDailyTimeLimitMinutes =
    userPlan === 'pro' ? 40 : userPlan === 'plus' ? 30 : 20;
  const FEED_LIMIT = baseDailyTimeLimitMinutes + bonusFeedViews;
  const visiblePosts = filteredPosts.slice(0, FEED_LIMIT);

  return (
    <div
      ref={feedContainerRef}
      data-tab-scroller="feed"
      className={`flex flex-col flex-1 h-full min-h-0 text-slate-900 dark:text-slate-100 overflow-y-auto overflow-x-hidden ${
        !canViewFeed ? 'bg-[#F8FAFC] dark:bg-slate-950' : 'bg-[#F5F8FF] dark:bg-slate-950'
      }`}
    >
      {/* Top App Header - hidden during AI people prompt mode so there are no dashboards on top */}
      {canViewFeed && !isSearchPromptMode && (
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200/75 dark:border-slate-800 shrink-0 font-sans">
          {/* Row 1: Brand Title + Circular Search Control (no notification icon) */}
          <div className="max-w-lg mx-auto px-4 pt-3 pb-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-[13px] bg-[#633BF5] text-white flex items-center justify-center shadow-sm shadow-indigo-500/25 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="font-sans text-[21px] font-bold text-slate-950 dark:text-white leading-tight tracking-[-0.02em] truncate">
                Seeds
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowSearchBar((prev) => {
                    const next = !prev;
                    if (next) {
                      window.setTimeout(() => searchInputRef.current?.focus({ preventScroll: true }), 40);
                    } else {
                      setIsSearchPromptMode(false);
                      if (!searchQuery.trim()) {
                        setSearchQuery('');
                      }
                    }
                    return next;
                  });
                }}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  showSearchBar || searchQuery.trim()
                    ? 'bg-[#EFE9FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300'
                    : 'bg-[#F1F5F9] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                }`}
                title="Search posts, topics, or people"
                aria-label="Search Seeds"
              >
                <Search className="w-[18px] h-[18px] stroke-[2]" />
              </button>
            </div>
          </div>

          {/* Smooth Expandable Search Input (only shown when Search icon is toggled or query active) */}
          {(showSearchBar || searchQuery.trim().length > 0) && (
            <div className="max-w-lg mx-auto px-4 pb-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-search-bar-font="13"
                  placeholder="Search posts, topics, or people..."
                  className="w-full h-11 pl-10 pr-[76px] font-sans text-[13px] placeholder:text-[13px] font-normal tracking-normal bg-[#F4F6F9] dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 placeholder-slate-400 rounded-full border border-slate-200/80 dark:border-slate-700/80 focus:outline-none focus:border-[#633BF5] focus:bg-white dark:focus:bg-slate-900 transition-colors"
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setShowSearchBar(false);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    aria-label="Close search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <PeoplePromptToggleButton
                    onClick={() => setIsSearchPromptMode(true)}
                    className="rounded-full"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Row 2: Uniform Category Filter Pill Bars with Pale Slate Underline Below Selected Item */}
          <div className="max-w-lg mx-auto relative mb-1">
            <div
              ref={filterStripRef}
              className="relative flex items-center gap-2 px-4 pt-0.5 pb-1 overflow-x-auto no-scrollbar"
            >
              {FILTER_TAGS.map((filter) => {
                const isActive = activeFilter === filter.id && !showSavedOnly;
                return (
                  <button
                    key={filter.id}
                    ref={(el) => {
                      filterButtonRefs.current[filter.id] = el;
                    }}
                    type="button"
                    onClick={() => {
                      setShowSavedOnly(false);
                      setActiveFilter(filter.id);
                    }}
                    className="relative pb-2 shrink-0 cursor-pointer group"
                  >
                    <span
                      className={`block px-3.5 py-1.5 rounded-full font-sans text-[13.5px] leading-snug whitespace-nowrap transition-colors bg-[#F1F5F9] group-hover:bg-slate-200/80 dark:bg-slate-800/90 dark:group-hover:bg-slate-700 ${
                        isActive
                          ? 'text-slate-900 dark:text-white font-semibold'
                          : 'text-slate-700 dark:text-slate-300 font-medium'
                      }`}
                    >
                      {filter.label}
                    </span>
                    {isActive && (
                      <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] rounded-full bg-slate-400/80 dark:bg-slate-400/70" />
                    )}
                  </button>
                );
              })}
              <div className="w-4 shrink-0" aria-hidden="true" />
            </div>
            {/* Subtle right fade cue for horizontal scroll */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-l from-white dark:from-slate-900 via-white/75 dark:via-slate-900/75 to-transparent"
            />
          </div>

          {/* Row 3: Rounded-Pill Inline Composer Strip */}
          <div className="max-w-lg mx-auto px-4 pt-0.5 pb-3.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateToProfile?.()}
              className="relative shrink-0 cursor-pointer group"
              title="Open your profile"
            >
              <img
                src={CURRENT_USER.avatar}
                alt={CURRENT_USER.name}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-200/90 dark:ring-slate-700 group-hover:ring-[#633BF5]/50 transition-all"
              />
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute -bottom-0.5 -right-0.5"
              />
            </button>

            <button
              type="button"
              onClick={() => setCreateModalMode('post')}
              className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800/90 hover:bg-slate-200/75 dark:hover:bg-slate-700/90 text-left font-sans text-[14.5px] font-normal text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer truncate"
            >
              Share a win, topic, or story...
            </button>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setCreateModalMode('photo')}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#633BF5] dark:hover:text-violet-400 transition-colors cursor-pointer"
                title="Add Photo"
                aria-label="Add Photo"
              >
                <ImageIcon className="w-[19px] h-[19px] stroke-[1.75]" />
              </button>
              <button
                type="button"
                onClick={() => setCreateModalMode('video')}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                title="Add Video"
                aria-label="Add Video"
              >
                <Video className="w-[19px] h-[19px] stroke-[1.75]" />
              </button>
            </div>
          </div>

          {/* Active Saved Posts Filter Strip */}
          {showSavedOnly && (
            <div className="max-w-lg mx-auto px-4 py-1.5 bg-[#F7F4FF] dark:bg-violet-950/40 border-t border-violet-100 dark:border-violet-900/50 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#5B21B6] dark:text-violet-300 tabular-nums">
                Saved Posts ({filteredPosts.length})
              </span>
              <button
                type="button"
                onClick={() => setShowSavedOnly(false)}
                className="font-bold text-[#633BF5] dark:text-violet-300 hover:underline cursor-pointer"
              >
                Back to For You
              </button>
            </div>
          )}
        </div>
      )}

      {/* Feed Stream */}
      {!canViewFeed ? (
        <div className="max-w-lg mx-auto w-full px-2 pt-14 pb-6 flex-1 flex items-center justify-center">
          <div className="w-full bg-white dark:bg-slate-900 rounded-[26px] border border-slate-200/80 dark:border-slate-800 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.08)] dark:shadow-2xl px-7 py-9 text-center flex flex-col items-center">
            {/* Custom Checklist + Plus Badge Illustration */}
            <div className="mb-4 select-none" aria-hidden="true">
              <svg
                width="84"
                height="84"
                viewBox="0 0 96 96"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-[84px] h-[84px]"
              >
                {/* Playful sparkle accent ticks top-right */}
                <path
                  d="M73 16L76.5 8.5"
                  stroke="#9D78FF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M80 22L86.5 18.5"
                  stroke="#9D78FF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                {/* Tilted checklist card */}
                <g transform="rotate(-7 46 48)">
                  <rect
                    x="18"
                    y="15"
                    width="52"
                    height="62"
                    rx="11"
                    className="fill-[#F5F2FF] dark:fill-[#210F63]/80 stroke-[#DDD0FF] dark:stroke-[#4724C7]/80"
                    strokeWidth="2.4"
                  />

                  {/* Row 1 */}
                  <path
                    d="M27 32L30 35L35 28.5"
                    stroke="#633BF5"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="40"
                    y="30"
                    width="22"
                    height="4.4"
                    rx="2.2"
                    className="fill-[#C4ADFF] dark:fill-[#744DF8]/50"
                  />

                  {/* Row 2 */}
                  <path
                    d="M27 45.5L30 48.5L35 42"
                    stroke="#633BF5"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="40"
                    y="43.5"
                    width="19"
                    height="4.4"
                    rx="2.2"
                    className="fill-[#C4ADFF] dark:fill-[#744DF8]/50"
                  />

                  {/* Row 3 */}
                  <path
                    d="M27 59L30 62L35 55.5"
                    stroke="#633BF5"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="40"
                    y="57"
                    width="14"
                    height="4.4"
                    rx="2.2"
                    className="fill-[#C4ADFF] dark:fill-[#744DF8]/50"
                  />
                </g>

                {/* Bottom-right circular Discover purple Plus badge */}
                <circle cx="67" cy="67" r="14.5" fill="#633BF5" />
                <path
                  d="M67 60.5V73.5M60.5 67H73.5"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <h3 className="text-[19px] font-bold font-sans text-slate-900 dark:text-white leading-snug">
              Join a{' '}
              <span className="bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] dark:from-[#9D78FF] dark:to-[#C4ADFF] bg-clip-text text-transparent">
                nest
              </span>{' '}
              first
            </h3>

            <p className="mt-2 text-[13.5px] font-sans font-normal text-slate-500 dark:text-slate-400 leading-[1.55] max-w-[245px]">
              Join or create a nest to unlock your Seeds.
            </p>

            {onNavigateToHome && (
              <button
                type="button"
                onClick={onNavigateToHome}
                className="mt-5.5 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white font-sans text-[13.5px] font-semibold whitespace-nowrap shadow-[0_8px_20px_rgba(91,60,245,0.28)] transition-all active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{hasPrompted ? 'Join Nests' : 'Explore Nests'}</span>
              </button>
            )}
          </div>
        </div>
      ) : isSearchPromptMode ? (
        <div className="max-w-lg mx-auto w-full px-4 pt-3.5 pb-6 flex-1 animate-in fade-in duration-150">
          <PeoplePromptPanel
            onExitPromptMode={() => setIsSearchPromptMode(false)}
            onSelectPerson={(person) => setSelectedProfile(resolvePromptPersonProfile(person))}
            onStartDirectMessage={
              onStartDirectChatWithUser
                ? (member) =>
                    onStartDirectChatWithUser({
                      id: member.id,
                      name: member.name,
                      avatar: member.avatar,
                      status: 'online',
                    })
                : undefined
            }
            userPlan={userPlan}
            onUnlockPlan={onUnlockPlan}
          />
        </div>
      ) : (
      <div className="w-full">
        <div className="max-w-lg mx-auto w-full px-2 pt-3.5 pb-10 space-y-4">
        {/* Posts List */}
        {filteredPosts.length === 0 ? (
          <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {showSavedOnly ? 'No saved posts yet.' : 'No posts found for this filter.'}
            </p>
            <p className="text-xs text-slate-400">
              {showSavedOnly
                ? 'Tap the bookmark icon on any post to save it for later reading.'
                : 'Try selecting "For You" or "Hackathons" to explore community discussions.'}
            </p>
          </div>
        ) : (
          visiblePosts.map((post) => {
            const isMyPost = post.authorId === CURRENT_USER.id;
            const isFollowing = followingAuthorIds.has(post.authorId);
            const isContentExpanded = expandedContentPostIds.has(post.id);
            const isMenuOpen = activeMenuPostId === post.id;
            
            // Comments count: varies between 100 and 300 across posts, all unique
            const displayCommentsCount = post.totalCommentsCount || 100 + post.comments.length;
            
            // Total reactions reflect exact current counts so adding/removing emojis updates immediately
            const totalReactions = Math.max(
              0,
              Object.values(post.reactions).reduce((a, b) => a + (b || 0), 0)
            );

            const userReactionObj = resolvePostReaction(post.userReaction);

            // Long post threshold (more than 220 chars or contains more than 1 paragraph)
            const isLongPost =
              post.content.length > 220 || post.content.split('\n\n').filter((l) => l.trim()).length > 1;

            // Compute truncated preview if not expanded
            let previewText = post.content;
            if (isLongPost && !isContentExpanded) {
              const paragraphs = post.content.split('\n\n').filter((l) => l.trim());
              const firstParagraph = paragraphs[0] || post.content;
              const basePreview =
                firstParagraph.length <= 260
                  ? firstParagraph.trimEnd()
                  : firstParagraph.slice(0, 240).trimEnd();
              previewText = basePreview.replace(/(?:\.\.\.|…)+$/, '');
            }

            return (
              <article
                key={post.id}
                className="relative isolate feed-card-opt bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-visible transition-shadow duration-150 hover:shadow-sm"
              >
                {/* Author & Community Header */}
                <div className="p-4 pb-2 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <img
                      src={post.authorAvatar}
                      alt={post.authorName}
                      loading="lazy"
                      decoding="async"
                      onClick={() => handleOpenProfile(post.authorId, post.authorName, post.authorAvatar, post.authorHeadline)}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5 cursor-pointer hover:ring-2 hover:ring-indigo-400 transition-shadow duration-150"
                      title={`View ${post.authorName}'s Profile`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3
                          onClick={() => handleOpenProfile(post.authorId, post.authorName, post.authorAvatar, post.authorHeadline)}
                          className="text-[15px] font-bold text-slate-900 dark:text-white truncate cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                        >
                          {post.authorName}
                        </h3>

                        {/* Author tag: "· Author" or Follow button */}
                        {isMyPost ? (
                          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                            <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
                              ·
                            </span>
                            <span>Author</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleToggleFollow(post.authorId, post.authorName)}
                            className={`flex items-center gap-1 text-[14px] font-semibold px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                              isFollowing
                                ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                                : 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60'
                            }`}
                          >
                            {isFollowing ? (
                              <>
                                <UserCheck className="w-4 h-4 text-[#334155] dark:text-slate-200" />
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
                                setActiveHashtag(post.communityName!);
                              }}
                              className={`min-w-0 max-w-full px-2 py-0.5 rounded-md font-medium border text-[11.5px] leading-tight truncate hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer ${
                                post.communityColor ||
                                'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700'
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

                  {/* Post Bookmark + Options Menu Dropdown Container */}
                  <div className="relative flex items-center gap-0.5 shrink-0 post-options-dropdown-container">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSavePost(post.id);
                      }}
                      className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                        savedPostIds.has(post.id)
                          ? 'text-[#6C3BF5] dark:text-violet-400'
                          : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                      }`}
                      title={savedPostIds.has(post.id) ? 'Remove bookmark' : 'Save post'}
                      aria-label={savedPostIds.has(post.id) ? 'Remove bookmark' : 'Save post'}
                    >
                      <Bookmark
                        className={`w-[17px] h-[17px] ${
                          savedPostIds.has(post.id) ? 'fill-[#6C3BF5] dark:fill-violet-400' : ''
                        }`}
                      />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuPostId(isMenuOpen ? null : post.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Post options"
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>

                    {/* Dropdown Menu */}
                    {isMenuOpen && (
                      <>
                        {/* Backdrop to close menu on click outside */}
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setActiveMenuPostId(null)}
                        />
                        <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-30 animate-in fade-in slide-in-from-top-1 duration-150">
                          {/* Delete Post option - ONLY for personal posts */}
                          {isMyPost && (
                            <button
                              onClick={() => {
                                setActiveMenuPostId(null);
                                setPostToDelete(post);
                              }}
                              className="w-full px-3 py-2 text-left text-[13px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center gap-2 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                              <span>Delete Post</span>
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setActiveMenuPostId(null);
                              setShareModalPost(post);
                            }}
                            className="w-full px-3 py-2 text-left text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750 flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <Share2 className="w-4 h-4 text-slate-500" />
                            <span>Share / Repost</span>
                          </button>

                          <button
                            onClick={() => handleCopyPostText(post)}
                            className="w-full px-3 py-2 text-left text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750 flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <Copy className="w-4 h-4 text-slate-500" />
                            <span>Copy Post Text</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Post Content Text with inline "... See more" and "See less" */}
                <div className="px-4 py-2 text-[14px] text-slate-800 dark:text-slate-200 leading-[1.5]">
                  {isLongPost && !isContentExpanded ? (
                    <div className="whitespace-pre-line">
                      <HashtagText
                        text={previewText}
                        onHashtagClick={(tag) => setActiveHashtag(tag)}
                      />
                      <button
                        type="button"
                        onClick={() => toggleExpandContent(post.id)}
                        className="inline p-0 m-0 bg-transparent border-0 text-[14px] font-normal leading-[1.5] text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:underline cursor-pointer select-none transition-colors"
                      >
                        ... See more
                      </button>
                    </div>
                  ) : (
                    <div className="whitespace-pre-line">
                      <HashtagText
                        text={post.content.trimEnd()}
                        onHashtagClick={(tag) => setActiveHashtag(tag)}
                      />
                      {isLongPost && (
                        <>
                          {' '}
                          <button
                            type="button"
                            onClick={() => toggleExpandContent(post.id)}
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
                          setActiveHashtag(t);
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
                      (() => {
                        const url = post.mediaUrl || (post as any).media?.url || '';
                        return (
                          url.startsWith('blob:') ||
                          url.startsWith('data:video/') ||
                          /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)
                        );
                      })() ? (
                        <div className="relative group">
                          <video
                            src={post.mediaUrl || (post as any).media?.url}
                            poster={post.mediaThumbnail}
                            playsInline
                            preload="metadata"
                            controls
                            className="w-full max-h-[380px] object-contain bg-black"
                          />
                          <button
                            onClick={() => setSelectedMediaPost(post)}
                            className="absolute top-3 right-3 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-all cursor-pointer opacity-80 hover:opacity-100"
                            title="Open Fullscreen Theater View"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                          {post.videoDuration && (
                            <span className="absolute bottom-12 left-3 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono pointer-events-none">
                              ▶ {post.videoDuration}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div
                          onClick={() => setSelectedMediaPost(post)}
                          className="relative group cursor-pointer overflow-hidden w-full aspect-[16/10] bg-slate-900"
                        >
                          <img
                            src={post.mediaUrl || (post as any).media?.url}
                            alt="Video preview"
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300 block"
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=80';
                            }}
                          />
                          {/* Play Button Overlay */}
                          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                            <div className="w-14 h-14 rounded-full bg-white/90 text-slate-900 group-hover:scale-110 group-hover:bg-white transition-transform duration-150 shadow-xl flex items-center justify-center pl-1">
                              <Play className="w-6 h-6 fill-current text-indigo-600" />
                            </div>
                          </div>
                          {/* Duration Badge & HD Video Tag */}
                          <div className="absolute bottom-3 left-3 flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-md bg-black/80 text-white text-[11px] font-mono font-medium flex items-center gap-1.5 shadow-md">
                              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                              <span>▶ {post.videoDuration || '0:48'}</span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-200 border border-indigo-700/50 text-[10px] font-bold uppercase tracking-wider shadow-md">
                              HD Video
                            </span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMediaPost(post);
                            }}
                            className="absolute top-3 right-3 p-2 rounded-lg bg-black/65 hover:bg-black/85 text-white transition-opacity cursor-pointer opacity-80 hover:opacity-100"
                            title="Open Fullscreen Theater View"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                        </div>
                      )
                    ) : (
                      <div
                        onClick={() => setSelectedMediaPost(post)}
                        className="relative group cursor-pointer overflow-hidden w-full aspect-[16/10] bg-slate-900"
                      >
                        <img
                          src={post.mediaUrl || (post as any).media?.url}
                          alt="Post media"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300 block"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=80';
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

                {/* Reactions Count & Summary */}
                <div className="px-4 py-2 flex items-center justify-between text-[12.5px] text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-1">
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
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {totalReactions}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 text-[12.5px]">
                    <button
                      onClick={() => setCommentsModalPost(post)}
                      className="hover:underline hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer font-medium"
                    >
                      {displayCommentsCount} comments
                    </button>
                    <span>•</span>
                    <span>{post.sharesCount} reposts</span>
                  </div>
                </div>

                {/* Action Bar (Celebrate/Like, Comment, Share) */}
                <div className="px-3 py-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80">
                  {/* Reaction Button with Floating Tray + More Emojis Picker */}
                  <PostReactionControl
                    currentReaction={post.userReaction}
                    onSelectReaction={(key) => handleToggleReaction(post.id, key)}
                  />

                  {/* Comment Button -> Opens Dedicated Comments Interface */}
                  <button
                    onClick={() => setCommentsModalPost(post)}
                    className="flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-[#633BF5] dark:text-[#9D78FF]" />
                    <span>Comment</span>
                  </button>

                  {/* Share / Repost Button */}
                  <button
                    onClick={() => setShareModalPost(post)}
                    className="flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>

              </article>
            );
          })
        )}

        {/* Daily Limit Reached Panel at Bottom of Seeds */}
        {!showSavedOnly && visiblePosts.length > 0 && (
          <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-50/95 via-white to-purple-50/95 dark:from-slate-900 dark:via-slate-850 dark:to-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/70 shadow-lg text-center space-y-4 my-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-600/20">
              <Crown className="w-6 h-6 fill-white" />
            </div>

            <div className="space-y-2.5 max-w-md mx-auto">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-100/80 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-[13.5px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>
                  6-Hour Limit Reached · {FEED_LIMIT}/{FEED_LIMIT} mins used
                </span>
              </div>

              <h3 className="text-[17.5px] font-extrabold text-slate-900 dark:text-white font-display leading-snug">
                {`You've used your ${FEED_LIMIT} minutes for this 6-hour cycle`}
              </h3>

              <p className="text-[13px] text-slate-500 dark:text-slate-400 italic leading-[1.6] px-1">
                {userPlan === 'pro' ? (
                  <>
                    You&apos;ve reached your{' '}
                    <span className="font-semibold not-italic text-slate-700 dark:text-slate-200">
                      Cronium Pro ({FEED_LIMIT} minutes / 6 hours)
                    </span>{' '}
                    allowance. Earn extra time via Milestones or continue chatting in your nests.
                  </>
                ) : userPlan === 'plus' ? (
                  <>
                    Expand your Seeds time to{' '}
                    <span className="font-semibold not-italic text-slate-700 dark:text-slate-200">
                      40 minutes / 6 hours
                    </span>{' '}
                    with Cronium Pro, plus unlimited connections and zero ads.
                  </>
                ) : (
                  <>
                    Expand your Seeds time to{' '}
                    <span className="font-semibold not-italic text-slate-700 dark:text-slate-200">
                      30 minutes / 6 hours
                    </span>{' '}
                    with Cronium Plus, or{' '}
                    <span className="font-semibold not-italic text-slate-700 dark:text-slate-200">
                      40 minutes / 6 hours
                    </span>{' '}
                    with Cronium Pro.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-col items-center justify-center gap-2.5 pt-1">
              {userPlan !== 'pro' && (
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(true)}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-indigo-600 to-violet-600 hover:from-amber-600 hover:to-violet-700 text-white font-bold text-[13.5px] flex items-center gap-2 shadow-md shadow-indigo-600/30 transition-all cursor-pointer active:scale-95"
                >
                  <Crown className="w-4 h-4 fill-white" />
                  <span>{userPlan === 'plus' ? 'Upgrade to Cronium Pro' : 'Upgrade Plan'}</span>
                </button>
              )}

              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {userPlan === 'pro'
                  ? 'Pro Seeds time resets in'
                  : userPlan === 'plus'
                  ? 'Plus Seeds time resets in'
                  : 'Free Seeds time resets in'}{' '}
                {resetCountdown}
              </p>

              {/* Secondary Action Text Links (Milestones unlock + Jump to Servers & DMs) */}
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => setShowMilestonesModal(true)}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline cursor-pointer transition-colors"
                >
                  Earn +10 mins via Milestones
                </button>
                {onNavigateToServers && (
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                )}
                {onNavigateToServers && (
                  <button
                    type="button"
                    onClick={onNavigateToServers}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline cursor-pointer transition-colors"
                  >
                    Jump to Nests →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
      )}

      {/* Delete Confirmation Modal */}
      {postToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-sm p-5 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Delete this post?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This post will be permanently removed from your network feed.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
              "{postToDelete.content}"
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setPostToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeletePost}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share / Repost Modal */}
      <SharePostModal
        post={shareModalPost}
        onClose={() => {
          setShareModalPost(null);
          setRepostThoughts('');
        }}
        onRepost={(post, thoughts) => handleExecuteRepost(post, thoughts)}
        onCopyLink={(post) => handleCopyPostLink(post)}
      />

      {/* Fullscreen Lightbox Media Viewer Modal */}
      {selectedMediaPost && (
        <MediaViewerModal
          post={selectedMediaPost}
          isOpen={!!selectedMediaPost}
          onClose={() => setSelectedMediaPost(null)}
        />
      )}

      {/* Dedicated Post Comments Modal Interface */}
      {commentsModalPost && (
        <PostCommentsModal
          post={commentsModalPost}
          isOpen={!!commentsModalPost}
          onClose={() => setCommentsModalPost(null)}
          onAddComment={handleAddCommentFromModal}
          onToggleCommentLike={handleToggleCommentLike}
          onToggleCommentReaction={handleToggleCommentReaction}
          onToggleReplyLike={handleToggleReplyLike}
          onToggleReplyReaction={handleToggleReplyReaction}
          onDeleteComment={handleDeleteComment}
          onDeleteReply={handleDeleteReply}
          onViewProfile={handleOpenProfile}
        />
      )}

      {/* Executive / Member Profile Modal */}
      {selectedProfile && (
        <UserProfileModal
          profile={selectedProfile}
          isOpen={!!selectedProfile}
          onClose={() => setSelectedProfile(null)}
          isFollowing={followingAuthorIds.has(selectedProfile.id)}
          onToggleFollow={handleToggleFollow}
          onStartDirectMessage={(member) => {
            setSelectedProfile(null);
            setCommentsModalPost(null);
            onStartDirectChatWithUser?.({
              id: member.id,
              name: member.name,
              avatar: member.avatar,
              status: 'online',
              customStatus: member.role || 'Community Member',
            });
          }}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[80]"
        />
      )}

      {/* LinkedIn-Style Hashtag Topic Page */}
      <HashtagPageView
        initialHashtag={activeHashtag}
        allPosts={posts}
        onClose={() => setActiveHashtag(null)}
        onStartPostWithTag={(tag) => {
          setCreatePostInitialTag(tag);
          setCreateModalMode('post');
        }}
        onStartDirectChatWithUser={onStartDirectChatWithUser}
        userPlan={userPlan}
        onUnlockPlan={onUnlockPlan}
      />

      {/* Create Post / Photo / Video / Story Modal */}
      <CreatePostModal
        isOpen={createModalMode !== null}
        initialMode={createModalMode || 'post'}
        initialTag={createPostInitialTag}
        onClose={() => {
          setCreateModalMode(null);
          setCreatePostInitialTag(null);
        }}
        onPublishPost={(newPost) => {
          setCreatePostInitialTag(null);
          handlePublishNewPost(newPost);
        }}
      />

      {/* Premium Upgrade Modal */}
      {showUpgradeModal && (
        <PremiumUnlockModal
          isOpen={showUpgradeModal}
          onClose={() => setShowUpgradeModal(false)}
          onUnlock={(plan) => {
            if (onUnlockPlan && plan) {
              onUnlockPlan(plan);
            }
            setShowUpgradeModal(false);
            setToastMessage(
              plan === 'pro'
                ? 'Cronium Pro Active: Seeds up to 40 minutes / 6 hours!'
                : plan === 'plus'
                ? 'Cronium Plus Active: Up to 30 minutes Seeds time / 6 hours!'
                : 'Free tier Active: Only 20 minutes Seeds time / 6 hours'
            );
            setTimeout(() => setToastMessage(null), 1000);
          }}
          currentPlan={userPlan}
          initialPlanTab="plus"
        />
      )}

      {/* Milestones Unlock Modal (Earn extra feed minutes via simple Milestones) */}
      {showMilestonesModal && (
        <GamificationDashboard
          isModal
          mode="feed"
          userPlan={userPlan}
          onOpenSubscription={() => {
            setShowMilestonesModal(false);
            setShowUpgradeModal(true);
          }}
          onClose={() => setShowMilestonesModal(false)}
          onNavigateToProfile={onNavigateToProfile}
          onNavigateToFeed={() => setShowMilestonesModal(false)}
          onNavigateToServers={onNavigateToServers}
          onFeedViewsUnlocked={(minutes) => {
            setBonusFeedViews(minutes);
            if (minutes > 0) {
              setShowMilestonesModal(false);
              showToast(`Unlocked +${minutes} extra feed minutes via Milestones!`);
            }
          }}
        />
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-semibold shadow-xl border border-white/10 dark:border-slate-800 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

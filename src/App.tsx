/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import {
  Home,
  LayoutGrid,
  Heart,
  User as UserIcon,
  MessageSquare,
  Lock,
  Smartphone,
  Laptop,
  Moon,
  Sun,
  ShieldCheck,
  WifiOff,
  Bell,
  Sparkles,
  Maximize2,
  RefreshCw,
  X,
  ExternalLink,
  Share2,
  Calendar,
  CheckCircle2,
  GitBranch,
  ArrowLeft,
} from 'lucide-react';

import { Community, DirectChat, Message, User, UserPlan, ServerMember } from './types';
import {
  CURRENT_USER,
  INITIAL_COMMUNITIES,
  INITIAL_DIRECT_CHATS,
  INITIAL_MESSAGES_MAP,
  resolveGenderMatchedAvatar,
  earthSpaceAvatar,
} from './data/mockData';
import {
  InAppNotificationPayload,
  NotificationTargetAction,
  NotificationTargetTab,
  notificationService,
} from './services/notifications';
import { syncService } from './services/sync';
import { getDeterministicChatTimestamps } from './utils/chatTimestamps';
import { gamificationService } from './utils/gamificationService';
import { followService } from './utils/followService';
import { resetPromptHistoryToDefault } from './data/promptHistoryData';

import { HomeScreen } from './components/HomeScreen';
import { CommunitiesScreen } from './components/CommunitiesScreen';
import { ServersScreen } from './components/ServersScreen';
import { ChatView, resetSessionServerIcebreakers } from './components/ChatView';
import { ServerView, resetSessionServerChannelUsage } from './components/ServerView';
import { ProfileScreen, resetSessionProfileStore } from './components/ProfileScreen';
import { SocialFeedScreen } from './components/SocialFeedScreen';
import { TripleScreenPreview } from './components/TripleScreenPreview';
import { PrototypeFlowBoard } from './components/PrototypeFlowBoard';
import { NavigationBar } from './components/NavigationBar';
import { BiometricModal } from './components/BiometricModal';
import { DeviceSyncModal } from './components/DeviceSyncModal';
import { NotificationToast } from './components/NotificationToast';
import { CroniumLogo } from './components/CroniumLogo';
import { getAllCandidateServers, ensureUniqueServers } from './utils/serverMatcher';
import { useProfileSync } from './contexts/ProfileSyncContext';
import { fetchConversations, openDirectConversation, sendMessage as sendServerMessage } from './api/messages';
import { subscribe as subscribeRealtime } from './api/realtime';
import { startRewardsSync, stopRewardsSync } from './api/rewards';
import { fetchNotifications, isServerNotification, markNotificationsRead, toInAppNotification } from './api/notifications';
import { bootstrapNests, fetchNestMemberships, isStorableNestId, joinNest, leaveNest } from './api/nests';
import { relativeTime, errorMessage } from './api/client';
import { isAccountUserId } from './utils/followService';
import { reportError } from './components/ErrorToast';

type NavTab = 'home' | 'communities' | 'servers' | 'feed' | 'profile';
type ViewMode = 'interactive' | 'triple-mockup' | 'prototype-flow';

export function App() {
  const {
    profile: syncedProfile,
    updateProfile: updateSyncedProfile,
    resetProfileToDefaults,
    signOutAndReset,
    account,
  } = useProfileSync();
  const [sessionResetKey, setSessionResetKey] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [visitedTabs, setVisitedTabs] = useState<Set<NavTab>>(() => new Set<NavTab>(['home']));
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const v = params.get('view');
      if (v === 'prototype-flow') return v;
    } catch {
      // ignore URL parsing errors
    }
    return 'interactive';
  });

  useEffect(() => {
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  // Conversation & Server Navigation
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeCommunityId, setActiveCommunityId] = useState<string | null>(null);

  // Modals & Overlays
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showDeviceSyncModal, setShowDeviceSyncModal] = useState<boolean>(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState<boolean>(false);
  const [feedClickCounter, setFeedClickCounter] = useState<number>(0);
  const [tabResetCounters, setTabResetCounters] = useState<{
    home: number;
    servers: number;
    feed: number;
    profile: number;
  }>({
    home: 0,
    servers: 0,
    feed: 0,
    profile: 0,
  });
  const feedInSubViewRef = useRef<boolean>(false);

  // Per-tab persistent scroll & DOM container refs so switching features preserves exact position
  const tabPaneRefs = useRef<Partial<Record<NavTab, HTMLDivElement | null>>>({});
  const tabScrollPositionsRef = useRef<Record<string, number>>({
    home: 0,
    servers: 0,
    feed: 0,
    profile: 0,
  });
  const subviewScrollPositionsRef = useRef<Record<string, number>>({});

  // Deep-link focus states triggered when clicking a notification
  const [serverChannelTarget, setServerChannelTarget] = useState<{
    nonce: number;
    channelId?: string;
  } | null>(null);
  const [eventsDeepLink, setEventsDeepLink] = useState<{
    nonce: number;
    eventId?: string;
  } | null>(null);
  const [feedNotificationFocus, setFeedNotificationFocus] = useState<{
    nonce: number;
    postId?: string;
    openComments?: boolean;
  } | null>(null);
  const [profileNotificationFocus, setProfileNotificationFocus] = useState<{
    nonce: number;
    action?: 'earn-nests' | 'subscription' | 'addons' | 'profile-insights';
  } | null>(null);

  // Dynamic In-App Notifications subscribed to notificationService
  // Starts empty on initialization; populated dynamically via unlock triggers, incoming messages, subscriptions, and events
  const [notifications, setNotifications] = useState<{
    id: string;
    title: string;
    text: string;
    time: string;
    avatar?: string;
    chatId?: string;
    communityId?: string;
    channelId?: string;
    postId?: string;
    eventId?: string;
    targetTab?: NotificationTargetTab;
    targetAction?: NotificationTargetAction;
    type?: 'comment' | 'event' | 'message' | 'system';
    isRead?: boolean;
  }[]>([]);

  useEffect(() => {
    const unsubscribe = notificationService.subscribe((item) => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setNotifications((prev) => {
        // Strict deduplication: ensure each notification shows only once
        const isDuplicate = prev.some((n) => {
          if (item.id && n.id === item.id) return true;
          const sameTitle = n.title.trim().toLowerCase() === item.title.trim().toLowerCase();
          const sameBody = n.text.trim().toLowerCase() === item.body.trim().toLowerCase();
          if (sameTitle && sameBody) return true;
          // For server join notifications, never duplicate for the same server
          if (item.title.toLowerCase().startsWith('joined ') && sameTitle) return true;
          // For milestone feature unlock alerts, show only once
          if (item.title.toLowerCase().includes('features unlocked') && sameTitle) return true;
          // For subscription tier upgrades, show only once per plan
          if (item.title.toLowerCase().includes('subscription') && sameTitle) return true;
          return false;
        });

        if (isDuplicate) {
          return prev;
        }

        return [
          {
            id: item.id || `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            title: item.title,
            text: item.body,
            time: timeStr,
            avatar: item.avatar,
            chatId: item.chatId,
            communityId: item.communityId,
            channelId: item.channelId,
            postId: item.postId,
            eventId: item.eventId,
            targetTab: item.targetTab,
            targetAction: item.targetAction,
            type: item.type || 'system',
            isRead: false,
          },
          ...prev,
        ];
      });
    });

    return () => unsubscribe();
  }, []);

  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  /** Saves read marks for notifications that came from the server. */
  const saveNotificationsRead = useCallback((ids?: string[]) => {
    const serverIds = ids?.filter(isServerNotification);
    if (serverIds && serverIds.length === 0) return;
    markNotificationsRead(serverIds).catch(() => undefined);
  }, []);

  // Theme & Network states
  // Ensure consistent screen aesthetic across all smartphones and shared links:
  // Default to light mode (false). Do NOT inherit OS prefers-color-scheme automatically.
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const themeParam = urlParams.get('theme');
        if (themeParam === 'light') return false;
        if (themeParam === 'dark') return true;
      } catch {
        // Ignore malformed URL query strings
      }
      return syncedProfile.darkMode;
    }
    return false;
  });

  useEffect(() => {
    setDarkMode(syncedProfile.darkMode);
  }, [syncedProfile.darkMode]);

  const handleToggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    void updateSyncedProfile({ darkMode: next });
  };

  const resetAppInteractionState = () => {
    try {
      const PRESERVED_ON_RESET = new Set([
        'cronium_device_id_v1',
        'cronium_state_reset_epoch',
      ]);
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('cronium_') && !PRESERVED_ON_RESET.has(key)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // ignore restricted storage environments
    }

    // Reset all in-memory session stores back to default state
    syncService.resetSessionCaches();
    resetPromptHistoryToDefault();
    gamificationService.resetToOriginalState();
    followService.reset();
    resetSessionProfileStore();
    resetSessionServerChannelUsage();
    resetSessionServerIcebreakers();

    // Reset all app navigation, overlays, and session data back to initial first-open Home state
    tabScrollPositionsRef.current = {
      home: 0,
      servers: 0,
      feed: 0,
      profile: 0,
    };
    subviewScrollPositionsRef.current = {};
    serverReturnTabRef.current = 'servers';
    chatReturnRef.current = { tab: 'servers', communityId: null };
    previousTabRef.current = 'home';

    setActiveChatId(null);
    setActiveCommunityId(null);
    setIsLocked(false);
    setShowDeviceSyncModal(false);
    setShowNotificationsModal(false);
    setFeedClickCounter(0);
    setNotifications([]);
    setDarkMode(false);
    setIsOfflineMode(false);
    setCommunities(
      ensureUniqueServers(
        getAllCandidateServers(
          INITIAL_COMMUNITIES,
          ['Machine Learning', 'Space'],
          ['Photography', 'Chess'],
          ['Build an AI Startup', 'Find Hackathon Team']
        )
      )
    );
    setDirectChats([]);
    setConnectedUserIds([]);
    setHasPrompted(false);
    setUserPrompts({ interests: [], hobbies: [], goals: [] });
    setUserPlan('free');
    setServerInitialCollapsed(true);
    setVisitedTabs(new Set<NavTab>(['home']));
    setActiveTab('home');
    setSessionResetKey((prev) => prev + 1);
  };

  const handleResetToDefaults = () => {
    void resetProfileToDefaults();
    resetAppInteractionState();
  };

  const handleSignOut = () => {
    void signOutAndReset();
    resetAppInteractionState();
  };

  const handleShareApp = async () => {
    const publicOrigin = window.location.origin.replace('://ais-dev-', '://ais-pre-');
    const shareUrl = publicOrigin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Cronium - Community & Encrypted Messaging',
          text: 'Check out Cronium!',
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore
    }
  };

  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);

  // App Data State
  const [communities, setCommunities] = useState<Community[]>(() =>
    ensureUniqueServers(
      getAllCandidateServers(
        INITIAL_COMMUNITIES,
        ['Machine Learning', 'Space'],
        ['Photography', 'Chess'],
        ['Build an AI Startup', 'Find Hackathon Team']
      )
    )
  );
  const activeCommunity = communities.find((c) => c.id === activeCommunityId) || null;
  const communitiesRef = useRef(communities);
  communitiesRef.current = communities;

  // ---- Joined nests are saved with the account ----
  useEffect(() => {
    if (!account?.id) return;
    let cancelled = false;
    (async () => {
      try {
        let state = await fetchNestMemberships();
        if (!state.initialized) {
          // First sign-in: keep the nests the app starts with.
          state = await bootstrapNests(
            communitiesRef.current.filter((c) => c.joined && isStorableNestId(c.id))
          );
        }
        if (cancelled) return;
        const saved = new Map(state.nests.map((n) => [n.key, n]));
        setCommunities((prev) => {
          const known = new Set(prev.map((c) => c.id));
          const updated = prev.map((c) => {
            if (!isStorableNestId(c.id)) return c;
            const joined = saved.has(c.id);
            return c.joined === joined ? c : { ...c, joined, isJoined: joined };
          });
          const restored = state.nests
            .filter((n) => !known.has(n.key) && n.data && typeof n.data.name === 'string')
            .map(
              (n) =>
                ({
                  activeMembers: 1,
                  totalMembers: 1,
                  tags: [],
                  description: '',
                  channels: [],
                  avatar: '',
                  ...n.data,
                  id: n.key,
                  joined: true,
                  isJoined: true,
                }) as Community
            );
          return ensureUniqueServers([...restored, ...updated]);
        });
      } catch (err) {
        if (!cancelled) reportError(errorMessage(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [account?.id]);

  /** Saves a join or leave; puts the nest back the way it was if the save fails. */
  const saveNestMembership = useCallback((community: Community, join: boolean) => {
    if (!isStorableNestId(community.id)) return;
    const request = join ? joinNest(community) : leaveNest(community.id);
    request.catch((err) => {
      reportError(`${join ? 'Joining' : 'Leaving'} ${community.name} did not save. ${errorMessage(err)}`);
      setCommunities((prev) =>
        prev.map((c) => (c.id === community.id ? { ...c, joined: !join, isJoined: !join } : c))
      );
    });
  }, []);
  // Direct Messages starts empty until the user clicks Message on someone
  const [directChats, setDirectChats] = useState<DirectChat[]>([]);
  const activeChatIdRef = useRef<string | null>(null);
  const directChatsRef = useRef<DirectChat[]>([]);
  directChatsRef.current = directChats;
  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // ---- Real conversations with other Cronium accounts ----
  // Server conversations are listed first; sample people from the prototype stay below them.
  const refreshConversations = useCallback(async () => {
    try {
      const serverChats = await fetchConversations();
      setDirectChats((prev) => {
        const serverUserIds = new Set(serverChats.map((c) => c.user.id));
        const active = activeChatIdRef.current;
        const merged = serverChats.map((c) =>
          active === c.id || active === c.user.id || active === `chat_${c.user.id}` ? { ...c, unreadCount: 0 } : c
        );
        return [...merged, ...prev.filter((c) => !serverUserIds.has(c.user.id))];
      });
    } catch (err) {
      reportError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    if (!account?.id) return;
    void refreshConversations();
    const offMessage = subscribeRealtime('message', (raw: any) => {
      const conversationId: string | undefined = raw?.conversationId;
      if (!conversationId) return;
      let known = false;
      setDirectChats((prev) => {
        const idx = prev.findIndex((c) => c.id === conversationId);
        if (idx < 0) return prev;
        known = true;
        const chat = prev[idx];
        const active = activeChatIdRef.current;
        const isOpen = active === chat.id || active === chat.user.id || active === `chat_${chat.user.id}`;
        const fromOther = raw.senderId !== account.id;
        const updated: DirectChat = {
          ...chat,
          lastMessage: raw.isDeleted ? 'Message deleted' : raw.text || (raw.attachment ? 'Sent an attachment' : chat.lastMessage),
          lastMessageTime: relativeTime(raw.createdAtIso || new Date().toISOString()),
          unreadCount: fromOther && !isOpen ? (chat.unreadCount || 0) + 1 : chat.unreadCount,
        };
        return [updated, ...prev.filter((_, i) => i !== idx)];
      });
      if (!known) void refreshConversations();
    });
    const offReconnect = subscribeRealtime('reconnect', () => void refreshConversations());
    return () => {
      offMessage();
      offReconnect();
    };
  }, [account?.id, refreshConversations]);

  // Notifications about your own account (followers, reactions, comments, RSVPs) and new direct messages.
  useEffect(() => {
    if (!account?.id) return;
    let cancelled = false;
    const loadSaved = () =>
      fetchNotifications()
        .then(({ notifications: saved }) => {
          if (cancelled) return;
          setNotifications((prev) => {
            const seen = new Set(prev.map((n) => n.id));
            const added = saved
              .filter((n) => !seen.has(n.id))
              .map((n) => {
                const item = toInAppNotification(n);
                return {
                  id: n.id,
                  title: item.title,
                  text: item.body,
                  time: relativeTime(n.createdAt),
                  avatar: item.avatar,
                  postId: item.postId,
                  eventId: item.eventId,
                  targetTab: item.targetTab,
                  targetAction: item.targetAction,
                  type: item.type || 'system',
                  isRead: n.isRead,
                };
              });
            return added.length ? [...prev, ...added] : prev;
          });
        })
        .catch(() => undefined);
    void loadSaved();
    startRewardsSync(reportError).catch((err) => reportError(errorMessage(err)));
    const offNotification = subscribeRealtime('notification', (n: any) => {
      if (n?.id) notificationService.notify(toInAppNotification(n));
    });
    const offMessage = subscribeRealtime('message', (m: any) => {
      if (!m?.conversationId || m.senderId === account.id || m.isDeleted) return;
      const active = activeChatIdRef.current;
      const chat = directChatsRef.current.find((c) => c.id === m.conversationId);
      if (!chat) return; // channel messages and unknown chats don't raise a toast
      if (active === chat.id || active === chat.user.id || active === `chat_${chat.user.id}`) return;
      notificationService.notify({
        id: `dm_${m.id}`,
        title: m.senderName,
        body: m.text || 'Sent you a photo',
        avatar: m.senderAvatar,
        chatId: chat.id,
        type: 'message',
        targetTab: 'servers',
      });
    });
    const offReconnect = subscribeRealtime('reconnect', () => void loadSaved());
    return () => {
      cancelled = true;
      stopRewardsSync();
      offNotification();
      offMessage();
      offReconnect();
    };
  }, [account?.id]);

  // Tracks whether the user has submitted their prompts (used for Feed post gating & Home matched results)
  const [hasPrompted, setHasPrompted] = useState<boolean>(false);
  // User Match Prompts: Interests, Hobbies, Goals from multi-step form
  const [userPrompts, setUserPrompts] = useState<{
    interests: string[];
    hobbies: string[];
    goals: string[];
  }>({
    interests: [],
    hobbies: [],
    goals: [],
  });
  // User Tier Model: Always starts in default Free tier on app mount/refresh (session-only unlocks)
  const [userPlan, setUserPlan] = useState<UserPlan>('free');
  // Full-screen messages by default on server click, except when opening right after joining
  const [serverInitialCollapsed, setServerInitialCollapsed] = useState<boolean>(true);
  const serverReturnTabRef = useRef<NavTab>('servers');
  const chatReturnRef = useRef<{ tab: NavTab; communityId: string | null }>({
    tab: 'servers',
    communityId: null,
  });
  const previousTabRef = useRef<NavTab>('home');

  const navigateToTab = (nextTab: NavTab) => {
    if (nextTab !== activeTab) {
      previousTabRef.current = activeTab;
      captureCurrentScrollPosition(activeTab);
      setActiveTab(nextTab);
    }
  };

  // Sync theme with DOM
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Restore saved scroll position synchronously whenever switching back to a tab or closing a subview,
  // and clear any lingering body scroll lock so navigation can never freeze the viewport.
  useLayoutEffect(() => {
    cancelActiveScrollAnim();
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }

    const pane = tabPaneRefs.current[activeTab];
    if (!pane) return;

    let userInteracted = false;
    const markUserInteracted = () => {
      userInteracted = true;
    };

    const getTargetScroller = (): { el: HTMLElement; targetTop: number } | null => {
      if (activeTab === 'servers' && (activeChatId || activeCommunityId)) {
        const subviewKey = activeChatId ? `chat:${activeChatId}` : `server:${activeCommunityId}`;
        const subScroller = pane.querySelector<HTMLElement>('[data-subview-scroller]');
        const savedSubTop = subviewScrollPositionsRef.current[subviewKey];
        if (subScroller && savedSubTop !== undefined) {
          return { el: subScroller, targetTop: savedSubTop };
        }
        return null;
      }

      const scroller = pane.querySelector<HTMLElement>(`[data-tab-scroller="${activeTab}"]`);
      if (scroller) {
        return { el: scroller, targetTop: tabScrollPositionsRef.current[activeTab] ?? 0 };
      }
      return null;
    };

    const restore = () => {
      if (userInteracted) return;
      const target = getTargetScroller();
      if (target) {
        target.el.scrollTop = target.targetTop;
      }
      const preservedNodes = pane.querySelectorAll<HTMLElement>('[data-preserve-scroll]');
      preservedNodes.forEach((node) => {
        const key = `${activeTab}:${node.dataset.preserveScroll || ''}`;
        const savedTop = subviewScrollPositionsRef.current[key];
        if (savedTop !== undefined) {
          node.scrollTop = savedTop;
        }
      });
    };

    restore();
    pane.addEventListener('touchstart', markUserInteracted, { passive: true, once: true });
    pane.addEventListener('wheel', markUserInteracted, { passive: true, once: true });
    pane.addEventListener('pointerdown', markUserInteracted, { passive: true, once: true });

    const rafId = requestAnimationFrame(restore);
    return () => {
      cancelAnimationFrame(rafId);
      pane.removeEventListener('touchstart', markUserInteracted);
      pane.removeEventListener('wheel', markUserInteracted);
      pane.removeEventListener('pointerdown', markUserInteracted);
    };
  }, [activeTab, activeChatId, activeCommunityId, viewMode]);

  const captureCurrentScrollPosition = (tab: NavTab) => {
    const pane = tabPaneRefs.current[tab];
    if (!pane) return;
    const preservedNodes = pane.querySelectorAll<HTMLElement>('[data-preserve-scroll]');
    preservedNodes.forEach((node) => {
      const key = `${tab}:${node.dataset.preserveScroll || ''}`;
      subviewScrollPositionsRef.current[key] = node.scrollTop;
    });
    if (tab === 'servers' && (activeChatId || activeCommunityId)) {
      const subviewKey = activeChatId ? `chat:${activeChatId}` : `server:${activeCommunityId}`;
      const subScroller = pane.querySelector<HTMLElement>('[data-subview-scroller]');
      if (subScroller) {
        subviewScrollPositionsRef.current[subviewKey] = subScroller.scrollTop;
      }
      return;
    }
    const scroller = pane.querySelector<HTMLElement>(`[data-tab-scroller="${tab}"]`);
    if (scroller) {
      tabScrollPositionsRef.current[tab] = scroller.scrollTop;
    }
  };

  const scrollAnimRafRef = useRef<number | null>(null);
  const scrollAnimCleanupRef = useRef<(() => void) | null>(null);

  const cancelActiveScrollAnim = () => {
    if (scrollAnimRafRef.current !== null) {
      cancelAnimationFrame(scrollAnimRafRef.current);
      scrollAnimRafRef.current = null;
    }
    if (scrollAnimCleanupRef.current) {
      scrollAnimCleanupRef.current();
      scrollAnimCleanupRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cancelActiveScrollAnim();
    };
  }, []);

  const scrollTabToTop = (tab: NavTab) => {
    tabScrollPositionsRef.current[tab] = 0;
    const pane = tabPaneRefs.current[tab];
    const scroller = pane?.querySelector<HTMLElement>(`[data-tab-scroller="${tab}"]`);
    if (!scroller) return;

    cancelActiveScrollAnim();

    const startTop = scroller.scrollTop;
    if (startTop <= 1) {
      scroller.scrollTop = 0;
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      scroller.scrollTop = 0;
      return;
    }

    // Unified cross-device cubic ease-out scroll (identical smooth movement across Home, Servers & DMs, Feed, and Profile on mobile & desktop)
    const duration = Math.min(520, Math.max(320, Math.round(280 + Math.sqrt(startTop) * 3.8)));
    const startTime = performance.now();

    const stopOnUserInput = () => {
      cancelActiveScrollAnim();
    };
    const cleanupListeners = () => {
      scroller.removeEventListener('wheel', stopOnUserInput);
      scroller.removeEventListener('touchstart', stopOnUserInput);
      scroller.removeEventListener('pointerdown', stopOnUserInput);
    };

    scroller.addEventListener('wheel', stopOnUserInput, { passive: true });
    scroller.addEventListener('touchstart', stopOnUserInput, { passive: true });
    scroller.addEventListener('pointerdown', stopOnUserInput, { passive: true });
    scrollAnimCleanupRef.current = cleanupListeners;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      scroller.scrollTop = Math.round(startTop * (1 - eased));
      tabScrollPositionsRef.current[tab] = scroller.scrollTop;

      if (progress < 1) {
        scrollAnimRafRef.current = requestAnimationFrame(step);
      } else {
        scroller.scrollTop = 0;
        tabScrollPositionsRef.current[tab] = 0;
        scrollAnimRafRef.current = null;
        if (scrollAnimCleanupRef.current) {
          scrollAnimCleanupRef.current();
          scrollAnimCleanupRef.current = null;
        }
      }
    };

    scrollAnimRafRef.current = requestAnimationFrame(step);
  };

  const handleTabScrollCapture = (tab: NavTab, e: React.UIEvent<HTMLDivElement>) => {
    if (tab !== activeTab) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.dataset?.tabScroller === tab) {
      if (tab === 'servers' && (activeChatId || activeCommunityId)) return;
      tabScrollPositionsRef.current[tab] = target.scrollTop;
    } else if (tab === 'servers' && target.dataset?.subviewScroller) {
      const subviewKey = activeChatId
        ? `chat:${activeChatId}`
        : activeCommunityId
        ? `server:${activeCommunityId}`
        : target.dataset.subviewScroller;
      subviewScrollPositionsRef.current[subviewKey] = target.scrollTop;
    }
  };

  const triggerTabReset = (tab: NavTab) => {
    if (tab === 'home' || tab === 'servers' || tab === 'feed' || tab === 'profile') {
      setTabResetCounters((prev) => ({
        ...prev,
        [tab]: prev[tab] + 1,
      }));
    }
  };

  const handleSelectNavTab = (tab: NavTab) => {
    // Always close global overlays when selecting a feature icon
    setShowNotificationsModal(false);
    setShowDeviceSyncModal(false);

    if (tab === activeTab) {
      // Clicking the active feature icon returns the user to that feature's main interface and scrolls smoothly to top
      if (tab === 'servers') {
        const wasInSubInterface = Boolean(activeChatId || activeCommunityId);
        if (wasInSubInterface) {
          tabScrollPositionsRef.current.servers = 0;
          setActiveChatId(null);
          setActiveCommunityId(null);
        }
        triggerTabReset('servers');
        requestAnimationFrame(() => {
          scrollTabToTop('servers');
        });
        return;
      }

      if (tab === 'feed') {
        const wasInFeedSubView = feedInSubViewRef.current;
        triggerTabReset('feed');
        if (wasInFeedSubView) {
          requestAnimationFrame(() => {
            scrollTabToTop('feed');
          });
          return;
        }

        const pane = tabPaneRefs.current.feed;
        const scroller = pane?.querySelector<HTMLElement>('[data-tab-scroller="feed"]');
        const currentTop = scroller?.scrollTop ?? 0;

        if (currentTop > 24) {
          // Scroll smoothly from bottom/middle to top with the exact same movement as every other tab
          scrollTabToTop('feed');
        } else {
          // Already at top: fetch a fresh post without disrupting scroll movement
          setFeedClickCounter((prev) => prev + 1);
        }
        return;
      }

      triggerTabReset(tab);
      scrollTabToTop(tab);
      return;
    }

    // Navigating to a feature from another interface: always return the user cleanly to that feature's main screen
    cancelActiveScrollAnim();
    if (tab === 'servers' && (activeChatId || activeCommunityId)) {
      setActiveChatId(null);
      setActiveCommunityId(null);
    }
    triggerTabReset(tab);
    navigateToTab(tab);
  };

  // Handle cross-platform sync bus events
  useEffect(() => {
    const unsubscribe = syncService.subscribe((payload) => {
      if (payload.deviceId === syncService.getDeviceId()) return;
      if (payload.type === 'COMMUNITY_JOINED') {
        const commId = payload.data as string;
        setCommunities((prev) =>
          prev.map((c) => (c.id === commId ? { ...c, joined: true } : c))
        );
      } else if (payload.type === 'COMMUNITY_LEFT') {
        const commId = payload.data as string;
        setCommunities((prev) =>
          prev.map((c) => (c.id === commId ? { ...c, joined: false } : c))
        );
      }
    });

    return () => unsubscribe();
  }, []);

  const handleToggleJoin = (communityId: string, communityData?: Community, forceJoin?: boolean) => {
    // Check whether this action triggers a join notification cleanly outside state updater
    const existingCommunity = communities.find((c) => c.id === communityId) || communityData;
    const willJoin = forceJoin !== undefined ? forceJoin : existingCommunity ? !existingCommunity.joined : true;
    const wasJoined = existingCommunity ? existingCommunity.joined : false;

    if (willJoin && !wasJoined && existingCommunity) {
      setTimeout(() => {
        notificationService.playSentChime();
        notificationService.notify({
          id: `join_${communityId}`,
          title: `Joined ${existingCommunity.name}`,
          body: `You are now a member of ${existingCommunity.name}! Check channels and start messaging.`,
          avatar: existingCommunity.avatar,
          type: 'system',
          communityId,
          targetTab: 'servers',
        });
      }, 0);
    }

    const targetNameLower = existingCommunity?.name.trim().toLowerCase();

    setCommunities((prev) => {
      const exists = prev.find((c) => c.id === communityId);
      if (exists) {
        const next = forceJoin !== undefined ? forceJoin : !exists.joined;
        return ensureUniqueServers(
          prev.map((c) => {
            const matches =
              c.id === communityId ||
              (!next && targetNameLower && c.name.trim().toLowerCase() === targetNameLower);
            if (!matches) return c;
            return {
              ...c,
              joined: next,
              activeMembers: next
                ? Math.min(1000, c.joined ? c.activeMembers : c.activeMembers + 1)
                : (c.joined ? Math.max(0, c.activeMembers - 1) : c.activeMembers),
              totalMembers: Math.min(1000, c.totalMembers || c.membersCount || c.activeMembers || 1),
            };
          })
        );
      } else if (communityData) {
        const next = forceJoin !== undefined ? forceJoin : true;
        return ensureUniqueServers([
          ...prev,
          {
            ...communityData,
            joined: next,
            activeMembers: Math.min(
              1000,
              next ? communityData.activeMembers + 1 : communityData.activeMembers
            ),
            totalMembers: Math.min(
              1000,
              communityData.totalMembers || communityData.membersCount || communityData.activeMembers || 1
            ),
          },
        ]);
      }
      return prev;
    });

    if (!willJoin) {
      if (activeCommunityId === communityId) {
        setActiveCommunityId(null);
        const returnTab = serverReturnTabRef.current;
        serverReturnTabRef.current = 'servers';
        setActiveTab(returnTab);
      }
    } else if (activeCommunityId === communityId) {
      setActiveTab('servers');
    }

    if (existingCommunity && willJoin !== wasJoined) {
      saveNestMembership({ ...existingCommunity, joined: willJoin }, willJoin);
    }

    syncService.broadcast(willJoin ? 'COMMUNITY_JOINED' : 'COMMUNITY_LEFT', communityId);
  };

  const handleOpenChat = (chatId: string) => {
    // Look up by id, user id, or name match in directChats or INITIAL_DIRECT_CHATS
    let target = directChats.find(
      (c) =>
        c.id === chatId ||
        c.user.id === chatId ||
        c.id === `chat_${chatId}` ||
        c.user.name.toLowerCase() === chatId.toLowerCase()
    );

    if (!target) {
      const initialMatch = INITIAL_DIRECT_CHATS.find(
        (c) =>
          c.id === chatId ||
          c.user.id === chatId ||
          c.id === `chat_${chatId}` ||
          c.user.name.toLowerCase() === chatId.toLowerCase()
      );
      if (initialMatch) {
        target = { ...initialMatch, unreadCount: 0 };
        setDirectChats((prev) => [target!, ...prev.filter((c) => c.id !== target!.id)]);
      }
    }

    const resolvedChatId = target ? target.id : chatId;

    // Clear unread count
    setDirectChats((prev) =>
      prev.map((c) => (c.id === resolvedChatId ? { ...c, unreadCount: 0 } : c))
    );
    chatReturnRef.current = { tab: activeTab, communityId: activeCommunityId };
    captureCurrentScrollPosition(activeTab);
    setActiveCommunityId(null);
    setActiveChatId(resolvedChatId);
    setActiveTab('servers');
    if (viewMode === 'triple-mockup') {
      setViewMode('interactive');
    }
  };

  const handleOpenCommunity = (community: Community, justJoined: boolean = false) => {
    // When opening right after joining: show channels (sidebar open, collapsed=false).
    // On regular click: full-screen messages (sidebar collapsed, collapsed=true).
    setServerInitialCollapsed(!justJoined);
    serverReturnTabRef.current = activeTab;
    // Ensure community is preserved and updated with exact title and avatar in communities state
    setCommunities((prev) => {
      const exists = prev.find((c) => c.id === community.id);
      if (!exists) {
        return [...prev, community];
      }
      return prev.map((c) => (c.id === community.id ? { ...c, ...community } : c));
    });
    setActiveChatId(null);
    setActiveCommunityId(community.id);
    captureCurrentScrollPosition(activeTab);
    setActiveTab('servers');
    if (viewMode === 'triple-mockup') {
      setViewMode('interactive');
    }
  };

  const handleCreateAIServer = (
    newCommunity: Community,
    invitedMembers: ServerMember[],
    _inviteNote: string
  ) => {
    const safeNewCommunity: Community = {
      ...newCommunity,
      joined: true,
      isJoined: true,
      activeMembers: Math.min(1000, Math.max(1, newCommunity.activeMembers || 1)),
      totalMembers: Math.min(
        1000,
        Math.max(1, newCommunity.totalMembers || newCommunity.membersCount || newCommunity.activeMembers || 1)
      ),
      membersCount: Math.min(
        1000,
        Math.max(1, newCommunity.membersCount || newCommunity.totalMembers || newCommunity.activeMembers || 1)
      ),
    };
    setCommunities((prev) => ensureUniqueServers([safeNewCommunity, ...prev]));
    saveNestMembership(safeNewCommunity, true);
    setServerInitialCollapsed(false);
    serverReturnTabRef.current = 'servers';
    setActiveChatId(null);
    // Stay on Servers & DMs so the newly created server is immediately visible alongside other servers
    setActiveCommunityId(null);
    captureCurrentScrollPosition(activeTab);
    setActiveTab('servers');
    if (viewMode === 'triple-mockup') {
      setViewMode('interactive');
    }

    window.setTimeout(() => {
      notificationService.playSentChime();
      notificationService.notify({
        id: `ai_create_${newCommunity.id}`,
        title: `Created ${newCommunity.name}`,
        body:
          invitedMembers.length > 0
            ? `Automatically invited ${invitedMembers.length} matched ${
                invitedMembers.length === 1 ? 'member' : 'members'
              } with shared interests, hobbies, and goals.`
            : 'Your new AI nest is ready. Start chatting in #general!',
        avatar: newCommunity.avatar,
        type: 'system',
        communityId: newCommunity.id,
        targetTab: 'servers',
      });
    }, 0);

    syncService.broadcast('COMMUNITY_JOINED', newCommunity.id);
  };

  const handleUpdateCommunity = (communityId: string, updates: Partial<Community>) => {
    setCommunities((prev) =>
      prev.map((c) => (c.id === communityId ? { ...c, ...updates } : c))
    );
    const current = communitiesRef.current.find((c) => c.id === communityId);
    if (current?.joined) saveNestMembership({ ...current, ...updates }, true);
  };

  const handleCloneCommunity = (clonedCommunity: Community) => {
    const safeCloned: Community = {
      ...clonedCommunity,
      joined: true,
      isJoined: true,
      activeMembers: Math.min(1000, Math.max(1, clonedCommunity.activeMembers || 1)),
      totalMembers: Math.min(
        1000,
        Math.max(1, clonedCommunity.totalMembers || clonedCommunity.membersCount || 1)
      ),
      membersCount: Math.min(
        1000,
        Math.max(1, clonedCommunity.membersCount || clonedCommunity.totalMembers || 1)
      ),
    };
    setCommunities((prev) => {
      const unique = ensureUniqueServers([...prev, safeCloned]);
      const created = unique.find((c) => c.id === safeCloned.id);
      const rest = unique.filter((c) => c.id !== safeCloned.id);
      return created ? [created, ...rest] : unique;
    });
    saveNestMembership(safeCloned, true);
    setActiveChatId(null);
    setActiveCommunityId(safeCloned.id);
    setActiveTab('servers');
    if (viewMode === 'triple-mockup') {
      setViewMode('interactive');
    }
    syncService.broadcast('COMMUNITY_JOINED', safeCloned.id);
  };

  const [connectedUserIds, setConnectedUserIds] = useState<string[]>([]);

  const handleToggleConnectMember = (member: ServerMember) => {
    const isAlreadyConnected = connectedUserIds.includes(member.id);
    if (isAlreadyConnected) {
      setConnectedUserIds((prev) => prev.filter((id) => id !== member.id));
    } else {
      setConnectedUserIds((prev) => [...prev, member.id]);
    }
  };

  const handleStartDirectChatWithUser = (user: User, initialGreeting?: string) => {
    setConnectedUserIds((prev) => (prev.includes(user.id) ? prev : [...prev, user.id]));

    // People with a real Cronium account: open the saved conversation; nothing is made up.
    if (isAccountUserId(user.id) && user.id !== account?.id) {
      const existing = directChats.find((c) => c.user.id === user.id);
      const chat: DirectChat = existing
        ? { ...existing, unreadCount: 0 }
        : { id: `chat_${user.id}`, user, lastMessage: '', lastMessageTime: '', unreadCount: 0 };
      setDirectChats((prev) => [chat, ...prev.filter((c) => c.id !== chat.id && c.user.id !== user.id)]);
      const greeting = initialGreeting?.trim();
      if (greeting) {
        openDirectConversation(user.id)
          .then((conversationId) =>
            sendServerMessage(conversationId, { text: greeting, clientId: `quick_${Date.now()}` })
          )
          .then(() => refreshConversations())
          .catch((err) => reportError(`Your message to ${user.name} was not sent. ${errorMessage(err)}`));
      } else if (!existing) {
        void refreshConversations();
      }
      chatReturnRef.current = { tab: activeTab, communityId: activeCommunityId };
      captureCurrentScrollPosition(activeTab);
      setActiveCommunityId(null);
      setActiveChatId(chat.id);
      setActiveTab('servers');
      if (viewMode === 'triple-mockup') setViewMode('interactive');
      return;
    }

    const normalizedName = user.name.trim().toLowerCase();

    // 1. Look for existing conversation in directChats
    let targetChat = directChats.find(
      (c) =>
        c.user.id === user.id ||
        c.id === user.id ||
        c.id === `chat_${user.id}` ||
        c.user.name.trim().toLowerCase() === normalizedName
    );

    const resolvedUserAvatar =
      (user.avatar && user.avatar.trim()) ||
      resolveGenderMatchedAvatar(user.name, user.avatar);
    const normalizedUser: User = {
      ...user,
      avatar: resolvedUserAvatar,
      status: user.status === 'typing' ? 'online' : (user.status || 'online'),
    };

    if (!targetChat) {
      // 2. Look for template in INITIAL_DIRECT_CHATS (e.g., Anna San, Dr. Hiroshi Tanaka, Liam Chen)
      const initialMatch = INITIAL_DIRECT_CHATS.find(
        (c) =>
          c.user.id === user.id ||
          c.id === user.id ||
          c.id === `chat_${user.id}` ||
          c.user.name.trim().toLowerCase() === normalizedName
      );

      if (initialMatch) {
        targetChat = {
          ...initialMatch,
          user: {
            ...initialMatch.user,
            ...normalizedUser,
            avatar:
              resolvedUserAvatar ||
              (initialMatch.user.avatar && initialMatch.user.avatar.trim()) ||
              resolveGenderMatchedAvatar(normalizedUser.name, initialMatch.user.avatar),
          },
          unreadCount: 0,
        };
      } else {
        const newChatId = `chat_${user.id || normalizedName.replace(/[^a-z0-9]/g, '_')}`;
        targetChat = {
          id: newChatId,
          user: normalizedUser,
          lastMessage: 'Following on Cronium mesh',
          lastMessageTime: 'Just now',
          unreadCount: 0,
        };
      }
    } else {
      targetChat = {
        ...targetChat,
        user: {
          ...targetChat.user,
          ...normalizedUser,
          avatar:
            resolvedUserAvatar ||
            (targetChat.user.avatar && targetChat.user.avatar.trim()) ||
            resolveGenderMatchedAvatar(normalizedUser.name, targetChat.user.avatar),
        },
        unreadCount: 0,
      };
    }

    // 3. Check for existing genuine messages (ignore any legacy auto-seeded fake greeting)
    const rawCached = syncService.getCachedMessages(targetChat.id) || [];
    const realCached = rawCached.filter((m) => !m.id.startsWith('msg_conv_1_'));
    const exactInitial = (INITIAL_MESSAGES_MAP[targetChat.id] || []).filter(
      (m) => !m.id.startsWith('msg_conv_1_')
    );
    const trimmedGreeting = initialGreeting?.trim();

    // Deterministically decide whether this person already messaged Jennies first when opening Message (~50%),
    // varying naturally between 1 and 2 starter messages when conversational context exists.
    const buildIncomingFirstMessageIfEligible = (): Message[] => {
      if (exactInitial.length > 0) {
        return exactInitial.slice(0, 2);
      }
      let h = 2166136261;
      for (let i = 0; i < normalizedName.length; i++) {
        h ^= normalizedName.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      const shouldMessageFirst = (h >>> 0) % 2 === 0;
      if (!shouldMessageFirst) return [];

      const roleHint = (normalizedUser.customStatus || normalizedUser.bio || '')
        .replace(/[^\w\s,&/-]+/g, '')
        .trim();
      const firstName = normalizedUser.name.split(' ')[0] || normalizedUser.name;
      const templates = [
        `Hey Jennies! Loved your recent post on Cronium — would be great to catch up when you have a moment.`,
        roleHint
          ? `Hi Jennies! I noticed we share similar interests around ${roleHint.slice(0, 56)}${roleHint.length > 56 ? '…' : ''}. Really glad to connect here!`
          : `Hi Jennies! Really glad we crossed paths on Cronium — what have you been working on lately?`,
        `Hey Jennies, ${firstName} here! I saw your profile and wanted to say hi first.`,
        `Hi Jennies! Saw we share a few communities and thought I'd reach out and say hello.`,
      ];
      const followUpTemplates = [
        `Are you free for a quick chat sometime this week?`,
        `Would love to swap ideas whenever you have a few spare minutes!`,
        `Let me know if you're around — no rush at all.`,
        `Curious what projects you're most excited about right now!`,
      ];
      const openingText = templates[((h >>> 3) % templates.length + templates.length) % templates.length];
      const followUpText =
        followUpTemplates[((h >>> 6) % followUpTemplates.length + followUpTemplates.length) % followUpTemplates.length];
      const messageCount = ((h >>> 5) % 2) === 0 ? 1 : 2;
      const minutesAgo = 10 + ((h >>> 7) % 34);
      const sentAt = new Date(Date.now() - minutesAgo * 60_000);
      const sentTimestamp = sentAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      const starterMessages: Message[] = [
        {
          id: `msg_incoming_first_${targetChat!.id}`,
          chatId: targetChat!.id,
          senderId: targetChat!.user.id,
          senderName: targetChat!.user.name,
          senderAvatar: targetChat!.user.avatar,
          text: openingText,
          timestamp: sentTimestamp,
          createdAt: sentAt.getTime(),
          status: 'read',
          reactions: [],
        },
      ];

      if (messageCount === 2) {
        const followUpAt = new Date(sentAt.getTime() + (2 + ((h >>> 9) % 3)) * 60_000);
        starterMessages.push({
          id: `msg_incoming_second_${targetChat!.id}`,
          chatId: targetChat!.id,
          senderId: targetChat!.user.id,
          senderName: targetChat!.user.name,
          senderAvatar: targetChat!.user.avatar,
          text: followUpText,
          timestamp: followUpAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          createdAt: followUpAt.getTime(),
          status: 'read',
          reactions: [],
        });
      }

      return starterMessages;
    };

    if (trimmedGreeting) {
      // Preserve incoming messages from someone who already messaged the user first,
      // or prior conversation messages, before appending the user's new message.
      const baseMessages =
        realCached.length > 0 ? realCached : buildIncomingFirstMessageIfEligible();
      const nowTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const outgoingMsg: Message = {
        id: `msg_quick_${Date.now()}`,
        chatId: targetChat.id,
        senderId: CURRENT_USER.id,
        senderName: CURRENT_USER.name,
        senderAvatar: CURRENT_USER.avatar,
        text: trimmedGreeting,
        timestamp: nowTime,
        createdAt: Date.now(),
        status: 'sent',
        reactions: [],
      };
      const nextMessages = [...baseMessages, outgoingMsg];
      INITIAL_MESSAGES_MAP[targetChat.id] = nextMessages;
      syncService.saveMessagesToCache(targetChat.id, nextMessages);
      const unlockedConnections = gamificationService.recordMemberMessaged(
        user.id || targetChat.id,
        trimmedGreeting
      );
      if (unlockedConnections) {
        notificationService.notify({
          title: 'Mission Ready to Claim!',
          body: 'You completed "Build Meaningful Connections". Open Earn Nests to claim +1 slot!',
          targetTab: 'profile',
          targetAction: 'earn-nests',
        });
      }
      targetChat = {
        ...targetChat,
        lastMessage: trimmedGreeting,
        lastMessageTime: nowTime,
      };
    } else if (realCached.length > 0) {
      INITIAL_MESSAGES_MAP[targetChat.id] = realCached;
      const lastMsg = realCached[realCached.length - 1];
      if (lastMsg) {
        targetChat.lastMessage = lastMsg.text || targetChat.lastMessage;
        targetChat.lastMessageTime = lastMsg.timestamp;
      }
    } else {
      const incomingStarter = buildIncomingFirstMessageIfEligible();
      INITIAL_MESSAGES_MAP[targetChat.id] = incomingStarter;
      syncService.saveMessagesToCache(targetChat.id, incomingStarter);
      if (incomingStarter.length > 0) {
        const lastMsg = incomingStarter[incomingStarter.length - 1];
        targetChat.lastMessage = lastMsg.text || targetChat.lastMessage;
        targetChat.lastMessageTime = lastMsg.timestamp;
      }
    }

    // 4. Update directChats state so this exact individual appears in Direct Messages
    setDirectChats((prev) => {
      const filtered = prev.filter(
        (c) =>
          c.id !== targetChat!.id &&
          c.user.id !== targetChat!.user.id &&
          c.user.name.trim().toLowerCase() !== normalizedName
      );
      return [targetChat!, ...filtered];
    });

    // 5. Open conversational chat directly and remember exact return location
    chatReturnRef.current = { tab: activeTab, communityId: activeCommunityId };
    captureCurrentScrollPosition(activeTab);
    setActiveCommunityId(null);
    setActiveChatId(targetChat.id);
    setActiveTab('servers');
    if (viewMode === 'triple-mockup') {
      setViewMode('interactive');
    }
  };

  const handleFindCommunities = (
    _selectedInterests: string[],
    promptDetails?: { interests: string[]; hobbies: string[]; goals: string[] },
    isSilentOrOptions?: boolean | { silent?: boolean }
  ) => {
    const isSilent = typeof isSilentOrOptions === 'boolean' ? isSilentOrOptions : isSilentOrOptions?.silent ?? false;
    if (promptDetails) {
      setUserPrompts(promptDetails);
      // Ensure all custom candidate servers for user prompts are merged into communities state
      setCommunities((prev) => {
        const candidates = getAllCandidateServers(
          prev,
          promptDetails.interests,
          promptDetails.hobbies,
          promptDetails.goals
        );
        const merged: Community[] = [];
        const seen = new Set<string>();
        // Always keep user-created and already-joined servers first so they stay visible in Servers & DMs
        prev.forEach((existing) => {
          if ((existing.joined || existing.id.startsWith('comm_ai_')) && !seen.has(existing.id)) {
            seen.add(existing.id);
            merged.push(existing);
          }
        });
        candidates.forEach((candidate) => {
          const existing = prev.find((p) => p.id === candidate.id);
          const item = existing || candidate;
          if (!seen.has(item.id)) {
            seen.add(item.id);
            merged.push(item);
          }
        });
        return ensureUniqueServers(merged);
      });
    }
    // Matched communities appear directly as part of the Home feature after prompt
    setActiveTab('home');
    setHasPrompted(true);

    // Silent while typing in prompt and during prompts 1 & 2; sound plays ONLY after sending the last prompt (the third prompt only)
    if (!isSilent) {
      notificationService.playSentChime();
      notificationService.notify({
        id: 'unlock_servers_and_dms',
        title: 'New Features Unlocked',
        body: 'Nests and Executive Profile are now unlocked!',
        type: 'system',
        targetTab: 'servers',
      });
    }
  };

  const handleUnlockPlan = (plan: UserPlan) => {
    setUserPlan(plan);
    const planName = plan === 'pro' ? 'Cronium Pro' : plan === 'plus' ? 'Cronium Plus' : 'Free tier';
    notificationService.notify({
      id: `subscription_${plan}`,
      title: 'Subscription Unlocked',
      body: `You are now subscribed to ${planName}. Enjoy expanded access!`,
      type: 'system',
      targetTab: 'profile',
      targetAction: 'subscription',
    });
  };

  const handleTriggerTestPush = () => {
    if (directChats.length > 0) {
      const friend = directChats[0];
      notificationService.notify({
        title: friend.user.name,
        body: "Hey Jennies! The new voice translator demo is ready whenever you want to try it.",
        avatar: friend.user.avatar,
        chatId: friend.id,
        type: 'message',
        targetTab: 'servers',
      });
    } else {
      notificationService.notify({
        title: 'Beyond Earth Explorers',
        body: 'Fresh night-sky photos and stargazing notes are up in the community!',
        avatar: earthSpaceAvatar,
        targetTab: 'servers',
      });
    }
  };

  const handleOpenNotification = (
    notif: Partial<InAppNotificationPayload> & { title?: string; text?: string; body?: string }
  ) => {
    const titleLower = (notif.title || '').trim().toLowerCase();
    const bodyLower = (notif.body || notif.text || '').trim().toLowerCase();
    const nonce = Date.now();

    if (viewMode !== 'interactive') {
      setViewMode('interactive');
    }

    // 1. Direct message notification -> open exact direct chat
    if (notif.chatId) {
      handleOpenChat(notif.chatId);
      return;
    }

    // 2. Nest / Community notification -> open exact nest (and channel if provided)
    if (notif.communityId) {
      const targetCommunity = communities.find((c) => c.id === notif.communityId);
      if (targetCommunity) {
        if (notif.channelId) {
          setServerChannelTarget({ nonce, channelId: notif.channelId });
        }
        handleOpenCommunity(targetCommunity);
        return;
      }
    }

    // 3. Event notification -> switch to Nests and open Events modal (and exact event detail if provided)
    if (notif.targetAction === 'events' || notif.type === 'event') {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('servers');
      setEventsDeepLink({ nonce, eventId: notif.eventId });
      return;
    }

    // 4. Feed / Seeds comment or post notification -> switch to Seeds and focus exact post/comments
    if (notif.targetAction === 'post-comments' || notif.type === 'comment' || notif.postId) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('feed');
      setFeedNotificationFocus({
        nonce,
        postId: notif.postId,
        openComments: notif.targetAction === 'post-comments' || notif.type === 'comment',
      });
      return;
    }

    // 5. Profile deep-link actions (Earn Nests, Subscription, Mini-Dashboards, Profile Insights)
    if (
      notif.targetAction === 'earn-nests' ||
      notif.targetAction === 'subscription' ||
      notif.targetAction === 'addons' ||
      notif.targetAction === 'profile-insights'
    ) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('profile');
      setProfileNotificationFocus({ nonce, action: notif.targetAction });
      return;
    }

    // 6. Explicit target tab bar
    if (notif.targetTab) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab(notif.targetTab);
      return;
    }

    // 7. Intelligent fallback matching by notification content
    const matchedCommunity = communities.find(
      (c) =>
        titleLower.includes(c.name.toLowerCase()) ||
        bodyLower.includes(c.name.toLowerCase())
    );
    if (matchedCommunity && !titleLower.startsWith('left ')) {
      handleOpenCommunity(matchedCommunity);
      return;
    }

    if (
      titleLower.includes('mission ready') ||
      titleLower.includes('nest slot') ||
      bodyLower.includes('earn nests')
    ) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('profile');
      setProfileNotificationFocus({ nonce, action: 'earn-nests' });
      return;
    }

    if (titleLower.includes('mini-dashboard')) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('profile');
      setProfileNotificationFocus({ nonce, action: 'addons' });
      return;
    }

    if (titleLower.includes('subscription') || titleLower.includes('custom plan')) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('profile');
      setProfileNotificationFocus({ nonce, action: 'subscription' });
      return;
    }

    if (titleLower.includes('event') || bodyLower.includes('rsvp')) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('servers');
      setEventsDeepLink({ nonce });
      return;
    }

    if (titleLower.includes('seeds') || titleLower.includes('post') || bodyLower.includes('seeds')) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('feed');
      return;
    }

    if (titleLower.includes('profile')) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('profile');
      return;
    }

    if (
      titleLower.includes('nest') ||
      titleLower.includes('message') ||
      titleLower.includes('chat') ||
      titleLower.includes('features unlocked')
    ) {
      setActiveChatId(null);
      setActiveCommunityId(null);
      navigateToTab('servers');
      return;
    }

    setActiveChatId(null);
    setActiveCommunityId(null);
    navigateToTab('home');
  };

  // Find active chat details - check both chat.id and user.id as fallback, plus INITIAL_DIRECT_CHATS fallback
  const activeChat =
    directChats.find(
      (c) => c.id === activeChatId || c.user.id === activeChatId || `chat_${c.user.id}` === activeChatId
    ) ||
    INITIAL_DIRECT_CHATS.find((c) => c.id === activeChatId || c.user.id === activeChatId);

  return (
    <div className="h-full w-full max-w-full min-h-0 bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 overflow-hidden overflow-x-hidden">
      {/* Interactive Push Notification Toast */}
      <NotificationToast
        key={`toast-${sessionResetKey}`}
        onSelectChat={handleOpenChat}
        onSelectNotification={handleOpenNotification}
      />

      {/* Top Application Utility Bar (shown only on spacious desktop/tablet viewports) */}
      <header className="cronium-desktop-header bg-white/98 dark:bg-slate-900/98 border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-4 py-2 items-center justify-between gap-2 sticky top-0 z-30 shadow-xs shrink-0">
        {/* Brand Lockup */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <CroniumLogo variant="app-icon" className="w-6 h-6 rounded-lg shadow-2xs" />
            <span className="font-extrabold text-base sm:text-lg tracking-tight font-display text-slate-900 dark:text-white">
              Cronium
            </span>
          </div>
        </div>

        {/* View Switcher: Interactive App vs Prototype Flow */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl shrink-0">
          <button
            onClick={() => setViewMode('interactive')}
            className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              viewMode === 'interactive'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            title="Interactive App"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Interactive App</span>
          </button>
          <button
            onClick={() => {
              captureCurrentScrollPosition(activeTab);
              setViewMode('prototype-flow');
            }}
            className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              viewMode === 'prototype-flow'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            title="All-Screen Prototype Flow & Dev Handoff"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Prototype Flow</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Dark Mode Switcher */}
          <button
            onClick={handleToggleDarkMode}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            title="Toggle Dark / Light theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </header>

      {/* Main View Area */}
      <main className="flex-1 flex flex-col overflow-hidden min-h-0">
        {viewMode === 'prototype-flow' ? (
          /* All-Screen Interactive Prototype Flow Board & Dev Mode Inspector */
          <PrototypeFlowBoard
            onOpenLiveScreen={(tab) => {
              setActiveTab(tab);
              setActiveChatId(null);
              setActiveCommunityId(null);
              setViewMode('interactive');
            }}
          />
        ) : viewMode === 'triple-mockup' ? (
          /* Triple Device Mockup matching user's uploaded reference image */
          <TripleScreenPreview
            communities={communities}
            directChats={directChats}
            onFindCommunities={handleFindCommunities}
            onSelectCommunity={handleOpenCommunity}
            onSelectChat={handleOpenChat}
            onOpenDirectChat={handleStartDirectChatWithUser}
            onToggleJoin={handleToggleJoin}
            onFocusScreen={(tab) => {
              setActiveTab(tab);
              setViewMode('interactive');
            }}
            onOpenNotifications={() => setShowNotificationsModal(true)}
            userInterests={userPrompts.interests}
            userHobbies={userPrompts.hobbies}
            userGoals={userPrompts.goals}
            userPlan={userPlan}
            onUnlockPlan={handleUnlockPlan}
          />
        ) : (
          /* Live Interactive App View — fluid full-bleed on phones/compact screens, centered frame on desktop/tablet */
          <div className="cronium-device-stage flex-1 w-full max-w-full overflow-x-hidden flex justify-center h-full min-h-0">
            <div className="cronium-device-shell bg-white dark:bg-slate-950 overflow-hidden flex flex-col relative ring-1 ring-slate-400/25 min-h-0">
              {/* View Container */}
              <div className="flex-1 overflow-hidden relative flex flex-col min-h-0">
                {/* Active Feature Screen - all 4 primary tabs stay mounted to preserve exact state & scroll position */}
                <div className="flex-1 overflow-hidden relative min-h-0">
                  <div className="h-full w-full overflow-hidden relative flex flex-col min-h-0">
                    {/* Home Tab Pane */}
                    <div
                      ref={(el) => {
                        tabPaneRefs.current.home = el;
                      }}
                      aria-hidden={activeTab !== 'home'}
                      onScrollCapture={(e) => handleTabScrollCapture('home', e)}
                      className={
                        activeTab === 'home'
                          ? 'h-full w-full flex flex-col min-h-0'
                          : 'hidden'
                      }
                    >
                      <HomeScreen
                        key={`home-${sessionResetKey}`}
                        communities={communities}
                        onToggleJoin={handleToggleJoin}
                        onOpenCommunity={handleOpenCommunity}
                        onNavigateToServers={() => {
                          setActiveChatId(null);
                          setActiveCommunityId(null);
                          triggerTabReset('servers');
                          navigateToTab('servers');
                        }}
                        onNavigateToFeed={() => navigateToTab('feed')}
                        onNavigateToProfile={() => navigateToTab('profile')}
                        onFindCommunities={handleFindCommunities}
                        onOpenNotifications={() => setShowNotificationsModal(true)}
                        unreadNotificationsCount={unreadNotificationsCount}
                        hasPrompted={hasPrompted}
                        savedInterests={userPrompts.interests}
                        savedHobbies={userPrompts.hobbies}
                        savedGoals={userPrompts.goals}
                        userPlan={userPlan}
                        onUnlockPlan={handleUnlockPlan}
                        resetTrigger={tabResetCounters.home}
                      />
                    </div>

                    {/* Communities Tab Pane (legacy route if activated) */}
                    {activeTab === 'communities' && (
                      <div className="h-full w-full flex flex-col min-h-0">
                        <CommunitiesScreen
                          communities={communities}
                          onSelectCommunity={handleOpenCommunity}
                          onToggleJoin={handleToggleJoin}
                          userPlan={userPlan}
                          onUnlockPlan={handleUnlockPlan}
                        />
                      </div>
                    )}

                    {/* Servers & DMs Tab Pane (mounted on first visit, hidden via display:none when inactive to avoid WebKit stacked scroll-layer locks) */}
                    {(visitedTabs.has('servers') || activeTab === 'servers') && (
                      <div
                        ref={(el) => {
                          tabPaneRefs.current.servers = el;
                        }}
                        aria-hidden={activeTab !== 'servers'}
                        onScrollCapture={(e) => handleTabScrollCapture('servers', e)}
                        className={
                          activeTab === 'servers'
                            ? 'h-full w-full flex flex-col min-h-0'
                            : 'hidden'
                        }
                      >
                        <div
                          aria-hidden={Boolean(activeChat || activeCommunity)}
                          className={
                            !activeChat && !activeCommunity
                              ? 'h-full w-full flex flex-col min-h-0'
                              : 'hidden'
                          }
                        >
                          <ServersScreen
                            communities={communities}
                            directChats={directChats}
                            onSelectCommunity={handleOpenCommunity}
                            onSelectChat={handleOpenChat}
                            onOpenDirectChat={handleStartDirectChatWithUser}
                            onSeeAllCommunities={() => navigateToTab('home')}
                            onSeeAllMessages={() => navigateToTab('servers')}
                            onToggleJoin={handleToggleJoin}
                            onCreateServer={handleCreateAIServer}
                            userInterests={userPrompts.interests}
                            userHobbies={userPrompts.hobbies}
                            userGoals={userPrompts.goals}
                            hasPrompted={hasPrompted}
                            userPlan={userPlan}
                            onUnlockPlan={handleUnlockPlan}
                            onNavigateToHome={() => navigateToTab('home')}
                            resetTrigger={tabResetCounters.servers}
                            eventsDeepLink={eventsDeepLink}
                          />
                        </div>

                        {activeChat ? (
                          <div className="h-full w-full flex flex-col min-h-0">
                            <ChatView
                              chatId={activeChat.id}
                              chatTitle={activeChat.user.name}
                              chatAvatar={activeChat.user.avatar}
                              contactUser={activeChat.user}
                              initialMessages={INITIAL_MESSAGES_MAP[activeChat.id] || []}
                              onBack={() => {
                                const target = chatReturnRef.current;
                                chatReturnRef.current = { tab: 'servers', communityId: null };
                                setActiveChatId(null);
                                if (target.communityId) {
                                  setActiveCommunityId(target.communityId);
                                }
                                setActiveTab(target.tab);
                              }}
                              onLeaveChat={() => {
                                const target = chatReturnRef.current;
                                chatReturnRef.current = { tab: 'servers', communityId: null };
                                setDirectChats((prev) => prev.filter((c) => c.id !== activeChat.id));
                                setActiveChatId(null);
                                if (target.communityId) {
                                  setActiveCommunityId(target.communityId);
                                }
                                setActiveTab(target.tab);
                              }}
                              isOfflineMode={isOfflineMode}
                              onOpenDirectChat={handleStartDirectChatWithUser}
                              userPlan={userPlan}
                              onUnlockPlan={handleUnlockPlan}
                            />
                          </div>
                        ) : activeCommunity ? (
                          <div className="h-full w-full flex flex-col min-h-0">
                            <ServerView
                              community={activeCommunity}
                              initialCollapsed={serverInitialCollapsed}
                              isActiveView={activeTab === 'servers'}
                              onBack={() => {
                                setActiveCommunityId(null);
                                const returnTab = serverReturnTabRef.current;
                                serverReturnTabRef.current = 'servers';
                                setActiveTab(returnTab);
                              }}
                              onOpenDirectChat={(user, initialGreeting) => {
                                handleStartDirectChatWithUser(user, initialGreeting);
                              }}
                              onToggleJoin={handleToggleJoin}
                              onUpdateCommunity={handleUpdateCommunity}
                              onCloneCommunity={handleCloneCommunity}
                              isOfflineMode={isOfflineMode}
                              connectedUserIds={connectedUserIds}
                              onToggleConnect={handleToggleConnectMember}
                              userPlan={userPlan}
                              onUnlockPlan={handleUnlockPlan}
                              targetChannelId={serverChannelTarget?.channelId}
                              targetChannelNonce={serverChannelTarget?.nonce}
                            />
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* Feed Tab Pane */}
                    {(visitedTabs.has('feed') || activeTab === 'feed') && (
                      <div
                        ref={(el) => {
                          tabPaneRefs.current.feed = el;
                        }}
                        aria-hidden={activeTab !== 'feed'}
                        onScrollCapture={(e) => handleTabScrollCapture('feed', e)}
                        className={
                          activeTab === 'feed'
                            ? 'h-full w-full flex flex-col min-h-0'
                            : 'hidden'
                        }
                      >
                        <SocialFeedScreen
                          feedClickCounter={feedClickCounter}
                          onNavigateToProfile={() => navigateToTab('profile')}
                          onNavigateToHome={() => navigateToTab('home')}
                          onNavigateToServers={() => {
                            setActiveChatId(null);
                            setActiveCommunityId(null);
                            triggerTabReset('servers');
                            navigateToTab('servers');
                          }}
                          onStartDirectChatWithUser={handleStartDirectChatWithUser}
                          hasPrompted={hasPrompted}
                          hasJoinedServer={communities.some((c) => c.joined)}
                          userPlan={userPlan}
                          onUnlockPlan={handleUnlockPlan}
                          isActiveView={activeTab === 'feed'}
                          resetTrigger={tabResetCounters.feed}
                          onSubViewChange={(inSubView) => {
                            feedInSubViewRef.current = inSubView;
                          }}
                          notificationFocus={feedNotificationFocus}
                        />
                      </div>
                    )}

                    {/* Profile Tab Pane */}
                    {(visitedTabs.has('profile') || activeTab === 'profile') && (
                      <div
                        ref={(el) => {
                          tabPaneRefs.current.profile = el;
                        }}
                        aria-hidden={activeTab !== 'profile'}
                        onScrollCapture={(e) => handleTabScrollCapture('profile', e)}
                        className={
                          activeTab === 'profile'
                            ? 'h-full w-full flex flex-col min-h-0'
                            : 'hidden'
                        }
                      >
                        <ProfileScreen
                          darkMode={darkMode}
                          onToggleDarkMode={handleToggleDarkMode}
                          onLockApp={() => setIsLocked(true)}
                          onResetToDefaults={handleResetToDefaults}
                          onSignOut={handleSignOut}
                          onOpenDeviceSync={() => setShowDeviceSyncModal(true)}
                          isOfflineMode={isOfflineMode}
                          onToggleOfflineMode={() => setIsOfflineMode(!isOfflineMode)}
                          onTriggerTestPush={handleTriggerTestPush}
                          userPlan={userPlan}
                          onUnlockPlan={handleUnlockPlan}
                          communities={communities}
                          connectedUserIds={connectedUserIds}
                          onStartDirectChatWithUser={handleStartDirectChatWithUser}
                          onNavigateToFeed={() => navigateToTab('feed')}
                          onNavigateToServers={() => {
                            setActiveChatId(null);
                            setActiveCommunityId(null);
                            triggerTabReset('servers');
                            navigateToTab('servers');
                          }}
                          onOpenCommunity={handleOpenCommunity}
                          onBack={() => navigateToTab(previousTabRef.current)}
                          resetTrigger={tabResetCounters.profile}
                          notificationFocus={profileNotificationFocus}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Navigation Bar docked at the bottom of the screen across all features */}
                <NavigationBar
                  activeTab={activeTab}
                  onSelectTab={handleSelectNavTab}
                  hasPrompted={hasPrompted}
                  directChats={directChats}
                />
              </div>

              {/* Bottom Home indicator for desktop/tablet simulator */}
              <div className="cronium-device-home-bar h-4 bg-white dark:bg-slate-950 items-center justify-center shrink-0 z-20">
                <div className="w-28 h-1 bg-slate-900 dark:bg-slate-300 rounded-full" />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Biometric Authentication Lock Screen */}
      <BiometricModal
        isOpen={isLocked}
        onSuccess={() => setIsLocked(false)}
        title="Biometric Screen Lock"
        subtitle="Verify your Face ID, Touch ID, or PIN code to resume secure session"
        canDismiss={false}
      />

      {/* Device Sync Modal */}
      <DeviceSyncModal
        isOpen={showDeviceSyncModal}
        onClose={() => setShowDeviceSyncModal(false)}
      />

      {/* Notifications Drawer */}
      {showNotificationsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => setShowNotificationsModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] bg-white dark:bg-slate-900 rounded-[28px] p-6 shadow-2xl border border-slate-200/80 dark:border-slate-800 text-left flex flex-col max-h-[88vh] min-h-[380px]"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 shrink-0 gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowNotificationsModal(false)}
                  className="w-10 h-10 rounded-xl bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Back"
                >
                  <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
                </button>
                <div className="w-10 h-10 rounded-full bg-[#F2EFFF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-400 flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[18px] font-bold text-slate-950 dark:text-white font-display leading-tight truncate">
                    Notifications
                  </h3>
                  <p className="text-[13px] text-slate-400 dark:text-slate-400 mt-0.5">
                    {unreadNotificationsCount} unread
                  </p>
                </div>
              </div>
              {unreadNotificationsCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                    saveNotificationsRead();
                  }}
                  className="text-[13.5px] text-[#633BF5] dark:text-violet-400 font-semibold hover:underline px-2 py-1 rounded-lg cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="py-4 space-y-3 overflow-y-auto flex-1 pr-0.5">
              {notifications.length === 0 ? (
                <div className="text-center py-12 px-4 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#F2EFFF] dark:bg-violet-950/50 text-[#633BF5] dark:text-violet-400 flex items-center justify-center mb-3.5 shadow-inner">
                    <Bell className="w-8 h-8 text-[#633BF5] dark:text-violet-400 stroke-[1.6]" />
                  </div>
                  <h4 className="text-[16px] font-bold text-slate-800 dark:text-slate-100 font-display">
                    No notifications yet
                  </h4>
                  <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-1.5 max-w-[300px] leading-relaxed">
                    You'll see alerts here when you unlock new features, join nests, receive messages, or participate in events.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2 justify-center">
                    <span className="text-[12px] px-2.5 py-1 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                      ✨ Unlocks
                    </span>
                    <span className="text-[12px] px-2.5 py-1 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                      💬 Messages
                    </span>
                    <span className="text-[12px] px-2.5 py-1 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                      👑 Subscriptions
                    </span>
                    <span className="text-[12px] px-2.5 py-1 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                      📅 Events
                    </span>
                  </div>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setNotifications((prev) =>
                        prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
                      );
                      if (!n.isRead) saveNotificationsRead([n.id]);
                      setShowNotificationsModal(false);
                      handleOpenNotification(n);
                    }}
                    className={`px-4 py-4 rounded-[20px] transition-all cursor-pointer relative ${
                      !n.isRead
                        ? 'bg-[#EFF3F8] hover:bg-[#E4EBF3] dark:bg-slate-800/90 dark:hover:bg-slate-800'
                        : 'bg-[#F8FAFC] hover:bg-[#EFF3F8] dark:bg-slate-800/45 dark:hover:bg-slate-800/75'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="shrink-0 mt-0.5">
                        {n.avatar ? (
                          <img
                            src={n.avatar}
                            alt={n.title}
                            className="w-11 h-11 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[#ECE8FF] dark:bg-violet-950/75 text-[#633BF5] dark:text-violet-400 flex items-center justify-center">
                            {n.type === 'comment' ? (
                              <MessageSquare className="w-5 h-5 stroke-[1.9]" />
                            ) : n.type === 'event' ? (
                              <Calendar className="w-5 h-5 stroke-[1.9]" />
                            ) : n.type === 'message' ? (
                              <ShieldCheck className="w-5 h-5 stroke-[1.9]" />
                            ) : (
                              <Sparkles className="w-5 h-5 text-[#633BF5] dark:text-violet-400 stroke-[1.9]" />
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[14.5px] font-bold text-slate-950 dark:text-white leading-snug truncate">
                            {n.title}
                          </span>
                          <span className="text-[12.5px] text-slate-400 dark:text-slate-400 tabular-nums shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-[13.5px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-1 leading-relaxed">
                          {n.text}
                        </p>
                      </div>

                      {!n.isRead && (
                        <div className="w-2.5 h-2.5 rounded-full bg-[#633BF5] dark:bg-violet-400 shrink-0 self-center ml-1" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowNotificationsModal(false)}
              className="w-full mt-2 py-3 bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[15px] font-semibold text-slate-900 dark:text-slate-100 rounded-2xl transition-colors shrink-0 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

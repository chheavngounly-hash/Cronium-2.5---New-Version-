import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Users,
  MessageSquare,
  ChevronRight,
  ArrowRight,
  ArrowDown,
  Calendar,
  Sparkles,
  Search,
  X,
  UserPlus,
} from 'lucide-react';
import { Community, DirectChat, UserPlan, ServerMember, User } from '../types';
import { ServerAvatar } from './ServerAvatar';
import { CommunityEventsModal } from './CommunityEventsModal';
import { MemberProfileModal } from './MemberProfileModal';
import { UserProfileModal } from './UserProfileModal';
import { AIGroupCreatorModal } from './AIGroupCreatorModal';
import {
  PeoplePromptPanel,
  PeoplePromptToggleButton,
  PromptPersonCard,
} from './PeoplePromptSearch';
import { ensureUniqueServers } from '../utils/serverMatcher';
import {
  PromptSearchPerson,
  getAllCroniumPeople,
  resolvePromptPersonProfile,
} from '../utils/peoplePromptMatcher';
import { MemberProfileDetail } from '../data/mockMemberProfiles';
import { followService } from '../utils/followService';
import { searchPeople } from '../api/people';
import type { ApiUser } from '../api/types';
import { CURRENT_USER } from '../data/mockData';

interface ServersScreenProps {
  communities: Community[];
  directChats: DirectChat[];
  onSelectCommunity: (community: Community, fromFirstOpenAfterJoin?: boolean) => void;
  onSelectChat: (chatId: string) => void;
  onOpenDirectChat?: (user: User) => void;
  onSeeAllCommunities?: () => void;
  onSeeAllMessages?: () => void;
  onToggleJoin?: (communityId: string, community?: Community, forceJoin?: boolean) => void;
  onCreateServer?: (
    community: Community,
    invitedMembers: ServerMember[],
    inviteNote: string
  ) => void;
  userInterests?: string[];
  userHobbies?: string[];
  userGoals?: string[];
  hasPrompted?: boolean;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  onNavigateToHome?: () => void;
  bottomNav?: React.ReactNode;
  resetTrigger?: number;
  eventsDeepLink?: { nonce: number; eventId?: string } | null;
}

export const ServersScreen: React.FC<ServersScreenProps> = ({
  communities,
  directChats,
  onSelectCommunity,
  onSelectChat,
  onOpenDirectChat,
  onCreateServer,
  userInterests = [],
  userHobbies = [],
  userGoals = [],
  hasPrompted = false,
  userPlan = 'free',
  onUnlockPlan,
  onNavigateToHome,
  resetTrigger,
  eventsDeepLink,
}) => {
  const [showEventsModal, setShowEventsModal] = useState(false);
  const lastEventsDeepLinkNonceRef = useRef<number>(0);

  useEffect(() => {
    if (!eventsDeepLink || eventsDeepLink.nonce === lastEventsDeepLinkNonceRef.current) return;
    lastEventsDeepLinkNonceRef.current = eventsDeepLink.nonce;
    setShowEventsModal(true);
  }, [eventsDeepLink]);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [selectedMemberForProfile, setSelectedMemberForProfile] = useState<ServerMember | null>(null);
  const [selectedPersonProfile, setSelectedPersonProfile] = useState<MemberProfileDetail | null>(null);
  const [followedIds, setFollowedIds] = useState<Set<string>>(() => followService.getFollowingIds());
  const [expandedSkillIds, setExpandedSkillIds] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchPromptMode, setIsSearchPromptMode] = useState(false);
  const lastResetTriggerRef = useRef<number>(resetTrigger ?? 0);

  useEffect(() => {
    return followService.subscribe((ids) => setFollowedIds(ids));
  }, []);

  useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger !== lastResetTriggerRef.current) {
      lastResetTriggerRef.current = resetTrigger;
      setShowEventsModal(false);
      setShowCreateGroupModal(false);
      setSelectedMemberForProfile(null);
      setSelectedPersonProfile(null);
      setSearchQuery('');
      setIsSearchPromptMode(false);
    }
  }, [resetTrigger]);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const directMessagesRef = useRef<HTMLDivElement | null>(null);
  const [showJumpArrow, setShowJumpArrow] = useState(false);
  const lastScrollTopRef = useRef<number>(0);
  const hideArrowTimerRef = useRef<number | null>(null);
  const programmaticScrollTimerRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);

  // ONLY my joined servers should display on Servers & DMs
  const joinedCommunities = useMemo(
    () => ensureUniqueServers(communities.filter((c) => c.joined)),
    [communities]
  );

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();

  // People with real Cronium accounts that match the search (looked up on the server).
  const [accountPeople, setAccountPeople] = useState<ApiUser[]>([]);
  useEffect(() => {
    if (!normalizedSearchQuery) {
      setAccountPeople([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      searchPeople(normalizedSearchQuery)
        .then((users) => {
          if (!cancelled) setAccountPeople(users.filter((u) => u.id !== CURRENT_USER.id));
        })
        .catch(() => {
          // The sample directory still answers; a failed lookup only hides account results.
          if (!cancelled) setAccountPeople([]);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [normalizedSearchQuery]);

  // Full searchable people directory matching the alternative AI-powered prompt + active DM contacts
  const allSearchablePeople = useMemo<PromptSearchPerson[]>(() => {
    const realPeople: PromptSearchPerson[] = accountPeople.map((u) => ({
      id: u.id,
      name: u.name,
      username: `@${u.username}`,
      avatar: u.avatar,
      role: u.headline || 'Cronium member',
      company: u.company || '',
      headline: u.headline || '',
      bio: u.bio || '',
      location: u.location || '',
      skills: u.skills || [],
      communities: [],
      achievements: [],
      status: u.status === 'away' || u.status === 'offline' ? u.status : 'online',
      verified: false,
      openToConnect: true,
    }));
    const basePeople = [...realPeople, ...getAllCroniumPeople()];
    const seenIds = new Set(basePeople.map((p) => p.id));
    const seenNames = new Set(basePeople.map((p) => p.name.trim().toLowerCase()));
    const merged = [...basePeople];

    directChats.forEach((chat) => {
      const nameLower = chat.user.name.trim().toLowerCase();
      if (!seenIds.has(chat.user.id) && !seenNames.has(nameLower)) {
        seenIds.add(chat.user.id);
        seenNames.add(nameLower);
        merged.push({
          id: chat.user.id,
          name: chat.user.name,
          username: `@${nameLower.replace(/[^a-z0-9]+/g, '')}`,
          avatar: chat.user.avatar,
          role: chat.user.customStatus || 'Community Member',
          company: 'Cronium Network',
          headline: chat.user.bio || chat.user.customStatus || '',
          bio: chat.user.bio || '',
          location: 'San Francisco, CA',
          skills: ['Community', 'Product', 'Collaboration'],
          communities: [],
          achievements: [],
          status: chat.user.status === 'typing' ? 'online' : chat.user.status,
          verified: true,
          openToConnect: true,
        });
      }
    });

    return merged;
  }, [directChats, accountPeople]);

  const { matchedPeople, hasDirectNameMatch } = useMemo(() => {
    if (!normalizedSearchQuery) {
      return { matchedPeople: [] as PromptSearchPerson[], hasDirectNameMatch: false };
    }
    const tokens = normalizedSearchQuery.split(/\s+/).filter(Boolean);
    const scored: Array<{ person: PromptSearchPerson; score: number; isNameMatch: boolean }> = [];

    for (const person of allSearchablePeople) {
      const nameLower = person.name.toLowerCase();
      const usernameLower = person.username.toLowerCase();
      const nameWords = nameLower.split(/\s+/).filter(Boolean);
      const isNameMatch = tokens.every(
        (token) => nameLower.includes(token) || usernameLower.includes(token)
      );

      if (isNameMatch) {
        let score = 60;
        if (nameLower === normalizedSearchQuery) score = 120;
        else if (nameLower.startsWith(normalizedSearchQuery)) score = 100;
        else if (nameWords.some((w) => w.startsWith(tokens[0]))) score = 85;
        scored.push({ person, score, isNameMatch: true });
        continue;
      }

      const broadText = [
        person.name,
        person.username,
        person.role,
        person.company,
        person.location,
        ...(person.skills || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (tokens.every((token) => broadText.includes(token))) {
        scored.push({ person, score: 25, isNameMatch: false });
      }
    }

    scored.sort((a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name));
    return {
      matchedPeople: scored.slice(0, 40).map((s) => s.person),
      hasDirectNameMatch: scored.some((s) => s.isNameMatch),
    };
  }, [allSearchablePeople, normalizedSearchQuery]);

  const filteredJoinedCommunities = useMemo(() => {
    if (!normalizedSearchQuery) return joinedCommunities;
    const tokens = normalizedSearchQuery.split(/\s+/).filter(Boolean);
    return joinedCommunities.filter((community) => {
      const searchableText = [
        community.name,
        community.description,
        community.category,
        ...(community.tags || []),
        ...(community.topics || []),
        ...(community.channels || []).flatMap((ch) => [ch.name, ch.topic || '']),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => searchableText.includes(token));
    });
  }, [joinedCommunities, normalizedSearchQuery]);

  const filteredDirectChats = useMemo(() => {
    if (!normalizedSearchQuery) return directChats;
    const tokens = normalizedSearchQuery.split(/\s+/).filter(Boolean);
    return directChats.filter((chat) => {
      const text = [chat.user.name, chat.user.customStatus, chat.lastMessage]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => text.includes(token));
    });
  }, [directChats, normalizedSearchQuery]);

  const handleOpenMessageForPerson = useCallback(
    (member: { id: string; name: string; avatar: string; role?: string }) => {
      const userObj: User = {
        id: member.id,
        name: member.name,
        avatar: member.avatar,
        status: 'online',
        customStatus: member.role,
      };
      if (onOpenDirectChat) {
        onOpenDirectChat(userObj);
      } else {
        const matched = directChats.find(
          (c) =>
            c.user.id === member.id ||
            c.id === member.id ||
            c.id === `chat_${member.id}` ||
            c.user.name.toLowerCase() === member.name.toLowerCase()
        );
        if (matched) {
          onSelectChat(matched.id);
        } else {
          onSelectChat(member.id);
        }
      }
    },
    [directChats, onOpenDirectChat, onSelectChat]
  );

  const clearHideArrowTimer = useCallback(() => {
    if (hideArrowTimerRef.current !== null) {
      window.clearTimeout(hideArrowTimerRef.current);
      hideArrowTimerRef.current = null;
    }
  }, []);

  const scheduleHideArrow = useCallback(() => {
    clearHideArrowTimer();
    hideArrowTimerRef.current = window.setTimeout(() => {
      setShowJumpArrow(false);
      hideArrowTimerRef.current = null;
    }, 1600);
  }, [clearHideArrowTimer]);

  const handleServersScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    const dmSection = directMessagesRef.current;
    if (!container || !dmSection) return;

    const currentTop = container.scrollTop;
    const moved = Math.abs(currentTop - lastScrollTopRef.current) >= 2;
    lastScrollTopRef.current = currentTop;

    if (isProgrammaticScrollRef.current) {
      return;
    }

    const maxScroll = container.scrollHeight - container.clientHeight;
    const canScroll = maxScroll > 24;
    if (!canScroll) {
      clearHideArrowTimer();
      setShowJumpArrow(false);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const dmRect = dmSection.getBoundingClientRect();
    const dmTopInViewport = dmRect.top - containerRect.top;
    const reachedBottom = currentTop >= maxScroll - 24;
    const reachedDmSection = dmTopInViewport <= Math.min(180, container.clientHeight * 0.36);

    // Hide completely once at Direct Messages (no head-up arrow)
    if (reachedDmSection || reachedBottom) {
      clearHideArrowTimer();
      setShowJumpArrow(false);
      return;
    }

    // Only show temporarily while user actively scrolls up or down
    if (moved) {
      setShowJumpArrow(true);
      scheduleHideArrow();
    }
  }, [clearHideArrowTimer, scheduleHideArrow]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      lastScrollTopRef.current = container.scrollTop;
    }
    return () => {
      clearHideArrowTimer();
      if (programmaticScrollTimerRef.current !== null) {
        window.clearTimeout(programmaticScrollTimerRef.current);
        programmaticScrollTimerRef.current = null;
      }
    };
  }, [clearHideArrowTimer]);

  const handleJumpToDirectMessages = () => {
    const container = scrollContainerRef.current;
    const dmSection = directMessagesRef.current;
    if (!container || !dmSection) return;

    clearHideArrowTimer();
    setShowJumpArrow(false);
    isProgrammaticScrollRef.current = true;
    if (programmaticScrollTimerRef.current !== null) {
      window.clearTimeout(programmaticScrollTimerRef.current);
    }
    programmaticScrollTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      if (scrollContainerRef.current) {
        lastScrollTopRef.current = scrollContainerRef.current.scrollTop;
      }
      programmaticScrollTimerRef.current = null;
    }, 650);

    const containerRect = container.getBoundingClientRect();
    const dmRect = dmSection.getBoundingClientRect();
    const targetTop = Math.max(0, container.scrollTop + (dmRect.top - containerRect.top) - 12);
    container.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  return (
    <div className="relative flex flex-col flex-1 h-full min-h-0 overflow-hidden bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div
        ref={scrollContainerRef}
        onScroll={handleServersScroll}
        data-tab-scroller="servers"
        className="flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-y-auto overflow-x-hidden"
      >
      {/* Main Content Area */}
      {isSearchPromptMode ? (
        <div className="max-w-lg mx-auto w-full px-4 pt-3.5 pb-16 flex-1 animate-in fade-in duration-150">
          <PeoplePromptPanel
            limit={120}
            onExitPromptMode={() => setIsSearchPromptMode(false)}
            onStartDirectMessage={(member) => {
              setIsSearchPromptMode(false);
              const userObj: User = {
                id: member.id,
                name: member.name,
                avatar: member.avatar,
                status: 'online',
                customStatus: member.role,
              };
              if (onOpenDirectChat) {
                onOpenDirectChat(userObj);
              } else {
                const matched = directChats.find(
                  (c) =>
                    c.user.id === member.id ||
                    c.id === member.id ||
                    c.id === `chat_${member.id}` ||
                    c.user.name.toLowerCase() === member.name.toLowerCase()
                );
                if (matched) {
                  onSelectChat(matched.id);
                } else {
                  onSelectChat(member.id);
                }
              }
            }}
            userPlan={userPlan}
            onUnlockPlan={onUnlockPlan}
          />
        </div>
      ) : (
      <div className="px-2 pb-16 pt-3.5 space-y-4 max-w-lg mx-auto w-full">
        {/* Events & Community Hubs Section */}
        <div className="space-y-3 text-left">
          <div className="flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setShowEventsModal(true)}
              className="h-[44px] px-4 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-sm text-slate-900 dark:text-white font-semibold text-[13.5px] flex items-center justify-center gap-2 transition-all cursor-pointer group active:scale-[0.98] whitespace-nowrap shrink-0"
              title="Explore community events and meetups"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-2xs group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <span className="font-display tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Events
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setShowCreateGroupModal(true)}
              className="h-[44px] px-4 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-sm text-slate-900 dark:text-white font-semibold text-[13.5px] transition-all active:scale-[0.98] cursor-pointer group flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              title="Create an AI-powered nest and auto-invite matched people"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-2xs group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="font-display tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Create Nest
              </span>
            </button>
          </div>

          {/* Real-Time Keyword Search Filter with Feed AI-Powered Search — width matched to Members (effective px-4) */}
          <div className="px-2">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-search-bar-font="13"
                placeholder="Search nests, people, or topics..."
                aria-label="Search nests or people by name"
                className="w-full h-[44px] pl-10 pr-[76px] rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs text-[13px] placeholder:text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] dark:focus:border-indigo-500 focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <PeoplePromptToggleButton
                  onClick={() => setIsSearchPromptMode(true)}
                  className="rounded-full"
                />
              </div>
            </div>
          </div>

          {/* People Results First when searching by person's name or when only people match */}
          {normalizedSearchQuery &&
            matchedPeople.length > 0 &&
            (hasDirectNameMatch || filteredJoinedCommunities.length === 0) && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between px-[17px]">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                    <span className="w-5 h-5 flex items-center justify-center shrink-0">
                      <UserPlus className="w-[17px] h-[17px] text-[#633BF5] dark:text-indigo-400 stroke-[2.1]" />
                    </span>
                    <h2 className="text-[15px] font-bold tracking-tight font-display">
                      People
                    </h2>
                  </div>
                  <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {matchedPeople.length} {matchedPeople.length === 1 ? 'person' : 'people'}
                  </span>
                </div>
                <div className="space-y-3">
                  {matchedPeople.map((person) => (
                    <PromptPersonCard
                      key={person.id}
                      person={person}
                      isFollowing={followedIds.has(person.id)}
                      isSkillsExpanded={Boolean(expandedSkillIds[person.id])}
                      onToggleExpandSkills={() =>
                        setExpandedSkillIds((prev) => ({
                          ...prev,
                          [person.id]: !prev[person.id],
                        }))
                      }
                      onSelectPerson={(p) => setSelectedPersonProfile(resolvePromptPersonProfile(p))}
                      onToggleFollow={(p) => {
                        followService.toggleFollow(p.id, p.name);
                        setFollowedIds(followService.getFollowingIds());
                      }}
                      onMessageClick={(p) =>
                        handleOpenMessageForPerson({
                          id: p.id,
                          name: p.name,
                          avatar: p.avatar,
                          role: p.role,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

          {(!normalizedSearchQuery ||
            filteredJoinedCommunities.length > 0 ||
            (matchedPeople.length === 0 && filteredDirectChats.length === 0)) && (
            <>
              <div className="flex items-center justify-between px-[17px] pt-1">
                <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <span className="w-5 h-5 flex items-center justify-center shrink-0">
                    <Users className="w-[17px] h-[17px] text-[#633BF5] dark:text-indigo-400 stroke-[2.1]" />
                  </span>
                  <h2 className="text-[15px] font-bold tracking-tight font-display">
                    Your Nests
                  </h2>
                </div>
                {normalizedSearchQuery && joinedCommunities.length > 0 && (
                  <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {filteredJoinedCommunities.length} of {joinedCommunities.length}
                  </span>
                )}
              </div>

              {joinedCommunities.length === 0 && !normalizedSearchQuery ? (
                /* Empty State when no servers joined yet */
                <div className="p-5 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3 shadow-2xs">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 pt-0.5">
                    <h3 className="text-[15.5px] font-bold tracking-tight text-slate-900 dark:text-white font-display">
                      No joined nests yet
                    </h3>
                    <p className="text-[13.5px] text-slate-500 dark:text-slate-400 max-w-[265px] mx-auto leading-[1.5]">
                      Submit your interests and let Cronium find the best communities for you.
                    </p>
                  </div>
                  {onNavigateToHome && (
                    <div className="pt-1.5">
                      <button
                        type="button"
                        onClick={onNavigateToHome}
                        className="px-6 py-3 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white font-semibold text-[14px] flex items-center justify-center gap-2.5 mx-auto shadow-[0_8px_20px_rgba(91,60,245,0.28)] transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>Discover Nests for You</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  )}
                </div>
              ) : filteredJoinedCommunities.length === 0 ? (
                /* Empty State when search query has no matches across nests, people, and DMs */
                <div className="p-5 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-2.5 shadow-2xs">
                  <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400 dark:text-slate-500">
                    <Search className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white font-display">
                      No matching nests or people
                    </h3>
                    <p className="text-[13px] text-slate-500 dark:text-slate-400 max-w-[265px] mx-auto leading-[1.5]">
                      Nothing matched &ldquo;{searchQuery.trim()}&rdquo;.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 text-[#633BF5] dark:text-indigo-300 font-semibold text-[13px] transition-colors cursor-pointer"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                /* Joined Servers List - Aligned to Home margins & corners with compact card height */
                <div className="space-y-2.5">
                  {filteredJoinedCommunities.map((community, idx) => (
                    <div
                      key={`${community.id}_${idx}`}
                      onClick={() => onSelectCommunity(community)}
                      className="w-full px-4 py-4 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/70 shadow-2xs hover:shadow-[0_4px_16px_rgba(99,102,241,0.09)] transition-shadow duration-150 flex flex-col gap-2.5 cursor-pointer group text-left active:scale-[0.99]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        {/* Left: Server Icon + Name + Active Members */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <ServerAvatar
                            community={community}
                            size="lg"
                            className="group-hover:scale-102 transition-transform shrink-0"
                          />
                          <div className="min-w-0 flex-1 flex flex-col justify-center">
                            <h3
                              title={community.name}
                              className="text-[15px] font-bold text-black dark:text-white truncate leading-snug"
                            >
                              {community.name}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                              <span className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
                                {Math.min(1000, community.activeMembers)} active members
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Clean Chevron Arrow */}
                        <div className="shrink-0 flex items-center">
                          <ChevronRight className="w-5 h-5 text-[#633BF5] dark:text-indigo-400 stroke-[2.2] group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>

                      {community.tags && community.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto no-scrollbar">
                          {community.tags.slice(0, 3).map((tag, tagIdx) => (
                            <span
                              key={`${tag}_${tagIdx}`}
                              className="px-2.5 py-0.5 rounded-full bg-slate-100/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-[11.5px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* People Results After Nests when searching by topic/keyword that also matches nests */}
          {normalizedSearchQuery &&
            matchedPeople.length > 0 &&
            !hasDirectNameMatch &&
            filteredJoinedCommunities.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between px-[17px]">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                    <span className="w-5 h-5 flex items-center justify-center shrink-0">
                      <UserPlus className="w-[17px] h-[17px] text-[#633BF5] dark:text-indigo-400 stroke-[2.1]" />
                    </span>
                    <h2 className="text-[15px] font-bold tracking-tight font-display">
                      People
                    </h2>
                  </div>
                  <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {matchedPeople.length} {matchedPeople.length === 1 ? 'person' : 'people'}
                  </span>
                </div>
                <div className="space-y-3">
                  {matchedPeople.map((person) => (
                    <PromptPersonCard
                      key={person.id}
                      person={person}
                      isFollowing={followedIds.has(person.id)}
                      isSkillsExpanded={Boolean(expandedSkillIds[person.id])}
                      onToggleExpandSkills={() =>
                        setExpandedSkillIds((prev) => ({
                          ...prev,
                          [person.id]: !prev[person.id],
                        }))
                      }
                      onSelectPerson={(p) => setSelectedPersonProfile(resolvePromptPersonProfile(p))}
                      onToggleFollow={(p) => {
                        followService.toggleFollow(p.id, p.name);
                        setFollowedIds(followService.getFollowingIds());
                      }}
                      onMessageClick={(p) =>
                        handleOpenMessageForPerson({
                          id: p.id,
                          name: p.name,
                          avatar: p.avatar,
                          role: p.role,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}
        </div>

        {/* Direct Messages Section - Aligned to Home margins & corners with enlarged bar */}
        {(!normalizedSearchQuery || filteredDirectChats.length > 0) && (
        <div ref={directMessagesRef} className="space-y-3 text-left pt-1">
          <div className="flex items-center justify-between px-[17px]">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <MessageSquare className="w-[17px] h-[17px] text-[#633BF5] dark:text-indigo-400 stroke-[2.1]" />
              </span>
              <h2 className="text-[15px] font-bold tracking-tight font-display">
                Direct Messages
              </h2>
            </div>
          </div>

          {filteredDirectChats.length === 0 ? (
            <div className="p-5 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-2.5 shadow-2xs">
              <MessageSquare className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-[13.5px] text-slate-500 dark:text-slate-400 leading-[1.55] max-w-[295px] mx-auto">
                No active direct messages. Connect with members and start a chat!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredDirectChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  className="w-full px-4 py-[18px] min-h-[84px] rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/70 shadow-2xs hover:shadow-[0_4px_16px_rgba(99,102,241,0.09)] transition-shadow duration-150 flex items-center justify-between gap-3.5 cursor-pointer group text-left active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMemberForProfile({
                          id: chat.user.id,
                          name: chat.user.name,
                          avatar: chat.user.avatar,
                          status: chat.user.status === 'typing' ? 'online' : chat.user.status,
                          role: chat.user.customStatus || 'Verified Member',
                          company: 'Autonomous Systems & AI Architecture',
                          headline: chat.user.customStatus || 'Cronium Network Member',
                          bio: chat.user.bio || '',
                          location: 'San Francisco, CA',
                          skills: ['Autonomous Agents', 'Systems Engineering', 'P2P Networking'],
                          contributionsCount: 184,
                          joinedDate: 'Joined Sep 2024',
                        });
                      }}
                      className="relative shrink-0 cursor-pointer rounded-full hover:ring-2 hover:ring-indigo-500 transition-shadow focus:outline-hidden"
                      title={`View ${chat.user.name}'s profile`}
                    >
                      <img
                        src={chat.user.avatar}
                        alt={chat.user.name}
                        decoding="async"
                        className="w-11 h-11 rounded-full object-cover border border-slate-200/80 dark:border-slate-800"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 ${
                          chat.user.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-[15px] font-bold text-slate-900 dark:text-white truncate">
                          {chat.user.name}
                        </h4>
                        <span className="text-[11.5px] text-slate-400 font-mono">
                          {chat.lastMessageTime}
                        </span>
                      </div>
                      <p className="text-[13.5px] text-slate-500 dark:text-slate-400 truncate mt-1">
                        {chat.lastMessage}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {chat.unreadCount > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#633BF5] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shadow-2xs">
                        {chat.unreadCount}
                      </span>
                    )}
                    <ChevronRight className="w-4.5 h-4.5 text-slate-400 group-hover:text-[#633BF5] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        )}
      </div>
      )}
      </div>

      {/* Floating Temporary Down Arrow (Appears only while scrolling above Direct Messages) */}
      <button
        type="button"
        onClick={handleJumpToDirectMessages}
        onPointerEnter={clearHideArrowTimer}
        onPointerLeave={() => {
          if (showJumpArrow) scheduleHideArrow();
        }}
        aria-label="Jump to Direct Messages"
        aria-hidden={!showJumpArrow}
        tabIndex={showJumpArrow ? 0 : -1}
        title="Go to Direct Messages"
        className={`absolute bottom-3.5 left-1/2 -translate-x-1/2 z-30 w-11 h-11 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-indigo-200/90 dark:border-indigo-500/40 text-[#633BF5] dark:text-indigo-300 shadow-[0_8px_22px_rgba(99,59,245,0.22)] hover:shadow-[0_10px_26px_rgba(99,59,245,0.3)] hover:bg-indigo-50/95 dark:hover:bg-slate-800 flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer touch-manipulation ${
          showJumpArrow
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-90 translate-y-1 pointer-events-none'
        }`}
      >
        <ArrowDown className="w-5 h-5 stroke-[2.3]" />
      </button>

      {/* AI-Powered Group & Server Creation Modal */}
      <AIGroupCreatorModal
        isOpen={showCreateGroupModal}
        onClose={() => setShowCreateGroupModal(false)}
        savedInterests={userInterests}
        savedHobbies={userHobbies}
        savedGoals={userGoals}
        userPlan={userPlan}
        onUnlockPlan={onUnlockPlan}
        onCreateServer={(community, invitedMembers, inviteNote) => {
          if (onCreateServer) {
            onCreateServer(community, invitedMembers, inviteNote);
          } else {
            onSelectCommunity(community, true);
          }
          window.setTimeout(() => {
            scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          }, 60);
        }}
      />

      {/* Community Meetup & External Events Modal */}
      <CommunityEventsModal
        isOpen={showEventsModal}
        onClose={() => setShowEventsModal(false)}
        joinedCommunities={joinedCommunities}
        hasPrompted={hasPrompted}
        onNavigateToHome={() => {
          setShowEventsModal(false);
          onNavigateToHome?.();
        }}
        onOpenCommunity={(community) => {
          setShowEventsModal(false);
          onSelectCommunity(community);
        }}
        onOpenDirectChat={onOpenDirectChat}
        userPlan={userPlan}
        onUnlockPlan={onUnlockPlan}
        initialEventId={eventsDeepLink?.eventId}
        initialEventNonce={eventsDeepLink?.nonce}
      />

      {/* Member Profile Modal */}
      {selectedMemberForProfile && (
        <MemberProfileModal
          member={selectedMemberForProfile}
          serverName="Direct Messages"
          onClose={() => setSelectedMemberForProfile(null)}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          onDirectMessage={(member) => {
            setSelectedMemberForProfile(null);
            const userObj: User = {
              id: member.id,
              name: member.name,
              avatar: member.avatar,
              status: member.status,
              customStatus: member.role || member.headline,
              bio: member.bio,
              safetyNumber: member.safetyNumber,
            };
            if (onOpenDirectChat) {
              onOpenDirectChat(userObj);
            } else {
              const matched = directChats.find(
                (c) =>
                  c.user.id === member.id ||
                  c.id === member.id ||
                  c.id === `chat_${member.id}` ||
                  c.user.name.toLowerCase() === member.name.toLowerCase()
              );
              if (matched) {
                onSelectChat(matched.id);
              } else {
                onSelectChat(member.id);
              }
            }
          }}
        />
      )}

      {/* Full Profile Preview Modal for People Search Results */}
      {selectedPersonProfile && (
        <UserProfileModal
          profile={selectedPersonProfile}
          isOpen={Boolean(selectedPersonProfile)}
          onClose={() => setSelectedPersonProfile(null)}
          onStartDirectMessage={(member) => {
            setSelectedPersonProfile(null);
            handleOpenMessageForPerson(member);
          }}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[150]"
        />
      )}
    </div>
  );
};

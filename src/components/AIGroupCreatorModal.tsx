import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Users,
  Check,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  UserPlus,
  Loader2,
  AlertCircle,
  Wand2,
  Lock,
  ChevronUp,
  MapPin,
  Globe,
  Crown,
  Gift,
} from 'lucide-react';
import { Community, CommunityChannel, Message, ServerMember, UserPlan } from '../types';
import {
  PRESET_INTERESTS,
  PRESET_HOBBIES,
  PRESET_GOALS,
  PRESET_LOCATIONS,
  buildCandidateMemberPool,
  buildLocalServerBlueprint,
  capServerMemberCounts,
  pickServerAvatarForCategory,
} from '../utils/aiGroupHelper';
import { CURRENT_USER } from '../data/mockData';
import { syncService } from '../services/sync';
import { followService } from '../utils/followService';
import { PremiumUnlockModal } from './PremiumUnlockModal';
import { loadActiveCustomAddons } from './CustomAddonsDashboard';
import { MemberProfileModal } from './MemberProfileModal';
import { ServerAvatar } from './ServerAvatar';
import { MemberCountLevelBar } from './MemberCountLevelBar';

interface AIGroupCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateServer: (
    community: Community,
    invitedMembers: ServerMember[],
    inviteNote: string
  ) => void;
  savedInterests?: string[];
  savedHobbies?: string[];
  savedGoals?: string[];
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  currentNestCount?: number;
  maxAllowedNests?: number;
}

interface MatchedInviteBlueprint {
  memberId: string;
  matchReason: string;
  sharedSignals: string[];
}

interface GeneratedBlueprint {
  serverName: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  channels: Array<{ name: string; topic: string }>;
  welcomeMessage: string;
  inviteNote: string;
  matchedInvites: MatchedInviteBlueprint[];
}

type PresetCategoryTab = 'interests' | 'hobbies' | 'goals';

const INITIAL_BARS_COUNT = 9;
const EXPAND_STEP = 10;
export const AUTO_INVITE_POINTS_COST = 250;
export const AUTO_INVITE_FREE_TRIAL_LIMIT = 2;

// Session-only prototype state (resets cleanly on every page refresh)
let sessionAutoInviteTrialsUsed = 0;
let sessionCroniumPoints = 80;
let sessionCompletedPointActivityIds: string[] = [];

export function getAutoInviteSessionState() {
  return {
    autoInviteTrialsUsed: sessionAutoInviteTrialsUsed,
    autoInviteTrialsRemaining: Math.max(
      0,
      AUTO_INVITE_FREE_TRIAL_LIMIT - sessionAutoInviteTrialsUsed
    ),
    hasUsedAutoInviteTrial: sessionAutoInviteTrialsUsed >= AUTO_INVITE_FREE_TRIAL_LIMIT,
    croniumPoints: sessionCroniumPoints,
    completedActivityIds: [...sessionCompletedPointActivityIds],
  };
}

export function markAutoInviteTrialUsed() {
  sessionAutoInviteTrialsUsed = Math.min(
    AUTO_INVITE_FREE_TRIAL_LIMIT,
    sessionAutoInviteTrialsUsed + 1
  );
  return getAutoInviteSessionState();
}

export function completeAutoInvitePointActivity(activityId: string, points: number) {
  if (!sessionCompletedPointActivityIds.includes(activityId)) {
    sessionCompletedPointActivityIds = [...sessionCompletedPointActivityIds, activityId];
    sessionCroniumPoints += points;
  }
  return getAutoInviteSessionState();
}

export function redeemAutoInvitePoints(): { redeemed: boolean; remainingPoints: number } {
  if (sessionCroniumPoints < AUTO_INVITE_POINTS_COST) {
    return { redeemed: false, remainingPoints: sessionCroniumPoints };
  }
  sessionCroniumPoints -= AUTO_INVITE_POINTS_COST;
  return { redeemed: true, remainingPoints: sessionCroniumPoints };
}

export const FUN_POINTS_ACTIVITIES = [
  {
    id: 'streak_5day',
    title: '5-Day Community Streak',
    description: 'Check in and contribute across 5 consecutive days',
    points: 55,
  },
  {
    id: 'spark_discussion',
    title: 'Spark an Active Discussion',
    description: 'Post a question or insight that receives 5+ community replies',
    points: 65,
  },
  {
    id: 'seed_story_polls',
    title: 'Share a Seed & Vote in 3 Polls',
    description: 'Publish a Seed post and participate in 3 community polls',
    points: 70,
  },
  {
    id: 'meetup_intro',
    title: 'Attend an Event & Meet 3 Peers',
    description: 'RSVP to a Nest meetup and connect with 3 community members',
    points: 80,
  },
];

export const AIGroupCreatorModal: React.FC<AIGroupCreatorModalProps> = ({
  isOpen,
  onClose,
  onCreateServer,
  userPlan = 'free',
  onUnlockPlan,
  currentNestCount,
  maxAllowedNests,
}) => {
  const [step, setStep] = useState<'compose' | 'review'>('compose');
  const [prompt, setPrompt] = useState('');
  const [customName, setCustomName] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [customLocationInput, setCustomLocationInput] = useState('');
  const [showAllLocations, setShowAllLocations] = useState(false);
  const [desiredMemberCount, setDesiredMemberCount] = useState<string>('');
  const [activeBarTab, setActiveBarTab] = useState<PresetCategoryTab>('interests');
  const [visibleCounts, setVisibleCounts] = useState<Record<PresetCategoryTab, number>>({
    interests: INITIAL_BARS_COUNT,
    hobbies: INITIAL_BARS_COUNT,
    goals: INITIAL_BARS_COUNT,
  });

  const [hasUsedAutoInviteTrial, setHasUsedAutoInviteTrial] = useState<boolean>(
    () => getAutoInviteSessionState().hasUsedAutoInviteTrial
  );
  const [unlockedAutoInviteWithPoints, setUnlockedAutoInviteWithPoints] = useState(false);
  const [croniumPoints, setCroniumPoints] = useState<number>(() => sessionCroniumPoints);
  const [completedActivityIds, setCompletedActivityIds] = useState<string[]>(
    () => [...sessionCompletedPointActivityIds]
  );
  const [showComposeAutoInviteOptions, setShowComposeAutoInviteOptions] = useState(false);
  const [showReviewAutoInviteOptions, setShowReviewAutoInviteOptions] = useState(false);
  const [showPointsActivitiesTarget, setShowPointsActivitiesTarget] = useState<'compose' | 'review' | null>(null);
  const [pendingToggleTarget, setPendingToggleTarget] = useState<'compose' | 'review' | null>(null);

  const [autoInviteEnabled, setAutoInviteEnabled] = useState<boolean>(
    () => !getAutoInviteSessionState().hasUsedAutoInviteTrial || userPlan !== 'free'
  );
  const [accessMode, setAccessMode] = useState<'public' | 'private'>('public');
  const [continuousAutoInvite, setContinuousAutoInvite] = useState<boolean>(
    () => !getAutoInviteSessionState().hasUsedAutoInviteTrial || userPlan !== 'free'
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingInviteNote, setIsGeneratingInviteNote] = useState(false);
  const [inviteVariationIdx, setInviteVariationIdx] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [candidatePool, setCandidatePool] = useState<ServerMember[]>([]);
  const [blueprint, setBlueprint] = useState<GeneratedBlueprint | null>(null);
  const [editableServerName, setEditableServerName] = useState('');
  const [editableDescription, setEditableDescription] = useState('');
  const [editableInviteNote, setEditableInviteNote] = useState('');
  const [selectedInviteIds, setSelectedInviteIds] = useState<Set<string>>(new Set());
  const [showAllPeers, setShowAllPeers] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [subscriptionNoticeMode, setSubscriptionNoticeMode] = useState<
    'peers' | 'autoinvite' | 'nestlimit'
  >('peers');
  const [viewingMemberProfile, setViewingMemberProfile] = useState<ServerMember | null>(null);

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const savedScrollTopRef = useRef<number>(0);
  const composeUnlockOptionsRef = useRef<HTMLDivElement | null>(null);
  const reviewUnlockOptionsRef = useRef<HTMLDivElement | null>(null);
  const pointsChallengesRef = useRef<HTMLDivElement | null>(null);

  const isFreePlan = userPlan === 'free';
  const effectiveMaxNests =
    maxAllowedNests ?? (userPlan === 'pro' ? 50 : userPlan === 'plus' ? 30 : 20);
  const hasReachedNestLimit =
    typeof currentNestCount === 'number' && currentNestCount >= effectiveMaxNests;
  const hasCuratedNestAddon = loadActiveCustomAddons().curatedServersQty > 0;
  const isAutoInviteLocked =
    isFreePlan &&
    hasUsedAutoInviteTrial &&
    !unlockedAutoInviteWithPoints &&
    !hasCuratedNestAddon;

  const handleToggleAutoInvite = () => {
    if (!autoInviteEnabled && isAutoInviteLocked) {
      setShowComposeAutoInviteOptions(true);
      requestAnimationFrame(() => {
        composeUnlockOptionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return;
    }
    setAutoInviteEnabled((prev) => !prev);
  };

  const handleToggleContinuousAutoInvite = () => {
    if (!continuousAutoInvite && isAutoInviteLocked) {
      setShowReviewAutoInviteOptions(true);
      requestAnimationFrame(() => {
        reviewUnlockOptionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return;
    }
    setContinuousAutoInvite((prev) => !prev);
  };

  const handleCompleteFunActivity = (activityId: string, points: number) => {
    if (completedActivityIds.includes(activityId)) return;
    const nextCompleted = [...completedActivityIds, activityId];
    const nextPoints = croniumPoints + points;
    sessionCompletedPointActivityIds = nextCompleted;
    sessionCroniumPoints = nextPoints;
    setCompletedActivityIds(nextCompleted);
    setCroniumPoints(nextPoints);
  };

  const handleRedeemPointsForAutoInvite = (source: 'compose' | 'review') => {
    if (croniumPoints < AUTO_INVITE_POINTS_COST) {
      const willOpen = showPointsActivitiesTarget !== source;
      setShowPointsActivitiesTarget(willOpen ? source : null);
      if (willOpen) {
        requestAnimationFrame(() => {
          pointsChallengesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
      return;
    }
    const remaining = croniumPoints - AUTO_INVITE_POINTS_COST;
    sessionCroniumPoints = remaining;
    setCroniumPoints(remaining);
    setUnlockedAutoInviteWithPoints(true);
    setAutoInviteEnabled(true);
    setContinuousAutoInvite(true);
    setShowComposeAutoInviteOptions(false);
    setShowReviewAutoInviteOptions(false);
    setShowPointsActivitiesTarget(null);
  };

  // Preserve the user's exact step, inputs, and scroll position when closing & reopening
  useEffect(() => {
    if (!isOpen) {
      setErrorMessage(null);
      setIsGenerating(false);
      setIsGeneratingInviteNote(false);
      setShowSubscriptionModal(false);
      setViewingMemberProfile(null);
      return;
    }
    const sessionState = getAutoInviteSessionState();
    setHasUsedAutoInviteTrial(sessionState.hasUsedAutoInviteTrial);
    setCroniumPoints(sessionState.croniumPoints);
    setCompletedActivityIds(sessionState.completedActivityIds);
    if (
      sessionState.hasUsedAutoInviteTrial &&
      userPlan === 'free' &&
      !unlockedAutoInviteWithPoints &&
      loadActiveCustomAddons().curatedServersQty <= 0
    ) {
      setAutoInviteEnabled(false);
      setContinuousAutoInvite(false);
    }
    const rafId = requestAnimationFrame(() => {
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = savedScrollTopRef.current;
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, userPlan, unlockedAutoInviteWithPoints]);

  const effectiveLocations = useMemo(() => {
    const typedLocations = customLocationInput
      .split(/[,;]+/)
      .map((loc) => loc.trim())
      .filter(Boolean);
    const seen = new Set<string>();
    const merged: string[] = [];
    for (const loc of [...selectedLocations, ...typedLocations]) {
      const key = loc.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(loc);
      }
    }
    return merged;
  }, [selectedLocations, customLocationInput]);

  const displayedLocationPills = useMemo(() => {
    const presetLower = new Set(PRESET_LOCATIONS.map((l) => l.toLowerCase()));
    const customSelected = selectedLocations.filter(
      (loc) => !presetLower.has(loc.toLowerCase())
    );
    const visiblePresets = showAllLocations
      ? PRESET_LOCATIONS
      : PRESET_LOCATIONS.slice(0, 8);
    return [...customSelected, ...visiblePresets];
  }, [selectedLocations, showAllLocations]);

  const totalSelectedBars =
    selectedInterests.length + selectedHobbies.length + selectedGoals.length;
  const hasAdditionalDetails = prompt.trim().length > 0;
  // Allow generating with Trending Topics, Additional Details, or both
  const canGenerate = totalSelectedBars > 0 || hasAdditionalDetails;

  const activePresetList = useMemo(() => {
    if (activeBarTab === 'interests') return PRESET_INTERESTS;
    if (activeBarTab === 'hobbies') return PRESET_HOBBIES;
    return PRESET_GOALS;
  }, [activeBarTab]);

  const activeSelectedList = useMemo(() => {
    if (activeBarTab === 'interests') return selectedInterests;
    if (activeBarTab === 'hobbies') return selectedHobbies;
    return selectedGoals;
  }, [activeBarTab, selectedInterests, selectedHobbies, selectedGoals]);

  const togglePresetItem = (category: PresetCategoryTab, item: string) => {
    const updater = (prev: string[]) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item];
    if (category === 'interests') setSelectedInterests(updater);
    else if (category === 'hobbies') setSelectedHobbies(updater);
    else setSelectedGoals(updater);
    setErrorMessage(null);
  };

  const toggleLocationItem = (location: string) => {
    setSelectedLocations((prev) =>
      prev.some((x) => x.toLowerCase() === location.toLowerCase())
        ? prev.filter((x) => x.toLowerCase() !== location.toLowerCase())
        : [...prev, location]
    );
    setErrorMessage(null);
  };

  const commitCustomLocationInput = () => {
    const entries = customLocationInput
      .split(/[,;]+/)
      .map((loc) => loc.trim())
      .filter(Boolean);
    if (entries.length === 0) return;
    setSelectedLocations((prev) => {
      const existingLower = new Set(prev.map((x) => x.toLowerCase()));
      const additions = entries.filter((entry) => !existingLower.has(entry.toLowerCase()));
      return [...prev, ...additions];
    });
    setCustomLocationInput('');
    setErrorMessage(null);
  };

  const handleExpandBars = () => {
    const total = activePresetList.length;
    setVisibleCounts((prev) => {
      const current = prev[activeBarTab];
      const next =
        current < total ? Math.min(total, current + EXPAND_STEP) : INITIAL_BARS_COUNT;
      return { ...prev, [activeBarTab]: next };
    });
  };

  const handleGenerateBlueprint = async () => {
    if (!canGenerate) {
      setErrorMessage('Please choose at least one Trending Topic or add Details first.');
      return;
    }
    if (isGenerating) return;
    setErrorMessage(null);
    setIsGenerating(true);

    const parsedRequestedMembers = desiredMemberCount.trim()
      ? Math.max(1, Math.min(100, parseInt(desiredMemberCount, 10) || 1))
      : undefined;

    const pool = buildCandidateMemberPool(
      prompt,
      selectedInterests,
      selectedHobbies,
      selectedGoals,
      effectiveLocations,
      parsedRequestedMembers
    );
    setCandidatePool(pool);

    const effectiveCustomName = customName.trim();
    const maxMergedInvites = parsedRequestedMembers ?? 100;

    const applyBlueprint = (generated: GeneratedBlueprint) => {
      const poolIds = new Set(pool.map((m) => m.id));
      const localBaselineInvites = buildLocalServerBlueprint({
        prompt: prompt.trim(),
        customName: effectiveCustomName,
        interests: selectedInterests,
        hobbies: selectedHobbies,
        goals: selectedGoals,
        locations: effectiveLocations,
        requestedMemberCount: parsedRequestedMembers,
        candidatePool: pool,
      }).matchedInvites;

      const poolById = new Map(pool.map((m) => [m.id, m]));
      const canonicalName = (name: string) =>
        name
          .trim()
          .toLowerCase()
          .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
          .replace(/\s+/g, ' ');

      const aiInviteById = new Map<string, MatchedInviteBlueprint>();
      for (const inv of generated.matchedInvites || []) {
        if (poolIds.has(inv.memberId) && !aiInviteById.has(inv.memberId)) {
          aiInviteById.set(inv.memberId, inv);
        }
      }

      // Put AI-highlighted relevant peers first, followed by the rest of the strictly relevant cohort
      // Strictly deduplicate by memberId, canonical name, and avatar so no profile ever appears twice.
      const seenIds = new Set<string>();
      const seenNames = new Set<string>();
      const seenAvatars = new Set<string>();
      const mergedInvites: MatchedInviteBlueprint[] = [];
      for (const inv of [
        ...Array.from(aiInviteById.values()),
        ...localBaselineInvites.filter((item) => !aiInviteById.has(item.memberId)),
      ]) {
        if (mergedInvites.length >= maxMergedInvites) break;
        const member = poolById.get(inv.memberId);
        if (!member) continue;
        const canon = canonicalName(member.name);
        if (seenIds.has(member.id) || seenNames.has(canon) || seenAvatars.has(member.avatar)) {
          continue;
        }
        seenIds.add(member.id);
        seenNames.add(canon);
        seenAvatars.add(member.avatar);
        mergedInvites.push(inv);
      }

      const finalBlueprint: GeneratedBlueprint = {
        ...generated,
        matchedInvites: mergedInvites,
      };

      const resolvedServerName = customName.trim() || finalBlueprint.serverName;

      setBlueprint({ ...finalBlueprint, serverName: resolvedServerName });
      setEditableServerName(resolvedServerName);
      setEditableDescription(finalBlueprint.description);
      setEditableInviteNote('');
      setShowAllPeers(false);

      const totalMatched = finalBlueprint.matchedInvites.length;
      const lockedCount =
        isFreePlan && totalMatched > 0 ? Math.max(1, Math.round(totalMatched / 3)) : 0;
      const unlockedSlice = finalBlueprint.matchedInvites.slice(
        0,
        Math.max(0, totalMatched - lockedCount)
      );

      const inviteIds = autoInviteEnabled
        ? new Set(unlockedSlice.map((inv) => inv.memberId))
        : new Set<string>();
      setSelectedInviteIds(inviteIds);
      setStep('review');
    };

    try {
      const response = await fetch('/api/ai/create-group', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          customName: effectiveCustomName,
          interests: selectedInterests,
          hobbies: selectedHobbies,
          goals: selectedGoals,
          locations: effectiveLocations,
          candidateMembers: pool.slice(0, 18).map((m) => ({
            id: m.id,
            name: m.name,
            role: m.role,
            company: m.company,
            location: m.location,
            bio: m.bio,
            skills: m.skills,
          })),
        }),
      });

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      const rawBody = await response.text();
      const trimmedBody = rawBody.trim();
      const looksJson =
        contentType.includes('application/json') ||
        trimmedBody.startsWith('{') ||
        trimmedBody.startsWith('[');

      let parsedData: Record<string, unknown> | null = null;
      if (looksJson && trimmedBody) {
        try {
          parsedData = JSON.parse(trimmedBody) as Record<string, unknown>;
        } catch {
          parsedData = null;
        }
      }

      if (response.ok && parsedData && typeof parsedData.serverName === 'string') {
        applyBlueprint(parsedData as unknown as GeneratedBlueprint);
      } else {
        // Gracefully synthesize a relevant local blueprint whenever backend returns HTML/non-JSON or is unavailable
        const localFallback = buildLocalServerBlueprint({
          prompt: prompt.trim(),
          customName: effectiveCustomName,
          interests: selectedInterests,
          hobbies: selectedHobbies,
          goals: selectedGoals,
          locations: effectiveLocations,
          requestedMemberCount: parsedRequestedMembers,
          candidatePool: pool,
        });
        applyBlueprint(localFallback);
      }
    } catch {
      const localFallback = buildLocalServerBlueprint({
        prompt: prompt.trim(),
        customName: effectiveCustomName,
        interests: selectedInterests,
        hobbies: selectedHobbies,
        goals: selectedGoals,
        locations: effectiveLocations,
        requestedMemberCount: parsedRequestedMembers,
        candidatePool: pool,
      });
      applyBlueprint(localFallback);
    } finally {
      setIsGenerating(false);
    }
  };

  const matchedMemberRows = useMemo(() => {
    if (!blueprint) return [];
    const poolById = new Map(candidatePool.map((m) => [m.id, m]));
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const seenAvatars = new Set<string>();
    const rows: Array<{ member: ServerMember; invite: MatchedInviteBlueprint }> = [];

    for (const inv of blueprint.matchedInvites) {
      const member = poolById.get(inv.memberId);
      if (!member) continue;
      const canonName = member.name
        .trim()
        .toLowerCase()
        .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
        .replace(/\s+/g, ' ');
      if (seenIds.has(member.id) || seenNames.has(canonName) || seenAvatars.has(member.avatar)) {
        continue;
      }
      seenIds.add(member.id);
      seenNames.add(canonName);
      seenAvatars.add(member.avatar);
      rows.push({ member, invite: inv });
    }
    return rows;
  }, [blueprint, candidatePool]);

  const blurredPeerCount = useMemo(() => {
    if (!isFreePlan || matchedMemberRows.length === 0) return 0;
    return Math.max(1, Math.round(matchedMemberRows.length / 3));
  }, [isFreePlan, matchedMemberRows.length]);

  const unlockedPeerCount = Math.max(0, matchedMemberRows.length - blurredPeerCount);
  const unlockedMatchedRows = useMemo(
    () => matchedMemberRows.slice(0, unlockedPeerCount),
    [matchedMemberRows, unlockedPeerCount]
  );

  const toggleInviteMember = (memberId: string) => {
    setSelectedInviteIds((prev) => {
      const next = new Set(prev);
      if (next.has(memberId)) next.delete(memberId);
      else next.add(memberId);
      return next;
    });
  };

  const handleToggleAllInvites = () => {
    if (selectedInviteIds.size === unlockedMatchedRows.length) {
      setSelectedInviteIds(new Set());
    } else {
      setSelectedInviteIds(new Set(unlockedMatchedRows.map((r) => r.member.id)));
    }
  };

  const handleGenerateAIInviteNote = async () => {
    if (!blueprint || isGeneratingInviteNote) return;
    setIsGeneratingInviteNote(true);

    const serverLabel = editableServerName.trim() || blueprint.serverName;
    const topicLabel =
      blueprint.tags.slice(0, 2).join(' & ') || blueprint.category || 'shared interests';
    const locLabel = effectiveLocations.slice(0, 2).join(' & ');

    const localVariations = [
      blueprint.inviteNote && blueprint.inviteNote !== editableInviteNote.trim()
        ? blueprint.inviteNote
        : `Hey! I just started ${serverLabel} around ${topicLabel}${locLabel ? ` in ${locLabel}` : ''} — would love for you to join us!`,
      `Hi! We’re putting together ${serverLabel} for folks into ${topicLabel}${locLabel ? ` around ${locLabel}` : ''}. Come say hi!`,
      `Hey! Thought of you for ${serverLabel} — we’re gathering people passionate about ${topicLabel}. Hope to see you inside!`,
    ];

    try {
      const response = await fetch('/api/ai/invite-note', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          serverName: serverLabel,
          description: editableDescription.trim() || blueprint.description,
          tags: blueprint.tags,
          locations: effectiveLocations,
          currentNote: editableInviteNote.trim(),
        }),
      });

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      const rawBody = await response.text();
      const trimmed = rawBody.trim();
      let parsed: { inviteNote?: string } | null = null;
      if ((contentType.includes('application/json') || trimmed.startsWith('{')) && trimmed) {
        try {
          parsed = JSON.parse(trimmed) as { inviteNote?: string };
        } catch {
          parsed = null;
        }
      }

      if (response.ok && parsed?.inviteNote && parsed.inviteNote.trim()) {
        setEditableInviteNote(parsed.inviteNote.trim());
      } else {
        setEditableInviteNote(localVariations[inviteVariationIdx % localVariations.length]);
        setInviteVariationIdx((prev) => prev + 1);
      }
    } catch {
      setEditableInviteNote(localVariations[inviteVariationIdx % localVariations.length]);
      setInviteVariationIdx((prev) => prev + 1);
    } finally {
      setIsGeneratingInviteNote(false);
    }
  };

  const handleLaunchServer = () => {
    if (!blueprint) return;
    if (hasReachedNestLimit) {
      if (userPlan !== 'pro') {
        setSubscriptionNoticeMode('nestlimit');
        setShowSubscriptionModal(true);
      } else {
        setErrorMessage(
          `You've reached your ${effectiveMaxNests}-nest limit (joined & created). Leave an existing nest to create a new one.`
        );
      }
      return;
    }
    const finalName = editableServerName.trim() || blueprint.serverName;
    const finalDescription = editableDescription.trim() || blueprint.description;
    const finalInviteNote = editableInviteNote.trim();

    const serverId = `comm_ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const invitedMembers: ServerMember[] = matchedMemberRows
      .filter((row) => selectedInviteIds.has(row.member.id))
      .map((row) => ({
        ...row.member,
        status: row.member.status === 'offline' ? 'online' : row.member.status,
        sharedInterestsCount: Math.max(
          row.invite.sharedSignals.length,
          selectedInterests.length + selectedHobbies.length + selectedGoals.length || 3
        ),
        skills: Array.from(new Set([...row.invite.sharedSignals, ...row.member.skills])).slice(0, 7),
      }));

    // Ensure at least a small active roster inside the server if user chose 0 invites
    const serverMembersRoster: ServerMember[] =
      invitedMembers.length > 0 ? invitedMembers : candidatePool.slice(0, 4);

    const channels: CommunityChannel[] = blueprint.channels.map((ch, idx) => ({
      id: `${serverId}_ch_${ch.name.replace(/[^a-z0-9]/g, '_')}_${idx}`,
      name: ch.name,
      topic: ch.topic,
      type: 'text',
      unreadCount: idx === 0 ? Math.min(2, invitedMembers.length) : 0,
    }));

    const avatarUrl = pickServerAvatarForCategory(
      blueprint.category,
      blueprint.tags,
      `${prompt} ${finalName}`
    );

    const newCommunity: Community = capServerMemberCounts({
      id: serverId,
      name: finalName,
      avatar: avatarUrl,
      category: blueprint.category,
      topics: blueprint.tags,
      activeMembers: serverMembersRoster.length + 1,
      totalMembers: serverMembersRoster.length + 1,
      membersCount: serverMembersRoster.length + 1,
      onlineCount: Math.max(2, serverMembersRoster.filter((m) => m.status === 'online').length + 1),
      matchScore: 98,
      badgeColor: 'indigo',
      tags: blueprint.tags.slice(0, 4),
      description: finalDescription,
      joined: true,
      isJoined: true,
      isVerified: true,
      members: serverMembersRoster,
      channels,
      matchJustification: finalInviteNote,
      matchedSignals: Array.from(
        new Set([...selectedInterests, ...selectedHobbies, ...selectedGoals, ...blueprint.tags])
      ).slice(0, 6),
      continuousAutoInvite,
      accessMode,
    });

    // Seed #general with the AI welcome kickoff + 2 immediate acceptances from auto-invited peers
    const generalChannel = channels[0];
    if (generalChannel) {
      const now = Date.now();
      const formatTime = (ms: number) =>
        new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      const seededMessages: Message[] = [
        {
          id: `msg_ai_welcome_${now}`,
          chatId: generalChannel.id,
          senderId: CURRENT_USER.id,
          senderName: CURRENT_USER.name,
          senderAvatar: CURRENT_USER.avatar,
          text: blueprint.welcomeMessage,
          timestamp: formatTime(now - 90_000),
          createdAt: now - 90_000,
          status: 'read',
          reactions: [{ emoji: '🔥', count: Math.max(2, Math.min(5, invitedMembers.length)), users: [] }],
        },
      ];

      if (invitedMembers[0]) {
        const firstRow = matchedMemberRows.find((r) => r.member.id === invitedMembers[0].id);
        const sharedTag = firstRow?.invite.sharedSignals[0] || blueprint.tags[0] || blueprint.category;
        seededMessages.push({
          id: `msg_ai_join_1_${now}`,
          chatId: generalChannel.id,
          senderId: invitedMembers[0].id,
          senderName: invitedMembers[0].name,
          senderAvatar: invitedMembers[0].avatar,
          text: `Thanks for the invite! Really glad to see a dedicated group around ${sharedTag}—count me in for our first session.`,
          timestamp: formatTime(now - 45_000),
          createdAt: now - 45_000,
          status: 'read',
          reactions: [{ emoji: '👋', count: 2, users: [] }],
        });
      }

      if (invitedMembers[1]) {
        const secondRow = matchedMemberRows.find((r) => r.member.id === invitedMembers[1].id);
        const sharedTag =
          secondRow?.invite.sharedSignals[0] ||
          blueprint.tags[1] ||
          blueprint.tags[0] ||
          blueprint.category;
        seededMessages.push({
          id: `msg_ai_join_2_${now}`,
          chatId: generalChannel.id,
          senderId: invitedMembers[1].id,
          senderName: invitedMembers[1].name,
          senderAvatar: invitedMembers[1].avatar,
          text: `Just accepted the invite! Awesome overlap on ${sharedTag}—looking forward to sharing ideas and collaborating with everyone here.`,
          timestamp: formatTime(now - 15_000),
          createdAt: now - 15_000,
          status: 'read',
          reactions: [{ emoji: '🚀', count: 1, users: [] }],
        });
      }

      syncService.saveMessagesToCache(generalChannel.id, seededMessages);
    }

    // Allow users to create 2 nests with Auto-invite / Continuous invite before locking and showing subscription plans
    if (autoInviteEnabled || continuousAutoInvite) {
      const updatedSession = markAutoInviteTrialUsed();
      setHasUsedAutoInviteTrial(updatedSession.hasUsedAutoInviteTrial);
    }

    onCreateServer(newCommunity, invitedMembers, finalInviteNote);

    const nextTrialUsed = getAutoInviteSessionState().hasUsedAutoInviteTrial;
    const nextLockedByDefault =
      isFreePlan && nextTrialUsed && loadActiveCustomAddons().curatedServersQty <= 0;

    // Clear form after successful launch
    setPrompt('');
    setCustomName('');
    setAccessMode('public');
    setUnlockedAutoInviteWithPoints(false);
    setShowComposeAutoInviteOptions(false);
    setShowReviewAutoInviteOptions(false);
    setShowPointsActivitiesTarget(null);
    setPendingToggleTarget(null);
    setAutoInviteEnabled(!nextLockedByDefault);
    setContinuousAutoInvite(!nextLockedByDefault);
    setSelectedInterests([]);
    setSelectedHobbies([]);
    setSelectedGoals([]);
    setSelectedLocations([]);
    setCustomLocationInput('');
    setShowAllLocations(false);
    setDesiredMemberCount('');
    setShowAllPeers(false);
    savedScrollTopRef.current = 0;
    setBlueprint(null);
    setStep('compose');
    onClose();
  };

  if (!isOpen) return null;

  const visibleCount = visibleCounts[activeBarTab];
  const hasMoreBars = visibleCount < activePresetList.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Group Creation"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[90vh] flex flex-col rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_24px_64px_rgba(15,23,42,0.28)] overflow-hidden text-left font-sans"
      >
        {/* Mobile grab handle */}
        <div className="hidden pt-2.5 pb-0.5 justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Sticky Modal Header */}
        <div className="px-4 pt-3.5 pb-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (step === 'review') {
                  setStep('compose');
                } else {
                  onClose();
                }
              }}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label={step === 'review' ? 'Back to create nest form' : 'Close Create Nest'}
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-[19px] font-bold tracking-tight text-slate-900 dark:text-white font-display leading-tight truncate">
                {step === 'compose' ? 'Create Nest' : 'Review Nest'}
              </h2>
            </div>
          </div>
          {step === 'review' && (
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="Close Review Nest"
              title="Close"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollBodyRef}
          onScroll={(e) => {
            savedScrollTopRef.current = e.currentTarget.scrollTop;
          }}
          className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-4"
        >
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 text-rose-700 dark:text-rose-300 text-[13.5px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 leading-snug">{errorMessage}</div>
            </div>
          )}

          {step === 'compose' ? (
            <>
              {/* Trending Topics (Interests, Hobbies & Goals) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                    Trending Topics
                  </span>
                </div>

                {/* Clean Category Switcher without background layout */}
                <div className="grid grid-cols-3 border-b border-slate-200/80 dark:border-slate-800">
                  {(
                    [
                      { key: 'interests', label: 'Interests', count: selectedInterests.length },
                      { key: 'hobbies', label: 'Hobbies', count: selectedHobbies.length },
                      { key: 'goals', label: 'Goals', count: selectedGoals.length },
                    ] as const
                  ).map((tab) => {
                    const isActive = activeBarTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveBarTab(tab.key)}
                        className={`py-2 px-2 text-[13.5px] font-semibold transition-all cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap border-b-2 -mb-px ${
                          isActive
                            ? 'border-[#633BF5] dark:border-violet-400 text-[#633BF5] dark:text-violet-300'
                            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {tab.count > 0 && (
                          <span className="text-[12.5px] font-bold tabular-nums opacity-85">
                            ({tab.count})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Topics Grid */}
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {activePresetList.slice(0, visibleCount).map((item) => {
                    const isSelected = activeSelectedList.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => togglePresetItem(activeBarTab, item)}
                        className={`px-3 py-1.5 rounded-full text-[13px] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white font-semibold shadow-xs'
                            : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 font-medium'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Centered Expand (+10) Icon Below Topic Bars */}
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={handleExpandBars}
                    aria-label={hasMoreBars ? 'Show 10 more options' : 'Show fewer options'}
                    title={hasMoreBars ? 'Show 10 more' : 'Show less'}
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-[#F5F2FF] dark:hover:bg-violet-950/70 text-slate-600 dark:text-slate-300 hover:text-[#633BF5] dark:hover:text-violet-300 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        !hasMoreBars ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Additional Details Section */}
              <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <label
                    htmlFor="ai-group-prompt"
                    className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Details
                  </label>
                </div>

                <textarea
                  id="ai-group-prompt"
                  rows={4}
                  value={prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="e.g., Weekend robotics builders who love bouldering and want to ship an open-source hardware prototype..."
                  data-nest-modal-field="13.5"
                  data-create-nest-placeholder="13.5"
                  className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-4 py-3 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[13.5px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                />
              </div>

              {/* Member Location Section (below Additional Descriptions) */}
              <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <label
                    htmlFor="ai-member-location"
                    className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                  >
                    <MapPin className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    <span>Member Location</span>
                    <span className="text-[13px] font-normal text-slate-400 dark:text-slate-500">(Optional)</span>
                  </label>
                </div>

                {/* Multi-select Location Pills */}
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {displayedLocationPills.map((location) => {
                    const isSelected = selectedLocations.some(
                      (x) => x.toLowerCase() === location.toLowerCase()
                    );
                    return (
                      <button
                        key={location}
                        type="button"
                        onClick={() => toggleLocationItem(location)}
                        className={`px-3 py-1.5 rounded-full text-[13px] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white font-semibold shadow-xs'
                            : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 font-medium'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                        <span>{location}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Centered Expand/Collapse Toggle for Location Pills */}
                <div className="flex justify-center pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowAllLocations((prev) => !prev)}
                    aria-label={showAllLocations ? 'Show fewer locations' : 'Show more locations'}
                    title={showAllLocations ? 'Show fewer locations' : 'Show more locations'}
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-[#F5F2FF] dark:hover:bg-violet-950/70 text-slate-600 dark:text-slate-300 hover:text-[#633BF5] dark:hover:text-violet-300 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        showAllLocations ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Custom Location Typing Bar (exact same size as Server Name) */}
                <input
                  id="ai-member-location"
                  type="text"
                  value={customLocationInput}
                  onChange={(e) => {
                    setCustomLocationInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitCustomLocationInput();
                    }
                  }}
                  placeholder="e.g., Chicago, Vancouver, or any city, region, or country..."
                  maxLength={100}
                  data-nest-modal-field="13.5"
                  data-create-nest-placeholder="13.5"
                  className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-4 py-2.5 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[13.5px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                />
              </div>

              {/* Total Members Level Bar + Specifier Box (below Member Location) */}
              <MemberCountLevelBar
                id="ai-total-members"
                value={desiredMemberCount}
                onChange={(next) => {
                  setDesiredMemberCount(next);
                  if (errorMessage) setErrorMessage(null);
                }}
                min={1}
                max={100}
                defaultVisualValue={30}
              />

              {/* Server Name (Optional) (above Auto-invite matched people, no placeholder) */}
              <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <label
                    htmlFor="ai-server-name"
                    className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Nest Name{' '}
                    <span className="text-[13px] font-normal text-slate-400 dark:text-slate-500">(Optional)</span>
                  </label>
                </div>
                <input
                  id="ai-server-name"
                  type="text"
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  maxLength={60}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                />
              </div>

              {/* Auto-Invite Toggle */}
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                      <span>Auto-invite matched people</span>
                    </div>
                    <p className="text-[13.5px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                      {isAutoInviteLocked
                        ? 'Free trial ended (2/2 nests). Create nests normally, or unlock Auto-Invite:'
                        : 'Automatically match and invite peers sharing your interests, hobbies, and goals.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoInviteEnabled}
                    onClick={handleToggleAutoInvite}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                      autoInviteEnabled ? 'bg-[#633BF5]' : 'bg-[#CBD5E1] dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        autoInviteEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {(isAutoInviteLocked || showComposeAutoInviteOptions) && isAutoInviteLocked && (
                  <div
                    ref={composeUnlockOptionsRef}
                    className="space-y-3.5 animate-in fade-in duration-150"
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      {/* Left: Subscription Plan Card */}
                      <div className="p-3.5 rounded-2xl border border-[#C4ADFF] dark:border-violet-500/45 bg-[#F8F5FF] dark:bg-violet-950/35 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#522EE8] dark:text-violet-200 leading-tight">
                            <Crown className="w-4 h-4 text-[#633BF5] dark:text-violet-300 shrink-0" />
                            <span>Subscription Plan</span>
                          </div>
                          <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-snug">
                            Get Auto-Invite with a plan or single nest ($0.49).
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingToggleTarget('compose');
                            setSubscriptionNoticeMode('autoinvite');
                            setShowSubscriptionModal(true);
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                        >
                          View Plans
                        </button>
                      </div>

                      {/* Right: Save Points Card */}
                      <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/85 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-900 dark:text-white leading-tight">
                              <Gift className="w-4 h-4 text-[#633BF5] dark:text-violet-300 shrink-0" />
                              <span>Save Points</span>
                            </span>
                            <span className="text-[12.5px] font-semibold px-2 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800 text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                              {croniumPoints}/{AUTO_INVITE_POINTS_COST}
                            </span>
                          </div>
                          <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-snug">
                            Complete community challenges to earn points.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRedeemPointsForAutoInvite('compose')}
                          className={`w-full py-2.5 px-3 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                            croniumPoints >= AUTO_INVITE_POINTS_COST
                              ? 'bg-[#633BF5] hover:bg-[#552EE8] text-white'
                              : 'bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {croniumPoints >= AUTO_INVITE_POINTS_COST
                            ? `Use ${AUTO_INVITE_POINTS_COST} pts`
                            : 'Earn Points'}
                        </button>
                      </div>
                    </div>

                    {showPointsActivitiesTarget === 'compose' && (
                      <div
                        ref={pointsChallengesRef}
                        className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] animate-in fade-in duration-150"
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
                            Community Challenges to Save Points
                          </span>
                          <span className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-300 tabular-nums shrink-0">
                            {croniumPoints} / {AUTO_INVITE_POINTS_COST} pts
                          </span>
                        </div>
                        <div className="divide-y divide-slate-200/75 dark:divide-slate-800">
                          {FUN_POINTS_ACTIVITIES.map((act) => {
                            const isDone = completedActivityIds.includes(act.id);
                            return (
                              <div
                                key={act.id}
                                className="flex items-center justify-between gap-3 py-3.5 first:pt-3 last:pb-0.5"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug">
                                    {act.title}
                                  </div>
                                  <div className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                                    {act.description}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={isDone}
                                  onClick={() => handleCompleteFunActivity(act.id, act.points)}
                                  className={`px-3.5 py-1.5 rounded-full text-[13px] shrink-0 whitespace-nowrap transition-colors ${
                                    isDone
                                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold cursor-default'
                                      : 'bg-[#633BF5] hover:bg-[#552EE8] text-white font-semibold cursor-pointer'
                                  }`}
                                >
                                  {isDone ? 'Done ✓' : `+${act.points} pts`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Access Settings: Public vs Private Dashboards */}
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="px-0.5">
                  <div className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                    Access settings
                  </div>
                  <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    Choose who can discover and join your nest.
                  </p>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Access settings"
                  className="grid grid-cols-2 gap-2.5"
                >
                  {/* Dashboard 1: Public */}
                  <button
                    type="button"
                    role="radio"
                    aria-checked={accessMode === 'public'}
                    onClick={() => setAccessMode('public')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                      accessMode === 'public'
                        ? 'border-[#633BF5] bg-[#F5F2FF]/80 dark:bg-violet-950/40 ring-1 ring-[#633BF5]/20 shadow-xs'
                        : 'border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          accessMode === 'public'
                            ? 'bg-[#633BF5] text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                        }`}
                      >
                        <Globe className="w-4.5 h-4.5" />
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          accessMode === 'public'
                            ? 'border-[#633BF5] bg-[#633BF5] text-white'
                            : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        {accessMode === 'public' && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug">
                        Public
                      </div>
                      <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug">
                        Open to all — anyone can discover and join.
                      </p>
                    </div>

                    <div
                      className={`pt-2 border-t border-slate-200/80 dark:border-slate-800 text-[12.5px] font-medium truncate ${
                        accessMode === 'public'
                          ? 'text-[#633BF5] dark:text-violet-300'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Open to all
                    </div>
                  </button>

                  {/* Dashboard 2: Private */}
                  <button
                    type="button"
                    role="radio"
                    aria-checked={accessMode === 'private'}
                    onClick={() => setAccessMode('private')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                      accessMode === 'private'
                        ? 'border-[#633BF5] bg-[#F5F2FF]/80 dark:bg-violet-950/40 ring-1 ring-[#633BF5]/20 shadow-xs'
                        : 'border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          accessMode === 'private'
                            ? 'bg-[#633BF5] text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                        }`}
                      >
                        <Lock className="w-4.5 h-4.5" />
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          accessMode === 'private'
                            ? 'border-[#633BF5] bg-[#633BF5] text-white'
                            : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        {accessMode === 'private' && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug">
                        Private
                      </div>
                      <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug">
                        Only invited members or like-minded people.
                      </p>
                    </div>

                    <div
                      className={`pt-2 border-t border-slate-200/80 dark:border-slate-800 text-[12.5px] font-medium truncate ${
                        accessMode === 'private'
                          ? 'text-[#633BF5] dark:text-violet-300'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Invited &amp; like-minded only
                    </div>
                  </button>
                </div>
              </div>
            </>
          ) : blueprint ? (
            <>
              {/* Step 2: Review Generated Server Blueprint */}
              <div className="space-y-3.5">
                <div className="flex items-start gap-3.5">
                  <ServerAvatar
                    name={editableServerName}
                    avatar={pickServerAvatarForCategory(
                      blueprint.category,
                      blueprint.tags,
                      `${prompt} ${editableServerName}`
                    )}
                    size="xl"
                    shape="rounded"
                    className="!w-[60px] !h-[60px] rounded-[12px] border border-slate-200/80 dark:border-slate-800 shadow-xs shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <input
                      type="text"
                      value={editableServerName}
                      onChange={(e) => setEditableServerName(e.target.value)}
                      maxLength={70}
                      aria-label="Nest Name"
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] font-semibold text-slate-900 dark:text-white placeholder:text-[14px] focus:outline-none focus:border-[#633BF5]"
                    />
                    {(() => {
                      const seen = new Set<string>();
                      const headerTopics = [blueprint.category, ...blueprint.tags].filter((item) => {
                        const key = item.trim().toLowerCase();
                        if (!key || seen.has(key)) return false;
                        seen.add(key);
                        return true;
                      }).slice(0, 4);
                      return (
                        <div className="text-[13px] text-slate-500 dark:text-slate-400 truncate px-0.5">
                          {headerTopics.map((topic, idx) => (
                            <React.Fragment key={topic}>
                              {idx > 0 && <span aria-hidden="true"> · </span>}
                              <span>{topic}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>

                <div>
                  <label className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 block mb-1.5 px-0.5">
                    About
                  </label>
                  <textarea
                    rows={3}
                    value={editableDescription}
                    onChange={(e) => setEditableDescription(e.target.value)}
                    data-nest-modal-field="13.5"
                    data-create-nest-placeholder="13.5"
                    data-review-nest-about="true"
                    className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[13.5px] text-slate-800 dark:text-slate-200 placeholder:text-[13.5px] focus:outline-none focus:border-[#633BF5] resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Auto-Invited Matched Peers (consistent layout with Create Server & Server Description) */}
              <div className="pt-1 space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <h3 className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    <span>
                      {!autoInviteEnabled && hasUsedAutoInviteTrial
                        ? 'Invite Peers'
                        : `Matched Peers to Auto-Invite (${selectedInviteIds.size}/${unlockedMatchedRows.length})`}
                    </span>
                  </h3>
                  {unlockedMatchedRows.length > 0 && (
                    <button
                      type="button"
                      onClick={handleToggleAllInvites}
                      className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 hover:underline shrink-0 cursor-pointer"
                    >
                      {selectedInviteIds.size === unlockedMatchedRows.length ? 'Unselect all' : 'Select all'}
                    </button>
                  )}
                </div>

                {(() => {
                  const indexedRows = matchedMemberRows.map((row, idx) => ({
                    ...row,
                    isBlurred: isFreePlan && idx >= unlockedPeerCount,
                  }));

                  const hasExpandablePeers = indexedRows.length > 4;
                  const displayedRows =
                    showAllPeers || !hasExpandablePeers
                      ? indexedRows
                      : [
                          ...indexedRows.filter((r) => !r.isBlurred).slice(0, blurredPeerCount > 0 ? 3 : 4),
                          ...(blurredPeerCount > 0
                            ? indexedRows.filter((r) => r.isBlurred).slice(0, 1)
                            : []),
                        ];

                  return (
                    <div className="space-y-3">
                      <div
                        className={`divide-y divide-slate-200/75 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 ${
                          showAllPeers ? 'max-h-[380px] overflow-y-auto' : 'overflow-hidden'
                        }`}
                      >
                        {displayedRows.map(({ member, isBlurred }) => {
                          const isChecked = !isBlurred && selectedInviteIds.has(member.id);

                          if (isBlurred) {
                            return (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => {
                                  setSubscriptionNoticeMode('peers');
                                  setShowSubscriptionModal(true);
                                }}
                                className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left transition-colors cursor-pointer bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100/80 dark:hover:bg-slate-800"
                              >
                                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0">
                                  <img
                                    src={member.avatar}
                                    alt="Locked matched member"
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover blur-[6px] scale-110 select-none"
                                  />
                                  <span className="absolute inset-0 bg-slate-950/25 flex items-center justify-center">
                                    <Lock className="w-4 h-4 text-white drop-shadow-xs" />
                                  </span>
                                </div>

                                <div className="flex-1 min-w-0 blur-[4.5px] select-none pointer-events-none">
                                  <div className="text-[14px] font-semibold text-slate-900 dark:text-white truncate leading-tight">
                                    {member.name}
                                  </div>
                                  <div className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-tight">
                                    {effectiveLocations.length > 0 && member.location
                                      ? `${member.role} · ${member.location}`
                                      : member.role}
                                  </div>
                                </div>

                                <span className="min-w-[104px] px-4 py-1.5 rounded-full bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 text-[13px] font-semibold flex items-center justify-center gap-1.5 shrink-0">
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Unlock</span>
                                </span>
                              </button>
                            );
                          }

                          return (
                            <div
                              key={member.id}
                              className={`w-full px-4 py-3.5 flex items-center gap-3.5 text-left transition-colors ${
                                isChecked
                                  ? 'bg-[#F5F2FF]/65 dark:bg-violet-950/25'
                                  : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setViewingMemberProfile(member)}
                                className="flex items-center gap-3.5 flex-1 min-w-0 text-left cursor-pointer group"
                                aria-label={`View ${member.name}'s profile`}
                              >
                                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0 transition-shadow group-hover:ring-2 group-hover:ring-indigo-400">
                                  <img
                                    src={member.avatar}
                                    alt={member.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="text-[14px] font-semibold text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-violet-300 transition-colors truncate leading-tight">
                                    {member.name}
                                  </div>
                                  <div className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-tight">
                                    {effectiveLocations.length > 0 && member.location
                                      ? `${member.role} · ${member.location}`
                                      : member.role}
                                  </div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleInviteMember(member.id)}
                                className="p-1.5 -mr-1.5 rounded-xl cursor-pointer shrink-0 transition-transform active:scale-95"
                                aria-label={
                                  isChecked
                                    ? `Remove ${member.name} from auto-invite`
                                    : `Include ${member.name} in auto-invite`
                                }
                                aria-pressed={isChecked}
                              >
                                <div
                                  className={`w-[26px] h-[26px] rounded-lg flex items-center justify-center transition-colors ${
                                    isChecked
                                      ? 'bg-[#633BF5] text-white'
                                      : 'border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800'
                                  }`}
                                >
                                  {isChecked && <Check className="w-4 h-4 stroke-[2.6]" />}
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Wider Option Bar to see all matched peers */}
                      {hasExpandablePeers && (
                        <button
                          type="button"
                          onClick={() => setShowAllPeers((prev) => !prev)}
                          className="w-full min-h-[46px] py-3 px-5 rounded-xl bg-slate-100/95 hover:bg-slate-200/85 dark:bg-slate-800/85 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-[14px] font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <span>
                            {showAllPeers
                              ? 'Show fewer'
                              : `See all matched peers (${matchedMemberRows.length})`}
                          </span>
                          {showAllPeers ? (
                            <ChevronUp className="w-4.5 h-4.5" />
                          ) : (
                            <ChevronDown className="w-4.5 h-4.5" />
                          )}
                        </button>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Continuous Public Auto-Invite Toggle (below See all matched peers) */}
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                      <span>Continuously invite new peers</span>
                    </div>
                    <p className="text-[13.5px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                      {continuousAutoInvite
                        ? 'Auto-invite future matched peers while public. Change in Nest Settings.'
                        : isAutoInviteLocked
                        ? 'Free trial ended (2/2 nests). Invite selected peers normally, or unlock Auto-Invite:'
                        : 'Invite selected peers only. Turn on anytime in Nest Settings.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={continuousAutoInvite}
                    aria-label="Continuously invite new peers"
                    onClick={handleToggleContinuousAutoInvite}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                      continuousAutoInvite ? 'bg-[#633BF5]' : 'bg-[#CBD5E1] dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        continuousAutoInvite ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {(isAutoInviteLocked || showReviewAutoInviteOptions) && isAutoInviteLocked && (
                  <div
                    ref={reviewUnlockOptionsRef}
                    className="space-y-3.5 animate-in fade-in duration-150"
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      {/* Left: Subscription Plan Card */}
                      <div className="p-3.5 rounded-2xl border border-[#C4ADFF] dark:border-violet-500/45 bg-[#F8F5FF] dark:bg-violet-950/35 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#522EE8] dark:text-violet-200 leading-tight">
                            <Crown className="w-4 h-4 text-[#633BF5] dark:text-violet-300 shrink-0" />
                            <span>Subscription Plan</span>
                          </div>
                          <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-snug">
                            Get Auto-Invite with a plan or single nest ($0.49).
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingToggleTarget('review');
                            setSubscriptionNoticeMode('autoinvite');
                            setShowSubscriptionModal(true);
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                        >
                          View Plans
                        </button>
                      </div>

                      {/* Right: Save Points Card */}
                      <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/85 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-900 dark:text-white leading-tight">
                              <Gift className="w-4 h-4 text-[#633BF5] dark:text-violet-300 shrink-0" />
                              <span>Save Points</span>
                            </span>
                            <span className="text-[12.5px] font-semibold px-2 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800 text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                              {croniumPoints}/{AUTO_INVITE_POINTS_COST}
                            </span>
                          </div>
                          <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-snug">
                            Complete community challenges to earn points.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRedeemPointsForAutoInvite('review')}
                          className={`w-full py-2.5 px-3 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                            croniumPoints >= AUTO_INVITE_POINTS_COST
                              ? 'bg-[#633BF5] hover:bg-[#552EE8] text-white'
                              : 'bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {croniumPoints >= AUTO_INVITE_POINTS_COST
                            ? `Use ${AUTO_INVITE_POINTS_COST} pts`
                            : 'Earn Points'}
                        </button>
                      </div>
                    </div>

                    {showPointsActivitiesTarget === 'review' && (
                      <div
                        ref={pointsChallengesRef}
                        className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] animate-in fade-in duration-150"
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
                            Community Challenges to Save Points
                          </span>
                          <span className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-300 tabular-nums shrink-0">
                            {croniumPoints} / {AUTO_INVITE_POINTS_COST} pts
                          </span>
                        </div>
                        <div className="divide-y divide-slate-200/75 dark:divide-slate-800">
                          {FUN_POINTS_ACTIVITIES.map((act) => {
                            const isDone = completedActivityIds.includes(act.id);
                            return (
                              <div
                                key={act.id}
                                className="flex items-center justify-between gap-3 py-3.5 first:pt-3 last:pb-0.5"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug">
                                    {act.title}
                                  </div>
                                  <div className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                                    {act.description}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={isDone}
                                  onClick={() => handleCompleteFunActivity(act.id, act.points)}
                                  className={`px-3.5 py-1.5 rounded-full text-[13px] shrink-0 whitespace-nowrap transition-colors ${
                                    isDone
                                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold cursor-default'
                                      : 'bg-[#633BF5] hover:bg-[#552EE8] text-white font-semibold cursor-pointer'
                                  }`}
                                >
                                  {isDone ? 'Done ✓' : `+${act.points} pts`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Editable Auto-Invite Message with Friendly Short Placeholder + AI Generate Option */}
              {matchedMemberRows.length > 0 && (
                <div className="pt-1 space-y-2">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <label
                      htmlFor="ai-auto-invite-note"
                      className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 block"
                    >
                      Auto-Invite Note
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateAIInviteNote}
                      disabled={isGeneratingInviteNote}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700 transition-colors disabled:opacity-60 cursor-pointer shrink-0"
                    >
                      {isGeneratingInviteNote ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#633BF5] dark:text-violet-300" />
                          <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                            Writing...
                          </span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#633BF5] dark:text-violet-300" />
                          <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                            {editableInviteNote.trim() ? 'Regenerate with AI' : 'Generate with AI'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    id="ai-auto-invite-note"
                    rows={3}
                    value={editableInviteNote}
                    onChange={(e) => setEditableInviteNote(e.target.value)}
                    placeholder="Hey! Would love for you to join us here."
                    data-nest-modal-field="14"
                    data-create-nest-placeholder="14"
                    className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-700 dark:text-slate-200 placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] resize-none leading-relaxed"
                  />
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Sticky Bottom CTA Footer */}
        <div className="px-4 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
          {step === 'compose' ? (
            <button
              type="button"
              onClick={handleGenerateBlueprint}
              disabled={!canGenerate || isGenerating}
              className="w-full min-h-[48px] px-5 py-3 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-[15px] shadow-[0_8px_20px_rgba(91,60,245,0.28)] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-[18px] h-[18px] animate-spin shrink-0" />
                  <span>Matching peers &amp; building nest...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-[18px] h-[18px] shrink-0" />
                  <span>Generate Nest &amp; Match People</span>
                  <ArrowRight className="w-[18px] h-[18px] shrink-0" />
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStep('compose')}
                className="min-h-[48px] px-5 py-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[15px] transition-colors cursor-pointer shrink-0"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={handleLaunchServer}
                className="flex-1 min-h-[48px] px-5 py-3 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white font-bold text-[15px] shadow-[0_8px_20px_rgba(91,60,245,0.26)] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-[18px] h-[18px] shrink-0" />
                <span>
                  {selectedInviteIds.size > 0
                    ? `Create Nest & Invite ${selectedInviteIds.size}`
                    : 'Create Nest'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Subscription Plan Modal for Unlocking Blurred Matched Peers or Auto-Invite */}
      <PremiumUnlockModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        onUnlock={(plan) => {
          const unlockedAddon = loadActiveCustomAddons().curatedServersQty > 0;
          if (plan) {
            onUnlockPlan?.(plan);
            if (plan !== 'free' || unlockedAddon) {
              if (pendingToggleTarget === 'compose' || subscriptionNoticeMode === 'autoinvite') {
                setAutoInviteEnabled(true);
                setContinuousAutoInvite(true);
                setShowComposeAutoInviteOptions(false);
                setShowReviewAutoInviteOptions(false);
              }
              if (autoInviteEnabled || pendingToggleTarget === 'compose') {
                setSelectedInviteIds(new Set(matchedMemberRows.map((r) => r.member.id)));
              }
            }
          }
          setPendingToggleTarget(null);
          setShowSubscriptionModal(false);
        }}
        currentPlan={userPlan}
        zIndexClassName="z-[70]"
        bannerNotice={
          subscriptionNoticeMode === 'nestlimit'
            ? {
                title: `Nest Limit Reached (${currentNestCount ?? effectiveMaxNests}/${effectiveMaxNests} Nests)`,
                subtitle:
                  userPlan === 'plus'
                    ? 'Your 30 total nests (joined & created) are full. Upgrade to Cronium Ultra for up to 50 total nests.'
                    : 'Your 20 total nests (joined & created) are full. Upgrade to Cronium Pro (30 nests) or Cronium Ultra (50 nests).',
                highlightPlan: userPlan === 'plus' ? 'pro' : undefined,
              }
            : subscriptionNoticeMode === 'autoinvite'
            ? {
                title: 'Unlock Auto-Invite & Curated Nests',
                subtitle:
                  'Choose a plan or get 1 curated nest ($0.49) to turn on Auto-Invite and continuous peer matching.',
              }
            : {
                title: 'Unlock All Matched Peers',
                subtitle:
                  'Subscribe to unblur every matched profile and invite your full group at once.',
              }
        }
      />

      {/* Full Member Profile Viewer when clicking a visible matched peer */}
      <MemberProfileModal
        member={viewingMemberProfile}
        serverName={editableServerName || blueprint?.serverName || 'New Nest'}
        onClose={() => setViewingMemberProfile(null)}
        isConnected={
          viewingMemberProfile ? followService.isFollowing(viewingMemberProfile.id) : false
        }
        onConnect={(member) => followService.toggleFollow(member.id, member.name)}
        userPlan={userPlan}
        onUnlockPlan={onUnlockPlan}
        zIndexClass="z-[70]"
      />
    </div>
  );
};

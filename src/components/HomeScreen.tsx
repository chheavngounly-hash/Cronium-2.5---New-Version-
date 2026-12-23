import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, Mic, Square, Check, ChevronRight, ChevronDown, X, Lock, Target, Heart, History, Zap, Crown, Send, MessageSquare } from 'lucide-react';
import { Community, PromptHistoryItem, UserPlan } from '../types';
import { notificationService } from '../services/notifications';
import { PremiumUnlockModal } from './PremiumUnlockModal';
import { CommunityLimitCard, CroniumProLimitsModal } from './CommunityLimitPanel';
import { CroniumLogo } from './CroniumLogo';
import { ServerAvatar } from './ServerAvatar';
import {
  getTopFiveRelevantServers,
  getRelevantServersRanked,
  extractTopicsFromPrompt,
  ensureUniqueServers,
} from '../utils/serverMatcher';
import { OnboardingGuidance } from './OnboardingGuidance';
import { PromptHistoryModal } from './PromptHistoryModal';
import { loadPromptHistory, savePromptHistoryItem, deletePromptHistoryItem, clearAllPromptHistory } from '../data/promptHistoryData';
import { GamificationDashboard } from './GamificationDashboard';
import { gamificationService, MAX_FREE_EARNED_SERVER_SLOTS } from '../utils/gamificationService';
import { useVoiceCapture, VoicePromptStage } from '../hooks/useVoiceCapture';
import {
  GeminiAgentChatView,
  AgentChatMessage,
  AgentChatSession,
  AgentAppContext,
} from './GeminiAgentChatModal';

const AGENT_HISTORY_STORAGE_KEY = 'cronium_ai_chat_sessions_v1';

const createAgentSessionId = () =>
  `cronium-ai-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const deriveSessionTitle = (msgs: AgentChatMessage[]): string => {
  const firstUser = msgs.find((m) => m.role === 'user');
  if (!firstUser) return 'New Conversation';
  if (firstUser.text.trim()) {
    const clean = firstUser.text.replace(/\s+/g, ' ').trim();
    return clean.length > 52 ? `${clean.slice(0, 52)}...` : clean;
  }
  if (firstUser.attachments && firstUser.attachments.length > 0) {
    return firstUser.attachments.length === 1
      ? firstUser.attachments[0].name
      : `${firstUser.attachments[0].name} +${firstUser.attachments.length - 1}`;
  }
  return 'New Conversation';
};

const loadStoredAgentSessions = (): AgentChatSession[] => {
  try {
    const raw = localStorage.getItem(AGENT_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (s): s is AgentChatSession =>
          Boolean(s && typeof s === 'object' && typeof s.id === 'string' && Array.isArray(s.messages))
      )
      .slice(0, 30);
  } catch {
    return [];
  }
};

const persistAgentSessions = (sessions: AgentChatSession[]) => {
  try {
    // Strip heavy raw base64 payloads for storage safety while preserving small image thumbnails & text files
    const compact = sessions.slice(0, 25).map((session) => ({
      ...session,
      messages: session.messages.map((msg) => ({
        ...msg,
        isStreaming: false,
        statusLabel: undefined,
        statusPhase: undefined,
        attachments: msg.attachments?.map((att) => ({
          id: att.id,
          name: att.name,
          mimeType: att.mimeType,
          size: att.size,
          kind: att.kind,
          previewUrl:
            att.kind === 'image' && att.previewUrl && att.previewUrl.length <= 220_000
              ? att.previewUrl
              : undefined,
          textContent: att.textContent ? att.textContent.slice(0, 8000) : undefined,
        })),
      })),
    }));
    localStorage.setItem(AGENT_HISTORY_STORAGE_KEY, JSON.stringify(compact));
  } catch {
    // Ignore storage quota errors cleanly
  }
};

// Attached-image pill style: soft slate pill when unselected; Find my communities purple when selected
const ML_BAR_STYLE = {
  bg: 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700',
  text: 'text-[#334155] dark:text-slate-200',
  selected: 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white font-semibold shadow-xs',
};

const INITIAL_VISIBLE_SUGGESTIONS = 9;
const SUGGESTIONS_STEP = 10;

// Popular Topics bars (29 total: 9 visible initially + 20 additional revealed 10 at a time)
const ALL_INTERESTS = [
  'Machine Learning',
  'Space',
  'Gaming',
  'Physics',
  'Travel',
  'Music',
  'Robotics',
  'Biotech',
  'Security',
  'Climate Tech',
  'Neuroscience',
  'Architecture',
  'Film & Cinema',
  'Philosophy',
  'Economics',
  'Design Systems',
  'Astronomy',
  'Cybersecurity',
  'Startups',
  'Literature',
  'Web3 & Crypto',
  'Culinary Arts',
  'Psychology',
  'Quantum Computing',
  'Urbanism',
  'Sustainability',
  'Indie Games',
  'History',
  'Product Design',
].map((name) => ({ name, ...ML_BAR_STYLE }));

// Popular Offline & Fun bars (29 total: 9 visible initially + 20 additional revealed 10 at a time)
const ALL_HOBBIES = [
  'Photography',
  'Chess',
  'Digital Art',
  'Reading',
  'Hiking',
  'Music Production',
  '3D Printing',
  'Synths',
  'Coffee',
  'Bouldering',
  'Cooking',
  'Board Games',
  'Cycling',
  'Surfing',
  'Running',
  'Gardening',
  'Woodworking',
  'Pottery',
  'Camping',
  'Tennis',
  'Sketching',
  'Vinyl Collecting',
  'Stargazing',
  'Baking',
  'Skateboarding',
  'Kayaking',
  'Origami',
  'Stand-up Comedy',
  'Mixology',
].map((name) => ({ name, ...ML_BAR_STYLE }));

// Popular Right Now bars (29 total: 9 visible initially + 20 additional revealed 10 at a time)
const ALL_GOALS = [
  'Build an AI Startup',
  'Find Hackathon Team',
  'Publish Research',
  'Open-Source Projects',
  'Learn Robotics',
  'Career Mentorship',
  'Ship an MVP',
  'Study Group',
  'Co-Founder',
  'Find a Mentor',
  'Launch a Side Project',
  'Join a Reading Club',
  'Practice Public Speaking',
  'Find Local Friends',
  'Collaborate on Music',
  'Build a Portfolio',
  'Interview Prep',
  'Learn a New Language',
  'Start a Podcast',
  'Join a Running Group',
  'Climate Tech Projects',
  'Design Critique',
  'Explore Freelancing',
  'Attend Local Meetups',
  'Find a Coding Buddy',
  'Hardware Prototyping',
  'Explore Grad School',
  'Grow a Newsletter',
  'Host a Workshop',
].map((name) => ({ name, ...ML_BAR_STYLE }));

const VOICE_BAR_HEIGHT_CLASSES = ['h-1.5', 'h-2', 'h-2.5', 'h-3.5', 'h-4'];

interface HomeScreenProps {
  onFindCommunities?: (
    selectedInterests: string[],
    promptDetails?: { interests: string[]; hobbies: string[]; goals: string[] },
    isSilent?: boolean | { silent?: boolean }
  ) => void;
  onOpenNotifications?: () => void;
  unreadNotificationsCount?: number;
  communities?: Community[];
  onToggleJoin?: (communityId: string, community?: Community, forceJoin?: boolean) => void;
  onOpenCommunity?: (community: Community, justJoined?: boolean) => void;
  onNavigateToServers?: () => void;
  onNavigateToFeed?: () => void;
  onNavigateToProfile?: () => void;
  hasPrompted?: boolean;
  savedInterests?: string[];
  savedHobbies?: string[];
  savedGoals?: string[];
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  bottomNav?: React.ReactNode;
  resetTrigger?: number;
}

// Minimalist, compact progress indicator: simpler, sleek, and takes up minimal vertical space
const CurvedProgressBar: React.FC<{
  currentStep: 1 | 2 | 3 | 4; // 1 = Right Now, 2 = Topics, 3 = Offline & Fun, 4 = Completed
  itemCount?: number;
  hasInput?: boolean;
}> = ({ currentStep, itemCount = 0, hasInput = false }) => {
  let progressPercent = 33;
  let stepTitle = 'Step 1 of 3 · Right Now';

  if (currentStep === 1) {
    const filledBonus = (hasInput ? 8 : 0) + Math.min(15, itemCount * 7);
    progressPercent = Math.min(33.3, 15 + filledBonus);
    stepTitle = 'Step 1 of 3 · Right Now';
  } else if (currentStep === 2) {
    const filledBonus = (hasInput ? 8 : 0) + Math.min(18, itemCount * 8);
    progressPercent = Math.min(66.6, 45 + filledBonus);
    stepTitle = 'Step 2 of 3 · Topics';
  } else if (currentStep === 3) {
    const filledBonus = (hasInput ? 8 : 0) + Math.min(18, itemCount * 8);
    progressPercent = Math.min(95, 76 + filledBonus);
    stepTitle = 'Step 3 of 3 · Offline & Fun';
  } else {
    progressPercent = 100;
    stepTitle = 'All Prompts Completed';
  }

  return (
    <div className="w-full px-2 py-0.5 space-y-1 text-left">
      <div className="flex items-center justify-between text-[14px] text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-[14px]">
          <span className="w-2 h-2 rounded-full bg-[#633BF5] animate-pulse shrink-0" />
          <span>{stepTitle}</span>
        </span>
        <span className="font-bold text-[#633BF5] dark:text-[#9D78FF] font-mono tabular-nums text-[14px]">
          {Math.round(progressPercent)}%
        </span>
      </div>

      {/* Minimalist 3-segment progress indicator - ultra clean, simple, and space-saving */}
      <div className="grid grid-cols-3 gap-1.5 w-full">
        <div className="h-1.5 rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] dark:from-[#9D78FF] dark:to-[#6B3BF6] rounded-full transition-all duration-300"
            style={{
              width: currentStep > 1 ? '100%' : `${Math.min(100, (progressPercent / 33.3) * 100)}%`,
            }}
          />
        </div>
        <div className="h-1.5 rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#5B3CF5] to-rose-500 dark:from-[#9D78FF] dark:to-rose-400 rounded-full transition-all duration-300"
            style={{
              width:
                currentStep > 2
                  ? '100%'
                  : currentStep === 2
                  ? `${Math.min(100, Math.max(10, ((progressPercent - 33.3) / 33.3) * 100))}%`
                  : '0%',
            }}
          />
        </div>
        <div className="h-1.5 rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-500 to-emerald-500 dark:from-rose-400 dark:to-emerald-400 rounded-full transition-all duration-300"
            style={{
              width:
                currentStep >= 4
                  ? '100%'
                  : currentStep === 3
                  ? `${Math.min(100, Math.max(10, ((progressPercent - 66.6) / 33.4) * 100))}%`
                  : '0%',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onFindCommunities,
  onOpenNotifications,
  unreadNotificationsCount = 0,
  communities = [],
  onToggleJoin,
  onOpenCommunity,
  onNavigateToServers,
  onNavigateToFeed,
  onNavigateToProfile,
  hasPrompted = false,
  savedInterests,
  savedHobbies,
  savedGoals,
  userPlan = 'free',
  onUnlockPlan,
  bottomNav,
  resetTrigger,
}) => {
  // Multi-step onboarding prompts: 'goals' (Right Now) -> 'interests' (Topics) -> 'hobbies' (Offline & Fun) -> 'completed'
  const [promptStage, setPromptStage] = useState<'interests' | 'hobbies' | 'goals' | 'completed'>(
    hasPrompted ? 'completed' : 'goals'
  );

  // Active loop step once onboarding is finished or in loop mode: 'goals' | 'interests' | 'hobbies' | null
  // Defaults to null (renders Right Now first) until another step is selected
  const [loopStage, setLoopStage] = useState<'interests' | 'hobbies' | 'goals' | null>(null);
  // Tracks which of the 3 prompts have been submitted in the current post-onboarding round
  const [loopSubmittedStages, setLoopSubmittedStages] = useState<
    Array<'interests' | 'hobbies' | 'goals'>
  >([]);
  const [pendingLoopAnswers, setPendingLoopAnswers] = useState<{
    interests?: string[];
    hobbies?: string[];
    goals?: string[];
  }>({});

  // Prompt History & Past Servers state
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [promptHistory, setPromptHistory] = useState<PromptHistoryItem[]>(() => loadPromptHistory());
  const [activeHistoryPrompt, setActiveHistoryPrompt] = useState<PromptHistoryItem | null>(null);

  // Topics state (Prompt 2) - 9 bars visible immediately; centered icon reveals +10 more per click
  const [interestInput, setInterestInput] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [promptedInterests, setPromptedInterests] = useState<string[] | null>(
    hasPrompted ? (savedInterests || null) : null
  );
  const [visibleInterestsCount, setVisibleInterestsCount] = useState(INITIAL_VISIBLE_SUGGESTIONS);

  // Offline & Fun state (Prompt 3) - 9 bars visible immediately; centered icon reveals +10 more per click
  const [hobbyInput, setHobbyInput] = useState('');
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);
  const [promptedHobbies, setPromptedHobbies] = useState<string[] | null>(
    hasPrompted ? (savedHobbies || null) : null
  );
  const [visibleHobbiesCount, setVisibleHobbiesCount] = useState(INITIAL_VISIBLE_SUGGESTIONS);

  // Right Now state (Prompt 1) - 9 bars visible immediately; centered icon reveals +10 more per click
  const [goalInput, setGoalInput] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [promptedGoals, setPromptedGoals] = useState<string[] | null>(
    hasPrompted ? (savedGoals || null) : null
  );
  const [visibleGoalsCount, setVisibleGoalsCount] = useState(INITIAL_VISIBLE_SUGGESTIONS);

  // Bonus server slots from gamification dashboard quests
  const [bonusSlotsState, setBonusSlotsState] = useState(() => gamificationService.getBonusServerSlots());
  const [showGamificationModal, setShowGamificationModal] = useState(false);

  useEffect(() => {
    return gamificationService.subscribe(() => {
      setBonusSlotsState(gamificationService.getBonusServerSlots());
    });
  }, []);

  const [pendingCommunity, setPendingCommunity] = useState<Community | null>(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showGeminiAssistant, setShowGeminiAssistant] = useState(false);
  const [assistantSessions, setAssistantSessions] = useState<AgentChatSession[]>(() =>
    loadStoredAgentSessions()
  );
  const [assistantMessages, setAssistantMessages] = useState<AgentChatMessage[]>([]);
  const [assistantSessionId, setAssistantSessionId] = useState(() => createAgentSessionId());

  useEffect(() => {
    if (assistantMessages.length === 0) return;
    const hasSettledContent = assistantMessages.some(
      (m) => m.role === 'user' || (!m.isStreaming && Boolean(m.text.trim()))
    );
    if (!hasSettledContent) return;

    setAssistantSessions((prev) => {
      const existing = prev.find((s) => s.id === assistantSessionId);
      const updatedSession: AgentChatSession = {
        id: assistantSessionId,
        title: deriveSessionTitle(assistantMessages),
        updatedAt: Date.now(),
        messages: assistantMessages,
      };
      const next = existing
        ? [updatedSession, ...prev.filter((s) => s.id !== assistantSessionId)]
        : [updatedSession, ...prev].slice(0, 25);
      persistAgentSessions(next);
      return next;
    });
  }, [assistantMessages, assistantSessionId]);
  const [promptGuidanceMessage, setPromptGuidanceMessageState] = useState<string | null>(null);
  const promptGuidanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastResetTriggerRef = useRef<number>(resetTrigger ?? 0);

  useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger !== lastResetTriggerRef.current) {
      lastResetTriggerRef.current = resetTrigger;
      setLoopStage(null);
      setActiveHistoryPrompt(null);
      setShowHistoryModal(false);
      setShowGamificationModal(false);
      setShowPremiumModal(false);
      setShowProLimitsModal(false);
      setShowGeminiAssistant(false);
      setPendingCommunity(null);
    }
  }, [resetTrigger]);

  const setPromptGuidanceMessage = (message: string | null) => {
    if (promptGuidanceTimerRef.current) {
      clearTimeout(promptGuidanceTimerRef.current);
      promptGuidanceTimerRef.current = null;
    }
    setPromptGuidanceMessageState(message);
    if (message) {
      promptGuidanceTimerRef.current = setTimeout(() => {
        setPromptGuidanceMessageState(null);
        promptGuidanceTimerRef.current = null;
      }, 2400);
    }
  };

  const homeScrollRef = useRef<HTMLDivElement>(null);
  const matchedCommunitiesRef = useRef<HTMLDivElement>(null);
  const promptCardEndRef = useRef<HTMLDivElement>(null);
  const pendingScrollToMatchesRef = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);

  const scrollPromptCardToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const runScroll = () => {
      const container = homeScrollRef.current;
      if (!hasPrompted && container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior,
        });
        return;
      }
      const target = promptCardEndRef.current;
      if (container && target) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const bottomDelta = targetRect.bottom - containerRect.bottom + 16;
        if (bottomDelta > 0) {
          container.scrollTo({
            top: container.scrollTop + bottomDelta,
            behavior,
          });
        }
      } else if (target) {
        target.scrollIntoView({ behavior, block: 'end' });
      }
    };
    requestAnimationFrame(() => {
      runScroll();
      window.setTimeout(runScroll, 80);
    });
  };

  const scrollToMatchedCommunities = (behavior: ScrollBehavior = 'smooth') => {
    const container = homeScrollRef.current;
    const target =
      matchedCommunitiesRef.current || document.getElementById('matched-communities-section');
    if (container && target) {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const topOffset = container.scrollTop + (targetRect.top - containerRect.top) - 12;
      container.scrollTo({
        top: Math.max(0, topOffset),
        behavior,
      });
    } else if (target) {
      target.scrollIntoView({ behavior, block: 'start' });
    }
  };

  useEffect(() => {
    return () => {
      if (promptGuidanceTimerRef.current) {
        clearTimeout(promptGuidanceTimerRef.current);
      }
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  // Feedback bar -> send-only submission via server-side /api/feedback proxy (eliminates CORS errors on spreadsheet webhooks)
  const rawFeedbackWebhookUrl = (import.meta.env.VITE_FEEDBACK_WEBHOOK_URL || '').trim();
  const extractedClientWebhookMatch = rawFeedbackWebhookUrl.match(/https?:\/\/[^\s"'`<>]+/i);
  const FEEDBACK_WEBHOOK_URL = extractedClientWebhookMatch ? extractedClientWebhookMatch[0] : '';
  const feedbackInputRef = useRef<HTMLInputElement>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [feedbackSentNotice, setFeedbackSentNotice] = useState<string | null>(null);
  const [feedbackHint, setFeedbackHint] = useState<string | null>(null);
  const [extraMatchedCount, setExtraMatchedCount] = useState(0);
  const [premiumBannerNotice, setPremiumBannerNotice] = useState<{
    title: string;
    subtitle: string;
    highlightPlan?: 'plus' | 'pro';
  } | null>(null);
  const [showProLimitsModal, setShowProLimitsModal] = useState(false);

  // Clamp extra loaded communities strictly whenever plan changes (Free: 5, Pro: 10, Ultra: 15)
  useEffect(() => {
    const maxExtraForPlan = userPlan === 'pro' ? 10 : userPlan === 'plus' ? 5 : 0;
    setExtraMatchedCount((prev) => Math.min(prev, maxExtraForPlan));
  }, [userPlan]);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSendingFeedback) return;

    const trimmed = feedbackText.trim();
    if (!trimmed) {
      setFeedbackHint('Write your feedback or comments before sending.');
      feedbackInputRef.current?.focus();
      return;
    }

    setFeedbackHint(null);
    setFeedbackSentNotice(null);
    setIsSendingFeedback(true);

    try {
      const apiRes = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: trimmed }),
      });

      if (apiRes.status !== 404) {
        const payload = await apiRes.json().catch(() => null);
        if (!apiRes.ok) {
          setFeedbackHint(
            payload?.error || 'Could not send feedback right now. Please try again.'
          );
          setIsSendingFeedback(false);
          return;
        }
        notificationService.playSentChime();
        setFeedbackText('');
        setFeedbackSentNotice('Feedback sent! Thank you.');
        setIsSendingFeedback(false);
        return;
      }

      // Fallback only if backend proxy route is unavailable (404)
      if (FEEDBACK_WEBHOOK_URL) {
        const lowerUrl = FEEDBACK_WEBHOOK_URL.toLowerCase();
        if (
          (lowerUrl.includes('sharepoint.com/:x:') ||
            lowerUrl.includes('onedrive.live.com') ||
            lowerUrl.includes('1drv.ms'))
        ) {
          setFeedbackHint(
            'A SharePoint Excel view link cannot accept direct writes. Use a Power Automate HTTP webhook URL.'
          );
          setIsSendingFeedback(false);
          return;
        }

        const body = JSON.stringify({
          comment: trimmed,
          feedback: trimmed,
          message: trimmed,
          submittedAt: new Date().toISOString(),
        });

        try {
          const directRes = await fetch(FEEDBACK_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
          });
          if (!directRes.ok) {
            throw new Error(`HTTP ${directRes.status}`);
          }
        } catch {
          // Retry with opaque no-cors simple POST when endpoint lacks CORS headers
          await fetch(FEEDBACK_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body,
          });
        }
      }

      notificationService.playSentChime();
      setFeedbackText('');
      setFeedbackSentNotice('Feedback sent! Thank you.');
    } catch {
      setFeedbackHint('Could not send feedback right now. Please try again.');
    } finally {
      setIsSendingFeedback(false);
    }
  };
  
  // Step-by-step guidance on first open only (before the user prompts): Step 1 (Prompt bar) -> Step 2 (Popular topics)
  const [guidanceStep, setGuidanceStep] = useState<1 | 2 | null>(() => (hasPrompted ? null : 1));
  const activeGuidanceStep: 1 | 2 | null = hasPrompted ? null : guidanceStep;

  const handleSkipGuidance = () => {
    setGuidanceStep(null);
  };

  const handleNextGuidance = () => {
    if (activeGuidanceStep === 1) {
      setGuidanceStep(2);
      scrollPromptCardToBottom('smooth');
    } else {
      setGuidanceStep(null);
    }
  };

  const handleBackGuidance = () => {
    setGuidanceStep(1);
    if (homeScrollRef.current) {
      homeScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const promptTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const interestStepTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const hobbyTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const {
    isRecording,
    recordingStage,
    audioLevels,
    toggleRecording,
    stopRecording,
  } = useVoiceCapture();

  // Synchronize completed state if hasPrompted is true externally and permanently clear onboarding guidance
  useEffect(() => {
    if (hasPrompted) {
      setPromptStage('completed');
      setGuidanceStep(null);
    }
  }, [hasPrompted]);

  // Joined count & slot allowance
  const joinedCount = communities.filter((c) => c.joined).length;
  const effectiveBonusSlots =
    userPlan === 'free'
      ? Math.min(MAX_FREE_EARNED_SERVER_SLOTS, bonusSlotsState)
      : bonusSlotsState;
  const maxAllowedSlots =
    userPlan === 'pro'
      ? 15 + effectiveBonusSlots
      : userPlan === 'plus'
      ? 10 + effectiveBonusSlots
      : 5 + effectiveBonusSlots;

  /**
   * Justifies answers accordingly by changing and re-ranking servers when users enter differently,
   * matching custom servers and tailored images dynamically, and advancing the prompt loop if requested.
   */
  const justifyAnswersAndShiftServers = (
    stage: 'interests' | 'hobbies' | 'goals',
    newItems: string[],
    advanceLoop: boolean = false
  ) => {
    let currentInterests = (promptedInterests && promptedInterests.length > 0) ? promptedInterests : selectedInterests;
    let currentHobbies = (promptedHobbies && promptedHobbies.length > 0) ? promptedHobbies : selectedHobbies;
    let currentGoals = (promptedGoals && promptedGoals.length > 0) ? promptedGoals : selectedGoals;

    if (stage === 'interests') {
      currentInterests = newItems;
      setPromptedInterests(newItems);
      if (!advanceLoop) setSelectedInterests(newItems);
    } else if (stage === 'hobbies') {
      currentHobbies = newItems;
      setPromptedHobbies(newItems);
      if (!advanceLoop) setSelectedHobbies(newItems);
    } else if (stage === 'goals') {
      currentGoals = newItems;
      setPromptedGoals(newItems);
      if (!advanceLoop) setSelectedGoals(newItems);
    }

    const allSignals = Array.from(
      new Set([...currentInterests, ...currentHobbies, ...currentGoals])
    );

    // Sound is ONLY heard after sending the final prompt in the loop
    const isThirdPrompt = stage === 'hobbies' && advanceLoop;
    onFindCommunities?.(
      allSignals,
      {
        interests: currentInterests,
        hobbies: currentHobbies,
        goals: currentGoals,
      },
      !isThirdPrompt
    );

    if (advanceLoop) {
      if (stage === 'goals') {
        setLoopStage('interests');
      } else if (stage === 'interests') {
        setLoopStage('hobbies');
      } else {
        setLoopStage('goals');
      }
    }
  };

  // Helper to add or toggle an item in a comma-separated string
  const computeToggledItems = (currentInput: string, itemToToggle: string): string[] => {
    const trimmed = currentInput.trim();
    if (!trimmed) {
      return [itemToToggle];
    }
    const items = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const existsIndex = items.findIndex(
      (item) => item.toLowerCase() === itemToToggle.toLowerCase()
    );
    if (existsIndex >= 0) {
      return items.filter((_, i) => i !== existsIndex);
    }
    return [...items, itemToToggle];
  };

  // When an interest box is clicked, add/toggle it directly in the prompt bar and activate outline selection
  const toggleInterest = (interestName: string) => {
    setPromptGuidanceMessage(null);
    if (hasPrompted) {
      setLoopStage('interests');
    }
    const updatedItems = computeToggledItems(interestInput, interestName);
    setInterestInput(updatedItems.join(', '));
    setSelectedInterests(updatedItems);
  };

  // Toggle hobby into Hobbies prompt bar
  const toggleHobby = (hobbyName: string) => {
    setPromptGuidanceMessage(null);
    if (hasPrompted) {
      setLoopStage('hobbies');
    }
    const updatedItems = computeToggledItems(hobbyInput, hobbyName);
    setHobbyInput(updatedItems.join(', '));
    setSelectedHobbies(updatedItems);
  };

  // Toggle goal into Goals prompt bar
  const toggleGoal = (goalName: string) => {
    setPromptGuidanceMessage(null);
    if (hasPrompted) {
      setLoopStage('goals');
    }
    const updatedItems = computeToggledItems(goalInput, goalName);
    setGoalInput(updatedItems.join(', '));
    setSelectedGoals(updatedItems);
  };

  const handleVoiceTranscript = (fullText: string, stage: VoicePromptStage) => {
    setPromptGuidanceMessage(null);
    const parsed = extractTopicsFromPrompt(fullText);

    if (stage === 'interests') {
      setInterestInput(fullText);
      setSelectedInterests(parsed);
    } else if (stage === 'hobbies') {
      setHobbyInput(fullText);
      setSelectedHobbies(parsed);
    } else {
      setGoalInput(fullText);
      setSelectedGoals(parsed);
    }
  };

  const collapseAllBrainstorms = () => {
    setVisibleGoalsCount(INITIAL_VISIBLE_SUGGESTIONS);
    setVisibleInterestsCount(INITIAL_VISIBLE_SUGGESTIONS);
    setVisibleHobbiesCount(INITIAL_VISIBLE_SUGGESTIONS);
  };

  const finalizeOnboardingDiscover = (
    finalGoalsList: string[],
    finalInterestsList: string[],
    finalHobbiesList: string[],
    primaryStage: 'goals' | 'interests' | 'hobbies'
  ) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    setPromptedGoals(finalGoalsList);
    setPromptedInterests(finalInterestsList);
    setPromptedHobbies(finalHobbiesList);
    setPromptGuidanceMessage(null);
    setGuidanceStep(null);
    pendingScrollToMatchesRef.current = true;
    setPromptStage('completed');

    // Reset prompt bars, selected chips, and suggestion drawers back to clean state
    setInterestInput('');
    setSelectedInterests([]);
    setHobbyInput('');
    setSelectedHobbies([]);
    setGoalInput('');
    setSelectedGoals([]);
    setLoopStage(null);
    setLoopSubmittedStages([]);
    setPendingLoopAnswers({});
    collapseAllBrainstorms();

    const allSignals = Array.from(
      new Set([...finalGoalsList, ...finalInterestsList, ...finalHobbiesList])
    );

    onFindCommunities?.(
      allSignals,
      {
        interests: finalInterestsList,
        hobbies: finalHobbiesList,
        goals: finalGoalsList,
      },
      false
    );

    const matched = getTopFiveRelevantServers(
      unjoinedCommunities,
      finalInterestsList,
      finalHobbiesList,
      finalGoalsList,
      userPlan,
      primaryStage,
      joinedNamesSet,
      joinedIdsSet
    );
    setExtraMatchedCount(0);
    recordPromptToHistory(primaryStage, finalInterestsList, finalHobbiesList, finalGoalsList, matched);
  };

  // Step 1: Submit Right Now -> Transitions to Step 2 Topics in a separate interface
  const handleGoalsSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isRecording) stopRecording();
    const parsed = extractTopicsFromPrompt(goalInput);
    const toGoals = parsed.length > 0 ? parsed : selectedGoals;

    if (toGoals.length === 0 && !goalInput.trim()) {
      setPromptGuidanceMessage('Enter what you are looking for right now or tap Popular right now');
      promptTextareaRef.current?.focus({ preventScroll: true });
      return;
    }

    setPromptedGoals(toGoals);
    setSelectedGoals(toGoals);
    setPromptGuidanceMessage(null);
    setGuidanceStep(null);
    collapseAllBrainstorms();
    // Move to second prompt: Topics
    setPromptStage('interests');
  };

  // Step 2: Submit Topics -> Transitions to Step 3 Offline & Fun in a separate interface
  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isRecording) stopRecording();
    const parsed = extractTopicsFromPrompt(interestInput);
    const toPrompt = parsed.length > 0 ? parsed : selectedInterests;

    if (toPrompt.length === 0 && !interestInput.trim()) {
      setPromptGuidanceMessage('Enter your topics above, tap Popular topics, or skip to continue');
      interestStepTextareaRef.current?.focus({ preventScroll: true });
      return;
    }

    setPromptedInterests(toPrompt);
    setSelectedInterests(toPrompt);
    setPromptGuidanceMessage(null);
    collapseAllBrainstorms();
    // Move to third prompt: Offline & Fun
    setPromptStage('hobbies');
  };

  // Step 3: Submit Offline & Fun -> Completes onboarding, unlocks all features & finds communities
  const handleHobbiesSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isRecording) stopRecording();
    const parsed = extractTopicsFromPrompt(hobbyInput);
    const toHobbies = parsed.length > 0 ? parsed : selectedHobbies;

    if (toHobbies.length === 0 && !hobbyInput.trim()) {
      setPromptGuidanceMessage('Enter your hobbies above, tap Popular offline & fun, or skip to finish');
      hobbyTextareaRef.current?.focus({ preventScroll: true });
      return;
    }

    const finalGoalsList =
      promptedGoals && promptedGoals.length > 0
        ? promptedGoals
        : selectedGoals.length > 0
        ? selectedGoals
        : ['Build an AI Startup'];
    const finalInterestsList =
      promptedInterests && promptedInterests.length > 0
        ? promptedInterests
        : selectedInterests;
    const finalHobbiesList = toHobbies;

    finalizeOnboardingDiscover(finalGoalsList, finalInterestsList, finalHobbiesList, 'hobbies');
  };

  // Skip remaining prompts after completing the first prompt (Right Now)
  const handleSkipRemainingPrompts = () => {
    if (isRecording) stopRecording();
    const parsedInterests = extractTopicsFromPrompt(interestInput);
    const parsedHobbies = extractTopicsFromPrompt(hobbyInput);

    const finalGoalsList =
      promptedGoals && promptedGoals.length > 0
        ? promptedGoals
        : selectedGoals.length > 0
        ? selectedGoals
        : ['Build an AI Startup'];
    const finalInterestsList =
      parsedInterests.length > 0
        ? parsedInterests
        : promptedInterests && promptedInterests.length > 0
        ? promptedInterests
        : selectedInterests;
    const finalHobbiesList =
      parsedHobbies.length > 0
        ? parsedHobbies
        : promptedHobbies && promptedHobbies.length > 0
        ? promptedHobbies
        : selectedHobbies;

    finalizeOnboardingDiscover(
      finalGoalsList,
      finalInterestsList,
      finalHobbiesList,
      finalInterestsList.length > 0 ? 'interests' : 'goals'
    );
  };

  const finalizeLoopRound = (
    answers: {
      interests?: string[];
      hobbies?: string[];
      goals?: string[];
    },
    primaryStage: 'goals' | 'interests' | 'hobbies'
  ) => {
    const finalGoals =
      answers.goals && answers.goals.length > 0
        ? answers.goals
        : promptedGoals && promptedGoals.length > 0
        ? promptedGoals
        : ['Build an AI Startup'];
    const finalInterests =
      answers.interests && answers.interests.length > 0
        ? answers.interests
        : promptedInterests && promptedInterests.length > 0
        ? promptedInterests
        : [];
    const finalHobbies =
      answers.hobbies && answers.hobbies.length > 0
        ? answers.hobbies
        : promptedHobbies && promptedHobbies.length > 0
        ? promptedHobbies
        : [];

    setPromptedGoals(finalGoals);
    setPromptedInterests(finalInterests);
    setPromptedHobbies(finalHobbies);

    const allSignals = Array.from(
      new Set([...finalGoals, ...finalInterests, ...finalHobbies])
    );

    onFindCommunities?.(
      allSignals,
      {
        interests: finalInterests,
        hobbies: finalHobbies,
        goals: finalGoals,
      },
      false
    );

    const matched = getTopFiveRelevantServers(
      unjoinedCommunities,
      finalInterests,
      finalHobbies,
      finalGoals,
      userPlan,
      primaryStage,
      joinedNamesSet,
      joinedIdsSet
    );
    setExtraMatchedCount(0);
    recordPromptToHistory(primaryStage, finalInterests, finalHobbies, finalGoals, matched);

    // Clear all prompt inputs, selections, suggestion drawers, and round tracker for the next cycle
    setInterestInput('');
    setSelectedInterests([]);
    setHobbyInput('');
    setSelectedHobbies([]);
    setGoalInput('');
    setSelectedGoals([]);
    setLoopSubmittedStages([]);
    setPendingLoopAnswers({});
    setLoopStage('goals');
    collapseAllBrainstorms();

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    requestAnimationFrame(() => {
      scrollToMatchedCommunities('smooth');
    });
  };

  /**
   * Handles submitting in post-onboarding looping mode:
   * Order: 1 · Right Now (goals) -> 2 · Topics (interests) -> 3 · Offline & Fun (hobbies).
   * After submitting the first prompt, users can continue or skip the rest.
   */
  const handleLoopSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isRecording) stopRecording();
    setActiveHistoryPrompt(null);

    const activeStage: 'interests' | 'hobbies' | 'goals' = loopStage || 'goals';
    let toSave: string[] = [];

    if (activeStage === 'goals') {
      const parsed = extractTopicsFromPrompt(goalInput);
      toSave = parsed.length > 0 ? parsed : selectedGoals;
      if (toSave.length === 0 && !goalInput.trim()) {
        setPromptGuidanceMessage('Enter what you are looking for right now or tap Popular right now');
        promptTextareaRef.current?.focus({ preventScroll: true });
        return;
      }
    } else if (activeStage === 'interests') {
      const parsed = extractTopicsFromPrompt(interestInput);
      toSave = parsed.length > 0 ? parsed : selectedInterests;
      if (toSave.length === 0 && !interestInput.trim()) {
        setPromptGuidanceMessage('Enter your topics above, tap Popular topics, or skip the rest');
        promptTextareaRef.current?.focus({ preventScroll: true });
        return;
      }
    } else {
      const parsed = extractTopicsFromPrompt(hobbyInput);
      toSave = parsed.length > 0 ? parsed : selectedHobbies;
      if (toSave.length === 0 && !hobbyInput.trim()) {
        setPromptGuidanceMessage('Enter your hobbies above, tap Popular offline & fun, or skip the rest');
        promptTextareaRef.current?.focus({ preventScroll: true });
        return;
      }
    }

    setPromptGuidanceMessage(null);

    const nextAnswers = {
      ...pendingLoopAnswers,
      [activeStage]: toSave,
    };
    const nextSubmitted: Array<'interests' | 'hobbies' | 'goals'> =
      loopSubmittedStages.includes(activeStage)
        ? loopSubmittedStages
        : [...loopSubmittedStages, activeStage];

    // If not all 3 prompts have been sent in this round, advance to the next prompt in order
    if (nextSubmitted.length < 3) {
      setPendingLoopAnswers(nextAnswers);
      setLoopSubmittedStages(nextSubmitted);
      collapseAllBrainstorms();

      const orderedStages: Array<'interests' | 'hobbies' | 'goals'> = [
        'goals',
        'interests',
        'hobbies',
      ];
      const nextStage =
        orderedStages.find((s) => !nextSubmitted.includes(s)) || 'goals';
      setLoopStage(nextStage);
      return;
    }

    finalizeLoopRound(nextAnswers, activeStage);
  };

  // Skip remaining loop prompts after at least one prompt has been submitted
  const handleSkipLoopPrompts = () => {
    if (isRecording) stopRecording();
    setActiveHistoryPrompt(null);
    setPromptGuidanceMessage(null);

    const parsedGoals = extractTopicsFromPrompt(goalInput);
    const parsedInterests = extractTopicsFromPrompt(interestInput);
    const parsedHobbies = extractTopicsFromPrompt(hobbyInput);

    const combinedAnswers = {
      goals:
        pendingLoopAnswers.goals ||
        (parsedGoals.length > 0 ? parsedGoals : selectedGoals.length > 0 ? selectedGoals : undefined),
      interests:
        pendingLoopAnswers.interests ||
        (parsedInterests.length > 0 ? parsedInterests : selectedInterests.length > 0 ? selectedInterests : undefined),
      hobbies:
        pendingLoopAnswers.hobbies ||
        (parsedHobbies.length > 0 ? parsedHobbies : selectedHobbies.length > 0 ? selectedHobbies : undefined),
    };

    finalizeLoopRound(combinedAnswers, loopSubmittedStages[0] || 'goals');
  };

  const recordPromptToHistory = (
    stage: 'interests' | 'hobbies' | 'goals',
    interests: string[],
    hobbies: string[],
    goals: string[],
    servers: Community[]
  ) => {
    const titleParts = stage === 'interests' ? interests : stage === 'hobbies' ? hobbies : goals;
    const title = titleParts.slice(0, 3).join(', ') || 'Custom Mesh Exploration';
    const newItem = savePromptHistoryItem({
      title,
      stage,
      interests,
      hobbies,
      goals,
      rawInput: titleParts.join(', '),
      matchedServers: servers.slice(0, 5),
    });
    setPromptHistory((prev) => [newItem, ...prev.filter((p) => p.id !== newItem.id)].slice(0, 20));
  };

  const handleSelectHistoricalPrompt = (item: PromptHistoryItem) => {
    setActiveHistoryPrompt(item);
    setExtraMatchedCount(0);
    setShowHistoryModal(false);

    if (item.interests && item.interests.length > 0) {
      setInterestInput(item.interests.join(', '));
      setSelectedInterests(item.interests);
      setPromptedInterests(item.interests);
    }
    if (item.hobbies && item.hobbies.length > 0) {
      setHobbyInput(item.hobbies.join(', '));
      setSelectedHobbies(item.hobbies);
      setPromptedHobbies(item.hobbies);
    }
    if (item.goals && item.goals.length > 0) {
      setGoalInput(item.goals.join(', '));
      setSelectedGoals(item.goals);
      setPromptedGoals(item.goals);
    }
    if (item.stage !== 'all') {
      setLoopStage(item.stage);
    }

    setTimeout(() => {
      scrollToMatchedCommunities('smooth');
    }, 120);
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = deletePromptHistoryItem(id);
    setPromptHistory(updated);
    if (activeHistoryPrompt?.id === id) {
      setActiveHistoryPrompt(null);
    }
  };

  const handleClearHistory = () => {
    clearAllPromptHistory();
    setPromptHistory([]);
    setActiveHistoryPrompt(null);
  };

  // Only show unjoined communities; once joined, they are completely excluded from this section
  const {
    joinedIdsSet,
    joinedNamesSet,
    unjoinedCommunities,
    displayCommunities,
    maxDiscoverableServers,
    canLoadMoreWithinPlan,
    hasReachedPlusLimit,
    hasReachedProLimit,
  } = useMemo(() => {
    const jIds = new Set(communities.filter((c) => c.joined).map((c) => c.id));
    const jNames = new Set(
      communities.filter((c) => c.joined).map((c) => c.name.trim().toLowerCase())
    );

    const unjoined = communities.filter(
      (c) => !c.joined && !jIds.has(c.id) && !jNames.has(c.name.trim().toLowerCase())
    );

    const isPaidPlan = userPlan === 'plus' || userPlan === 'pro';
    const maxForPlan = userPlan === 'pro' ? 15 : userPlan === 'plus' ? 10 : 5;
    const effectiveExtra = isPaidPlan
      ? Math.min(extraMatchedCount, Math.max(0, maxForPlan - 5))
      : 0;

    const rankedAll = getRelevantServersRanked(
      unjoined,
      (promptedInterests && promptedInterests.length > 0) ? promptedInterests : selectedInterests,
      (promptedHobbies && promptedHobbies.length > 0) ? promptedHobbies : selectedHobbies,
      (promptedGoals && promptedGoals.length > 0) ? promptedGoals : selectedGoals,
      userPlan,
      hasPrompted ? (loopStage || 'goals') : 'goals',
      jNames,
      jIds
    );

    let fullCandidatePool: Community[];
    let targetLimit: number;

    if (activeHistoryPrompt) {
      const historyUnjoined = activeHistoryPrompt.matchedServers.filter(
        (c) => !c.joined && !jIds.has(c.id) && !jNames.has(c.name.trim().toLowerCase())
      );
      fullCandidatePool = ensureUniqueServers([...historyUnjoined, ...rankedAll]);
      const baseCount = Math.min(Math.max(historyUnjoined.length, 5), maxForPlan);
      targetLimit = Math.min(baseCount + effectiveExtra, maxForPlan);
    } else {
      fullCandidatePool = rankedAll;
      targetLimit = Math.min(5 + effectiveExtra, maxForPlan);
    }

    const filtered = fullCandidatePool.slice(0, targetLimit);

    return {
      joinedIdsSet: jIds,
      joinedNamesSet: jNames,
      unjoinedCommunities: unjoined,
      displayCommunities: filtered,
      maxDiscoverableServers: maxForPlan,
      canLoadMoreWithinPlan:
        isPaidPlan &&
        targetLimit < maxForPlan &&
        fullCandidatePool.length > filtered.length,
      hasReachedPlusLimit: userPlan === 'plus' && targetLimit >= 10,
      hasReachedProLimit: userPlan === 'pro' && targetLimit >= 15,
    };
  }, [
    communities,
    promptedInterests,
    promptedHobbies,
    promptedGoals,
    selectedInterests,
    selectedHobbies,
    selectedGoals,
    userPlan,
    hasPrompted,
    loopStage,
    activeHistoryPrompt,
    extraMatchedCount,
  ]);

  useEffect(() => {
    if (promptStage === 'completed' && pendingScrollToMatchesRef.current) {
      pendingScrollToMatchesRef.current = false;
      let raf2Id: number | null = null;
      const raf1Id = requestAnimationFrame(() => {
        raf2Id = requestAnimationFrame(() => {
          // Jump directly to Matched Communities and the 5 servers below
          scrollToMatchedCommunities('auto');
          scrollTimerRef.current = window.setTimeout(() => {
            scrollToMatchedCommunities('smooth');
          }, 120);
        });
      });
      return () => {
        cancelAnimationFrame(raf1Id);
        if (raf2Id !== null) cancelAnimationFrame(raf2Id);
        if (scrollTimerRef.current !== null) {
          window.clearTimeout(scrollTimerRef.current);
          scrollTimerRef.current = null;
        }
      };
    }
  }, [promptStage, displayCommunities.length]);

  const handleJoinCommunity = (community: Community) => {
    // Free tier: 5 default nests + up to 3 earned slots via Gamification. Pro: 10 + earned. Ultra: 15 + earned.
    const bonusSlots = gamificationService.getEffectiveBonusServerSlots(userPlan);
    const maxAllowed =
      userPlan === 'pro' ? 15 + bonusSlots : userPlan === 'plus' ? 10 + bonusSlots : 5 + bonusSlots;
    if (joinedCount >= maxAllowed) {
      setPendingCommunity(community);
      if (userPlan === 'free' && bonusSlots < MAX_FREE_EARNED_SERVER_SLOTS) {
        setShowGamificationModal(true);
      } else {
        setShowPremiumModal(true);
      }
      return;
    }
    if (onToggleJoin) {
      onToggleJoin(community.id, community, true);
    }
    const joinedComm = { ...community, joined: true };
    // Bring user directly to the server upon clicking Join (with channels visible for initial discovery)
    if (onOpenCommunity) {
      onOpenCommunity(joinedComm, true);
    } else if (onNavigateToServers) {
      onNavigateToServers();
    }
  };

  const assistantAppContext = useMemo<AgentAppContext>(() => {
    const joinedNests = communities
      .filter((c) => c.joined)
      .map((c) => c.name)
      .slice(0, 12);
    const availableNests = communities
      .filter((c) => !c.joined)
      .map((c) => c.name)
      .slice(0, 12);
    const goals = (selectedGoals.length > 0 ? selectedGoals : promptedGoals || []).slice(0, 8);
    const interests = (
      selectedInterests.length > 0 ? selectedInterests : promptedInterests || []
    ).slice(0, 8);
    const hobbies = (selectedHobbies.length > 0 ? selectedHobbies : promptedHobbies || []).slice(
      0,
      8
    );

    return {
      userName: 'jennies',
      userPlan,
      joinedNests,
      availableNests,
      goals,
      interests,
      hobbies,
    };
  }, [
    communities,
    userPlan,
    selectedGoals,
    promptedGoals,
    selectedInterests,
    promptedInterests,
    selectedHobbies,
    promptedHobbies,
  ]);

  if (showGeminiAssistant) {
    return (
      <GeminiAgentChatView
        onBack={() => setShowGeminiAssistant(false)}
        appContext={assistantAppContext}
        messages={assistantMessages}
        setMessages={setAssistantMessages}
        sessionId={assistantSessionId}
        chatSessions={assistantSessions}
        onSelectSession={(targetId) => {
          const found = assistantSessions.find((s) => s.id === targetId);
          if (!found) return;
          setAssistantSessionId(found.id);
          setAssistantMessages(found.messages);
        }}
        onDeleteSession={(targetId) => {
          setAssistantSessions((prev) => {
            const next = prev.filter((s) => s.id !== targetId);
            persistAgentSessions(next);
            return next;
          });
          if (targetId === assistantSessionId) {
            setAssistantMessages([]);
            setAssistantSessionId(createAgentSessionId());
          }
        }}
        onResetSession={() => {
          setAssistantMessages([]);
          setAssistantSessionId(createAgentSessionId());
        }}
      />
    );
  }

  // Render Step 2: Topics in a separate interface (after Step 1: Right Now)
  // Users can continue to Step 3 or skip the rest and discover communities right away
  if (promptStage === 'interests' && !hasPrompted) {
    return (
      <div
        data-tab-scroller="home"
        className="flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-y-auto overflow-x-hidden"
      >
        {/* Static Top Header */}
        <div className="px-4 pt-3.5 pb-2 flex items-center justify-between shrink-0 max-w-lg mx-auto w-full">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setPromptGuidanceMessage(null);
                collapseAllBrainstorms();
                setPromptStage('goals');
              }}
              className="p-1.5 -ml-1 rounded-full hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Back to Right Now"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <CroniumLogo variant="app-icon" className="w-8 h-8 rounded-[10px]" />
            <span className="text-[19px] font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
              Cronium
            </span>
          </div>

          <div className="flex items-center gap-2">
            {userPlan !== 'pro' ? (
              <button
                type="button"
                onClick={() => {
                  setPremiumBannerNotice(null);
                  setShowPremiumModal(true);
                }}
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#9810FA] to-[#4F39F6] hover:from-[#8200DB] hover:to-[#432DD7] text-white text-[13px] font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="Unlock more nests"
              >
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span>{userPlan === 'plus' ? 'Upgrade Ultra' : 'Unlock More'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPremiumBannerNotice(null);
                  setShowPremiumModal(true);
                }}
                className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100/80 dark:bg-amber-950/70 dark:hover:bg-amber-900/70 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 text-[13px] font-bold shadow-2xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="View Cronium Ultra limits"
              >
                <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Cronium Ultra</span>
              </button>
            )}

            <div className="w-11 flex items-center justify-center shrink-0">
              <button
                onClick={onOpenNotifications}
                className="relative w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-center text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Notifications"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M17.8 16C16.8 14.8 16.2 12.8 16.2 10.2C16.2 7.3 14.5 5 12 5C9.5 5 7.8 7.3 7.8 10.2C7.8 12.8 7.2 14.8 6.2 16H17.8Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10.2 16.8C10.5 17.8 11.2 18.5 12 18.5C12.8 18.5 13.5 17.8 13.8 16.8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Topics Main Content */}
        <div className="px-2 pb-10 pt-3 flex flex-col space-y-5 max-w-lg mx-auto w-full animate-in fade-in duration-200">
          <div className="px-2 flex items-center justify-between gap-3 text-left">
            <div className="min-w-0">
              <p className="font-display text-[12px] font-semibold tracking-[0.02em] leading-none text-slate-500 dark:text-slate-400 mb-1.5">
                AI Community Matchmaker
              </p>
              <h1 className="text-[24px] font-extrabold tracking-[-0.03em] leading-[1.16] font-display text-balance">
                <span className="text-[#0F172A] dark:text-white">Welcome </span>
                <span className="bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                  jennies
                </span>
                <span className="text-[#0F172A] dark:text-white">, to </span>
                <span className="bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                  Cronium
                </span>
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowGeminiAssistant(true)}
              aria-label="Open Cronium AI Gemini Assistant"
              title="Ask Cronium AI"
              className="w-11 h-11 rounded-full bg-gradient-to-br from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-[0_6px_20px_rgba(99,59,245,0.34)] flex items-center justify-center text-white shrink-0 select-none cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#633BF5]/50 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
            >
              <Sparkles className="w-5 h-5" />
            </button>
          </div>

          <CurvedProgressBar
            currentStep={2}
            itemCount={selectedInterests.length}
            hasInput={Boolean(interestInput.trim())}
          />

          <div className="px-3.5 py-5 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-3.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[16px] font-bold text-black dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#633BF5] dark:text-[#9D78FF] shrink-0" />
                <span>What topics could you talk about for hours?</span>
              </label>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <div className="rounded-[18px] p-[2px] bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-xs focus-within:ring-4 focus-within:ring-[#ECE5FF] dark:focus-within:ring-[#210F63]/60 transition-all">
                <textarea
                  ref={interestStepTextareaRef}
                  value={interestInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInterestInput(val);
                    setPromptGuidanceMessage(null);
                    const parsed = extractTopicsFromPrompt(val);
                    setSelectedInterests(parsed);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSearchSubmit();
                    }
                  }}
                  data-search-bar-font="13"
                  placeholder="e.g., AI agents, quantum physics, indie game design..."
                  rows={4}
                  className="block w-full h-[122px] py-3.5 pl-4 pr-14 text-[13px] placeholder:text-[13px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-[16px] border-0 focus:outline-none transition-all resize-none leading-relaxed"
                />
              </div>
              {isRecording && recordingStage === 'interests' && (
                <div className="absolute left-3.5 bottom-3.5 flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#F5F2FF] dark:bg-[#210F63]/80 border border-[#DDD0FF] dark:border-[#4724C7]/70 text-[#5B3CF5] dark:text-[#C4ADFF] text-[12px] font-semibold pointer-events-none animate-in fade-in duration-150">
                  <div className="flex items-center gap-0.5 h-4">
                    {audioLevels.map((lvl, idx) => (
                      <span
                        key={idx}
                        className={`w-0.5 rounded-full bg-gradient-to-t from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] transition-all duration-100 ${VOICE_BAR_HEIGHT_CLASSES[lvl] || 'h-2'}`}
                      />
                    ))}
                  </div>
                  <span>Listening...</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => toggleRecording('interests', interestInput, handleVoiceTranscript)}
                className={`absolute right-3.5 bottom-3.5 w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                  isRecording && recordingStage === 'interests'
                    ? 'bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] text-white ring-4 ring-[#2B8EF4]/30 shadow-[0_6px_16px_rgba(43,142,244,0.35)] animate-pulse'
                    : 'bg-[#F4F6F9] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title={isRecording && recordingStage === 'interests' ? 'Stop voice capture' : 'Speak your favorite topics'}
                aria-label={isRecording && recordingStage === 'interests' ? 'Stop voice capture' : 'Start voice capture'}
              >
                {isRecording && recordingStage === 'interests' ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
            </form>

            {promptGuidanceMessage && (
              <div className="px-3.5 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 flex items-center gap-2 text-[#334155] dark:text-slate-200 text-[13px] font-medium animate-in fade-in duration-150">
                <Sparkles className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 shrink-0" />
                <span>{promptGuidanceMessage}</span>
              </div>
            )}

            {/* Popular Topics (9 visible immediately + centered icon to load +10 more) */}
            <div className="space-y-2 text-left pt-0.5 w-full">
              <div className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
                <Sparkles className="w-4 h-4 text-[#F43F5E] shrink-0" />
                <span>Popular topics (Tap to add)</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 py-0.5">
                {ALL_INTERESTS.slice(0, visibleInterestsCount).map((item) => {
                  const isSelected = selectedInterests.some(
                    (s) => s.toLowerCase() === item.name.toLowerCase()
                  );
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => toggleInterest(item.name)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                        isSelected
                          ? item.selected
                          : `${item.bg} ${item.text} font-medium`
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const hasMore = visibleInterestsCount < ALL_INTERESTS.length;
                    setVisibleInterestsCount(
                      hasMore
                        ? Math.min(ALL_INTERESTS.length, visibleInterestsCount + SUGGESTIONS_STEP)
                        : INITIAL_VISIBLE_SUGGESTIONS
                    );
                  }}
                  aria-label={
                    visibleInterestsCount < ALL_INTERESTS.length
                      ? 'Show 10 more topic suggestions'
                      : 'Show fewer topic suggestions'
                  }
                  title={
                    visibleInterestsCount < ALL_INTERESTS.length
                      ? 'Show 10 more'
                      : 'Show fewer'
                  }
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-2xs transition-all active:scale-90 cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      visibleInterestsCount >= ALL_INTERESTS.length ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Primary CTA + Skip Rest Button */}
            <div className="space-y-2 pt-0.5">
              <button
                type="button"
                onClick={handleSearchSubmit}
                className="relative overflow-hidden group w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(91,60,245,0.28)] hover:shadow-[0_10px_26px_rgba(6,182,212,0.32)] hover:scale-[1.01] active:scale-[0.98] transition-all duration-300 cursor-pointer"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <span className="relative z-10">Next: Offline &amp; Fun</span>
                <ArrowRight className="relative z-10 w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleSkipRemainingPrompts}
                className="w-full py-2.5 px-4 rounded-full bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 font-semibold text-[13px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Skip the rest &amp; Find my communities</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Premium Unlock Modal */}
        <PremiumUnlockModal
          isOpen={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          onUnlock={(plan) => {
            const nextPlan = plan || 'pro';
            onUnlockPlan?.(nextPlan);
            setShowPremiumModal(false);
            if (pendingCommunity) {
              onToggleJoin?.(pendingCommunity.id, pendingCommunity, true);
              const comm = { ...pendingCommunity, joined: true };
              if (onOpenCommunity) {
                onOpenCommunity(comm, true);
              }
              setPendingCommunity(null);
            }
          }}
          joinedCount={joinedCount}
          currentPlan={userPlan}
        />

        {/* Gamification Dashboard Modal */}
        {showGamificationModal && (
          <GamificationDashboard
            isModal={true}
            userPlan={userPlan}
            onOpenSubscription={() => {
              setShowGamificationModal(false);
              setShowPremiumModal(true);
            }}
            onClose={() => setShowGamificationModal(false)}
            onServerSlotsUpdated={(newBonus) => setBonusSlotsState(newBonus)}
            onNavigateToProfile={onNavigateToProfile}
            onNavigateToFeed={onNavigateToFeed}
            onNavigateToServers={onNavigateToServers}
          />
        )}
      </div>
    );
  }

  // Render Step 3: Offline & Fun in a separate interface
  // Users can complete or skip directly to matched communities
  if (promptStage === 'hobbies' && !hasPrompted) {
    return (
      <div
        data-tab-scroller="home"
        className="flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-y-auto overflow-x-hidden"
      >
        {/* Static Top Header */}
        <div className="px-4 pt-3.5 pb-2 flex items-center justify-between shrink-0 max-w-lg mx-auto w-full">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setPromptGuidanceMessage(null);
                collapseAllBrainstorms();
                setPromptStage('interests');
              }}
              className="p-1.5 -ml-1 rounded-full hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Back to Topics"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <CroniumLogo variant="app-icon" className="w-8 h-8 rounded-[10px]" />
            <span className="text-[19px] font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
              Cronium
            </span>
          </div>

          <div className="flex items-center gap-2">
            {userPlan !== 'pro' ? (
              <button
                type="button"
                onClick={() => {
                  setPremiumBannerNotice(null);
                  setShowPremiumModal(true);
                }}
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#9810FA] to-[#4F39F6] hover:from-[#8200DB] hover:to-[#432DD7] text-white text-[13px] font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="Unlock more nests"
              >
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span>{userPlan === 'plus' ? 'Upgrade Ultra' : 'Unlock More'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPremiumBannerNotice(null);
                  setShowPremiumModal(true);
                }}
                className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100/80 dark:bg-amber-950/70 dark:hover:bg-amber-900/70 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 text-[13px] font-bold shadow-2xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="View Cronium Ultra limits"
              >
                <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Cronium Ultra</span>
              </button>
            )}

            <div className="w-11 flex items-center justify-center shrink-0">
              <button
                onClick={onOpenNotifications}
                className="relative w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-center text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Notifications"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M17.8 16C16.8 14.8 16.2 12.8 16.2 10.2C16.2 7.3 14.5 5 12 5C9.5 5 7.8 7.3 7.8 10.2C7.8 12.8 7.2 14.8 6.2 16H17.8Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10.2 16.8C10.5 17.8 11.2 18.5 12 18.5C12.8 18.5 13.5 17.8 13.8 16.8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Offline & Fun Main Content */}
        <div className="px-2 pb-10 pt-3 flex flex-col space-y-5 max-w-lg mx-auto w-full animate-in fade-in duration-200">
          <div className="px-2 flex items-center justify-between gap-3 text-left">
            <div className="min-w-0">
              <p className="font-display text-[12px] font-semibold tracking-[0.02em] leading-none text-slate-500 dark:text-slate-400 mb-1.5">
                AI Community Matchmaker
              </p>
              <h1 className="text-[24px] font-extrabold tracking-[-0.03em] leading-[1.16] font-display text-balance">
                <span className="text-[#0F172A] dark:text-white">Welcome </span>
                <span className="bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                  jennies
                </span>
                <span className="text-[#0F172A] dark:text-white">, to </span>
                <span className="bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                  Cronium
                </span>
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowGeminiAssistant(true)}
              aria-label="Open Cronium AI Gemini Assistant"
              title="Ask Cronium AI"
              className="w-11 h-11 rounded-full bg-gradient-to-br from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-[0_6px_20px_rgba(99,59,245,0.34)] flex items-center justify-center text-white shrink-0 select-none cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#633BF5]/50 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
            >
              <Sparkles className="w-5 h-5" />
            </button>
          </div>

          <CurvedProgressBar
            currentStep={3}
            itemCount={selectedHobbies.length}
            hasInput={Boolean(hobbyInput.trim())}
          />

          <div className="px-3.5 py-5 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-3.5 text-left">
            <div className="flex items-center justify-between">
              <label className="text-[16px] font-bold text-black dark:text-white flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-[#633BF5] dark:text-[#9D78FF] shrink-0" />
                <span>How do you spend your free time?</span>
              </label>
            </div>

            <form onSubmit={handleHobbiesSubmit} className="relative w-full">
              <div className="rounded-[18px] p-[2px] bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-xs focus-within:ring-4 focus-within:ring-[#ECE5FF] dark:focus-within:ring-[#210F63]/60 transition-all">
                <textarea
                  ref={hobbyTextareaRef}
                  value={hobbyInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setHobbyInput(val);
                    setPromptGuidanceMessage(null);
                    const parsed = val.split(',').map((s) => s.trim()).filter(Boolean);
                    setSelectedHobbies(parsed);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleHobbiesSubmit();
                    }
                  }}
                  data-search-bar-font="13"
                  placeholder="e.g., weekend hiking, mechanical keyboards, street photography..."
                  rows={4}
                  className="block w-full h-[122px] py-3.5 pl-4 pr-14 text-[13px] placeholder:text-[13px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-[16px] border-0 focus:outline-none transition-all resize-none leading-relaxed"
                />
              </div>
              {isRecording && recordingStage === 'hobbies' && (
                <div className="absolute left-3.5 bottom-3.5 flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#F5F2FF] dark:bg-[#210F63]/80 border border-[#DDD0FF] dark:border-[#4724C7]/70 text-[#5B3CF5] dark:text-[#C4ADFF] text-[12px] font-semibold pointer-events-none animate-in fade-in duration-150">
                  <div className="flex items-center gap-0.5 h-4">
                    {audioLevels.map((lvl, idx) => (
                      <span
                        key={idx}
                        className={`w-0.5 rounded-full bg-gradient-to-t from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] transition-all duration-100 ${VOICE_BAR_HEIGHT_CLASSES[lvl] || 'h-2'}`}
                      />
                    ))}
                  </div>
                  <span>Listening...</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => toggleRecording('hobbies', hobbyInput, handleVoiceTranscript)}
                className={`absolute right-3.5 bottom-3.5 w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                  isRecording && recordingStage === 'hobbies'
                    ? 'bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] text-white ring-4 ring-[#2B8EF4]/30 shadow-[0_6px_16px_rgba(43,142,244,0.35)] animate-pulse'
                    : 'bg-[#F4F6F9] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title={isRecording && recordingStage === 'hobbies' ? 'Stop voice capture' : 'Speak your offline & fun hobbies'}
                aria-label={isRecording && recordingStage === 'hobbies' ? 'Stop voice capture' : 'Start voice capture'}
              >
                {isRecording && recordingStage === 'hobbies' ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
            </form>

            {promptGuidanceMessage && (
              <div className="px-3.5 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 flex items-center gap-2 text-[#334155] dark:text-slate-200 text-[13px] font-medium animate-in fade-in duration-150">
                <Sparkles className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 shrink-0" />
                <span>{promptGuidanceMessage}</span>
              </div>
            )}

            {/* Popular Offline & Fun (9 visible immediately + centered icon to load +10 more) */}
            <div className="space-y-2 text-left pt-0.5 w-full">
              <div className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
                <Heart className="w-4 h-4 text-[#F43F5E] shrink-0" />
                <span>Popular offline &amp; fun (Tap to add)</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 py-0.5">
                {ALL_HOBBIES.slice(0, visibleHobbiesCount).map((item) => {
                  const isSelected = selectedHobbies.some(
                    (s) => s.toLowerCase() === item.name.toLowerCase()
                  );
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => toggleHobby(item.name)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                        isSelected
                          ? item.selected
                          : `${item.bg} ${item.text} font-medium`
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const hasMore = visibleHobbiesCount < ALL_HOBBIES.length;
                    setVisibleHobbiesCount(
                      hasMore
                        ? Math.min(ALL_HOBBIES.length, visibleHobbiesCount + SUGGESTIONS_STEP)
                        : INITIAL_VISIBLE_SUGGESTIONS
                    );
                  }}
                  aria-label={
                    visibleHobbiesCount < ALL_HOBBIES.length
                      ? 'Show 10 more hobby suggestions'
                      : 'Show fewer hobby suggestions'
                  }
                  title={
                    visibleHobbiesCount < ALL_HOBBIES.length
                      ? 'Show 10 more'
                      : 'Show fewer'
                  }
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-2xs transition-all active:scale-90 cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      visibleHobbiesCount >= ALL_HOBBIES.length ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Primary CTA + Skip Button */}
            <div className="space-y-2 pt-0.5">
              <button
                type="button"
                onClick={handleHobbiesSubmit}
                className="relative overflow-hidden group w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(91,60,245,0.28)] hover:shadow-[0_10px_26px_rgba(6,182,212,0.32)] hover:scale-[1.01] active:scale-[0.98] transition-all duration-300 cursor-pointer"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <Sparkles className="relative z-10 w-4 h-4" />
                <span className="relative z-10">Complete &amp; Discover Communities</span>
                <ArrowRight className="relative z-10 w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleSkipRemainingPrompts}
                className="w-full py-2.5 px-4 rounded-full bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 font-semibold text-[13px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Skip &amp; Find my communities</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Premium Unlock Modal */}
        <PremiumUnlockModal
          isOpen={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          onUnlock={(plan) => {
            const nextPlan = plan || 'pro';
            onUnlockPlan?.(nextPlan);
            setShowPremiumModal(false);
            if (pendingCommunity) {
              onToggleJoin?.(pendingCommunity.id, pendingCommunity, true);
              const comm = { ...pendingCommunity, joined: true };
              if (onOpenCommunity) {
                onOpenCommunity(comm, true);
              }
              setPendingCommunity(null);
            }
          }}
          joinedCount={joinedCount}
          currentPlan={userPlan}
        />

        {/* Gamification Dashboard Modal */}
        {showGamificationModal && (
          <GamificationDashboard
            isModal={true}
            userPlan={userPlan}
            onOpenSubscription={() => {
              setShowGamificationModal(false);
              setShowPremiumModal(true);
            }}
            onClose={() => setShowGamificationModal(false)}
            onServerSlotsUpdated={(newBonus) => setBonusSlotsState(newBonus)}
            onNavigateToProfile={onNavigateToProfile}
            onNavigateToFeed={onNavigateToFeed}
            onNavigateToServers={onNavigateToServers}
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={homeScrollRef}
      data-tab-scroller="home"
      className="flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-y-auto overflow-x-hidden"
    >
      {/* Static Top Header */}
      <div className="px-4 pt-3.5 pb-2 flex items-center justify-between shrink-0 max-w-lg mx-auto w-full">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <CroniumLogo variant="app-icon" className="w-8 h-8 rounded-[10px]" />
          <span className="text-[19px] font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
            Cronium
          </span>
        </div>

        {/* Right Controls: Unlock More Bar + Circular Notification Bell */}
        <div className="flex items-center gap-2">
          {userPlan !== 'pro' ? (
            <button
              type="button"
              onClick={() => {
                setPremiumBannerNotice(null);
                setShowPremiumModal(true);
              }}
              className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#9810FA] to-[#4F39F6] hover:from-[#8200DB] hover:to-[#432DD7] text-white text-[13px] font-bold shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title="Unlock more nests"
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>{userPlan === 'plus' ? 'Upgrade Ultra' : 'Unlock More'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setPremiumBannerNotice(null);
                setShowPremiumModal(true);
              }}
              className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100/80 dark:bg-amber-950/70 dark:hover:bg-amber-900/70 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 text-[13px] font-bold shadow-2xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title="View Cronium Ultra limits"
            >
              <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Cronium Ultra</span>
            </button>
          )}

          <div className="w-11 flex items-center justify-center shrink-0">
            <button
              onClick={onOpenNotifications}
              className="relative w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-center text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group cursor-pointer"
              title="Notifications"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="transition-transform group-hover:scale-105"
              >
                <path
                  d="M17.8 16C16.8 14.8 16.2 12.8 16.2 10.2C16.2 7.3 14.5 5 12 5C9.5 5 7.8 7.3 7.8 10.2C7.8 12.8 7.2 14.8 6.2 16H17.8Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.2 16.8C10.5 17.8 11.2 18.5 12 18.5C12.8 18.5 13.5 17.8 13.8 16.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="px-2 pb-10 pt-3 flex flex-col space-y-5 max-w-lg mx-auto w-full">
        {/* Hero Greeting */}
        <div className="px-2 flex items-center justify-between gap-3 text-left">
          <div className="min-w-0">
            <p className="font-display text-[12px] font-semibold tracking-[0.02em] leading-none text-slate-500 dark:text-slate-400 mb-1.5">
              AI Community Matchmaker
            </p>
            <h1 className="text-[24px] font-extrabold tracking-[-0.03em] leading-[1.16] font-display text-balance">
              <span className="text-[#0F172A] dark:text-white">Welcome </span>
              <span className="bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                jennies
              </span>
              <span className="text-[#0F172A] dark:text-white">, to </span>
              <span className="bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                Cronium
              </span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowGeminiAssistant(true)}
            aria-label="Open Cronium AI Gemini Assistant"
            title="Ask Cronium AI"
            className="w-11 h-11 rounded-full bg-gradient-to-br from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-[0_6px_20px_rgba(99,59,245,0.34)] flex items-center justify-center text-white shrink-0 select-none cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#633BF5]/50 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1 Progress Bar (Right Now) */}
        {!hasPrompted && (
          <CurvedProgressBar
            currentStep={1}
            itemCount={selectedGoals.length}
            hasInput={Boolean(goalInput.trim())}
          />
        )}

        {/* Main White Prompt Card */}
        <div className="px-3.5 py-5 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-4 text-left w-full">
          {hasPrompted ? (
            /* Post-prompt 3-stage unified segmented pill switcher: 1 · Right Now -> 2 · Topics -> 3 · Offline & Fun */
            <div className="space-y-4">
              <div className="w-full p-1.5 rounded-full bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setLoopStage('goals');
                    collapseAllBrainstorms();
                  }}
                  className={`flex-[0.98] min-w-0 py-2.5 px-2 rounded-full font-display text-[13px] tracking-[-0.015em] leading-none flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                    (loopStage || 'goals') === 'goals'
                      ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white font-semibold shadow-[0_1px_4px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/85 dark:ring-slate-700'
                      : 'text-[#475569] dark:text-slate-400 font-medium hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Target className="w-3 h-3 shrink-0" />
                  <span className="truncate">1 · Right Now</span>
                  {loopSubmittedStages.includes('goals') && (
                    <Check className="w-3 h-3 text-emerald-500 shrink-0 stroke-[2.5]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoopStage('interests');
                    collapseAllBrainstorms();
                  }}
                  className={`flex-[0.86] min-w-0 py-2.5 px-2 rounded-full font-display text-[13px] tracking-[-0.015em] leading-none flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                    loopStage === 'interests'
                      ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white font-semibold shadow-[0_1px_4px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/85 dark:ring-slate-700'
                      : 'text-[#475569] dark:text-slate-400 font-medium hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span className="truncate">2 · Topics</span>
                  {loopSubmittedStages.includes('interests') && (
                    <Check className="w-3 h-3 text-emerald-500 shrink-0 stroke-[2.5]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoopStage('hobbies');
                    collapseAllBrainstorms();
                  }}
                  className={`flex-[1.2] min-w-0 py-2.5 px-2 rounded-full font-display text-[13px] tracking-[-0.015em] leading-none flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                    loopStage === 'hobbies'
                      ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white font-semibold shadow-[0_1px_4px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/85 dark:ring-slate-700'
                      : 'text-[#475569] dark:text-slate-400 font-medium hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Heart className="w-3 h-3 shrink-0" />
                  <span className="truncate">3 · Offline &amp; Fun</span>
                  {loopSubmittedStages.includes('hobbies') && (
                    <Check className="w-3 h-3 text-emerald-500 shrink-0 stroke-[2.5]" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <label className="text-[16px] font-bold text-black dark:text-white flex items-center gap-1.5 min-w-0">
                  {loopStage === 'interests' ? (
                    <>
                      <Sparkles className="w-4 h-4 text-[#633BF5] dark:text-[#9D78FF] shrink-0" />
                      <span>What topics could you talk about for hours?</span>
                    </>
                  ) : loopStage === 'hobbies' ? (
                    <>
                      <Heart className="w-4 h-4 text-[#633BF5] dark:text-[#9D78FF] shrink-0" />
                      <span>How do you spend your free time?</span>
                    </>
                  ) : (
                    <>
                      <Target className="w-4 h-4 text-[#633BF5] dark:text-[#9D78FF] shrink-0" />
                      <span>What are you hoping to build, learn, or find here?</span>
                    </>
                  )}
                </label>

                <button
                  type="button"
                  onClick={() => setShowHistoryModal(true)}
                  className="px-3.5 py-1.5 min-w-[112px] rounded-full text-[13px] font-medium text-[#334155] dark:text-slate-200 bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                  title="View previous prompts and past matched nests"
                >
                  <History className="w-3.5 h-3.5 shrink-0 text-[#334155] dark:text-slate-300" />
                  <span>History</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <label className="text-[16px] font-bold text-black dark:text-white flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#633BF5] dark:text-[#9D78FF] shrink-0" />
                <span>What are you hoping to build, learn, or find here?</span>
              </label>
            </div>
          )}

          {/* Step 1 Guidance Bar: Points directly to prompt bar (shown only before prompting) */}
          {activeGuidanceStep === 1 && (
            <OnboardingGuidance
              step={1}
              onNext={handleNextGuidance}
              onSkip={handleSkipGuidance}
            />
          )}

          {/* Prompt Bar Form */}
          <form
            onSubmit={hasPrompted ? handleLoopSubmit : handleGoalsSubmit}
            className="relative w-full"
          >
            <div
              className={`rounded-[18px] transition-all ${
                activeGuidanceStep === 1
                  ? 'p-0'
                  : 'p-[2px] bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-md focus-within:ring-4 focus-within:ring-[#ECE5FF] dark:focus-within:ring-[#210F63]/60'
              }`}
            >
              <textarea
                ref={promptTextareaRef}
                value={
                  hasPrompted
                    ? loopStage === 'interests'
                      ? interestInput
                      : loopStage === 'hobbies'
                      ? hobbyInput
                      : goalInput
                    : goalInput
                }
                onChange={(e) => {
                  const val = e.target.value;
                  setPromptGuidanceMessage(null);
                  const parsed = extractTopicsFromPrompt(val);

                  if (hasPrompted) {
                    const stage = loopStage || 'goals';
                    if (!loopStage) {
                      setLoopStage('goals');
                    }
                    if (stage === 'goals') {
                      setGoalInput(val);
                      setSelectedGoals(parsed);
                    } else if (stage === 'interests') {
                      setInterestInput(val);
                      setSelectedInterests(parsed);
                    } else if (stage === 'hobbies') {
                      setHobbyInput(val);
                      setSelectedHobbies(parsed);
                    }
                  } else {
                    setGoalInput(val);
                    setSelectedGoals(parsed);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (hasPrompted) {
                      handleLoopSubmit();
                    } else {
                      handleGoalsSubmit();
                    }
                  }
                }}
                placeholder={
                  hasPrompted
                    ? loopStage === 'interests'
                      ? 'e.g., AI agents, quantum physics, indie game design...'
                      : loopStage === 'hobbies'
                      ? 'e.g., weekend hiking, mechanical keyboards, street photography...'
                      : 'e.g., find a hackathon co-founder, join a study group, meet local hikers...'
                    : 'e.g., find a hackathon co-founder, join a study group, meet local hikers...'
                }
                data-search-bar-font="13"
                rows={4}
                className={`block w-full py-3.5 pl-4 pr-14 text-[13px] placeholder:text-[13px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none transition-all resize-none leading-relaxed ${
                  activeGuidanceStep === 1
                    ? 'h-[124px] rounded-2xl border-[3px] border-[#9B84EC] dark:border-[#A78BFA]/80'
                    : 'h-[120px] rounded-[16px] border-0'
                }`}
              />
            </div>

            {/* Voice Capture Button inside prompt bar */}
            {(() => {
              const activeVoiceStage: VoicePromptStage = hasPrompted
                ? loopStage || 'goals'
                : 'goals';
              const activeValue =
                activeVoiceStage === 'interests'
                  ? interestInput
                  : activeVoiceStage === 'hobbies'
                  ? hobbyInput
                  : goalInput;
              const isStageRecording = isRecording && recordingStage === activeVoiceStage;
              return (
                <>
                  {isStageRecording && (
                    <div className="absolute left-3.5 bottom-3.5 flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#F5F2FF] dark:bg-[#210F63]/80 border border-[#DDD0FF] dark:border-[#4724C7]/70 text-[#5B3CF5] dark:text-[#C4ADFF] text-[12px] font-semibold pointer-events-none animate-in fade-in duration-150">
                      <div className="flex items-center gap-0.5 h-4">
                        {audioLevels.map((lvl, idx) => (
                          <span
                            key={idx}
                            className={`w-0.5 rounded-full bg-gradient-to-t from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] transition-all duration-100 ${VOICE_BAR_HEIGHT_CLASSES[lvl] || 'h-2'}`}
                          />
                        ))}
                      </div>
                      <span>Listening...</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleRecording(activeVoiceStage, activeValue, handleVoiceTranscript)}
                    className={`absolute right-3.5 bottom-3.5 w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                      isStageRecording
                        ? 'bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] text-white ring-4 ring-[#2B8EF4]/30 shadow-[0_6px_16px_rgba(43,142,244,0.35)] animate-pulse'
                        : 'bg-[#F4F6F9] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                    } ${activeGuidanceStep === 1 && !isStageRecording ? 'border-[3px] border-[#9B84EC] dark:border-[#A78BFA]/80' : ''}`}
                    title={isStageRecording ? 'Stop voice capture' : 'Tap to speak your prompt'}
                    aria-label={isStageRecording ? 'Stop voice capture' : 'Start voice capture'}
                  >
                    {isStageRecording ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </button>
                </>
              );
            })()}
          </form>

          {promptGuidanceMessage && (
            <div className="px-3.5 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 flex items-center gap-2 text-[#334155] dark:text-slate-200 text-[13px] font-medium animate-in fade-in duration-150">
              <Sparkles className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 shrink-0" />
              <span>{promptGuidanceMessage}</span>
            </div>
          )}

          {/* Popular Right Now (Step 1 or Loop Stage 1 — 9 visible immediately + centered icon for +10 more) */}
          {(!hasPrompted || loopStage === 'goals' || loopStage === null) && (
            <div className="space-y-2 text-left pt-0.5 w-full relative">
              {activeGuidanceStep === 2 && (
                <OnboardingGuidance
                  step={2}
                  onNext={handleNextGuidance}
                  onSkip={handleSkipGuidance}
                  onBack={handleBackGuidance}
                />
              )}
              <div
                className={`space-y-2 rounded-2xl transition-all ${
                  activeGuidanceStep === 2
                    ? 'p-2.5 border-[3px] border-[#9B84EC] dark:border-[#A78BFA]/80'
                    : ''
                }`}
              >
                <div className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
                  <Target className="w-4 h-4 text-[#F43F5E] shrink-0" />
                  <span className={activeGuidanceStep === 2 ? 'text-slate-900 dark:text-white font-bold' : ''}>
                    Popular right now (Tap to add)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 py-0.5">
                  {ALL_GOALS.slice(0, visibleGoalsCount).map((item) => {
                    const isSelected = selectedGoals.some(
                      (s) => s.toLowerCase() === item.name.toLowerCase()
                    );
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => toggleGoal(item.name)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                          isSelected
                            ? item.selected
                            : `${item.bg} ${item.text} font-medium`
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const hasMore = visibleGoalsCount < ALL_GOALS.length;
                      setVisibleGoalsCount(
                        hasMore
                          ? Math.min(ALL_GOALS.length, visibleGoalsCount + SUGGESTIONS_STEP)
                          : INITIAL_VISIBLE_SUGGESTIONS
                      );
                      if (hasMore) {
                        scrollPromptCardToBottom('smooth');
                      }
                    }}
                    aria-label={
                      visibleGoalsCount < ALL_GOALS.length
                        ? 'Show 10 more right now suggestions'
                        : 'Show fewer right now suggestions'
                    }
                    title={
                      visibleGoalsCount < ALL_GOALS.length
                        ? 'Show 10 more'
                        : 'Show fewer'
                    }
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-2xs transition-all active:scale-90 cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        visibleGoalsCount >= ALL_GOALS.length ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Popular Topics (Loop Stage 2 — 9 visible immediately + centered icon for +10 more) */}
          {hasPrompted && loopStage === 'interests' && (
            <div className="space-y-2 text-left pt-0.5 w-full">
              <div className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
                <Sparkles className="w-4 h-4 text-[#F43F5E] shrink-0" />
                <span>Popular topics (Tap to add)</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 py-0.5">
                {ALL_INTERESTS.slice(0, visibleInterestsCount).map((item) => {
                  const isSelected = selectedInterests.some(
                    (s) => s.toLowerCase() === item.name.toLowerCase()
                  );
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => toggleInterest(item.name)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                        isSelected
                          ? item.selected
                          : `${item.bg} ${item.text} font-medium`
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const hasMore = visibleInterestsCount < ALL_INTERESTS.length;
                    setVisibleInterestsCount(
                      hasMore
                        ? Math.min(ALL_INTERESTS.length, visibleInterestsCount + SUGGESTIONS_STEP)
                        : INITIAL_VISIBLE_SUGGESTIONS
                    );
                    if (hasMore) {
                      scrollPromptCardToBottom('smooth');
                    }
                  }}
                  aria-label={
                    visibleInterestsCount < ALL_INTERESTS.length
                      ? 'Show 10 more topic suggestions'
                      : 'Show fewer topic suggestions'
                  }
                  title={
                    visibleInterestsCount < ALL_INTERESTS.length
                      ? 'Show 10 more'
                      : 'Show fewer'
                  }
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-2xs transition-all active:scale-90 cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      visibleInterestsCount >= ALL_INTERESTS.length ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Popular Offline & Fun (Loop Stage 3 — 9 visible immediately + centered icon for +10 more) */}
          {hasPrompted && loopStage === 'hobbies' && (
            <div className="space-y-2 text-left pt-0.5 w-full">
              <div className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
                <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                <span>Popular offline &amp; fun (Tap to add)</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 py-0.5">
                {ALL_HOBBIES.slice(0, visibleHobbiesCount).map((item) => {
                  const isSelected = selectedHobbies.some(
                    (s) => s.toLowerCase() === item.name.toLowerCase()
                  );
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => toggleHobby(item.name)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                        isSelected
                          ? item.selected
                          : `${item.bg} ${item.text} font-medium`
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />}
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const hasMore = visibleHobbiesCount < ALL_HOBBIES.length;
                    setVisibleHobbiesCount(
                      hasMore
                        ? Math.min(ALL_HOBBIES.length, visibleHobbiesCount + SUGGESTIONS_STEP)
                        : INITIAL_VISIBLE_SUGGESTIONS
                    );
                    if (hasMore) {
                      scrollPromptCardToBottom('smooth');
                    }
                  }}
                  aria-label={
                    visibleHobbiesCount < ALL_HOBBIES.length
                      ? 'Show 10 more hobby suggestions'
                      : 'Show fewer hobby suggestions'
                  }
                  title={
                    visibleHobbiesCount < ALL_HOBBIES.length
                      ? 'Show 10 more'
                      : 'Show fewer'
                  }
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-2xs transition-all active:scale-90 cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      visibleHobbiesCount >= ALL_HOBBIES.length ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Primary CTA Button + Optional Skip Rest after 1st prompt */}
          {(() => {
            const activeLoopStage: 'interests' | 'hobbies' | 'goals' =
              loopStage || 'goals';
            const completedCountAfterThis = loopSubmittedStages.includes(activeLoopStage)
              ? loopSubmittedStages.length
              : loopSubmittedStages.length + 1;
            const ctaLabel = !hasPrompted
              ? 'Next: Topics'
              : completedCountAfterThis >= 3
              ? 'Find my communities'
              : `Next prompt (${completedCountAfterThis}/3)`;
            return (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    if (hasPrompted) {
                      handleLoopSubmit();
                    } else if (goalInput.trim() || selectedGoals.length > 0) {
                      handleGoalsSubmit();
                    } else {
                      promptTextareaRef.current?.focus({ preventScroll: true });
                    }
                  }}
                  className="relative overflow-hidden group w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(91,60,245,0.28)] hover:shadow-[0_10px_26px_rgba(6,182,212,0.32)] hover:scale-[1.01] active:scale-[0.98] transition-all duration-300 cursor-pointer"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  <Sparkles className="relative z-10 w-4 h-4" />
                  <span className="relative z-10">{ctaLabel}</span>
                  <ArrowRight className="relative z-10 w-4 h-4" />
                </button>

                {hasPrompted && loopSubmittedStages.length >= 1 && (
                  <button
                    type="button"
                    onClick={handleSkipLoopPrompts}
                    className="w-full py-2.5 px-4 rounded-full bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 font-semibold text-[13px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span>Skip the rest &amp; Find my communities</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })()}
          <div ref={promptCardEndRef} className="h-0" aria-hidden="true" />
        </div>

        {/* Dynamic Matched Communities Section (Only appears after all prompts are sent: hasPrompted) */}
        {hasPrompted && (
          <div className="space-y-3 pt-1 text-left animate-in fade-in slide-in-from-bottom-2 duration-200">
            {/* Unjoined matched communities - deleted as soon as they are joined */}
            {displayCommunities.length > 0 ? (
              <div
                id="matched-communities-section"
                ref={matchedCommunitiesRef}
                className="space-y-3 scroll-mt-3"
              >
                {/* Active History Mode Banner */}
                {activeHistoryPrompt && (
                  <div className="px-4 py-3.5 rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 text-left shadow-[0_2px_12px_rgba(15,23,42,0.03)] animate-in fade-in duration-150">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-[#633BF5] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <History className="w-[18px] h-[18px] stroke-[2]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-semibold text-slate-900 dark:text-white leading-snug">
                          Viewing past nests from history{' '}
                          <span className="text-slate-500 dark:text-slate-400 font-medium">
                            · {activeHistoryPrompt.timestamp}
                          </span>
                        </p>
                        <p className="text-[12.5px] font-normal text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          "{activeHistoryPrompt.title}"
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveHistoryPrompt(null);
                        setExtraMatchedCount(0);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#F5F2FF] dark:hover:bg-slate-700 text-[#633BF5] dark:text-violet-300 border border-[#DDD0FF] dark:border-violet-800 text-[12.5px] font-semibold transition-all cursor-pointer shrink-0 active:scale-95 whitespace-nowrap"
                      title="Return to latest live recommended nests"
                    >
                      Reset to Latest
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 px-1.5 py-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 fill-indigo-600 dark:fill-indigo-400 shrink-0" />
                    <span className="text-[16.5px] font-extrabold tracking-[-0.025em] text-slate-900 dark:text-white font-display truncate">
                      Matched Communities for you
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-3 py-1.5 min-w-[96px] rounded-full text-[13px] font-medium bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[#334155] dark:text-slate-200 shadow-2xs inline-flex items-center justify-center tabular-nums whitespace-nowrap">
                      {joinedCount}/{maxAllowedSlots} Nests
                    </span>
                  </div>
                </div>

                {/* Banner when free limit reached (2 + up to 3 earned servers), plus limit reached, or pro limit reached */}
                {joinedCount >= maxAllowedSlots && (
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200/70 dark:border-indigo-800 text-left flex items-center justify-between gap-3 shadow-xs animate-in fade-in duration-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-indigo-950 dark:text-indigo-100">
                          {userPlan === 'pro'
                            ? `Cronium Ultra (${maxAllowedSlots} nests allowed)`
                            : userPlan === 'plus'
                            ? `Cronium Pro (${maxAllowedSlots} nests allowed)`
                            : `Free tier (${maxAllowedSlots} nests · ${effectiveBonusSlots}/${MAX_FREE_EARNED_SERVER_SLOTS} earned slots)`}
                        </p>
                        <p className="text-[12px] text-indigo-700 dark:text-indigo-300 font-medium truncate">
                          {userPlan === 'free'
                            ? '5 default nests · Upgrade for 10 or 15 curated nests allowed'
                            : userPlan === 'plus'
                            ? 'Upgrade to Cronium Ultra for 15 curated nests allowed and AI-driven Job application'
                            : '15 curated nests allowed on Cronium Ultra'}
                        </p>
                      </div>
                    </div>
                    {userPlan !== 'pro' && (
                      <button
                        onClick={() => setShowGamificationModal(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 text-[13px] font-medium shrink-0 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                      >
                        <Zap className="w-3.5 h-3.5 text-[#633BF5] dark:text-violet-400 fill-[#633BF5] dark:fill-violet-400 shrink-0" />
                        <span>Earn Nests</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-2.5">
                {displayCommunities.map((community, cIdx) => (
                  <div
                    key={`${community.id}_${cIdx}`}
                    className="w-full px-4 py-4 rounded-[26px] transition-shadow duration-150 text-left flex flex-col gap-2.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/70 shadow-2xs hover:shadow-[0_4px_16px_rgba(99,102,241,0.09)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        onClick={() => onOpenCommunity?.(community)}
                        className="flex items-center gap-3 min-w-0 cursor-pointer flex-1 group"
                      >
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
                              {community.activeMembers} active members
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Default Purple Join Button */}
                      <div className="shrink-0">
                        <button
                          onClick={() => handleJoinCommunity(community)}
                          className="h-9 min-w-[82px] px-4 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[13px] inline-flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
                        >
                          <span>Join</span>
                          <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
                        </button>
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

                <div className="pt-1 pb-0.5 text-center">
                  {userPlan === 'free' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPremiumBannerNotice(null);
                        setShowPremiumModal(true);
                      }}
                      className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors py-1 select-none active:scale-95"
                      title="Unlock more communities with Cronium Pro or Ultra"
                    >
                      <span>— More communities for you —</span>
                    </button>
                  ) : canLoadMoreWithinPlan ? (
                    <button
                      type="button"
                      onClick={() => {
                        const maxExtra = Math.max(0, maxDiscoverableServers - 5);
                        setExtraMatchedCount((prev) => Math.min(prev + 5, maxExtra));
                        notificationService.playSentChime();
                      }}
                      className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors py-1 select-none active:scale-95"
                      title={`Load 5 more relevant communities (up to ${maxDiscoverableServers} on ${userPlan === 'pro' ? 'Cronium Ultra' : 'Cronium Pro'})`}
                    >
                      <span>— More communities for you —</span>
                    </button>
                  ) : hasReachedPlusLimit ? (
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPremiumBannerNotice({
                            title: 'Cronium Pro Limit Reached (10/10 Nests)',
                            subtitle:
                              'Unlock Cronium Ultra to discover up to 15 matched communities, plus 15 curated nest joins and zero ads.',
                            highlightPlan: 'pro',
                          });
                          setShowPremiumModal(true);
                        }}
                        className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors py-1 select-none active:scale-95"
                      >
                        <span>— More communities for you —</span>
                      </button>
                      <CommunityLimitCard
                        plan="plus"
                        shownCount={displayCommunities.length}
                        maxCount={10}
                        onUnlockPro={() => {
                          setPremiumBannerNotice({
                            title: 'Cronium Pro Limit Reached (10/10 Nests)',
                            subtitle:
                              'Unlock Cronium Ultra to discover up to 15 matched communities, plus 15 curated nest joins and zero ads.',
                            highlightPlan: 'pro',
                          });
                          setShowPremiumModal(true);
                        }}
                      />
                    </div>
                  ) : hasReachedProLimit ? (
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setShowProLimitsModal(true)}
                        className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors py-1 select-none active:scale-95"
                      >
                        <span>— More communities for you —</span>
                      </button>
                      <CommunityLimitCard
                        plan="pro"
                        shownCount={displayCommunities.length}
                        maxCount={15}
                        joinedCount={joinedCount}
                        maxJoinedSlots={maxAllowedSlots}
                        onOpenProLimits={() => setShowProLimitsModal(true)}
                        onRefinePrompt={() => {
                          setActiveHistoryPrompt(null);
                          setExtraMatchedCount(0);
                          homeScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    </div>
                  ) : (
                    <span className="text-[12.5px] font-medium text-slate-400 dark:text-slate-500 py-1 inline-block">
                      All matched communities shown
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-3xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 text-center">
                <p className="text-[13px] font-semibold text-indigo-900 dark:text-indigo-200">
                  All recommended communities joined!
                </p>
                {onNavigateToServers && (
                  <button
                    onClick={onNavigateToServers}
                    className="mt-2 text-[13px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>View in Nests</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            {/* Feedback Bar directly below "— More communities for you —" (Only visible after 3 prompts) */}
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs text-left space-y-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-bold text-slate-900 dark:text-white font-display leading-tight">
                    Feedback &amp; Comments
                  </h3>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate">
                    Share your feedback or comments
                  </p>
                </div>
              </div>

              {/* Compact Feedback Bar + Send Button */}
              <form onSubmit={handleSubmitFeedback} className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    ref={feedbackInputRef}
                    type="text"
                    value={feedbackText}
                    onChange={(e) => {
                      setFeedbackText(e.target.value);
                      if (feedbackSentNotice) setFeedbackSentNotice(null);
                      if (feedbackHint) setFeedbackHint(null);
                    }}
                    placeholder="Write your feedback or comments..."
                    disabled={isSendingFeedback}
                    className="flex-1 min-w-0 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-3.5 py-2.5 text-[13px] placeholder:text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isSendingFeedback}
                    className="h-9 min-w-[82px] px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-[13px] inline-flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSendingFeedback ? 'Sending...' : 'Send'}</span>
                  </button>
                </div>

                {feedbackHint && (
                  <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400 px-1">
                    {feedbackHint}
                  </p>
                )}

                {feedbackSentNotice && (
                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-900 text-[12px] font-semibold text-indigo-700 dark:text-indigo-300">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{feedbackSentNotice}</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}

      </div>

      {/* Premium Unlock Modal */}
      <PremiumUnlockModal
        isOpen={showPremiumModal}
        onClose={() => {
          setShowPremiumModal(false);
          setPremiumBannerNotice(null);
        }}
        onUnlock={(plan) => {
          const nextPlan = plan || 'pro';
          onUnlockPlan?.(nextPlan);
          setShowPremiumModal(false);
          setPremiumBannerNotice(null);
          if (pendingCommunity) {
            onToggleJoin?.(pendingCommunity.id, pendingCommunity, true);
            const comm = { ...pendingCommunity, joined: true };
            if (onOpenCommunity) {
              onOpenCommunity(comm, true);
            }
            setPendingCommunity(null);
          }
        }}
        joinedCount={joinedCount}
        currentPlan={userPlan}
        bannerNotice={premiumBannerNotice}
      />

      {/* Cronium Ultra Limitations Interface Modal */}
      <CroniumProLimitsModal
        isOpen={showProLimitsModal}
        onClose={() => setShowProLimitsModal(false)}
        shownCount={displayCommunities.length}
        joinedCount={joinedCount}
        maxJoinedSlots={maxAllowedSlots}
        onRefinePrompt={() => {
          setActiveHistoryPrompt(null);
          setExtraMatchedCount(0);
          homeScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onManagePlans={() => {
          setPremiumBannerNotice(null);
          setShowPremiumModal(true);
        }}
      />

      {/* Prompt History & Past Matched Servers Modal */}
      <PromptHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        historyItems={promptHistory}
        onSelectPrompt={handleSelectHistoricalPrompt}
        onDeletePrompt={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
        activeHistoryId={activeHistoryPrompt?.id}
      />

      {/* Gamification Dashboard Modal to earn server slots */}
      {showGamificationModal && (
        <GamificationDashboard
          isModal={true}
          userPlan={userPlan}
          onOpenSubscription={() => {
            setShowGamificationModal(false);
            setShowPremiumModal(true);
          }}
          onClose={() => setShowGamificationModal(false)}
          onServerSlotsUpdated={(newBonus) => setBonusSlotsState(newBonus)}
          onNavigateToProfile={onNavigateToProfile}
          onNavigateToFeed={onNavigateToFeed}
          onNavigateToServers={onNavigateToServers}
        />
      )}
    </div>
  );
};

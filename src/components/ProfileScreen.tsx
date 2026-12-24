import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { getUserPosts } from '../data/userPostsData';
import { UserPostsSection } from './UserPostsSection';
import { UserPostsScreen } from './UserPostsScreen';
import { GamificationDashboard } from './GamificationDashboard';
import { gamificationService } from '../utils/gamificationService';
import { ZoomableImageModal } from './MediaViewerModal';
import { VerificationBadge } from './VerificationBadge';
import {
  ShieldCheck,
  Fingerprint,
  Lock,
  Moon,
  Sun,
  Laptop,
  Bell,
  Volume2,
  VolumeX,
  Database,
  WifiOff,
  RefreshCw,
  KeyRound,
  CheckCircle2,
  Trash2,
  Copy,
  Check,
  QrCode,
  Building2,
  Landmark,
  MapPin,
  Key,
  Sparkles,
  PencilLine,
  ExternalLink,
  Smartphone,
  Tablet,
  X,
  Share2,
  Trophy,
  Crown,
  Wand2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  MoreVertical,
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Eye,
  TrendingUp,
  Zap,
  Plus,
  Upload,
  RotateCcw,
  Loader2,
  Cloud,
  Ban,
  Download,
  Globe,
  HelpCircle,
} from 'lucide-react';
import {
  BlockedMutedSettingsPanel,
  DataExportSettingsPanel,
  LanguageRegionSettingsPanel,
  AccessibilitySettingsCard,
  HelpSupportSettingsPanel,
  getBlockedEntriesCount,
  getLanguageRegionSummary,
  getAccessibilitySummary,
} from './ProfileUtilityModal';
import { useProfileSync } from '../contexts/ProfileSyncContext';
import { sortAchievementsByYearDesc } from '../services/profileSyncService';
import { compressImageFileToDataUrl } from '../utils/imageCompressor';
import { TapButton } from '../utils/mobileTap';
import coverDolomitesAlpenglow from '../assets/images/cover_dolomites_alpenglow_1798066851088.jpg';
import coverBigsurMist from '../assets/images/cover_bigsur_mist_1798066854359.jpg';
import coverHighlandDawn from '../assets/images/cover_highland_dawn_1798066852022.jpg';
import coverPatagoniaDusk from '../assets/images/cover_patagonia_dusk_1798066854739.jpg';
import coverTuscanHills from '../assets/images/cover_tuscan_hills_1798066854146.jpg';
import {
  CURRENT_USER,
  PLAN_CONFIGS,
  portraitAnnaSan,
  portraitMarcusVance,
  portraitAlexanderPatrick,
} from '../data/mockData';
import { UserPlan, Community, User } from '../types';
import { Post } from '../types/social';
import { PremiumUnlockModal } from './PremiumUnlockModal';
import { BrandLevelModal } from './BrandLevelModal';
import { calculateBrandLevel, BrandLevelStatus } from '../utils/brandLevel';
import { biometricsService } from '../services/biometrics';
import { notificationService } from '../services/notifications';
import { syncService } from '../services/sync';
import {
  EditIdentityModal,
  EditAchievementsModal,
  SocialProfileLink,
  AchievementItem,
  AchievementMetrics,
  ProfileMetricsOverride,
  normalizeExternalHref,
  formatDisplayUrl,
} from './ProfileEditModals';
import { ProfileNetworkSheet } from './ProfileNetworkSheet';
import { UserProfileModal } from './UserProfileModal';
import { getMemberProfile, MemberProfileDetail } from '../data/mockMemberProfiles';
import { getProfileBadgeStyle } from '../utils/profileBadge';
import { ProfileQrModal } from './ProfileQrModal';
import { TalentShowcaseIcon } from './TalentShowcaseIcon';
import { RealisticBrandIcon } from './RealisticBrandIcons';

const INITIAL_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach_1',
    icon: '🏆',
    title: 'Best Fast & Private Sync Award',
    organization: 'Global Tech Forum · Private Messaging',
    year: '2025',
    badge: 'Top Award',
    description: 'Built an instant sync tool that keeps group chats fast and completely private.',
  },
  {
    id: 'ach_2',
    icon: '🌟',
    title: 'Top 35 Young Innovators Honoree',
    organization: 'Tech Review · Helpful AI & Privacy',
    year: '2024',
    badge: 'Top 35',
    description: 'Named among 35 creators making everyday messaging safer and easier to use.',
  },
  {
    id: 'ach_3',
    icon: '🌿',
    title: 'Self-Watering Balcony Herb Box',
    organization: 'Weekend Home Project',
    year: '2023',
    badge: 'Side Project',
    description: 'Made a simple smart planter that waters balcony herbs automatically each day.',
  },
  {
    id: 'ach_4',
    icon: '☕',
    title: 'Neighborhood Café Outlet Map',
    organization: 'Personal Side Project',
    year: '2022',
    badge: 'Weekend Project',
    description: 'Mapped 28 local cafés by power outlets, Wi-Fi quality, and cozy seating.',
  },
];

const CONCISE_LEGACY_ACHIEVEMENT_DESCRIPTIONS: Record<string, string> = {
  'Best Fast & Private Sync Award':
    'Built an instant sync tool that keeps group chats fast and completely private.',
  'Top 35 Young Innovators Honoree':
    'Named among 35 creators making everyday messaging safer and easier to use.',
  'Self-Watering Balcony Herb Box':
    'Made a simple smart planter that waters balcony herbs automatically each day.',
  'Neighborhood Café Outlet Map':
    'Mapped 28 local cafés by power outlets, Wi-Fi quality, and cozy seating.',
};

export const CURATED_COVER_BACKGROUNDS = [
  {
    id: 'dolomites_alpenglow',
    name: 'Dolomites Alpenglow',
    tag: 'Default Scene',
    url: coverDolomitesAlpenglow,
  },
  {
    id: 'bigsur_mist',
    name: 'Big Sur Coastal Mist',
    tag: 'Ocean Horizon',
    url: coverBigsurMist,
  },
  {
    id: 'highland_dawn',
    name: 'Highland Glen Dawn',
    tag: 'Emerald Valley',
    url: coverHighlandDawn,
  },
  {
    id: 'patagonia_dusk',
    name: 'Patagonia Granite Peaks',
    tag: 'Crystal Dusk',
    url: coverPatagoniaDusk,
  },
  {
    id: 'tuscan_hills',
    name: 'Tuscan Golden Hills',
    tag: 'Warm Sunset',
    url: coverTuscanHills,
  },
];

// Clear any legacy persisted profile edits so refreshes/updates always revert cleanly to defaults
const LEGACY_PROFILE_EDIT_STORAGE_KEYS = [
  'cronium_profile_identity_v1',
  'cronium_profile_achievements_v1',
  'cronium_profile_ach_metrics_v1',
  'cronium_profile_metrics_override_v1',
  'cronium_profile_cover',
  'cronium_deleted_profile_post_ids_v1',
  'cronium_profile_privacy_v1',
];

try {
  LEGACY_PROFILE_EDIT_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
} catch {
  // ignore storage errors
}

// Session-only in-memory profile state (persists across tab switches during a session,
// but NEVER saved across page refreshes or platform updates)
const INITIAL_DEFAULT_AVATAR = CURRENT_USER.avatar;
const DEFAULT_WORK_EMAIL = 'jennies.vance@cronium.network';
const DEFAULT_LINKEDIN_URL = 'linkedin.com/in/jennies-vance';
const DEFAULT_GITHUB_URL = 'github.com/jennies-vance';
const DEFAULT_ORGANIZATION = 'Cronium Infrastructure Core • Austin, TX';
const DEFAULT_ACHIEVEMENT_METRICS: AchievementMetrics = {
  honors: '1st',
  patents: '14',
  contributor: 'Top 0.1%',
};

type ProfileAvatarFrameId =
  | 'none'
  | 'open_to_collab'
  | 'founder'
  | 'builder'
  | 'mentor'
  | 'cronium_core';

interface ProfileAvatarFrameConfig {
  id: ProfileAvatarFrameId;
  name: string;
  subtitle: string;
  arcLabel: string;
  gradientStart: string;
  gradientEnd: string;
  ringColor: string;
  badgeBgClass: string;
}

const PROFILE_AVATAR_FRAMES: ProfileAvatarFrameConfig[] = [
  {
    id: 'none',
    name: 'No Frame',
    subtitle: 'Clean executive portrait',
    arcLabel: '',
    gradientStart: 'transparent',
    gradientEnd: 'transparent',
    ringColor: 'transparent',
    badgeBgClass: 'bg-slate-200 dark:bg-slate-700',
  },
  {
    id: 'open_to_collab',
    name: '#OPEN TO COLLAB',
    subtitle: 'Signal readiness for research & build sprints',
    arcLabel: '#COLLAB',
    gradientStart: '#4F46E5',
    gradientEnd: '#0EA5E9',
    ringColor: '#4F46E5',
    badgeBgClass: 'bg-indigo-600',
  },
  {
    id: 'founder',
    name: '#FOUNDER',
    subtitle: 'Executive builder & venture lead frame',
    arcLabel: '#FOUNDER',
    gradientStart: '#B45309',
    gradientEnd: '#F59E0B',
    ringColor: '#F59E0B',
    badgeBgClass: 'bg-amber-600',
  },
  {
    id: 'builder',
    name: '#BUILDER',
    subtitle: 'Systems architect & product creator ring',
    arcLabel: '#BUILDER',
    gradientStart: '#6D28D9',
    gradientEnd: '#6366F1',
    ringColor: '#6D28D9',
    badgeBgClass: 'bg-violet-600',
  },
  {
    id: 'mentor',
    name: '#MENTORING',
    subtitle: 'Available to advise peers & community builders',
    arcLabel: '#MENTORING',
    gradientStart: '#0369A1',
    gradientEnd: '#14B8A6',
    ringColor: '#0EA5E9',
    badgeBgClass: 'bg-sky-600',
  },
  {
    id: 'cronium_core',
    name: '#CRONIUM CORE',
    subtitle: 'Verified mesh pioneer & community leader',
    arcLabel: '#CRONIUM',
    gradientStart: '#047857',
    gradientEnd: '#10B981',
    ringColor: '#10B981',
    badgeBgClass: 'bg-emerald-600',
  },
];

const AI_PROFILE_PROMPT_SUGGESTIONS = [
  'Make me sound like an AI robotics founder with a Founder frame',
  'Sharpen my bio for distributed systems & Builder frame',
  'Position me as a research mentor open to collaborations',
  'Give me a sleek minimalist tone with a Cronium Core frame',
];

const AvatarFrameOverlay: React.FC<{
  frameId: ProfileAvatarFrameId;
  uid: string;
}> = ({ frameId, uid }) => {
  if (frameId === 'none') return null;
  const frame = PROFILE_AVATAR_FRAMES.find((f) => f.id === frameId);
  if (!frame) return null;
  const gradId = `avatarFrameGrad-${uid}-${frame.id}`;
  const arcPathId = `avatarFrameArc-${uid}-${frame.id}`;
  return (
    <svg
      viewBox="0 0 100 100"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={frame.gradientStart} />
          <stop offset="100%" stopColor={frame.gradientEnd} />
        </linearGradient>
        <path id={arcPathId} d="M 10,64 A 42.5,42.5 0 0 0 90,64" fill="none" />
      </defs>
      <circle
        cx="50"
        cy="50"
        r="47.5"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="4.2"
      />
      <path
        d="M 7,61 A 44.5,44.5 0 0 0 93,61"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="15"
        strokeLinecap="round"
        strokeOpacity="0.93"
      />
      <text
        fill="#FFFFFF"
        fontSize="8.4"
        fontWeight="800"
        letterSpacing="0.7"
        dy="2.8"
      >
        <textPath href={`#${arcPathId}`} startOffset="50%" textAnchor="middle">
          {frame.arcLabel}
        </textPath>
      </text>
    </svg>
  );
};

const sessionProfileStore: {
  coverUrl: string;
  customUploadedCoverUrl: string | null;
  avatarUrl: string;
  avatarFrame: ProfileAvatarFrameId;
  userName: string;
  userTitle: string;
  userBio: string;
  userOrganization: string;
  workEmail: string;
  linkedinUrl: string;
  githubUrl: string;
  socialLinks: SocialProfileLink[];
  achievements: AchievementItem[];
  achievementMetrics: AchievementMetrics;
  profileMetricsOverride: ProfileMetricsOverride;
  deletedPostIds: Set<string>;
} = {
  coverUrl: CURATED_COVER_BACKGROUNDS[0].url,
  customUploadedCoverUrl: null,
  avatarUrl: CURRENT_USER.avatar,
  avatarFrame: 'none',
  userName: CURRENT_USER.name,
  userTitle: CURRENT_USER.customStatus || '',
  userBio: CURRENT_USER.bio || '',
  userOrganization: DEFAULT_ORGANIZATION,
  workEmail: DEFAULT_WORK_EMAIL,
  linkedinUrl: DEFAULT_LINKEDIN_URL,
  githubUrl: DEFAULT_GITHUB_URL,
  socialLinks: [],
  achievements: INITIAL_ACHIEVEMENTS,
  achievementMetrics: DEFAULT_ACHIEVEMENT_METRICS,
  profileMetricsOverride: {},
  deletedPostIds: new Set<string>(),
};

export function resetSessionProfileStore(): void {
  sessionProfileStore.coverUrl = CURATED_COVER_BACKGROUNDS[0].url;
  sessionProfileStore.customUploadedCoverUrl = null;
  sessionProfileStore.avatarUrl = CURRENT_USER.avatar;
  sessionProfileStore.avatarFrame = 'none';
  sessionProfileStore.userName = CURRENT_USER.name;
  sessionProfileStore.userTitle = CURRENT_USER.customStatus || '';
  sessionProfileStore.userBio = CURRENT_USER.bio || '';
  sessionProfileStore.userOrganization = DEFAULT_ORGANIZATION;
  sessionProfileStore.workEmail = DEFAULT_WORK_EMAIL;
  sessionProfileStore.linkedinUrl = DEFAULT_LINKEDIN_URL;
  sessionProfileStore.githubUrl = DEFAULT_GITHUB_URL;
  sessionProfileStore.socialLinks = [];
  sessionProfileStore.achievements = INITIAL_ACHIEVEMENTS;
  sessionProfileStore.achievementMetrics = DEFAULT_ACHIEVEMENT_METRICS;
  sessionProfileStore.profileMetricsOverride = {};
  sessionProfileStore.deletedPostIds = new Set<string>();
}

interface ProfileScreenProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLockApp: () => void;
  onResetToDefaults?: () => void;
  onSignOut?: () => void;
  onOpenDeviceSync: () => void;
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
  onTriggerTestPush: () => void;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  communities?: Community[];
  connectedUserIds?: string[];
  onStartDirectChatWithUser?: (user: User) => void;
  onNavigateToFeed?: () => void;
  onNavigateToServers?: () => void;
  onOpenCommunity?: (community: Community) => void;
  onBack?: () => void;
  bottomNav?: React.ReactNode;
  resetTrigger?: number;
  notificationFocus?: {
    nonce: number;
    action?: 'earn-nests' | 'subscription' | 'addons' | 'profile-insights';
  } | null;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  darkMode,
  onToggleDarkMode,
  onLockApp,
  onResetToDefaults,
  onSignOut,
  onOpenDeviceSync,
  isOfflineMode,
  onToggleOfflineMode,
  onTriggerTestPush,
  userPlan = 'free',
  onUnlockPlan,
  communities,
  connectedUserIds,
  onStartDirectChatWithUser,
  onNavigateToFeed,
  onNavigateToServers,
  onOpenCommunity,
  onBack: _onBack,
  bottomNav,
  resetTrigger,
  notificationFocus,
}) => {
  const {
    profile: syncedProfile,
    authUser,
    isSigningIn,
    syncedDevices,
    updateProfile,
    signInWithGoogle,
  } = useProfileSync();

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [biometricsEnabled, setBiometricsEnabled] = useState(biometricsService.isEnabled());
  const [soundEnabled, setSoundEnabled] = useState(notificationService.isSoundEnabled());
  const [cacheCleared, setCacheCleared] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planModalTargetTab, setPlanModalTargetTab] = useState<'free' | 'plus' | 'pro'>('plus');
  const [planModalExpandAddons, setPlanModalExpandAddons] = useState(false);
  const [planModalFocusAddon, setPlanModalFocusAddon] = useState<
    'hideCommunitiesConnections' | 'impressionsTier' | null
  >(null);
  const [showImpressionsModal, setShowImpressionsModal] = useState(false);
  const [visibilityRange, setVisibilityRange] = useState<'7d' | '30d'>('30d');
  const [visibilityMultiplier, setVisibilityMultiplier] = useState<'1x' | '3.4x' | '5x'>(() =>
    userPlan === 'pro' ? '5x' : userPlan === 'plus' ? '3.4x' : '1x'
  );

  useEffect(() => {
    if (userPlan === 'pro') {
      setVisibilityMultiplier('5x');
    } else if (userPlan === 'plus') {
      setVisibilityMultiplier('3.4x');
    } else {
      setVisibilityMultiplier('1x');
    }
  }, [userPlan]);

  const effectiveVisibilityMultiplier: '1x' | '3.4x' | '5x' =
    userPlan === 'pro'
      ? visibilityMultiplier
      : userPlan === 'plus'
      ? visibilityMultiplier === '5x'
        ? '3.4x'
        : visibilityMultiplier
      : '1x';
  const [connectedViewerIds, setConnectedViewerIds] = useState<Set<string>>(() => new Set());
  const [showAllAchievements, setShowAllAchievements] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementItem | null>(null);
  const [metricToast, setMetricToast] = useState<string | null>(null);
  const [networkSheetTab, setNetworkSheetTab] = useState<'communities' | 'connections' | null>(null);
  const [selectedConnectionProfile, setSelectedConnectionProfile] = useState<MemberProfileDetail | null>(null);
  const achievementsSectionRef = useRef<HTMLDivElement>(null);
  const gamificationSectionRef = useRef<HTMLDivElement>(null);
  const lastHandledNotifNonceRef = useRef<number>(0);

  useEffect(() => {
    if (!notificationFocus || notificationFocus.nonce === lastHandledNotifNonceRef.current) return;
    lastHandledNotifNonceRef.current = notificationFocus.nonce;
    if (notificationFocus.action === 'earn-nests') {
      setShowPlanModal(false);
      setShowImpressionsModal(false);
      window.setTimeout(() => {
        gamificationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 90);
    } else if (notificationFocus.action === 'subscription') {
      setPlanModalExpandAddons(false);
      setPlanModalTargetTab(userPlan === 'pro' ? 'pro' : userPlan === 'plus' ? 'plus' : 'free');
      setShowPlanModal(true);
    } else if (notificationFocus.action === 'addons') {
      setPlanModalExpandAddons(true);
      setPlanModalTargetTab('plus');
      setShowPlanModal(true);
    } else if (notificationFocus.action === 'profile-insights') {
      setShowImpressionsModal(true);
    }
  }, [notificationFocus, userPlan]);
  const [showAllPostsScreen, setShowAllPostsScreen] = useState(false);
  const [targetPostId, setTargetPostId] = useState<string | null>(null);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [activeSettingsSection, setActiveSettingsSection] = useState<
    | 'account'
    | 'security'
    | 'devices'
    | 'blocked'
    | 'vault'
    | 'export'
    | 'notifications'
    | 'appearance'
    | 'language'
    | 'help'
    | null
  >(null);
  const [blockedCount, setBlockedCount] = useState<number>(() => getBlockedEntriesCount());
  const [languageSummary, setLanguageSummary] = useState<string>(() => getLanguageRegionSummary());
  const [a11ySummary, setA11ySummary] = useState<string>(() => getAccessibilitySummary());
  const [dmAlertsEnabled, setDmAlertsEnabled] = useState(true);
  const [communityAlertsEnabled, setCommunityAlertsEnabled] = useState(true);
  const [connectionAlertsEnabled, setConnectionAlertsEnabled] = useState(true);

  const [jenniesPosts, setJenniesPosts] = useState<Post[]>(() => {
    const basePosts = getUserPosts(
      CURRENT_USER.id,
      syncedProfile.userName,
      syncedProfile.avatarUrl,
      syncedProfile.userTitle
    );
    const deletedSet = new Set(syncedProfile.deletedPostIds);
    return basePosts.filter((p) => !deletedSet.has(p.id));
  });

  useEffect(() => {
    const deletedSet = new Set(syncedProfile.deletedPostIds);
    setJenniesPosts((prev) =>
      prev
        .filter((p) => !deletedSet.has(p.id))
        .map((post) =>
          post.authorId === CURRENT_USER.id || post.authorId === 'user_jennies'
            ? {
                ...post,
                authorName: syncedProfile.userName,
                authorAvatar: syncedProfile.avatarUrl,
                authorHeadline: syncedProfile.userTitle,
              }
            : post
        )
    );
  }, [syncedProfile.deletedPostIds, syncedProfile.avatarUrl, syncedProfile.userName, syncedProfile.userTitle]);

  const handleDeleteJenniesPost = (postId: string) => {
    sessionProfileStore.deletedPostIds.add(postId);
    setJenniesPosts((prev) => prev.filter((p) => p.id !== postId));
    const nextDeleted = Array.from(new Set([...syncedProfile.deletedPostIds, postId]));
    void updateProfile({ deletedPostIds: nextDeleted });
  };

  const handleRepostJenniesPost = (post: Post, _thoughts: string) => {
    setJenniesPosts((prev) =>
      prev.map((p) =>
        p.id === post.id ? { ...p, sharesCount: (p.sharesCount || 78) + 1 } : p
      )
    );
    notificationService.playSentChime();
  };

  useEffect(() => {
    if (!metricToast) return;
    const t = setTimeout(() => setMetricToast(null), 1000);
    return () => clearTimeout(t);
  }, [metricToast]);

  // Cross-device synced cover, avatar, frame, identity, metrics & achievements
  const coverUrl = syncedProfile.coverUrl;
  const customUploadedCoverUrl = syncedProfile.customUploadedCoverUrl;
  const [showCoverModal, setShowCoverModal] = useState(false);
  const coverFileInputRef = useRef<HTMLInputElement>(null);

  const avatarUrl = syncedProfile.avatarUrl;
  const avatarFrame = syncedProfile.avatarFrame;
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [draftAvatarUrl, setDraftAvatarUrl] = useState<string>(() => syncedProfile.avatarUrl);
  const [draftAvatarFrame, setDraftAvatarFrame] = useState<ProfileAvatarFrameId>(
    () => syncedProfile.avatarFrame
  );
  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const [zoomedProfileMedia, setZoomedProfileMedia] = useState<{
    src: string;
    alt: string;
    label: string;
    circular?: boolean;
  } | null>(null);

  // Dynamic Brand Level Status state (Mobile Legends-inspired tier structure)
  const [showBrandLevelModal, setShowBrandLevelModal] = useState(false);
  const [brandStatusVersion, setBrandStatusVersion] = useState(0);

  // Editable Profile, Identity, Metrics & Achievements modal draft state
  const [isEditing, setIsEditing] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editRoleTitle, setEditRoleTitle] = useState('');
  const [editBioText, setEditBioText] = useState('');
  const [editInstitutionPrimary, setEditInstitutionPrimary] = useState('');
  const [editInstitutionSecondary, setEditInstitutionSecondary] = useState('');
  const [aiProfilePrompt, setAiProfilePrompt] = useState('');
  const [isAiEditingProfile, setIsAiEditingProfile] = useState(false);
  const [aiEditSummary, setAiEditSummary] = useState<string | null>(null);
  const [aiEditError, setAiEditError] = useState<string | null>(null);
  const [aiDraftUpdates, setAiDraftUpdates] = useState<{
    displayName?: string;
    roleTitle?: string;
    bio?: string;
    primaryInstitution?: string;
    secondaryInstitution?: string;
    coverUrl?: string;
  } | null>(null);
  const [showEditIdentityModal, setShowEditIdentityModal] = useState(false);
  const [showEditAchievementsModal, setShowEditAchievementsModal] = useState(false);
  const [editingAchievementId, setEditingAchievementId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const lastResetTriggerRef = useRef<number>(resetTrigger ?? 0);

  useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger !== lastResetTriggerRef.current) {
      lastResetTriggerRef.current = resetTrigger;
      setShowSettingsMenu(false);
      setActiveSettingsSection(null);
      setNetworkSheetTab(null);
      setSelectedConnectionProfile(null);
      setShowAllPostsScreen(false);
      setTargetPostId(null);
      setIsEditing(false);
      setShowCoverModal(false);
      setShowAvatarModal(false);
      setShowQrModal(false);
      setShowPlanModal(false);
      setShowImpressionsModal(false);
      setShowBrandLevelModal(false);
      setShowEditIdentityModal(false);
      setShowEditAchievementsModal(false);
      setEditingAchievementId(null);
      setSelectedAchievement(null);
      setZoomedProfileMedia(null);
    }
  }, [resetTrigger]);

  const handleShareProfile = () => {
    const profileUrl = 'https://cronium.network/@jennies';
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(profileUrl).catch(() => {});
    }
    notificationService.playSentChime();
    setShareCopied(true);
    setMetricToast('Profile link copied!');
    window.setTimeout(() => setShareCopied(false), 1000);
  };

  const profileMetricsOverride = syncedProfile.profileMetricsOverride;
  const userName = syncedProfile.userName;
  const userTitle = syncedProfile.userTitle;
  const userBio = syncedProfile.userBio;
  const userOrganization = syncedProfile.userOrganization;
  const workEmail = syncedProfile.workEmail;
  const linkedinUrl = syncedProfile.linkedinUrl;
  const githubUrl = syncedProfile.githubUrl;
  const socialLinks = syncedProfile.socialLinks;
  const achievements = useMemo(
    () => sortAchievementsByYearDesc(syncedProfile.achievements),
    [syncedProfile.achievements]
  );
  const achievementMetrics = syncedProfile.achievementMetrics;

  const countProfileSocialLinks = (
    linkedin: string = linkedinUrl,
    github: string = githubUrl,
    extraLinks: SocialProfileLink[] = socialLinks
  ): number => {
    let count = 0;
    if (linkedin.trim().length > 0) count += 1;
    if (github.trim().length > 0) count += 1;
    count += extraLinks.filter((l) => l.url.trim().length > 0).length;
    return count;
  };

  // Listen for Earn Servers "Complete Your Profile" mission launch
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ missionId?: string }>).detail;
      if (detail?.missionId !== 'task_profile_complete') return;
      const orgParts = userOrganization
        .split('•')
        .map((p) => p.trim())
        .filter(Boolean);
      setEditDisplayName(userName);
      setEditRoleTitle(userTitle);
      setEditBioText(userBio);
      setEditInstitutionPrimary(orgParts[0] || '');
      setEditInstitutionSecondary(orgParts.slice(1).join(' • ') || '');
      setIsEditing(true);
      setMetricToast(
        'Update your bio, title, organization, email & social links, then Save!'
      );
    };
    window.addEventListener('cronium:mission-action', handler);
    return () => window.removeEventListener('cronium:mission-action', handler);
  }, [userName, userTitle, userBio, userOrganization]);

  const handleOpenEditProfileSheet = () => {
    const orgParts = userOrganization
      .split('•')
      .map((p) => p.trim())
      .filter(Boolean);
    setEditDisplayName(userName);
    setEditRoleTitle(userTitle);
    setEditBioText(userBio);
    setEditInstitutionPrimary(orgParts[0] || '');
    setEditInstitutionSecondary(orgParts.slice(1).join(' • ') || '');
    setIsEditing(true);
  };

  const handleRunAiProfileEdit = async (customPrompt?: string) => {
    const promptToSend = (customPrompt ?? aiProfilePrompt).trim();
    if (!promptToSend || isAiEditingProfile) return;

    setIsAiEditingProfile(true);
    setAiEditError(null);
    setAiEditSummary(null);

    try {
      const orgParts = userOrganization
        .split('•')
        .map((p) => p.trim())
        .filter(Boolean);
      const activeCover = aiDraftUpdates?.coverUrl || coverUrl;
      const currentCoverObj = CURATED_COVER_BACKGROUNDS.find((bg) => bg.url === activeCover);
      const response = await fetch('/api/ai/edit-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          currentProfile: {
            displayName: aiDraftUpdates?.displayName || userName,
            roleTitle: aiDraftUpdates?.roleTitle || userTitle,
            bio: aiDraftUpdates?.bio || userBio,
            primaryInstitution: aiDraftUpdates?.primaryInstitution ?? (orgParts[0] || ''),
            secondaryInstitution:
              aiDraftUpdates?.secondaryInstitution ?? (orgParts.slice(1).join(' • ') || ''),
            avatarFrame: draftAvatarFrame,
            coverId: currentCoverObj?.id || '',
            availableFrames: PROFILE_AVATAR_FRAMES.map((f) => ({
              id: f.id,
              name: f.name,
              subtitle: f.subtitle,
            })),
            availableCovers: CURATED_COVER_BACKGROUNDS.map((c) => ({
              id: c.id,
              name: c.name,
              tag: c.tag,
            })),
          },
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAiEditError(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to run AI profile customization right now.'
        );
        return;
      }

      const nextDraft: {
        displayName?: string;
        roleTitle?: string;
        bio?: string;
        primaryInstitution?: string;
        secondaryInstitution?: string;
        coverUrl?: string;
      } = { ...(aiDraftUpdates || {}) };

      if (typeof data.displayName === 'string' && data.displayName.trim()) {
        nextDraft.displayName = data.displayName.trim();
      }
      if (typeof data.roleTitle === 'string' && data.roleTitle.trim()) {
        nextDraft.roleTitle = data.roleTitle.trim();
      }
      if (typeof data.bio === 'string' && data.bio.trim()) {
        nextDraft.bio = data.bio.trim();
      }
      if (typeof data.primaryInstitution === 'string' && data.primaryInstitution.trim()) {
        nextDraft.primaryInstitution = data.primaryInstitution.trim();
      }
      if (typeof data.secondaryInstitution === 'string' && data.secondaryInstitution.trim()) {
        nextDraft.secondaryInstitution = data.secondaryInstitution.trim();
      }
      if (
        typeof data.recommendedFrameId === 'string' &&
        PROFILE_AVATAR_FRAMES.some((f) => f.id === data.recommendedFrameId)
      ) {
        setDraftAvatarFrame(data.recommendedFrameId as ProfileAvatarFrameId);
      }
      if (typeof data.recommendedCoverId === 'string' && data.recommendedCoverId.trim()) {
        const matchedCover = CURATED_COVER_BACKGROUNDS.find(
          (bg) => bg.id === data.recommendedCoverId.trim()
        );
        if (matchedCover) {
          nextDraft.coverUrl = matchedCover.url;
        }
      }

      setAiDraftUpdates(Object.keys(nextDraft).length > 0 ? nextDraft : null);
      setAiEditSummary(
        typeof data.summary === 'string' && data.summary.trim()
          ? data.summary.trim()
          : 'Profile & frame customized from your prompt. Review below and tap Save.'
      );
      notificationService.playSentChime();
    } catch {
      setAiEditError('Could not connect to AI profile customizer. Please try again.');
    } finally {
      setIsAiEditingProfile(false);
    }
  };

  const handleSaveInlineProfile = async () => {
    if (isSavingProfile) return;
    setIsSavingProfile(true);
    const nextName = editDisplayName.trim() || userName;
    const nextTitle = editRoleTitle.trim() || userTitle;
    const nextBio = editBioText.trim() || userBio;
    const combinedInstitutions = [
      editInstitutionPrimary.trim(),
      editInstitutionSecondary.trim(),
    ]
      .filter(Boolean)
      .join(' • ');
    const nextOrganization = combinedInstitutions || userOrganization;
    const cleanedEmail = workEmail.trim();
    const cleanedLinkedin = formatDisplayUrl(linkedinUrl);
    const cleanedGithub = formatDisplayUrl(githubUrl);

    sessionProfileStore.userName = nextName;
    sessionProfileStore.userTitle = nextTitle;
    sessionProfileStore.userBio = nextBio;
    sessionProfileStore.userOrganization = nextOrganization;

    const result = await updateProfile({
      userName: nextName,
      userTitle: nextTitle,
      userBio: nextBio,
      userOrganization: nextOrganization,
      workEmail: cleanedEmail || DEFAULT_WORK_EMAIL,
      linkedinUrl: cleanedLinkedin,
      githubUrl: cleanedGithub,
      socialLinks,
    });

    const wasProfileMissionReady = gamificationService.isMissionReady('task_profile_complete');
    gamificationService.recordProfileUpdate({
      bio: nextBio,
      title: nextTitle,
      organization: nextOrganization,
      email: cleanedEmail,
      socialLinksCount: countProfileSocialLinks(cleanedLinkedin, cleanedGithub, socialLinks),
    });
    if (achievements.length > 0) {
      sessionProfileStore.achievements = achievements;
      sessionProfileStore.achievementMetrics = achievementMetrics;
      gamificationService.recordAchievementSaved();
    }
    const unlockedProfileMission =
      !wasProfileMissionReady && gamificationService.isMissionReady('task_profile_complete');

    const scroller = document.querySelector<HTMLElement>('[data-tab-scroller="profile"]');
    const preservedScrollTop = scroller ? scroller.scrollTop : null;

    setIsSavingProfile(false);
    setIsEditing(false);
    if (preservedScrollTop !== null) {
      requestAnimationFrame(() => {
        const activeScroller = document.querySelector<HTMLElement>('[data-tab-scroller="profile"]');
        if (activeScroller) activeScroller.scrollTop = preservedScrollTop;
      });
    }
    if (unlockedProfileMission || gamificationService.isMissionReady('task_profile_complete')) {
      setMetricToast(
        result.syncedToCloud
          ? 'Profile saved & synced across devices!'
          : 'Profile saved · Tap Claim +1 Slot in Earn Nests!'
      );
      notificationService.playSentChime();
      if (unlockedProfileMission) {
        notificationService.notify({
          title: 'Mission Ready to Claim!',
          body: 'You completed "Complete Your Profile". Tap Claim +1 Slot in Earn Nests!',
          targetTab: 'profile',
          targetAction: 'earn-nests',
        });
      }
    } else {
      setMetricToast(
        result.syncedToCloud
          ? 'Profile saved & synced across devices'
          : 'Profile saved · Sign in to sync across devices'
      );
      notificationService.playSentChime();
    }
  };

  const joinedCommunitiesCount = communities ? communities.filter((c) => c.joined).length : 2;
  const connectionsCount = 1480 + (connectedUserIds ? connectedUserIds.length : 0);

  const displayedCommunitiesCount =
    profileMetricsOverride.communities !== undefined
      ? profileMetricsOverride.communities
      : joinedCommunitiesCount;
  const displayedConnectionsCount =
    profileMetricsOverride.connections !== undefined
      ? profileMetricsOverride.connections
      : connectionsCount;
  const displayedAchievementsCount =
    profileMetricsOverride.achievements !== undefined
      ? profileMetricsOverride.achievements
      : achievements.length;
  const hasCustomMetricsOverride =
    profileMetricsOverride.communities !== undefined ||
    profileMetricsOverride.connections !== undefined ||
    profileMetricsOverride.achievements !== undefined;

  const brandStatus = calculateBrandLevel(
    displayedConnectionsCount,
    displayedCommunitiesCount,
    displayedAchievementsCount
  );

  const handleSelectCover = async (url: string) => {
    sessionProfileStore.coverUrl = url;
    setShowCoverModal(false);
    const result = await updateProfile({ coverUrl: url });
    setMetricToast(
      result.syncedToCloud
        ? 'Cover updated & synced across devices'
        : 'Cover updated · Sign in to sync across devices'
    );
    notificationService.playSentChime();
  };

  const handleUploadCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    setIsUploadingImage(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 1200,
        maxHeight: 600,
        maxDataUrlLength: 270000,
      });
      sessionProfileStore.customUploadedCoverUrl = compressed;
      sessionProfileStore.coverUrl = compressed;
      setShowCoverModal(false);
      const result = await updateProfile({
        customUploadedCoverUrl: compressed,
        coverUrl: compressed,
      });
      setMetricToast(
        result.syncedToCloud
          ? 'Custom cover saved & synced across devices'
          : 'Custom cover saved · Sign in to sync across devices'
      );
      notificationService.playSentChime();
    } catch {
      setMetricToast('Could not process that image — please try a JPG or PNG.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleOpenAvatarModal = () => {
    setDraftAvatarUrl(avatarUrl);
    setDraftAvatarFrame(avatarFrame);
    setAiProfilePrompt('');
    setAiEditSummary(null);
    setAiEditError(null);
    setAiDraftUpdates(null);
    setShowAvatarModal(true);
  };

  const handleUploadAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    setIsUploadingImage(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 420,
        maxHeight: 420,
        maxDataUrlLength: 170000,
      });
      setDraftAvatarUrl(compressed);
    } catch {
      setMetricToast('Could not load that photo — please try a JPG or PNG.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSaveAvatarAndFrame = async () => {
    if (isSavingProfile) return;
    setIsSavingProfile(true);
    sessionProfileStore.avatarUrl = draftAvatarUrl;
    sessionProfileStore.avatarFrame = draftAvatarFrame;
    CURRENT_USER.avatar = draftAvatarUrl;

    const patch: Parameters<typeof updateProfile>[0] = {
      avatarUrl: draftAvatarUrl,
      avatarFrame: draftAvatarFrame,
    };

    let appliedAiProfileChanges = false;
    if (aiDraftUpdates) {
      if (aiDraftUpdates.displayName) {
        patch.userName = aiDraftUpdates.displayName;
        sessionProfileStore.userName = aiDraftUpdates.displayName;
        appliedAiProfileChanges = true;
      }
      if (aiDraftUpdates.roleTitle) {
        patch.userTitle = aiDraftUpdates.roleTitle;
        sessionProfileStore.userTitle = aiDraftUpdates.roleTitle;
        appliedAiProfileChanges = true;
      }
      if (aiDraftUpdates.bio) {
        patch.userBio = aiDraftUpdates.bio;
        sessionProfileStore.userBio = aiDraftUpdates.bio;
        appliedAiProfileChanges = true;
      }
      const nextOrgParts = [
        aiDraftUpdates.primaryInstitution,
        aiDraftUpdates.secondaryInstitution,
      ].filter((p): p is string => Boolean(p && p.trim()));
      if (nextOrgParts.length > 0) {
        const nextOrg = nextOrgParts.join(' • ');
        patch.userOrganization = nextOrg;
        sessionProfileStore.userOrganization = nextOrg;
        appliedAiProfileChanges = true;
      }
      if (aiDraftUpdates.coverUrl && aiDraftUpdates.coverUrl !== coverUrl) {
        patch.coverUrl = aiDraftUpdates.coverUrl;
        sessionProfileStore.coverUrl = aiDraftUpdates.coverUrl;
        appliedAiProfileChanges = true;
      }
    }

    const result = await updateProfile(patch);
    setIsSavingProfile(false);
    setShowAvatarModal(false);
    const baseMsg = appliedAiProfileChanges
      ? 'Photo, frame & AI customizations saved'
      : draftAvatarFrame === 'none'
      ? 'Profile photo saved'
      : 'Profile photo & frame saved';
    setMetricToast(
      result.syncedToCloud
        ? `${baseMsg} & synced across devices`
        : `${baseMsg} · Sign in to sync across devices`
    );
    notificationService.playSentChime();
  };

  const handleSaveProfileMetrics = async (next: ProfileMetricsOverride) => {
    sessionProfileStore.profileMetricsOverride = next;
    const result = await updateProfile({ profileMetricsOverride: next });
    setMetricToast(
      result.syncedToCloud
        ? 'Profile metrics saved & synced across devices'
        : 'Profile metrics saved'
    );
    notificationService.playSentChime();
  };

  const handleResetProfileMetrics = async () => {
    sessionProfileStore.profileMetricsOverride = {};
    await updateProfile({ profileMetricsOverride: {} });
    setMetricToast('Profile metrics reset to automatic');
  };

  const persistIdentity = async (next: {
    workEmail: string;
    linkedinUrl: string;
    githubUrl: string;
    socialLinks: SocialProfileLink[];
  }) => {
    sessionProfileStore.workEmail = next.workEmail;
    sessionProfileStore.linkedinUrl = next.linkedinUrl;
    sessionProfileStore.githubUrl = next.githubUrl;
    sessionProfileStore.socialLinks = next.socialLinks;
    return updateProfile({
      workEmail: next.workEmail,
      linkedinUrl: next.linkedinUrl,
      githubUrl: next.githubUrl,
      socialLinks: next.socialLinks,
    });
  };

  const handleSaveAchievements = async (
    nextAchievements: AchievementItem[],
    nextMetrics: AchievementMetrics,
    options?: { silent?: boolean }
  ) => {
    const countChanged = nextAchievements.length !== achievements.length;
    sessionProfileStore.achievements = nextAchievements;
    sessionProfileStore.achievementMetrics = nextMetrics;
    const patch: Parameters<typeof updateProfile>[0] = {
      achievements: nextAchievements,
      achievementMetrics: nextMetrics,
    };
    if (countChanged && profileMetricsOverride.achievements !== undefined) {
      const updatedOverride: ProfileMetricsOverride = { ...profileMetricsOverride };
      delete updatedOverride.achievements;
      sessionProfileStore.profileMetricsOverride = updatedOverride;
      patch.profileMetricsOverride = updatedOverride;
    }
    const result = await updateProfile(patch);
    const wasProfileMissionReady = gamificationService.isMissionReady('task_profile_complete');
    sessionProfileStore.userBio = userBio;
    sessionProfileStore.userTitle = userTitle;
    sessionProfileStore.userOrganization = userOrganization;
    gamificationService.recordProfileUpdate({
      bio: userBio,
      title: userTitle,
      organization: userOrganization,
      email: workEmail,
      socialLinksCount: countProfileSocialLinks(linkedinUrl, githubUrl, socialLinks),
    });
    gamificationService.recordAchievementSaved();
    const unlockedProfileMission =
      !wasProfileMissionReady && gamificationService.isMissionReady('task_profile_complete');

    if (unlockedProfileMission) {
      setMetricToast('Profile mission completed · Tap Claim +1 Slot in Earn Nests!');
      notificationService.playSentChime();
      notificationService.notify({
        title: 'Mission Ready to Claim!',
        body: 'You completed "Complete Your Profile". Tap Claim +1 Slot in Earn Nests!',
        targetTab: 'profile',
        targetAction: 'earn-nests',
      });
    } else if (!options?.silent) {
      setMetricToast(
        result.syncedToCloud
          ? 'Achievements saved & synced across devices'
          : 'Achievements saved · Sign in to sync across devices'
      );
      notificationService.playSentChime();
    }
  };

  const handleToggleBiometrics = () => {
    const nextVal = !biometricsEnabled;
    setBiometricsEnabled(nextVal);
    biometricsService.setEnabled(nextVal);
  };

  const handleToggleSound = () => {
    const nextVal = notificationService.toggleSound();
    setSoundEnabled(nextVal);
  };

  const handleClearCache = () => {
    try {
      localStorage.removeItem('cronium_cached_messages');
      setCacheCleared(true);
      setTimeout(() => setCacheCleared(false), 1000);
    } catch {
      // ignore
    }
  };

  const handleCopy = (text: string, label: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      data-tab-scroller="profile"
      className="flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-y-auto overflow-x-hidden"
    >
      {/* Full-Bleed Architectural Cover Banner matching reference design */}
      <div className="relative w-full h-[192px] shrink-0">
        <div
          onClick={() => setShowCoverModal(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowCoverModal(true);
            }
          }}
          title="Click to edit background image"
          aria-label="Edit profile cover background"
          className="relative w-full h-full bg-slate-900 overflow-hidden group cursor-pointer focus:outline-hidden"
        >
          <img
            src={coverUrl}
            alt="Executive Profile Background"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {/* Subtle depth gradient for button legibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/20 via-transparent to-slate-950/25 pointer-events-none" />
        </div>

        {/* Floating Top-Right Share Profile & Settings Button */}
        <div className="absolute right-4 top-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleShareProfile();
            }}
            className={`w-9 h-9 rounded-full backdrop-blur-md text-white flex items-center justify-center shadow-xs transition-all active:scale-95 cursor-pointer ${
              shareCopied
                ? 'bg-emerald-600/90 hover:bg-emerald-700/90'
                : 'bg-slate-700/65 hover:bg-slate-800/85'
            }`}
            title={shareCopied ? 'Profile link copied' : 'Share profile'}
            aria-label={shareCopied ? 'Profile link copied' : 'Share profile'}
          >
            {shareCopied ? (
              <Check className="w-[18px] h-[18px] stroke-[2.2]" />
            ) : (
              <Share2 className="w-[17px] h-[17px] stroke-[2]" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveSettingsSection(null);
              setShowSettingsMenu(true);
            }}
            className="w-9 h-9 rounded-full bg-slate-700/65 hover:bg-slate-800/85 backdrop-blur-md text-white flex items-center justify-center shadow-xs transition-all active:scale-95 cursor-pointer"
            title="Settings & Account Controls"
            aria-label="Open profile settings menu"
          >
            <MoreVertical className="w-5 h-5 stroke-[2.1]" />
          </button>
        </div>
      </div>

      {/* Overlapping Curved White Hero Surface */}
      <div className="relative z-10 -mt-5 rounded-t-[24px] bg-white dark:bg-slate-900 dark:border-b dark:border-slate-800 shrink-0">
        <div className="max-w-lg mx-auto w-full px-4 sm:px-5 pt-0 pb-2 text-left">
          <div className="pl-[3px]">
          {/* Avatar + Right Action Pills (locked to a single horizontal row on every screen width) */}
          <div className="flex items-start justify-between gap-2 min-[410px]:gap-3">
            <div className="relative -mt-[40px] min-[410px]:-mt-[46px] z-20 shrink-0">
              <button
                type="button"
                onClick={handleOpenAvatarModal}
                className="relative block w-[82px] h-[82px] min-[410px]:w-[92px] min-[410px]:h-[92px] rounded-full overflow-hidden border-[3.5px] min-[410px]:border-[4px] border-white dark:border-slate-900 shadow-md bg-slate-100 dark:bg-slate-800 cursor-pointer group focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                title="Change professional photo or add a frame"
                aria-label="Change professional photo or add a frame"
              >
                <img
                  src={avatarUrl}
                  alt={userName}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
                <AvatarFrameOverlay frameId={avatarFrame} uid="hero" />
                <span className="absolute inset-0 bg-slate-950/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white drop-shadow-xs" />
                </span>
              </button>
              <span
                className="absolute bottom-0.5 right-0.5 w-[16px] h-[16px] min-[410px]:w-[18px] min-[410px]:h-[18px] bg-[#10B981] rounded-full border-[2.5px] min-[410px]:border-[3px] border-white dark:border-slate-900 shadow-2xs pointer-events-none"
                title="Online & Verified on Cronium Mesh"
              />
            </div>

            <div className="flex items-center gap-1.5 min-[410px]:gap-2 pt-2.5 min-[410px]:pt-3 flex-nowrap justify-end shrink-0">
              <button
                type="button"
                onClick={handleOpenEditProfileSheet}
                className="px-3.5 min-[410px]:px-4 py-[7px] min-[410px]:py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-900 dark:text-white text-[13px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer active:scale-95 touch-manipulation"
              >
                <PencilLine className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 stroke-[2] shrink-0" />
                <span>Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="w-[34px] h-[34px] min-[410px]:w-9 min-[410px]:h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer active:scale-95 shrink-0 touch-manipulation"
                title="View Public QR Card"
                aria-label="View Public QR Card"
              >
                {/* Crisp QR icon matching reference design */}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="min-[410px]:w-[17px] min-[410px]:h-[17px]"
                >
                  <rect x="2.25" y="2.25" width="5.75" height="5.75" rx="1.15" stroke="currentColor" strokeWidth="1.65" />
                  <rect x="4.5" y="4.5" width="1.25" height="1.25" rx="0.35" fill="currentColor" />
                  <rect x="12" y="2.25" width="5.75" height="5.75" rx="1.15" stroke="currentColor" strokeWidth="1.65" />
                  <rect x="14.25" y="4.5" width="1.25" height="1.25" rx="0.35" fill="currentColor" />
                  <rect x="2.25" y="12" width="5.75" height="5.75" rx="1.15" stroke="currentColor" strokeWidth="1.65" />
                  <rect x="4.5" y="14.25" width="1.25" height="1.25" rx="0.35" fill="currentColor" />
                  <rect x="11.5" y="11.5" width="2" height="2" rx="0.45" fill="currentColor" />
                  <rect x="14.75" y="11.5" width="2" height="2" rx="0.45" fill="currentColor" />
                  <rect x="11.5" y="14.75" width="2" height="2" rx="0.45" fill="currentColor" />
                  <rect x="15.75" y="15.75" width="2" height="2" rx="0.45" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>

          {/* Profile Info */}
          <div className="mt-3 min-[410px]:mt-3.5">
            {/* Name, Verified Checkmark, Handle & Online Pill */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-[410px]:gap-2">
                  <h2 className="text-[19.5px] min-[410px]:text-[22.5px] font-bold text-slate-950 dark:text-white tracking-[-0.025em] leading-tight truncate">
                    {userName}
                  </h2>
                  {(() => {
                    const badge = getProfileBadgeStyle(userName, {
                      isCurrentUser: true,
                      userPlan,
                    });
                    return (
                      <VerificationBadge tier={badge.tier} size={21} title={badge.title} />
                    );
                  })()}
                </div>
                <span className="text-[13.5px] min-[410px]:text-[14px] text-slate-500 dark:text-slate-400 font-normal block mt-0.5">
                  @jennies
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-2.5 min-[410px]:px-3 py-1 rounded-full bg-[#F3F5F8] dark:bg-slate-800 text-[11.5px] min-[410px]:text-[12px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 mt-0.5 min-[410px]:mt-1">
                <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                <span>Online</span>
              </div>
            </div>

            {/* Role Title & Description */}
            <p
              className="text-[15px] font-semibold text-slate-950 dark:text-white leading-snug tracking-[-0.01em] mt-3 min-[410px]:mt-4 truncate"
              title={userTitle}
            >
              {userTitle}
            </p>
            <p className="text-[14.5px] min-[410px]:text-[15px] text-[#475569] dark:text-slate-300 leading-[1.55] tracking-[-0.005em] mt-1.5 font-normal">
              {userBio}
            </p>

            {/* Organization & Short Location Row (single row, never wraps) */}
            {userOrganization && (() => {
              const orgParts = userOrganization
                .split('•')
                .map((p) => p.trim())
                .filter(Boolean);
              const primaryOrg = orgParts[0] || userOrganization;
              const rawSecondary = orgParts.slice(1).join(' • ');
              const displayLocation =
                rawSecondary &&
                rawSecondary.includes(',') &&
                !/alum|university|stanford|institute|college/i.test(rawSecondary)
                  ? rawSecondary
                  : 'Austin, TX';
              return (
                <div className="flex items-center flex-nowrap gap-2.5 mt-3.5 text-[13.5px] text-[#475569] dark:text-slate-400 font-normal min-w-0">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Landmark className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 stroke-[1.8]" />
                    <span className="truncate">{primaryOrg}</span>
                  </span>
                  <span className="text-slate-300 dark:text-slate-700 select-none shrink-0" aria-hidden="true">
                    |
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <MapPin className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 stroke-[1.8]" />
                    <span>{displayLocation}</span>
                  </span>
                </div>
              );
            })()}
          </div>
          </div>

          {/* Monochrome 3-Column Metrics Summary Card */}
          <div className="mt-4 -mx-2 sm:-mx-3 rounded-[20px] bg-[#FAFBFD] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 py-3.5 px-1">
            <div className="grid grid-cols-3 divide-x divide-slate-200/75 dark:divide-slate-800 text-center">
              <button
                type="button"
                onClick={() => setNetworkSheetTab('communities')}
                className="group py-1 px-1 hover:bg-slate-100/70 dark:hover:bg-slate-700/40 rounded-lg active:scale-[0.98] transition-all cursor-pointer text-center"
                title={`View ${displayedCommunitiesCount} joined communities`}
              >
                <span className="block text-[18.5px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight tabular-nums">
                  {displayedCommunitiesCount}
                </span>
                <span className="block text-[13px] text-slate-500 dark:text-slate-400 font-normal mt-1">
                  Communities
                </span>
              </button>
              <button
                type="button"
                onClick={() => setNetworkSheetTab('connections')}
                className="group py-1 px-1 hover:bg-slate-100/70 dark:hover:bg-slate-700/40 rounded-lg active:scale-[0.98] transition-all cursor-pointer text-center"
                title={`View ${displayedConnectionsCount.toLocaleString()} verified connections`}
              >
                <span className="block text-[18.5px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight tabular-nums">
                  {displayedConnectionsCount.toLocaleString()}
                </span>
                <span className="block text-[13px] text-slate-500 dark:text-slate-400 font-normal mt-1">
                  Connections
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimeout(() => {
                    achievementsSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }, 50);
                }}
                className="group py-1 px-1 hover:bg-slate-100/70 dark:hover:bg-slate-700/40 rounded-lg active:scale-[0.98] transition-all cursor-pointer text-center"
                title={`Jump to ${displayedAchievementsCount} achievements below`}
              >
                <span className="block text-[18.5px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight tabular-nums">
                  {displayedAchievementsCount}
                </span>
                <span className="block text-[13px] text-slate-500 dark:text-slate-400 font-normal mt-1">
                  Achievements
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Profile Update Notification matching NotificationToast */}
          {metricToast &&
            createPortal(
              <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[115] w-full max-w-sm px-3 pointer-events-none animate-in slide-in-from-top-6 duration-300">
                <div
                  onClick={() => setMetricToast(null)}
                  className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-indigo-100 dark:border-indigo-900/40 p-3 rounded-2xl shadow-xl shadow-indigo-950/10 flex items-center gap-3 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-700 transition-all group"
                >
                  <div className="relative shrink-0">
                    <img
                      src={avatarUrl}
                      alt={userName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover object-top border border-slate-200/80 dark:border-slate-800"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
                  </div>

                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {userName}
                      </span>
                      <span className="text-[10px] text-[#334155] dark:text-slate-200 font-medium flex items-center gap-0.5 shrink-0 bg-[#EFF3F8] dark:bg-slate-800 px-2 py-0.5 rounded-full">
                        <Check className="w-2.5 h-2.5 stroke-[2.5]" /> Updated
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {metricToast}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMetricToast(null);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg shrink-0 cursor-pointer"
                    aria-label="Dismiss notification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>,
              document.body
            )}
        </div>
      </div>

      <div className="px-2 pt-2 pb-6 space-y-4 max-w-lg mx-auto w-full text-left bg-white dark:bg-slate-950">
        {/* Profile Visibility & Boost Card (Matching attached design) */}
        {(() => {
          const multiplierFactor =
            effectiveVisibilityMultiplier === '5x'
              ? 5
              : effectiveVisibilityMultiplier === '3.4x'
              ? 3.4
              : 1;
          const baseViews = visibilityRange === '30d' ? 1420 : 385;
          const displayedViews = Math.round(baseViews * multiplierFactor);
          const growthPct =
            effectiveVisibilityMultiplier === '5x'
              ? visibilityRange === '30d'
                ? '+215%'
                : '+96%'
              : effectiveVisibilityMultiplier === '3.4x'
              ? visibilityRange === '30d'
                ? '+128%'
                : '+64%'
              : visibilityRange === '30d'
              ? '+42%'
              : '+18%';
          const peerViewerCount =
            effectiveVisibilityMultiplier === '5x'
              ? 76
              : effectiveVisibilityMultiplier === '3.4x'
              ? 48
              : 14;
          const tierLabel =
            effectiveVisibilityMultiplier === '5x'
              ? 'Spotlight 5x'
              : effectiveVisibilityMultiplier === '3.4x'
              ? 'Pro Boost 3.4x'
              : 'Standard 1x';
          const sparklinePoints =
            effectiveVisibilityMultiplier === '5x'
              ? visibilityRange === '30d'
                ? [
                    { x: 6, y: 44 },
                    { x: 30, y: 34 },
                    { x: 54, y: 24 },
                    { x: 78, y: 15 },
                    { x: 102, y: 9 },
                    { x: 126, y: 4 },
                  ]
                : [
                    { x: 6, y: 42 },
                    { x: 30, y: 35 },
                    { x: 54, y: 26 },
                    { x: 78, y: 18 },
                    { x: 102, y: 11 },
                    { x: 126, y: 6 },
                  ]
              : effectiveVisibilityMultiplier === '3.4x'
              ? visibilityRange === '30d'
                ? [
                    { x: 6, y: 43 },
                    { x: 30, y: 35 },
                    { x: 54, y: 28 },
                    { x: 78, y: 19 },
                    { x: 102, y: 12 },
                    { x: 126, y: 6 },
                  ]
                : [
                    { x: 6, y: 41 },
                    { x: 30, y: 36 },
                    { x: 54, y: 28 },
                    { x: 78, y: 22 },
                    { x: 102, y: 14 },
                    { x: 126, y: 8 },
                  ]
              : visibilityRange === '30d'
              ? [
                  { x: 6, y: 42 },
                  { x: 30, y: 36 },
                  { x: 54, y: 31 },
                  { x: 78, y: 23 },
                  { x: 102, y: 16 },
                  { x: 126, y: 8 },
                ]
              : [
                  { x: 6, y: 40 },
                  { x: 30, y: 38 },
                  { x: 54, y: 30 },
                  { x: 78, y: 26 },
                  { x: 102, y: 18 },
                  { x: 126, y: 11 },
                ];
          const polylinePath = sparklinePoints.map((p) => `${p.x},${p.y}`).join(' ');
          const areaPath = `M ${sparklinePoints[0].x},${sparklinePoints[0].y} ${sparklinePoints
            .slice(1)
            .map((p) => `L ${p.x},${p.y}`)
            .join(' ')} L ${sparklinePoints[sparklinePoints.length - 1].x},52 L ${
            sparklinePoints[0].x
          },52 Z`;

          return (
            <div
              role="button"
              tabIndex={0}
              onClick={() => setShowImpressionsModal(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setShowImpressionsModal(true);
                }
              }}
              className="w-full px-4 py-4 rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-none hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer text-left"
              title="Open Profile Insights"
            >
              {/* Top Row: Icon + Title + 7d/30d Toggle */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Eye className="w-5 h-5 text-[#5A6577] dark:text-slate-400 stroke-[1.85] shrink-0" />
                  <span className="text-[16.5px] font-bold text-slate-950 dark:text-white tracking-[-0.015em] truncate">
                    Profile Insights
                  </span>
                </div>

                <div
                  className="inline-flex items-center p-0.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setVisibilityRange('7d')}
                    className={`px-3 py-1 rounded-full text-[13px] transition-all cursor-pointer ${
                      visibilityRange === '7d'
                        ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-semibold shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 font-normal hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    7d
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibilityRange('30d')}
                    className={`px-3 py-1 rounded-full text-[13px] transition-all cursor-pointer ${
                      visibilityRange === '30d'
                        ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white font-semibold shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 font-normal hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    30d
                  </button>
                </div>
              </div>

              {/* Middle Row: Big Count + Growth + Multiplier Pill & Violet Area Sparkline */}
              <div className="mt-3.5 flex items-end justify-between gap-3">
                <div className="space-y-2.5 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-[23px] font-bold text-slate-950 dark:text-white tracking-[-0.025em] leading-none tabular-nums">
                      {displayedViews.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBFBF3] dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400 text-[13px] font-medium">
                      <TrendingUp className="w-3.5 h-3.5 stroke-[2]" />
                      <span>{growthPct}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 text-[13.5px] font-medium whitespace-nowrap">
                      <Zap className="w-3.5 h-3.5 text-[#633BF5] dark:text-violet-400 fill-[#633BF5] dark:fill-violet-400 shrink-0" />
                      <span>{tierLabel}</span>
                    </span>
                    <span className="text-[13.5px] text-slate-500 dark:text-slate-400 font-normal">
                      profile views
                    </span>
                  </div>
                </div>

                {/* Area Sparkline Chart matching Explore Servers / Go to Prompts #5B35F8 */}
                <div className="w-[132px] h-[56px] shrink-0">
                  <svg
                    viewBox="0 0 134 56"
                    className="w-full h-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="profileVisSparkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5B35F8" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#5B35F8" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <line
                      x1="4"
                      y1="52"
                      x2="130"
                      y2="52"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                    />
                    <path d={areaPath} fill="url(#profileVisSparkGrad)" />
                    <polyline
                      points={polylinePath}
                      fill="none"
                      stroke="#5B35F8"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {sparklinePoints.map((pt, idx) => {
                      const isLast = idx === sparklinePoints.length - 1;
                      return (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r={isLast ? 4.2 : 2.7}
                          fill={isLast ? '#5B35F8' : '#FFFFFF'}
                          stroke="#5B35F8"
                          strokeWidth={isLast ? 1.5 : 2}
                        />
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Bottom Divider + Viewers Row */}
              <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center -space-x-2 shrink-0">
                    {[portraitMarcusVance, portraitAnnaSan, portraitAlexanderPatrick].map(
                      (avatarSrc, idx) => (
                        <img
                          key={idx}
                          src={avatarSrc}
                          alt="Profile viewer"
                          className="w-6.5 h-6.5 rounded-full object-cover border-2 border-white dark:border-slate-900 shadow-2xs"
                        />
                      )
                    )}
                  </div>
                  <span className="text-[13.5px] font-normal text-slate-800 dark:text-slate-200 truncate">
                    +{peerViewerCount} peers viewed
                  </span>
                </div>

                <span className="text-[14px] font-medium text-[#5B35F8] dark:text-[#9D78FF] shrink-0 whitespace-nowrap">
                  Insights &amp; Boost →
                </span>
              </div>
            </div>
          );
        })()}

        {/* Section 1: Verified Links */}
        <div className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-4 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Building2 className="w-5 h-5 text-[#5A6577] dark:text-slate-400 stroke-[1.85] shrink-0" />
              <h3 className="text-[16.5px] font-bold tracking-[-0.015em] text-slate-950 dark:text-white truncate leading-tight">
                Verified Links
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowEditIdentityModal(true)}
              className="px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[13px] font-medium flex items-center gap-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors cursor-pointer active:scale-95 shrink-0"
              title="Edit Verified Links"
              aria-label="Edit Verified Links"
            >
              <PencilLine className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 stroke-[1.9]" />
              <span>Edit</span>
            </button>
          </div>

          <div className="divide-y divide-slate-200/75 dark:divide-slate-800">
            {/* Work Email */}
            <div className="flex items-center justify-between gap-3 px-4 py-4.5">
              <div className="flex items-center gap-3.5 min-w-0">
                <RealisticBrandIcon kind="email" size="md" />
                <div className="min-w-0">
                  <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 leading-snug block">
                    Work Email
                  </span>
                  <span className="text-[14px] font-semibold text-slate-950 dark:text-white leading-snug tracking-[-0.01em] mt-0.5 truncate block">
                    {workEmail}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(workEmail, 'email')}
                  className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  title="Copy Work Email"
                >
                  {copiedField === 'email' ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4 stroke-[1.8]" />
                  )}
                </button>
                <a
                  href={`mailto:${workEmail}`}
                  className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0"
                  title="Send email"
                >
                  <ExternalLink className="w-4 h-4 stroke-[1.8]" />
                </a>
              </div>
            </div>

            {/* LinkedIn Profile */}
            {linkedinUrl && (
              <div className="flex items-center justify-between gap-3 px-4 py-4.5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <RealisticBrandIcon kind="linkedin" size="md" />
                  <div className="min-w-0">
                    <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 leading-snug block">
                      LinkedIn Profile
                    </span>
                    <a
                      href={normalizeExternalHref(linkedinUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[14px] font-semibold text-slate-950 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 leading-snug tracking-[-0.01em] mt-0.5 truncate block transition-colors"
                    >
                      {formatDisplayUrl(linkedinUrl)}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(normalizeExternalHref(linkedinUrl), 'linkedin')}
                    className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    title="Copy LinkedIn URL"
                  >
                    {copiedField === 'linkedin' ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4 stroke-[1.8]" />
                    )}
                  </button>
                  <a
                    href={normalizeExternalHref(linkedinUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0"
                    title="Open LinkedIn in new tab"
                  >
                    <ExternalLink className="w-4 h-4 stroke-[1.8]" />
                  </a>
                </div>
              </div>
            )}

            {/* GitHub Profile */}
            {githubUrl && (
              <div className="flex items-center justify-between gap-3 px-4 py-4.5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <RealisticBrandIcon kind="github" size="md" />
                  <div className="min-w-0">
                    <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 leading-snug block">
                      GitHub Profile
                    </span>
                    <a
                      href={normalizeExternalHref(githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[14px] font-semibold text-slate-950 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 leading-snug tracking-[-0.01em] mt-0.5 truncate block transition-colors"
                    >
                      {formatDisplayUrl(githubUrl)}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(normalizeExternalHref(githubUrl), 'github')}
                    className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    title="Copy GitHub URL"
                  >
                    {copiedField === 'github' ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4 stroke-[1.8]" />
                    )}
                  </button>
                  <a
                    href={normalizeExternalHref(githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0"
                    title="Open GitHub in new tab"
                  >
                    <ExternalLink className="w-4 h-4 stroke-[1.8]" />
                  </a>
                </div>
              </div>
            )}

            {/* User-Added Social Media & Other Links */}
            {socialLinks.map((link) => {
              const href = normalizeExternalHref(link.url);
              return (
                <div
                  key={link.id}
                  className="flex items-center justify-between gap-3 px-4 py-4.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <RealisticBrandIcon kind={link.platform} size="md" />
                    <div className="min-w-0">
                      <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 leading-snug block truncate">
                        {link.label}
                      </span>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[14px] font-semibold text-slate-950 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 leading-snug tracking-[-0.01em] mt-0.5 truncate block transition-colors"
                      >
                        {formatDisplayUrl(link.url)}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(href, link.id)}
                      className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      title={`Copy ${link.label} URL`}
                    >
                      {copiedField === link.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4 stroke-[1.8]" />
                      )}
                    </button>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0"
                      title={`Open ${link.label} in new tab`}
                    >
                      <ExternalLink className="w-4 h-4 stroke-[1.8]" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gamification Dashboard (Located below Identity & Credentials to complete tasks and earn server slots) */}
        <div ref={gamificationSectionRef} id="earn-nests-section" className="scroll-mt-4">
          <GamificationDashboard
            userPlan={userPlan}
            onOpenSubscription={() => {
              setPlanModalExpandAddons(false);
              setPlanModalTargetTab('plus');
              setShowPlanModal(true);
            }}
            onNavigateToProfile={() => {}}
            onNavigateToFeed={onNavigateToFeed}
            onNavigateToServers={onNavigateToServers}
          />
        </div>


        {/* Section: Highlights */}
        <div
          ref={achievementsSectionRef}
          id="achievements-section"
          className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden scroll-mt-4"
        >
          {/* Card Header */}
          <div className="px-4 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Trophy className="w-5 h-5 text-[#5A6577] dark:text-slate-400 stroke-[1.85] shrink-0" />
              <h3 className="text-[16.5px] font-bold tracking-[-0.015em] text-slate-950 dark:text-white truncate leading-tight">
                Highlights
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingAchievementId(null);
                setShowEditAchievementsModal(true);
              }}
              className="px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[13px] font-medium flex items-center gap-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors cursor-pointer active:scale-95 shrink-0"
              title="Edit Highlights"
              aria-label="Edit Highlights"
            >
              <PencilLine className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 stroke-[1.9]" />
              <span>Edit</span>
            </button>
          </div>

          {/* Inline 3-Column Metrics Strip */}
          <div className="grid grid-cols-[1fr_1.28fr_1fr] divide-x divide-slate-200/75 dark:divide-slate-800 border-b border-slate-200/80 dark:border-slate-800 py-4 px-0 text-center bg-white dark:bg-slate-900">
            <div className="px-2">
              <span className="block text-[17px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight whitespace-nowrap">
                {achievementMetrics.honors}
              </span>
              <span className="block text-[12.5px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                Honor
              </span>
            </div>
            <div className="px-2">
              <span className="block text-[17px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight tabular-nums whitespace-nowrap">
                {achievementMetrics.patents}
              </span>
              <span className="block text-[12.5px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                Projects &amp; Works
              </span>
            </div>
            <div className="px-2">
              <span className="block text-[17px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight whitespace-nowrap">
                {achievementMetrics.contributor}
              </span>
              <span className="block text-[12.5px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                Contributor
              </span>
            </div>
          </div>

          {/* Vertically Aligned Hairline-Divided Showcase List */}
          <div className="divide-y divide-slate-200/75 dark:divide-slate-800">
            {(showAllAchievements ? achievements : achievements.slice(0, 2)).map((item, index) => (
              <button
                key={item.id || index}
                type="button"
                onClick={() => setSelectedAchievement(item)}
                className="w-full py-5 px-4 bg-white dark:bg-slate-900 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer group"
              >
                <div className="flex items-start gap-3">
                  <TalentShowcaseIcon icon={item.icon} size="sm" className="mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-[14.5px] font-semibold text-slate-950 dark:text-white leading-snug tracking-[-0.01em] truncate">
                        {item.title}
                      </h4>
                      <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 shrink-0 tabular-nums leading-snug">
                        {item.year.replace(/\s*–\s*/g, '–')}
                      </span>
                    </div>
                    <p className="text-[12.5px] font-medium text-[#5B4CE6] dark:text-[#9D78FF] leading-snug mt-0.5 truncate">
                      {item.organization}
                    </p>
                  </div>
                </div>
                <p className="text-[13.5px] font-normal text-slate-600 dark:text-slate-400 leading-[1.55] mt-2.5">
                  {item.description.length > 96 && CONCISE_LEGACY_ACHIEVEMENT_DESCRIPTIONS[item.title]
                    ? CONCISE_LEGACY_ACHIEVEMENT_DESCRIPTIONS[item.title]
                    : item.description}
                </p>
              </button>
            ))}
          </div>

          {/* Full-Width Expand / Collapse Footer */}
          {achievements.length > 2 && (
            <button
              type="button"
              onClick={() => setShowAllAchievements((prev) => !prev)}
              className="w-full py-4 px-4 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[13.5px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {showAllAchievements ? (
                <>
                  <span>See less</span>
                  <ChevronUp className="w-4 h-4 stroke-[2]" />
                </>
              ) : (
                <>
                  <span>See more</span>
                  <ChevronDown className="w-4 h-4 stroke-[2]" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Section: Posts by User below Key Achievements */}
        <UserPostsSection
          authorName={CURRENT_USER.name}
          posts={jenniesPosts}
          onOpenAllPosts={(postId) => {
            setTargetPostId(postId || null);
            setShowAllPostsScreen(true);
          }}
          onStartDirectMessage={
            onStartDirectChatWithUser
              ? (member) => {
                  onStartDirectChatWithUser({
                    id: member.id,
                    name: member.name,
                    avatar: member.avatar,
                    status: 'online',
                    customStatus: member.role || 'Community Member',
                  });
                }
              : undefined
          }
          onDeletePost={handleDeleteJenniesPost}
          onRepostPost={handleRepostJenniesPost}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
        />
      </div>

      {/* Profile Settings Menu & Section Detail Modal */}
      {showSettingsMenu && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-3 animate-in fade-in duration-150"
          onClick={() => {
            setShowSettingsMenu(false);
            setActiveSettingsSection(null);
          }}
        >
          <div
            className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl border border-slate-200/80 dark:border-slate-800 max-h-[88dvh] flex flex-col overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Grab Handle */}
            <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mt-2.5 shrink-0" />

            {/* Modal Header */}
            <div
              className={`px-5 flex items-center gap-2.5 shrink-0 ${
                activeSettingsSection === null
                  ? 'pt-3 pb-2.5'
                  : 'py-3.5 border-b border-slate-200/80 dark:border-slate-800'
              }`}
            >
              {activeSettingsSection === null ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSettingsMenu(false);
                      setActiveSettingsSection(null);
                    }}
                    className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
                    title="Back to profile"
                    aria-label="Back to profile"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h3 className="text-[19px] font-bold text-slate-900 dark:text-white font-display tracking-tight leading-tight">
                    Settings
                  </h3>
                </>
              ) : (
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveSettingsSection(null)}
                    className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
                    title="Back to settings"
                    aria-label="Back to settings"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <h3 className="text-[19px] font-bold text-slate-900 dark:text-white font-display tracking-tight leading-tight truncate">
                      {activeSettingsSection === 'account'
                        ? userName
                        : activeSettingsSection === 'security'
                        ? 'Security & Authentication'
                        : activeSettingsSection === 'devices'
                        ? 'Connected Devices'
                        : activeSettingsSection === 'blocked'
                        ? 'Blocked & Muted Users'
                        : activeSettingsSection === 'vault'
                        ? 'Offline Storage'
                        : activeSettingsSection === 'export'
                        ? 'Export My Data & Archive'
                        : activeSettingsSection === 'notifications'
                        ? 'Notifications'
                        : activeSettingsSection === 'language'
                        ? 'Language & Region'
                        : activeSettingsSection === 'help'
                        ? 'Help Center & Support'
                        : 'Interface Appearance'}
                    </h3>
                    <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-snug">
                      {activeSettingsSection === 'account'
                        ? 'Account details & workspace reset'
                        : activeSettingsSection === 'security'
                        ? 'Face ID, Touch ID & screen lock'
                        : activeSettingsSection === 'devices'
                        ? 'Your signed-in devices & sync'
                        : activeSettingsSection === 'blocked'
                        ? 'Manage accounts hidden from your feed and DMs'
                        : activeSettingsSection === 'vault'
                        ? 'Offline access & saved data'
                        : activeSettingsSection === 'export'
                        ? 'Download a portable JSON copy of your data'
                        : activeSettingsSection === 'notifications'
                        ? 'Push alerts, channels & audio preferences'
                        : activeSettingsSection === 'language'
                        ? 'Display language, region & clock format'
                        : activeSettingsSection === 'help'
                        ? 'Quick answers & support'
                        : 'Theme, text size, contrast & motion'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Content */}
            <div className="px-4 pt-1.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] overflow-y-auto no-scrollbar space-y-4">
              {activeSettingsSection === null ? (
                <>
                  {/* User Profile Summary Card (Tappable) */}
                  <button
                    type="button"
                    onClick={() => setActiveSettingsSection('account')}
                    className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <div className="relative w-11 h-11 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800">
                          <img
                            src={avatarUrl}
                            alt={userName}
                            className="w-full h-full object-cover object-top"
                          />
                          <AvatarFrameOverlay frameId={avatarFrame} uid="settings" />
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white truncate leading-snug">
                            {userName}
                          </span>
                          {(() => {
                            const badge = getProfileBadgeStyle(userName, {
                              isCurrentUser: true,
                              userPlan,
                            });
                            return (
                              <VerificationBadge tier={badge.tier} size={18} title={badge.title} />
                            );
                          })()}
                        </div>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 block truncate mt-0.5 leading-snug">
                          @jennies ·{' '}
                          {userPlan === 'pro'
                            ? 'Ultra Executive Plan'
                            : userPlan === 'plus'
                            ? 'Pro Executive Plan'
                            : 'Executive Plan'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-[12.5px] font-semibold">
                        Verified
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>

                  {/* Section 1: Account & Privacy */}
                  <div>
                    <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 px-1 mb-2">
                      Account &amp; Privacy
                    </p>
                    <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
                      {/* 1. Security & Authentication */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('security')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Security &amp; Authentication
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              {biometricsEnabled
                                ? 'Face ID & Touch ID active'
                                : 'Screen lock off · PIN ready'}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>

                      {/* 2. Connected Devices */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('devices')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <Laptop className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Connected Devices
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              {authUser
                                ? `${syncedDevices.length || 1} synced · ${authUser.email || 'Cloud Sync active'}`
                                : 'Sign in with Google to sync across devices'}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>

                      {/* 3. Blocked & Muted Users */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('blocked')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <Ban className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Blocked &amp; Muted Users
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              {blockedCount > 0
                                ? `${blockedCount} ${blockedCount === 1 ? 'account' : 'accounts'} restricted`
                                : 'No blocked or muted accounts'}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>

                      {/* 4. Offline Storage */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('vault')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <Database className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Offline Storage
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              {isOfflineMode ? 'Offline' : 'Online'} · {cacheCleared ? '0.0 MB' : '32.4 MB'} saved
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>

                      {/* 5. Export My Data & Archive */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('export')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <Download className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Export My Data &amp; Archive
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              Download JSON copy of profile &amp; nests
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    </div>
                  </div>

                  {/* Section 2: Preferences */}
                  <div>
                    <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 px-1 mb-2">
                      Preferences
                    </p>
                    <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
                      {/* 6. Notifications */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('notifications')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <Bell className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Notifications
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              {soundEnabled
                                ? 'Push alerts & audio active'
                                : 'Push alerts active · Audio muted'}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>

                      {/* 7. Interface Appearance & Display */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('appearance')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            {darkMode ? (
                              <Moon className="w-[18px] h-[18px] stroke-[2]" />
                            ) : (
                              <Sun className="w-[18px] h-[18px] stroke-[2]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Interface Appearance
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              {darkMode ? 'Dark Obsidian Theme' : 'Light Executive Theme'}
                              {a11ySummary ? ` · ${a11ySummary}` : ''}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>

                      {/* 8. Language & Region */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('language')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <Globe className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Language &amp; Region
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              {languageSummary}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    </div>
                  </div>

                  {/* Section 3: Support */}
                  <div>
                    <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 px-1 mb-2">
                      Support
                    </p>
                    <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
                      {/* 9. Help Center & Support */}
                      <button
                        type="button"
                        onClick={() => setActiveSettingsSection('help')}
                        className="w-full px-3.5 py-3 hover:bg-slate-100/70 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <HelpCircle className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                              Help Center &amp; Support
                            </span>
                            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                              FAQs, contact support &amp; workspace reset
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    </div>
                  </div>

                  {/* Sign Out Footer */}
                  <div className="pt-2 pb-1 flex flex-col items-center justify-center text-center space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setActiveSettingsSection(null);
                        if (onSignOut) {
                          onSignOut();
                        } else {
                          window.location.reload();
                        }
                      }}
                      className="px-4 py-1.5 rounded-xl text-[14px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                    <p className="text-[12.5px] text-slate-400 dark:text-slate-500">
                      Cronium v2.4 · Private &amp; Protected
                    </p>
                  </div>
                </>
              ) : activeSettingsSection === 'account' ? (
                <div className="space-y-3">
                  {/* Profile Identity Card */}
                  <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800">
                          <img
                            src={avatarUrl}
                            alt={userName}
                            className="w-full h-full object-cover object-top"
                          />
                          <AvatarFrameOverlay frameId={avatarFrame} uid="settings-account" />
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white truncate leading-snug">
                            {userName}
                          </span>
                          {(() => {
                            const badge = getProfileBadgeStyle(userName, {
                              isCurrentUser: true,
                              userPlan,
                            });
                            return (
                              <VerificationBadge tier={badge.tier} size={18} title={badge.title} />
                            );
                          })()}
                        </div>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 block truncate mt-0.5 leading-snug">
                          @jennies ·{' '}
                          {userPlan === 'pro'
                            ? 'Ultra Executive Plan'
                            : userPlan === 'plus'
                            ? 'Pro Executive Plan'
                            : 'Executive Plan'}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-[12.5px] font-semibold shrink-0">
                      Verified
                    </span>
                  </div>

                  {/* Reset to Default Card */}
                  {onResetToDefaults && (
                    <div className="p-4.5 rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4">
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                          <RotateCcw className="w-[18px] h-[18px] stroke-[2]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                            Reset to Default
                          </span>
                          <span className="text-[13px] text-slate-500 dark:text-slate-400 block mt-0.5 leading-snug">
                            Restore workspace, communities, and preferences.
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettingsMenu(false);
                          setActiveSettingsSection(null);
                          onResetToDefaults();
                        }}
                        className="w-full py-3 px-4 rounded-2xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[14px] font-semibold transition-all cursor-pointer active:scale-[0.99] flex items-center justify-center gap-2 shadow-xs"
                      >
                        <RotateCcw className="w-4 h-4 stroke-[2]" />
                        <span>Reset to Default</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : activeSettingsSection === 'security' ? (
                <div className="space-y-3">
                  {/* Biometric Login */}
                  <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Fingerprint className="w-5 h-5 text-[#5A6577] dark:text-slate-400 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                            Face ID &amp; Touch ID Sign-In
                          </span>
                          <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                            Quick, secure sign-in with Touch ID or Face ID
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleToggleBiometrics}
                        className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
                          biometricsEnabled ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        aria-label="Toggle Biometric Passkey Auth"
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                            biometricsEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800 pt-3">
                      <div className="min-w-0">
                        <span className="text-[14.5px] font-semibold block text-slate-900 dark:text-white leading-snug">
                          Lock Session Immediately
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          Requires Face ID or PIN to unlock
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettingsMenu(false);
                          setActiveSettingsSection(null);
                          onLockApp();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 text-[13.5px] font-semibold whitespace-nowrap transition-all active:scale-95 cursor-pointer shrink-0"
                      >
                        <Lock className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400 stroke-[1.9]" />
                        <span>Lock Now</span>
                      </button>
                    </div>
                  </div>

                  {/* Account Protection Details */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5 text-[13px]">
                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-[14.5px]">
                      <ShieldCheck className="w-4 h-4 text-[#5A6577] dark:text-slate-400" />
                      <span>Account Protection</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Sign-in Protection</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {biometricsEnabled ? 'Active & Ready' : 'Not Enabled'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Message Privacy</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Private &amp; Encrypted
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Privacy Mode</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Private · No activity logs
                      </span>
                    </div>
                  </div>
                </div>
              ) : activeSettingsSection === 'devices' ? (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {authUser ? authUser.email || 'Cloud Sync Active' : 'Cross-Device Cloud Sync'}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 text-[12.5px] font-semibold whitespace-nowrap shrink-0">
                        {authUser ? `${syncedDevices.length} Synced` : 'Local Only'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {syncedDevices.map((device) => (
                        <div
                          key={device.id}
                          className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {device.type === 'desktop' ? (
                              <Laptop className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                            ) : device.type === 'tablet' ? (
                              <Tablet className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                            ) : (
                              <Smartphone className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <span className="text-[14px] font-semibold text-slate-800 dark:text-slate-200 leading-snug block truncate">
                                {device.name}
                              </span>
                              <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                                {device.os}
                              </span>
                            </div>
                          </div>
                          <span className={`text-[13px] font-normal shrink-0 ${device.isCurrent ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400'}`}>
                            {device.isCurrent ? 'This Device' : device.lastSync}
                          </span>
                        </div>
                      ))}
                    </div>

                    {!authUser ? (
                      <button
                        type="button"
                        onClick={() => void signInWithGoogle()}
                        disabled={isSigningIn}
                        className="w-full py-2.5 px-3 rounded-xl bg-[#633BF5] hover:bg-[#522CD6] disabled:opacity-60 text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs touch-manipulation"
                      >
                        {isSigningIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cloud className="w-4 h-4" />}
                        <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google to Sync Devices'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettingsMenu(false);
                          setActiveSettingsSection(null);
                          onOpenDeviceSync();
                        }}
                        className="w-full py-2.5 px-3 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs touch-manipulation"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Manage Cross-Device Sync</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : activeSettingsSection === 'blocked' ? (
                <BlockedMutedSettingsPanel onCountChange={setBlockedCount} />
              ) : activeSettingsSection === 'vault' ? (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Connection Status
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          {isOfflineMode
                            ? 'Working offline — updates will sync once reconnected'
                            : 'Connected and syncing live'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onToggleOfflineMode}
                        className={`px-3 py-1.5 text-[13px] font-semibold rounded-full flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                          isOfflineMode
                            ? 'bg-[#633BF5] text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                        }`}
                      >
                        {isOfflineMode ? (
                          <WifiOff className="w-3.5 h-3.5" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                        )}
                        <span>{isOfflineMode ? 'Offline' : 'Online'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800 pt-3">
                      <div className="min-w-0">
                        <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Saved Offline Data
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          {cacheCleared
                            ? '0.0 MB saved · Storage cleared'
                            : '32.4 MB of messages saved for offline viewing'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearCache}
                        className="px-3 py-1.5 text-[13px] bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200/80 dark:border-slate-700 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400 stroke-[1.85] shrink-0" />
                        <span>{cacheCleared ? 'Cleared!' : 'Clear Storage'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Storage Breakdown */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5 text-[13px]">
                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-[14.5px]">
                      <Database className="w-4 h-4 text-[#5A6577] dark:text-slate-400" />
                      <span>Storage Breakdown</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Saved Messages</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {cacheCleared ? '0.0 MB' : '18.6 MB'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Saved Photos &amp; Previews</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {cacheCleared ? '0.0 MB' : '11.2 MB'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Sync Data</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {cacheCleared ? '0.0 MB' : '2.6 MB'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : activeSettingsSection === 'export' ? (
                <DataExportSettingsPanel
                  userName={userName}
                  userEmail={workEmail}
                  exportPayload={{
                    userName,
                    userTitle,
                    userBio,
                    userOrganization,
                    workEmail,
                    linkedinUrl,
                    githubUrl,
                    socialLinks,
                    achievements,
                    communitiesCount: displayedCommunitiesCount,
                    connectionsCount: displayedConnectionsCount,
                  }}
                />
              ) : activeSettingsSection === 'notifications' ? (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {soundEnabled ? (
                          <Volume2 className="w-5 h-5 text-[#5A6577] dark:text-slate-400 shrink-0" />
                        ) : (
                          <VolumeX className="w-5 h-5 text-[#5A6577] dark:text-slate-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                            Notification Audio
                          </span>
                          <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                            {soundEnabled
                              ? 'Play audio tone on incoming alerts'
                              : 'Audio alerts currently muted'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleToggleSound}
                        className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
                          soundEnabled ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        aria-label="Toggle notification audio"
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                            soundEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onTriggerTestPush}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Bell className="w-4 h-4" />
                      <span>Simulate Incoming Push Notification</span>
                    </button>
                  </div>

                  {/* Notification Channels */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                    <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 block">
                      Alert Categories
                    </span>

                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="min-w-0 pr-2">
                        <span className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Direct Messages
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          Encrypted 1-on-1 message alerts
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDmAlertsEnabled((v) => !v)}
                        className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
                          dmAlertsEnabled ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        aria-label="Toggle Direct Messages notifications"
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                            dmAlertsEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="min-w-0 pr-2">
                        <span className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Community Mentions
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          Replies &amp; highlights in joined nests
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCommunityAlertsEnabled((v) => !v)}
                        className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
                          communityAlertsEnabled ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        aria-label="Toggle Community Mentions notifications"
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                            communityAlertsEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="min-w-0 pr-2">
                        <span className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Network Connections
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          New verified connection requests
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setConnectionAlertsEnabled((v) => !v)}
                        className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
                          connectionAlertsEnabled ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        aria-label="Toggle Network Connections notifications"
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                            connectionAlertsEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              ) : activeSettingsSection === 'language' ? (
                <LanguageRegionSettingsPanel onSummaryChange={setLanguageSummary} />
              ) : activeSettingsSection === 'help' ? (
                <HelpSupportSettingsPanel
                  userEmail={workEmail}
                  onResetToDefaults={
                    onResetToDefaults
                      ? () => {
                          setShowSettingsMenu(false);
                          setActiveSettingsSection(null);
                          onResetToDefaults();
                        }
                      : undefined
                  }
                />
              ) : (
                <div className="space-y-3">
                  {/* Visual Theme Picker */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (darkMode) onToggleDarkMode();
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer space-y-2 ${
                        !darkMode
                          ? 'bg-[#F5F2FF]/80 dark:bg-violet-950/50 border-[#633BF5] ring-2 ring-[#633BF5]/20'
                          : 'bg-[#F8FAFC] dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center">
                          <Sun className="w-4 h-4" />
                        </div>
                        {!darkMode && <CheckCircle2 className="w-4 h-4 text-[#633BF5]" />}
                      </div>
                      <div>
                        <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Light Executive
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          Crisp high-contrast default
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!darkMode) onToggleDarkMode();
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer space-y-2 ${
                        darkMode
                          ? 'bg-violet-950/60 border-[#633BF5] ring-2 ring-[#633BF5]/20'
                          : 'bg-[#F8FAFC] dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center">
                          <Moon className="w-4 h-4" />
                        </div>
                        {darkMode && <CheckCircle2 className="w-4 h-4 text-[#9D78FF]" />}
                      </div>
                      <div>
                        <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Dark Obsidian
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                          Low-glare night mode
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Display & Accessibility Controls */}
                  <AccessibilitySettingsCard onSummaryChange={setA11ySummary} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Public Mesh QR Pass Modal */}
      <ProfileQrModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        name={userName}
        username="@jennies"
        avatar={avatarUrl}
        title={userTitle}
        status="online"
        meshKey="0x7F9B · 48C2 · E390 · 812F"
        isCurrentUser={true}
        userPlan={userPlan}
      />

      {/* Premium & Quota Tier Modal */}
      <PremiumUnlockModal
        isOpen={showPlanModal}
        onClose={() => {
          setShowPlanModal(false);
          setPlanModalExpandAddons(false);
          setPlanModalFocusAddon(null);
        }}
        onUnlock={(plan) => {
          onUnlockPlan?.(plan || 'pro');
          setShowPlanModal(false);
          setPlanModalExpandAddons(false);
          setPlanModalFocusAddon(null);
        }}
        currentPlan={userPlan}
        initialPlanTab={planModalTargetTab}
        initialExpandAddons={planModalExpandAddons}
        initialFocusAddon={planModalFocusAddon}
        zIndexClassName="z-[70]"
      />

      {/* Professional Cover Background Selector Modal (Portaled for Smartphone Reliability) */}
      {showCoverModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowCoverModal(false);
            }}
          >
            <div
              className="w-full max-w-[436px] max-h-[min(90dvh,736px)] bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl border border-slate-200/80 dark:border-slate-800 text-left relative overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                ref={coverFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadCoverFile}
                className="hidden"
              />

              {/* Drag Handle */}
              <div className="flex justify-center pt-2.5 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>

              <div className="px-5 pt-1.5 pb-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
                <TapButton
                  onAction={() => setShowCoverModal(false)}
                  className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Back from Profile Cover Background"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                </TapButton>
                <div className="w-10 h-10 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold text-slate-900 dark:text-white font-display leading-tight">
                    Profile Cover Background
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Upload your own image or pick a verified backdrop
                  </p>
                </div>
              </div>

              <div className="px-5 py-4 space-y-3 flex-1 min-h-0 overflow-y-auto overscroll-contain">
              {/* Current Cover Live Preview (Tap to zoom) */}
              <div
                role="button"
                tabIndex={0}
                onClick={() =>
                  setZoomedProfileMedia({
                    src: coverUrl,
                    alt: 'Current Profile Cover Background',
                    label: 'Profile Background',
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setZoomedProfileMedia({
                      src: coverUrl,
                      alt: 'Current Profile Cover Background',
                      label: 'Profile Background',
                    });
                  }
                }}
                className="relative w-full h-38 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-900 shadow-xs cursor-zoom-in group"
                title="Tap to zoom background"
              >
                <img
                  src={coverUrl}
                  alt="Current Profile Cover Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent pointer-events-none" />
                <span className="absolute left-3.5 bottom-3 text-[11px] font-bold uppercase tracking-wider text-white/95 bg-slate-950/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15">
                  Current Background
                </span>
                <span className="absolute right-3 bottom-3 text-[11px] font-semibold text-white/95 bg-slate-950/55 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15">
                  Tap to Zoom
                </span>
              </div>

              {/* Upload Custom Background Image */}
              <button
                type="button"
                onClick={() => coverFileInputRef.current?.click()}
                className="w-full p-3.5 rounded-2xl border border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/30 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-all cursor-pointer flex items-center gap-3.5 text-left group active:scale-[0.99]"
              >
                <div className="w-20 h-14 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-800/80 text-[#334155] dark:text-slate-200 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300 block truncate">
                    Upload Background Image
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5 truncate">
                    Choose a JPG, PNG, or WebP from your device
                  </span>
                </div>
              </button>

              {/* Previously Uploaded Custom Background */}
              {customUploadedCoverUrl && (
                <div
                  onClick={() => handleSelectCover(customUploadedCoverUrl)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                    coverUrl === customUploadedCoverUrl
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 shadow-xs'
                      : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <img
                    src={customUploadedCoverUrl}
                    alt="Uploaded Background"
                    className="w-20 h-14 rounded-xl object-cover shrink-0 shadow-2xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        Your Uploaded Background
                      </span>
                      {coverUrl === customUploadedCoverUrl && (
                        <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold block mt-0.5">
                      Custom Upload
                    </span>
                  </div>
                </div>
              )}

              {CURATED_COVER_BACKGROUNDS.map((bg) => {
                const isSelected = coverUrl === bg.url;
                return (
                  <div
                    key={bg.id}
                    onClick={() => handleSelectCover(bg.url)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 shadow-xs'
                        : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <img
                      src={bg.url}
                      alt={bg.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-14 rounded-xl object-cover shrink-0 shadow-2xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {bg.name}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        )}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                        {bg.tag}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <TapButton
                onAction={() => setShowCoverModal(false)}
                disabled={isUploadingImage}
                className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer touch-manipulation"
              >
                {isUploadingImage ? 'Optimizing image...' : 'Cancel'}
              </TapButton>
            </div>
          </div>
        </div>,
          document.body
        )}

      {/* Professional Photo, Frames & AI Profile Customizer Bottom-Sheet Modal (Portaled for Smartphone Reliability) */}
      {showAvatarModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-3 animate-in fade-in duration-150"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowAvatarModal(false);
            }}
          >
            <div
              className="w-full max-w-[436px] bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden text-left flex flex-col max-h-[min(90dvh,736px)]"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                ref={avatarFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadAvatarFile}
                className="hidden"
              />

              {/* Drag Handle */}
              <div className="flex justify-center pt-2.5 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>

              {/* Header (Matching Edit Profile Screen) */}
              <div className="px-5 pt-1 pb-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
                <TapButton
                  onAction={() => setShowAvatarModal(false)}
                  className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Back from Professional Photo & Frames"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                </TapButton>
                <div className="min-w-0">
                  <h3 className="text-[18px] font-bold text-slate-950 dark:text-white tracking-tight leading-tight">
                    Professional Photo &amp; Frames
                  </h3>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Upload a new photo, choose a frame, or customize with AI
                  </p>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="px-5 py-4 space-y-4 overflow-y-auto overscroll-contain flex-1 min-h-0">
              {/* Live Circular Preview + Upload Actions */}
              <div className="pb-4 flex flex-col items-center gap-3 border-b border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    setZoomedProfileMedia({
                      src: draftAvatarUrl,
                      alt: userName,
                      label: `${userName}'s Profile Photo`,
                      circular: true,
                    })
                  }
                  title="Tap to zoom profile photo"
                  className="relative w-28 h-28 rounded-full overflow-hidden border-[4px] border-slate-200/80 dark:border-slate-800 shadow-lg bg-slate-100 dark:bg-slate-800 cursor-zoom-in group active:scale-95 transition-transform"
                >
                  <img
                    src={draftAvatarUrl}
                    alt={userName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <AvatarFrameOverlay frameId={draftAvatarFrame} uid="preview" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => avatarFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-full bg-[#6C2CF6] hover:bg-[#5A1EE0] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Photo</span>
                  </button>
                  {draftAvatarUrl !== INITIAL_DEFAULT_AVATAR && (
                    <button
                      type="button"
                      onClick={() => setDraftAvatarUrl(INITIAL_DEFAULT_AVATAR)}
                      className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Reset to default portrait"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {/* AI-Powered Profile Customizer */}
              <div className="p-4 rounded-[22px] bg-[#F7F4FF] dark:bg-indigo-950/55 border border-[#DFD4FF] dark:border-indigo-800/70 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-[9px] bg-gradient-to-br from-[#8569FF] to-[#6B3BF6] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="text-[14px] font-bold text-slate-900 dark:text-white tracking-tight">
                      AI Profile Customizer
                    </span>
                  </div>
                  <span className="text-[11.5px] font-medium text-[#8B6EF7] dark:text-indigo-300 whitespace-nowrap shrink-0">
                    Prompt-powered
                  </span>
                </div>

                <textarea
                  rows={2}
                  value={aiProfilePrompt}
                  onChange={(e) => setAiProfilePrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleRunAiProfileEdit();
                    }
                  }}
                  placeholder="Describe how you want to customize your profile (role, tone, bio, frame, or backdrop)..."
                  className="w-full px-3.5 py-3 rounded-[16px] bg-white dark:bg-slate-900 border border-[#E5DEFA] dark:border-indigo-800/80 shadow-[0_1px_3px_rgba(99,59,245,0.05)] text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7B4BFF] transition-colors resize-none leading-relaxed"
                />

                {/* Quick Prompt Ideas */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {AI_PROFILE_PROMPT_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        setAiProfilePrompt(suggestion);
                        handleRunAiProfileEdit(suggestion);
                      }}
                      disabled={isAiEditingProfile}
                      className="px-3.5 py-2 rounded-full bg-[#EFE9FF] hover:bg-[#E6DCFF] dark:bg-indigo-900/50 dark:hover:bg-indigo-900/75 border border-[#DFD3FF] dark:border-indigo-700/70 text-[11.5px] font-medium text-[#6B3BF6] dark:text-indigo-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-50"
                    >
                      Try: &ldquo;{suggestion}&rdquo;
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const trimmed = aiProfilePrompt.trim();
                    if (!trimmed) {
                      const fallback = AI_PROFILE_PROMPT_SUGGESTIONS[0];
                      setAiProfilePrompt(fallback);
                      handleRunAiProfileEdit(fallback);
                      return;
                    }
                    handleRunAiProfileEdit();
                  }}
                  disabled={isAiEditingProfile}
                  className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-[#6D42FF] via-[#7535FF] to-[#7C2BF7] hover:from-[#5F34F5] hover:to-[#6E20EB] disabled:opacity-60 text-white text-[13px] font-bold flex items-center justify-center gap-2 shadow-[0_6px_16px_-4px_rgba(115,53,255,0.45)] transition-all active:scale-[0.99] cursor-pointer"
                >
                  {isAiEditingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Customizing profile...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Customize with AI</span>
                    </>
                  )}
                </button>

                {aiEditSummary && (
                  <div className="px-2.5 py-2 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 text-[11px] font-medium text-emerald-800 dark:text-emerald-200 space-y-1">
                    <div className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{aiEditSummary}</span>
                    </div>
                    {aiDraftUpdates?.roleTitle && (
                      <p className="text-[10.5px] text-emerald-700/90 dark:text-emerald-300/90 pl-5 truncate">
                        Role: {aiDraftUpdates.roleTitle}
                      </p>
                    )}
                  </div>
                )}

                {aiEditError && (
                  <div className="px-2.5 py-2 rounded-xl bg-rose-50/90 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/70 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                    {aiEditError}
                  </div>
                )}
              </div>

              {/* Visual Cronium Frame Previews */}
              <div className="space-y-2">
                {PROFILE_AVATAR_FRAMES.map((frame) => {
                  const isSelected = draftAvatarFrame === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => setDraftAvatarFrame(frame.id)}
                      className={`w-full p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                        isSelected
                          ? 'border-[#6C2CF6] bg-[#FAF7FF] dark:bg-indigo-950/50 shadow-xs'
                          : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="relative w-11 h-11 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-slate-800">
                        <img
                          src={draftAvatarUrl}
                          alt={frame.name}
                          className="w-full h-full object-cover object-top"
                        />
                        <AvatarFrameOverlay frameId={frame.id} uid={`opt-${frame.id}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {frame.name}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#6C2CF6] dark:text-indigo-400 shrink-0" />
                          )}
                        </div>
                        <span className="text-[10.5px] text-slate-500 dark:text-slate-400 block mt-0.5 truncate">
                          {frame.subtitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Actions (Always pinned & responsive on smartphones) */}
            <div className="px-5 pt-3 pb-[max(1.1rem,env(safe-area-inset-bottom))] border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-2.5 shrink-0">
              <TapButton
                onAction={() => setShowAvatarModal(false)}
                className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[13.5px] font-semibold transition-colors cursor-pointer touch-manipulation"
              >
                Cancel
              </TapButton>
              <TapButton
                onAction={() => void handleSaveAvatarAndFrame()}
                disabled={isSavingProfile || isUploadingImage}
                className="px-6 py-2.5 rounded-full bg-[#6C2CF6] hover:bg-[#5A1EE0] disabled:opacity-60 active:scale-[0.98] text-white text-[13.5px] font-semibold shadow-sm transition-all cursor-pointer touch-manipulation"
              >
                {isSavingProfile ? 'Saving...' : isUploadingImage ? 'Optimizing...' : 'Save'}
              </TapButton>
            </div>
          </div>
        </div>,
          document.body
        )}

      {/* Edit Profile Modal (Portaled + Keyboard-Safe Touch Handling for Smartphones & Laptops) */}
      {isEditing &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-3 animate-in fade-in duration-150"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsEditing(false);
            }}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSaveInlineProfile();
              }}
              className="w-full max-w-[436px] max-h-[min(92dvh,736px)] bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden text-left flex flex-col font-sans"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle */}
              <div className="flex justify-center pt-2.5 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>

              {/* Header */}
              <div className="px-5 pt-1 pb-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
                <TapButton
                  onAction={() => setIsEditing(false)}
                  className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Back from Edit Profile"
                >
                  <ArrowLeft className="w-4 h-4" />
                </TapButton>
                <div className="min-w-0">
                  <h3 className="text-[18px] font-bold text-slate-950 dark:text-white tracking-tight leading-tight truncate">
                    Edit Profile
                  </h3>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 leading-snug truncate">
                    Updates apply immediately to your card
                  </p>
                </div>
              </div>

              {/* Form Body */}
              <div className="p-5 space-y-3.5 flex-1 min-h-0 overflow-y-auto overscroll-contain">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    placeholder="Jennies Vance"
                    maxLength={100}
                    data-nest-modal-field="13.5"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[12.5px] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Role &amp; Focus
                  </label>
                  <input
                    type="text"
                    value={editRoleTitle}
                    onChange={(e) => setEditRoleTitle(e.target.value)}
                    placeholder="Head of AI Product & Systems Architecture"
                    maxLength={160}
                    data-nest-modal-field="13.5"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[12.5px] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={editBioText}
                    onChange={(e) => setEditBioText(e.target.value)}
                    placeholder="Write a short bio..."
                    maxLength={600}
                    data-nest-modal-field="13.5"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[12.5px] placeholder:text-slate-400 leading-relaxed focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  />
                </div>

                {/* Organization & Location */}
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Organization &amp; Location
                  </label>
                  <div className="space-y-2">
                    <div className="relative flex items-center">
                      <Landmark className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        value={editInstitutionPrimary}
                        onChange={(e) => setEditInstitutionPrimary(e.target.value)}
                        placeholder="Cronium Infrastructure Core"
                        maxLength={95}
                        data-nest-modal-field="13.5"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[12.5px] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                      />
                    </div>
                    <div className="relative flex items-center">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        value={editInstitutionSecondary}
                        onChange={(e) => setEditInstitutionSecondary(e.target.value)}
                        placeholder="Austin, TX"
                        maxLength={95}
                        data-nest-modal-field="13.5"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[12.5px] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Footer Actions (Guaranteed immediate Save & Cancel on smartphones & laptops) */}
              <div className="px-5 pt-3 pb-[max(1.1rem,env(safe-area-inset-bottom))] border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-2.5 shrink-0">
                <TapButton
                  onAction={() => setIsEditing(false)}
                  className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[13px] font-bold transition-colors cursor-pointer touch-manipulation"
                >
                  Cancel
                </TapButton>
                <TapButton
                  onAction={() => void handleSaveInlineProfile()}
                  disabled={isSavingProfile}
                  className="px-6 py-2.5 rounded-full bg-[#6C2CF6] hover:bg-[#5A1EE0] disabled:opacity-60 active:scale-[0.98] text-white text-[13px] font-bold shadow-sm transition-all cursor-pointer touch-manipulation"
                >
                  {isSavingProfile ? 'Saving...' : 'Save'}
                </TapButton>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Boost & Viewer Insights Bottom-Sheet Modal (Matching attached design with Blurred Profiles & Subscribe Bar) */}
      {showImpressionsModal && (() => {
        const multiplierOptions: Array<{
          id: '1x' | '3.4x' | '5x';
          title: string;
          reach: string;
          factor: number;
        }> = [
          { id: '1x', title: 'Standard', reach: '1.1K – 1.5K/wk', factor: 1 },
          { id: '3.4x', title: 'Pro Boost', reach: '4.5K – 5.2K/wk', factor: 3.4 },
          { id: '5x', title: 'Spotlight', reach: '6.8K – 7.9K/wk', factor: 5 },
        ];
        const activeOption =
          multiplierOptions.find((m) => m.id === effectiveVisibilityMultiplier) || multiplierOptions[0];
        const baseViews = visibilityRange === '30d' ? 1420 : 385;
        const projectedViews = Math.round(baseViews * activeOption.factor);
        const isFreePlan = userPlan === 'free';

        const recentViewers = [
          {
            id: 'viewer_marcus',
            name: 'Dr. Marcus Vance',
            role: 'Distributed Systems Fellow',
            time: '18m ago',
            avatar: portraitMarcusVance,
            action: 'message' as const,
          },
          {
            id: 'viewer_anna',
            name: 'Anna San',
            role: 'Cerebras AI',
            time: '1h ago',
            avatar: portraitAnnaSan,
            action: 'connect' as const,
          },
          {
            id: 'viewer_alexander',
            name: 'Alexander Patrick',
            role: 'Founder @ NeuralMesh',
            time: '3h ago',
            avatar: portraitAlexanderPatrick,
            action: 'connect' as const,
          },
        ];

        const discoverySources =
          effectiveVisibilityMultiplier === '5x'
            ? [
                { label: '#High-Throughput Systems', pct: 58, barColor: 'bg-[#7C3AED]' },
                { label: '#a16z Seeds', pct: 29, barColor: 'bg-[#6366F1]' },
                { label: 'Direct Search', pct: 13, barColor: 'bg-[#10B981]' },
              ]
            : effectiveVisibilityMultiplier === '3.4x'
            ? [
                { label: '#High-Throughput Systems', pct: 54, barColor: 'bg-[#7C3AED]' },
                { label: '#a16z Seeds', pct: 30, barColor: 'bg-[#6366F1]' },
                { label: 'Direct Search', pct: 16, barColor: 'bg-[#10B981]' },
              ]
            : [
                { label: '#High-Throughput Systems', pct: 48, barColor: 'bg-[#7C3AED]' },
                { label: '#a16z Seeds', pct: 32, barColor: 'bg-[#6366F1]' },
                { label: 'Direct Search', pct: 20, barColor: 'bg-[#10B981]' },
              ];

        return (
          <div
            className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-3 animate-in fade-in duration-150"
            onClick={() => setShowImpressionsModal(false)}
          >
            <div
              className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden text-left flex flex-col max-h-[88vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle */}
              <div className="flex justify-center pt-2.5 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>

              {/* Header */}
              <div className="px-5 pt-1 pb-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-start gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowImpressionsModal(false)}
                  className="w-8 h-8 -ml-1 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-0.5"
                  aria-label="Back from Profile Insights"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                </button>

                <div className="min-w-0">
                  <h3 className="text-[18px] font-bold text-slate-950 dark:text-white tracking-tight leading-tight">
                    Profile Insights
                  </h3>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {projectedViews.toLocaleString()} views
                    </span>{' '}
                    ({visibilityRange}) ·{' '}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {activeOption.reach.replace('/wk', '').replace(/\s*–\s*/, '–')}
                    </span>{' '}
                    weekly reach
                  </p>
                </div>
              </div>

              {/* Scrollable Content */}
              <div data-preserve-scroll="insights" className="px-5 py-4 space-y-5 overflow-y-auto">
                {/* Visibility Multiplier */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[13px] font-bold text-slate-900 dark:text-white">
                      Visibility Multiplier
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {multiplierOptions.map((opt) => {
                      const isLocked =
                        (opt.id === '3.4x' && userPlan === 'free') ||
                        (opt.id === '5x' && userPlan !== 'pro');
                      const isSelected = !isLocked && effectiveVisibilityMultiplier === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isLocked}
                          aria-disabled={isLocked}
                          title={
                            isLocked
                              ? opt.id === '3.4x'
                                ? 'Locked — Subscribe to Cronium Pro to unlock 3.4x Pro Boost'
                                : 'Locked — Subscribe to Cronium Ultra to unlock 5x Spotlight'
                              : `${opt.id} ${opt.title}`
                          }
                          onClick={() => {
                            if (isLocked) return;
                            setVisibilityMultiplier(opt.id);
                          }}
                          className={`p-3 rounded-2xl border text-left transition-all relative ${
                            isLocked
                              ? 'border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/40 opacity-75 cursor-not-allowed select-none'
                              : isSelected
                              ? 'border-[#6C2CF6] bg-[#FAF7FF] dark:bg-violet-950/30 shadow-[0_2px_10px_rgba(108,44,246,0.08)] cursor-pointer'
                              : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[14px] font-extrabold ${
                                isLocked
                                  ? 'text-slate-400 dark:text-slate-500'
                                  : isSelected || opt.id === '1x'
                                  ? 'text-[#6C2CF6] dark:text-violet-400'
                                  : 'text-slate-950 dark:text-white'
                              }`}
                            >
                              {opt.id}
                            </span>
                            {isLocked ? (
                              <Lock
                                className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                                aria-label="Locked tier"
                              />
                            ) : (
                              isSelected && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#6C2CF6]" />
                              )
                            )}
                          </div>
                          <span
                            className={`block text-[12px] font-bold mt-1.5 ${
                              isLocked
                                ? 'text-slate-400 dark:text-slate-500'
                                : opt.id === '1x'
                                ? 'text-[#6C2CF6] dark:text-violet-400'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {opt.title}
                          </span>
                          <span
                            className={`block text-[10.5px] mt-0.5 whitespace-nowrap ${
                              isLocked
                                ? 'text-slate-400/90 dark:text-slate-500'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {opt.reach}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Profile Viewers */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[13px] font-bold text-slate-900 dark:text-white">
                      Recent Profile Viewers
                    </span>
                  </div>

                  {/* Subscribe Bar appears BEFORE blurred viewer profiles for Free users */}
                  {isFreePlan && (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setPlanModalTargetTab('plus');
                        setPlanModalExpandAddons(true);
                        setPlanModalFocusAddon('impressionsTier');
                        setShowPlanModal(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setPlanModalTargetTab('plus');
                          setPlanModalExpandAddons(true);
                          setPlanModalFocusAddon('impressionsTier');
                          setShowPlanModal(true);
                        }
                      }}
                      className="mb-3.5 p-4 rounded-2xl bg-gradient-to-r from-[#6C2CF6] via-[#7C3AED] to-[#5B21E0] text-white shadow-md shadow-violet-500/20 flex items-center justify-between gap-3.5 cursor-pointer transition-transform active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                          <Crown className="w-5 h-5 text-amber-300" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[14px] font-bold leading-snug">
                            Subscribe to view profiles
                          </span>
                          <span className="block text-[12px] text-violet-100 leading-snug mt-0.5">
                            See all 17 viewers &amp; Pro Boost
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlanModalTargetTab('plus');
                          setPlanModalExpandAddons(true);
                          setPlanModalFocusAddon('impressionsTier');
                          setShowPlanModal(true);
                        }}
                        className="px-4 py-2 rounded-full bg-white hover:bg-violet-50 text-[#6C2CF6] text-[13px] font-bold shadow-xs transition-colors active:scale-95 cursor-pointer shrink-0"
                      >
                        Subscribe
                      </button>
                    </div>
                  )}

                  {/* Viewer List (Blurred until subscribed) */}
                  <div
                    className={`divide-y divide-slate-200/75 dark:divide-slate-800 border-t border-slate-200/80 dark:border-slate-800 ${
                      isFreePlan ? 'blur-[6px] select-none pointer-events-none opacity-80' : ''
                    }`}
                  >
                    {recentViewers.map((viewer) => {
                      const isConnected = connectedViewerIds.has(viewer.id);
                      return (
                        <div
                          key={viewer.id}
                          className="py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={viewer.avatar}
                              alt={isFreePlan ? 'Blurred profile viewer' : viewer.name}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200/80 dark:border-slate-800 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="block text-[13.5px] font-bold text-slate-950 dark:text-white leading-tight truncate">
                                {viewer.name}
                              </span>
                              <span className="block text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                {viewer.role} · {viewer.time}
                              </span>
                            </div>
                          </div>

                          {viewer.action === 'message' ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (isFreePlan) return;
                                onStartDirectChatWithUser?.({
                                  id: viewer.id,
                                  name: viewer.name,
                                  avatar: viewer.avatar,
                                  status: 'online',
                                  customStatus: viewer.role,
                                });
                              }}
                              className="px-4 py-1.5 rounded-full bg-[#6C2CF6] hover:bg-[#5B21E0] text-white text-[12px] font-semibold shadow-2xs transition-colors cursor-pointer shrink-0"
                            >
                              Message
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (isFreePlan) return;
                                setConnectedViewerIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(viewer.id)) {
                                    next.delete(viewer.id);
                                  } else {
                                    next.add(viewer.id);
                                  }
                                  return next;
                                });
                              }}
                              className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer shrink-0 ${
                                isConnected
                                  ? 'bg-[#633BF5] hover:bg-[#552EE8] text-white'
                                  : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                              }`}
                            >
                              {isConnected ? 'Following' : 'Follow'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top Discovery Sources */}
                <div className="pb-1">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[13px] font-bold text-slate-900 dark:text-white">
                      Top Discovery Sources
                    </span>
                    <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                      Share of views
                    </span>
                  </div>

                  <div className="space-y-3">
                    {discoverySources.map((src) => (
                      <div key={src.label}>
                        <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {src.label}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                            {src.pct}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${src.barColor}`}
                            style={{ width: `${src.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Achievement Detail Modal */}
      {selectedAchievement && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedAchievement(null)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200/80 dark:border-slate-800 text-left space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-2.5 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedAchievement(null)}
                className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0 mt-0.5"
                aria-label="Back from achievement details"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3 min-w-0">
                <TalentShowcaseIcon icon={selectedAchievement.icon} size="md" />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 text-[10.5px] font-semibold mb-1">
                    {selectedAchievement.badge}
                  </span>
                  <h3 className="text-[15px] font-bold text-slate-900 dark:text-white leading-snug">
                    {selectedAchievement.title}
                  </h3>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Issuing Organization</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 text-right max-w-[190px]">
                  {selectedAchievement.organization}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Year &amp; Verification</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span>{selectedAchievement.year}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAFBFD] dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedAchievement.description}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedAchievement.id;
                  setSelectedAchievement(null);
                  setEditingAchievementId(targetId);
                  setShowEditAchievementsModal(true);
                }}
                className="flex-1 py-2.5 bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[13px] font-semibold text-[#334155] dark:text-slate-200 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <PencilLine className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 stroke-[2] shrink-0" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedAchievement(null)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Identity & Social Links Modal */}
      <EditIdentityModal
        isOpen={showEditIdentityModal}
        onClose={() => setShowEditIdentityModal(false)}
        workEmail={workEmail}
        linkedinUrl={linkedinUrl}
        githubUrl={githubUrl}
        socialLinks={socialLinks}
        onSave={async (data, options) => {
          const scroller = document.querySelector<HTMLElement>('[data-tab-scroller="profile"]');
          const preservedScrollTop = scroller ? scroller.scrollTop : null;
          const result = await persistIdentity(data);
          const wasProfileMissionReady = gamificationService.isMissionReady('task_profile_complete');
          gamificationService.recordProfileUpdate({
            bio: userBio,
            title: userTitle,
            organization: userOrganization,
            email: data.workEmail,
            socialLinksCount: countProfileSocialLinks(
              data.linkedinUrl,
              data.githubUrl,
              data.socialLinks
            ),
          });
          if (achievements.length > 0) {
            sessionProfileStore.achievements = achievements;
            sessionProfileStore.achievementMetrics = achievementMetrics;
            gamificationService.recordAchievementSaved();
          }
          const unlockedProfileMission =
            !wasProfileMissionReady && gamificationService.isMissionReady('task_profile_complete');
          if (preservedScrollTop !== null) {
            requestAnimationFrame(() => {
              const activeScroller = document.querySelector<HTMLElement>('[data-tab-scroller="profile"]');
              if (activeScroller) activeScroller.scrollTop = preservedScrollTop;
            });
          }
          if (unlockedProfileMission) {
            setMetricToast('Profile completed · Tap Claim +1 Slot in Earn Nests!');
            notificationService.playSentChime();
            notificationService.notify({
              title: 'Mission Ready to Claim!',
              body: 'You completed "Complete Your Profile". Tap Claim +1 Slot in Earn Nests!',
              targetTab: 'profile',
              targetAction: 'earn-nests',
            });
          } else if (!options?.silent) {
            setMetricToast(
              result.syncedToCloud
                ? 'Verified links saved & synced across devices'
                : 'Verified links saved · Sign in to sync across devices'
            );
            notificationService.playSentChime();
          }
        }}
      />

      {/* Edit Key Achievements Modal */}
      <EditAchievementsModal
        isOpen={showEditAchievementsModal}
        onClose={() => {
          setShowEditAchievementsModal(false);
          setEditingAchievementId(null);
        }}
        achievements={achievements}
        metrics={achievementMetrics}
        initialEditId={editingAchievementId}
        onSave={handleSaveAchievements}
      />

      {/* Dedicated All Posts Screen for Author */}
      {showAllPostsScreen && (
        <UserPostsScreen
          user={{
            id: CURRENT_USER.id,
            name: CURRENT_USER.name,
            avatar: avatarUrl,
            headline: CURRENT_USER.customStatus,
            username: '@jennies',
            organization: userOrganization,
          }}
          posts={jenniesPosts}
          isOpen={showAllPostsScreen}
          onClose={() => {
            setShowAllPostsScreen(false);
            setTargetPostId(null);
          }}
          targetPostId={targetPostId}
          onStartDirectMessage={
            onStartDirectChatWithUser
              ? (member) => {
                  setShowAllPostsScreen(false);
                  setTargetPostId(null);
                  onStartDirectChatWithUser({
                    id: member.id,
                    name: member.name,
                    avatar: member.avatar,
                    status: 'online',
                    customStatus: member.role || 'Community Member',
                  });
                }
              : undefined
          }
          onDeletePost={handleDeleteJenniesPost}
          onRepostPost={handleRepostJenniesPost}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
        />
      )}
      {/* Communities & Connections Viewer for Jennies Vance */}
      {networkSheetTab && (
        <ProfileNetworkSheet
          isOpen={!!networkSheetTab}
          onClose={() => setNetworkSheetTab(null)}
          initialTab={networkSheetTab}
          profileName={userName}
          profileId={CURRENT_USER.id}
          communitiesCount={displayedCommunitiesCount}
          connectionsCount={displayedConnectionsCount}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          isOwnProfile
          ownCommunities={communities}
          onOpenCommunity={(community) => {
            setNetworkSheetTab(null);
            onOpenCommunity?.(community);
          }}
          onMessageUser={(user) => {
            setNetworkSheetTab(null);
            onStartDirectChatWithUser?.(user);
          }}
          onOpenProfile={(person) => {
            const detail = getMemberProfile(person.id, person.name, person.avatar, person.headline, {
              company: person.company,
              preserveExactAvatar: true,
            });
            setSelectedConnectionProfile(detail);
          }}
        />
      )}

      {/* Connection Full Profile Modal */}
      {selectedConnectionProfile && (
        <UserProfileModal
          profile={selectedConnectionProfile}
          isOpen={!!selectedConnectionProfile}
          onClose={() => setSelectedConnectionProfile(null)}
          isFollowing={true}
          onStartDirectMessage={(member) => {
            setSelectedConnectionProfile(null);
            setNetworkSheetTab(null);
            onStartDirectChatWithUser?.({
              id: member.id,
              name: member.name,
              avatar: member.avatar,
              status: selectedConnectionProfile.status || 'online',
              customStatus: member.role,
              bio: selectedConnectionProfile.bio,
            });
          }}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[70]"
        />
      )}

      {/* Zoomable Lightbox for Own Profile Photo & Background */}
      <ZoomableImageModal
        src={zoomedProfileMedia?.src || null}
        alt={zoomedProfileMedia?.alt}
        label={zoomedProfileMedia?.label}
        circular={zoomedProfileMedia?.circular}
        onClose={() => setZoomedProfileMedia(null)}
      />
    </div>
  );
};

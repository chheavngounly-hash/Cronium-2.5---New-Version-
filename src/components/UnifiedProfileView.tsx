import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { parseZIndex, pickZIndexClass } from '../utils/modalZIndex';
import {
  ArrowLeft,
  X,
  Check,
  UserPlus,
  MessageSquare,
  Landmark,
  GraduationCap,
  MapPin,
  Building2,
  Copy,
  ExternalLink,
  Trophy,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { Post } from '../types/social';
import { UserPlan } from '../types';
import { UserPostsSection } from './UserPostsSection';
import { UserPostsScreen } from './UserPostsScreen';
import { ProfileNetworkSheet } from './ProfileNetworkSheet';
import { notificationService } from '../services/notifications';
import { CURRENT_USER } from '../data/mockData';
import { getProfileBadgeStyle } from '../utils/profileBadge';
import { ProfileQrModal } from './ProfileQrModal';
import { getMemberProfile, MemberProfileDetail } from '../data/mockMemberProfiles';
import { getUserPosts } from '../data/userPostsData';
import { TapButton } from '../utils/mobileTap';
import { TalentShowcaseIcon } from './TalentShowcaseIcon';
import { RealisticBrandIcon } from './RealisticBrandIcons';
import { ZoomableImageModal } from './MediaViewerModal';
import { VerificationBadge } from './VerificationBadge';

export interface UnifiedProfileAchievement {
  id?: string;
  icon: string;
  title: string;
  organization: string;
  year: string;
  description?: string;
}

export interface UnifiedProfileData {
  id: string;
  name: string;
  username: string;
  avatar: string;
  coverUrl: string;
  title: string;
  bio: string;
  organization?: string;
  location?: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  status?: 'online' | 'away' | 'offline';
  statusLabel?: string;
  communitiesCount: number;
  connectionsCount: number;
  achievementsCount?: number;
  metrics: {
    honors: string;
    patentsCount: number | string;
    contributorRank: string;
  };
  achievements: UnifiedProfileAchievement[];
  safetyNumber?: string;
}

interface UnifiedProfileViewProps {
  profile: UnifiedProfileData;
  posts: Post[];
  onClose: () => void;
  isFollowing: boolean;
  onToggleFollow?: () => void;
  onMessage?: () => void;
  onStartDirectMessage?: (member: { id: string; name: string; avatar: string; role?: string }) => void;
  showMessageButton?: boolean;
  showFollowButton?: boolean;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  zIndexClass?: string;
}

function formatExternalDisplay(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

function normalizeExternalUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}

function deriveMeshFingerprint(seed: string): string {
  let h1 = 0x7f9b;
  let h2 = 0x48c2;
  let h3 = 0xe390;
  let h4 = 0x812f;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = (h1 * 31 + ch) & 0xffff;
    h2 = (h2 * 37 + ch * 3) & 0xffff;
    h3 = (h3 * 41 + ch * 7) & 0xffff;
    h4 = (h4 * 43 + ch * 11) & 0xffff;
  }
  const hex = (n: number) => n.toString(16).toUpperCase().padStart(4, '0');
  return `0x${hex(h1)} · ${hex(h2)} · ${hex(h3)} · ${hex(h4)}`;
}

export const UnifiedProfileView: React.FC<UnifiedProfileViewProps> = ({
  profile,
  posts,
  onClose,
  isFollowing,
  onToggleFollow,
  onMessage,
  onStartDirectMessage,
  showMessageButton = true,
  showFollowButton = true,
  userPlan = 'free',
  onUnlockPlan,
  zIndexClass = 'z-50',
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [networkSheetTab, setNetworkSheetTab] = useState<'communities' | 'connections' | null>(null);
  const [nestedConnectionProfile, setNestedConnectionProfile] = useState<MemberProfileDetail | null>(null);
  const [nestedFollowing, setNestedFollowing] = useState(false);
  const [showAllAchievements, setShowAllAchievements] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<UnifiedProfileAchievement | null>(null);
  const [showAllPostsScreen, setShowAllPostsScreen] = useState(false);
  const [targetPostId, setTargetPostId] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{
    src: string;
    alt: string;
    label: string;
    circular?: boolean;
  } | null>(null);
  const achievementsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowAllAchievements(false);
    setSelectedAchievement(null);
    setShowAllPostsScreen(false);
    setTargetPostId(null);
    setNetworkSheetTab(null);
    setNestedConnectionProfile(null);
    setNestedFollowing(false);
    setShowQrModal(false);
    setZoomedImage(null);
    setCopiedField(null);
  }, [profile.id]);

  const handleCopy = (text: string, field: string) => {
    try {
      navigator.clipboard?.writeText(text);
      setCopiedField(field);
      notificationService.playSentChime();
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShareProfile = () => {
    const cleanHandle = profile.username.replace(/^@/, '');
    try {
      navigator.clipboard?.writeText(`https://cronium.network/@${cleanHandle}`);
      notificationService.playSentChime();
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2000);
    } catch {
      // ignore
    }
  };

  const normalizedHandle = profile.username.startsWith('@')
    ? profile.username
    : `@${profile.username}`;
  const statusValue = profile.status || 'online';
  const offlineStatusLabel = (() => {
    const seedKey = `${profile.id}::${profile.name}::offline`;
    let h = 2166136261;
    for (let i = 0; i < seedKey.length; i++) {
      h ^= seedKey.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const absH = Math.abs(h);
    // ~25% show "Offline"; ~75% show a varied, profile-specific offline duration
    if (absH % 4 === 0) return 'Offline';
    const durations = [
      'Active 14m ago',
      'Active 23m ago',
      'Active 36m ago',
      'Active 48m ago',
      'Active 1h ago',
      'Active 2h ago',
      'Active 3h ago',
      'Active 4h ago',
      'Active 5h ago',
      'Active 7h ago',
      'Active 9h ago',
      'Active 11h ago',
      'Active 14h ago',
      'Active 18h ago',
      'Active 1d ago',
      'Active 2d ago',
      'Active 3d ago',
      'Active 4d ago',
      'Active 5d ago',
    ];
    return durations[absH % durations.length];
  })();
  const statusLabel =
    statusValue === 'online'
      ? 'Online'
      : statusValue === 'away'
      ? 'Just Away'
      : offlineStatusLabel;
  const statusDotClass =
    statusValue === 'online'
      ? 'bg-[#10B981]'
      : statusValue === 'away'
      ? 'bg-orange-500'
      : 'bg-slate-400';

  const displayedAchievementsCount =
    profile.achievementsCount ?? (profile.achievements.length || 4);
  const linkedinDisplay = formatExternalDisplay(profile.linkedinUrl);
  const githubDisplay = formatExternalDisplay(profile.githubUrl);
  const meshKey = deriveMeshFingerprint(`${profile.id}::${profile.name}`);
  const isCurrentUserProfile =
    profile.id === CURRENT_USER.id ||
    profile.id === 'user_jennies' ||
    profile.name.trim().toLowerCase() === CURRENT_USER.name.trim().toLowerCase();
  const badgeStyle = getProfileBadgeStyle(profile.name, {
    isCurrentUser: isCurrentUserProfile,
    userPlan,
  });

  const baseZ = parseZIndex(zIndexClass, 50);
  const resolvedProfileZIndexClass = pickZIndexClass(baseZ);
  const networkSheetZIndexClass = pickZIndexClass(baseZ + 10);
  const qrModalZIndexClass = pickZIndexClass(baseZ + 10);
  const achievementModalZIndexClass = pickZIndexClass(baseZ + 10);
  const nestedProfileZIndexClass = pickZIndexClass(baseZ + 20);

  const modalContent = (
    <>
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 ${resolvedProfileZIndexClass} flex items-center justify-center p-2 sm:p-3 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[min(calc(100vw-1rem),428px)] h-[min(92dvh,868px)] max-h-[868px] bg-white dark:bg-slate-950 rounded-[28px] sm:rounded-[30px] shadow-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 flex flex-col text-left animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Profile Container matching Jennies Vance ProfileScreen structure */}
        <div className="overflow-y-auto flex-1 min-h-0 bg-white dark:bg-slate-950">
          {/* Full-Bleed Architectural Cover Banner (Zoom disabled on other users' profiles) */}
          <div
            role={isCurrentUserProfile ? 'button' : undefined}
            tabIndex={isCurrentUserProfile ? 0 : undefined}
            onClick={
              isCurrentUserProfile
                ? () =>
                    setZoomedImage({
                      src: profile.coverUrl,
                      alt: `${profile.name} Cover Background`,
                      label: `${profile.name}'s Background`,
                    })
                : undefined
            }
            onKeyDown={
              isCurrentUserProfile
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setZoomedImage({
                        src: profile.coverUrl,
                        alt: `${profile.name} Cover Background`,
                        label: `${profile.name}'s Background`,
                      });
                    }
                  }
                : undefined
            }
            title={isCurrentUserProfile ? 'Tap to view and zoom background' : undefined}
            className={`relative w-full h-[192px] bg-slate-900 overflow-hidden shrink-0 ${
              isCurrentUserProfile ? 'group cursor-zoom-in' : ''
            }`}
          >
            <img
              src={profile.coverUrl}
              alt={`${profile.name} Cover Background`}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-center ${
                isCurrentUserProfile ? 'transition-transform duration-500 group-hover:scale-[1.03]' : ''
              }`}
            />
            {/* Subtle depth gradient for floating button legibility */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/20 via-transparent to-slate-950/25 pointer-events-none" />

            {/* Floating Top-Left Frosted Circular Back Arrow */}
            <div className="absolute left-4 top-4 z-20" onClick={(e) => e.stopPropagation()}>
              <TapButton
                onAction={onClose}
                className="w-9 h-9 rounded-full bg-slate-700/65 hover:bg-slate-800/85 backdrop-blur-md text-white flex items-center justify-center shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Go back"
                aria-label="Go back"
              >
                <ArrowLeft className="w-[18px] h-[18px] stroke-[2.2]" />
              </TapButton>
            </div>

            {/* Floating Top-Right Frosted Circular Share Control */}
            <div className="absolute right-4 top-4 z-20 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <TapButton
                onAction={handleShareProfile}
                className="w-9 h-9 rounded-full bg-slate-700/65 hover:bg-slate-800/85 backdrop-blur-md text-white flex items-center justify-center shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Copy profile link"
                aria-label="Copy profile link"
              >
                {shareToast ? (
                  <Check className="w-[17px] h-[17px] text-emerald-300 stroke-[2.2]" />
                ) : (
                  <Share2 className="w-[17px] h-[17px] stroke-[2]" />
                )}
              </TapButton>
            </div>
          </div>

          {/* Overlapping Curved White Hero Surface */}
          <div className="relative z-10 -mt-5 rounded-t-[24px] bg-white dark:bg-slate-900 dark:border-b dark:border-slate-800 shrink-0">
            <div className="max-w-lg mx-auto w-full px-4 sm:px-5 pt-0 pb-2 text-left">
              {/* Avatar + Right Action Pills (locked to a single horizontal row on every screen width) */}
              <div className="flex items-start justify-between gap-1.5 min-[410px]:gap-2.5">
                <div className="relative -mt-[40px] min-[410px]:-mt-[46px] z-20 shrink-0">
                  {isCurrentUserProfile ? (
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedImage({
                          src: profile.avatar,
                          alt: profile.name,
                          label: `${profile.name}'s Profile Photo`,
                          circular: true,
                        })
                      }
                      className="block rounded-full cursor-zoom-in focus:outline-hidden focus:ring-2 focus:ring-indigo-500 active:scale-95 transition-transform"
                      title="Tap to view and zoom profile photo"
                      aria-label={`View and zoom ${profile.name}'s profile photo`}
                    >
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="w-[82px] h-[82px] min-[410px]:w-[92px] min-[410px]:h-[92px] rounded-full object-cover object-top border-[3.5px] min-[410px]:border-[4px] border-white dark:border-slate-900 shadow-md bg-slate-100 dark:bg-slate-800"
                      />
                    </button>
                  ) : (
                    <div className="block rounded-full select-none">
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="w-[82px] h-[82px] min-[410px]:w-[92px] min-[410px]:h-[92px] rounded-full object-cover object-top border-[3.5px] min-[410px]:border-[4px] border-white dark:border-slate-900 shadow-md bg-slate-100 dark:bg-slate-800"
                      />
                    </div>
                  )}
                  <span
                    className={`absolute bottom-0.5 right-0.5 w-[16px] h-[16px] min-[410px]:w-[18px] min-[410px]:h-[18px] ${statusDotClass} rounded-full border-[2.5px] min-[410px]:border-[3px] border-white dark:border-slate-900 shadow-2xs pointer-events-none`}
                    title={`Status: ${statusLabel}`}
                  />
                </div>

                {/* Action Pills matching Jennies ProfileScreen pill geometry (strictly single-row) */}
                <div className="flex items-center gap-1.5 min-[410px]:gap-2 pt-2.5 min-[410px]:pt-3 flex-nowrap justify-end shrink-0">
                  {showFollowButton && onToggleFollow && (
                    <button
                      type="button"
                      onClick={onToggleFollow}
                      className={`px-2.5 min-[380px]:px-3 min-[410px]:px-3.5 py-[7px] min-[410px]:py-2 rounded-full text-[14px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.03)] border border-slate-200/80 dark:border-slate-800 transition-colors cursor-pointer active:scale-95 ${
                        isFollowing
                          ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                          : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-900 dark:text-white'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <Check className="w-4 h-4 text-[#334155] dark:text-slate-200 stroke-[2.2] shrink-0" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4 text-slate-500 dark:text-slate-400 stroke-[2] shrink-0" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>
                  )}

                  {showMessageButton && onMessage && (
                    <button
                      type="button"
                      onClick={onMessage}
                      className="px-2.5 min-[380px]:px-3 min-[410px]:px-3.5 py-[7px] min-[410px]:py-2 rounded-full bg-gradient-to-r from-[#5B4DF7] to-[#7C3AED] hover:from-[#4F46E5] hover:to-[#6D28D9] text-white text-[12px] min-[410px]:text-[13px] font-semibold flex items-center gap-1 min-[410px]:gap-1.5 whitespace-nowrap shrink-0 shadow-xs transition-all cursor-pointer active:scale-95"
                      title={`Message ${profile.name}`}
                    >
                      <MessageSquare className="w-3.5 h-3.5 stroke-[2] shrink-0" />
                      <span>Message</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowQrModal(true);
                    }}
                    className="w-[33px] h-[33px] min-[380px]:w-[35px] min-[380px]:h-[35px] min-[410px]:w-9 min-[410px]:h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors cursor-pointer active:scale-95 shrink-0"
                    title="View Public QR Card"
                    aria-label="View Public QR Card"
                  >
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
                {/* Name, Verified Checkmark, Handle & Status Pill */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-[410px]:gap-2">
                      <h2 className="text-[19.5px] min-[410px]:text-[22.5px] font-bold text-slate-950 dark:text-white tracking-[-0.025em] leading-tight truncate">
                        {profile.name}
                      </h2>
                      <VerificationBadge tier={badgeStyle.tier} size={21} title={badgeStyle.title} />
                    </div>
                    <span className="text-[13.5px] min-[410px]:text-[14px] text-slate-500 dark:text-slate-400 font-normal block mt-0.5">
                      {normalizedHandle}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-2.5 min-[410px]:px-3 py-1 rounded-full bg-[#F3F5F8] dark:bg-slate-800 text-[11.5px] min-[410px]:text-[12px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 mt-0.5 min-[410px]:mt-1">
                    <span className={`w-2 h-2 rounded-full ${statusDotClass} shrink-0`} />
                    <span>{statusLabel}</span>
                  </div>
                </div>

                {/* Role Title, Bio & Varied Institution/Workplace Row without overlap */}
                {(() => {
                  const orgParts = (profile.organization || '')
                    .split('•')
                    .map((p) => p.trim())
                    .filter(Boolean);
                  const workplace = orgParts[0] || '';
                  const rawAlmaMater = orgParts[1] || '';
                  const almaMater = rawAlmaMater.replace(/\s+alum$/i, '').trim();
                  const displayLocation = profile.location?.trim() || '';

                  // Deterministic profile hash so icon & institution type vary naturally across profiles
                  const seedStr = `${profile.id}::${profile.name}`;
                  let profileHash = 0;
                  for (let i = 0; i < seedStr.length; i++) {
                    profileHash = (profileHash * 31 + seedStr.charCodeAt(i)) & 0x7fffffff;
                  }

                  // Vary bottom-left icon strictly between GraduationCap and Landmark (institution icon) across profiles
                  const useGraduationCap = profileHash % 2 === 0;
                  let displayedOrg = workplace;

                  if (almaMater && useGraduationCap) {
                    displayedOrg = almaMater;
                  } else if (workplace) {
                    displayedOrg = workplace;
                  } else if (almaMater) {
                    displayedOrg = almaMater;
                  }

                  // Avoid overlapping org name between headline below name and institution row
                  let displayTitle = (profile.title || '').trim();
                  if (displayTitle && displayedOrg) {
                    const escapedOrg = displayedOrg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const overlapRegex = new RegExp(
                      `\\s*(?:[•·|@]|\\bat\\b)\\s*${escapedOrg}\\s*$`,
                      'i'
                    );
                    if (overlapRegex.test(displayTitle)) {
                      const stripped = displayTitle.replace(overlapRegex, '').trim();
                      if (stripped) {
                        displayTitle = almaMater && displayedOrg.toLowerCase() === workplace.toLowerCase()
                          ? `${stripped} • ${almaMater}`
                          : stripped;
                      }
                    }
                  }

                  return (
                    <>
                      {displayTitle && (
                        <p className="text-[15px] font-semibold text-slate-950 dark:text-white leading-snug tracking-[-0.01em] mt-3 min-[410px]:mt-4">
                          {displayTitle}
                        </p>
                      )}
                      {profile.bio && (
                        <p className="text-[14.5px] min-[410px]:text-[15px] text-[#475569] dark:text-slate-300 leading-[1.55] tracking-[-0.005em] mt-1.5 font-normal">
                          {profile.bio}
                        </p>
                      )}
                      {(displayedOrg || displayLocation) && (
                        <div className="flex items-center flex-nowrap gap-2.5 mt-3.5 text-[13.5px] text-[#475569] dark:text-slate-400 font-normal min-w-0">
                          {displayedOrg && (
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              {useGraduationCap ? (
                                <GraduationCap className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 stroke-[1.8]" />
                              ) : (
                                <Landmark className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 stroke-[1.8]" />
                              )}
                              <span className="truncate">{displayedOrg}</span>
                            </span>
                          )}
                          {displayedOrg && displayLocation && (
                            <span
                              className="text-slate-300 dark:text-slate-700 select-none shrink-0"
                              aria-hidden="true"
                            >
                              |
                            </span>
                          )}
                          {displayLocation && (
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                              <MapPin className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 stroke-[1.8]" />
                              <span>{displayLocation}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              {/* Monochrome 3-Column Metrics Summary Card */}
              <div className="mt-4 -mx-2 sm:-mx-3 rounded-[20px] bg-[#FAFBFD] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 py-3.5 px-1">
                <div className="grid grid-cols-3 divide-x divide-slate-200/75 dark:divide-slate-800 text-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setNetworkSheetTab('communities');
                    }}
                    className="group py-1 px-1 hover:bg-slate-100/70 dark:hover:bg-slate-700/40 rounded-lg active:scale-[0.98] transition-all cursor-pointer text-center"
                    title={`View ${profile.name}'s communities`}
                  >
                    <span className="block text-[18.5px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight tabular-nums">
                      {profile.communitiesCount}
                    </span>
                    <span className="block text-[13px] text-slate-500 dark:text-slate-400 font-normal mt-1">
                      Communities
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setNetworkSheetTab('connections');
                    }}
                    className="group py-1 px-1 hover:bg-slate-100/70 dark:hover:bg-slate-700/40 rounded-lg active:scale-[0.98] transition-all cursor-pointer text-center"
                    title={`View ${profile.name}'s connections`}
                  >
                    <span className="block text-[18.5px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight tabular-nums">
                      {(profile.connectionsCount ?? 0).toLocaleString()}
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
                    title={`Jump to ${profile.name}'s achievements below`}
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
            </div>
          </div>

          {/* Lower Card Stack with Vertically Aligned Left-Column Icons */}
          <div className="px-2 pt-2 pb-6 space-y-4 text-left bg-white dark:bg-slate-950">
            {/* Section 1: Verified Links */}
            <div className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="px-4 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Building2 className="w-5 h-5 text-[#5A6577] dark:text-slate-400 stroke-[1.85] shrink-0" />
                  <h3 className="text-[16.5px] font-bold tracking-[-0.015em] text-slate-950 dark:text-white truncate leading-tight">
                    Verified Links
                  </h3>
                </div>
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
                      <span
                        className={`text-[14px] font-medium leading-snug tracking-[-0.01em] mt-0.5 truncate block transition-colors duration-300 ${
                          copiedField === 'email'
                            ? 'text-slate-400 dark:text-slate-500'
                            : 'text-slate-950 dark:text-white'
                        }`}
                      >
                        {profile.email}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(profile.email, 'email')}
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
                      href={`mailto:${profile.email}`}
                      className="w-8.5 h-8.5 rounded-full border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center transition-colors shrink-0"
                      title="Send email"
                    >
                      <ExternalLink className="w-4 h-4 stroke-[1.8]" />
                    </a>
                  </div>
                </div>

                {/* LinkedIn Profile */}
                {linkedinDisplay && (
                  <div className="flex items-center justify-between gap-3 px-4 py-4.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <RealisticBrandIcon kind="linkedin" size="md" />
                      <div className="min-w-0">
                        <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 leading-snug block">
                          LinkedIn Profile
                        </span>
                        <a
                          href={normalizeExternalUrl(linkedinDisplay)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-[14px] font-medium hover:text-indigo-600 dark:hover:text-indigo-400 leading-snug tracking-[-0.01em] mt-0.5 truncate block transition-colors duration-300 ${
                            copiedField === 'linkedin'
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-slate-950 dark:text-white'
                          }`}
                        >
                          {linkedinDisplay}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(normalizeExternalUrl(linkedinDisplay), 'linkedin')}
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
                        href={normalizeExternalUrl(linkedinDisplay)}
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
                {githubDisplay && (
                  <div className="flex items-center justify-between gap-3 px-4 py-4.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <RealisticBrandIcon kind="github" size="md" />
                      <div className="min-w-0">
                        <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 leading-snug block">
                          GitHub Profile
                        </span>
                        <a
                          href={normalizeExternalUrl(githubDisplay)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-[14px] font-medium hover:text-indigo-600 dark:hover:text-indigo-400 leading-snug tracking-[-0.01em] mt-0.5 truncate block transition-colors duration-300 ${
                            copiedField === 'github'
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-slate-950 dark:text-white'
                          }`}
                        >
                          {githubDisplay}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(normalizeExternalUrl(githubDisplay), 'github')}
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
                        href={normalizeExternalUrl(githubDisplay)}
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
              </div>
            </div>

            {/* Section 2: Highlights */}
            {profile.achievements.length > 0 && (
              <div
                ref={achievementsSectionRef}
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
                </div>

                {/* Inline 3-Column Metrics Strip */}
                <div className="grid grid-cols-[1fr_1.28fr_1fr] divide-x divide-slate-200/75 dark:divide-slate-800 border-b border-slate-200/80 dark:border-slate-800 py-4 px-0 text-center bg-white dark:bg-slate-900">
                  <div className="px-2">
                    <span className="block text-[17px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight whitespace-nowrap">
                      {profile.metrics.honors}
                    </span>
                    <span className="block text-[12.5px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                      Honor
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="block text-[17px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight tabular-nums whitespace-nowrap">
                      {profile.metrics.patentsCount}
                    </span>
                    <span className="block text-[12.5px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                      Projects &amp; Works
                    </span>
                  </div>
                  <div className="px-2">
                    <span className="block text-[17px] font-bold text-slate-950 dark:text-white tracking-[-0.02em] leading-tight whitespace-nowrap">
                      {profile.metrics.contributorRank}
                    </span>
                    <span className="block text-[12.5px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                      Contributor
                    </span>
                  </div>
                </div>

                {/* Vertically Aligned Hairline-Divided Showcase List */}
                <div className="divide-y divide-slate-200/75 dark:divide-slate-800">
                  {(() => {
                    const sortedAchievements = [...profile.achievements]
                      .map((item, idx) => {
                        const matches = String(item.year || '').match(/\d{4}/g);
                        const sortYear =
                          matches && matches.length > 0
                            ? Math.max(...matches.map((m) => parseInt(m, 10) || 0))
                            : 0;
                        return { item, idx, sortYear };
                      })
                      .sort((a, b) => (b.sortYear !== a.sortYear ? b.sortYear - a.sortYear : a.idx - b.idx))
                      .map((entry) => entry.item);
                    return showAllAchievements ? sortedAchievements : sortedAchievements.slice(0, 2);
                  })().map((item, idx) => {
                    const rowContent = (
                      <>
                        <div className="flex items-start gap-3">
                          <TalentShowcaseIcon icon={item.icon} size="sm" className="mt-0.5 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-[14.5px] font-semibold text-slate-950 dark:text-white leading-snug tracking-[-0.01em] truncate">
                                {item.title}
                              </h4>
                              <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400 shrink-0 tabular-nums leading-snug">
                                {String(item.year || '').replace(/\s*–\s*/g, '–')}
                              </span>
                            </div>
                            <p className="text-[12.5px] font-medium text-[#5B4CE6] dark:text-[#9D78FF] leading-snug mt-0.5 truncate">
                              {item.organization}
                            </p>
                          </div>
                        </div>
                        <p className="text-[13.5px] font-normal text-slate-600 dark:text-slate-400 leading-[1.55] mt-2.5">
                          {item.description ||
                            `Recognized by ${item.organization} (${item.year}) for ${item.title}.`}
                        </p>
                      </>
                    );

                    if (!isCurrentUserProfile) {
                      return (
                        <div
                          key={item.id || idx}
                          className="w-full py-5 px-4 bg-white dark:bg-slate-900 text-left"
                        >
                          {rowContent}
                        </div>
                      );
                    }

                    return (
                      <button
                        key={item.id || idx}
                        type="button"
                        onClick={() => setSelectedAchievement(item)}
                        className="w-full py-5 px-4 bg-white dark:bg-slate-900 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer group"
                      >
                        {rowContent}
                      </button>
                    );
                  })}
                </div>

                {/* Full-Width Expand / Collapse Footer */}
                {profile.achievements.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowAllAchievements((prev) => !prev)}
                    className="w-full py-4 px-4 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-[#EFF3F8] dark:hover:bg-slate-800 text-[13.5px] font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
            )}

            {/* Section 3: Posts below Key Achievements */}
            {posts.length > 0 && (
              <UserPostsSection
                authorName={profile.name}
                posts={posts}
                isAuthorFollowing={showFollowButton ? isFollowing : undefined}
                onToggleAuthorFollow={showFollowButton ? onToggleFollow : undefined}
                onOpenAllPosts={(postId) => {
                  setTargetPostId(postId || null);
                  setShowAllPostsScreen(true);
                }}
                onStartDirectMessage={
                  onStartDirectMessage
                    ? (member) => {
                        onStartDirectMessage(member);
                        onClose();
                      }
                    : undefined
                }
                userPlan={userPlan}
                onUnlockPlan={onUnlockPlan}
              />
            )}
          </div>
        </div>
      </div>
    </div>

      {/* Public Mesh QR Pass Modal */}
      <ProfileQrModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        name={profile.name}
        username={normalizedHandle}
        avatar={profile.avatar}
        title={profile.title}
        status={statusValue}
        meshKey={meshKey}
        isCurrentUser={isCurrentUserProfile}
        userPlan={userPlan}
        zIndexClass={qrModalZIndexClass}
      />

      {/* Zoomable Lightbox only for current user's own profile (disabled on other users' profiles) */}
      {isCurrentUserProfile && (
        <ZoomableImageModal
          src={zoomedImage?.src || null}
          alt={zoomedImage?.alt}
          label={zoomedImage?.label}
          circular={zoomedImage?.circular}
          onClose={() => setZoomedImage(null)}
        />
      )}

      {/* Achievement Detail Modal (only for current user's own profile) */}
      {isCurrentUserProfile && selectedAchievement && (
        <div
          className={`fixed inset-0 ${achievementModalZIndexClass} flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200`}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedAchievement(null);
          }}
        >
          <div
            className="w-full max-w-[min(calc(100vw-2rem),396px)] bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200/80 dark:border-slate-800 text-left space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-2.5 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <TapButton
                onAction={() => setSelectedAchievement(null)}
                className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0 mt-0.5"
                aria-label="Back from achievement detail"
              >
                <ArrowLeft className="w-4 h-4" />
              </TapButton>
              <div className="flex items-center gap-3 min-w-0">
                <TalentShowcaseIcon icon={selectedAchievement.icon} size="md" />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 text-[11.5px] font-semibold mb-1">
                    Verified Honor
                  </span>
                  <h3 className="text-[16px] font-bold text-slate-900 dark:text-white leading-snug">
                    {selectedAchievement.title}
                  </h3>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-[13.5px]">
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  Issuing Organization
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 text-right max-w-[190px]">
                  {selectedAchievement.organization}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  Year &amp; Verification
                </span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span>{selectedAchievement.year}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                </span>
              </div>
              {selectedAchievement.description && (
                <div className="p-3.5 rounded-2xl bg-[#FAFBFD] dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedAchievement.description}
                </div>
              )}
            </div>

            <TapButton
              onAction={() => setSelectedAchievement(null)}
              className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[13px] font-bold text-slate-700 dark:text-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Close
            </TapButton>
          </div>
        </div>
      )}

      {/* Dedicated All Posts Screen */}
      {showAllPostsScreen && (
        <UserPostsScreen
          user={{
            id: profile.id,
            name: profile.name,
            avatar: profile.avatar,
            headline: profile.title,
            username: normalizedHandle,
            organization: profile.organization,
          }}
          posts={posts}
          isAuthorFollowing={showFollowButton ? isFollowing : undefined}
          onToggleAuthorFollow={showFollowButton ? onToggleFollow : undefined}
          isOpen={showAllPostsScreen}
          onClose={() => {
            setShowAllPostsScreen(false);
            setTargetPostId(null);
          }}
          targetPostId={targetPostId}
          onStartDirectMessage={
            onStartDirectMessage
              ? (member) => {
                  setShowAllPostsScreen(false);
                  setTargetPostId(null);
                  onStartDirectMessage(member);
                  onClose();
                }
              : undefined
          }
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
        />
      )}

      {/* Communities & Connections Network Sheet */}
      {networkSheetTab && (
        <ProfileNetworkSheet
          isOpen={!!networkSheetTab}
          onClose={() => setNetworkSheetTab(null)}
          initialTab={networkSheetTab}
          profileName={profile.name}
          profileId={profile.id}
          communitiesCount={profile.communitiesCount}
          connectionsCount={profile.connectionsCount}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          isOwnProfile={isCurrentUserProfile}
          zIndexClass={networkSheetZIndexClass}
          onMessageUser={
            onStartDirectMessage
              ? (user) => {
                  setNetworkSheetTab(null);
                  onStartDirectMessage({
                    id: user.id,
                    name: user.name,
                    avatar: user.avatar,
                    role: user.customStatus,
                  });
                  onClose();
                }
              : undefined
          }
          onOpenProfile={(person) => {
            const detail = getMemberProfile(person.id, person.name, person.avatar, person.headline, {
              company: person.company,
              preserveExactAvatar: true,
            });
            setNestedFollowing(false);
            setNestedConnectionProfile(detail);
          }}
        />
      )}

      {/* Nested Profile Modal when clicking a connection inside the Connections list */}
      {nestedConnectionProfile && (() => {
        const nestedPosts = getUserPosts(
          nestedConnectionProfile.id,
          nestedConnectionProfile.name,
          nestedConnectionProfile.avatar,
          nestedConnectionProfile.title,
          {
            bio: nestedConnectionProfile.bio,
            company: nestedConnectionProfile.organization,
            location: nestedConnectionProfile.location,
          }
        );
        const nestedLinkedin =
          nestedConnectionProfile.linkedinUrl ||
          `linkedin.com/in/${nestedConnectionProfile.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
        const nestedGithub =
          nestedConnectionProfile.githubUrl ||
          `github.com/${nestedConnectionProfile.username.replace('@', '')}`;
        const isNestedMe =
          nestedConnectionProfile.id === CURRENT_USER.id ||
          nestedConnectionProfile.id === 'user_jennies';
        const nestedUnified: UnifiedProfileData = {
          id: nestedConnectionProfile.id,
          name: nestedConnectionProfile.name,
          username: nestedConnectionProfile.username,
          avatar: nestedConnectionProfile.avatar,
          coverUrl: nestedConnectionProfile.coverUrl,
          title: nestedConnectionProfile.title,
          bio: nestedConnectionProfile.bio,
          organization: nestedConnectionProfile.organization,
          location: nestedConnectionProfile.location,
          email: nestedConnectionProfile.email,
          linkedinUrl: nestedLinkedin,
          githubUrl: nestedGithub,
          status: nestedConnectionProfile.status || 'online',
          statusLabel: nestedConnectionProfile.statusLabel,
          communitiesCount: nestedConnectionProfile.communitiesCount,
          connectionsCount: nestedConnectionProfile.connectionsCount,
          achievementsCount: nestedConnectionProfile.achievements?.length || 4,
          metrics: {
            honors: nestedConnectionProfile.metrics?.honors || '1st',
            patentsCount:
              nestedConnectionProfile.metrics?.patentsCount ??
              (nestedConnectionProfile.achievements?.length || 4) * 3 + 2,
            contributorRank: nestedConnectionProfile.metrics?.contributorRank || 'Top 1%',
          },
          achievements: (nestedConnectionProfile.achievements || []).map((item, idx) => ({
            id: `${nestedConnectionProfile.id}_ach_${idx}`,
            icon: item.icon,
            title: item.title,
            organization: item.org,
            year: item.year,
            description: item.description,
          })),
          safetyNumber: nestedConnectionProfile.safetyNumber,
        };
        return (
          <UnifiedProfileView
            profile={nestedUnified}
            posts={nestedPosts}
            onClose={() => setNestedConnectionProfile(null)}
            isFollowing={nestedFollowing}
            onToggleFollow={() => setNestedFollowing((prev) => !prev)}
            showFollowButton={!isNestedMe}
            showMessageButton={!isNestedMe && !!onStartDirectMessage}
            onMessage={
              !isNestedMe && onStartDirectMessage
                ? () => {
                    setNestedConnectionProfile(null);
                    setNetworkSheetTab(null);
                    onStartDirectMessage({
                      id: nestedUnified.id,
                      name: nestedUnified.name,
                      avatar: nestedUnified.avatar,
                      role: nestedUnified.title,
                    });
                    onClose();
                  }
                : undefined
            }
            onStartDirectMessage={
              onStartDirectMessage
                ? (member) => {
                    setNestedConnectionProfile(null);
                    setNetworkSheetTab(null);
                    onStartDirectMessage(member);
                    onClose();
                  }
                : undefined
            }
            userPlan={userPlan}
            onUnlockPlan={onUnlockPlan}
            zIndexClass={nestedProfileZIndexClass}
          />
        );
      })()}
    </>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};

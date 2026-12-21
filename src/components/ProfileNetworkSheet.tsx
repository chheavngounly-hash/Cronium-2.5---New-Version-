import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Users,
  Lock,
  ChevronRight,
  Crown,
  UserPlus,
  Check,
  Sparkles,
  Eye,
  EyeOff,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { UserPlan, Community, User } from '../types';
import {
  aiNexusAvatar,
  cosmicOrbitalAvatar,
  bipedalRoboticsAvatar,
  quantumTopologyAvatar,
  gameEngineAvatar,
  alpineExplorersAvatar,
  analogSynthAvatar,
  creativeCanvasAvatar,
  ventureBuildersAvatar,
  roboticsServerAvatar,
  startupServerAvatar,
  researchServerAvatar,
} from '../data/mockData';
import { getUniqueConnectionsForProfile } from '../data/uniqueServerRoster';
import { PremiumUnlockModal } from './PremiumUnlockModal';
import { getProfileBadgeStyle } from '../utils/profileBadge';
import { TapButton } from '../utils/mobileTap';
import { VerificationBadge } from './VerificationBadge';
import { getServerAvatarImageScaleClass } from './ServerAvatar';

interface ProfileNetworkSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'communities' | 'connections';
  profileName: string;
  profileId: string;
  communitiesCount: number;
  connectionsCount: number;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  isOwnProfile?: boolean;
  ownCommunities?: Community[];
  onOpenCommunity?: (community: Community) => void;
  onMessageUser?: (user: User) => void;
  onOpenProfile?: (person: {
    id: string;
    name: string;
    avatar: string;
    headline: string;
    company?: string;
  }) => void;
  zIndexClass?: string;
}

interface NetworkCommunityItem {
  id: string;
  name: string;
  avatar: string;
  category: string;
  membersLabel: string;
  status: string;
  isOnlineStatus: boolean;
  mutualLabel: string;
}

interface NetworkConnectionItem {
  id: string;
  name: string;
  avatar: string;
  headline: string;
  company: string;
  status: string;
  isOnline: boolean;
  mutualLabel: string;
  degree: '1st' | '2nd';
}

const NETWORK_COMMUNITIES_POOL: NetworkCommunityItem[] = [
  {
    id: 'nc_ai_nexus',
    name: 'AI & Machine Learning Hub',
    avatar: aiNexusAvatar,
    category: 'Artificial Intelligence · Systems',
    membersLabel: '842 members',
    status: 'Active · 194 Online',
    isOnlineStatus: true,
    mutualLabel: '19 mutual connections',
  },
  {
    id: 'nc_quantum_topo',
    name: 'Quantum Systems Collective',
    avatar: quantumTopologyAvatar,
    category: 'Quantum Computing · Cryptography',
    membersLabel: '618 members',
    status: 'Verified · 128 Online',
    isOnlineStatus: true,
    mutualLabel: '11 mutual connections',
  },
  {
    id: 'nc_robotics_guild',
    name: 'Autonomous Robotics Guild',
    avatar: bipedalRoboticsAvatar,
    category: 'Robotics · Edge Perception',
    membersLabel: '764 members',
    status: 'Active · 162 Online',
    isOnlineStatus: true,
    mutualLabel: '14 mutual connections',
  },
  {
    id: 'nc_venture_builders',
    name: 'Founders & Venture Builders',
    avatar: ventureBuildersAvatar,
    category: 'Startups · Deep Tech Capital',
    membersLabel: '912 members',
    status: 'Host · Live Discussion',
    isOnlineStatus: true,
    mutualLabel: '27 mutual connections',
  },
  {
    id: 'nc_cosmic_orbital',
    name: 'Beyond Earth Explorers',
    avatar: cosmicOrbitalAvatar,
    category: 'Aerospace · Orbital Telemetry',
    membersLabel: '536 members',
    status: 'Active · 109 Online',
    isOnlineStatus: true,
    mutualLabel: '9 mutual connections',
  },
  {
    id: 'nc_research_fellows',
    name: 'Frontier Research Fellows',
    avatar: researchServerAvatar,
    category: 'Peer Review · Open Science',
    membersLabel: '684 members',
    status: 'Core Member · Active',
    isOnlineStatus: true,
    mutualLabel: '16 mutual connections',
  },
  {
    id: 'nc_startup_founders',
    name: 'Zero-to-One Product Leaders',
    avatar: startupServerAvatar,
    category: 'Product Architecture · Scale',
    membersLabel: '828 members',
    status: 'Active · 174 Online',
    isOnlineStatus: true,
    mutualLabel: '22 mutual connections',
  },
  {
    id: 'nc_creative_canvas',
    name: 'Spatial Design & HCI Lab',
    avatar: creativeCanvasAvatar,
    category: 'Interaction Design · Interfaces',
    membersLabel: '592 members',
    status: 'Verified · 98 Online',
    isOnlineStatus: true,
    mutualLabel: '8 mutual connections',
  },
  {
    id: 'nc_analog_synth',
    name: 'Acoustic DSP & Audio Craft',
    avatar: analogSynthAvatar,
    category: 'Audio Engineering · Signal Lab',
    membersLabel: '418 members',
    status: 'Quiet · 42 Online',
    isOnlineStatus: false,
    mutualLabel: '6 mutual connections',
  },
  {
    id: 'nc_game_engine',
    name: 'Real-Time Simulation Engines',
    avatar: gameEngineAvatar,
    category: 'Graphics · Physics Compute',
    membersLabel: '746 members',
    status: 'Active · 148 Online',
    isOnlineStatus: true,
    mutualLabel: '13 mutual connections',
  },
  {
    id: 'nc_alpine_explorers',
    name: 'Executive Alpine & Trail Guild',
    avatar: alpineExplorersAvatar,
    category: 'Endurance · Outdoor Leadership',
    membersLabel: '384 members',
    status: 'Weekend Sync · 61 Online',
    isOnlineStatus: false,
    mutualLabel: '5 mutual connections',
  },
  {
    id: 'nc_robotics_core',
    name: 'Hardware Enclave & Silicon Core',
    avatar: roboticsServerAvatar,
    category: 'Semiconductors · Security',
    membersLabel: '654 members',
    status: 'Verified · 115 Online',
    isOnlineStatus: true,
    mutualLabel: '12 mutual connections',
  },
  {
    id: 'nc_bio_compute',
    name: 'Computational Biology Circle',
    avatar: researchServerAvatar,
    category: 'Protein Folding · Genomics',
    membersLabel: '472 members',
    status: 'Active · 89 Online',
    isOnlineStatus: true,
    mutualLabel: '10 mutual connections',
  },
  {
    id: 'nc_zk_protocols',
    name: 'Zero-Knowledge & Mesh Core',
    avatar: quantumTopologyAvatar,
    category: 'Cryptography · Formal Proofs',
    membersLabel: '528 members',
    status: 'Verified · 112 Online',
    isOnlineStatus: true,
    mutualLabel: '15 mutual connections',
  },
  {
    id: 'nc_climate_grids',
    name: 'Grid-Scale CleanTech Lab',
    avatar: alpineExplorersAvatar,
    category: 'Microgrids · Storage Systems',
    membersLabel: '496 members',
    status: 'Active · 84 Online',
    isOnlineStatus: true,
    mutualLabel: '7 mutual connections',
  },
  {
    id: 'nc_rust_systems',
    name: 'Deterministic Systems Guild',
    avatar: aiNexusAvatar,
    category: 'Compilers · Embedded Rust',
    membersLabel: '712 members',
    status: 'Active · 156 Online',
    isOnlineStatus: true,
    mutualLabel: '18 mutual connections',
  },
  {
    id: 'nc_indie_shaders',
    name: 'Procedural Graphics Collective',
    avatar: creativeCanvasAvatar,
    category: 'WebGPU · Real-Time Shaders',
    membersLabel: '364 members',
    status: 'Active · 74 Online',
    isOnlineStatus: true,
    mutualLabel: '9 mutual connections',
  },
  {
    id: 'nc_orbital_comms',
    name: 'Deep Space Telemetry Network',
    avatar: cosmicOrbitalAvatar,
    category: 'RF Links · Constellation Ops',
    membersLabel: '294 members',
    status: 'Quiet · 38 Online',
    isOnlineStatus: false,
    mutualLabel: '6 mutual connections',
  },
];

function computeHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// Clear any legacy persisted privacy setting and keep session-only in-memory state
try {
  localStorage.removeItem('cronium_profile_privacy_v1');
} catch {
  // ignore
}

const sessionPrivacyStore: {
  hideCommunitiesEnabled: boolean;
  hideConnectionsEnabled: boolean;
  hiddenCommunityIds: string[];
  hiddenConnectionIds: string[];
} = {
  hideCommunitiesEnabled: false,
  hideConnectionsEnabled: false,
  hiddenCommunityIds: [],
  hiddenConnectionIds: [],
};

export const ProfileNetworkSheet: React.FC<ProfileNetworkSheetProps> = ({
  isOpen,
  onClose,
  initialTab,
  profileName,
  profileId,
  communitiesCount,
  connectionsCount,
  userPlan = 'free',
  onUnlockPlan,
  isOwnProfile = false,
  ownCommunities,
  onOpenCommunity,
  onMessageUser,
  onOpenProfile,
  zIndexClass = 'z-[60]',
}) => {
  const [activeTab, setActiveTab] = useState<'communities' | 'connections'>(initialTab);
  const [followedIds, setFollowedIds] = useState<Set<string>>(new Set());
  const [requestedCommunityIds, setRequestedCommunityIds] = useState<Set<string>>(new Set());
  const [offerPreview, setOfferPreview] = useState<{
    name: string;
    status: string;
    avatar: string;
    kind: 'community' | 'connection';
  } | null>(null);
  const [showSubscriptionsModal, setShowSubscriptionsModal] = useState(false);
  const [unlockSource, setUnlockSource] = useState<'community' | 'connection' | null>(null);
  const [localUnlockedPlan, setLocalUnlockedPlan] = useState<UserPlan | null>(null);
  const [privacyOfferTab, setPrivacyOfferTab] = useState<'communities' | 'connections' | null>(null);
  const [pendingPrivacyToggle, setPendingPrivacyToggle] = useState<'communities' | 'connections' | null>(null);
  const [privacyPickerTab, setPrivacyPickerTab] = useState<'communities' | 'connections' | null>(null);
  const [pickerNotice, setPickerNotice] = useState<string | null>(null);
  const [listPrivacyNotice, setListPrivacyNotice] = useState<string | null>(null);
  const [privacySettings, setPrivacySettings] = useState<{
    hideCommunitiesEnabled: boolean;
    hideConnectionsEnabled: boolean;
    hiddenCommunityIds: string[];
    hiddenConnectionIds: string[];
  }>(() => ({
    hideCommunitiesEnabled: sessionPrivacyStore.hideCommunitiesEnabled,
    hideConnectionsEnabled: sessionPrivacyStore.hideConnectionsEnabled,
    hiddenCommunityIds: [...sessionPrivacyStore.hiddenCommunityIds],
    hiddenConnectionIds: [...sessionPrivacyStore.hiddenConnectionIds],
  }));

  const updatePrivacySettings = (next: {
    hideCommunitiesEnabled: boolean;
    hideConnectionsEnabled: boolean;
    hiddenCommunityIds: string[];
    hiddenConnectionIds: string[];
  }) => {
    sessionPrivacyStore.hideCommunitiesEnabled = next.hideCommunitiesEnabled;
    sessionPrivacyStore.hideConnectionsEnabled = next.hideConnectionsEnabled;
    sessionPrivacyStore.hiddenCommunityIds = [...next.hiddenCommunityIds];
    sessionPrivacyStore.hiddenConnectionIds = [...next.hiddenConnectionIds];
    setPrivacySettings(next);
  };

  useEffect(() => {
    setLocalUnlockedPlan(null);
  }, [userPlan]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setOfferPreview(null);
      setShowSubscriptionsModal(false);
      setUnlockSource(null);
      setPrivacyOfferTab(null);
      setPendingPrivacyToggle(null);
      setPrivacyPickerTab(null);
      setPickerNotice(null);
      setListPrivacyNotice(null);
    }
  }, [isOpen, initialTab, profileId]);

  const hash = useMemo(() => computeHash(`${profileId}::${profileName}`), [profileId, profileName]);

  const communitiesList = useMemo<NetworkCommunityItem[]>(() => {
    if (isOwnProfile && ownCommunities) {
      return ownCommunities
        .filter((c) => c.joined)
        .map((c) => {
          const rawTotal = c.totalMembers || c.membersCount || 486;
          const total =
            rawTotal >= 1000
              ? 420 + (computeHash(c.id || c.name) % 520)
              : rawTotal;
          const rawOnline = c.onlineCount || c.activeMembers || 48;
          const online = Math.min(rawOnline, Math.max(12, total - 15));
          const membersLabel = `${total} members`;
          return {
            id: c.id,
            name: c.name,
            avatar: c.avatar,
            category: c.category || c.tags?.slice(0, 2).join(' · ') || 'Verified Community',
            membersLabel,
            status: `Active · ${online} Online`,
            isOnlineStatus: true,
            mutualLabel: 'Joined member',
          };
        });
    }

    const count = Math.max(6, Math.min(9, communitiesCount || 9));
    const shuffled = [...NETWORK_COMMUNITIES_POOL];
    let s = hash || 1;
    for (let i = shuffled.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  }, [isOwnProfile, ownCommunities, hash, communitiesCount]);

  const connectionsList = useMemo<NetworkConnectionItem[]>(() => {
    const uniquePeers = getUniqueConnectionsForProfile(profileId, profileName, 12);
    return uniquePeers.map((peer, idx) => {
      const isOnline = peer.status === 'online';
      const statusText = isOnline
        ? 'Online'
        : peer.status === 'away'
        ? 'Just Away'
        : 'Offline';
      const mutualCount = 7 + ((hash + idx * 7) % 29);
      return {
        id: peer.id,
        name: peer.name,
        avatar: peer.avatar,
        headline: peer.headline,
        company: peer.company,
        status: statusText,
        isOnline,
        mutualLabel: `${mutualCount} mutual connections`,
        degree: idx < 4 ? '1st' : '2nd',
      };
    });
  }, [hash, profileId, profileName]);

  if (!isOpen) return null;

  const effectivePlan = localUnlockedPlan ?? userPlan;
  const isFreePlan = effectivePlan === 'free';
  const isJenniesProfile =
    isOwnProfile ||
    profileId === 'user_jennies' ||
    profileName.trim().toLowerCase() === 'jennies vance';
  const communitiesBlurStart = Math.max(1, Math.ceil((communitiesList.length * 2) / 3));
  const connectionsBlurStart = Math.max(1, Math.ceil((connectionsList.length * 2) / 3));

  const openUnlockSubscriptions = (kind: 'community' | 'connection') => {
    setOfferPreview(null);
    setPendingPrivacyToggle(null);
    setPrivacyOfferTab(null);
    setUnlockSource(kind);
    setShowSubscriptionsModal(true);
  };

  const toggleFollow = (id: string) => {
    setFollowedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleRequestCommunity = (id: string) => {
    setRequestedCommunityIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isCommunitiesHideMode =
    isOwnProfile && !isFreePlan && privacySettings.hideCommunitiesEnabled;
  const isConnectionsHideMode =
    isOwnProfile && !isFreePlan && privacySettings.hideConnectionsEnabled;

  const toggleInlineCommunityHide = (communityId: string) => {
    const currentHidden = privacySettings.hiddenCommunityIds.filter((id) =>
      communitiesList.some((c) => c.id === id)
    );
    const isAlreadyHidden = currentHidden.includes(communityId);
    const maxHidden = Math.max(0, communitiesList.length - 1);

    if (isAlreadyHidden) {
      setListPrivacyNotice(null);
      updatePrivacySettings({
        ...privacySettings,
        hiddenCommunityIds: currentHidden.filter((id) => id !== communityId),
      });
    } else if (currentHidden.length >= maxHidden) {
      setListPrivacyNotice(
        'At least 1 community must stay visible — you cannot hide all of them.'
      );
    } else {
      setListPrivacyNotice(null);
      updatePrivacySettings({
        ...privacySettings,
        hiddenCommunityIds: [...currentHidden, communityId],
      });
    }
  };

  const toggleInlineConnectionHide = (connectionId: string) => {
    const currentHidden = privacySettings.hiddenConnectionIds.filter((id) =>
      connectionsList.some((p) => p.id === id)
    );
    const isAlreadyHidden = currentHidden.includes(connectionId);
    const maxHidden = Math.max(0, connectionsList.length - 1);

    if (isAlreadyHidden) {
      setListPrivacyNotice(null);
      updatePrivacySettings({
        ...privacySettings,
        hiddenConnectionIds: currentHidden.filter((id) => id !== connectionId),
      });
    } else if (currentHidden.length >= maxHidden) {
      setListPrivacyNotice(
        'At least 1 connection must stay visible — you cannot hide all of them.'
      );
    } else {
      setListPrivacyNotice(null);
      updatePrivacySettings({
        ...privacySettings,
        hiddenConnectionIds: [...currentHidden, connectionId],
      });
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-3 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150`}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <div
          className="w-full max-w-[436px] bg-white dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 max-h-[min(85dvh,736px)] flex flex-col overflow-hidden text-left"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
            <div className="px-4 py-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <TapButton
                  onAction={onClose}
                  className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Back to profile"
                >
                  <ArrowLeft className="w-4 h-4" />
                </TapButton>
                <div className="min-w-0">
                  <h3 className="text-[17px] font-extrabold text-slate-900 dark:text-white font-display leading-tight truncate">
                    {profileName}
                  </h3>
                  <p className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
                    {activeTab === 'communities'
                      ? `${communitiesCount} Verified Communities`
                      : `${connectionsCount.toLocaleString()} Network Connections`}
                  </p>
                </div>
              </div>
            </div>

            {/* LinkedIn-style Tab Switcher */}
            <div className="grid grid-cols-2 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setListPrivacyNotice(null);
                  setActiveTab('communities');
                }}
                className={`py-3.5 px-3 text-[15px] font-bold transition-colors relative cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'communities'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span>Communities</span>
                <span className="text-[13.5px] font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                  ({communitiesCount})
                </span>
                {activeTab === 'communities' && (
                  <span className="absolute bottom-0 inset-x-5 h-[2.5px] rounded-full bg-emerald-600 dark:bg-emerald-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setListPrivacyNotice(null);
                  setActiveTab('connections');
                }}
                className={`py-3.5 px-3 text-[15px] font-bold transition-colors relative cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'connections'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span>Connections</span>
                <span className="text-[13.5px] font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                  ({connectionsCount.toLocaleString()})
                </span>
                {activeTab === 'connections' && (
                  <span className="absolute bottom-0 inset-x-5 h-[2.5px] rounded-full bg-emerald-600 dark:bg-emerald-400" />
                )}
              </button>
            </div>
          </div>

          {/* Scrollable LinkedIn-style List */}
          <div className="flex-1 overflow-y-auto no-scrollbar px-2.5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col">
            {listPrivacyNotice && (
              <div className="mb-2.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 text-[12px] font-semibold text-amber-800 dark:text-amber-300 leading-snug shrink-0">
                {listPrivacyNotice}
              </div>
            )}
            <div className="space-y-2.5 shrink-0 w-full">
            {activeTab === 'communities' ? (
              communitiesList.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-1.5">
                  <p className="text-[13.5px] font-bold text-slate-700 dark:text-slate-200">
                    No communities joined yet
                  </p>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400">
                    Join matched nests on Home to see your active communities here.
                  </p>
                </div>
              ) : (
                communitiesList.map((community, idx) => {
                  const isBlurred = !isJenniesProfile && isFreePlan && idx >= communitiesBlurStart;
                  const isRequested = requestedCommunityIds.has(community.id);
                  const isHiddenFromOthers =
                    isOwnProfile &&
                    !isFreePlan &&
                    privacySettings.hideCommunitiesEnabled &&
                    privacySettings.hiddenCommunityIds.includes(community.id);

                  const matchedOwnCommunity =
                    isOwnProfile && ownCommunities
                      ? ownCommunities.find(
                          (c) =>
                            c.id === community.id ||
                            c.name.trim().toLowerCase() === community.name.trim().toLowerCase()
                        )
                      : undefined;
                  const canOpenOwnNest = Boolean(
                    isOwnProfile &&
                      !isBlurred &&
                      !isCommunitiesHideMode &&
                      matchedOwnCommunity &&
                      onOpenCommunity
                  );

                  const handleOpenOwnNest = () => {
                    if (matchedOwnCommunity && onOpenCommunity) {
                      onClose();
                      onOpenCommunity(matchedOwnCommunity);
                    }
                  };

                  const isCardInteractive = isBlurred || isCommunitiesHideMode || canOpenOwnNest;

                  return (
                    <div
                      key={community.id}
                      onClick={(e) => {
                        if (isBlurred) {
                          e.stopPropagation();
                          openUnlockSubscriptions('community');
                          return;
                        }
                        if (isCommunitiesHideMode) {
                          e.stopPropagation();
                          toggleInlineCommunityHide(community.id);
                          return;
                        }
                        if (canOpenOwnNest) {
                          handleOpenOwnNest();
                        }
                      }}
                      className={`py-2.5 px-3 rounded-2xl border flex items-center justify-between gap-3 transition-colors bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 ${
                        isCardInteractive
                          ? 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 active:scale-[0.99]'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {/* Community Avatar — blurred in bottom 1/3 */}
                        <button
                          type="button"
                          onClick={(e) => {
                            if (isBlurred) {
                              e.stopPropagation();
                              openUnlockSubscriptions('community');
                              return;
                            }
                            if (isCommunitiesHideMode) {
                              e.stopPropagation();
                              toggleInlineCommunityHide(community.id);
                              return;
                            }
                            if (canOpenOwnNest) {
                              e.stopPropagation();
                              handleOpenOwnNest();
                            }
                          }}
                          className={`relative w-12 h-12 rounded-[10px] overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0 ${
                            isCardInteractive ? 'cursor-pointer group' : 'cursor-default'
                          }`}
                          aria-label={
                            isBlurred
                              ? `Unlock ${community.name} details`
                              : isCommunitiesHideMode
                              ? isHiddenFromOthers
                                ? `Show ${community.name} on profile`
                                : `Hide ${community.name} from profile`
                              : canOpenOwnNest
                              ? `Open ${community.name} nest`
                              : community.name
                          }
                        >
                          <img
                            src={community.avatar}
                            alt={community.name}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover transition-transform ${
                              isBlurred
                                ? 'blur-[6px] scale-110 select-none'
                                : `${getServerAvatarImageScaleClass(community.avatar, 'rounded')} ${
                                    isHiddenFromOthers ? 'opacity-65' : ''
                                  }`
                            }`}
                          />
                          {isBlurred && (
                            <div className="absolute inset-0 bg-slate-950/25 flex items-center justify-center">
                              <Lock className="w-4 h-4 text-white drop-shadow-xs" />
                            </div>
                          )}
                          {isHiddenFromOthers && (
                            <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                              <EyeOff className="w-4 h-4 text-white drop-shadow-xs" />
                            </div>
                          )}
                        </button>

                        {/* Details — blurred in bottom 1/3 for non-Jennies profiles */}
                        <div className={`min-w-0 flex-1 ${isBlurred ? 'blur-[5px] select-none pointer-events-none opacity-80' : ''}`}>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                              {community.name}
                            </h4>
                            {(() => {
                              const badge = getProfileBadgeStyle(community.name);
                              return (
                                <VerificationBadge tier={badge.tier} size={16} title={badge.title} />
                              );
                            })()}
                          </div>

                          {/* Status — ALWAYS visible and crisp */}
                          <p
                            className={`text-[12px] font-semibold mt-0.5 truncate ${
                              community.isOnlineStatus
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {community.status}
                          </p>

                          {/* Server Category & Member Count — ALWAYS visible and crisp */}
                          <div className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            <span className="truncate">{community.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="shrink-0 tabular-nums">{community.membersLabel}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Action */}
                      {isBlurred ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openUnlockSubscriptions('community');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 text-[12px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Unlock</span>
                        </button>
                      ) : isCommunitiesHideMode ? (
                        <div
                          className={`px-2.5 py-1 rounded-xl text-[12px] font-bold flex items-center gap-1 shrink-0 ${
                            isHiddenFromOthers
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isHiddenFromOthers ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hidden</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Visible</span>
                            </>
                          )}
                        </div>
                      ) : isOwnProfile ? null : (
                        <button
                          type="button"
                          onClick={() => toggleRequestCommunity(community.id)}
                          className={`px-3 py-1.5 rounded-xl text-[12px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                            isRequested
                              ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 border border-slate-200/80 dark:border-slate-800'
                              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                          }`}
                        >
                          {isRequested ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 stroke-[2.4]" />
                              <span>Requested</span>
                            </>
                          ) : (
                            <span>Request</span>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })
              )
            ) : (
              connectionsList.map((person, idx) => {
                const isBlurred = !isJenniesProfile && isFreePlan && idx >= connectionsBlurStart;
                const isFollowing = followedIds.has(person.id);
                const isHiddenFromOthers =
                  isOwnProfile &&
                  !isFreePlan &&
                  privacySettings.hideConnectionsEnabled &&
                  privacySettings.hiddenConnectionIds.includes(person.id);

                const canOpenConnectionProfile = Boolean(
                  !isBlurred && !isConnectionsHideMode && onOpenProfile
                );
                const isConnectionCardInteractive =
                  isBlurred || isConnectionsHideMode || canOpenConnectionProfile;

                return (
                  <div
                    key={person.id}
                    onClick={(e) => {
                      if (isBlurred) {
                        e.stopPropagation();
                        openUnlockSubscriptions('connection');
                      } else if (isConnectionsHideMode) {
                        e.stopPropagation();
                        toggleInlineConnectionHide(person.id);
                      } else if (canOpenConnectionProfile && onOpenProfile) {
                        onOpenProfile({
                          id: person.id,
                          name: person.name,
                          avatar: person.avatar,
                          headline: person.headline,
                          company: person.company,
                        });
                      }
                    }}
                    className={`py-2.5 px-3 rounded-2xl border flex items-center justify-between gap-3 transition-all bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 ${
                      isConnectionCardInteractive
                        ? 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Portrait Image — blurred in bottom 1/3 */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isBlurred) {
                            openUnlockSubscriptions('connection');
                          } else if (isConnectionsHideMode) {
                            toggleInlineConnectionHide(person.id);
                          } else if (canOpenConnectionProfile && onOpenProfile) {
                            onOpenProfile({
                              id: person.id,
                              name: person.name,
                              avatar: person.avatar,
                              headline: person.headline,
                              company: person.company,
                            });
                          }
                        }}
                        className={`relative w-12 h-12 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0 transition-shadow ${
                          isBlurred || isConnectionsHideMode
                            ? 'cursor-pointer'
                            : canOpenConnectionProfile
                            ? 'cursor-pointer hover:ring-2 hover:ring-indigo-400'
                            : 'cursor-default'
                        }`}
                        aria-label={
                          isBlurred
                            ? `Unlock ${person.name}'s profile`
                            : isConnectionsHideMode
                            ? isHiddenFromOthers
                              ? `Show ${person.name} on profile`
                              : `Hide ${person.name} from profile`
                            : `View ${person.name}'s profile`
                        }
                      >
                        <img
                          src={person.avatar}
                          alt={person.name}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${
                            isBlurred
                              ? 'blur-[6px] scale-110 select-none'
                              : isHiddenFromOthers
                              ? 'opacity-65'
                              : ''
                          }`}
                        />
                        {isBlurred && (
                          <div className="absolute inset-0 bg-slate-950/25 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-white drop-shadow-xs" />
                          </div>
                        )}
                        {isHiddenFromOthers && (
                          <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                            <EyeOff className="w-4 h-4 text-white drop-shadow-xs" />
                          </div>
                        )}
                      </button>

                      {/* Details — blurred in bottom 1/3 for non-Jennies profiles */}
                      <div className={`min-w-0 flex-1 ${isBlurred ? 'blur-[5px] select-none pointer-events-none opacity-80' : ''}`}>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                            {person.name}
                          </h4>
                          {(() => {
                            const badge = getProfileBadgeStyle(person.name);
                            return (
                              <VerificationBadge tier={badge.tier} size={16} title={badge.title} />
                            );
                          })()}
                          <span className="text-[11.5px] font-medium text-slate-400 shrink-0">
                            · {person.degree}
                          </span>
                        </div>

                        {/* Status — ALWAYS visible and crisp */}
                        <p
                          className={`text-[12px] font-semibold mt-0.5 truncate ${
                            person.isOnline
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {person.status}
                        </p>

                        {/* Role / Professional Status — ALWAYS visible and crisp */}
                        <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {person.headline}
                        </p>
                      </div>
                    </div>

                    {/* Right Action */}
                    {isBlurred ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openUnlockSubscriptions('connection');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 text-[12px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Unlock</span>
                      </button>
                    ) : isConnectionsHideMode ? (
                      <div
                        className={`px-2.5 py-1 rounded-xl text-[12px] font-bold flex items-center gap-1 shrink-0 ${
                          isHiddenFromOthers
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isHiddenFromOthers ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hidden</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visible</span>
                          </>
                        )}
                      </div>
                    ) : isOwnProfile ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const targetUser: User = {
                            id: person.id,
                            name: person.name,
                            avatar: person.avatar,
                            status: person.isOnline ? 'online' : 'away',
                            customStatus: person.headline,
                            bio: `${person.headline} · ${person.company}`,
                          };
                          onClose();
                          onMessageUser?.(targetUser);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-[12px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all shadow-xs active:scale-95"
                        title={`Message ${person.name}`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFollow(person.id);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-[12px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                          isFollowing
                            ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 border border-slate-200/80 dark:border-slate-800'
                            : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 stroke-[2.4]" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                            <span>Follow</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })
            )}
            </div>

            {/* Own Profile Privacy Control & "$0 this month" Subscription Bar — scrolls naturally at the bottom of the list */}
            {isOwnProfile && (
              <div className="mt-auto pt-4 space-y-2.5 shrink-0 w-full">
                {(() => {
                  const isCommTab = activeTab === 'communities';
                  const validHiddenCommIds = privacySettings.hiddenCommunityIds.filter((id) =>
                    communitiesList.some((c) => c.id === id)
                  );
                  const validHiddenConnIds = privacySettings.hiddenConnectionIds.filter((id) =>
                    connectionsList.some((p) => p.id === id)
                  );
                  const activeHiddenCount = isCommTab
                    ? privacySettings.hideCommunitiesEnabled
                      ? validHiddenCommIds.length
                      : 0
                    : privacySettings.hideConnectionsEnabled
                    ? validHiddenConnIds.length
                    : 0;
                  const isPrivacyActive =
                    !isFreePlan &&
                    (isCommTab
                      ? privacySettings.hideCommunitiesEnabled
                      : privacySettings.hideConnectionsEnabled);

                  const handleOpenSelectivePicker = () => {
                    if (isFreePlan) {
                      if (isCommTab) {
                        setPendingPrivacyToggle('communities');
                        setPrivacyOfferTab('communities');
                      } else {
                        setPendingPrivacyToggle('connections');
                        setShowSubscriptionsModal(true);
                      }
                      return;
                    }
                    setListPrivacyNotice(null);
                    setPickerNotice(null);
                    setPrivacyPickerTab(isCommTab ? 'communities' : 'connections');
                  };

                  const handleToggleSwitch = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    if (isFreePlan) {
                      if (isCommTab) {
                        setPendingPrivacyToggle('communities');
                        setPrivacyOfferTab('communities');
                      } else {
                        setPendingPrivacyToggle('connections');
                        setShowSubscriptionsModal(true);
                      }
                      return;
                    }
                    setListPrivacyNotice(null);
                    if (isCommTab) {
                      updatePrivacySettings({
                        ...privacySettings,
                        hideCommunitiesEnabled: !privacySettings.hideCommunitiesEnabled,
                      });
                    } else {
                      updatePrivacySettings({
                        ...privacySettings,
                        hideConnectionsEnabled: !privacySettings.hideConnectionsEnabled,
                      });
                    }
                  };

                  return (
                    <>
                      <div
                        onClick={handleOpenSelectivePicker}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleOpenSelectivePicker();
                          }
                        }}
                        className="w-full min-h-[72px] px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-9 h-9 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                            <EyeOff className="w-[18px] h-[18px] stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {isCommTab ? 'Hide my communities' : 'Hide my connections'}
                              </span>
                              {isFreePlan ? (
                                <Lock className="w-3 h-3 text-[#5A6577] dark:text-slate-400 shrink-0" />
                              ) : isPrivacyActive && activeHiddenCount > 0 ? (
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                                  · {activeHiddenCount} hidden
                                </span>
                              ) : null}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                              {isFreePlan
                                ? isCommTab
                                  ? 'Subscribe to hide communities · At least 1 stays visible'
                                  : 'Subscribe to hide connections · At least 1 stays visible'
                                : isPrivacyActive
                                ? isCommTab
                                  ? activeHiddenCount > 0
                                    ? `${activeHiddenCount} selected ${activeHiddenCount === 1 ? 'community' : 'communities'} hidden · At least 1 stays visible`
                                    : 'Tap communities above to hide · At least 1 stays visible'
                                  : activeHiddenCount > 0
                                  ? `${activeHiddenCount} selected ${activeHiddenCount === 1 ? 'connection' : 'connections'} hidden · At least 1 stays visible`
                                  : 'Tap connections above to hide · At least 1 stays visible'
                                : isCommTab
                                ? 'Tap to choose communities to hide · At least 1 stays visible'
                                : 'Tap to choose connections to hide · At least 1 stays visible'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {/* Toggle Switch */}
                          <button
                            type="button"
                            onClick={handleToggleSwitch}
                            aria-label={isCommTab ? 'Toggle hide selected communities' : 'Toggle hide selected connections'}
                            className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center cursor-pointer ${
                              isPrivacyActive
                                ? 'bg-emerald-500 justify-end'
                                : 'bg-slate-300 dark:bg-slate-700 justify-start'
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* First Month Free ($0) Interface triggered when clicking blurred items */}
      {offerPreview && !showSubscriptionsModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[180] flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={(e) => {
            e.stopPropagation();
            setOfferPreview(null);
          }}
        >
          <div
            className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setOfferPreview(null)}
                  className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Back to list"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white font-display truncate">
                    Unlock Full Network Access
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Complimentary introductory access
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {/* Locked Preview Context */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
                <div
                  className={`relative w-12 h-12 overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0 ${
                    offerPreview.kind === 'community' ? 'rounded-[10px]' : 'rounded-full'
                  }`}
                >
                  <img
                    src={offerPreview.avatar}
                    alt={offerPreview.name}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover blur-[5px] ${
                      offerPreview.kind === 'community'
                        ? getServerAvatarImageScaleClass(offerPreview.avatar, 'rounded') || 'scale-110'
                        : 'scale-110'
                    }`}
                  />
                  <div className="absolute inset-0 bg-indigo-950/30 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white block truncate">
                    {offerPreview.name}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block truncate">
                    {offerPreview.status}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                    Full {offerPreview.kind === 'community' ? 'community details' : 'connection profile'} available with membership
                  </span>
                </div>
              </div>

              {/* Hero Intro */}
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-amber-500 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/25">
                  <Crown className="w-6 h-6" />
                </div>
                <h2 className="text-[19px] font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                  See Every Community &amp; Connection
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                  Reveal hidden communities, mutual connections, and complete executive profiles across the Cronium network.
                </p>
              </div>

              {/* Clickable Statement Bar: "Your first month is on us — $0" -> loads Subscriptions */}
              <button
                type="button"
                onClick={() => setShowSubscriptionsModal(true)}
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:from-indigo-700 hover:via-violet-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-600/25 flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer text-left group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[15px] font-extrabold tracking-tight block leading-snug">
                      Your first month is on us — $0
                    </span>
                    <span className="text-[11px] text-indigo-100 font-medium block mt-0.5">
                      Tap to compare subscription plans &amp; start free
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-white/90 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>

              {/* Concise Value Points */}
              <div className="space-y-2.5 pt-1 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>Unblur all communities &amp; connections on every profile</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Boost impressions and see who views your profile</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Cancel anytime before renewal · $0 due today</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOfferPreview(null)}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selective Hide Picker Modal (Unlocked Subscribers: choose specific connections or communities to hide, never all) */}
      {isOwnProfile && !isFreePlan && privacyPickerTab && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[185] flex items-center justify-center p-3 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={(e) => {
            e.stopPropagation();
            setPrivacyPickerTab(null);
          }}
        >
          <div
            className="w-full max-w-[436px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 max-h-[86dvh] flex flex-col overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Picker Header */}
            <div className="px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setPrivacyPickerTab(null)}
                className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Back from selective hide picker"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="w-9 h-9 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                <EyeOff className="w-[18px] h-[18px] stroke-[2]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[17px] font-extrabold text-slate-900 dark:text-white font-display leading-tight truncate">
                  Select Who to Hide
                </h3>
                <p className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  Hide selected items only
                </p>
              </div>
            </div>

            {/* Tab Switcher inside Selective Picker */}
            <div className="grid grid-cols-2 border-b border-slate-200/80 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
              <button
                type="button"
                onClick={() => {
                  setPickerNotice(null);
                  setPrivacyPickerTab('communities');
                }}
                className={`py-3.5 px-2 text-[14.5px] font-bold transition-colors relative cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                  privacyPickerTab === 'communities'
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span>Communities</span>
                <span className="text-[12.5px] font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                  ({privacySettings.hiddenCommunityIds.filter((id) => communitiesList.some((c) => c.id === id)).length} hidden)
                </span>
                {privacyPickerTab === 'communities' && (
                  <span className="absolute bottom-0 inset-x-5 h-[2.5px] rounded-full bg-indigo-600 dark:bg-indigo-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPickerNotice(null);
                  setPrivacyPickerTab('connections');
                }}
                className={`py-3.5 px-2 text-[14.5px] font-bold transition-colors relative cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                  privacyPickerTab === 'connections'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span>Connections</span>
                <span className="text-[12.5px] font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                  ({privacySettings.hiddenConnectionIds.filter((id) => connectionsList.some((p) => p.id === id)).length} hidden)
                </span>
                {privacyPickerTab === 'connections' && (
                  <span className="absolute bottom-0 inset-x-5 h-[2.5px] rounded-full bg-emerald-600 dark:bg-emerald-400" />
                )}
              </button>
            </div>

            {/* Notice / Rule Banner */}
            <div className="px-4 pt-3 shrink-0">
              {pickerNotice ? (
                <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 text-[12.5px] font-semibold text-amber-800 dark:text-amber-300 leading-snug">
                  {pickerNotice}
                </div>
              ) : (
                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  {privacyPickerTab === 'communities'
                    ? `Select communities to hide (up to ${Math.max(0, communitiesList.length - 1)} / ${communitiesList.length}).`
                    : `Select connections to hide (up to ${Math.max(0, connectionsList.length - 1)} / ${connectionsList.length}).`}
                </p>
              )}
            </div>

            {/* Scrollable Selectable Items */}
            <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-2.5">
              {privacyPickerTab === 'communities' ? (
                communitiesList.length <= 1 ? (
                  <div className="py-8 px-4 text-center space-y-1.5">
                    <p className="text-[14px] font-bold text-slate-800 dark:text-slate-100">
                      {communitiesList.length === 0
                        ? 'No communities joined yet'
                        : 'At least 1 community must stay visible'}
                    </p>
                    <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {communitiesList.length === 0
                        ? 'Join nests on Home first to manage community visibility.'
                        : 'Join at least 2 communities to hide selected nests without hiding all of them.'}
                    </p>
                  </div>
                ) : (
                  communitiesList.map((community) => {
                    const currentHidden = privacySettings.hiddenCommunityIds.filter((id) =>
                      communitiesList.some((c) => c.id === id)
                    );
                    const isSelectedHidden = currentHidden.includes(community.id);
                    const maxHidden = Math.max(0, communitiesList.length - 1);
                    const atLimit = !isSelectedHidden && currentHidden.length >= maxHidden;

                    const toggleCommunityHide = () => {
                      if (isSelectedHidden) {
                        setPickerNotice(null);
                        const nextIds = currentHidden.filter((id) => id !== community.id);
                        updatePrivacySettings({
                          ...privacySettings,
                          hiddenCommunityIds: nextIds,
                          hideCommunitiesEnabled: nextIds.length > 0,
                        });
                      } else if (atLimit) {
                        setPickerNotice(
                          'At least 1 community must remain visible to others — you cannot hide all of them.'
                        );
                      } else {
                        setPickerNotice(null);
                        const nextIds = [...currentHidden, community.id];
                        updatePrivacySettings({
                          ...privacySettings,
                          hiddenCommunityIds: nextIds,
                          hideCommunitiesEnabled: true,
                        });
                      }
                    };

                    return (
                      <button
                        key={community.id}
                        type="button"
                        onClick={toggleCommunityHide}
                        className={`w-full py-2.5 px-3 rounded-2xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 ${
                          atLimit
                            ? 'opacity-75'
                            : 'hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="relative w-12 h-12 rounded-[10px] overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0">
                            <img
                              src={community.avatar}
                              alt={community.name}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover ${getServerAvatarImageScaleClass(
                                community.avatar,
                                'rounded'
                              )} ${isSelectedHidden ? 'opacity-65' : ''}`}
                            />
                            {isSelectedHidden && (
                              <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                                <EyeOff className="w-4 h-4 text-white drop-shadow-xs" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <p className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                                {community.name}
                              </p>
                              {(() => {
                                const badge = getProfileBadgeStyle(community.name);
                                return (
                                  <VerificationBadge tier={badge.tier} size={16} title={badge.title} />
                                );
                              })()}
                            </div>
                            <p
                              className={`text-[12px] font-semibold mt-0.5 truncate ${
                                community.isOnlineStatus
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {community.status}
                            </p>
                            <div className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              <span className="truncate">{community.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="shrink-0 tabular-nums">{community.membersLabel}</span>
                            </div>
                          </div>
                        </div>

                        <div
                          className={`px-2.5 py-1 rounded-xl text-[12px] font-bold flex items-center gap-1 shrink-0 ${
                            isSelectedHidden
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isSelectedHidden ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hidden</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Visible</span>
                            </>
                          )}
                        </div>
                      </button>
                    );
                  })
                )
              ) : connectionsList.length <= 1 ? (
                <div className="py-8 px-4 text-center space-y-1.5">
                  <p className="text-[14px] font-bold text-slate-800 dark:text-slate-100">
                    {connectionsList.length === 0
                      ? 'No connections yet'
                      : 'At least 1 connection cannot be hidden'}
                  </p>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {connectionsList.length === 0
                      ? 'Connect with peers first to manage connection visibility.'
                      : 'Add at least 2 connections so you can hide selected peers while keeping at least 1 visible.'}
                  </p>
                </div>
              ) : (
                connectionsList.map((person) => {
                  const currentHidden = privacySettings.hiddenConnectionIds.filter((id) =>
                    connectionsList.some((p) => p.id === id)
                  );
                  const isSelectedHidden = currentHidden.includes(person.id);
                  const maxHidden = Math.max(0, connectionsList.length - 1);
                  const atLimit = !isSelectedHidden && currentHidden.length >= maxHidden;

                  const toggleConnectionHide = () => {
                    if (isSelectedHidden) {
                      setPickerNotice(null);
                      const nextIds = currentHidden.filter((id) => id !== person.id);
                      updatePrivacySettings({
                        ...privacySettings,
                        hiddenConnectionIds: nextIds,
                        hideConnectionsEnabled: nextIds.length > 0,
                      });
                    } else if (atLimit) {
                      setPickerNotice(
                        'At least 1 connection cannot be hidden — keep at least 1 connection visible to others.'
                      );
                    } else {
                      setPickerNotice(null);
                      const nextIds = [...currentHidden, person.id];
                      updatePrivacySettings({
                        ...privacySettings,
                        hiddenConnectionIds: nextIds,
                        hideConnectionsEnabled: true,
                      });
                    }
                  };

                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={toggleConnectionHide}
                      className={`w-full py-2.5 px-3 rounded-2xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 ${
                        atLimit
                          ? 'opacity-75'
                          : 'hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0">
                          <img
                            src={person.avatar}
                            alt={person.name}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${
                              isSelectedHidden ? 'opacity-65' : ''
                            }`}
                          />
                          {isSelectedHidden && (
                            <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                              <EyeOff className="w-4 h-4 text-white drop-shadow-xs" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                              {person.name}
                            </p>
                            {(() => {
                              const badge = getProfileBadgeStyle(person.name);
                              return (
                                <VerificationBadge tier={badge.tier} size={16} title={badge.title} />
                              );
                            })()}
                            <span className="text-[11.5px] font-medium text-slate-400 shrink-0">
                              · {person.degree}
                            </span>
                          </div>
                          <p
                            className={`text-[12px] font-semibold mt-0.5 truncate ${
                              person.isOnline
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {person.status}
                          </p>
                          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {person.headline}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`px-2.5 py-1 rounded-xl text-[12px] font-bold flex items-center gap-1 shrink-0 ${
                          isSelectedHidden
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isSelectedHidden ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hidden</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visible</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Picker Footer */}
            <div className="px-4 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
              <TapButton
                onAction={() => {
                  setPickerNotice(null);
                  if (privacyPickerTab === 'communities') {
                    updatePrivacySettings({
                      ...privacySettings,
                      hiddenCommunityIds: [],
                      hideCommunitiesEnabled: false,
                    });
                  } else {
                    updatePrivacySettings({
                      ...privacySettings,
                      hiddenConnectionIds: [],
                      hideConnectionsEnabled: false,
                    });
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[13.5px] font-bold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Show All
              </TapButton>
              <TapButton
                onAction={() => {
                  setActiveTab(privacyPickerTab);
                  setPrivacyPickerTab(null);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[13.5px] font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer active:scale-[0.98]"
              >
                <Check className="w-4 h-4" />
                <span>Done</span>
              </TapButton>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Subscribe Interface triggered when clicking Hide my connections / communities on Free Plan */}
      {privacyOfferTab && !showSubscriptionsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={privacyOfferTab === 'connections' ? 'Hide my connections subscription' : 'Hide my communities subscription'}
          className="fixed inset-0 z-[180] flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={(e) => {
            e.stopPropagation();
            setPrivacyOfferTab(null);
          }}
        >
          <div
            className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden text-left animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setPrivacyOfferTab(null)}
                  className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Back"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white font-display truncate">
                    {privacyOfferTab === 'connections' ? 'Hide My Connections' : 'Hide My Communities'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Subscriber privacy control
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {/* Hero Icon & Subscribe Message */}
              <div className="text-center space-y-2.5 pt-1">
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-purple-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/25">
                  <EyeOff className="w-6 h-6" />
                  <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow-xs">
                    <Lock className="w-3 h-3 stroke-[2.5]" />
                  </span>
                </div>
                <h2 className="text-[19px] font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                  {privacyOfferTab === 'connections'
                    ? 'Subscribe to Hide Your Connections'
                    : 'Subscribe to Hide Your Communities'}
                </h2>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                  {privacyOfferTab === 'connections'
                    ? 'Control who can see your network. Subscribe to selectively hide specific connections from other profile visitors.'
                    : 'Control which nests appear on your profile. Subscribe to selectively hide specific communities from others.'}
                </p>
              </div>

              {/* Key Privacy Benefits */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <EyeOff className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>
                    {privacyOfferTab === 'connections'
                      ? 'Hide selected connections while keeping your profile active'
                      : 'Hide selected nests while staying active in every channel'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Toggle privacy on or off anytime with instant updates</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Includes full access to all Cronium subscriber perks</span>
                </div>
              </div>

              {/* Clickable CTA Bar: "Try it free for one month" -> opens Subscription Plans */}
              <button
                type="button"
                onClick={() => setShowSubscriptionsModal(true)}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:from-indigo-700 hover:via-violet-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-600/25 flex items-center justify-between gap-3 transition-all active:scale-[0.98] cursor-pointer text-left group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[15px] font-extrabold tracking-tight block leading-snug">
                      Try it free for one month
                    </span>
                    <span className="text-[11px] text-indigo-100 font-medium block mt-0.5">
                      Tap to view subscription plans · Cancel anytime
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-white/90 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setPrivacyOfferTab(null)}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vertical Subscription Plans Modal (exact same modal as Unlock More / Upgrade) */}
      <PremiumUnlockModal
        isOpen={showSubscriptionsModal}
        onClose={() => {
          setShowSubscriptionsModal(false);
          setUnlockSource(null);
          setPrivacyOfferTab(null);
          setOfferPreview(null);
          setPendingPrivacyToggle(null);
        }}
        onUnlock={(plan) => {
          const targetPicker = pendingPrivacyToggle;
          if (plan) {
            setLocalUnlockedPlan(plan);
            onUnlockPlan?.(plan);
            if (plan !== 'free' && targetPicker) {
              setPickerNotice(null);
              setPrivacyPickerTab(targetPicker);
            }
          }
          setShowSubscriptionsModal(false);
          setUnlockSource(null);
          setPrivacyOfferTab(null);
          setOfferPreview(null);
          setPendingPrivacyToggle(null);
        }}
        currentPlan={effectivePlan}
        zIndexClassName="z-[200]"
        bannerNotice={
          pendingPrivacyToggle === 'connections'
            ? {
                title: 'Subscribe to Hide My Connections',
                subtitle:
                  'Choose Hide My Communities & Connections inside Only pay for what you need or a membership plan.',
                focusAddon: 'hideCommunitiesConnections',
              }
            : pendingPrivacyToggle === 'communities'
            ? {
                title: 'Subscribe to Hide My Communities',
                subtitle:
                  'Choose Hide My Communities & Connections inside Only pay for what you need or a membership plan.',
                focusAddon: 'hideCommunitiesConnections',
              }
            : unlockSource === 'community'
            ? {
                title: "Unlock Others' Communities",
                subtitle:
                  'Choose a subscription plan to reveal every community across all profiles.',
              }
            : unlockSource === 'connection'
            ? {
                title: "Unlock Others' Connections",
                subtitle:
                  'Choose a subscription plan to reveal every connection across all profiles.',
              }
            : null
        }
      />
    </>
  );
};

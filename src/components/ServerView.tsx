import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Search,
  UserPlus,
  Check,
  MoreVertical,
  Trash2,
  Star,
  X,
  Settings,
  Globe,
  Lock,
  Copy,
  Link2,
  Hash,
  Users,
  ArrowLeft,
  ArrowRight,
  GitBranch,
} from 'lucide-react';
import { Community, CommunityChannel, Message, ServerMember, User, UserPlan } from '../types';
import { ChatView } from './ChatView';
import { ServerAvatar } from './ServerAvatar';
import { MemberProfileModal } from './MemberProfileModal';
import { getServerMembers, getChannelInitialMessages } from '../utils/serverDomainData';
import { MEMBER_PROFILES, MemberProfileDetail } from '../data/mockMemberProfiles';
import { resolveGenderMatchedAvatar } from '../data/mockData';
import { notificationService } from '../services/notifications';
import { getProfileBadgeStyle } from '../utils/profileBadge';
import { gamificationService } from '../utils/gamificationService';

interface ServerViewProps {
  community: Community;
  onBack: () => void;
  onOpenDirectChat?: (user: User, initialGreeting?: string) => void;
  isOfflineMode?: boolean;
  onToggleJoin?: (communityId: string, community?: Community, forceJoin?: boolean) => void;
  connectedUserIds?: string[];
  onToggleConnect?: (member: ServerMember) => void;
  initialCollapsed?: boolean;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  isActiveView?: boolean;
  onUpdateCommunity?: (communityId: string, updates: Partial<Community>) => void;
  onCloneCommunity?: (clonedCommunity: Community) => void;
}

type MemberFilter = 'all' | 'online' | 'verified' | 'open';

interface ChannelUsageStats {
  timeMs: number;
  messages: number;
  lastUsedAt: number;
}

const sessionChannelUsageByServer: Record<string, Record<string, ChannelUsageStats>> = {};
const sessionLastSelectedChannelByServer: Record<string, string> = {};

const MESSAGE_USAGE_WEIGHT_MS = 5000;

function getServerUsageMap(communityId: string): Record<string, ChannelUsageStats> {
  if (!sessionChannelUsageByServer[communityId]) {
    sessionChannelUsageByServer[communityId] = {};
  }
  return sessionChannelUsageByServer[communityId];
}

function getChannelUsageScore(stats?: ChannelUsageStats): number {
  if (!stats) return 0;
  return stats.timeMs + stats.messages * MESSAGE_USAGE_WEIGHT_MS;
}

export function resetSessionServerChannelUsage() {
  Object.keys(sessionChannelUsageByServer).forEach((k) => {
    delete sessionChannelUsageByServer[k];
  });
  Object.keys(sessionLastSelectedChannelByServer).forEach((k) => {
    delete sessionLastSelectedChannelByServer[k];
  });
}

export const ServerView: React.FC<ServerViewProps> = ({
  community,
  onBack,
  onOpenDirectChat,
  isOfflineMode = false,
  onToggleJoin,
  connectedUserIds = [],
  onToggleConnect,
  initialCollapsed: _initialCollapsed = true,
  userPlan = 'free',
  onUnlockPlan,
  isActiveView = true,
  onUpdateCommunity,
  onCloneCommunity,
}) => {
  // Ensure local-conversation channel is present unless the server was explicitly cloned with custom sections
  const allChannels: CommunityChannel[] = useMemo(() => {
    const list = [...community.channels];
    if (
      !community.preserveExactChannels &&
      !list.some((c) => c.name.toLowerCase().includes('local'))
    ) {
      list.push({
        id: `${community.id}_ch_local`,
        name: 'local-conversation',
        topic: `Local city chapters, regional hubs & member meetups for ${community.name}`,
        type: 'text',
        unreadCount: 2,
      });
    }
    return list;
  }, [community.channels, community.id, community.name, community.preserveExactChannels]);

  const [usageRevision, setUsageRevision] = useState(0);
  const channelStripRef = useRef<HTMLDivElement | null>(null);
  const channelButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prevActiveChannelPosRef = useRef<{ id: string; index: number } | null>(null);

  const orderedTextChannels: CommunityChannel[] = useMemo(() => {
    void usageRevision;
    const textChannels = allChannels.filter((c) => c.type !== 'voice');
    const usageMap = getServerUsageMap(community.id);
    const indexById = new Map(textChannels.map((c, idx) => [c.id, idx]));

    return [...textChannels].sort((a, b) => {
      const scoreDiff =
        getChannelUsageScore(usageMap[b.id]) - getChannelUsageScore(usageMap[a.id]);
      if (scoreDiff !== 0) return scoreDiff;
      return (indexById.get(a.id) ?? 0) - (indexById.get(b.id) ?? 0);
    });
  }, [allChannels, community.id, usageRevision]);

  const [selectedChannel, setSelectedChannel] = useState<CommunityChannel>(() => {
    const lastId = sessionLastSelectedChannelByServer[community.id];
    const matched = lastId ? allChannels.find((c) => c.id === lastId) : undefined;
    if (matched) return matched;
    const usageMap = getServerUsageMap(community.id);
    const textChannels = allChannels.filter((c) => c.type !== 'voice');
    const sorted = [...textChannels].sort(
      (a, b) => getChannelUsageScore(usageMap[b.id]) - getChannelUsageScore(usageMap[a.id])
    );
    return sorted[0] || allChannels[0] || { id: 'default', name: 'general', type: 'text' };
  });
  const [activeTab, setActiveTab] = useState<'chat' | 'members'>('chat');
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [activeServerSettingsSection, setActiveServerSettingsSection] = useState<'clone' | null>(null);
  const [showServerInfoModal, setShowServerInfoModal] = useState(false);
  const [editServerName, setEditServerName] = useState<string>(community.name);
  const [editServerDescription, setEditServerDescription] = useState<string>(
    community.description || ''
  );
  const [copiedServerLink, setCopiedServerLink] = useState(false);
  const [serverInviteQuery, setServerInviteQuery] = useState('');
  const [pendingInviteMembers, setPendingInviteMembers] = useState<ServerMember[]>([]);
  const [recentlyInvitedNames, setRecentlyInvitedNames] = useState<string[]>([]);
  const [cloneServerName, setCloneServerName] = useState<string>(`${community.name} Copy`);
  const [cloneServerDescription, setCloneServerDescription] = useState<string>(
    community.description || ''
  );
  const [selectedCloneChannelIds, setSelectedCloneChannelIds] = useState<string[]>([]);
  const [selectedCloneMemberIds, setSelectedCloneMemberIds] = useState<string[]>([]);
  const [cloneMemberSearch, setCloneMemberSearch] = useState<string>('');
  const [continuousAutoInvite, setContinuousAutoInvite] = useState<boolean>(
    community.continuousAutoInvite ?? true
  );

  useEffect(() => {
    setContinuousAutoInvite(community.continuousAutoInvite ?? true);
  }, [community.id, community.continuousAutoInvite]);

  useEffect(() => {
    setEditServerName(community.name);
    setEditServerDescription(community.description || '');
    setCopiedServerLink(false);
    setServerInviteQuery('');
    setPendingInviteMembers([]);
    setRecentlyInvitedNames([]);
    setActiveServerSettingsSection(null);
  }, [community.id, community.name, community.description]);

  const handleToggleContinuousAutoInvite = () => {
    const nextValue = !continuousAutoInvite;
    setContinuousAutoInvite(nextValue);
    onUpdateCommunity?.(community.id, { continuousAutoInvite: nextValue });
    notificationService.notify({
      id: `group_settings_invite_${community.id}_${Date.now()}`,
      title: nextValue ? 'Continuous Invites Enabled' : 'Continuous Invites Paused',
      body: nextValue
        ? `${community.name} will continue inviting newly matched peers while open to the public.`
        : `Automatic invitations for new matched peers are paused for ${community.name}.`,
      avatar: community.avatar,
      type: 'system',
    });
  };

  // Keep selectedChannel synced when switching to a different community
  useEffect(() => {
    const lastId = sessionLastSelectedChannelByServer[community.id];
    const matched = lastId ? allChannels.find((c) => c.id === lastId) : undefined;
    if (matched) {
      setSelectedChannel(matched);
      return;
    }
    setSelectedChannel(
      orderedTextChannels[0] || allChannels[0] || { id: 'default', name: 'general', type: 'text' }
    );
  }, [community.id, allChannels]);

  // Persist active channel per server across navigation within the session
  useEffect(() => {
    if (selectedChannel?.id) {
      sessionLastSelectedChannelByServer[community.id] = selectedChannel.id;
    }
  }, [community.id, selectedChannel?.id]);

  // Track active time spent per channel so more frequently used sections rise to the front
  useEffect(() => {
    if (!isActiveView || activeTab !== 'chat' || !selectedChannel?.id) return;
    const channelId = selectedChannel.id;
    let lastTick = Date.now();

    const flushElapsed = () => {
      const now = Date.now();
      const delta = now - lastTick;
      lastTick = now;
      if (delta <= 0 || document.visibilityState !== 'visible') return;
      const usageMap = getServerUsageMap(community.id);
      const prev = usageMap[channelId] || { timeMs: 0, messages: 0, lastUsedAt: now };
      usageMap[channelId] = {
        ...prev,
        timeMs: prev.timeMs + delta,
        lastUsedAt: now,
      };
      setUsageRevision((v) => v + 1);
    };

    const intervalId = window.setInterval(flushElapsed, 1000);
    return () => {
      window.clearInterval(intervalId);
      flushElapsed();
    };
  }, [isActiveView, activeTab, community.id, selectedChannel?.id]);

  // Smoothly bring the active channel pill to the front whenever selecting a section or when its rank moves
  useEffect(() => {
    const activeIndex = orderedTextChannels.findIndex((c) => c.id === selectedChannel.id);
    if (activeIndex < 0) return;
    const prev = prevActiveChannelPosRef.current;
    const changed = !prev || prev.id !== selectedChannel.id || prev.index !== activeIndex;
    prevActiveChannelPosRef.current = { id: selectedChannel.id, index: activeIndex };
    if (!changed) return;

    const strip = channelStripRef.current;
    const activeBtn = channelButtonRefs.current[selectedChannel.id];
    if (!strip || !activeBtn) return;

    const targetLeft = activeIndex === 0 ? 0 : Math.max(0, activeBtn.offsetLeft - 14);
    strip.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [orderedTextChannels, selectedChannel.id]);

  const handleChannelMessageSent = useCallback(() => {
    if (!selectedChannel?.id) return;
    const now = Date.now();
    const usageMap = getServerUsageMap(community.id);
    const prev = usageMap[selectedChannel.id] || { timeMs: 0, messages: 0, lastUsedAt: now };
    usageMap[selectedChannel.id] = {
      ...prev,
      messages: prev.messages + 1,
      lastUsedAt: now,
    };
    setUsageRevision((v) => v + 1);
  }, [community.id, selectedChannel?.id]);

  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [memberFilter, setMemberFilter] = useState<MemberFilter>('all');
  const [selectedMemberForProfile, setSelectedMemberForProfile] = useState<ServerMember | null>(null);
  const [quickMessageMember, setQuickMessageMember] = useState<ServerMember | null>(null);
  const [quickMessageText, setQuickMessageText] = useState('');
  const [showServerMenu, setShowServerMenu] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.server-view-menu-container')) {
        setShowServerMenu(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // Retrieve 18 domain-specific verified & community members for this server
  const serverMembers: ServerMember[] = useMemo(() => getServerMembers(community), [community]);

  const channelMessages: Message[] = useMemo(
    () => getChannelInitialMessages(community, selectedChannel, serverMembers),
    [community, selectedChannel, serverMembers]
  );

  const onlineMembersCount = useMemo(
    () => serverMembers.filter((m) => m.status === 'online').length,
    [serverMembers]
  );

  const openServerInfoModal = () => {
    setEditServerName(community.name);
    setEditServerDescription(community.description || '');
    setCopiedServerLink(false);
    setServerInviteQuery('');
    setPendingInviteMembers([]);
    setShowServerInfoModal(true);
  };

  const serverInviteUrl = useMemo(() => {
    const slug = (community.name || community.id)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42);
    return `https://cronium.app/invite/${slug || community.id}`;
  }, [community.id, community.name]);

  const handleCopyServerLink = () => {
    const markCopied = () => {
      setCopiedServerLink(true);
      notificationService.notify({
        id: `server_link_copied_${community.id}_${Date.now()}`,
        title: 'Server Link Copied',
        body: `Invite link for ${community.name} copied to clipboard.`,
        avatar: community.avatar,
        type: 'system',
      });
      window.setTimeout(() => setCopiedServerLink(false), 2200);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(serverInviteUrl).then(markCopied).catch(markCopied);
    } else {
      markCopied();
    }
  };

  const existingMemberKeys = useMemo(() => {
    const keys = new Set<string>();
    serverMembers.forEach((m) => {
      keys.add(m.id.toLowerCase());
      keys.add(m.name.trim().toLowerCase());
    });
    keys.add('user_jennies');
    keys.add('jennies vance');
    return keys;
  }, [serverMembers]);

  const pendingInviteNameKeys = useMemo(
    () => new Set(pendingInviteMembers.map((m) => m.name.trim().toLowerCase())),
    [pendingInviteMembers]
  );

  const crossInterestInviteCandidates = useMemo(() => {
    const q = serverInviteQuery.trim().toLowerCase();
    const seen = new Set<string>();
    const allProfiles = Object.values(MEMBER_PROFILES).filter((profile) => {
      const idKey = profile.id.toLowerCase();
      const nameKey = profile.name.trim().toLowerCase();
      if (existingMemberKeys.has(idKey) || existingMemberKeys.has(nameKey) || seen.has(nameKey)) {
        return false;
      }
      seen.add(nameKey);
      return true;
    });

    if (!q) {
      return allProfiles.slice(0, 6);
    }

    return allProfiles
      .filter(
        (profile) =>
          profile.name.toLowerCase().includes(q) ||
          profile.username.toLowerCase().includes(q) ||
          profile.title.toLowerCase().includes(q) ||
          profile.organization.toLowerCase().includes(q) ||
          profile.email.toLowerCase().includes(q) ||
          profile.recentTopics.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [existingMemberKeys, serverInviteQuery]);

  const profileToServerMember = (profile: MemberProfileDetail): ServerMember => ({
    id: `invited_${profile.id}`,
    name: profile.name,
    avatar: profile.avatar,
    status: profile.status || 'online',
    role: profile.title,
    company: profile.organization,
    headline: `${profile.title} · ${profile.organization}`,
    bio: profile.bio,
    location: profile.location || 'Remote',
    linkedinUrl: profile.linkedinUrl,
    githubUrl: profile.githubUrl,
    skills: profile.recentTopics.slice(0, 4),
    contributionsCount: Math.max(4, profile.achievements.length * 3),
    joinedDate: 'Just invited',
    safetyNumber: profile.safetyNumber,
    verified: true,
    openToConnect: true,
    sharedInterestsCount: 0,
  });

  const handleToggleStageProfile = (profile: MemberProfileDetail) => {
    const nameKey = profile.name.trim().toLowerCase();
    if (existingMemberKeys.has(nameKey)) return;
    setPendingInviteMembers((prev) => {
      const exists = prev.some((m) => m.name.trim().toLowerCase() === nameKey);
      if (exists) {
        return prev.filter((m) => m.name.trim().toLowerCase() !== nameKey);
      }
      return [...prev, profileToServerMember(profile)];
    });
  };

  const handleStageCustomInput = () => {
    const raw = serverInviteQuery.trim();
    if (!raw) return;

    const normalizedRaw = raw.toLowerCase().replace(/^@/, '');
    const exactMatch = Object.values(MEMBER_PROFILES).find(
      (p) =>
        p.name.toLowerCase() === normalizedRaw ||
        p.username.toLowerCase().replace(/^@/, '') === normalizedRaw ||
        p.email.toLowerCase() === normalizedRaw
    );
    if (exactMatch && !existingMemberKeys.has(exactMatch.name.toLowerCase())) {
      const nameKey = exactMatch.name.trim().toLowerCase();
      setPendingInviteMembers((prev) =>
        prev.some((m) => m.name.trim().toLowerCase() === nameKey)
          ? prev
          : [...prev, profileToServerMember(exactMatch)]
      );
      setServerInviteQuery('');
      return;
    }

    const displayName =
      raw.includes('@') && raw.includes('.')
        ? raw
            .split('@')[0]
            .split(/[._-]+/)
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ') || raw
        : raw.replace(/^@/, '');

    const displayKey = displayName.trim().toLowerCase();
    if (!displayKey || existingMemberKeys.has(displayKey) || pendingInviteNameKeys.has(displayKey)) {
      setServerInviteQuery('');
      return;
    }

    const customMember: ServerMember = {
      id: `invited_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: displayName,
      avatar: resolveGenderMatchedAvatar(displayName),
      status: 'online',
      role: 'Invited Guest',
      company: raw.includes('@') && raw.includes('.') ? raw : 'Cronium Network',
      headline: `Invited directly to ${community.name}`,
      bio: `Joined ${community.name} via direct invitation.`,
      location: 'Global',
      skills: ['Cross-Disciplinary', 'Guest Member'],
      contributionsCount: 1,
      joinedDate: 'Just invited',
      verified: false,
      openToConnect: true,
      sharedInterestsCount: 0,
    };
    setPendingInviteMembers((prev) => [...prev, customMember]);
    setServerInviteQuery('');
  };

  const handleRemovePendingInvite = (memberId: string) => {
    setPendingInviteMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  const handleSendPendingInvites = () => {
    if (pendingInviteMembers.length === 0) return;
    const toAdd = pendingInviteMembers.filter(
      (m) => !existingMemberKeys.has(m.name.trim().toLowerCase())
    );
    if (toAdd.length === 0) {
      setPendingInviteMembers([]);
      return;
    }

    const nextMembers = [...serverMembers, ...toAdd];
    onUpdateCommunity?.(community.id, {
      members: nextMembers,
      activeMembers: Math.max(
        community.activeMembers + toAdd.length,
        nextMembers.filter((m) => m.status === 'online').length
      ),
    });

    const addedNames = toAdd.map((m) => m.name);
    setRecentlyInvitedNames((prev) => [
      ...addedNames.filter((n) => !prev.includes(n)),
      ...prev,
    ]);
    setPendingInviteMembers([]);

    notificationService.notify({
      id: `server_members_invited_${community.id}_${Date.now()}`,
      title: toAdd.length === 1 ? 'Invitation Sent' : `${toAdd.length} Invitations Sent`,
      body:
        toAdd.length === 1
          ? `${toAdd[0].name} has been invited to ${community.name}.`
          : `Invited ${addedNames.slice(0, 2).join(', ')}${addedNames.length > 2 ? ` +${addedNames.length - 2} more` : ''} to ${community.name}.`,
      avatar: toAdd[0].avatar,
      type: 'system',
    });
  };

  const openGroupSettings = () => {
    setCloneServerName(`${community.name} Copy`);
    setCloneServerDescription(community.description || '');
    setSelectedCloneChannelIds(allChannels.map((c) => c.id));
    setSelectedCloneMemberIds(serverMembers.map((m) => m.id));
    setCloneMemberSearch('');
    setActiveServerSettingsSection(null);
    setShowGroupSettings(true);
  };

  const closeGroupSettings = () => {
    setShowGroupSettings(false);
    setActiveServerSettingsSection(null);
  };

  const hasServerInfoChanges =
    editServerName.trim() !== community.name.trim() ||
    editServerDescription.trim() !== (community.description || '').trim();

  const handleSaveServerInfo = () => {
    const trimmedName = editServerName.trim();
    if (!trimmedName) return;
    const trimmedDescription = editServerDescription.trim();
    if (hasServerInfoChanges) {
      onUpdateCommunity?.(community.id, {
        name: trimmedName,
        description: trimmedDescription,
      });
      notificationService.notify({
        id: `server_info_saved_${community.id}_${Date.now()}`,
        title: 'Server Updated',
        body: `Saved changes for ${trimmedName}.`,
        avatar: community.avatar,
        type: 'system',
      });
    }
    setShowServerInfoModal(false);
  };

  const toggleCloneChannel = (channelId: string) => {
    setSelectedCloneChannelIds((prev) =>
      prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [...prev, channelId]
    );
  };

  const toggleCloneMember = (memberId: string) => {
    setSelectedCloneMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const filteredCloneMembers = useMemo(() => {
    const q = cloneMemberSearch.trim().toLowerCase();
    if (!q) return serverMembers;
    return serverMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q)
    );
  }, [serverMembers, cloneMemberSearch]);

  const isDuplicateCloneName =
    cloneServerName.trim().toLowerCase() === community.name.trim().toLowerCase();

  const canCloneServer =
    cloneServerName.trim().length > 0 &&
    !isDuplicateCloneName &&
    selectedCloneChannelIds.length > 0 &&
    selectedCloneMemberIds.length > 0;

  const handleCloneIntoNewServer = () => {
    const trimmedName = cloneServerName.trim();
    if (!trimmedName) return;

    const chosenChannelsSource = allChannels.filter((c) =>
      selectedCloneChannelIds.includes(c.id)
    );
    if (chosenChannelsSource.length === 0) return;

    const chosenMembers = serverMembers.filter((m) =>
      selectedCloneMemberIds.includes(m.id)
    );
    if (chosenMembers.length === 0) return;

    const newServerId = `comm_clone_${Date.now()}`;
    const clonedChannels: CommunityChannel[] = chosenChannelsSource.map((ch, idx) => ({
      ...ch,
      id: `${newServerId}_ch_${ch.name.replace(/[^a-z0-9]/gi, '_')}_${idx}`,
      unreadCount: 0,
    }));

    const memberTotal = chosenMembers.length + 1;
    const onlineCount = Math.max(
      1,
      chosenMembers.filter((m) => m.status === 'online').length + 1
    );

    const clonedCommunity: Community = {
      id: newServerId,
      name: trimmedName,
      avatar: community.avatar,
      banner: community.banner,
      category: community.category,
      topics: community.topics ? [...community.topics] : undefined,
      tags: [...(community.tags || [])],
      description: cloneServerDescription.trim() || community.description || '',
      activeMembers: memberTotal,
      totalMembers: memberTotal,
      membersCount: memberTotal,
      onlineCount,
      matchScore: community.matchScore,
      badgeColor: community.badgeColor || 'indigo',
      joined: true,
      isJoined: true,
      isVerified: community.isVerified,
      members: chosenMembers,
      channels: clonedChannels,
      preserveExactChannels: true,
      continuousAutoInvite,
    };

    setShowGroupSettings(false);
    onCloneCommunity?.(clonedCommunity);

    notificationService.playSentChime();
    notificationService.notify({
      id: `clone_server_${newServerId}`,
      title: `Created ${trimmedName}`,
      body: `Cloned ${clonedChannels.length} ${
        clonedChannels.length === 1 ? 'section' : 'sections'
      } and ${chosenMembers.length} ${
        chosenMembers.length === 1 ? 'member' : 'members'
      } into a new server.`,
      avatar: clonedCommunity.avatar,
      type: 'system',
    });
  };

  const filteredMembers = useMemo(() => {
    let list = [...serverMembers];

    if (memberFilter === 'online') {
      list = list.filter((m) => m.status === 'online');
    } else if (memberFilter === 'verified') {
      list = list.filter((m) => m.verified !== false);
    } else if (memberFilter === 'open') {
      list = list.filter((m) => m.openToConnect !== false);
    }

    if (memberSearchQuery.trim()) {
      const q = memberSearchQuery.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.company.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q) ||
          m.headline.toLowerCase().includes(q) ||
          m.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => (b.sharedInterestsCount || 3) - (a.sharedInterestsCount || 3));

    return list;
  }, [serverMembers, memberFilter, memberSearchQuery]);

  const handleStartChatWithMember = (member: ServerMember, initialGreeting?: string) => {
    setSelectedMemberForProfile(null);
    setQuickMessageMember(null);
    setQuickMessageText('');
    const userObj: User = {
      id: member.id,
      name: member.name,
      avatar: member.avatar,
      status: member.status,
      customStatus: member.role,
      bio: member.bio,
      safetyNumber: member.safetyNumber,
    };
    onOpenDirectChat?.(userObj, initialGreeting);
  };

  const handleOpenQuickMessage = (member: ServerMember) => {
    setQuickMessageMember(member);
    setQuickMessageText('');
  };

  const handleSubmitQuickMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!quickMessageMember) return;
    const trimmed = quickMessageText.trim();
    if (!trimmed) return;
    const unlockedConnections = gamificationService.recordMemberMessaged(
      quickMessageMember.id,
      trimmed
    );
    if (unlockedConnections) {
      notificationService.notify(
        'Mission Ready to Claim!',
        'You completed "Build Meaningful Connections". Open Earn Servers to claim +1 slot!'
      );
    }
    handleStartChatWithMember(quickMessageMember, trimmed);
  };

  return (
    <div
      className={`flex flex-col h-full ${
        activeTab === 'chat' ? 'bg-white dark:bg-slate-950' : 'bg-[#F8FAFC] dark:bg-slate-950'
      } text-slate-900 dark:text-slate-100 overflow-hidden`}
    >
      {/* Top Header Bar */}
      <div className="px-3 sm:px-4 pt-11 pb-2.5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 z-20 shrink-0">
        {/* Left: Back Arrow + Circular Server Avatar + Title & Green Online Status */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            onClick={onBack}
            className="p-1.5 -ml-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors shrink-0 cursor-pointer"
            title="Back to servers list"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={openServerInfoModal}
            className="rounded-full shrink-0 cursor-pointer transition-all hover:ring-2 hover:ring-[#633BF5]/55 focus:outline-none focus:ring-2 focus:ring-[#633BF5]/60 active:scale-95"
            title="View & edit server name and about"
            aria-label={`Edit ${community.name} name and about`}
          >
            <ServerAvatar
              community={community}
              size="md"
              shape="circle"
              className="!w-[44px] !h-[44px] shrink-0 shadow-2xs"
            />
          </button>

          <div className="text-left min-w-0">
            <h2
              title={community.name}
              className="text-[15.5px] sm:text-[16px] font-bold text-slate-900 dark:text-white truncate max-w-[165px] sm:max-w-xs font-display leading-tight"
            >
              {community.name}
            </h2>
            <p className="text-[12px] font-medium text-slate-600 dark:text-slate-300 truncate leading-tight mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>
                {community.activeMembers}{' '}
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">online</span>
              </span>
            </p>
          </div>
        </div>

        {/* Header Right Controls: Pill Chat / Members Switcher (1.2x taller) & Server Menu */}
        <div className="flex items-center justify-end gap-1 shrink-0">
          <div className="flex items-center h-[39px] p-1 bg-[#F1F5F9] dark:bg-slate-800 rounded-full">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`h-full px-3.5 text-[13px] sm:text-[13.5px] font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                activeTab === 'chat'
                  ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Chat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className={`h-full px-3.5 text-[13px] sm:text-[13.5px] font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                activeTab === 'members'
                  ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Members
            </button>
          </div>

          {/* Three-dot menu for optional deletion / leave server */}
          <div className="relative server-view-menu-container">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowServerMenu((prev) => !prev);
              }}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer select-none"
              title="Server options"
              aria-label="Server options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showServerMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowServerMenu(false)}
                />
                <div
                  className="absolute right-0 top-full mt-1.5 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/90 dark:border-slate-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowServerMenu(false);
                      openGroupSettings();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#633BF5] dark:text-violet-400" />
                    <span>Server Settings</span>
                  </button>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  {community.joined ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowServerMenu(false);
                        onToggleJoin?.(community.id, community, false);
                        notificationService.notify({
                          id: `leave_${community.id}_${Date.now()}`,
                          title: `Left ${community.name}`,
                          body: `You have left ${community.name}.`,
                          avatar: community.avatar,
                          type: 'system',
                        });
                        onBack();
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 flex items-center gap-2.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-rose-500" />
                      <span>Leave Server</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setShowServerMenu(false);
                        onToggleJoin?.(community.id, community, true);
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 flex items-center gap-2.5 cursor-pointer transition-colors"
                    >
                      <UserPlus className="w-4 h-4 text-indigo-500" />
                      <span>Join Server</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Horizontal Channel Selector Pills Row (ordered dynamically by usage frequency) */}
      {activeTab === 'chat' && (
        <div
          ref={channelStripRef}
          className="relative px-3.5 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0"
        >
          {orderedTextChannels.map((channel) => {
            const isSelected = selectedChannel.id === channel.id;
            return (
              <button
                key={channel.id}
                ref={(el) => {
                  channelButtonRefs.current[channel.id] = el;
                }}
                type="button"
                onClick={() => {
                  setSelectedChannel(channel);
                  setActiveTab('chat');
                }}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#633BF5] text-white border-[#633BF5] shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                <span>#{channel.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content Area: Full-Width Chat or Redesigned Members Directory */}
      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
        {activeTab === 'chat' ? (
          <ChatView
            hideHeader={true}
            chatId={selectedChannel.id}
            chatTitle={selectedChannel.name}
            chatAvatar={community.avatar}
            isServerChannel={true}
            channelTopic={selectedChannel.topic}
            initialMessages={channelMessages}
            onBack={onBack}
            isOfflineMode={isOfflineMode}
            serverCommunity={community}
            serverMembers={serverMembers}
            selectedChannel={selectedChannel}
            onOpenDirectChat={onOpenDirectChat}
            onMessageSent={handleChannelMessageSent}
            userPlan={userPlan}
            onUnlockPlan={onUnlockPlan}
          />
        ) : (
          /* Redesigned Members Directory matching blueprint */
          <div
            data-subview-scroller="server-members"
            className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-3.5"
          >
            {/* Pill Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={memberSearchQuery}
                onChange={(e) => setMemberSearchQuery(e.target.value)}
                placeholder="Search by name, role, company, or skill..."
                className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-full text-[14px] text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all shadow-2xs"
              />
              {memberSearchQuery && (
                <button
                  type="button"
                  onClick={() => setMemberSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Horizontal Filter Pills Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: 'all', label: `All (${serverMembers.length})` },
                  { id: 'online', label: `Online (${onlineMembersCount})` },
                  { id: 'verified', label: 'Verified' },
                  { id: 'open', label: 'Open to Follow' },
                ] as const
              ).map((chip) => {
                const isActive = memberFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setMemberFilter(chip.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-all cursor-pointer active:scale-95 ${
                      isActive
                        ? 'bg-[#633BF5] text-white border-[#633BF5] shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Single-Column Stacked Member Cards */}
            {filteredMembers.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
                <p className="text-[15px] font-bold text-slate-800 dark:text-slate-200">
                  No members match your filter
                </p>
                <p className="text-[13px] text-slate-500 dark:text-slate-400">
                  Try clearing your search or switching back to All members.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMemberSearchQuery('');
                    setMemberFilter('all');
                  }}
                  className="mt-1 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 text-[13px] font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-3 pb-2">
                {filteredMembers.map((member) => {
                  const isRequested = connectedUserIds.includes(member.id);
                  const visibleSkills = member.skills.slice(0, 3);
                  const remainingSkills = Math.max(0, member.skills.length - 3);
                  const sharedCount = member.sharedInterestsCount ?? 3;

                  return (
                    <div
                      key={member.id}
                      className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:border-indigo-200/90 dark:hover:border-indigo-800/70 transition-all text-left"
                    >
                      {/* Top Profile Row */}
                      <div
                        onClick={() => setSelectedMemberForProfile(member)}
                        className="flex items-start gap-3.5 cursor-pointer group"
                      >
                        {/* Circular Avatar with Purple-Indigo Ring + Status Dot */}
                        <div className="relative shrink-0">
                          <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#633BF5] via-[#633BF5] to-[#9D78FF] shadow-xs">
                            <img
                              src={member.avatar}
                              alt={member.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full rounded-full object-cover bg-white dark:bg-slate-900 group-hover:scale-[1.03] transition-transform"
                            />
                          </div>
                          <span
                            className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                              member.status === 'online'
                                ? 'bg-emerald-500'
                                : member.status === 'away'
                                ? 'bg-amber-400'
                                : 'bg-slate-400'
                            }`}
                            title={`Status: ${member.status}`}
                          />
                        </div>

                        {/* Name, Verified Badge, Role • Company, Location • Shared Interests */}
                        <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-[15.5px] font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {member.name}
                            </h4>
                            {member.verified !== false && (() => {
                              const badge = getProfileBadgeStyle(member.name);
                              return (
                                <span
                                  className={`w-4 h-4 rounded-full text-white inline-flex items-center justify-center shrink-0 ${badge.bgClass}`}
                                  title={badge.title}
                                >
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                              );
                            })()}
                          </div>

                          <p className="text-[13px] text-slate-600 dark:text-slate-300 truncate">
                            <span>{member.role}</span>
                            <span className="text-slate-300 dark:text-slate-600 mx-1">•</span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {member.company}
                            </span>
                          </p>

                          <div className="flex items-center gap-1.5 text-[12px] flex-wrap pt-0.5">
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 truncate">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{member.location}</span>
                            </span>
                            <span className="text-slate-300 dark:text-slate-600">•</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                              <Star className="w-3 h-3 fill-indigo-500 text-indigo-500 shrink-0" />
                              <span>{sharedCount} shared interests</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Clean Bio / Headline Summary */}
                      <p className="mt-3 text-[13.5px] sm:text-[14px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {member.headline}
                      </p>

                      {/* Skills Tag Pills + Overflow Counter */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {visibleSkills.map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[12px] font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                        {remainingSkills > 0 && (
                          <span className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-300 text-[12px] font-bold">
                            +{remainingSkills}
                          </span>
                        )}
                      </div>

                      {/* Hairline Divider */}
                      <div className="border-t border-slate-100 dark:border-slate-800 my-3.5" />

                      {/* Dual Pill Action Row: Follow/Following + Message */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleConnect?.(member)}
                          className={`py-2.5 px-3 rounded-full text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                            isRequested
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/90 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                              : 'bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400'
                          }`}
                          title={isRequested ? `Following ${member.name}` : `Follow ${member.name}`}
                        >
                          {isRequested ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[2.5] text-emerald-600 dark:text-emerald-400" />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                              <span>Follow</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenQuickMessage(member)}
                          className="py-2.5 px-3 rounded-full bg-gradient-to-r from-[#633BF5] via-[#633BF5] to-[#633BF5] hover:brightness-105 text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98] cursor-pointer"
                          title={`Send direct message to ${member.name}`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Message</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Direct Message Bottom Sheet Modal (triggered from Members "Message" CTA) */}
      {quickMessageMember && (
        <div
          className="fixed inset-0 z-[45] bg-slate-900/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setQuickMessageMember(null)}
        >
          <form
            onSubmit={handleSubmitQuickMessage}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-[28px] px-5 pt-3 pb-6 shadow-2xl border-t sm:border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom-6 duration-200 text-left"
          >
            {/* Top Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-5" />

            {/* Recipient Header Row (clickable to view full profile) */}
            <button
              type="button"
              onClick={() => setSelectedMemberForProfile(quickMessageMember)}
              className="w-full flex items-center gap-3.5 mb-5 p-1.5 -m-1.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer group text-left active:scale-[0.99]"
              title={`View ${quickMessageMember.name}'s profile`}
              aria-label={`View ${quickMessageMember.name}'s profile`}
            >
              <img
                src={quickMessageMember.avatar}
                alt={quickMessageMember.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-200/80 dark:border-slate-700 shrink-0 shadow-2xs group-hover:ring-2 group-hover:ring-indigo-500 transition-all"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-[17px] font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate leading-snug transition-colors">
                  Message {quickMessageMember.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {quickMessageMember.role} @ {quickMessageMember.company}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            {/* Quick Icebreakers */}
            <div className="mb-3.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Quick Icebreakers
              </p>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {(() => {
                  const primaryTopic = quickMessageMember.skills[0] || community.name;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        setQuickMessageText(
                          `Loved your work on ${primaryTopic}! Would love to connect and swap notes.`
                        )
                      }
                      className="px-3.5 py-2 rounded-full bg-[#F5F2FF] dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 text-[#633BF5] dark:text-indigo-300 text-xs font-semibold transition-colors cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                    >
                      “Loved your work on {primaryTopic}...”
                    </button>
                  );
                })()}
              </div>
            </div>

            {/* Direct Message Textarea */}
            <textarea
              value={quickMessageText}
              onChange={(e) => setQuickMessageText(e.target.value)}
              placeholder={`Write a direct message to ${quickMessageMember.name}...`}
              rows={4}
              autoFocus
              className="w-full p-3.5 rounded-2xl border-2 border-[#633BF5]/85 focus:border-[#633BF5] bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 resize-none transition-all"
            />

            {/* Bottom Action Buttons */}
            <div className="flex items-center gap-3 mt-4">
              <button
                type="button"
                onClick={() => setQuickMessageMember(null)}
                className="px-5 py-3 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!quickMessageText.trim()}
                className="flex-1 py-3 px-6 rounded-full bg-gradient-to-r from-[#633BF5] via-[#633BF5] to-[#633BF5] hover:brightness-105 disabled:opacity-55 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-indigo-500/25 transition-all active:scale-[0.98] cursor-pointer"
              >
                Send Message
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Server Info Modal (opened by clicking the server image) */}
      {showServerInfoModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Server Profile"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-2 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setShowServerInfoModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[520px] max-h-[90vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_24px_64px_rgba(15,23,42,0.28)] overflow-hidden text-left"
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            {/* Header */}
            <div className="px-2.5 sm:px-3.5 pt-3.5 pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center justify-between gap-3 px-0.5">
                <div className="flex items-center gap-3 min-w-0">
                  <ServerAvatar
                    community={community}
                    size="md"
                    shape="circle"
                    className="!w-12 !h-12 shrink-0 shadow-2xs"
                  />
                  <div className="min-w-0">
                    <h2 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white font-display leading-tight truncate">
                      {community.name}
                    </h2>
                    <p className="text-[13.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {community.activeMembers} online · {serverMembers.length + 1} members
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowServerInfoModal(false)}
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Close Server Info"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Server Name, About, Copy Link & Invite People */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 sm:px-3.5 py-4 space-y-4 no-scrollbar">
              {/* Server Name */}
              <div className="space-y-2">
                <label
                  htmlFor="edit-server-name"
                  className="block text-[15.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
                >
                  Server Name
                </label>
                <input
                  id="edit-server-name"
                  type="text"
                  value={editServerName}
                  onChange={(e) => setEditServerName(e.target.value)}
                  maxLength={60}
                  placeholder="Enter server name..."
                  className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-4 py-3 text-[15.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                />
              </div>

              {/* About */}
              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <label
                    htmlFor="edit-server-description"
                    className="block text-[15.5px] font-semibold text-slate-800 dark:text-slate-200"
                  >
                    About
                  </label>
                  <span className="text-[13.5px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {editServerDescription.length}/240
                  </span>
                </div>
                <textarea
                  id="edit-server-description"
                  value={editServerDescription}
                  onChange={(e) => setEditServerDescription(e.target.value)}
                  maxLength={240}
                  rows={3}
                  placeholder="Add details about this server's focus, goals, or community guidelines..."
                  className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-4 py-3 text-[15.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                />
              </div>

              {/* Copy Link (located directly above Invite People) */}
              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5">
                  <Link2 className="w-4 h-4 text-[#633BF5] dark:text-violet-400" />
                  <span>Copy Link</span>
                </div>
                <div className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 pl-4 pr-2 py-2 flex items-center justify-between gap-2.5">
                  <span className="text-[14px] font-medium text-slate-600 dark:text-slate-300 truncate select-all">
                    {serverInviteUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyServerLink}
                    className={`px-3.5 py-2 rounded-lg text-[13.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                      copiedServerLink
                        ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400'
                        : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                    }`}
                  >
                    {copiedServerLink ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Invite People (Cross-interest invitations, same bar size as Server Name) */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="px-0.5">
                  <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-slate-800 dark:text-slate-200">
                    <UserPlus className="w-4 h-4 text-[#633BF5] dark:text-violet-400" />
                    <span>Invite People</span>
                  </div>
                  <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Add anyone to this server, even outside shared interests.
                  </p>
                </div>

                {/* Full-width input matching Server Name exact dimensions & font size */}
                <div className="relative w-full">
                  <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={serverInviteQuery}
                    onChange={(e) => setServerInviteQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleStageCustomInput();
                      }
                    }}
                    placeholder="Name, @handle, or email..."
                    className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 pl-10 pr-4 py-3 text-[15.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                  />
                </div>

                {/* Custom typed person quick-add row */}
                {serverInviteQuery.trim().length > 0 &&
                  !crossInterestInviteCandidates.some(
                    (p) =>
                      p.name.toLowerCase() === serverInviteQuery.trim().toLowerCase() ||
                      p.username.toLowerCase().replace(/^@/, '') ===
                        serverInviteQuery.trim().toLowerCase().replace(/^@/, '')
                  ) && (
                    <div className="py-2.5 px-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-full bg-[#F5F2FF] dark:bg-violet-950/70 border border-[#ECE5FF] dark:border-violet-800/60 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                          <UserPlus className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14.5px] font-bold text-slate-900 dark:text-white truncate leading-tight">
                            {serverInviteQuery.trim()}
                          </p>
                          <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            Add directly to invite list
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleStageCustomInput}
                        className="min-w-[96px] px-4 py-2 rounded-full bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300 text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  )}

                {/* Staged People Chips (ready to invite) */}
                {pendingInviteMembers.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center flex-wrap gap-1.5">
                      {pendingInviteMembers.map((member) => (
                        <span
                          key={member.id}
                          className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-[#F5F2FF] dark:bg-violet-950/70 border border-[#E6DDFF] dark:border-violet-800/70 text-[#5B3CF5] dark:text-violet-200 text-[13px] font-semibold"
                        >
                          <img
                            src={member.avatar}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover object-top"
                          />
                          <span>{member.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemovePendingInvite(member.id)}
                            className="hover:text-rose-600 cursor-pointer ml-0.5"
                            aria-label={`Remove ${member.name}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confirmed Recently Invited Badges */}
                {recentlyInvitedNames.length > 0 && (
                  <div className="flex items-center flex-wrap gap-1.5">
                    {recentlyInvitedNames.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[13px] font-semibold"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Invited {name}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Searchable Cross-Interest People List (Connections card & avatar dimensions) */}
                {crossInterestInviteCandidates.length > 0 && (
                  <div className="space-y-2">
                    {crossInterestInviteCandidates.map((person) => {
                      const isAdded = pendingInviteNameKeys.has(person.name.trim().toLowerCase());
                      return (
                        <div
                          key={person.id}
                          className="py-2.5 px-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedMemberForProfile(profileToServerMember(person))}
                            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                          >
                            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 group-hover:ring-2 group-hover:ring-indigo-400 transition-shadow">
                              <img
                                src={person.avatar}
                                alt={person.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[14.5px] font-bold text-slate-900 dark:text-white truncate leading-tight">
                                {person.name}
                              </p>
                              <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {person.title} · {person.organization}
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStageProfile(person)}
                            className={`min-w-[96px] px-4 py-2 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                              isAdded
                                ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-4 h-4 stroke-[2.5]" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-4 h-4" />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Invite Action Bar (enabled once users add people) */}
                <button
                  type="button"
                  onClick={handleSendPendingInvites}
                  disabled={pendingInviteMembers.length === 0}
                  className="w-full py-3 px-5 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <UserPlus className="w-4.5 h-4.5" />
                  <span>
                    {pendingInviteMembers.length > 0
                      ? `Invite ${pendingInviteMembers.length} ${pendingInviteMembers.length === 1 ? 'Person' : 'People'}`
                      : 'Invite'}
                  </span>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="px-2.5 sm:px-3.5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              <button
                type="button"
                onClick={handleSaveServerInfo}
                disabled={!editServerName.trim()}
                className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[15.5px] font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                {hasServerInfoChanges ? 'Save Changes' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Server Settings Modal */}
      {showGroupSettings && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Server Settings"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-2 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={closeGroupSettings}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-[520px] ${
              activeServerSettingsSection === 'clone'
                ? 'h-[93vh] sm:h-auto sm:max-h-[93vh]'
                : 'max-h-[86vh]'
            } flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_24px_64px_rgba(15,23,42,0.28)] overflow-hidden text-left`}
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            {/* Header */}
            <div className="px-2.5 sm:px-3.5 pt-3.5 pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center justify-between gap-3 px-0.5">
                {activeServerSettingsSection === null ? (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-400 flex items-center justify-center shrink-0">
                      <Settings className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white font-display leading-tight truncate">
                        Server Settings
                      </h2>
                      <p className="text-[13.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {community.name}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => setActiveServerSettingsSection(null)}
                      className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
                      title="Back to Server Settings"
                      aria-label="Back to Server Settings"
                    >
                      <ArrowLeft className="w-4.5 h-4.5" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="text-[18px] font-bold tracking-tight text-slate-900 dark:text-white font-display leading-tight truncate">
                        Create Sub-Server
                      </h2>
                      <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        From {community.name}
                      </p>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={closeGroupSettings}
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Close Server Settings"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Settings Content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 sm:px-3.5 py-4 space-y-4 no-scrollbar">
              {activeServerSettingsSection === null ? (
                <>
                  {/* Clickable Create Sub-Server Row (Profile Settings style) */}
                  <button
                    type="button"
                    onClick={() => setActiveServerSettingsSection('clone')}
                    className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 px-3.5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-400 flex items-center justify-center shrink-0 mt-0.5">
                        <GitBranch className="w-[18px] h-[18px] stroke-[2]" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[15.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Create Sub-Server
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 block mt-0.5 leading-snug">
                          Spin off a focused group or project from this server
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4.5 h-4.5 text-[#633BF5] dark:text-violet-400 shrink-0" />
                  </button>

                  {/* Public Continuous Auto-Invite Control Card */}
                  <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 px-3.5 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-400 flex items-center justify-center shrink-0 mt-0.5">
                        {continuousAutoInvite ? (
                          <Globe className="w-[18px] h-[18px] stroke-[2]" />
                        ) : (
                          <Lock className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 stroke-[2]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[15.5px] font-semibold text-slate-900 dark:text-white leading-snug">
                          Continuously invite new peers
                        </div>
                        <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {continuousAutoInvite
                            ? 'Auto-invite newly matched peers while this server stays open to the public.'
                            : 'Paused. Only existing members or direct invites can join.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={continuousAutoInvite}
                      aria-label="Continuously invite new peers"
                      onClick={handleToggleContinuousAutoInvite}
                      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                        continuousAutoInvite ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          continuousAutoInvite ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* New Server Name */}
                  <div className="space-y-2">
                    <label
                      htmlFor="clone-server-name"
                      className="block text-[15.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
                    >
                      New Server Name
                    </label>
                    <input
                      id="clone-server-name"
                      type="text"
                      value={cloneServerName}
                      onChange={(e) => setCloneServerName(e.target.value)}
                      maxLength={60}
                      placeholder="Enter a name for the cloned server..."
                      className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-4 py-3 text-[15.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                    />
                  </div>

                  {/* About */}
                  <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                    <label
                      htmlFor="clone-server-description"
                      className="block text-[15.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
                    >
                      About{' '}
                      <span className="font-normal text-slate-400 dark:text-slate-500">(Optional)</span>
                    </label>
                    <textarea
                      id="clone-server-description"
                      value={cloneServerDescription}
                      onChange={(e) => setCloneServerDescription(e.target.value)}
                      maxLength={240}
                      rows={3}
                      placeholder="Optional details about the new server..."
                      className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-4 py-3 text-[15.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                    />
                  </div>

                  {/* Select Sections to Clone */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Hash className="w-[18px] h-[18px] text-[#633BF5] dark:text-violet-400 shrink-0" />
                        <span className="text-[15.5px] font-semibold text-slate-800 dark:text-slate-200">
                          Sections to Clone
                        </span>
                        <span className="text-[14px] font-semibold text-[#633BF5] dark:text-violet-300 tabular-nums">
                          ({selectedCloneChannelIds.length}/{allChannels.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCloneChannelIds(
                            selectedCloneChannelIds.length === allChannels.length
                              ? []
                              : allChannels.map((c) => c.id)
                          )
                        }
                        className="text-[14.5px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer shrink-0"
                      >
                        {selectedCloneChannelIds.length === allChannels.length
                          ? 'Clear all'
                          : 'Select all'}
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5 no-scrollbar">
                      {allChannels.map((ch) => {
                        const checked = selectedCloneChannelIds.includes(ch.id);
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => toggleCloneChannel(ch.id)}
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                              checked
                                ? 'bg-[#F5F2FF]/60 dark:bg-violet-950/30 border-[#633BF5]/45 shadow-2xs'
                                : 'bg-[#F8FAFC] dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/70 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[15px] font-semibold text-slate-900 dark:text-white truncate">
                                #{ch.name}
                              </div>
                              {ch.topic && (
                                <p className="text-[13.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  {ch.topic}
                                </p>
                              )}
                            </div>
                            <span
                              className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                checked
                                  ? 'bg-[#633BF5] border-[#633BF5] text-white'
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Choose People to Include */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Users className="w-[18px] h-[18px] text-[#633BF5] dark:text-violet-400 shrink-0" />
                        <span className="text-[15.5px] font-semibold text-slate-800 dark:text-slate-200">
                          People to Include
                        </span>
                        <span className="text-[14px] font-semibold text-[#633BF5] dark:text-violet-300 tabular-nums">
                          ({selectedCloneMemberIds.length}/{serverMembers.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCloneMemberIds(
                            selectedCloneMemberIds.length === serverMembers.length
                              ? []
                              : serverMembers.map((m) => m.id)
                          )
                        }
                        className="text-[14.5px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer shrink-0"
                      >
                        {selectedCloneMemberIds.length === serverMembers.length
                          ? 'Clear all'
                          : 'Select all'}
                      </button>
                    </div>

                    {/* Member Filter Input */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={cloneMemberSearch}
                        onChange={(e) => setCloneMemberSearch(e.target.value)}
                        placeholder="Filter members by name, role, or company..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 text-[15px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                      />
                    </div>

                    <div className="space-y-2 max-h-[260px] overflow-y-auto pr-0.5 no-scrollbar">
                      {filteredCloneMembers.length === 0 ? (
                        <p className="text-[14.5px] text-slate-500 dark:text-slate-400 text-center py-4">
                          No matching members found.
                        </p>
                      ) : (
                        filteredCloneMembers.map((member) => {
                          const checked = selectedCloneMemberIds.includes(member.id);
                          return (
                            <div
                              key={member.id}
                              className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                                checked
                                  ? 'bg-[#F5F2FF]/60 dark:bg-violet-950/30 border-[#633BF5]/45 shadow-2xs'
                                  : 'bg-[#F8FAFC] dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/70 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedMemberForProfile(member)}
                                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                                aria-label={`View ${member.name}'s profile`}
                              >
                                <div className="relative shrink-0">
                                  <img
                                    src={member.avatar}
                                    alt={member.name}
                                    referrerPolicy="no-referrer"
                                    className="w-12 h-12 rounded-full object-cover object-top bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 group-hover:ring-2 group-hover:ring-[#633BF5]/50 transition-all"
                                  />
                                  <span
                                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                                      member.status === 'online'
                                        ? 'bg-emerald-500'
                                        : 'bg-slate-300 dark:bg-slate-600'
                                    }`}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-[15px] font-semibold text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-violet-300 transition-colors truncate">
                                    {member.name}
                                  </div>
                                  <div className="text-[13.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                    {member.role}
                                    {member.company ? ` · ${member.company}` : ''}
                                  </div>
                                </div>
                              </button>
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`${checked ? 'Remove' : 'Include'} ${member.name}`}
                                onClick={() => toggleCloneMember(member.id)}
                                className="p-1.5 -mr-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors cursor-pointer shrink-0"
                              >
                                <span
                                  className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center transition-colors ${
                                    checked
                                      ? 'bg-[#633BF5] border-[#633BF5] text-white'
                                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                                </span>
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-2.5 sm:px-3.5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              {activeServerSettingsSection === null ? (
                <button
                  type="button"
                  onClick={closeGroupSettings}
                  className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white text-[15.5px] font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
                >
                  Done
                </button>
              ) : (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={handleCloneIntoNewServer}
                    disabled={!canCloneServer}
                    className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[15.5px] font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <GitBranch className="w-4.5 h-4.5" />
                    <span>Create Sub-Server</span>
                  </button>
                  {!canCloneServer && (
                    <p className="text-[13px] text-center text-slate-500 dark:text-slate-400">
                      {isDuplicateCloneName
                        ? 'Choose a new name different from the current server.'
                        : 'Enter a new server name and select at least 1 section and 1 person.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Professional Member Profile Modal */}
      {selectedMemberForProfile && (
        <MemberProfileModal
          member={selectedMemberForProfile}
          serverName={community.name}
          onClose={() => setSelectedMemberForProfile(null)}
          onDirectMessage={(m) => {
            setShowGroupSettings(false);
            handleStartChatWithMember(m);
          }}
          isConnected={
            selectedMemberForProfile
              ? connectedUserIds.includes(selectedMemberForProfile.id)
              : false
          }
          onConnect={onToggleConnect}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[70]"
        />
      )}
    </div>
  );
};

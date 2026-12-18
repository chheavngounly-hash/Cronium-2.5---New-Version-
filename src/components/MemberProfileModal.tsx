import React, { useState, useEffect, useMemo } from 'react';
import { getUserPosts } from '../data/userPostsData';
import { ServerMember, UserPlan } from '../types';
import { getMemberProfile } from '../data/mockMemberProfiles';
import { UnifiedProfileView, UnifiedProfileData } from './UnifiedProfileView';

interface MemberProfileModalProps {
  member: ServerMember | null;
  serverName: string;
  onClose: () => void;
  onDirectMessage?: (member: ServerMember) => void;
  isConnected?: boolean;
  onConnect?: (member: ServerMember) => void;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  zIndexClass?: string;
}

export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({
  member,
  serverName,
  onClose,
  onDirectMessage,
  isConnected = false,
  onConnect,
  userPlan = 'free',
  onUnlockPlan,
  zIndexClass,
}) => {
  const [isFollowing, setIsFollowing] = useState(isConnected);

  useEffect(() => {
    setIsFollowing(isConnected);
  }, [isConnected, member?.id]);

  const handleToggleFollow = () => {
    setIsFollowing((prev) => !prev);
    if (onConnect && member) {
      onConnect(member);
    }
  };

  const profile = useMemo(() => {
    if (!member) return null;
    return getMemberProfile(member.id, member.name, member.avatar, member.headline, {
      role: member.role,
      company: member.company,
      bio: member.bio,
      location: member.location,
      linkedinUrl: member.linkedinUrl,
      githubUrl: member.githubUrl,
      skills: member.skills,
      preserveExactAvatar: true,
    });
  }, [member]);

  const authorPosts = useMemo(() => {
    if (!member || !profile) return [];
    return getUserPosts(
      member.id,
      profile.name,
      member.avatar || profile.avatar,
      profile.title || member.headline,
      {
        bio: profile.bio || member.bio,
        company: profile.organization || member.company,
        location: profile.location || member.location,
        serverName,
        skills: member.skills,
      }
    );
  }, [member, profile, serverName]);

  if (!member || !profile) return null;

  const linkedinHandle =
    profile.linkedinUrl || `linkedin.com/in/${profile.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  const githubHandle = profile.githubUrl || `github.com/${profile.username.replace('@', '')}`;

  const unifiedData: UnifiedProfileData = {
    id: member.id,
    name: profile.name,
    username: profile.username,
    avatar: member.avatar || profile.avatar,
    coverUrl: profile.coverUrl,
    title: profile.title,
    bio: profile.bio,
    organization: profile.organization,
    location: profile.location,
    email: profile.email,
    linkedinUrl: linkedinHandle,
    githubUrl: githubHandle,
    status: member.status || profile.status || 'online',
    statusLabel: profile.statusLabel,
    communitiesCount: profile.communitiesCount,
    connectionsCount: profile.connectionsCount,
    achievementsCount: profile.achievements?.length || 4,
    metrics: {
      honors: profile.metrics?.honors || '1st',
      patentsCount: profile.metrics?.patentsCount ?? (profile.achievements?.length || 4) * 3 + 2,
      contributorRank: profile.metrics?.contributorRank || 'Top 1%',
    },
    achievements: (profile.achievements || []).map((item, idx) => ({
      id: `${member.id}_ach_${idx}`,
      icon: item.icon,
      title: item.title,
      organization: item.org,
      year: item.year,
      description: item.description,
    })),
    safetyNumber: profile.safetyNumber,
  };

  return (
    <UnifiedProfileView
      profile={unifiedData}
      posts={authorPosts}
      onClose={onClose}
      isFollowing={isFollowing}
      onToggleFollow={handleToggleFollow}
      showMessageButton={Boolean(onDirectMessage)}
      onMessage={
        onDirectMessage
          ? () => {
              onClose();
              onDirectMessage(member);
            }
          : undefined
      }
      onStartDirectMessage={
        onDirectMessage
          ? (target) => {
              const targetProfile = getMemberProfile(
                target.id,
                target.name,
                target.avatar,
                target.role || ''
              );
              onClose();
              onDirectMessage({
                id: target.id,
                name: target.name,
                avatar: target.avatar || targetProfile.avatar,
                role: target.role || targetProfile.title || 'Member',
                status: targetProfile.status || 'online',
                company: targetProfile.organization || 'Cronium Network',
                headline: target.role || targetProfile.title || 'Community Member',
                bio: targetProfile.bio || '',
                location: targetProfile.location || '',
                linkedinUrl: targetProfile.linkedinUrl,
                githubUrl: targetProfile.githubUrl,
                skills: [],
                contributionsCount: targetProfile.achievements?.length || 0,
                joinedDate: '2024',
                safetyNumber: targetProfile.safetyNumber,
              });
            }
          : undefined
      }
      userPlan={userPlan}
      onUnlockPlan={onUnlockPlan}
      zIndexClass={zIndexClass}
    />
  );
};

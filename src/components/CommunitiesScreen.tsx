import React, { useState } from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';
import { Community, UserPlan } from '../types';
import { ServerAvatar } from './ServerAvatar';
import { PremiumUnlockModal } from './PremiumUnlockModal';
import { CommunityLimitCard, CroniumProLimitsModal } from './CommunityLimitPanel';

interface CommunitiesScreenProps {
  communities: Community[];
  onSelectCommunity: (community: Community, fromFirstOpenAfterJoin?: boolean) => void;
  onToggleJoin: (communityId: string, community?: Community, forceJoin?: boolean) => void;
  selectedInterests?: string[];
  bottomNav?: React.ReactNode;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
}

export const CommunitiesScreen: React.FC<CommunitiesScreenProps> = ({
  communities,
  onSelectCommunity,
  onToggleJoin,
  userPlan = 'free',
  onUnlockPlan,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>('All topics');
  const [showPremiumModal, setShowPremiumModal] = useState<boolean>(false);
  const [premiumBannerNotice, setPremiumBannerNotice] = useState<{
    title: string;
    subtitle: string;
    highlightPlan?: 'plus' | 'pro';
  } | null>(null);
  const [showProLimitsModal, setShowProLimitsModal] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(5);

  const maxDiscoverableServers = userPlan === 'pro' ? 15 : userPlan === 'plus' ? 10 : 5;
  const effectiveVisibleCount = Math.min(visibleCount, maxDiscoverableServers);
  const joinedCount = communities.filter((c) => c.joined).length;

  const topics = ['All topics', 'Academic', 'Creativity', 'Robotics', 'Space', 'Gaming'];

  const filteredCommunities = communities.filter((comm) => {
    if (selectedTopic === 'All topics') return true;
    if (selectedTopic === 'Academic') {
      return comm.tags.some((t) => ['AI', 'Python', 'Science', 'Astronomy'].includes(t));
    }
    if (selectedTopic === 'Creativity') {
      return comm.tags.some((t) => ['Creativity', 'Social Impact', 'Entrepreneurship'].includes(t));
    }
    if (selectedTopic === 'Robotics') {
      return comm.tags.includes('Robotics') || comm.tags.includes('AI');
    }
    if (selectedTopic === 'Space') {
      return comm.tags.includes('Space') || comm.tags.includes('Astronomy');
    }
    if (selectedTopic === 'Gaming') {
      return comm.tags.includes('Gaming') || comm.tags.includes('Esports');
    }
    return true;
  });

  const shownCommunities = filteredCommunities.slice(0, effectiveVisibleCount);
  const hasReachedPlusLimit = userPlan === 'plus' && effectiveVisibleCount >= 10;
  const hasReachedProLimit = userPlan === 'pro' && effectiveVisibleCount >= 15;
  const canLoadMoreWithinPlan =
    (userPlan === 'plus' || userPlan === 'pro') &&
    effectiveVisibleCount < maxDiscoverableServers &&
    filteredCommunities.length > shownCommunities.length;

  const openUnlockProForLimit = () => {
    setPremiumBannerNotice({
      title: 'Cronium Pro Limit Reached (10/10 Nests)',
      subtitle: 'Unlock Cronium Ultra to discover up to 15 matched communities, plus 15 curated nest joins and zero ads.',
      highlightPlan: 'pro',
    });
    setShowPremiumModal(true);
  };

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-y-auto overflow-x-hidden">
      {/* Static Header */}
      <div className="px-5 pt-3.5 pb-1.5 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 font-bold text-lg">➔</span>
          <div className="text-left">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5 font-display">
              Explore your communities
              <Sparkles className="w-4 h-4 text-indigo-500 fill-indigo-500" />
            </h1>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              You might love!
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 no-scrollbar">
          {topics.map((topic) => {
            const isActive = selectedTopic === topic;
            return (
              <button
                key={topic}
                onClick={() => {
                  setSelectedTopic(topic);
                  setVisibleCount(5);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all active:scale-95 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Community Cards Feed (Starts at 5; Plus max 10, Pro max 15) */}
      <div className="px-5 pb-6 space-y-3 max-w-lg mx-auto w-full">
        {shownCommunities.map((community, idx) => {
          return (
            <div
              key={`${community.id}_${idx}`}
              onClick={() => onSelectCommunity(community)}
              className="px-3.5 py-3.5 rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/70 shadow-2xs hover:shadow-[0_4px_16px_rgba(99,102,241,0.09)] transition-all flex flex-col gap-2 cursor-pointer group text-left"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ServerAvatar
                    community={community}
                    size="lg"
                    className="group-hover:scale-102 transition-transform shrink-0"
                  />
                  <div className="min-w-0 flex-1 flex flex-col justify-center">
                    <h2
                      title={community.name}
                      className="text-[16px] font-bold text-black dark:text-white truncate leading-snug"
                    >
                      {community.name}
                    </h2>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                      <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 truncate">
                        {community.activeMembers} active members
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Clean Action Chevron */}
                <div className="shrink-0 flex items-center gap-2">
                  <ChevronRight className="w-5 h-5 text-[#552EE8] dark:text-indigo-400 stroke-[2.2] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {community.tags && community.tags.length > 0 && (
                <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto no-scrollbar">
                  {community.tags.slice(0, 3).map((tag, tagIdx) => (
                    <span
                      key={`${tag}_${tagIdx}`}
                      className="px-2.5 py-0.5 rounded-full bg-slate-100/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Answer Justification Box */}
              {community.matchJustification && (
                <div className="px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-800/95 border border-indigo-100/90 dark:border-indigo-900/60 shadow-2xs text-left">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500 shrink-0" />
                      <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                        Answer Justification
                      </span>
                    </div>
                    {community.matchedSignals && community.matchedSignals.length > 0 && (
                      <div className="flex items-center gap-1 flex-wrap">
                        {community.matchedSignals.map((signal) => (
                          <span
                            key={signal}
                            className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200/60 dark:border-indigo-800/60 text-[9.5px] font-semibold text-indigo-700 dark:text-indigo-300"
                          >
                            ✓ {signal}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-[11.5px] text-slate-700 dark:text-slate-200 mt-1 leading-snug">
                    {community.matchJustification}
                  </p>
                </div>
              )}
            </div>
          );
        })}

        {/* More communities footer link & tier limit UI */}
        <div className="pt-2 text-center">
          {userPlan === 'free' ? (
            <button
              type="button"
              onClick={() => {
                setPremiumBannerNotice(null);
                setShowPremiumModal(true);
              }}
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer active:scale-95"
              title="Unlock more communities with a subscription"
            >
              <span>— More communities for you —</span>
            </button>
          ) : canLoadMoreWithinPlan ? (
            <button
              type="button"
              onClick={() =>
                setVisibleCount((prev) => Math.min(prev + 5, maxDiscoverableServers))
              }
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer active:scale-95"
              title="Load 5 more relevant communities"
            >
              <span>— More communities for you —</span>
            </button>
          ) : hasReachedPlusLimit ? (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={openUnlockProForLimit}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer active:scale-95"
              >
                <span>— More communities for you —</span>
              </button>
              <CommunityLimitCard
                plan="plus"
                shownCount={shownCommunities.length}
                maxCount={10}
                onUnlockPro={openUnlockProForLimit}
              />
            </div>
          ) : hasReachedProLimit ? (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setShowProLimitsModal(true)}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline inline-flex items-center gap-1 cursor-pointer active:scale-95"
              >
                <span>— More communities for you —</span>
              </button>
              <CommunityLimitCard
                plan="pro"
                shownCount={shownCommunities.length}
                maxCount={15}
                joinedCount={joinedCount}
                onOpenProLimits={() => setShowProLimitsModal(true)}
                onRefinePrompt={() => {
                  setSelectedTopic('All topics');
                  setVisibleCount(5);
                }}
              />
            </div>
          ) : (
            <span className="text-[11.5px] font-medium text-slate-400 dark:text-slate-500">
              All matched communities shown
            </span>
          )}
        </div>
      </div>

      <PremiumUnlockModal
        isOpen={showPremiumModal}
        onClose={() => {
          setShowPremiumModal(false);
          setPremiumBannerNotice(null);
        }}
        onUnlock={(plan) => {
          onUnlockPlan?.(plan || 'pro');
          setShowPremiumModal(false);
          setPremiumBannerNotice(null);
        }}
        currentPlan={userPlan}
        bannerNotice={premiumBannerNotice}
      />

      <CroniumProLimitsModal
        isOpen={showProLimitsModal}
        onClose={() => setShowProLimitsModal(false)}
        shownCount={shownCommunities.length}
        joinedCount={joinedCount}
        onRefinePrompt={() => {
          setSelectedTopic('All topics');
          setVisibleCount(5);
        }}
        onManagePlans={() => {
          setPremiumBannerNotice(null);
          setShowPremiumModal(true);
        }}
      />
    </div>
  );
};

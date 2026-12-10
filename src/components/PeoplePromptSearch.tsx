import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  Search,
  X,
  ArrowUp,
  ArrowLeft,
  MapPin,
  Star,
  UserPlus,
  Check,
  MessageCircle,
  ChevronUp,
  Loader2,
  Mic,
  Square,
} from 'lucide-react';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import { ServerMember, UserPlan } from '../types';
import { CURRENT_USER } from '../data/mockData';
import {
  PromptMatchedPerson,
  PromptSearchPerson,
  SAMPLE_PEOPLE_PROMPTS,
  computeBaselineMatchPercent,
  getAllCroniumPeople,
  getNormalizedInterestTags,
  resolvePromptPersonProfile,
  searchPeopleByPrompt,
  serverMemberToPromptPerson,
} from '../utils/peoplePromptMatcher';
import { MemberProfileDetail } from '../data/mockMemberProfiles';
import { UserProfileModal } from './UserProfileModal';
import { VerificationBadge } from './VerificationBadge';
import { getProfileBadgeStyle } from '../utils/profileBadge';
import { followService } from '../utils/followService';

interface PeoplePromptToggleButtonProps {
  isPromptMode?: boolean;
  onClick: () => void;
  className?: string;
  title?: string;
  compact?: boolean;
}

/**
 * Right-side toggle button for Seeds search bar.
 * Switches between standard search and AI people prompt search.
 */
export const PeoplePromptToggleButton: React.FC<PeoplePromptToggleButtonProps> = ({
  isPromptMode = false,
  onClick,
  className = '',
  title,
  compact = false,
}) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={
        title ||
        (isPromptMode
          ? 'Standard search'
          : 'Describe who you want to find')
      }
      aria-label={
        isPromptMode
          ? 'Switch back to standard search'
          : 'Switch to people prompt search'
      }
      className={`inline-flex items-center justify-center rounded-lg transition-all shrink-0 cursor-pointer ${
        compact ? 'w-7 h-7' : 'w-8 h-8'
      } ${
        isPromptMode
          ? 'bg-[#633BF5] text-white hover:bg-[#552EE8] shadow-xs'
          : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
      } ${className}`}
    >
      {isPromptMode ? (
        <Search className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      ) : (
        <Sparkles className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      )}
    </button>
  );
};

interface PeoplePromptPanelProps {
  onExitPromptMode: () => void;
  scopedMembers?: ServerMember[];
  placeholder?: string;
  limit?: number;
  autoFocus?: boolean;
  onSelectPerson?: (person: PromptSearchPerson) => void;
  onStartDirectMessage?: (member: {
    id: string;
    name: string;
    avatar: string;
    role?: string;
  }) => void;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  className?: string;
}

export const PeoplePromptPanel: React.FC<PeoplePromptPanelProps> = ({
  onExitPromptMode,
  scopedMembers,
  placeholder = "Describe who you're looking for (role, hobby, city)...",
  limit = 12,
  autoFocus = true,
  onSelectPerson,
  onStartDirectMessage,
  userPlan = 'free',
  onUnlockPlan,
  className = '',
}) => {
  const [promptText, setPromptText] = useState('');
  const [submittedPrompt, setSubmittedPrompt] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [previewProfile, setPreviewProfile] = useState<MemberProfileDetail | null>(null);
  const [expandedSkillIds, setExpandedSkillIds] = useState<Record<string, boolean>>({});
  const [followedIds, setFollowedIds] = useState<Set<string>>(() => followService.getFollowingIds());
  const {
    isRecording,
    audioLevels,
    toggleRecording,
    stopRecording,
  } = useVoiceCapture();

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const searchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return followService.subscribe((ids) => setFollowedIds(ids));
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      const t = window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 40);
      return () => window.clearTimeout(t);
    }
  }, [autoFocus]);

  const trimmedPrompt = promptText.trim();

  // Only updates the displayed list after the user clicks the send button (with 1s fetch delay)
  const displayedRows = useMemo<
    Array<{
      person: PromptSearchPerson;
      matchPercent?: number;
      matchSummary?: string;
    }>
  >(() => {
    if (submittedPrompt.length > 0) {
      const matched: PromptMatchedPerson[] = searchPeopleByPrompt(submittedPrompt, {
        scopedMembers,
        limit,
      });
      return matched.map((m) => ({
        person: m.person,
        matchPercent: m.matchPercent,
        matchSummary: m.matchSummary,
      }));
    }

    if (scopedMembers && scopedMembers.length > 0) {
      const currentNameLower = CURRENT_USER.name.trim().toLowerCase();
      const scopedPool = scopedMembers
        .filter(
          (m) =>
            m.id !== CURRENT_USER.id &&
            m.id !== 'user_jennies' &&
            m.name.trim().toLowerCase() !== currentNameLower
        )
        .slice(0, limit)
        .map((m) => serverMemberToPromptPerson(m));
      return scopedPool.map((person) => ({
        person,
        matchPercent: computeBaselineMatchPercent(
          person.id,
          person.name,
          person.sourceMember?.sharedInterestsCount ?? 3
        ),
      }));
    }

    const basePeople = getAllCroniumPeople().slice(0, limit);
    return basePeople.map((person) => ({
      person,
      matchPercent: computeBaselineMatchPercent(
        person.id,
        person.name,
        person.sourceMember?.sharedInterestsCount ??
          Math.max(2, Math.min(6, person.skills.length || 3))
      ),
    }));
  }, [submittedPrompt, scopedMembers, limit]);

  const handleSendSearch = () => {
    if (isRecording) {
      stopRecording();
    }
    const query = promptText.trim();
    if (!query) {
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
    }
    setIsSearching(true);
    searchTimerRef.current = window.setTimeout(() => {
      setSubmittedPrompt(query);
      setIsSearching(false);
      searchTimerRef.current = null;
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (isRecording) stopRecording();
      onExitPromptMode();
    }
  };

  const handleClear = () => {
    if (isRecording) {
      stopRecording();
    }
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setPromptText('');
    setSubmittedPrompt('');
    setIsSearching(false);
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleVoiceToggle = () => {
    toggleRecording('people', promptText, (fullText) => {
      setPromptText(fullText);
    });
  };

  const handlePersonClick = (person: PromptSearchPerson) => {
    if (onSelectPerson) {
      onSelectPerson(person);
    } else {
      setPreviewProfile(resolvePromptPersonProfile(person));
    }
  };

  const handleToggleFollow = (person: PromptSearchPerson) => {
    followService.toggleFollow(person.id, person.name);
    setFollowedIds(followService.getFollowingIds());
  };

  const handleMessageClick = (person: PromptSearchPerson) => {
    if (onStartDirectMessage) {
      onStartDirectMessage({
        id: person.id,
        name: person.name,
        avatar: person.avatar,
        role: person.role,
      });
    } else {
      handlePersonClick(person);
    }
  };

  const suggestions = SAMPLE_PEOPLE_PROMPTS.slice(0, 4);

  return (
    <div className={`w-full space-y-3.5 ${className}`}>
      {/* Clean Home-style Prompt Bar (no dashboard card on top) */}
      <div className="space-y-2.5">
        <div className="relative w-full">
          <textarea
            ref={inputRef}
            rows={3}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            onKeyDown={handleKeyDown}
            data-search-bar-font="13"
            placeholder={placeholder}
            className="w-full min-h-[104px] py-3.5 pl-4 pr-14 pb-12 text-[13px] placeholder:text-[13px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-2xl border-2 border-[#DDD0FF] dark:border-[#4724C7]/80 shadow-sm focus:outline-none focus:border-[#633BF5] focus:ring-4 focus:ring-[#ECE5FF] dark:focus:ring-[#210F63]/60 transition-all resize-none leading-relaxed"
          />

          {/* Top-right subtle back-to-search toggle inside prompt bar */}
          <div className="absolute right-3 top-3 flex items-center gap-1">
            {promptText && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear"
                aria-label="Clear prompt"
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isRecording) stopRecording();
                onExitPromptMode();
              }}
              title="Back to search"
              aria-label="Back to search"
              className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-[#F4F6F9] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bottom-left live listening badge while voice capture is active */}
          {isRecording && (
            <div className="absolute left-3.5 bottom-3.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#2B8EF4] dark:text-sky-400 select-none pointer-events-none">
              <div className="flex items-end gap-0.5 h-3.5">
                {audioLevels.map((lvl, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${Math.max(4, Math.min(14, lvl * 3.5))}px` }}
                    className="w-0.5 rounded-full bg-gradient-to-t from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] transition-all duration-100"
                  />
                ))}
              </div>
              <span>Listening...</span>
            </div>
          )}

          {/* Bottom-right Voice + Star/Send action controls */}
          <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleVoiceToggle}
              title={isRecording ? 'Stop voice input' : 'Speak who you are looking for'}
              aria-label={isRecording ? 'Stop voice input' : 'Start voice input'}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                isRecording
                  ? 'bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] text-white ring-4 ring-[#2B8EF4]/30 shadow-[0_6px_16px_rgba(43,142,244,0.35)] animate-pulse'
                  : 'bg-[#F4F6F9] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {isRecording ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              disabled={isSearching}
              onClick={handleSendSearch}
              title={isSearching ? 'Searching...' : 'Send prompt'}
              aria-label={isSearching ? 'Searching...' : 'Send prompt'}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer disabled:cursor-wait ${
                trimmedPrompt || isSearching
                  ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white shadow-[0_6px_16px_rgba(91,60,245,0.3)]'
                  : 'bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300'
              }`}
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : trimmedPrompt ? (
                <ArrowUp className="w-4 h-4 stroke-[2.4]" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Compact shrunk prompt phrases */}
        {!trimmedPrompt && (
          <div className="flex flex-wrap items-center gap-1.5 px-0.5">
            {suggestions.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setPromptText(sample);
                  inputRef.current?.focus({ preventScroll: true });
                }}
                className="px-2.5 py-1 rounded-full bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 text-[11.5px] font-medium transition-colors cursor-pointer active:scale-95"
              >
                {sample}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Area: 1s loading state after clicking send, then Single-Column Stacked Member Cards */}
      {isSearching ? (
        <div className="py-12 px-4 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5 animate-in fade-in duration-150">
          <div className="w-10 h-10 mx-auto rounded-full bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
          <p className="text-[14px] font-semibold text-slate-800 dark:text-slate-200">
            Finding matches...
          </p>
        </div>
      ) : displayedRows.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <p className="text-[14.5px] font-bold text-slate-800 dark:text-slate-200">
            No matching people
          </p>
          <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
            Try a role, hobby, or city.
          </p>
          <button
            type="button"
            onClick={handleClear}
            className="mt-1 px-4 py-1.5 rounded-full bg-[#F5F2FF] dark:bg-indigo-950/70 text-[#633BF5] dark:text-indigo-300 text-[12.5px] font-semibold hover:bg-[#ECE5FF] transition-colors cursor-pointer"
          >
            Clear prompt
          </button>
        </div>
      ) : (
        <div className="space-y-3 pb-2">
          {displayedRows.map(({ person, matchPercent, matchSummary }) => {
            const isFollowing = followedIds.has(person.id);
            const allSkills = getNormalizedInterestTags(
              person.id,
              person.name,
              person.skills,
              [person.role, person.company].filter(Boolean)
            );
            const isSkillsExpanded = Boolean(expandedSkillIds[person.id]);
            const displayedSkills = isSkillsExpanded ? allSkills : allSkills.slice(0, 3);
            const remainingSkills = Math.max(0, allSkills.length - 3);
            const badge = getProfileBadgeStyle(person.name);
            const sharedCount =
              person.sourceMember?.sharedInterestsCount ??
              Math.max(2, Math.min(6, allSkills.length));

            return (
              <div
                key={person.id}
                className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:border-indigo-200/90 dark:hover:border-indigo-800/70 transition-all text-left"
              >
                {/* Top Profile Row */}
                <div
                  onClick={() => handlePersonClick(person)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePersonClick(person);
                    }
                  }}
                  className="flex items-start gap-3.5 cursor-pointer group"
                >
                  {/* Circular Avatar with Purple-Indigo Ring + Status Dot */}
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#633BF5] via-[#633BF5] to-[#9D78FF] shadow-xs">
                      <img
                        src={person.avatar}
                        alt={person.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover bg-white dark:bg-slate-900 group-hover:scale-[1.03] transition-transform"
                      />
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                        person.status === 'online'
                          ? 'bg-emerald-500'
                          : person.status === 'away'
                          ? 'bg-orange-500'
                          : 'bg-slate-400'
                      }`}
                    />
                  </div>

                  {/* Name, Badge, Role • Company, Location • Match/Interests */}
                  <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h4 className="text-[15px] font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {person.name}
                        </h4>
                        {person.verified && (
                          <VerificationBadge tier={badge.tier} size={18} title={badge.title} />
                        )}
                      </div>
                      {typeof matchPercent === 'number' && (
                        <span className="text-[11.5px] font-semibold text-[#633BF5] dark:text-violet-300 shrink-0 tabular-nums">
                          {matchPercent}% match
                        </span>
                      )}
                    </div>

                    <p className="text-[12.5px] text-slate-600 dark:text-slate-300 truncate">
                      <span>{person.role}</span>
                      {person.company && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600 mx-1">•</span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {person.company}
                          </span>
                        </>
                      )}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11.5px] flex-wrap pt-0.5">
                      {person.location && (
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 truncate">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{person.location}</span>
                        </span>
                      )}
                      {person.location && (
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                      )}
                      <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                        <Star className="w-3 h-3 fill-indigo-500 text-indigo-500 shrink-0" />
                        <span className="truncate">
                          {matchSummary || `${sharedCount} shared interests`}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clean Bio / Headline Summary */}
                {(person.bio || person.headline) && (
                  <p className="mt-3 text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {person.bio || person.headline}
                  </p>
                )}

                {/* Interests & Skills Tag Pills + Interactive Overflow Counter */}
                {allSkills.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {displayedSkills.map((skill, sIdx) => (
                      <span
                        key={`${person.id}_skill_${sIdx}`}
                        className="px-2.5 py-1 rounded-lg bg-[#EFF3F8] dark:bg-slate-800 text-[#334155] dark:text-slate-200 text-[11.5px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                    {remainingSkills > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSkillIds((prev) => ({
                            ...prev,
                            [person.id]: !prev[person.id],
                          }))
                        }
                        aria-expanded={isSkillsExpanded}
                        className={
                          isSkillsExpanded
                            ? 'inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-transparent hover:bg-slate-100/70 dark:hover:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-[11.5px] font-semibold transition-colors cursor-pointer active:scale-95'
                            : 'px-2 py-1 rounded-lg bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 text-[11.5px] font-semibold transition-colors cursor-pointer active:scale-95'
                        }
                      >
                        {isSkillsExpanded ? (
                          <>
                            <span>Show less</span>
                            <ChevronUp className="w-3.5 h-3.5 stroke-[2.2]" />
                          </>
                        ) : (
                          `+${remainingSkills}`
                        )}
                      </button>
                    )}
                  </div>
                )}

                {/* Hairline Divider */}
                <div className="border-t border-slate-100 dark:border-slate-800 my-3.5" />

                {/* Dual Pill Action Row: Follow/Following + Message */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleFollow(person)}
                    className={`py-2.5 px-3 rounded-full text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                      isFollowing
                        ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/90 dark:border-slate-700 text-[#334155] dark:text-slate-200'
                        : 'bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#334155] dark:text-slate-200" />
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
                    onClick={() => handleMessageClick(person)}
                    className="py-2.5 px-3 rounded-full bg-gradient-to-r from-[#633BF5] via-[#633BF5] to-[#633BF5] hover:brightness-105 text-white text-[12.5px] font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98] cursor-pointer"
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

      {/* Built-in Profile Preview Modal when parent doesn't supply a custom profile handler */}
      {!onSelectPerson && previewProfile && (
        <UserProfileModal
          profile={previewProfile}
          isOpen={Boolean(previewProfile)}
          onClose={() => setPreviewProfile(null)}
          onStartDirectMessage={onStartDirectMessage}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[150]"
        />
      )}
    </div>
  );
};

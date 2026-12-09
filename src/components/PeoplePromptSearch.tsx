import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Search,
  X,
  ArrowUp,
  Loader2,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { ServerMember, UserPlan } from '../types';
import {
  PromptMatchedPerson,
  PromptSearchPerson,
  SAMPLE_PEOPLE_PROMPTS,
  resolvePromptPersonProfile,
  searchPeopleByPrompt,
} from '../utils/peoplePromptMatcher';
import { MemberProfileDetail } from '../data/mockMemberProfiles';
import { UserProfileModal } from './UserProfileModal';

interface PeoplePromptToggleButtonProps {
  isPromptMode?: boolean;
  onClick: () => void;
  className?: string;
  title?: string;
  compact?: boolean;
}

/**
 * Alternative right-side icon button for every search bar.
 * Switches a standard search engine into People Prompt Mode (and back).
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
          ? 'Switch back to standard search'
          : 'Switch to people prompt — describe who you are looking for')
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
          ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-xs'
          : 'text-purple-600 hover:text-purple-700 hover:bg-purple-50 bg-purple-50/70 border border-purple-200/70'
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
  scopeLabel?: string;
  placeholder?: string;
  limit?: number;
  compact?: boolean;
  autoFocus?: boolean;
  onSelectPerson?: (person: PromptSearchPerson) => void;
  renderPersonAction?: (person: PromptSearchPerson) => React.ReactNode;
  onStartDirectMessage?: (member: {
    id: string;
    name: string;
    avatar: string;
    role?: string;
  }) => void;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  className?: string;
  resultsMaxHeightClass?: string;
}

export const PeoplePromptPanel: React.FC<PeoplePromptPanelProps> = ({
  onExitPromptMode,
  scopedMembers,
  scopeLabel,
  placeholder = "Describe the person you're looking for (role, interests, city)...",
  limit = 8,
  compact = false,
  autoFocus = true,
  onSelectPerson,
  renderPersonAction,
  onStartDirectMessage,
  userPlan = 'free',
  onUnlockPlan,
  className = '',
  resultsMaxHeightClass = 'max-h-[300px]',
}) => {
  const [promptText, setPromptText] = useState('');
  const [submittedPrompt, setSubmittedPrompt] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [results, setResults] = useState<PromptMatchedPerson[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [previewProfile, setPreviewProfile] = useState<MemberProfileDetail | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const matchTimerRef = useRef<number | null>(null);
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      const t = window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 40);
      return () => window.clearTimeout(t);
    }
  }, [autoFocus]);

  useEffect(() => {
    return () => {
      if (matchTimerRef.current) window.clearTimeout(matchTimerRef.current);
      if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const runPromptMatch = (rawDescription: string) => {
    const cleaned = rawDescription.trim();
    if (matchTimerRef.current) window.clearTimeout(matchTimerRef.current);
    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);

    if (!cleaned) {
      setIsMatching(false);
      setHasSearched(false);
      setResults([]);
      setSubmittedPrompt('');
      return;
    }

    setSubmittedPrompt(cleaned);
    setIsMatching(true);

    // Brief realistic matching delay before showing ranked results
    matchTimerRef.current = window.setTimeout(() => {
      const matched = searchPeopleByPrompt(cleaned, {
        scopedMembers,
        limit,
      });
      setResults(matched);
      setIsMatching(false);
      setHasSearched(true);
    }, 560);
  };

  // Auto-run matching after user pauses typing a description
  const handlePromptChange = (nextVal: string) => {
    setPromptText(nextVal);
    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);

    const trimmed = nextVal.trim();
    if (!trimmed) {
      if (matchTimerRef.current) window.clearTimeout(matchTimerRef.current);
      setIsMatching(false);
      setHasSearched(false);
      setResults([]);
      setSubmittedPrompt('');
      return;
    }

    if (trimmed.length >= 3) {
      debounceTimerRef.current = window.setTimeout(() => {
        runPromptMatch(trimmed);
      }, 620);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (promptText.trim()) {
        runPromptMatch(promptText);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onExitPromptMode();
    }
  };

  const handleClear = () => {
    if (matchTimerRef.current) window.clearTimeout(matchTimerRef.current);
    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
    setPromptText('');
    setSubmittedPrompt('');
    setIsMatching(false);
    setHasSearched(false);
    setResults([]);
    inputRef.current?.focus({ preventScroll: true });
  };

  const handlePersonClick = (person: PromptSearchPerson) => {
    if (onSelectPerson) {
      onSelectPerson(person);
    } else {
      setPreviewProfile(resolvePromptPersonProfile(person));
    }
  };

  const suggestions = SAMPLE_PEOPLE_PROMPTS.slice(0, compact ? 2 : 3);

  return (
    <div className={`w-full ${className}`}>
      {/* Prompt Input Container */}
      <div className="bg-white border border-purple-300 rounded-xl shadow-xs focus-within:ring-2 focus-within:ring-purple-200 focus-within:border-purple-400 transition-all overflow-hidden">
        <div className={`flex items-start gap-2 ${compact ? 'px-2.5 py-2' : 'px-3 py-2.5'}`}>
          <Sparkles className="w-4 h-4 text-purple-600 shrink-0 mt-1" />
          <textarea
            ref={inputRef}
            rows={compact ? 1 : 2}
            value={promptText}
            onChange={(e) => handlePromptChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 min-w-0 bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none resize-none leading-snug"
          />
          <div className="flex items-center gap-1 shrink-0 pt-0.5">
            {promptText && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear prompt"
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => runPromptMatch(promptText)}
              disabled={!promptText.trim() || isMatching}
              title="Find matching people"
              className={`w-7 h-7 inline-flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                promptText.trim()
                  ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
            >
              {isMatching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ArrowUp className="w-3.5 h-3.5" />
              )}
            </button>
            <PeoplePromptToggleButton
              isPromptMode={true}
              onClick={onExitPromptMode}
              compact={true}
            />
          </div>
        </div>

        {/* Starter suggestions when prompt is empty */}
        {!promptText.trim() && !isMatching && !hasSearched && (
          <div className="px-3 pb-2.5 pt-1 border-t border-purple-50 bg-purple-50/35 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-purple-700/80 mr-0.5">Try:</span>
            {suggestions.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setPromptText(sample);
                  runPromptMatch(sample);
                }}
                className="text-left text-[11px] text-gray-700 hover:text-purple-700 bg-white hover:bg-purple-50 border border-gray-200 hover:border-purple-200 rounded-lg px-2 py-1 transition-colors cursor-pointer line-clamp-1 max-w-full"
              >
                {sample}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Matching Loading State */}
      {isMatching && (
        <div className="mt-2 bg-white border border-purple-100 rounded-xl px-3.5 py-4 shadow-xs flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center shrink-0">
            <Loader2 className="w-4 h-4 text-purple-600 animate-spin" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-gray-900">
              Finding the most relevant people...
            </p>
            <p className="text-[11px] text-gray-500 truncate mt-0.5">
              Ranking matches for &ldquo;{submittedPrompt}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* Ranked People Results */}
      {!isMatching && hasSearched && (
        <div className="mt-2 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-3 py-2 bg-gray-50/80 border-b border-gray-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <span className="text-xs font-semibold text-gray-800 truncate">
                {results.length > 0
                  ? `Most relevant people (${results.length})`
                  : 'No close matches found'}
              </span>
              {scopeLabel && (
                <span className="text-[11px] text-gray-500 truncate">· {scopeLabel}</span>
              )}
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="text-[11px] font-medium text-gray-500 hover:text-gray-800 transition-colors shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>

          {results.length === 0 ? (
            <div className="px-4 py-5 text-center">
              <p className="text-xs font-medium text-gray-700">
                No people closely matched that description.
              </p>
              <p className="text-[11px] text-gray-500 mt-1">
                Try mentioning a role, interest, skill, or city — like &ldquo;AI researcher in Tokyo&rdquo; or &ldquo;startup designer who hikes&rdquo;.
              </p>
            </div>
          ) : (
            <div className={`divide-y divide-gray-100 overflow-y-auto ${resultsMaxHeightClass}`}>
              {results.map(({ person, matchPercent, matchSummary }) => (
                <div
                  key={person.id}
                  onClick={() => handlePersonClick(person)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePersonClick(person);
                    }
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 hover:bg-purple-50/40 transition-colors cursor-pointer group"
                >
                  <div className="relative shrink-0">
                    <img
                      src={person.avatar}
                      alt={person.name}
                      className="w-9 h-9 rounded-full object-cover border border-gray-200"
                    />
                    {person.status === 'online' && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900 truncate group-hover:text-purple-700 transition-colors">
                        {person.name}
                      </span>
                      <span className="text-[11px] font-semibold text-purple-700 shrink-0">
                        {matchPercent}% match
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 truncate">
                      {person.role}
                      {person.company ? ` · ${person.company}` : ''}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-gray-500">
                      <span className="truncate text-purple-700/80 font-medium">
                        {matchSummary}
                      </span>
                      {person.location && (
                        <span className="inline-flex items-center gap-0.5 shrink-0 text-gray-400">
                          <MapPin className="w-2.5 h-2.5" />
                          {person.location.split(',')[0]}
                        </span>
                      )}
                    </div>
                  </div>

                  {renderPersonAction ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0"
                    >
                      {renderPersonAction(person)}
                    </div>
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-purple-500 shrink-0 transition-colors" />
                  )}
                </div>
              ))}
            </div>
          )}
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

import React, { useState, useMemo } from 'react';
import { Plus, Smile, Search, ArrowLeft } from 'lucide-react';
import { PostReactionType } from '../types/social';
import {
  CORE_POST_REACTIONS,
  EXTRA_POST_REACTIONS,
  ALL_POST_REACTIONS,
  resolvePostReaction,
} from '../utils/postReactions';

interface PostReactionControlProps {
  currentReaction: PostReactionType | null | undefined;
  onSelectReaction: (key: PostReactionType) => void;
}

export const PostReactionControl: React.FC<PostReactionControlProps> = ({
  currentReaction,
  onSelectReaction,
}) => {
  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const userReactionObj = resolvePostReaction(currentReaction);

  const filteredExtraReactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return EXTRA_POST_REACTIONS;
    return ALL_POST_REACTIONS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.emoji.includes(q) ||
        (item.keywords && item.keywords.some((kw) => kw.includes(q)))
    );
  }, [searchQuery]);

  const closeAll = () => {
    setIsTrayOpen(false);
    setIsMoreOpen(false);
    setSearchQuery('');
  };

  const handleChoose = (key: PostReactionType) => {
    onSelectReaction(key);
    closeAll();
  };

  return (
    <div
      className="relative flex-1"
      onMouseEnter={() => {
        setIsTrayOpen(true);
      }}
      onMouseLeave={() => {
        if (!isMoreOpen) {
          setIsTrayOpen(false);
        }
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (userReactionObj && !isMoreOpen) {
            onSelectReaction(userReactionObj.key);
            closeAll();
          } else if (isTrayOpen || isMoreOpen) {
            closeAll();
          } else {
            setIsTrayOpen(true);
          }
        }}
        title={userReactionObj ? `Remove ${userReactionObj.label} reaction` : 'React to post'}
        className={`relative z-30 w-full py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
          userReactionObj
            ? `${userReactionObj.color} ${userReactionObj.activeClass}`
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        {userReactionObj ? (
          <>
            <span className="text-sm leading-none">{userReactionObj.emoji}</span>
            <span className="truncate">{userReactionObj.label}</span>
          </>
        ) : (
          <>
            <Smile className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>React</span>
          </>
        )}
      </button>

      {/* Floating Reaction Tray + Add More Emojis Popover */}
      {(isTrayOpen || isMoreOpen) && (
        <>
          <div
            className="fixed inset-0 z-20"
            onClick={(e) => {
              e.stopPropagation();
              closeAll();
            }}
          />

          <div
            className="absolute left-0 bottom-full pb-1.5 z-30 flex flex-col items-start gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Expanded Emoji Picker when "+" is toggled */}
            {isMoreOpen && (
              <div className="w-[272px] sm:w-[296px] max-w-[calc(100vw-2rem)] p-2.5 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-150">
                <div className="flex items-center gap-1.5 mb-2">
                  <button
                    type="button"
                    onClick={closeAll}
                    aria-label="Back from emoji picker"
                    className="w-7 h-7 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search emojis..."
                      className="w-full pl-7 pr-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#633BF5]/25"
                    />
                  </div>
                </div>

                {filteredExtraReactions.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-4">No matching emojis</p>
                ) : (
                  <div className="grid grid-cols-6 gap-1 max-h-[188px] overflow-y-auto pr-0.5">
                    {filteredExtraReactions.map((item) => {
                      const isSelected = currentReaction === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => handleChoose(item.key)}
                          title={isSelected ? `Remove ${item.label}` : item.label}
                          className={`h-9 rounded-xl text-lg flex items-center justify-center transition-transform hover:scale-115 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-100 dark:bg-indigo-950 ring-2 ring-indigo-400 dark:ring-indigo-500 scale-105'
                              : ''
                          }`}
                        >
                          {item.emoji}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Primary Floating Reaction Tray with "+" button after last emoji */}
            <div className="p-1.5 bg-white dark:bg-slate-800 rounded-full shadow-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1 animate-in fade-in slide-in-from-bottom-2 duration-150">
              {CORE_POST_REACTIONS.map((item) => {
                const isSelected = currentReaction === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleChoose(item.key)}
                    className={`p-1.5 text-lg leading-none hover:scale-125 transition-transform rounded-full cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-100 dark:bg-indigo-950 ring-2 ring-indigo-400 dark:ring-indigo-500 scale-110'
                        : ''
                    }`}
                    title={isSelected ? `Click to remove ${item.label}` : item.label}
                  >
                    {item.emoji}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setIsMoreOpen((prev) => !prev);
                  setIsTrayOpen(true);
                }}
                aria-label="Choose more emojis"
                title="More emojis"
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isMoreOpen
                    ? 'bg-[#633BF5] text-white rotate-45 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-[#F5F2FF] hover:text-[#633BF5] dark:hover:bg-violet-950/70 dark:hover:text-violet-300'
                }`}
              >
                <Plus className="w-4 h-4 stroke-[2.4]" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

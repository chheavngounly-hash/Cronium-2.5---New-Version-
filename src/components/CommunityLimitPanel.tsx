import React from 'react';
import {
  Crown,
  Sparkles,
  Lock,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { PLAN_CONFIGS } from '../data/mockData';

interface CommunityLimitCardProps {
  plan: 'plus' | 'pro';
  shownCount: number;
  maxCount: number;
  joinedCount?: number;
  maxJoinedSlots?: number;
  onUnlockPro?: () => void;
  onOpenProLimits?: () => void;
  onRefinePrompt?: () => void;
}

/**
 * Inline limit card shown directly below matched communities once a user hits:
 * - Cronium Pro cap (30 servers) -> prompts user to unlock Cronium Ultra (up to 50)
 * - Cronium Ultra cap (50 servers) -> displays the Cronium Ultra limitations interface
 */
export const CommunityLimitCard: React.FC<CommunityLimitCardProps> = ({
  plan,
  shownCount,
  maxCount,
  onUnlockPro,
  onOpenProLimits,
  onRefinePrompt,
}) => {
  if (plan === 'plus') {
    return (
      <div className="mt-2.5 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs text-left space-y-3 animate-in fade-in duration-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#9810FA] via-[#4F39F6] to-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#4F39F6]/25">
            <Crown className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                Cronium Pro Limit Reached
              </h4>
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800 tabular-nums">
                {shownCount}/{maxCount} Nests
              </span>
            </div>
            <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5">
              Upgrade to <span className="font-bold text-slate-900 dark:text-white">Cronium Ultra</span> for 50 nest matches per prompt, 50 total nests (joined &amp; created), and ad-free Seeds.
            </p>
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
            Unlimited connections · No ads
          </span>
          <button
            type="button"
            onClick={onUnlockPro}
            className="h-9 px-4 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 fill-white" />
            <span>Unlock Ultra</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Cronium Ultra Limitations Interface (inline)
  return (
    <div className="mt-2.5 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs text-left space-y-3 animate-in fade-in duration-200">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-[15px] font-extrabold text-slate-950 dark:text-white font-display tracking-tight">
            Cronium Ultra Usage
          </h4>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800 tabular-nums shrink-0">
            <Lock className="w-3 h-3" />
            <span>{shownCount}/{maxCount} Max Reached</span>
          </span>
        </div>
        <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-[1.5]">
          You&apos;ve viewed all {maxCount} matches for this prompt.
          <br />
          Start a new prompt to explore more.
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center flex-wrap gap-2 pt-0.5">
        {onOpenProLimits && (
          <button
            type="button"
            onClick={onOpenProLimits}
            className="h-9 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>View Full Limitations</span>
          </button>
        )}
        {onRefinePrompt && (
          <button
            type="button"
            onClick={onRefinePrompt}
            className="h-9 px-4 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Prompt</span>
          </button>
        )}
      </div>
    </div>
  );
};

interface CroniumProLimitsModalProps {
  isOpen: boolean;
  onClose: () => void;
  shownCount: number;
  joinedCount?: number;
  maxJoinedSlots?: number;
  onRefinePrompt?: () => void;
  onManagePlans?: () => void;
}

/**
 * Full modal Cronium Ultra Limitations Interface displayed when a Cronium Ultra user
 * hits the 50-server discovery cap in "More communities for you".
 */
export const CroniumProLimitsModal: React.FC<CroniumProLimitsModalProps> = ({
  isOpen,
  onClose,
  shownCount,
  joinedCount,
  maxJoinedSlots = 50,
  onRefinePrompt,
  onManagePlans,
}) => {
  if (!isOpen) return null;

  const proLimits = [
    {
      label: 'More communities for you',
      value: `${Math.min(shownCount, 50)} / 50 nests max`,
      status: 'Limit Reached',
      statusColor: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/70 border-amber-200 dark:border-amber-800',
      detail: 'Maximum of 50 matched communities per discovery prompt on Cronium Ultra.',
    },
    {
      label: 'Total nests (joined & created)',
      value: typeof joinedCount === 'number' ? `${joinedCount} / ${maxJoinedSlots} nests` : '50 total nests',
      status: 'Ultra Cap',
      statusColor: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 border-indigo-200 dark:border-indigo-800',
      detail: 'Join or create up to 50 total nests concurrently under Cronium Ultra.',
    },
    {
      label: 'Seeds time',
      value: 'Up to 40 minutes / 6 hours',
      status: '6-Hour Cap',
      statusColor: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 border-indigo-200 dark:border-indigo-800',
      detail: 'Browse curated Seeds content for up to 40 minutes per 6-hour cycle with zero ads.',
    },
    {
      label: 'Connections & AI tools',
      value: 'Unlimited connections',
      status: 'Active',
      statusColor: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200 dark:border-emerald-800',
      detail: 'Includes Gold badge verification, AI profile/post editing, and AI job pitch tools.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 relative overflow-hidden max-h-[90vh] flex flex-col text-left">
        {/* Decorative top glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-64 bg-gradient-to-b from-amber-400/15 via-[#AD46FF]/15 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="px-5 pt-5 pb-3.5 flex items-start gap-3 border-b border-slate-200/80 dark:border-slate-800 relative z-10">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-0.5"
            aria-label="Back"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-[#AD46FF] to-[#4F39F6] text-white flex items-center justify-center shadow-md shadow-[#AD46FF]/25 shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-[17px] font-extrabold text-slate-900 dark:text-white font-display tracking-tight leading-snug">
                  Cronium Ultra Limitations
                </h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                  <CheckCircle2 className="w-3 h-3 text-amber-500" />
                  Ultra Active
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                You&apos;ve viewed all 50 matches for this prompt. Start a new prompt to explore more.
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-3 relative z-10">
          {/* Progress Bar for Discovery Cap */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FAF5FF] to-[#EEF2FF] dark:from-[#3C0366]/45 dark:to-[#1E1A4D]/45 border border-[#DAB2FF]/80 dark:border-[#9810FA]/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#9810FA] dark:text-[#C27AFF]" />
                <span>Matched Communities Cap</span>
              </span>
              <span className="text-[#8200DB] dark:text-[#DAB2FF] tabular-nums">
                {Math.min(shownCount, 50)} / 50 Nests
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/90 dark:bg-slate-800 overflow-hidden border border-[#E9D4FF]/60 dark:border-slate-800">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#9810FA] via-[#4F39F6] to-amber-500" />
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
              To explore a different set of up to 50 relevant nests, start a fresh prompt or refine your interests.
            </p>
          </div>

          {/* Full Ultra Limitations Breakdown */}
          <div className="space-y-2">
            {proLimits.map((item) => (
              <div
                key={item.label}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {item.label}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${item.statusColor}`}>
                    {item.status}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-[#4F39F6] dark:text-[#A3B3FF]">
                  {item.value}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Plan summary footer note */}
          <div className="px-3 py-2 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {PLAN_CONFIGS.pro.name} · {PLAN_CONFIGS.pro.tagline}
            </span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              $9.99 / mo
            </span>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-2 pt-1">
            {onRefinePrompt && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRefinePrompt();
                }}
                className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#9810FA] via-[#4F39F6] to-[#8200DB] hover:from-[#8200DB] hover:to-[#432DD7] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 shadow-md shadow-[#9810FA]/20 transition-all active:scale-[0.98] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refine Prompt for Fresh Communities</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              {onManagePlans && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onManagePlans();
                  }}
                  className="flex-1 py-2.5 px-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Compare Tiers
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

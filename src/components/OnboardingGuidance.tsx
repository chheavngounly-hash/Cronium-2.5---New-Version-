import React from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';

export interface OnboardingGuidanceProps {
  step: 1 | 2;
  onNext: () => void;
  onSkip: () => void;
  onBack?: () => void;
  className?: string;
}

export const OnboardingGuidance: React.FC<OnboardingGuidanceProps> = ({
  step,
  onNext,
  onSkip,
  onBack,
  className = '',
}) => {
  return (
    <aside
      aria-label={`Onboarding guidance step ${step}`}
      className={`w-full my-2 animate-in fade-in slide-in-from-top-2 duration-300 z-30 ${className}`}
    >
      {/* Clean White Guidance Card with Unlock-More Purple Outline and Speech-Bubble Pointer */}
      <div className="relative rounded-3xl p-[2px] bg-gradient-to-r from-[#9810FA] to-[#4F39F6] shadow-[0_10px_28px_rgba(124,38,248,0.16)] dark:shadow-2xl ring-4 ring-[#9810FA]/12 dark:ring-[#9810FA]/20 transition-all duration-300">
        <div className="relative rounded-[22px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4.5 text-left">
          {/* Top Header Badge */}
          <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#9810FA] to-[#4F39F6] animate-pulse shrink-0" />
              <span className="text-[11px] font-extrabold tracking-wider uppercase text-[#6D28D9] dark:text-[#C4B5FD] bg-white dark:bg-slate-800/90 px-2.5 py-0.5 rounded-full border border-[#9810FA]/30 dark:border-[#9810FA]/50 flex items-center gap-1.5 shadow-2xs">
                <Sparkles className="w-3 h-3 text-[#821DF8] dark:text-[#C084FC] fill-[#821DF8] dark:fill-[#C084FC]" />
                <span>Step {step} of 2</span>
              </span>
            </div>
          </div>

          {/* Guidance Title & Body */}
          <div className="space-y-1 pr-1 relative z-10">
            <h4 className="text-[15px] font-extrabold leading-snug text-slate-900 dark:text-white">
              {step === 1 ? "Tell us what you're into" : 'Not sure where to start?'}
            </h4>
            <p className="text-[13.5px] font-medium leading-relaxed text-slate-600 dark:text-slate-300">
              {step === 1
                ? 'Type or use the mic to share what you want right now, plus your topics and hobbies.'
                : 'Pick a few tags from Popular right now below, then tap Next to continue.'}
            </p>
          </div>

          {/* Action Buttons (Skip on Step 1, Back on Step 2) — matched to Join bar dimensions */}
          <div className="flex items-center justify-between gap-2.5 pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 relative z-10">
            {step === 1 ? (
              <button
                type="button"
                onClick={onSkip}
                className="h-9 min-w-[82px] px-4 rounded-full text-[13px] font-bold bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:text-[#6D28D9] dark:hover:text-white hover:bg-purple-50/50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 border border-slate-200 dark:border-slate-700 hover:border-[#9810FA]/40 shadow-2xs"
              >
                Skip
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="h-9 min-w-[82px] px-4 rounded-full text-[13px] font-bold bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:text-[#6D28D9] dark:hover:text-white hover:bg-purple-50/50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 border border-slate-200 dark:border-slate-700 hover:border-[#9810FA]/40 shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={onNext}
              className="h-9 min-w-[82px] px-4 rounded-full bg-gradient-to-r from-[#9810FA] to-[#4F39F6] hover:from-[#8200DB] hover:to-[#432DD7] text-white text-[13px] font-bold shadow-[0_6px_16px_rgba(124,38,248,0.28)] hover:shadow-[0_8px_22px_rgba(124,38,248,0.36)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-200 hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <span>{step === 1 ? 'Next' : 'Next (Finish)'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* White Pointer Arrow with matching midpoint purple outline */}
        <div
          aria-hidden="true"
          className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-slate-900 border-r-2 border-b-2 border-[#7425F8] rotate-45 transform z-10"
        />
      </div>
    </aside>
  );
};

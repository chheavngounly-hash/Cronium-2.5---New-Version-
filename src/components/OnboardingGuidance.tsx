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
      className={`w-full animate-in fade-in slide-in-from-top-2 duration-300 z-30 ${className}`}
    >
      {/* Guidance Card with Softer Purple Outline and Speech-Bubble Pointer */}
      <div className="relative rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#9B84EC] dark:border-[#A78BFA]/80 text-slate-900 dark:text-slate-100 p-4 text-left transition-all duration-300">
        {/* Top Header Badge */}
        <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
          <span className="text-[14px] font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900/90 px-2.5 py-0.5 rounded-full border border-[#9B84EC]/45 dark:border-[#A78BFA]/45 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#9B84EC] dark:text-[#A78BFA] fill-[#9B84EC] dark:fill-[#A78BFA] shrink-0" />
            <span>Step {step} of 2</span>
          </span>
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
        <div className="flex items-center justify-between gap-2.5 pt-3 mt-3 border-t border-[#9B84EC]/20 dark:border-[#A78BFA]/20 relative z-10">
          {step === 1 ? (
            <button
              type="button"
              onClick={onSkip}
              className="h-9 min-w-[82px] px-4 rounded-full text-[13px] font-bold bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:text-[#6D28D9] dark:hover:text-white hover:bg-purple-50/70 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 border border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500"
            >
              Skip
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="h-9 min-w-[82px] px-4 rounded-full text-[13px] font-bold bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:text-[#6D28D9] dark:hover:text-white hover:bg-purple-50/70 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 border border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Back</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            className="h-9 min-w-[82px] px-4 rounded-full bg-gradient-to-r from-[#633BF5] via-[#7C3AED] to-[#A855F7] hover:from-[#562EE8] hover:via-[#6D28D9] hover:to-[#9333EA] text-white text-[13px] font-bold shadow-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-200 hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <span>{step === 1 ? 'Next' : 'Next (Finish)'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Pointer Arrow with matching 2px softer purple outline */}
        <div
          aria-hidden="true"
          className="absolute -bottom-[8px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white dark:bg-slate-900 border-r-2 border-b-2 border-[#9B84EC] dark:border-[#A78BFA]/80 rotate-45 transform z-10"
        />
      </div>
    </aside>
  );
};

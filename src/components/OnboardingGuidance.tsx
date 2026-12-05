import React from 'react';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';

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
      {/* Guidance Card with previous cool blue-indigo palette and Speech-Bubble Pointer */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#EEF2FF] via-[#E0E7FF] to-[#EFF6FF] dark:from-[#0F172A] dark:via-[#1E1A4D] dark:to-[#0F172A] text-[#1E1A4D] dark:text-[#E0E7FF] p-4 sm:p-5 shadow-xl shadow-[#4F39F6]/10 dark:shadow-2xl border-2 border-[#C6D2FF] dark:border-[#372AAC] ring-4 ring-[#7C86FF]/20 dark:ring-[#615FFF]/15 text-left transition-all duration-300">
        {/* Soft Ambient Glow */}
        <div className="absolute -top-8 -right-8 w-28 h-28 bg-[#7C86FF]/20 dark:bg-[#615FFF]/15 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-[#93C5FD]/25 dark:bg-[#4F39F6]/10 rounded-full blur-xl pointer-events-none" />

        {/* Top Header Badge & Quick Dismiss */}
        <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] animate-pulse shrink-0" />
            <span className="text-[11px] font-extrabold tracking-wider uppercase text-[#633BF5] dark:text-[#C4ADFF] bg-[#E0E7FF]/90 dark:bg-[#1E1A4D]/80 px-2.5 py-0.5 rounded-full border border-[#C6D2FF] dark:border-[#372AAC]/60 flex items-center gap-1.5 shadow-2xs">
              <Sparkles className="w-3 h-3 text-[#633BF5] dark:text-[#9D78FF] fill-[#633BF5]" />
              <span>Step {step} of 2</span>
            </span>
          </div>

          {/* Quick Skip X button (Step 1 only) */}
          {step === 1 && (
            <button
              onClick={onSkip}
              className="text-[11px] font-bold text-[#633BF5]/85 dark:text-[#C4ADFF]/85 hover:text-[#552EE8] dark:hover:text-white px-2 py-0.5 rounded-lg hover:bg-[#E0E7FF]/70 dark:hover:bg-[#312C85]/40 transition-colors cursor-pointer flex items-center gap-1"
              title="Skip guidance and do not show again"
            >
              <span>Skip</span>
              <X className="w-3 h-3 text-[#633BF5] dark:text-[#9D78FF]" />
            </button>
          )}
        </div>

        {/* Guidance Title & Body */}
        <div className="space-y-1 pr-1 relative z-10">
          <h4 className="text-[13.5px] sm:text-[14.5px] font-extrabold leading-snug text-[#1E1A4D] dark:text-white">
            {step === 1 ? "Tell us what you're into" : 'Not sure where to start?'}
          </h4>
          <p className="text-xs sm:text-[13px] font-medium leading-relaxed text-[#1E1A4D]/90 dark:text-[#EEF2FF]/90">
            {step === 1
              ? 'Type or use the mic to share what you want right now, plus your topics and hobbies.'
              : 'Pick a few tags from Popular right now below, then tap Next to continue.'}
          </p>
        </div>

        {/* Action Buttons (Skip on Step 1, Back on Step 2) */}
        <div className="flex items-center justify-between gap-2.5 pt-3 mt-3 border-t border-[#C6D2FF]/80 dark:border-[#372AAC]/60 relative z-10">
          {step === 1 ? (
            <button
              type="button"
              onClick={onSkip}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold text-[#633BF5] dark:text-[#C4ADFF] hover:text-[#552EE8] dark:hover:text-white hover:bg-[#E0E7FF]/70 dark:hover:bg-[#312C85]/40 transition-all cursor-pointer active:scale-95 border border-[#C6D2FF] dark:border-[#372AAC] shadow-2xs"
            >
              Skip
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold text-[#633BF5] dark:text-[#C4ADFF] hover:text-[#552EE8] dark:hover:text-white hover:bg-[#E0E7FF]/70 dark:hover:bg-[#312C85]/40 transition-all cursor-pointer active:scale-95 border border-[#C6D2FF] dark:border-[#372AAC] shadow-2xs flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            className="relative overflow-hidden group px-4 py-1.5 sm:px-5 sm:py-2 rounded-xl bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] text-white text-xs sm:text-sm font-extrabold shadow-[0_6px_16px_rgba(91,60,245,0.28)] hover:shadow-[0_8px_22px_rgba(6,182,212,0.32)] flex items-center gap-1.5 transition-all duration-300 hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <span className="relative z-10">{step === 1 ? 'Next' : 'Next (Finish)'}</span>
            <ArrowRight className="relative z-10 w-3.5 h-3.5" />
          </button>
        </div>

        {/* Pointer Arrow matching cool blue-indigo card */}
        <div
          aria-hidden="true"
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-5 h-5 bg-[#E0E7FF] dark:bg-[#1E1A4D] border-r-2 border-b-2 border-[#C6D2FF] dark:border-[#372AAC] rotate-45 transform"
        />
      </div>
    </aside>
  );
};

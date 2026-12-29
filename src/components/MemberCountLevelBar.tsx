import React from 'react';
import { Users, RotateCcw } from 'lucide-react';

interface MemberCountLevelBarProps {
  id: string;
  value: string;
  onChange: (next: string) => void;
  min?: number;
  max?: number;
  defaultVisualValue?: number;
}

export const MemberCountLevelBar: React.FC<MemberCountLevelBarProps> = ({
  id,
  value,
  onChange,
  min = 1,
  max = 100,
  defaultVisualValue,
}) => {
  const safeMax = Math.max(min, max);
  const isCustom = value.trim() !== '';
  const parsed = isCustom ? parseInt(value, 10) : NaN;
  const clampedNumeric = Number.isFinite(parsed)
    ? Math.max(min, Math.min(safeMax, parsed))
    : Math.max(min, Math.min(safeMax, defaultVisualValue ?? Math.min(30, safeMax)));

  const fillPercent =
    safeMax > min ? ((clampedNumeric - min) / (safeMax - min)) * 100 : 100;

  const handleBoxChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^\d]/g, '');
    if (!digitsOnly) {
      onChange('');
      return;
    }
    const num = parseInt(digitsOnly, 10);
    if (!Number.isFinite(num)) {
      onChange('');
      return;
    }
    if (num > safeMax) {
      onChange(String(safeMax));
      return;
    }
    onChange(digitsOnly);
  };

  const handleBoxBlur = () => {
    if (!value.trim()) return;
    const num = parseInt(value, 10);
    if (!Number.isFinite(num) || num < min) {
      onChange(String(min));
    } else if (num > safeMax) {
      onChange(String(safeMax));
    } else {
      onChange(String(num));
    }
  };

  const midMark = Math.round((min + safeMax) / 2);

  return (
    <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <label
          htmlFor={id}
          className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
        >
          <Users className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
          <span>Total Members</span>
          <span className="text-[13px] font-normal text-slate-400 dark:text-slate-500">
            (Optional)
          </span>
        </label>

        {isCustom && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-500 hover:text-[#633BF5] dark:text-slate-400 dark:hover:text-violet-300 transition-colors cursor-pointer"
            title="Reset to automatic member count"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Auto</span>
          </button>
        )}
      </div>

      {/* Sound-Control-Style Adjustable Level Bar + Direct Specifier Box */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3 space-y-2">
        <div className="flex items-center gap-3">
          {/* Left Level Icon (similar to volume speaker icon) */}
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              isCustom
                ? 'bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300'
                : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200/80 dark:border-slate-700'
            }`}
            aria-hidden="true"
          >
            <Users className="w-4 h-4 stroke-[2]" />
          </div>

          {/* Horizontal Sound-Style Level Track */}
          <div className="flex-1 min-w-0">
            <div className="relative h-7 flex items-center">
              {/* Background Pill Track */}
              <div className="w-full h-[8px] rounded-full bg-slate-200/90 dark:bg-slate-700/80 overflow-hidden pointer-events-none shadow-inner">
                {/* Active Purple Fill */}
                <div
                  className={`h-full rounded-full transition-[width,background-color] duration-75 ${
                    isCustom
                      ? 'bg-gradient-to-r from-[#5B3CF5] to-[#744DF8]'
                      : 'bg-[#633BF5]/35 dark:bg-[#9D78FF]/35'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, fillPercent))}%` }}
                />
              </div>

              {/* Native Accessible Range Input with Custom Circular Knob */}
              <input
                type="range"
                min={min}
                max={safeMax}
                step={1}
                value={clampedNumeric}
                onChange={(e) => onChange(e.target.value)}
                aria-label="Adjust total number of members"
                className="member-level-slider absolute inset-0 w-full h-full m-0 cursor-pointer"
              />
            </div>

            {/* Subtle Scale Markers */}
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums px-0.5 -mt-0.5 select-none">
              <span>{min}</span>
              {safeMax - min >= 4 && <span>{midMark}</span>}
              <span>{safeMax}</span>
            </div>
          </div>

          {/* Direct Specifier Input Box */}
          <div className="shrink-0">
            <input
              id={id}
              type="text"
              inputMode="numeric"
              value={value}
              onChange={(e) => handleBoxChange(e.target.value)}
              onBlur={handleBoxBlur}
              placeholder="Auto"
              maxLength={3}
              data-nest-modal-field="13.5"
              data-create-nest-placeholder="13.5"
              aria-label="Specify total number of members"
              className="w-[68px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 px-2.5 py-2 text-center text-[13.5px] font-semibold tabular-nums text-slate-900 dark:text-white placeholder:font-medium placeholder:text-[13px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

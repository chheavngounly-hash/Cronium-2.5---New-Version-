import React, { useMemo, useState, useRef } from 'react';
import {
  Server,
  Clock,
  Users,
  ShieldCheck,
  Eye,
  EyeOff,
  Brain,
  Briefcase,
  Wand2,
  Link2,
  Sparkles,
  Check,
  CheckCircle2,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  ShoppingBag,
  RotateCcw,
  HeartHandshake,
  FileText,
  Search,
  MessageSquare,
  Layers,
} from 'lucide-react';
import { notificationService } from '../services/notifications';
import {
  ChristmasCornerDecor,
  RetailCardSnowDecor,
  RetailGapHolidayAccent,
} from './ChristmasCornerDecor';
import { VerificationBadge } from './VerificationBadge';

export type AdsBadgeTier = 'none' | 'blue' | 'gold';
export type ImpressionsTier = 'none' | 'medium' | 'superb';
export type AlgorithmTier = 'none' | 'moderate' | 'excellent';
export type AiJobTier = 'none' | 'starter' | 'pro';

export interface CustomAddonsSelection {
  curatedServersQty: number; // $0.49 each (1+1 early subscriber bonus)
  createCuratedNestQty: number; // $0.49 each (Create 1 curated nest)
  extraFeedPacksQty: number; // $0.49/mo each (+10 mins/day)
  extraConnectionsPacksQty: number; // $0.99/week each (+10 connections/week)
  adsBadgeTier: AdsBadgeTier; // blue: $1.49/mo, gold: $2.99/mo
  impressionsTier: ImpressionsTier; // medium: $0.99/mo, superb: $1.99/mo
  algorithmTier: AlgorithmTier; // moderate: $0.99/mo, excellent: $1.49/mo
  aiJobTier: AiJobTier; // starter: $2.99/wk (5/day), pro: $5.99/wk (15/day + better model)
  aiJobWeeks: number; // 1..8 weeks
  aiProfileEditing: boolean; // $1.49/mo
  extraLinksShowcases: boolean; // $0.99/mo
  hideCommunitiesConnections: boolean; // $0.49/mo
}

export const EMPTY_ADDONS_SELECTION: CustomAddonsSelection = {
  curatedServersQty: 0,
  createCuratedNestQty: 0,
  extraFeedPacksQty: 0,
  extraConnectionsPacksQty: 0,
  adsBadgeTier: 'none',
  impressionsTier: 'none',
  algorithmTier: 'none',
  aiJobTier: 'none',
  aiJobWeeks: 1,
  aiProfileEditing: false,
  extraLinksShowcases: false,
  hideCommunitiesConnections: false,
};

const ALL_DEFAULT_ADDONS_SELECTION: CustomAddonsSelection = {
  curatedServersQty: 1,
  createCuratedNestQty: 1,
  extraFeedPacksQty: 1,
  extraConnectionsPacksQty: 1,
  adsBadgeTier: 'blue',
  impressionsTier: 'medium',
  algorithmTier: 'moderate',
  aiJobTier: 'starter',
  aiJobWeeks: 1,
  aiProfileEditing: true,
  extraLinksShowcases: true,
  hideCommunitiesConnections: true,
};

// Session-only in-memory add-ons store so every page refresh reverts cleanly to default state
let sessionActiveCustomAddons: CustomAddonsSelection = { ...EMPTY_ADDONS_SELECTION };

export function loadActiveCustomAddons(): CustomAddonsSelection {
  return { ...sessionActiveCustomAddons };
}

export function saveActiveCustomAddons(selection: CustomAddonsSelection): void {
  sessionActiveCustomAddons = {
    ...EMPTY_ADDONS_SELECTION,
    ...selection,
    aiJobWeeks: Math.max(1, Number(selection?.aiJobWeeks) || 1),
  };
}

export function calculateAddonsTotals(sel: CustomAddonsSelection) {
  let oneTime = 0;
  let monthly = 0;
  let weekly = 0;
  let selectedCount = 0;

  if (sel.curatedServersQty > 0) {
    oneTime += sel.curatedServersQty * 0.49;
    selectedCount += 1;
  }
  if (sel.createCuratedNestQty > 0) {
    oneTime += sel.createCuratedNestQty * 0.49;
    selectedCount += 1;
  }
  if (sel.extraFeedPacksQty > 0) {
    monthly += sel.extraFeedPacksQty * 0.49;
    selectedCount += 1;
  }
  if (sel.extraConnectionsPacksQty > 0) {
    weekly += sel.extraConnectionsPacksQty * 0.99;
    selectedCount += 1;
  }
  if (sel.adsBadgeTier === 'blue') {
    monthly += 1.49;
    selectedCount += 1;
  } else if (sel.adsBadgeTier === 'gold') {
    monthly += 2.99;
    selectedCount += 1;
  }
  if (sel.impressionsTier === 'medium') {
    monthly += 0.99;
    selectedCount += 1;
  } else if (sel.impressionsTier === 'superb') {
    monthly += 1.99;
    selectedCount += 1;
  }
  if (sel.algorithmTier === 'moderate') {
    monthly += 0.99;
    selectedCount += 1;
  } else if (sel.algorithmTier === 'excellent') {
    monthly += 1.49;
    selectedCount += 1;
  }
  if (sel.aiJobTier === 'starter') {
    weekly += 2.99 * Math.max(1, sel.aiJobWeeks);
    selectedCount += 1;
  } else if (sel.aiJobTier === 'pro') {
    weekly += 5.99 * Math.max(1, sel.aiJobWeeks);
    selectedCount += 1;
  }
  if (sel.aiProfileEditing) {
    monthly += 1.49;
    selectedCount += 1;
  }
  if (sel.extraLinksShowcases) {
    monthly += 0.99;
    selectedCount += 1;
  }
  if (sel.hideCommunitiesConnections) {
    monthly += 0.49;
    selectedCount += 1;
  }

  return {
    oneTime: Number(oneTime.toFixed(2)),
    monthly: Number(monthly.toFixed(2)),
    weekly: Number(weekly.toFixed(2)),
    selectedCount,
  };
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function resolveUnlockedPlanFromAddons(
  sel: CustomAddonsSelection,
  currentPlan: 'free' | 'plus' | 'pro'
): 'free' | 'plus' | 'pro' {
  const totals = calculateAddonsTotals(sel);
  if (totals.selectedCount === 0) return currentPlan;

  const isProLevel =
    sel.adsBadgeTier === 'gold' ||
    sel.aiJobTier !== 'none' ||
    sel.aiProfileEditing ||
    sel.algorithmTier === 'excellent' ||
    sel.impressionsTier === 'superb' ||
    sel.curatedServersQty >= 3 ||
    sel.createCuratedNestQty >= 3 ||
    sel.extraFeedPacksQty >= 2 ||
    sel.extraConnectionsPacksQty >= 4 ||
    totals.selectedCount >= 4;

  const derived: 'plus' | 'pro' = isProLevel ? 'pro' : 'plus';
  const rank: Record<'free' | 'plus' | 'pro', number> = { free: 0, plus: 1, pro: 2 };
  return rank[derived] >= rank[currentPlan] ? derived : currentPlan;
}

interface CustomAddonsDashboardProps {
  draft: CustomAddonsSelection;
  active: CustomAddonsSelection;
  onChangeDraft: React.Dispatch<React.SetStateAction<CustomAddonsSelection>>;
  onBuySingle: (patch: Partial<CustomAddonsSelection>, label: string, priceSummary: string) => void;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  lastPurchaseSummary: string | null;
}

export const CustomAddonsDashboard: React.FC<CustomAddonsDashboardProps> = ({
  draft,
  active,
  onChangeDraft,
  onBuySingle,
  isExpanded,
  onToggleExpanded,
  lastPurchaseSummary,
}) => {
  const catalogRef = useRef<HTMLDivElement | null>(null);
  const [recentlyBoughtKey, setRecentlyBoughtKey] = useState<string | null>(null);

  const activeTotals = useMemo(() => calculateAddonsTotals(active), [active]);
  const draftTotals = useMemo(() => calculateAddonsTotals(draft), [draft]);

  const handleBarClick = () => {
    const nextExpanded = !isExpanded;
    onToggleExpanded();
    if (nextExpanded) {
      window.setTimeout(() => {
        catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  };

  const triggerSingleBuy = (
    key: string,
    patch: Partial<CustomAddonsSelection>,
    label: string,
    priceSummary: string
  ) => {
    onBuySingle(patch, label, priceSummary);
    setRecentlyBoughtKey(key);
    notificationService.notify({
      id: `addon_buy_${key}_${Date.now()}`,
      title: 'Mini-Dashboard Activated',
      body: `${label} (${priceSummary}) is now active on your account.`,
      type: 'system',
    });
    window.setTimeout(() => {
      setRecentlyBoughtKey((curr) => (curr === key ? null : curr));
    }, 1000);
  };

  const SelectToggleButton: React.FC<{
    selected: boolean;
    onToggle: () => void;
    label: string;
  }> = ({ selected, onToggle, label }) => (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      aria-label={selected ? `Remove ${label} from multi-buy` : `Select ${label} for multi-buy`}
      className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
        selected
          ? 'bg-[#633BF5] text-white shadow-2xs'
          : 'bg-slate-100 hover:bg-[#F5F2FF] dark:bg-slate-800 dark:hover:bg-violet-950/60 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700'
      }`}
    >
      {selected ? <Check className="w-3 h-3 stroke-[2.6]" /> : <Plus className="w-3 h-3 stroke-[2.5]" />}
      <span>{selected ? 'Selected' : 'Select'}</span>
    </button>
  );

  const StepperControl: React.FC<{
    value: number;
    max: number;
    onChange: (next: number) => void;
    unitText: string;
    accentClass?: string;
  }> = ({ value, max, onChange, unitText, accentClass = 'text-[#633BF5] dark:text-violet-300' }) => (
    <div className="flex items-center justify-between gap-2 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-2.5 py-1.5">
      <span className={`text-[11.5px] font-bold ${value > 0 ? accentClass : 'text-slate-500 dark:text-slate-400'}`}>
        {unitText}
      </span>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value <= 0}
          className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#633BF5] hover:text-[#633BF5] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Decrease quantity"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-6 text-center text-[13px] font-extrabold text-slate-900 dark:text-white tabular-nums">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="w-7 h-7 rounded-lg bg-[#633BF5] hover:bg-[#552EE8] text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
          aria-label="Increase quantity"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );

  return (
    <div ref={catalogRef} className="space-y-3">
      {/* Friendly Call-to-Action Bar (positioned right below Free tier) */}
      <button
        type="button"
        onClick={handleBarClick}
        aria-expanded={isExpanded}
        className="w-full relative overflow-hidden text-left p-4 rounded-3xl bg-gradient-to-br from-[#F6F4FF] via-white to-[#EEF2FF] dark:from-[#261654]/75 dark:via-slate-900/90 dark:to-[#1E1A4D]/75 border-2 border-[#C6D2FF] dark:border-[#4F39F6]/60 hover:border-[#633BF5] dark:hover:border-[#8B5CF6] shadow-sm transition-all cursor-pointer active:scale-[0.99] group"
      >
        <ChristmasCornerDecor variant="custom" />

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#633BF5] to-[#9810FA] text-white flex items-center justify-center shadow-md shadow-[#633BF5]/20 shrink-0 mt-0.5">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-[14.5px] font-extrabold text-slate-900 dark:text-white font-display tracking-tight leading-snug">
                    Only pay for what you need
                  </h3>
                  {activeTotals.selectedCount > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {activeTotals.selectedCount} active
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-snug mt-0.5">
                  Pick small, separate dashboards individually or buy multiple at once — starting at{' '}
                  <span className="font-bold text-[#633BF5] dark:text-violet-300">$0.49</span>.
                </p>
              </div>
            </div>

            <span className="w-8 h-8 rounded-full bg-white/95 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#F5F2FF] dark:group-hover:bg-violet-950/60 transition-colors">
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-indigo-100/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-white/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                Curated Nests
              </span>
              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-white/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                AI Jobs 3-in-1
              </span>
              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-white/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                +9 more
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#633BF5] dark:text-violet-300 shrink-0">
              <span>{isExpanded ? 'Hide options' : 'Customize & Buy'}</span>
            </span>
          </div>
        </div>
      </button>

      {/* Confirmation Notice after buying an individual dashboard or multi-buy bundle */}
      {lastPurchaseSummary && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-900 dark:text-emerald-200 leading-snug">
            <span className="font-bold block">Custom Add-Ons Updated</span>
            <span className="text-emerald-700 dark:text-emerald-300">{lastPurchaseSummary}</span>
          </div>
        </div>
      )}

      {/* Variety of 10 Small, Separate Customizable Mini-Dashboards */}
      {isExpanded && (
        <div className="space-y-2.5 animate-in fade-in duration-200">
          {/* Quick Multi-Select Bar: buy multiple at once without deciding optional tiers */}
          <div className="relative overflow-hidden p-2.5 rounded-2xl bg-white/88 dark:bg-slate-900/85 backdrop-blur-md border border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs">
            <RetailCardSnowDecor seed={0} compact />
            <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-700 dark:text-slate-200">
                <Layers className="w-3.5 h-3.5 text-[#633BF5] dark:text-violet-300 shrink-0" />
                <span>Multi-Buy Quick Select</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft((prev) => ({
                      ...prev,
                      curatedServersQty: Math.max(1, prev.curatedServersQty),
                      extraFeedPacksQty: Math.max(1, prev.extraFeedPacksQty),
                      extraConnectionsPacksQty: Math.max(1, prev.extraConnectionsPacksQty),
                    }))
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#633BF5] hover:bg-[#552EE8] text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3 h-3 stroke-[2.6]" />
                  <span>Core 3</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft((prev) =>
                      draftTotals.selectedCount === 11
                        ? { ...EMPTY_ADDONS_SELECTION }
                        : {
                            curatedServersQty: Math.max(1, prev.curatedServersQty),
                            createCuratedNestQty: Math.max(1, prev.createCuratedNestQty),
                            extraFeedPacksQty: Math.max(1, prev.extraFeedPacksQty),
                            extraConnectionsPacksQty: Math.max(1, prev.extraConnectionsPacksQty),
                            adsBadgeTier:
                              prev.adsBadgeTier === 'none'
                                ? ALL_DEFAULT_ADDONS_SELECTION.adsBadgeTier
                                : prev.adsBadgeTier,
                            impressionsTier:
                              prev.impressionsTier === 'none'
                                ? ALL_DEFAULT_ADDONS_SELECTION.impressionsTier
                                : prev.impressionsTier,
                            algorithmTier:
                              prev.algorithmTier === 'none'
                                ? ALL_DEFAULT_ADDONS_SELECTION.algorithmTier
                                : prev.algorithmTier,
                            aiJobTier:
                              prev.aiJobTier === 'none'
                                ? ALL_DEFAULT_ADDONS_SELECTION.aiJobTier
                                : prev.aiJobTier,
                            aiJobWeeks: Math.max(1, prev.aiJobWeeks),
                            aiProfileEditing: true,
                            extraLinksShowcases: true,
                            hideCommunitiesConnections: true,
                          }
                    )
                  }
                  aria-pressed={draftTotals.selectedCount === 11}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer border ${
                    draftTotals.selectedCount === 11
                      ? 'bg-[#633BF5] hover:bg-[#552EE8] text-white border-[#633BF5] shadow-2xs'
                      : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 border-slate-200/80 dark:border-slate-700'
                  }`}
                >
                  Select All (11)
                </button>
                {draftTotals.selectedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onChangeDraft({ ...EMPTY_ADDONS_SELECTION })}
                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 1. Curated Nests ($0.49, 1+1 for early subscribers) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.curatedServersQty > 0
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={1} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Server className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                      Curated Nests
                    </h4>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 border border-[#633BF5]/20 dark:border-violet-700/60">
                      1+1 Early Bonus
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    $0.49 each · 1+1 free for early subscribers
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.curatedServersQty > 0}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    curatedServersQty: prev.curatedServersQty > 0 ? 0 : 1,
                  }))
                }
                label="Curated Nests"
              />
            </div>

            <StepperControl
              value={draft.curatedServersQty}
              max={20}
              onChange={(qty) => onChangeDraft((prev) => ({ ...prev, curatedServersQty: qty }))}
              unitText={
                draft.curatedServersQty > 0
                  ? `${draft.curatedServersQty} + ${draft.curatedServersQty} bonus = ${draft.curatedServersQty * 2} nests`
                  : 'Default: 1 + 1 free (2 nests)'
              }
            />

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.curatedServersQty > 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active: {active.curatedServersQty * 2} nests ({active.curatedServersQty}+
                    {active.curatedServersQty})
                  </span>
                ) : (
                  'Subtotal: ' + formatPrice(draft.curatedServersQty * 0.49)
                )}
              </span>
              <RetailGapHolidayAccent kind="presentsFree" />
              <button
                type="button"
                onClick={() => {
                  const qty = Math.max(1, draft.curatedServersQty);
                  onChangeDraft((prev) => ({ ...prev, curatedServersQty: qty }));
                  triggerSingleBuy(
                    'servers',
                    { curatedServersQty: qty },
                    `${qty * 2} Curated Nests (${qty}+${qty} bonus)`,
                    `${formatPrice(qty * 0.49)}`
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'servers'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'servers'
                  ? 'Purchased ✓'
                  : `Buy ${formatPrice(Math.max(1, draft.curatedServersQty) * 0.49)}`}
              </button>
            </div>
            </div>
          </div>

          {/* 2. Create 1 Curated Nest ($0.49) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.createCuratedNestQty > 0
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={2} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Create 1 Curated Nest
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    $0.49 · Create 1 curated nest with Auto-Invite
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.createCuratedNestQty > 0}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    createCuratedNestQty: prev.createCuratedNestQty > 0 ? 0 : 1,
                  }))
                }
                label="Create 1 Curated Nest"
              />
            </div>

            <StepperControl
              value={draft.createCuratedNestQty}
              max={10}
              onChange={(qty) => onChangeDraft((prev) => ({ ...prev, createCuratedNestQty: qty }))}
              unitText={
                draft.createCuratedNestQty > 0
                  ? `Create ${draft.createCuratedNestQty} curated ${draft.createCuratedNestQty === 1 ? 'nest' : 'nests'}`
                  : 'Default: Create 1 curated nest ($0.49)'
              }
            />

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.createCuratedNestQty > 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active: {active.createCuratedNestQty} curated {active.createCuratedNestQty === 1 ? 'nest' : 'nests'}
                  </span>
                ) : (
                  'Subtotal: ' + formatPrice(draft.createCuratedNestQty * 0.49)
                )}
              </span>
              <RetailGapHolidayAccent kind="presentsPlus" />
              <button
                type="button"
                onClick={() => {
                  const qty = Math.max(1, draft.createCuratedNestQty);
                  onChangeDraft((prev) => ({ ...prev, createCuratedNestQty: qty }));
                  triggerSingleBuy(
                    'createCuratedNest',
                    { createCuratedNestQty: qty },
                    `Create ${qty} Curated ${qty === 1 ? 'Nest' : 'Nests'}`,
                    `${formatPrice(qty * 0.49)}`
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'createCuratedNest'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'createCuratedNest'
                  ? 'Purchased ✓'
                  : `Buy ${formatPrice(Math.max(1, draft.createCuratedNestQty) * 0.49)}`}
              </button>
            </div>
            </div>
          </div>

          {/* 3. Additional 10 minutes / 12 hours of feed ($0.49/mo) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.extraFeedPacksQty > 0
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={2} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Extra Feed Time
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    $0.49/mo · +10 minutes / 12 hours of feed
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.extraFeedPacksQty > 0}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    extraFeedPacksQty: prev.extraFeedPacksQty > 0 ? 0 : 1,
                  }))
                }
                label="Extra Feed Time"
              />
            </div>

            <StepperControl
              value={draft.extraFeedPacksQty}
              max={12}
              onChange={(qty) => onChangeDraft((prev) => ({ ...prev, extraFeedPacksQty: qty }))}
              unitText={
                draft.extraFeedPacksQty > 0
                  ? `+${draft.extraFeedPacksQty * 10} minutes / 12 hours of feed`
                  : 'Default: +10 minutes / 12 hours of feed'
              }
            />

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.extraFeedPacksQty > 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active: +{active.extraFeedPacksQty * 10} mins / 12 hours
                  </span>
                ) : (
                  'Subtotal: ' + formatPrice(draft.extraFeedPacksQty * 0.49) + '/mo'
                )}
              </span>
              <RetailGapHolidayAccent kind="snowman" />
              <button
                type="button"
                onClick={() => {
                  const qty = Math.max(1, draft.extraFeedPacksQty);
                  onChangeDraft((prev) => ({ ...prev, extraFeedPacksQty: qty }));
                  triggerSingleBuy(
                    'feed',
                    { extraFeedPacksQty: qty },
                    `+${qty * 10} minutes / 12 hours of feed`,
                    `${formatPrice(qty * 0.49)}/mo`
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'feed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'feed'
                  ? 'Purchased ✓'
                  : `Buy ${formatPrice(Math.max(1, draft.extraFeedPacksQty) * 0.49)}/mo`}
              </button>
            </div>
            </div>
          </div>

          {/* 4. Extra 10 connections/week ($0.99/week) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.extraConnectionsPacksQty > 0
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={3} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Extra Weekly Connections
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    $0.99/week · +10 connections/week
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.extraConnectionsPacksQty > 0}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    extraConnectionsPacksQty: prev.extraConnectionsPacksQty > 0 ? 0 : 1,
                  }))
                }
                label="Extra Weekly Connections"
              />
            </div>

            <StepperControl
              value={draft.extraConnectionsPacksQty}
              max={15}
              onChange={(qty) =>
                onChangeDraft((prev) => ({ ...prev, extraConnectionsPacksQty: qty }))
              }
              unitText={
                draft.extraConnectionsPacksQty > 0
                  ? `+${draft.extraConnectionsPacksQty * 10} connections/week`
                  : 'Default: +10 connections/week'
              }
            />

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.extraConnectionsPacksQty > 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active: +{active.extraConnectionsPacksQty * 10}/week
                  </span>
                ) : (
                  'Subtotal: ' + formatPrice(draft.extraConnectionsPacksQty * 0.99) + '/week'
                )}
              </span>
              <RetailGapHolidayAccent kind="spruce" />
              <button
                type="button"
                onClick={() => {
                  const qty = Math.max(1, draft.extraConnectionsPacksQty);
                  onChangeDraft((prev) => ({ ...prev, extraConnectionsPacksQty: qty }));
                  triggerSingleBuy(
                    'connections',
                    { extraConnectionsPacksQty: qty },
                    `+${qty * 10} connections/week`,
                    `${formatPrice(qty * 0.99)}/week`
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'connections'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'connections'
                  ? 'Purchased ✓'
                  : `Buy ${formatPrice(Math.max(1, draft.extraConnectionsPacksQty) * 0.99)}/week`}
              </button>
            </div>
            </div>
          </div>

          {/* 4. Ads & Verification Badge ($1.49 Blue / $2.99 Gold) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.adsBadgeTier !== 'none'
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={4} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Ads Control &amp; Verification Badge
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    Reduce Ads + Blue ($1.49) or Remove Ads + Gold ($2.99)
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.adsBadgeTier !== 'none'}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    adsBadgeTier: prev.adsBadgeTier !== 'none' ? 'none' : 'blue',
                  }))
                }
                label="Ads Control & Verification Badge"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    adsBadgeTier: prev.adsBadgeTier === 'blue' ? 'none' : 'blue',
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  draft.adsBadgeTier === 'blue'
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 ring-1 ring-blue-500/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                  <VerificationBadge tier="blue" size={16} title="Blue badge verification" />
                  Blue Badge
                </span>
                <p className="text-[10.5px] text-slate-600 dark:text-slate-300 mt-1 leading-tight">
                  Reduce Ads + Blue verification
                </p>
                <span className="text-[12px] font-extrabold text-slate-900 dark:text-white block mt-1.5">
                  $1.49 <span className="text-[10px] font-semibold text-slate-400">/ mo</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    adsBadgeTier: prev.adsBadgeTier === 'gold' ? 'none' : 'gold',
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  draft.adsBadgeTier === 'gold'
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 ring-1 ring-amber-500/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  <VerificationBadge tier="gold" size={16} title="Gold badge verification" />
                  Gold Badge
                </span>
                <p className="text-[10.5px] text-slate-600 dark:text-slate-300 mt-1 leading-tight">
                  Remove Ads + Gold verification
                </p>
                <span className="text-[12px] font-extrabold text-slate-900 dark:text-white block mt-1.5">
                  $2.99 <span className="text-[10px] font-semibold text-slate-400">/ mo</span>
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.adsBadgeTier !== 'none' ? (
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    Active: {active.adsBadgeTier === 'gold' ? 'Remove Ads + Gold' : 'Reduce Ads + Blue'}
                  </span>
                ) : (
                  'Default: Blue ($1.49/mo)'
                )}
              </span>
              <RetailGapHolidayAccent kind="presentsPlus" />
              <button
                type="button"
                onClick={() => {
                  const tier = draft.adsBadgeTier === 'none' ? 'blue' : draft.adsBadgeTier;
                  onChangeDraft((prev) => ({ ...prev, adsBadgeTier: tier }));
                  triggerSingleBuy(
                    'adsBadge',
                    { adsBadgeTier: tier },
                    tier === 'gold'
                      ? 'Remove Ads + Gold Verification'
                      : 'Reduce Ads + Blue Verification',
                    tier === 'gold' ? '$2.99/mo' : '$1.49/mo'
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'adsBadge'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'adsBadge'
                  ? 'Purchased ✓'
                  : draft.adsBadgeTier === 'gold'
                  ? 'Buy $2.99/mo'
                  : 'Buy $1.49/mo'}
              </button>
            </div>
            </div>
          </div>

          {/* 5. Boost Impressions & Profile Viewers ($0.99 Medium -> $1.99 Superb) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.impressionsTier !== 'none'
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={5} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Eye className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Boost Impressions &amp; Profile Viewers
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    Amplify reach &amp; see who views your profile
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.impressionsTier !== 'none'}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    impressionsTier: prev.impressionsTier !== 'none' ? 'none' : 'medium',
                  }))
                }
                label="Boost Impressions & Profile Viewers"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    impressionsTier: prev.impressionsTier === 'medium' ? 'none' : 'medium',
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  draft.impressionsTier === 'medium'
                    ? 'bg-[#F5F2FF] dark:bg-violet-950/60 border-[#633BF5] ring-1 ring-[#633BF5]/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-[#633BF5]/60'
                }`}
              >
                <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                  Medium Boost
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                  Steady reach + profile viewers
                </p>
                <span className="text-[12px] font-extrabold text-[#633BF5] dark:text-violet-300 block mt-1.5">
                  $0.99 <span className="text-[10px] font-semibold text-slate-400">/ mo</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    impressionsTier: prev.impressionsTier === 'superb' ? 'none' : 'superb',
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  draft.impressionsTier === 'superb'
                    ? 'bg-[#F5F2FF] dark:bg-violet-950/60 border-[#633BF5] ring-1 ring-[#633BF5]/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-[#633BF5]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                    Superb Boost
                  </span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-[#F5F2FF] dark:bg-violet-950/80 text-[#633BF5] dark:text-violet-300 border border-[#633BF5]/20 dark:border-violet-700/60">
                    MAX
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                  Top reach + full viewer log
                </p>
                <span className="text-[12px] font-extrabold text-[#633BF5] dark:text-violet-300 block mt-1.5">
                  $1.99 <span className="text-[10px] font-semibold text-slate-400">/ mo</span>
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.impressionsTier !== 'none' ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active: {active.impressionsTier === 'superb' ? 'Superb' : 'Medium'}
                  </span>
                ) : (
                  'Default: Medium ($0.99/mo)'
                )}
              </span>
              <RetailGapHolidayAccent kind="snowman" />
              <button
                type="button"
                onClick={() => {
                  const tier = draft.impressionsTier === 'none' ? 'medium' : draft.impressionsTier;
                  onChangeDraft((prev) => ({ ...prev, impressionsTier: tier }));
                  triggerSingleBuy(
                    'impressions',
                    { impressionsTier: tier },
                    `Impressions & Profile Viewers (${tier === 'superb' ? 'Superb' : 'Medium'})`,
                    tier === 'superb' ? '$1.99/mo' : '$0.99/mo'
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'impressions'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'impressions'
                  ? 'Purchased ✓'
                  : draft.impressionsTier === 'superb'
                  ? 'Buy $1.99/mo'
                  : 'Buy $0.99/mo'}
              </button>
            </div>
            </div>
          </div>

          {/* 6. Smarter Algorithms ($0.99 Moderate -> $1.49 Excellent + Find Partners) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.algorithmTier !== 'none'
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={6} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Brain className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Smarter Matching Algorithms
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    Higher-quality networks &amp; compatible partner suggestions
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.algorithmTier !== 'none'}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    algorithmTier: prev.algorithmTier !== 'none' ? 'none' : 'moderate',
                  }))
                }
                label="Smarter Matching Algorithms"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    algorithmTier: prev.algorithmTier === 'moderate' ? 'none' : 'moderate',
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  draft.algorithmTier === 'moderate'
                    ? 'bg-[#F5F2FF] dark:bg-violet-950/60 border-[#633BF5] ring-1 ring-[#633BF5]/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-[#633BF5]/60'
                }`}
              >
                <div>
                  <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                    Moderate
                  </span>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                    Higher-quality networks
                  </p>
                </div>
                <span className="text-[12px] font-extrabold text-[#633BF5] dark:text-violet-300 block mt-2">
                  $0.99 <span className="text-[10px] font-semibold text-slate-400">/ mo</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    algorithmTier: prev.algorithmTier === 'excellent' ? 'none' : 'excellent',
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  draft.algorithmTier === 'excellent'
                    ? 'bg-[#F5F2FF] dark:bg-violet-950/60 border-[#633BF5] ring-1 ring-[#633BF5]/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-[#633BF5]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                      Excellent
                    </span>
                    <HeartHandshake className="w-3.5 h-3.5 text-[#633BF5] dark:text-violet-300 shrink-0" />
                  </div>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight">
                    Almost like-minded + suggests compatible partners
                  </p>
                </div>
                <span className="text-[12px] font-extrabold text-[#633BF5] dark:text-violet-300 block mt-2">
                  $1.49 <span className="text-[10px] font-semibold text-slate-400">/ mo</span>
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.algorithmTier !== 'none' ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active: {active.algorithmTier === 'excellent' ? 'Excellent + Partners' : 'Moderate'}
                  </span>
                ) : (
                  'Default: Moderate ($0.99/mo)'
                )}
              </span>
              <RetailGapHolidayAccent kind="litTree" />
              <button
                type="button"
                onClick={() => {
                  const tier = draft.algorithmTier === 'none' ? 'moderate' : draft.algorithmTier;
                  onChangeDraft((prev) => ({ ...prev, algorithmTier: tier }));
                  triggerSingleBuy(
                    'algorithm',
                    { algorithmTier: tier },
                    tier === 'excellent'
                      ? 'Smarter Algorithm (Excellent + Partner Suggestions)'
                      : 'Smarter Algorithm (Moderate)',
                    tier === 'excellent' ? '$1.49/mo' : '$0.99/mo'
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'algorithm'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'algorithm'
                  ? 'Purchased ✓'
                  : draft.algorithmTier === 'excellent'
                  ? 'Buy $1.49/mo'
                  : 'Buy $0.99/mo'}
              </button>
            </div>
            </div>
          </div>

          {/* 7. AI-Job-Driven Application 3-in-1 ($2.99/wk -> $5.99/wk) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.aiJobTier !== 'none'
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={7} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                      AI Job-Driven Application
                    </h4>
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#F5F2FF] dark:bg-violet-950/80 text-[#633BF5] dark:text-violet-300 border border-[#633BF5]/20 dark:border-violet-700/60">
                      3-in-1
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <FileText className="w-3 h-3 text-[#633BF5] dark:text-violet-300" />
                      Write CV / Resume
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <Search className="w-3 h-3 text-[#633BF5] dark:text-violet-300" />
                      Find Relevant Jobs
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <MessageSquare className="w-3 h-3 text-[#633BF5] dark:text-violet-300" />
                      Manage Employer Chats
                    </span>
                  </div>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.aiJobTier !== 'none'}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    aiJobTier: prev.aiJobTier !== 'none' ? 'none' : 'starter',
                    aiJobWeeks: Math.max(1, prev.aiJobWeeks),
                  }))
                }
                label="AI Job-Driven Application"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    aiJobTier: prev.aiJobTier === 'starter' ? 'none' : 'starter',
                    aiJobWeeks: Math.max(1, prev.aiJobWeeks),
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  draft.aiJobTier === 'starter'
                    ? 'bg-white dark:bg-slate-900 border-[#633BF5] ring-1 ring-[#633BF5]/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-[#633BF5]/60'
                }`}
              >
                <div>
                  <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                    5 Jobs / Day
                  </span>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                    Send 5 tailored applications daily
                  </p>
                </div>
                <span className="text-[12px] font-extrabold text-[#633BF5] dark:text-violet-300 block mt-2">
                  $2.99 <span className="text-[10px] font-semibold text-slate-400">/ week</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    aiJobTier: prev.aiJobTier === 'pro' ? 'none' : 'pro',
                    aiJobWeeks: Math.max(1, prev.aiJobWeeks),
                  }))
                }
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  draft.aiJobTier === 'pro'
                    ? 'bg-white dark:bg-slate-900 border-[#633BF5] ring-1 ring-[#633BF5]/30'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-[#633BF5]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                      15 Jobs / Day
                    </span>
                    <Sparkles className="w-3 h-3 text-[#633BF5] dark:text-violet-300 shrink-0" />
                  </div>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight">
                    15 daily sends + better AI model
                  </p>
                </div>
                <span className="text-[12px] font-extrabold text-[#633BF5] dark:text-violet-300 block mt-2">
                  $5.99 <span className="text-[10px] font-semibold text-slate-400">/ week</span>
                </span>
              </button>
            </div>

            {draft.aiJobTier !== 'none' && (
              <div className="flex items-center justify-between gap-2 bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-2.5 py-1.5">
                <span className="text-[11.5px] font-bold text-slate-700 dark:text-slate-200">
                  Duration: {draft.aiJobWeeks} {draft.aiJobWeeks === 1 ? 'week' : 'weeks'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft((prev) => ({
                        ...prev,
                        aiJobWeeks: Math.max(1, prev.aiJobWeeks - 1),
                      }))
                    }
                    disabled={draft.aiJobWeeks <= 1}
                    className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                    aria-label="Decrease weeks"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-[12px] font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {draft.aiJobWeeks}w
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft((prev) => ({
                        ...prev,
                        aiJobWeeks: Math.min(8, prev.aiJobWeeks + 1),
                      }))
                    }
                    disabled={draft.aiJobWeeks >= 8}
                    className="w-6 h-6 rounded-lg bg-[#633BF5] hover:bg-[#552EE8] text-white disabled:opacity-40 flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Increase weeks"
                  >
                    <Plus className="w-3 h-3 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.aiJobTier !== 'none' ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active: {active.aiJobTier === 'pro' ? '15/day Pro' : '5/day'} ({active.aiJobWeeks}w)
                  </span>
                ) : (
                  'Default: 5/day ($2.99/wk)'
                )}
              </span>
              <RetailGapHolidayAccent kind="treeAndPresents" />
              <button
                type="button"
                onClick={() => {
                  const tier = draft.aiJobTier === 'none' ? 'starter' : draft.aiJobTier;
                  const weeks = Math.max(1, draft.aiJobWeeks);
                  onChangeDraft((prev) => ({ ...prev, aiJobTier: tier, aiJobWeeks: weeks }));
                  const unitPrice = tier === 'pro' ? 5.99 : 2.99;
                  const total = unitPrice * weeks;
                  triggerSingleBuy(
                    'aiJob',
                    { aiJobTier: tier, aiJobWeeks: weeks },
                    `AI Job Application 3-in-1 (${tier === 'pro' ? '15/day + Better Model' : '5/day'}, ${weeks}w)`,
                    `${formatPrice(total)} (${formatPrice(unitPrice)}/wk)`
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'aiJob'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'aiJob'
                  ? 'Purchased ✓'
                  : draft.aiJobTier === 'pro'
                  ? `Buy ${formatPrice(5.99 * draft.aiJobWeeks)}`
                  : `Buy ${formatPrice(2.99 * Math.max(1, draft.aiJobWeeks))}`}
              </button>
            </div>
            </div>
          </div>

          {/* 8. AI-Powered Profile & Post Editing ($1.49/mo) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.aiProfileEditing
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={8} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Wand2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    AI Profile &amp; Post Editing
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    $1.49/mo · Special frame + AI-powered customization
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.aiProfileEditing}
                onToggle={() =>
                  onChangeDraft((prev) => ({ ...prev, aiProfileEditing: !prev.aiProfileEditing }))
                }
                label="AI Profile & Post Editing"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.aiProfileEditing ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active ($1.49/mo)
                  </span>
                ) : (
                  'Special profile frame + AI edits'
                )}
              </span>
              <RetailGapHolidayAccent kind="snowman" />
              <button
                type="button"
                onClick={() => {
                  onChangeDraft((prev) => ({ ...prev, aiProfileEditing: true }));
                  triggerSingleBuy(
                    'aiEditing',
                    { aiProfileEditing: true },
                    'AI Profile & Post Editing (Special Frame + Customization)',
                    '$1.49/mo'
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'aiEditing'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'aiEditing' ? 'Purchased ✓' : 'Buy $1.49/mo'}
              </button>
            </div>
            </div>
          </div>

          {/* 9. More than 3 Verified Links & 5 Talent Showcases ($0.99/mo) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.extraLinksShowcases
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={9} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Expanded Links &amp; Talent Showcases
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    $0.99/mo · More than 3 verified links &amp; 5 Talent showcases
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.extraLinksShowcases}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    extraLinksShowcases: !prev.extraLinksShowcases,
                  }))
                }
                label="Expanded Links & Talent Showcases"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.extraLinksShowcases ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active ($0.99/mo)
                  </span>
                ) : (
                  '3+ verified links & 5+ showcases'
                )}
              </span>
              <RetailGapHolidayAccent kind="spruce" />
              <button
                type="button"
                onClick={() => {
                  onChangeDraft((prev) => ({ ...prev, extraLinksShowcases: true }));
                  triggerSingleBuy(
                    'linksShowcases',
                    { extraLinksShowcases: true },
                    '3+ Verified Links & 5+ Talent Showcases',
                    '$0.99/mo'
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'linksShowcases'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'linksShowcases' ? 'Purchased ✓' : 'Buy $0.99/mo'}
              </button>
            </div>
            </div>
          </div>

          {/* 10. Hide My Communities & Connections ($0.49/mo) */}
          <div
            className={`relative overflow-hidden p-3.5 rounded-2xl border backdrop-blur-md transition-all ${
              draft.hideCommunitiesConnections
                ? 'bg-[#F5F2FF]/86 dark:bg-[#1E1A4D]/72 border-[#633BF5]/65 dark:border-violet-500/75 shadow-sm'
                : 'bg-white/88 dark:bg-slate-900/84 border-[#C6D2FF]/80 dark:border-slate-700/80 shadow-2xs'
            }`}
          >
            <RetailCardSnowDecor seed={10} />
            <div className="relative z-10 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-300 flex items-center justify-center shrink-0">
                  <EyeOff className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                    Hide My Communities &amp; Connections
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    $0.49/mo · Hide selected communities &amp; connections on your profile
                  </p>
                </div>
              </div>
              <SelectToggleButton
                selected={draft.hideCommunitiesConnections}
                onToggle={() =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    hideCommunitiesConnections: !prev.hideCommunitiesConnections,
                  }))
                }
                label="Hide My Communities & Connections"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-w-0 truncate">
                {active.hideCommunitiesConnections ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Active ($0.49/mo)
                  </span>
                ) : (
                  'Selective privacy for nests & connections'
                )}
              </span>
              <RetailGapHolidayAccent kind="presentsPro" />
              <button
                type="button"
                onClick={() => {
                  onChangeDraft((prev) => ({ ...prev, hideCommunitiesConnections: true }));
                  triggerSingleBuy(
                    'hidePrivacy',
                    { hideCommunitiesConnections: true },
                    'Hide My Communities & Connections',
                    '$0.49/mo'
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.98] shrink-0 ${
                  recentlyBoughtKey === 'hidePrivacy'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F5F2FF] hover:bg-[#ECE5FF] dark:bg-violet-950/70 dark:hover:bg-violet-900/70 text-[#633BF5] dark:text-violet-300'
                }`}
              >
                {recentlyBoughtKey === 'hidePrivacy' ? 'Purchased ✓' : 'Buy $0.49/mo'}
              </button>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface CustomAddonsStickyCheckoutBarProps {
  draft: CustomAddonsSelection;
  onReset: () => void;
  onCheckoutBundle: () => void;
}

export const CustomAddonsStickyCheckoutBar: React.FC<CustomAddonsStickyCheckoutBarProps> = ({
  draft,
  onReset,
  onCheckoutBundle,
}) => {
  const totals = useMemo(() => calculateAddonsTotals(draft), [draft]);

  if (totals.selectedCount === 0) return null;

  return (
    <div className="px-4 py-3 border-t border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shrink-0 relative z-20 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#633BF5] dark:text-violet-300">
              Custom Total ({totals.selectedCount}{' '}
              {totals.selectedCount === 1 ? 'dashboard' : 'dashboards'})
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap mt-0.5">
            {totals.oneTime > 0 && (
              <span className="text-[15.5px] font-black text-slate-900 dark:text-white tabular-nums">
                {formatPrice(totals.oneTime)}
              </span>
            )}
            {totals.oneTime > 0 && (totals.monthly > 0 || totals.weekly > 0) && (
              <span className="text-xs font-bold text-slate-400">+</span>
            )}
            {totals.monthly > 0 && (
              <span className="text-[15.5px] font-black text-slate-900 dark:text-white tabular-nums">
                {formatPrice(totals.monthly)}
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  /mo
                </span>
              </span>
            )}
            {totals.monthly > 0 && totals.weekly > 0 && (
              <span className="text-xs font-bold text-slate-400">+</span>
            )}
            {totals.weekly > 0 && (
              <span className="text-[15.5px] font-black text-[#633BF5] dark:text-violet-300 tabular-nums">
                {formatPrice(totals.weekly)}
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  /wk
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Clear custom selection"
            aria-label="Clear custom selection"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onCheckoutBundle}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white font-extrabold text-[12.5px] flex items-center gap-1.5 shadow-md shadow-[#633BF5]/25 transition-all active:scale-[0.98] cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Buy {totals.selectedCount} Selected</span>
          </button>
        </div>
      </div>
    </div>
  );
};

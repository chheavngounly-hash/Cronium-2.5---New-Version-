import React, { useState } from 'react';
import {
  Sparkles,
  Crown,
  Check,
  ArrowLeft,
  ArrowRight,
  Wand2,
  RefreshCw,
  CheckCircle2,
  Briefcase,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { UserPlan } from '../types';
import { PLAN_CONFIGS } from '../data/mockData';
import { notificationService } from '../services/notifications';
import { VerificationBadge } from './VerificationBadge';
import { CroniumLogo } from './CroniumLogo';
import {
  CustomAddonsDashboard,
  CustomAddonsStickyCheckoutBar,
  CustomAddonsSelection,
  EMPTY_ADDONS_SELECTION,
  loadActiveCustomAddons,
  saveActiveCustomAddons,
  calculateAddonsTotals,
  formatPrice,
  resolveUnlockedPlanFromAddons,
} from './CustomAddonsDashboard';

interface PremiumUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: (plan?: UserPlan) => void;
  joinedCount?: number;
  currentPlan?: UserPlan;
  initialPlanTab?: 'free' | 'plus' | 'pro';
  initialExpandAddons?: boolean;
  initialFocusAddon?: 'hideCommunitiesConnections' | 'impressionsTier' | null;
  zIndexClassName?: string;
  bannerNotice?: {
    title: string;
    subtitle: string;
    highlightPlan?: 'plus' | 'pro';
    focusAddon?: 'hideCommunitiesConnections' | 'impressionsTier';
  } | null;
}

export const PremiumUnlockModal: React.FC<PremiumUnlockModalProps> = ({
  isOpen,
  onClose,
  onUnlock,
  currentPlan = 'free',
  initialExpandAddons = false,
  initialFocusAddon = null,
  zIndexClassName = 'z-50',
  bannerNotice = null,
}) => {
  const [unlockedPlan, setUnlockedPlan] = useState<UserPlan | null>(null);
  const [showJobModal, setShowJobModal] = useState<boolean>(false);
  const [selectedJobRole, setSelectedJobRole] = useState<'ai_architect' | 'distributed_lead' | 'crypto_engineer'>('ai_architect');
  const [generatedJobPitch, setGeneratedJobPitch] = useState<string>('');
  const [isGeneratingJob, setIsGeneratingJob] = useState<boolean>(false);
  const [activeAddons, setActiveAddons] = useState<CustomAddonsSelection>(() =>
    loadActiveCustomAddons()
  );
  const [draftAddons, setDraftAddons] = useState<CustomAddonsSelection>(() =>
    loadActiveCustomAddons()
  );
  const [isCustomAddonsExpanded, setIsCustomAddonsExpanded] = useState<boolean>(false);
  const [addonScrollTrigger, setAddonScrollTrigger] = useState<number>(0);
  const [lastAddonPurchaseSummary, setLastAddonPurchaseSummary] = useState<string | null>(null);
  const proCardRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setUnlockedPlan(null);
      const saved = loadActiveCustomAddons();
      setActiveAddons(saved);
      setDraftAddons(saved);
      setLastAddonPurchaseSummary(null);
      if (bannerNotice?.focusAddon || initialFocusAddon || initialExpandAddons) {
        setIsCustomAddonsExpanded(true);
        setAddonScrollTrigger((n) => n + 1);
      } else {
        setIsCustomAddonsExpanded(false);
        if (bannerNotice?.highlightPlan === 'pro') {
          const timer = window.setTimeout(() => {
            proCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 120);
          return () => window.clearTimeout(timer);
        }
      }
    }
  }, [isOpen, currentPlan, bannerNotice, initialExpandAddons, initialFocusAddon]);

  const [isRegeneratingAi, setIsRegeneratingAi] = useState(false);
  const [aiSummary, setAiSummary] = useState(
    'Distinguished software engineer & machine learning researcher with 480+ GitHub contributions. Specialized in real-time WebCrypto protocols, distributed systems, and collaborative AI applications. Certified AWS Solutions Architect & open-source maintainer.'
  );

  if (!isOpen) return null;

  const handleSelectAndUnlock = (plan: UserPlan) => {
    if (plan === currentPlan) return;
    setUnlockedPlan(plan);
    onUnlock(plan);
    onClose();
  };

  const handleBuySingleAddon = (
    patch: Partial<CustomAddonsSelection>,
    label: string,
    priceSummary: string
  ) => {
    const merged: CustomAddonsSelection = {
      ...activeAddons,
      ...patch,
    };
    setActiveAddons(merged);
    saveActiveCustomAddons(merged);
    setLastAddonPurchaseSummary(`${label} (${priceSummary}) is now active.`);
    const resolvedPlan = resolveUnlockedPlanFromAddons(merged, currentPlan);
    setUnlockedPlan(resolvedPlan);
    onUnlock(resolvedPlan);
    onClose();
  };

  const handleCheckoutCustomBundle = () => {
    const totals = calculateAddonsTotals(draftAddons);
    if (totals.selectedCount === 0) return;
    setActiveAddons(draftAddons);
    saveActiveCustomAddons(draftAddons);
    const parts: string[] = [];
    if (totals.oneTime > 0) parts.push(`${formatPrice(totals.oneTime)}`);
    if (totals.monthly > 0) parts.push(`${formatPrice(totals.monthly)}/mo`);
    if (totals.weekly > 0) parts.push(`${formatPrice(totals.weekly)}/wk`);
    const priceText = parts.join(' + ');
    const resolvedPlan = resolveUnlockedPlanFromAddons(draftAddons, currentPlan);
    const planLabel = resolvedPlan === 'pro' ? 'Cronium Ultra' : 'Cronium Pro';
    const summary = `${totals.selectedCount} custom ${
      totals.selectedCount === 1 ? 'dashboard' : 'dashboards'
    } unlocked with ${planLabel} (${priceText}).`;
    setLastAddonPurchaseSummary(summary);
    notificationService.notify({
      id: `custom_bundle_checkout_${Date.now()}`,
      title: 'Custom Plan Unlocked',
      body: summary,
      type: 'system',
      targetTab: 'profile',
      targetAction: 'subscription',
    });
    setUnlockedPlan(resolvedPlan);
    onUnlock(resolvedPlan);
    onClose();
  };

  const handleRegenerateAi = () => {
    setIsRegeneratingAi(true);
    setTimeout(() => {
      const summaries = [
        'Distinguished software engineer & machine learning researcher with 480+ GitHub contributions. Specialized in real-time WebCrypto protocols, distributed systems, and collaborative AI applications. Certified AWS Solutions Architect & open-source maintainer.',
        'High-impact full-stack engineer and open-source enthusiast. 14+ public repositories on GitHub across TypeScript and Python. Proven track record leading distributed team architectures with verified LinkedIn milestones.',
        'Pioneering developer specializing in privacy-first networking, AI-driven tooling, and community infrastructure. Active contributor to top decentralized tech with 500+ stars across GitHub projects.',
      ];
      const nextIndex = Math.floor(Math.random() * summaries.length);
      setAiSummary(summaries[nextIndex]);
      setIsRegeneratingAi(false);
    }, 600);
  };

  const handleGenerateJobPitch = (role: 'ai_architect' | 'distributed_lead' | 'crypto_engineer') => {
    setIsGeneratingJob(true);
    setSelectedJobRole(role);
    setTimeout(() => {
      const pitches = {
        ai_architect:
          'Dear Hiring Team, as a Senior AI Systems Architect with production experience deploying real-time low-latency LLM agent pipelines and edge inferencing clusters, I bring a strong background in distributed systems and verified GitHub open-source contributions. My work on decentralized WebCrypto infrastructure directly aligns with your high-throughput technical vision.',
        distributed_lead:
          'Hi team, I am writing to express my interest in the Distributed Systems Lead role. Having architected peer-to-peer federated mesh networks with zero-log guarantees and end-to-end encryption protocols on Cronium, I excel in fault-tolerant distributed consensus, high-availability data pipelines, and scalable microservices.',
        crypto_engineer:
          'Greetings, with specialized research in zero-knowledge proofs, hardware enclave attestation, and WebCrypto AES-GCM/ECDH encryption primitives, I am eager to contribute to your core security layer. My verified open-source cryptographic benchmarks demonstrate high reliability and mathematically verifiable privacy.',
      };
      setGeneratedJobPitch(pitches[role]);
      setIsGeneratingJob(false);
    }, 500);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`fixed inset-0 ${zIndexClassName} bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-200`}
    >
      <div className="w-full max-w-md bg-[#F8F9FC] dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 relative overflow-hidden max-h-[90vh] flex flex-col transition-all duration-300">
        <div
          aria-hidden="true"
          className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-48 bg-gradient-to-b from-[#633BF5]/10 via-[#A855F7]/6 to-transparent dark:from-[#633BF5]/20 dark:via-[#A855F7]/10 rounded-full blur-3xl pointer-events-none"
        />

        {/* State 1: Active Subscription Overview */}
        {unlockedPlan ? (
          <div className="p-5 overflow-y-auto space-y-4 relative z-10 text-left">
            <button
              type="button"
              onClick={onClose}
              className="absolute left-4 top-4 p-1.5 rounded-full text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer z-20"
              aria-label="Back from subscription overview"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            {/* Header Badge */}
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#EFF3F8] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[#5A6577] dark:text-slate-300 flex items-center justify-center mx-auto mb-3">
                <Crown className="w-7 h-7" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400" />
                <span>{PLAN_CONFIGS[unlockedPlan].name} Active</span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                {PLAN_CONFIGS[unlockedPlan].price}
              </h2>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-[13px] font-bold px-2.5 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-[#1E1A4D] text-[#432DD7] dark:text-[#A3B3FF] border border-[#C6D2FF] dark:border-[#372AAC]">
                  {PLAN_CONFIGS[unlockedPlan].tagline}
                </span>
                {unlockedPlan === 'plus' && (
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5F2FF] dark:bg-violet-950 text-[#633BF5] dark:text-violet-300 border border-[#DDD0FF] dark:border-violet-700">
                    <VerificationBadge tier="purple" size={15} title="Purple badge verification" />
                    Purple badge verification
                  </span>
                )}
                {unlockedPlan === 'pro' && (
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                    <VerificationBadge tier="gold" size={15} title="Gold badge verification" />
                    Gold badge verification
                  </span>
                )}
              </div>
            </div>

            {/* Active Plan Limits Summary */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">Nests</span>
                <span className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                  {unlockedPlan === 'pro'
                    ? '50 total nests (joined & created)'
                    : unlockedPlan === 'plus'
                    ? '30 total nests (joined & created)'
                    : '20 total nests (joined & created)'}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">Connections</span>
                <span className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                  {unlockedPlan === 'pro'
                    ? 'Unlimited connections'
                    : unlockedPlan === 'plus'
                    ? 'Up to 50 connections / day'
                    : '20 connections/week'}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">Seeds / 6 hours</span>
                <span className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                  {unlockedPlan === 'pro'
                    ? 'Seeds up to 40 minutes / 6 hours'
                    : unlockedPlan === 'plus'
                    ? 'Up to 30 minutes Seeds time / 6 hours'
                    : 'Only 20 minutes Seeds time / 6 hours'}
                </span>
              </div>
            </div>

            {/* Boost impressions and know who views your profile (Pro & Ultra) */}
            {(unlockedPlan === 'plus' || unlockedPlan === 'pro') && (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-[#E0E7FF] dark:border-[#312C85]/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center">
                      <Eye className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        Boost impressions and know who views your profile
                      </h4>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-[#5A6577] dark:text-slate-400" /> +340% Impressions Boost Active
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#4F39F6] dark:text-[#7C86FF]">
                    4,820 Impressions
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1.5">
                    Recent Profile Visitors (Last 24h):
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {[
                      { name: 'Anna San', role: 'Staff ML Engineer', time: '12m ago' },
                      { name: 'Dr. Hiroshi Tanaka', role: 'Quantum Cryptographer', time: '45m ago' },
                      { name: 'Elena Rostova', role: 'Robotics Lead', time: '2h ago' },
                      { name: 'Liam Chen', role: 'Founding Partner', time: '4h ago' },
                    ].map((visitor, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shrink-0"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#E0E7FF] dark:bg-[#1E1A4D] text-[#432DD7] dark:text-[#A3B3FF] font-bold text-[10px] flex items-center justify-center">
                          {visitor.name[0]}
                        </div>
                        <div className="text-[11px]">
                          <span className="font-semibold text-slate-900 dark:text-white block">{visitor.name}</span>
                          <span className="text-[9px] text-slate-400">{visitor.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* AI-driven Job application (Ultra Feature) */}
            {unlockedPlan === 'pro' && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FAF5FF]/90 to-[#EEF2FF]/90 dark:from-[#3C0366]/40 dark:to-[#1E1A4D]/40 border border-[#E9D4FF]/80 dark:border-[#6E11B0]/70 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        AI-driven Job application
                      </h4>
                      <span className="text-[10px] text-[#9810FA] dark:text-[#C27AFF] font-semibold">
                        Custom AI Pitches for Verified Tech Opportunities
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (!generatedJobPitch) handleGenerateJobPitch('ai_architect');
                      setShowJobModal(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#9810FA] hover:bg-[#8200DB] text-white text-[11px] font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1"
                  >
                    <span>Generate Pitch</span>
                    <Wand2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* AI-powered profile and post editing (Ultra Feature) */}
            {unlockedPlan === 'pro' && (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center">
                      <Wand2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        AI-powered profile and post editing
                      </h4>
                      <span className="text-[10px] text-[#4F39F6] dark:text-[#7C86FF] font-semibold">
                        Synthesizes GitHub, LinkedIn & Credentials
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleRegenerateAi}
                    disabled={isRegeneratingAi}
                    className="p-1.5 rounded-lg text-[#5A6577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Regenerate Bio with AI"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRegeneratingAi ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-[#E0E7FF] dark:border-[#312C85]/60 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                  {isRegeneratingAi ? (
                    <div className="py-2 text-center text-slate-400 flex items-center justify-center gap-2">
                      <Wand2 className="w-3.5 h-3.5 animate-pulse text-[#5A6577] dark:text-slate-400" />
                      <span>Rust AI is synthesizing your achievements...</span>
                    </div>
                  ) : (
                    <p>"{aiSummary}"</p>
                  )}
                </div>
              </div>
            )}

            {/* Ads Status Statement */}
            <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Ads Experience:</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {unlockedPlan === 'pro' ? 'No ads' : unlockedPlan === 'plus' ? 'Reduce Ads' : 'Ads'}
              </span>
            </div>

            {/* Upgrade to Cronium Ultra button if user is currently on Cronium Pro */}
            {unlockedPlan === 'plus' && (
              <button
                onClick={() => {
                  handleSelectAndUnlock('pro');
                }}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#9810FA] via-[#4F39F6] to-[#8200DB] hover:from-[#8200DB] hover:to-[#432DD7] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 shadow-lg shadow-[#9810FA]/25 transition-transform active:scale-95 cursor-pointer mt-2"
              >
                <Sparkles className="w-4 h-4 fill-white" />
                <span>Upgrade to Cronium Ultra — $0 first month, then $9.99 / month</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {/* Compare other plans link */}
            <button
              onClick={() => setUnlockedPlan(null)}
              className="w-full py-1 text-center text-xs font-semibold text-[#4F39F6] dark:text-[#7C86FF] hover:underline cursor-pointer block"
            >
              Compare all subscription statements &amp; plans
            </button>

            {/* Done CTA */}
            <button
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Continue with {PLAN_CONFIGS[unlockedPlan].name}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* State 0: Vertical Subscription Plans Layout (preserving exact Cronium statements & color palette) */
          <>
            {/* Fixed Modal Header */}
            <div className="px-5 pt-5 pb-4 flex items-start gap-2.5 shrink-0 relative z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 -ml-1 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-0.5"
                aria-label="Back from membership plans"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-start gap-3 text-left min-w-0">
                <CroniumLogo variant="app-icon" className="w-10 h-10 rounded-2xl shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold tracking-wide text-[#633BF5] dark:text-[#A78BFA] leading-none mb-1">
                    Cronium Membership
                  </p>
                  <h2 className="text-[18.5px] font-extrabold text-slate-950 dark:text-white font-display tracking-tight leading-snug">
                    Choose Your Plan
                  </h2>
                  <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    Scale your Nests, profile insights, Seeds access, and verification badge.
                  </p>
                </div>
              </div>
            </div>

            {/* Vertical Stacked Subscription Plan Cards */}
            <div className="p-4.5 space-y-3.5 overflow-y-auto flex-1 text-left relative z-10">
              {bannerNotice && (
                <div
                  role={bannerNotice.focusAddon ? 'button' : undefined}
                  tabIndex={bannerNotice.focusAddon ? 0 : undefined}
                  onClick={
                    bannerNotice.focusAddon
                      ? () => {
                          setIsCustomAddonsExpanded(true);
                          setAddonScrollTrigger((n) => n + 1);
                        }
                      : undefined
                  }
                  onKeyDown={
                    bannerNotice.focusAddon
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setIsCustomAddonsExpanded(true);
                            setAddonScrollTrigger((n) => n + 1);
                          }
                        }
                      : undefined
                  }
                  className={`p-3.5 rounded-2xl bg-gradient-to-r from-[#FAF5FF] via-[#EEF2FF] to-[#FAF5FF] dark:from-[#3C0366]/60 dark:via-[#1E1A4D]/60 dark:to-[#3C0366]/60 border border-[#C27AFF] dark:border-[#9810FA] shadow-xs flex items-start gap-2.5 ${
                    bannerNotice.focusAddon ? 'cursor-pointer hover:border-[#633BF5] transition-colors' : ''
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-extrabold text-[#3C0366] dark:text-white leading-snug">
                      {bannerNotice.title}
                    </p>
                    <p className="text-[12.5px] text-slate-700 dark:text-slate-300 leading-snug mt-0.5">
                      {bannerNotice.subtitle}
                    </p>
                  </div>
                </div>
              )}

              {/* 1. Free tier Card */}
              <div
                className={`p-4 rounded-3xl relative overflow-hidden transition-all ${
                  currentPlan === 'free'
                    ? 'bg-white dark:bg-slate-900 border-2 border-[#633BF5]/50 dark:border-[#7C86FF] shadow-xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs'
                }`}
              >
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[17px] font-extrabold text-slate-900 dark:text-white font-display flex items-center gap-1.5">
                        <span>{PLAN_CONFIGS.free.name}</span>
                      </h3>
                      <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 block mt-0.5">
                        {PLAN_CONFIGS.free.tagline}
                      </span>
                    </div>
                    <div className="text-right shrink-0 whitespace-nowrap">
                      <span className="text-[17px] font-black text-slate-900 dark:text-white">$ 0</span>
                      <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-200"> / Month</span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 text-[13.5px] text-slate-700 dark:text-slate-300 mt-3.5">
                    {PLAN_CONFIGS.free.statements.map((statement, idx) => (
                      <li key={idx} className="flex items-start gap-2 font-medium leading-snug">
                        <Check className="w-4 h-4 text-[#5A6577] dark:text-slate-400 mt-0.5 shrink-0 stroke-[2.5]" />
                        <span className="flex items-center gap-1.5 flex-wrap">
                          <span>{statement}</span>
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4">
                    {currentPlan === 'free' ? (
                      <div
                        aria-disabled="true"
                        className="w-full py-2.5 px-4 rounded-full font-bold text-[14px] flex items-center justify-center gap-1.5 bg-white dark:bg-slate-900 border-2 border-[#7C86FF] dark:border-[#615FFF] text-[#432DD7] dark:text-[#A3B3FF] shadow-2xs cursor-default select-none pointer-events-none"
                      >
                        <span>Current Plan ✓</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectAndUnlock('free')}
                        className="w-full py-2.5 px-4 rounded-full font-bold text-[14px] flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200"
                      >
                        <span>Select Free tier</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Only pay for what you need — Modular Mini-Dashboards (directly below Free tier) */}
              <CustomAddonsDashboard
                draft={draftAddons}
                active={activeAddons}
                onChangeDraft={setDraftAddons}
                onBuySingle={handleBuySingleAddon}
                isExpanded={isCustomAddonsExpanded}
                onToggleExpanded={() => setIsCustomAddonsExpanded((prev) => !prev)}
                lastPurchaseSummary={lastAddonPurchaseSummary}
                highlightedAddonKey={bannerNotice?.focusAddon ?? initialFocusAddon ?? null}
                scrollTrigger={addonScrollTrigger}
              />

              {/* 3. Cronium Pro Card */}
              <div
                className={`p-4 rounded-3xl relative overflow-hidden transition-all ${
                  currentPlan === 'plus'
                    ? 'bg-[#F5F2FF] dark:bg-[#1E1A4D]/80 border-2 border-[#633BF5] dark:border-[#8B5CF6] shadow-sm'
                    : 'bg-[#F7F5FF] dark:bg-[#1E1A4D]/65 border border-[#DDD0FF] dark:border-[#432DD7]/80 shadow-2xs'
                }`}
              >
                <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[17px] font-extrabold text-[#1E1A4D] dark:text-white font-display flex items-center gap-1.5">
                        <span>{PLAN_CONFIGS.plus.name}</span>
                        <VerificationBadge tier="purple" size={20} title="Purple badge verification" />
                      </h3>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#4F39F6] text-white uppercase tracking-wider shadow-2xs">
                        Popular
                      </span>
                    </div>
                    <span className="text-[13px] font-semibold text-[#432DD7] dark:text-[#A3B3FF] block mt-0.5">
                      {PLAN_CONFIGS.plus.tagline}
                    </span>
                  </div>
                  <div className="text-right shrink-0 whitespace-nowrap leading-tight">
                    <div className="flex items-baseline justify-end gap-1">
                      <span className="text-[19px] font-black text-slate-900 dark:text-white">$0</span>
                      <span className="text-[12px] font-bold text-slate-900 dark:text-slate-100">
                        1st mo
                      </span>
                    </div>
                    <span className="text-[12px] font-semibold text-slate-900 dark:text-slate-100 block mt-0.5">
                      then $4.99 / month
                    </span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-[13.5px] text-slate-800 dark:text-slate-200 mt-3.5">
                  {PLAN_CONFIGS.plus.statements.map((statement, idx) => (
                    <li key={idx} className="flex items-start gap-2 font-medium leading-snug">
                      <Check className="w-4 h-4 text-[#5A6577] dark:text-slate-400 mt-0.5 shrink-0 stroke-[2.5]" />
                      <span className="flex items-center gap-1.5 flex-wrap">
                        <span>{statement}</span>
                        {statement.toLowerCase().includes('purple badge') && (
                          <VerificationBadge tier="purple" size={16} title="Purple badge verification" />
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4">
                  {currentPlan === 'plus' ? (
                    <div
                      aria-disabled="true"
                      className="w-full py-2.5 px-4 rounded-full font-extrabold text-[14px] flex items-center justify-center gap-1.5 bg-white dark:bg-slate-900 border-2 border-[#615FFF] text-[#432DD7] dark:text-[#A3B3FF] shadow-2xs cursor-default select-none pointer-events-none"
                    >
                      <span>Current Plan ✓</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSelectAndUnlock('plus')}
                      className="w-full py-2.5 px-4 rounded-full font-extrabold text-[14px] flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] bg-[#4F39F6] hover:bg-[#432DD7] text-white shadow-md shadow-[#4F39F6]/20"
                    >
                      <span>Switch to Cronium Pro</span>
                    </button>
                  )}
                </div>
                </div>
              </div>

              {/* 4. Cronium Ultra Card */}
              <div
                ref={proCardRef}
                className={`p-4 rounded-3xl relative overflow-hidden transition-all ${
                  bannerNotice?.highlightPlan === 'pro'
                    ? 'bg-gradient-to-br from-[#FAF5FF] to-[#F3EEFF] dark:from-[#2B1055]/85 dark:to-[#1E1A4D]/85 border-2 border-[#7C3AED] dark:border-[#C27AFF] shadow-md ring-2 ring-[#7C3AED]/20'
                    : currentPlan === 'pro'
                    ? 'bg-gradient-to-br from-[#FAF5FF] to-[#F3EEFF] dark:from-[#2B1055]/80 dark:to-[#1E1A4D]/80 border-2 border-[#9333EA] dark:border-[#C27AFF] shadow-sm'
                    : 'bg-gradient-to-br from-[#FAF5FF] to-[#F5F2FF] dark:from-[#2B1055]/70 dark:to-[#1E1A4D]/70 border border-[#D8B4FE] dark:border-[#7C3AED]/80 shadow-2xs'
                }`}
              >
                <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[17px] font-extrabold text-[#3C0366] dark:text-white font-display flex items-center gap-1.5">
                        <span>{PLAN_CONFIGS.pro.name}</span>
                        <VerificationBadge tier="gold" size={20} title="Gold badge verification" />
                      </h3>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-gradient-to-r from-[#9810FA] to-[#4F39F6] text-white uppercase tracking-wider shadow-2xs">
                        Best Value
                      </span>
                    </div>
                    <span className="text-[13px] font-semibold text-[#8200DB] dark:text-[#DAB2FF] block mt-0.5">
                      {PLAN_CONFIGS.pro.tagline}
                    </span>
                  </div>
                  <div className="text-right shrink-0 whitespace-nowrap leading-tight">
                    <div className="flex items-baseline justify-end gap-1">
                      <span className="text-[19px] font-black text-slate-900 dark:text-white">$0</span>
                      <span className="text-[12px] font-bold text-slate-900 dark:text-slate-100">
                        1st mo
                      </span>
                    </div>
                    <span className="text-[12px] font-semibold text-slate-900 dark:text-slate-100 block mt-0.5">
                      then $9.99 / month
                    </span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-[13.5px] text-slate-800 dark:text-slate-200 mt-3.5">
                  {PLAN_CONFIGS.pro.statements.map((statement, idx) => (
                    <li key={idx} className="flex items-start gap-2 font-medium leading-snug">
                      <Check className="w-4 h-4 text-[#5A6577] dark:text-slate-400 mt-0.5 shrink-0 stroke-[2.5]" />
                      <span className="flex items-center gap-1.5 flex-wrap">
                        <span>{statement}</span>
                        {statement.toLowerCase().includes('job application') && (
                          <Briefcase className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                        )}
                        {statement.toLowerCase().includes('gold badge') && (
                          <VerificationBadge tier="gold" size={16} title="Gold badge verification" />
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4">
                  {currentPlan === 'pro' ? (
                    <div
                      aria-disabled="true"
                      className="w-full py-2.5 px-4 rounded-full font-extrabold text-[14px] flex items-center justify-center gap-1.5 bg-white dark:bg-slate-900 border-2 border-[#AD46FF] text-[#8200DB] dark:text-[#DAB2FF] shadow-2xs cursor-default select-none pointer-events-none"
                    >
                      <span>Current Plan ✓</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSelectAndUnlock('pro')}
                      className="w-full py-2.5 px-4 rounded-full font-extrabold text-[14px] flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] bg-gradient-to-r from-[#9810FA] via-[#4F39F6] to-[#8200DB] hover:from-[#8200DB] hover:to-[#432DD7] text-white shadow-md shadow-[#9810FA]/25"
                    >
                      <span>Switch to Cronium Ultra</span>
                    </button>
                  )}
                </div>
                </div>
              </div>
            </div>

            {isCustomAddonsExpanded && (
              <CustomAddonsStickyCheckoutBar
                draft={draftAddons}
                onReset={() => setDraftAddons({ ...EMPTY_ADDONS_SELECTION })}
                onCheckoutBundle={handleCheckoutCustomBundle}
              />
            )}
          </>
        )}
      </div>

      {/* AI Job Application Modal (Ultra Feature) */}
      {showJobModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200/80 dark:border-slate-800 text-left space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowJobModal(false)}
                className="p-1.5 -ml-1 rounded-full text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                aria-label="Back from AI Job Application"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                    AI-driven Job application
                  </h3>
                  <span className="text-[10px] text-[#9810FA] dark:text-[#C27AFF] font-semibold">
                    Cronium Ultra Verified Pitch Generator
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Target Role
              </label>
              <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                {[
                  { id: 'ai_architect', label: 'AI Architect' },
                  { id: 'distributed_lead', label: 'Systems Lead' },
                  { id: 'crypto_engineer', label: 'Crypto Eng' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleGenerateJobPitch(tab.id as 'ai_architect' | 'distributed_lead' | 'crypto_engineer')}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      selectedJobRole === tab.id
                        ? 'bg-[#9810FA] text-white border-[#9810FA] shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans min-h-[110px] flex items-center">
              {isGeneratingJob ? (
                <div className="flex items-center justify-center gap-2 w-full text-slate-400">
                  <Wand2 className="w-4 h-4 animate-spin text-[#5A6577] dark:text-slate-400" />
                  <span>Synthesizing application pitch with verified credentials...</span>
                </div>
              ) : (
                <p>{generatedJobPitch}</p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedJobPitch);
                  setShowJobModal(false);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#9810FA] hover:bg-[#8200DB] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Copy Application Pitch</span>
              </button>
              <button
                onClick={() => setShowJobModal(false)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

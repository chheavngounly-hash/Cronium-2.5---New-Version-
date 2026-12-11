import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { TapButton } from '../utils/mobileTap';
import {
  ArrowLeft,
  X,
  Plus,
  Trash2,
  PencilLine,
  Check,
  Trophy,
  Building2,
  BarChart3,
  RotateCcw,
} from 'lucide-react';
import { TalentShowcaseIcon, TALENT_SHOWCASE_ICON_OPTIONS } from './TalentShowcaseIcon';
import { RealisticBrandIcon } from './RealisticBrandIcons';

export type SocialLinkPlatform =
  | 'x'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'discord'
  | 'website'
  | 'portfolio'
  | 'substack'
  | 'other';

export interface SocialProfileLink {
  id: string;
  platform: SocialLinkPlatform;
  label: string;
  url: string;
}

export interface AchievementItem {
  id: string;
  icon: string;
  title: string;
  organization: string;
  year: string;
  badge: string;
  description: string;
}

export interface AchievementMetrics {
  honors: string;
  patents: string;
  contributor: string;
}

export interface ProfileMetricsOverride {
  communities?: number;
  connections?: number;
  achievements?: number;
}

export const SOCIAL_PLATFORM_OPTIONS: Array<{
  id: SocialLinkPlatform;
  label: string;
  placeholder: string;
  defaultUrl: string;
  colorClass: string;
  bgClass: string;
}> = [
  {
    id: 'x',
    label: 'X / Twitter',
    placeholder: 'x.com/username',
    defaultUrl: 'x.com/jennies',
    colorClass: 'text-slate-900 dark:text-white',
    bgClass: 'bg-slate-900/10 dark:bg-white/10',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    placeholder: 'instagram.com/username',
    defaultUrl: 'instagram.com/jennies',
    colorClass: 'text-pink-600 dark:text-pink-400',
    bgClass: 'bg-pink-500/10',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    placeholder: 'youtube.com/@channel',
    defaultUrl: 'youtube.com/@jennies',
    colorClass: 'text-red-600 dark:text-red-400',
    bgClass: 'bg-red-500/10',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    placeholder: 'tiktok.com/@username',
    defaultUrl: 'tiktok.com/@jennies',
    colorClass: 'text-slate-900 dark:text-white',
    bgClass: 'bg-slate-900/10 dark:bg-white/10',
  },
  {
    id: 'discord',
    label: 'Discord',
    placeholder: 'discord.gg/invite',
    defaultUrl: 'discord.gg/jennies',
    colorClass: 'text-indigo-600 dark:text-indigo-400',
    bgClass: 'bg-indigo-500/10',
  },
  {
    id: 'website',
    label: 'Website',
    placeholder: 'yourdomain.com',
    defaultUrl: 'jenniesvance.com',
    colorClass: 'text-emerald-600 dark:text-emerald-400',
    bgClass: 'bg-emerald-500/10',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    placeholder: 'portfolio.dev/you',
    defaultUrl: 'portfolio.dev/jennies',
    colorClass: 'text-violet-600 dark:text-violet-400',
    bgClass: 'bg-violet-500/10',
  },
  {
    id: 'substack',
    label: 'Substack',
    placeholder: 'you.substack.com',
    defaultUrl: 'jennies.substack.com',
    colorClass: 'text-orange-600 dark:text-orange-400',
    bgClass: 'bg-orange-500/10',
  },
  {
    id: 'other',
    label: 'Other Link',
    placeholder: 'https://example.com',
    defaultUrl: 'jennies.network',
    colorClass: 'text-sky-600 dark:text-sky-400',
    bgClass: 'bg-sky-500/10',
  },
];

export const ACHIEVEMENT_ICONS = TALENT_SHOWCASE_ICON_OPTIONS.map((opt) => opt.value);

export function normalizeExternalHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function formatDisplayUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

export function normalizeLinkKey(rawUrl: string): string {
  return formatDisplayUrl(rawUrl).replace(/^www\./i, '').toLowerCase();
}

export const SocialPlatformIcon: React.FC<{
  platform: SocialLinkPlatform;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}> = ({ platform, size = 'sm', className = '' }) => (
  <RealisticBrandIcon kind={platform} size={size} className={className} />
);

export function getPlatformMeta(platform: SocialLinkPlatform) {
  return (
    SOCIAL_PLATFORM_OPTIONS.find((opt) => opt.id === platform) ||
    SOCIAL_PLATFORM_OPTIONS[SOCIAL_PLATFORM_OPTIONS.length - 1]
  );
}

interface PendingSocialDraft {
  draftId: string;
  platform: SocialLinkPlatform;
  label: string;
  url: string;
}

interface EditIdentityModalProps {
  isOpen: boolean;
  onClose: () => void;
  workEmail: string;
  linkedinUrl: string;
  githubUrl: string;
  socialLinks: SocialProfileLink[];
  onSave: (
    data: {
      workEmail: string;
      linkedinUrl: string;
      githubUrl: string;
      socialLinks: SocialProfileLink[];
    },
    options?: { silent?: boolean }
  ) => void;
}

export const EditIdentityModal: React.FC<EditIdentityModalProps> = ({
  isOpen,
  onClose,
  workEmail,
  linkedinUrl,
  githubUrl,
  socialLinks,
  onSave,
}) => {
  const [draftEmail, setDraftEmail] = useState(workEmail);
  const [draftLinkedin, setDraftLinkedin] = useState(linkedinUrl);
  const [draftGithub, setDraftGithub] = useState(githubUrl);
  const [draftLinks, setDraftLinks] = useState<SocialProfileLink[]>(socialLinks);
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);

  // Multi-select pending platforms so users can choose multiple platforms at once
  const [pendingDrafts, setPendingDrafts] = useState<PendingSocialDraft[]>([]);
  const wasOpenRef = useRef(false);

  const sanitizeAndDedupeLinks = (
    links: SocialProfileLink[],
    linkedinVal = draftLinkedin,
    githubVal = draftGithub
  ): SocialProfileLink[] => {
    const seenPlatforms = new Set<SocialLinkPlatform>();
    const seenUrlKeys = new Set<string>();
    const linkedinKey = normalizeLinkKey(linkedinVal);
    const githubKey = normalizeLinkKey(githubVal);
    if (linkedinKey) seenUrlKeys.add(linkedinKey);
    if (githubKey) seenUrlKeys.add(githubKey);

    const unique: SocialProfileLink[] = [];
    for (const l of links) {
      const cleanedUrl = formatDisplayUrl(l.url);
      const urlKey = normalizeLinkKey(cleanedUrl);
      if (!cleanedUrl || !urlKey) continue;
      if (seenPlatforms.has(l.platform) || seenUrlKeys.has(urlKey)) continue;
      seenPlatforms.add(l.platform);
      seenUrlKeys.add(urlKey);
      unique.push({
        ...l,
        label: l.label.trim() || getPlatformMeta(l.platform).label,
        url: cleanedUrl,
      });
    }
    return unique;
  };

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setDraftEmail(workEmail);
      setDraftLinkedin(linkedinUrl);
      setDraftGithub(githubUrl);
      setDraftLinks(sanitizeAndDedupeLinks(socialLinks, linkedinUrl, githubUrl));
      setPendingDrafts([]);
      setDuplicateNotice(null);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, workEmail, linkedinUrl, githubUrl, socialLinks]);

  if (!isOpen) return null;

  // Platforms already added to Identity & Credentials — hidden from the add selector
  const addedPlatforms = new Set<SocialLinkPlatform>(draftLinks.map((l) => l.platform));
  const availablePlatforms = SOCIAL_PLATFORM_OPTIONS.filter((opt) => !addedPlatforms.has(opt.id));

  // Primary credential URL keys (LinkedIn & GitHub) for duplicate detection
  const primaryUrlKeys = new Set<string>();
  const linkedinKey = normalizeLinkKey(draftLinkedin);
  const githubKey = normalizeLinkKey(draftGithub);
  if (linkedinKey) primaryUrlKeys.add(linkedinKey);
  if (githubKey) primaryUrlKeys.add(githubKey);

  // Detect any duplicate URLs among active edited links
  const duplicateExistingIds = new Set<string>();
  const seenExistingUrlMap = new Map<string, string>();
  for (const link of draftLinks) {
    const key = normalizeLinkKey(link.url);
    if (!key) continue;
    if (primaryUrlKeys.has(key)) {
      duplicateExistingIds.add(link.id);
    } else if (seenExistingUrlMap.has(key)) {
      duplicateExistingIds.add(link.id);
      duplicateExistingIds.add(seenExistingUrlMap.get(key)!);
    } else {
      seenExistingUrlMap.set(key, link.id);
    }
  }

  // Detect any duplicate URLs or platforms among pending drafts
  const duplicatePendingIds = new Set<string>();
  const usedUrlKeys = new Set<string>([...primaryUrlKeys, ...seenExistingUrlMap.keys()]);
  const usedPendingPlatforms = new Set<SocialLinkPlatform>();
  for (const draft of pendingDrafts) {
    const key = normalizeLinkKey(draft.url);
    if (
      addedPlatforms.has(draft.platform) ||
      usedPendingPlatforms.has(draft.platform) ||
      (key && usedUrlKeys.has(key))
    ) {
      duplicatePendingIds.add(draft.draftId);
    } else {
      usedPendingPlatforms.add(draft.platform);
      if (key) usedUrlKeys.add(key);
    }
  }

  const syncLiveToProfile = (
    nextLinks: SocialProfileLink[],
    overrides?: { email?: string; linkedin?: string; github?: string }
  ) => {
    const emailVal = (overrides?.email ?? draftEmail).trim() || workEmail;
    const linkedinVal = formatDisplayUrl(overrides?.linkedin ?? draftLinkedin);
    const githubVal = formatDisplayUrl(overrides?.github ?? draftGithub);
    onSave(
      {
        workEmail: emailVal,
        linkedinUrl: linkedinVal,
        githubUrl: githubVal,
        socialLinks: sanitizeAndDedupeLinks(nextLinks, linkedinVal, githubVal),
      },
      { silent: true }
    );
  };

  const handleTogglePlatformChoice = (platform: SocialLinkPlatform) => {
    if (addedPlatforms.has(platform)) return;
    setDuplicateNotice(null);
    const meta = getPlatformMeta(platform);
    setPendingDrafts((prev) => {
      const existing = prev.find((d) => d.platform === platform);
      if (existing) {
        return prev.filter((d) => d.platform !== platform);
      }
      return [
        ...prev,
        {
          draftId: `draft_${platform}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          platform,
          label: meta.label,
          url: meta.defaultUrl,
        },
      ];
    });
  };

  const handleUpdatePendingDraft = (draftId: string, field: 'label' | 'url', value: string) => {
    setDuplicateNotice(null);
    setPendingDrafts((prev) =>
      prev.map((d) => (d.draftId === draftId ? { ...d, [field]: value } : d))
    );
  };

  const handleRemovePendingDraft = (draftId: string) => {
    setDuplicateNotice(null);
    setPendingDrafts((prev) => prev.filter((d) => d.draftId !== draftId));
  };

  const collectUniquePendingEntries = (drafts: PendingSocialDraft[]) => {
    const seenPlatforms = new Set<SocialLinkPlatform>(draftLinks.map((l) => l.platform));
    const seenUrls = new Set<string>(primaryUrlKeys);
    for (const l of draftLinks) {
      const k = normalizeLinkKey(l.url);
      if (k) seenUrls.add(k);
    }

    const added: SocialProfileLink[] = [];
    const addedDraftIds = new Set<string>();
    let skippedDuplicate = false;

    drafts.forEach((d, idx) => {
      const meta = getPlatformMeta(d.platform);
      const cleanedUrl = formatDisplayUrl(d.url);
      const urlKey = normalizeLinkKey(cleanedUrl);
      if (!cleanedUrl || !urlKey) return;

      if (seenPlatforms.has(d.platform) || seenUrls.has(urlKey)) {
        skippedDuplicate = true;
        return;
      }

      seenPlatforms.add(d.platform);
      seenUrls.add(urlKey);
      addedDraftIds.add(d.draftId);
      added.push({
        id: `link_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        platform: d.platform,
        label: d.label.trim() || meta.label,
        url: cleanedUrl,
      });
    });

    return { added, addedDraftIds, skippedDuplicate };
  };

  const handleAddSelectedLinks = () => {
    const { added, addedDraftIds, skippedDuplicate } = collectUniquePendingEntries(pendingDrafts);
    if (skippedDuplicate) {
      setDuplicateNotice('Duplicate links cannot be added. Each platform and URL must be unique.');
    } else {
      setDuplicateNotice(null);
    }

    if (added.length === 0) return;

    const nextLinks = [...draftLinks, ...added];
    setDraftLinks(nextLinks);
    // Remove added platforms from pendingDrafts (and their chips automatically disappear from the selector)
    setPendingDrafts((prev) =>
      prev.filter((d) => !addedDraftIds.has(d.draftId) && !added.some((a) => a.platform === d.platform))
    );
    syncLiveToProfile(nextLinks);
  };

  const handleUpdateExistingLink = (id: string, field: 'label' | 'url', value: string) => {
    setDuplicateNotice(null);
    const nextLinks = draftLinks.map((link) =>
      link.id === id ? { ...link, [field]: value } : link
    );
    setDraftLinks(nextLinks);
    syncLiveToProfile(nextLinks);
  };

  const handleRemoveExistingLink = (id: string) => {
    setDuplicateNotice(null);
    const nextLinks = draftLinks.filter((link) => link.id !== id);
    setDraftLinks(nextLinks);
    syncLiveToProfile(nextLinks);
  };

  const handleSaveAll = () => {
    if (duplicateExistingIds.size > 0 || duplicatePendingIds.size > 0) {
      setDuplicateNotice('Duplicate links are not allowed. Please update or remove duplicate URLs.');
      return;
    }

    const { added, skippedDuplicate } = collectUniquePendingEntries(pendingDrafts);
    if (skippedDuplicate) {
      setDuplicateNotice('Duplicate links are not allowed. Please update or remove duplicate URLs.');
      return;
    }

    const finalLinkedin = formatDisplayUrl(draftLinkedin);
    const finalGithub = formatDisplayUrl(draftGithub);
    const finalLinks = sanitizeAndDedupeLinks([...draftLinks, ...added], finalLinkedin, finalGithub);

    onSave(
      {
        workEmail: draftEmail.trim() || workEmail,
        linkedinUrl: finalLinkedin,
        githubUrl: finalGithub,
        socialLinks: finalLinks,
      },
      { silent: false }
    );
    onClose();
  };

  const readyPendingCount = pendingDrafts.filter(
    (d) => formatDisplayUrl(d.url).length > 0 && !duplicatePendingIds.has(d.draftId)
  ).length;
  const hasAnyDuplicate = duplicateExistingIds.size > 0 || duplicatePendingIds.size > 0;

  const modalMarkup = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[436px] max-h-[min(90dvh,736px)] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
          <TapButton
            onAction={onClose}
            className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Back from Edit Verified Links"
          >
            <ArrowLeft className="w-4 h-4" />
          </TapButton>
          <div className="w-9 h-9 rounded-xl bg-[#F5F2FF] dark:bg-violet-950/70 text-[#633BF5] dark:text-violet-400 flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[17px] font-extrabold text-slate-900 dark:text-white font-display leading-tight truncate">
              Edit Verified Links
            </h3>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate">
              Update credentials and add unique social or custom links
            </p>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 overflow-y-auto overscroll-contain space-y-4 flex-1 min-h-0">
          {duplicateNotice && (
            <div className="px-3 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-[12px] font-semibold text-rose-700 dark:text-rose-300">
              {duplicateNotice}
            </div>
          )}

          {/* Primary Credentials */}
          <div className="space-y-3">
            <span className="text-[12.5px] font-bold text-slate-500 dark:text-slate-400 tracking-tight block">
              Verified credentials
            </span>

            <div>
              <label className="text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <RealisticBrandIcon kind="email" size="xs" />
                <span>Work Email</span>
              </label>
              <input
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full text-[13.5px] placeholder:text-[13px] px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <RealisticBrandIcon kind="linkedin" size="xs" />
                <span>LinkedIn Profile</span>
              </label>
              <input
                type="text"
                value={draftLinkedin}
                onChange={(e) => setDraftLinkedin(e.target.value)}
                placeholder="linkedin.com/in/your-handle"
                className="w-full text-[13.5px] placeholder:text-[13px] px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <RealisticBrandIcon kind="github" size="xs" />
                <span>GitHub Profile</span>
              </label>
              <input
                type="text"
                value={draftGithub}
                onChange={(e) => setDraftGithub(e.target.value)}
                placeholder="github.com/your-handle"
                className="w-full text-[13.5px] placeholder:text-[13px] px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Existing Social & Custom Links (Synced live with Identity & Credentials) */}
          {draftLinks.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-bold text-slate-500 dark:text-slate-400 tracking-tight">
                  Active social &amp; other links ({draftLinks.length})
                </span>
              </div>

              <div className="space-y-2">
                {draftLinks.map((link) => {
                  const meta = getPlatformMeta(link.platform);
                  const isDup = duplicateExistingIds.has(link.id);
                  return (
                    <div
                      key={link.id}
                      className={`p-2.5 rounded-2xl border space-y-2 ${
                        isDup
                          ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                          : 'bg-slate-50/90 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <RealisticBrandIcon kind={link.platform} size="sm" />
                          <input
                            type="text"
                            value={link.label}
                            onChange={(e) =>
                              handleUpdateExistingLink(link.id, 'label', e.target.value)
                            }
                            placeholder="Link label"
                            className="flex-1 min-w-0 text-[13px] placeholder:text-[13px] font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none border-b border-transparent focus:border-indigo-500 py-0.5"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveExistingLink(link.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer shrink-0"
                          title="Remove link immediately"
                          aria-label={`Remove ${link.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={link.url}
                        onChange={(e) => handleUpdateExistingLink(link.id, 'url', e.target.value)}
                        placeholder={meta.placeholder}
                        className={`w-full text-[13px] placeholder:text-[13px] px-2.5 py-2 bg-white dark:bg-slate-900 rounded-xl border focus:outline-none text-slate-700 dark:text-slate-200 ${
                          isDup
                            ? 'border-rose-400 dark:border-rose-700 focus:border-rose-500'
                            : 'border-slate-200 dark:border-slate-700 focus:border-indigo-500'
                        }`}
                      />
                      {isDup && (
                        <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          Duplicate link — this URL is already added.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add Multiple Social Media or Other Links — each platform bar disappears after being added */}
          {availablePlatforms.length > 0 ? (
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-bold text-slate-500 dark:text-slate-400 tracking-tight">
                  Add social media or other links
                </span>
                {pendingDrafts.length > 0 && (
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                    {pendingDrafts.length} selected
                  </span>
                )}
              </div>

              {/* Multi-Select Platform Selector Grid (only shows platforms not yet added) */}
              <div className="flex flex-wrap gap-1.5">
                {availablePlatforms.map((opt) => {
                  const isSelected = pendingDrafts.some((d) => d.platform === opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleTogglePlatformChoice(opt.id)}
                      className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border active:scale-95 ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
                      ) : (
                        <RealisticBrandIcon kind={opt.id} size="xs" />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Inputs for EVERY selected platform */}
              {pendingDrafts.length > 0 ? (
                <div className="space-y-2.5">
                  {pendingDrafts.map((draft) => {
                    const meta = getPlatformMeta(draft.platform);
                    const isDup = duplicatePendingIds.has(draft.draftId);
                    return (
                      <div
                        key={draft.draftId}
                        className={`p-2.5 rounded-2xl border space-y-2 ${
                          isDup
                            ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                            : 'bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-200/80 dark:border-indigo-800/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <RealisticBrandIcon kind={draft.platform} size="sm" />
                            <span className="text-[12.5px] font-bold text-slate-800 dark:text-slate-100 truncate">
                              {meta.label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemovePendingDraft(draft.draftId)}
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                            aria-label={`Deselect ${meta.label}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={draft.label}
                            onChange={(e) =>
                              handleUpdatePendingDraft(draft.draftId, 'label', e.target.value)
                            }
                            placeholder="Display label"
                            className="w-full text-[13px] placeholder:text-[13px] px-2.5 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
                          />
                          <input
                            type="text"
                            value={draft.url}
                            onChange={(e) =>
                              handleUpdatePendingDraft(draft.draftId, 'url', e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddSelectedLinks();
                              }
                            }}
                            placeholder={meta.placeholder}
                            className={`w-full text-[13px] placeholder:text-[13px] px-2.5 py-2 bg-white dark:bg-slate-900 rounded-xl border focus:outline-none text-slate-900 dark:text-white ${
                              isDup
                                ? 'border-rose-400 dark:border-rose-700 focus:border-rose-500'
                                : 'border-slate-200 dark:border-slate-700 focus:border-indigo-500'
                            }`}
                          />
                        </div>
                        {isDup && (
                          <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                            This link is already added — enter a unique URL.
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleAddSelectedLinks}
                    disabled={readyPendingCount === 0}
                    className="w-full py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {readyPendingCount > 1
                        ? `Add ${readyPendingCount} Links to Profile`
                        : 'Add Link to Profile'}
                    </span>
                  </button>
                </div>
              ) : (
                <p className="text-[12px] text-slate-400 dark:text-slate-500">
                  Select one or more platforms above to enter their links and add them to Identity &amp; Credentials.
                </p>
              )}
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[12px] font-medium text-slate-400 dark:text-slate-500 text-center py-1">
                All available social media &amp; link platforms have been added.
              </p>
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <TapButton
            onAction={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[13px] font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer touch-manipulation"
          >
            Close
          </TapButton>
          <TapButton
            onAction={handleSaveAll}
            disabled={hasAnyDuplicate}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed active:scale-[0.98] touch-manipulation"
          >
            <Check className="w-4 h-4" />
            <span>Save Changes</span>
          </TapButton>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalMarkup, document.body) : modalMarkup;
};

interface EditAchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: AchievementItem[];
  metrics: AchievementMetrics;
  initialEditId?: string | null;
  onSave: (
    achievements: AchievementItem[],
    metrics: AchievementMetrics,
    options?: { silent?: boolean }
  ) => void;
}

export const EditAchievementsModal: React.FC<EditAchievementsModalProps> = ({
  isOpen,
  onClose,
  achievements,
  metrics,
  initialEditId = null,
  onSave,
}) => {
  const [draftList, setDraftList] = useState<AchievementItem[]>(achievements);
  const [draftMetrics, setDraftMetrics] = useState<AchievementMetrics>(metrics);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const [formIcon, setFormIcon] = useState('🏆');
  const [formTitle, setFormTitle] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formYear, setFormYear] = useState('2025');
  const [formBadge, setFormBadge] = useState('Verified Honor');
  const [formDesc, setFormDesc] = useState('');
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setDraftList(achievements);
      setDraftMetrics(metrics);
      setIsAddingNew(false);
      if (initialEditId) {
        const target = achievements.find((a) => a.id === initialEditId);
        if (target) {
          setEditingId(target.id);
          setFormIcon(target.icon);
          setFormTitle(target.title);
          setFormOrg(target.organization);
          setFormYear(target.year);
          setFormBadge(target.badge);
          setFormDesc(target.description);
          wasOpenRef.current = true;
          return;
        }
      }
      setEditingId(null);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, achievements, metrics, initialEditId]);

  if (!isOpen) return null;

  const normalizeMetrics = (m: AchievementMetrics, count: number): AchievementMetrics => ({
    honors: m.honors.trim() || '1st',
    patents: m.patents.trim() || String(count),
    contributor: m.contributor.trim() || 'Top 0.1%',
  });

  const startEditItem = (item: AchievementItem) => {
    setIsAddingNew(false);
    setEditingId(item.id);
    setFormIcon(item.icon);
    setFormTitle(item.title);
    setFormOrg(item.organization);
    setFormYear(item.year);
    setFormBadge(item.badge);
    setFormDesc(item.description);
  };

  const startAddItem = () => {
    setEditingId(null);
    setIsAddingNew(true);
    setFormIcon('🏆');
    setFormTitle('');
    setFormOrg('');
    setFormYear(String(new Date().getFullYear()));
    setFormBadge('Honor');
    setFormDesc('');
  };

  const commitActiveForm = (instantPersist = true): AchievementItem[] => {
    if (!editingId && !isAddingNew) return draftList;
    const trimmedTitle = formTitle.trim();
    if (!trimmedTitle) {
      setEditingId(null);
      setIsAddingNew(false);
      return draftList;
    }

    const updatedItem: AchievementItem = {
      id: editingId || `ach_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      icon: formIcon || '🏆',
      title: trimmedTitle,
      organization: formOrg.trim() || 'Cronium Verified Registry',
      year: formYear.trim() || String(new Date().getFullYear()),
      badge: formBadge.trim() || 'Honor',
      description: formDesc.trim() || 'Verified milestone recognized across the Cronium network.',
    };

    const nextList = editingId
      ? draftList.map((item) => (item.id === editingId ? updatedItem : item))
      : [updatedItem, ...draftList];

    setDraftList(nextList);
    setEditingId(null);
    setIsAddingNew(false);

    if (instantPersist) {
      onSave(nextList, normalizeMetrics(draftMetrics, nextList.length), { silent: true });
    }
    return nextList;
  };

  const handleDeleteItem = (id: string) => {
    const nextList = draftList.filter((item) => item.id !== id);
    setDraftList(nextList);
    if (editingId === id) {
      setEditingId(null);
    }
    // Persist deletion immediately so Key Achievements updates instantly
    onSave(nextList, normalizeMetrics(draftMetrics, nextList.length), { silent: true });
  };

  const handleMetricChange = (field: keyof AchievementMetrics, value: string) => {
    const nextMetrics = { ...draftMetrics, [field]: value };
    setDraftMetrics(nextMetrics);
    onSave(draftList, normalizeMetrics(nextMetrics, draftList.length), { silent: true });
  };

  const handleSaveAll = () => {
    const finalList = commitActiveForm(false);
    onSave(finalList, normalizeMetrics(draftMetrics, finalList.length), { silent: false });
    onClose();
  };

  const isEditingFormOpen = Boolean(editingId || isAddingNew);

  const modalMarkup = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[436px] max-h-[min(90dvh,736px)] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
          <TapButton
            onAction={onClose}
            className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Back from Edit Talent Showcase"
          >
            <ArrowLeft className="w-4 h-4" />
          </TapButton>
          <div className="w-10 h-10 rounded-[13px] bg-[#F2EFFF] dark:bg-violet-950/70 text-[#5B35F8] dark:text-[#9D78FF] flex items-center justify-center shrink-0">
            <Trophy className="w-[19px] h-[19px] stroke-[2]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[17px] font-extrabold text-slate-900 dark:text-white font-display leading-tight truncate">
              Edit Talent Showcase
            </h3>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate">
              Changes update your profile immediately
            </p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto overscroll-contain space-y-4 flex-1 min-h-0">
          {isEditingFormOpen ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  {isAddingNew ? 'New Highlight' : 'Edit Highlight'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setIsAddingNew(false);
                  }}
                  className="text-[12.5px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  Back to list
                </button>
              </div>

              {/* Icon Picker */}
              <div>
                <label className="text-[12px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Icon
                </label>
                <div className="flex flex-wrap gap-2">
                  {TALENT_SHOWCASE_ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFormIcon(opt.value)}
                      title={opt.label}
                      aria-label={opt.label}
                      className={`p-0.5 rounded-[14px] border-2 transition-all cursor-pointer ${
                        formIcon === opt.value
                          ? 'border-[#5B35F8] ring-2 ring-[#5B35F8]/20 scale-[1.03]'
                          : 'border-transparent hover:border-[#5B35F8]/30'
                      }`}
                    >
                      <TalentShowcaseIcon icon={opt.value} size="sm" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Highlight Title
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Self-Watering Balcony Herb Box"
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                />
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Group or Event
                </label>
                <input
                  type="text"
                  value={formOrg}
                  onChange={(e) => setFormOrg(e.target.value)}
                  placeholder="e.g. Weekend Home Project"
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[12px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Year / Period
                  </label>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    placeholder="2025"
                    data-nest-modal-field="14"
                    data-create-nest-placeholder="14"
                    className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value)}
                    placeholder="Featured Project"
                    data-nest-modal-field="14"
                    data-create-nest-placeholder="14"
                    className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[12px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Share what you built or why this moment stood out..."
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-4 py-3 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                />
              </div>

              <TapButton
                onAction={() => commitActiveForm(true)}
                disabled={!formTitle.trim()}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs touch-manipulation"
              >
                <Check className="w-4 h-4" />
                <span>{isAddingNew ? 'Add Highlight' : 'Save Highlight'}</span>
              </TapButton>
            </div>
          ) : (
            <>
              {/* Summary Metrics Editor */}
              <div className="space-y-2">
                <span className="text-[12px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Highlights Summary
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11.5px] font-semibold text-slate-400 block mb-1">
                      Honor
                    </label>
                    <input
                      type="text"
                      value={draftMetrics.honors}
                      onChange={(e) => handleMetricChange('honors', e.target.value)}
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-full text-[14px] font-bold text-center px-2 py-2 bg-[#F8FAFC] dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 text-slate-900 dark:text-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-[11.5px] font-semibold text-slate-400 block mb-1">
                      Projects &amp; Works
                    </label>
                    <input
                      type="text"
                      value={draftMetrics.patents}
                      onChange={(e) => handleMetricChange('patents', e.target.value)}
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-full text-[14px] font-bold text-center px-2 py-2 bg-[#F8FAFC] dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 text-slate-900 dark:text-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-[11.5px] font-semibold text-slate-400 block mb-1">
                      Contributor
                    </label>
                    <input
                      type="text"
                      value={draftMetrics.contributor}
                      onChange={(e) => handleMetricChange('contributor', e.target.value)}
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      className="w-full text-[14px] font-bold text-center px-2 py-2 bg-[#F8FAFC] dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 text-[#5B35F8] dark:text-[#9D78FF] transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Add New Achievement Button */}
              <button
                type="button"
                onClick={startAddItem}
                className="w-full py-2.5 px-3 rounded-xl bg-[#F2EFFF] hover:bg-[#E7E1FF] dark:bg-violet-950/60 dark:hover:bg-violet-900/70 text-[#5B35F8] dark:text-[#9D78FF] border border-[#5B35F8]/20 dark:border-violet-800 text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Talent Showcase</span>
              </button>

              {/* Talent Showcase List */}
              <div className="space-y-2.5">
                {draftList.length === 0 ? (
                  <p className="text-center text-[13px] text-slate-400 py-6">
                    No showcase highlights yet. Tap Add Talent Showcase above to add one.
                  </p>
                ) : (
                  draftList.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-[16px] bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 shadow-[0_1px_6px_rgba(15,23,42,0.03)] flex items-start justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <TalentShowcaseIcon icon={item.icon} size="sm" />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </h4>
                          <p className="text-[12px] font-medium text-[#5B35F8] dark:text-[#9D78FF] truncate">
                            {item.organization}
                          </p>
                          <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                            {item.year} · {item.badge}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditItem(item)}
                          className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors cursor-pointer"
                          title="Edit achievement"
                          aria-label={`Edit ${item.title}`}
                        >
                          <PencilLine className="w-4 h-4 stroke-[2]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                          title="Delete achievement immediately"
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <TapButton
            onAction={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[13px] font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer touch-manipulation"
          >
            Close
          </TapButton>
          <TapButton
            onAction={handleSaveAll}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer active:scale-[0.98] touch-manipulation"
          >
            <Check className="w-4 h-4" />
            <span>Save Changes</span>
          </TapButton>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalMarkup, document.body) : modalMarkup;
};

interface EditProfileMetricsModalProps {
  isOpen: boolean;
  onClose: () => void;
  communitiesCount: number;
  connectionsCount: number;
  achievementsCount: number;
  hasCustomOverrides: boolean;
  onSave: (next: ProfileMetricsOverride) => void;
  onResetToAuto: () => void;
}

export const EditProfileMetricsModal: React.FC<EditProfileMetricsModalProps> = ({
  isOpen,
  onClose,
  communitiesCount,
  connectionsCount,
  achievementsCount,
  hasCustomOverrides,
  onSave,
  onResetToAuto,
}) => {
  const [communitiesInput, setCommunitiesInput] = useState(String(communitiesCount));
  const [connectionsInput, setConnectionsInput] = useState(String(connectionsCount));
  const [achievementsInput, setAchievementsInput] = useState(String(achievementsCount));

  useEffect(() => {
    if (isOpen) {
      setCommunitiesInput(String(communitiesCount));
      setConnectionsInput(String(connectionsCount));
      setAchievementsInput(String(achievementsCount));
    }
  }, [isOpen, communitiesCount, connectionsCount, achievementsCount]);

  if (!isOpen) return null;

  const parseNonNegativeInt = (val: string, fallback: number): number => {
    const cleaned = val.replace(/[^0-9]/g, '');
    if (!cleaned) return fallback;
    const parsed = parseInt(cleaned, 10);
    return Number.isNaN(parsed) ? fallback : Math.max(0, parsed);
  };

  const submitMetrics = () => {
    onSave({
      communities: parseNonNegativeInt(communitiesInput, communitiesCount),
      connections: parseNonNegativeInt(connectionsInput, connectionsCount),
      achievements: parseNonNegativeInt(achievementsInput, achievementsCount),
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMetrics();
  };

  const modalMarkup = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[436px] max-h-[min(90dvh,736px)] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
          <TapButton
            onAction={onClose}
            className="w-9 h-9 -ml-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Back from Edit Profile Metrics"
          >
            <ArrowLeft className="w-4 h-4" />
          </TapButton>
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[16px] font-extrabold text-slate-900 dark:text-white font-display leading-tight truncate">
              Edit Profile Metrics
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Update displayed Communities, Connections &amp; Achievements
            </p>
          </div>
        </div>

        {/* Inputs */}
        <div className="p-5 space-y-3.5">
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-1.5 text-center">
                Communities
              </label>
              <input
                type="number"
                min={0}
                value={communitiesInput}
                onChange={(e) => setCommunitiesInput(e.target.value)}
                className="w-full text-sm font-extrabold text-center px-2 py-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1.5 text-center">
                Connections
              </label>
              <input
                type="number"
                min={0}
                value={connectionsInput}
                onChange={(e) => setConnectionsInput(e.target.value)}
                className="w-full text-sm font-extrabold text-center px-2 py-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block mb-1.5 text-center">
                Achievements
              </label>
              <input
                type="number"
                min={0}
                value={achievementsInput}
                onChange={(e) => setAchievementsInput(e.target.value)}
                className="w-full text-sm font-extrabold text-center px-2 py-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500 text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {hasCustomOverrides && (
            <button
              type="button"
              onClick={() => {
                onResetToAuto();
                onClose();
              }}
              className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Automatic Counts</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <TapButton
            onAction={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer touch-manipulation"
          >
            Cancel
          </TapButton>
          <TapButton
            onAction={submitMetrics}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer active:scale-[0.98] touch-manipulation"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Metrics</span>
          </TapButton>
        </div>
      </form>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalMarkup, document.body) : modalMarkup;
};

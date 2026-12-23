import React, { useState, useEffect, useRef } from 'react';
import {
  Ban,
  Download,
  Check,
  ChevronDown,
  Send,
  RotateCcw,
  UserX,
  Search,
  SlidersHorizontal,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { WORLD_LANGUAGES } from '../data/worldLanguages';

export interface BlockedEntry {
  id: string;
  handle: string;
  name: string;
  kind: 'blocked' | 'muted';
  date: string;
}

const DEFAULT_BLOCKED_ENTRIES: BlockedEntry[] = [
  {
    id: 'blk_1',
    handle: '@promo_relay_99',
    name: 'Promo Relay Bot',
    kind: 'blocked',
    date: 'Blocked 2 weeks ago',
  },
  {
    id: 'blk_2',
    handle: '@crypto_pings',
    name: 'Daily Signal Alerts',
    kind: 'muted',
    date: 'Muted 5 days ago',
  },
];

const HELP_FAQS = [
  {
    q: 'How does encryption work?',
    a: 'Messages, voice, and video calls are encrypted per-session. Only you and your recipient can access them.',
  },
  {
    q: 'How do I join or create a Nest?',
    a: 'Describe your interests on the Home tab to get AI-matched Nests, or open the Nests tab and tap Create Nest to launch your own community and invite peers.',
  },
  {
    q: 'How are verified links checked?',
    a: 'Work email and social links in your Profile are verified against domain ownership. Cronium Pro and Cronium Ultra subscribers receive purple and gold scalloped verification badges.',
  },
  {
    q: 'Can I export or reset my data?',
    a: 'Yes. Open Export My Data & Archive inside Settings to download a JSON copy of your profile, highlights, and joined nests anytime, or tap Reset Demo Workspace below.',
  },
];

const STORAGE_BLOCKED_KEY = 'cronium_blocked_muted_v1';
const STORAGE_LANG_KEY = 'cronium_lang_region_v1';
const STORAGE_A11Y_KEY = 'cronium_a11y_prefs_v1';

export function getBlockedEntriesCount(): number {
  try {
    const saved = localStorage.getItem(STORAGE_BLOCKED_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed.length;
    }
  } catch {
    // ignore
  }
  return DEFAULT_BLOCKED_ENTRIES.length;
}

export function getLanguageRegionSummary(): string {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as { lang?: string; use24Hour?: boolean };
      const match = WORLD_LANGUAGES.find((l) => l.code === parsed.lang);
      const label = match ? match.englishName : 'English (US)';
      return `${label} · ${parsed.use24Hour ? '24h clock' : '12h clock'}`;
    }
  } catch {
    // ignore
  }
  return 'English · 12h clock';
}

export function getAccessibilitySummary(): string {
  try {
    const saved = localStorage.getItem(STORAGE_A11Y_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as {
        reducedMotion?: boolean;
        highContrast?: boolean;
        textScale?: 'compact' | 'default' | 'large';
      };
      const parts: string[] = [];
      if (parsed.textScale && parsed.textScale !== 'default') {
        parts.push(`${parsed.textScale === 'large' ? 'Large' : 'Compact'} text`);
      }
      if (parsed.highContrast) parts.push('High contrast');
      if (parsed.reducedMotion) parts.push('Reduced motion');
      if (parts.length > 0) return parts.join(' · ');
    }
  } catch {
    // ignore
  }
  return '';
}

interface BlockedMutedSettingsPanelProps {
  onCountChange?: (count: number) => void;
}

export const BlockedMutedSettingsPanel: React.FC<BlockedMutedSettingsPanelProps> = ({
  onCountChange,
}) => {
  const [blockedEntries, setBlockedEntries] = useState<BlockedEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BLOCKED_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_BLOCKED_ENTRIES;
  });
  const [newHandleInput, setNewHandleInput] = useState('');
  const [actionKind, setActionKind] = useState<'muted' | 'blocked'>('muted');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BLOCKED_KEY, JSON.stringify(blockedEntries));
    } catch {
      // ignore
    }
    onCountChange?.(blockedEntries.length);
  }, [blockedEntries, onCountChange]);

  const handleAddEntry = () => {
    const clean = newHandleInput.trim().replace(/^@+/, '');
    if (!clean) return;
    setBlockedEntries((prev) => [
      {
        id: `blk_${Date.now()}`,
        handle: `@${clean}`,
        name: clean,
        kind: actionKind,
        date: actionKind === 'blocked' ? 'Blocked just now' : 'Muted just now',
      },
      ...prev,
    ]);
    setNewHandleInput('');
  };

  return (
    <div className="space-y-3">
      <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Ban className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug">
              Restrict an Account
            </span>
          </div>
          <div className="inline-flex rounded-xl bg-[#EFF3F8] dark:bg-slate-800 p-0.5 shrink-0">
            {(['muted', 'blocked'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setActionKind(kind)}
                className={`px-2.5 py-1 rounded-lg text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  actionKind === kind
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                {kind === 'muted' ? 'Mute' : 'Block'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newHandleInput}
            onChange={(e) => setNewHandleInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddEntry();
            }}
            placeholder={actionKind === 'blocked' ? 'Block a @handle...' : 'Mute a @handle...'}
            className="flex-1 h-10 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5]"
          />
          <button
            type="button"
            onClick={handleAddEntry}
            disabled={!newHandleInput.trim()}
            className="h-10 px-4 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] disabled:opacity-45 text-white text-[14px] font-semibold transition-all cursor-pointer active:scale-[0.98] shrink-0 shadow-xs"
          >
            {actionKind === 'blocked' ? 'Block' : 'Mute'}
          </button>
        </div>
      </div>

      {blockedEntries.length === 0 ? (
        <div className="py-9 px-4 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <UserX className="w-7 h-7 text-[#5A6577] dark:text-slate-400 mx-auto" />
          <p className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
            No blocked or muted accounts
          </p>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug">
            Accounts you block or mute will appear here.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
          {blockedEntries.map((entry) => (
            <div
              key={entry.id}
              className="px-3.5 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white truncate leading-snug">
                    {entry.name}
                  </span>
                  <span className="text-[12.5px] font-semibold text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 shrink-0">
                    {entry.kind === 'blocked' ? 'Blocked' : 'Muted'}
                  </span>
                </div>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-snug">
                  {entry.handle} · {entry.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setBlockedEntries((prev) => prev.filter((item) => item.id !== entry.id))
                }
                className="px-3 py-1.5 rounded-xl bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[13px] font-semibold text-[#334155] dark:text-slate-200 transition-colors cursor-pointer shrink-0"
              >
                {entry.kind === 'blocked' ? 'Unblock' : 'Unmute'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface DataExportSettingsPanelProps {
  userName: string;
  userEmail: string;
  exportPayload: Record<string, unknown>;
}

export const DataExportSettingsPanel: React.FC<DataExportSettingsPanelProps> = ({
  userName,
  userEmail,
  exportPayload,
}) => {
  const [exportOptions, setExportOptions] = useState({
    profile: true,
    links: true,
    highlights: true,
    nests: true,
  });
  const [exportDone, setExportDone] = useState(false);

  const selectedCount = Object.values(exportOptions).filter(Boolean).length;

  const handleDownloadArchive = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      account: { name: userName, email: userEmail },
      includedSections: exportOptions,
      data: exportPayload,
    };
    try {
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cronium-archive-${userName.toLowerCase().replace(/\s+/g, '-')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore restricted download environments
    }
    setExportDone(true);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
        {(
          [
            { key: 'profile', label: 'Profile identity & bio', desc: `${userName} · ${userEmail}` },
            { key: 'links', label: 'Verified links & handles', desc: 'Work email, LinkedIn, GitHub, and social links' },
            { key: 'highlights', label: 'Highlights & posts archive', desc: 'Saved achievements and published Seeds' },
            { key: 'nests', label: 'Joined Nests & preferences', desc: 'Communities list and local settings' },
          ] as const
        ).map((item) => {
          const checked = exportOptions[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setExportDone(false);
                setExportOptions((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
              }}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-left"
            >
              <div className="min-w-0">
                <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                  {item.label}
                </span>
                <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                  {item.desc}
                </span>
              </div>
              <span
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  checked
                    ? 'bg-[#633BF5] border-[#633BF5] text-white'
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              >
                {checked && <Check className="w-3.5 h-3.5 stroke-[2.6]" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2 text-[13px]">
          <span className="text-slate-500 dark:text-slate-400">Export Format</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Portable JSON · {selectedCount} {selectedCount === 1 ? 'section' : 'sections'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleDownloadArchive}
          disabled={selectedCount === 0}
          className="w-full py-2.5 px-4 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] disabled:opacity-45 text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99] cursor-pointer"
        >
          {exportDone ? (
            <>
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>JSON Archive Downloaded</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download JSON Archive</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface LanguageRegionSettingsPanelProps {
  onSummaryChange?: (summary: string) => void;
}

export const LanguageRegionSettingsPanel: React.FC<LanguageRegionSettingsPanelProps> = ({
  onSummaryChange,
}) => {
  const [selectedLang, setSelectedLang] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved) return JSON.parse(saved).lang || 'en-US';
    } catch {
      // ignore
    }
    return 'en-US';
  });
  const [use24Hour, setUse24Hour] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved) return Boolean(JSON.parse(saved).use24Hour);
    } catch {
      // ignore
    }
    return false;
  });
  const [langQuery, setLangQuery] = useState('');
  const [langSavedToast, setLangSavedToast] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_LANG_KEY,
        JSON.stringify({ lang: selectedLang, use24Hour })
      );
    } catch {
      // ignore
    }
    const match = WORLD_LANGUAGES.find((l) => l.code === selectedLang);
    const label = match ? match.englishName : 'English (US)';
    onSummaryChange?.(`${label} · ${use24Hour ? '24h clock' : '12h clock'}`);
  }, [selectedLang, use24Hour, onSummaryChange]);

  const normalizedLangQuery = langQuery.trim().toLowerCase();
  const filteredLanguages = WORLD_LANGUAGES.filter((lang) => {
    if (!normalizedLangQuery) return true;
    return (
      lang.label.toLowerCase().includes(normalizedLangQuery) ||
      lang.englishName.toLowerCase().includes(normalizedLangQuery) ||
      lang.country.toLowerCase().includes(normalizedLangQuery) ||
      lang.region.toLowerCase().includes(normalizedLangQuery) ||
      lang.code.toLowerCase().includes(normalizedLangQuery)
    );
  });

  return (
    <div className="space-y-3">
      <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Clock className="w-4.5 h-4.5 text-[#5A6577] dark:text-slate-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
              24-Hour Time Format
            </span>
            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
              {use24Hour ? 'Example: 18:30' : 'Example: 6:30 PM'}
            </span>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={use24Hour}
          onClick={() => setUse24Hour((prev) => !prev)}
          className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
            use24Hour ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
          }`}
          aria-label="Toggle 24-hour time format"
        >
          <div
            className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
              use24Hour ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={langQuery}
          onChange={(e) => setLangQuery(e.target.value)}
          placeholder="Search language or country..."
          className="w-full h-10 pl-9.5 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5]"
        />
      </div>

      <div className="flex items-center justify-between px-1">
        <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
          {filteredLanguages.length} of {WORLD_LANGUAGES.length} country languages
        </span>
        {langQuery.trim() && (
          <button
            type="button"
            onClick={() => setLangQuery('')}
            className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-y-auto max-h-[300px] bg-white dark:bg-slate-900">
        {filteredLanguages.length === 0 ? (
          <div className="py-8 px-4 text-center">
            <p className="text-[14.5px] font-semibold text-slate-700 dark:text-slate-200">
              No matching country or language found
            </p>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
              Try another country name or language.
            </p>
          </div>
        ) : (
          filteredLanguages.map((lang) => {
            const isSelected = selectedLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setSelectedLang(lang.code);
                  setLangSavedToast(true);
                  window.setTimeout(() => setLangSavedToast(false), 1800);
                }}
                className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left ${
                  isSelected
                    ? 'bg-[#F5F2FF]/80 dark:bg-violet-950/35'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="min-w-0">
                  <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block truncate">
                    {lang.label}
                  </span>
                  <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block truncate mt-0.5">
                    {lang.region}
                  </span>
                </div>
                {isSelected && (
                  <Check className="w-4 h-4 text-[#633BF5] dark:text-violet-400 stroke-[2.5] shrink-0" />
                )}
              </button>
            );
          })
        )}
      </div>

      {langSavedToast && (
        <p className="text-center text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
          Language &amp; region preference saved
        </p>
      )}
    </div>
  );
};

interface AccessibilitySettingsCardProps {
  onSummaryChange?: (summary: string) => void;
}

export const AccessibilitySettingsCard: React.FC<AccessibilitySettingsCardProps> = ({
  onSummaryChange,
}) => {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_A11Y_KEY);
      if (saved) return Boolean(JSON.parse(saved).reducedMotion);
    } catch {
      // ignore
    }
    return false;
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_A11Y_KEY);
      if (saved) return Boolean(JSON.parse(saved).highContrast);
    } catch {
      // ignore
    }
    return false;
  });
  const [textScale, setTextScale] = useState<'compact' | 'default' | 'large'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_A11Y_KEY);
      if (saved) return JSON.parse(saved).textScale || 'default';
    } catch {
      // ignore
    }
    return 'default';
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_A11Y_KEY,
        JSON.stringify({ reducedMotion, highContrast, textScale })
      );
    } catch {
      // ignore
    }
    const parts: string[] = [];
    if (textScale !== 'default') {
      parts.push(`${textScale === 'large' ? 'Large' : 'Compact'} text`);
    }
    if (highContrast) parts.push('High contrast');
    if (reducedMotion) parts.push('Reduced motion');
    onSummaryChange?.(parts.join(' · '));
  }, [reducedMotion, highContrast, textScale, onSummaryChange]);

  return (
    <div className="space-y-3">
      {/* Reading Text Size */}
      <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug">
            Reading Text Size
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['compact', 'default', 'large'] as const).map((scale) => (
            <button
              key={scale}
              type="button"
              onClick={() => setTextScale(scale)}
              className={`py-2 rounded-xl border text-[13.5px] font-semibold capitalize transition-colors cursor-pointer ${
                textScale === scale
                  ? 'bg-[#633BF5] border-[#633BF5] text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {scale}
            </button>
          ))}
        </div>
      </div>

      {/* Motion & Contrast Toggles */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
        <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 block">
          Display Accessibility
        </span>

        <div className="flex items-center justify-between gap-3 py-1.5 border-t border-slate-200/80 dark:border-slate-800">
          <div className="min-w-0 pr-2">
            <span className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug block">
              Reduce Motion
            </span>
            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
              Minimize transitions and animated effects
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={() => setReducedMotion((prev) => !prev)}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
              reducedMotion ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
            aria-label="Toggle Reduce Motion"
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                reducedMotion ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 py-1.5 border-t border-slate-200/80 dark:border-slate-800">
          <div className="min-w-0 pr-2">
            <span className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug block">
              Higher Text Contrast
            </span>
            <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
              Sharpen borders and secondary label contrast
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={highContrast}
            onClick={() => setHighContrast((prev) => !prev)}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
              highContrast ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
            aria-label="Toggle Higher Text Contrast"
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                highContrast ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

interface HelpSupportSettingsPanelProps {
  userEmail: string;
  onResetToDefaults?: () => void;
}

export const HelpSupportSettingsPanel: React.FC<HelpSupportSettingsPanelProps> = ({
  userEmail,
  onResetToDefaults,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [helpQuery, setHelpQuery] = useState('');
  const [supportNote, setSupportNote] = useState('');
  const [supportSent, setSupportSent] = useState(false);
  const supportInputRef = useRef<HTMLInputElement | null>(null);

  const filteredFaqs = HELP_FAQS.filter(
    (item) =>
      !helpQuery.trim() ||
      item.q.toLowerCase().includes(helpQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(helpQuery.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={helpQuery}
          onChange={(e) => setHelpQuery(e.target.value)}
          placeholder="Search help topics..."
          className="w-full h-10 pl-9.5 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5]"
        />
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
        {filteredFaqs.length === 0 ? (
          <div className="px-4 py-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
            No help topics matched &ldquo;{helpQuery}&rdquo;. Send us a message below.
          </div>
        ) : (
          filteredFaqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                >
                  <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen
                        ? 'rotate-180 text-[#633BF5] dark:text-violet-400'
                        : 'text-slate-400'
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-3.5 pb-3 -mt-0.5 text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
          <label className="text-[14.5px] font-semibold text-slate-900 dark:text-white block">
            Contact Support
          </label>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={supportInputRef}
            type="text"
            value={supportNote}
            onChange={(e) => {
              setSupportNote(e.target.value);
              setSupportSent(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && supportNote.trim()) {
                setSupportSent(true);
                setSupportNote('');
              }
            }}
            placeholder="How can we help?"
            className="flex-1 h-10 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5]"
          />
          <button
            type="button"
            onClick={() => {
              if (!supportNote.trim()) {
                supportInputRef.current?.focus();
                return;
              }
              setSupportSent(true);
              setSupportNote('');
            }}
            className="h-10 px-4 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-[0.98] shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </div>
        {supportSent && (
          <p className="text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
            Support request sent — we will reply to {userEmail}.
          </p>
        )}
      </div>

      {onResetToDefaults && (
        <button
          type="button"
          onClick={onResetToDefaults}
          className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-[14px] font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
        >
          <RotateCcw className="w-4 h-4 text-[#5A6577] dark:text-slate-400" />
          <span>Reset Demo Workspace</span>
        </button>
      )}
    </div>
  );
};

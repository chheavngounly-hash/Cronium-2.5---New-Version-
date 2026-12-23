import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Ban,
  Download,
  Globe,
  Eye,
  Lock,
  HelpCircle,
  Check,
  ShieldCheck,
  Fingerprint,
  Laptop,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  ChevronDown,
  Send,
  RotateCcw,
  WifiOff,
  UserX,
  Search,
} from 'lucide-react';
import { WORLD_LANGUAGES } from '../data/worldLanguages';

export type ProfileUtilityModalId =
  | 'blocked'
  | 'export'
  | 'language'
  | 'accessibility'
  | 'security'
  | 'help';

interface ProfileUtilityModalProps {
  activeModal: ProfileUtilityModalId | null;
  onClose: () => void;
  userName: string;
  userEmail: string;
  userTitle: string;
  userBio: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  biometricsEnabled: boolean;
  onToggleBiometrics: () => void;
  onLockApp: () => void;
  onOpenDeviceSync: () => void;
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
  onResetToDefaults?: () => void;
  onOpenFullSettings?: () => void;
  exportPayload: Record<string, unknown>;
}

interface BlockedEntry {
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
    q: 'Can I export or reset data?',
    a: 'Yes. Open Export My Data & Archive from the profile menu to download a JSON copy of your profile, highlights, and joined nests anytime, or tap Reset Demo Workspace below.',
  },
];

const STORAGE_BLOCKED_KEY = 'cronium_blocked_muted_v1';
const STORAGE_LANG_KEY = 'cronium_lang_region_v1';
const STORAGE_A11Y_KEY = 'cronium_a11y_prefs_v1';

export const ProfileUtilityModal: React.FC<ProfileUtilityModalProps> = ({
  activeModal,
  onClose,
  userName,
  userEmail,
  darkMode,
  onToggleDarkMode,
  soundEnabled,
  onToggleSound,
  biometricsEnabled,
  onToggleBiometrics,
  onLockApp,
  onOpenDeviceSync,
  isOfflineMode,
  onToggleOfflineMode,
  onResetToDefaults,
  onOpenFullSettings,
  exportPayload,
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

  const [exportOptions, setExportOptions] = useState({
    profile: true,
    links: true,
    highlights: true,
    nests: true,
  });
  const [exportDone, setExportDone] = useState(false);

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
  const [langSavedToast, setLangSavedToast] = useState(false);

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

  const [langQuery, setLangQuery] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [helpQuery, setHelpQuery] = useState('');
  const [supportNote, setSupportNote] = useState('');
  const [supportSent, setSupportSent] = useState(false);
  const supportInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BLOCKED_KEY, JSON.stringify(blockedEntries));
    } catch {
      // ignore
    }
  }, [blockedEntries]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_LANG_KEY,
        JSON.stringify({ lang: selectedLang, use24Hour })
      );
    } catch {
      // ignore
    }
  }, [selectedLang, use24Hour]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_A11Y_KEY,
        JSON.stringify({ reducedMotion, highContrast, textScale })
      );
    } catch {
      // ignore
    }
  }, [reducedMotion, highContrast, textScale]);

  useEffect(() => {
    setExportDone(false);
    setSupportSent(false);
    setLangSavedToast(false);
    setLangQuery('');
    setHelpQuery('');
    setOpenFaqIdx(0);
  }, [activeModal]);

  if (!activeModal) return null;

  const meta: Record<
    ProfileUtilityModalId,
    { title: string; subtitle: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    blocked: {
      title: 'Blocked & Muted Users',
      subtitle: 'Manage accounts hidden from your feed and DMs',
      Icon: Ban,
    },
    export: {
      title: 'Export My Data & Archive',
      subtitle: 'Download a portable copy of your Cronium data',
      Icon: Download,
    },
    language: {
      title: 'Language & Region',
      subtitle: 'Display language, timezone, and clock format',
      Icon: Globe,
    },
    accessibility: {
      title: 'Accessibility & Display',
      subtitle: 'Theme, text size, contrast, and motion controls',
      Icon: Eye,
    },
    security: {
      title: 'Session & Device Security',
      subtitle: 'App lock, biometrics, and active signed-in devices',
      Icon: Lock,
    },
    help: {
      title: 'Help & Support',
      subtitle: 'Quick answers & chat support',
      Icon: HelpCircle,
    },
  };

  const { title, subtitle, Icon: HeaderIcon } = meta[activeModal];

  const handleAddMuted = () => {
    const clean = newHandleInput.trim().replace(/^@+/, '');
    if (!clean) return;
    setBlockedEntries((prev) => [
      {
        id: `blk_${Date.now()}`,
        handle: `@${clean}`,
        name: clean,
        kind: 'muted',
        date: 'Muted just now',
      },
      ...prev,
    ]);
    setNewHandleInput('');
  };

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

  const filteredFaqs = HELP_FAQS.filter(
    (item) =>
      !helpQuery.trim() ||
      item.q.toLowerCase().includes(helpQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(helpQuery.toLowerCase())
  );

  const isHelpModal = activeModal === 'help';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-[26px] shadow-2xl border border-slate-200/80 dark:border-slate-800 max-h-[88dvh] flex flex-col overflow-hidden text-left font-sans animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 -ml-1 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
            aria-label="Back to profile"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          {!isHelpModal && (
            <HeaderIcon className="w-[18px] h-[18px] text-[#5A6577] dark:text-slate-400 shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-[19px] font-bold font-display text-slate-900 dark:text-white tracking-tight leading-tight truncate">
              {title}
            </h3>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5 leading-snug">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto no-scrollbar space-y-4 flex-1 min-h-0">
          {/* 1. Blocked & Muted Users */}
          {activeModal === 'blocked' && (
            <>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newHandleInput}
                  onChange={(e) => setNewHandleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddMuted();
                  }}
                  placeholder="Mute a @handle..."
                  className="flex-1 h-10 px-3.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5]"
                />
                <button
                  type="button"
                  onClick={handleAddMuted}
                  disabled={!newHandleInput.trim()}
                  className="h-10 px-4 rounded-full bg-[#633BF5] hover:bg-[#552EE8] disabled:opacity-45 text-white text-[13.5px] font-semibold transition-all cursor-pointer active:scale-95 shrink-0"
                >
                  Mute
                </button>
              </div>

              {blockedEntries.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 space-y-2">
                  <UserX className="w-7 h-7 text-[#5A6577] dark:text-slate-400 mx-auto" />
                  <p className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
                    No blocked or muted accounts
                  </p>
                  <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug">
                    Accounts you block or mute will appear here.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900">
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
                          <span className="text-[12.5px] font-semibold text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 shrink-0">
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
                        className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[13px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
                      >
                        {entry.kind === 'blocked' ? 'Unblock' : 'Unmute'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* 2. Export My Data & Archive */}
          {activeModal === 'export' && (
            <>
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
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
                      onClick={() =>
                        setExportOptions((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                      }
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

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <WifiOff className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                      Offline Local Cache
                    </span>
                    <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                      {isOfflineMode ? 'Offline mode active' : 'Online · 32.4 MB cached locally'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOfflineMode}
                  onClick={onToggleOfflineMode}
                  className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                    isOfflineMode ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                      isOfflineMode ? 'translate-x-4.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadArchive}
                className="w-full py-3 px-4 rounded-full bg-[#633BF5] hover:bg-[#552EE8] text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(99,59,245,0.45)] transition-all active:scale-[0.98] cursor-pointer"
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
            </>
          )}

          {/* 3. Language & Region */}
          {activeModal === 'language' && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  placeholder="Search language or country..."
                  className="w-full h-10 pl-9.5 pr-4 rounded-full bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5]"
                />
              </div>

              <div className="flex items-center justify-between px-0.5 -mt-1.5">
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

              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-y-auto max-h-[340px] bg-white dark:bg-slate-900">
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
                            ? 'bg-violet-50/70 dark:bg-violet-950/30'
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

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                    24-Hour Time Format
                  </span>
                  <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                    {use24Hour ? 'Example: 18:30' : 'Example: 6:30 PM'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={use24Hour}
                  onClick={() => setUse24Hour((prev) => !prev)}
                  className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                    use24Hour ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                      use24Hour ? 'translate-x-4.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {langSavedToast && (
                <p className="text-center text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Language &amp; region preference saved
                </p>
              )}
            </>
          )}

          {/* 4. Accessibility & Display */}
          {activeModal === 'accessibility' && (
            <>
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
                {/* Dark Mode */}
                <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {darkMode ? (
                      <Moon className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    ) : (
                      <Sun className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                        Dark Appearance
                      </span>
                      <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                        {darkMode ? 'Dark Obsidian theme enabled' : 'Light workspace theme enabled'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={darkMode}
                    onClick={onToggleDarkMode}
                    className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                      darkMode ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                        darkMode ? 'translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Audio Feedback */}
                <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                        Sound &amp; Chimes
                      </span>
                      <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                        {soundEnabled ? 'Notification chimes active' : 'Audio chimes muted'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={soundEnabled}
                    onClick={onToggleSound}
                    className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                      soundEnabled ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                        soundEnabled ? 'translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Reduced Motion */}
                <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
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
                    className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                      reducedMotion ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                        reducedMotion ? 'translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* High Contrast */}
                <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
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
                    className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                      highContrast ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                        highContrast ? 'translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Text Scale */}
              <div className="space-y-2">
                <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5 block">
                  Reading Text Size
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['compact', 'default', 'large'] as const).map((scale) => (
                    <button
                      key={scale}
                      type="button"
                      onClick={() => setTextScale(scale)}
                      className={`py-2 rounded-xl border text-[13.5px] font-semibold capitalize transition-colors cursor-pointer ${
                        textScale === scale
                          ? 'bg-[#633BF5] border-[#633BF5] text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {scale}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* 5. Session & Device Security */}
          {activeModal === 'security' && (
            <>
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800 overflow-hidden">
                <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Fingerprint className="w-4.5 h-4.5 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                        Biometric App Lock
                      </span>
                      <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                        {biometricsEnabled ? 'Face ID & Touch ID active' : 'Require Face ID or PIN to unlock'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={biometricsEnabled}
                    onClick={onToggleBiometrics}
                    className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                      biometricsEnabled ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                        biometricsEnabled ? 'translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDeviceSync();
                  }}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Laptop className="w-4.5 h-4.5 text-[#5A6577] dark:text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                        Active Sessions &amp; Devices
                      </span>
                      <span className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug block mt-0.5">
                        Manage signed-in devices &amp; cloud sync
                      </span>
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-400 shrink-0">
                    Manage
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLockApp();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-full bg-[#633BF5] hover:bg-[#552EE8] text-white text-[13.5px] font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Lock Screen Now</span>
                </button>
                {onOpenFullSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenFullSettings();
                    }}
                    className="py-2.5 px-4 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
                  >
                    All Settings
                  </button>
                )}
              </div>
            </>
          )}

          {/* 6. Help & Support */}
          {activeModal === 'help' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4.5 h-4.5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={helpQuery}
                  onChange={(e) => setHelpQuery(e.target.value)}
                  placeholder="Search help..."
                  className="w-full h-11 pl-11 pr-4 rounded-full bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7E22FA]"
                />
              </div>

              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                {filteredFaqs.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
                    No help topics matched &ldquo;{helpQuery}&rdquo;. Ask us directly below.
                  </div>
                ) : (
                  filteredFaqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={faq.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                        >
                          <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug">
                            {faq.q}
                          </span>
                          <ChevronDown
                            className={`w-4.5 h-4.5 shrink-0 transition-transform ${
                              isOpen
                                ? 'rotate-180 text-[#7E22FA] dark:text-violet-400'
                                : 'text-slate-400'
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="px-4 pb-3.5 -mt-0.5 text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="space-y-2.5 pt-0.5">
                <label className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 block">
                  Contact Support
                </label>
                <div className="flex items-center gap-2.5">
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
                    className="flex-1 h-11 px-4 rounded-full bg-white dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7E22FA]"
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
                    className="h-11 px-5 rounded-full bg-gradient-to-r from-[#8B2CF5] to-[#633BF5] hover:from-[#7C22E8] hover:to-[#552EE8] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95 shrink-0"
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
                  onClick={() => {
                    onClose();
                    onResetToDefaults();
                  }}
                  className="w-full h-12 px-4 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[14px] font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Demo Workspace</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

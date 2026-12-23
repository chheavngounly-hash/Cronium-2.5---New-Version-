import {
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  onSnapshot,
  collection,
  query,
  where,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CURRENT_USER } from '../data/mockData';
import coverDolomitesAlpenglow from '../assets/images/cover_dolomites_alpenglow_1798066851088.jpg';
import coverBigsurMist from '../assets/images/cover_bigsur_mist_1798066854359.jpg';
import coverHighlandDawn from '../assets/images/cover_highland_dawn_1798066852022.jpg';
import coverPatagoniaDusk from '../assets/images/cover_patagonia_dusk_1798066854739.jpg';
import coverTuscanHills from '../assets/images/cover_tuscan_hills_1798066854146.jpg';
import type {
  SocialProfileLink,
  AchievementItem,
  AchievementMetrics,
  ProfileMetricsOverride,
} from '../components/ProfileEditModals';
import type { UserPlan, SyncDevice } from '../types';

export type ProfileAvatarFrameId =
  | 'none'
  | 'open_to_collab'
  | 'founder'
  | 'builder'
  | 'mentor'
  | 'cronium_core';

const ALLOWED_FRAMES: readonly ProfileAvatarFrameId[] = [
  'none',
  'open_to_collab',
  'founder',
  'builder',
  'mentor',
  'cronium_core',
];


const PRESET_DEFAULT_AVATAR_TOKEN = 'preset:default_avatar';
const PRESET_GLASS_TOWER_COVER_TOKEN = 'preset:glass_tower';
const PRESET_KYOTO_BAMBOO_TOKEN = 'preset:kyoto_bamboo';
const PRESET_NORDIC_VALLEY_TOKEN = 'preset:nordic_valley';
const PRESET_AMALFI_DUSK_TOKEN = 'preset:amalfi_dusk';
const PRESET_DESERT_CANYON_TOKEN = 'preset:desert_canyon';
const PRESET_RAINFOREST_FALLS_TOKEN = 'preset:rainforest_falls';

const PRESET_SANTORINI_SUNRISE_TOKEN = 'preset:santorini_sunrise';
const PRESET_ICELAND_AURORA_TOKEN = 'preset:iceland_aurora';
const PRESET_SAKURA_CANAL_TOKEN = 'preset:sakura_canal';
const PRESET_SWISS_LAKE_TOKEN = 'preset:swiss_lake';
const PRESET_RIAD_COURTYARD_TOKEN = 'preset:riad_courtyard';

const PRESET_DOLOMITES_ALPENGLOW_TOKEN = 'preset:dolomites_alpenglow';
const PRESET_BIGSUR_MIST_TOKEN = 'preset:bigsur_mist';
const PRESET_HIGHLAND_DAWN_TOKEN = 'preset:highland_dawn';
const PRESET_PATAGONIA_DUSK_TOKEN = 'preset:patagonia_dusk';
const PRESET_TUSCAN_HILLS_TOKEN = 'preset:tuscan_hills';

const LEGACY_NORDIC_VALLEY_URL =
  'https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8?w=1200&auto=format&fit=crop&q=80';

export const DEFAULT_COVER_URL = coverDolomitesAlpenglow;
export const DEFAULT_WORK_EMAIL = 'jennies.vance@cronium.network';
export const DEFAULT_LINKEDIN_URL = 'linkedin.com/in/jennies-vance';
export const DEFAULT_GITHUB_URL = 'github.com/jennies-vance';
export const DEFAULT_ORGANIZATION = 'Cronium Infrastructure Core • Austin, TX';
export const DEFAULT_ACHIEVEMENT_METRICS: AchievementMetrics = {
  honors: '1st',
  patents: '14',
  contributor: 'Top 0.1%',
};

export function extractAchievementSortYear(year?: string): number {
  if (!year) return 0;
  const matches = String(year).match(/\d{4}/g);
  if (!matches || matches.length === 0) return 0;
  return Math.max(...matches.map((m) => parseInt(m, 10) || 0));
}

export function sortAchievementsByYearDesc<T extends { year?: string }>(items: T[]): T[] {
  return items
    .map((item, idx) => ({ item, idx, sortYear: extractAchievementSortYear(item.year) }))
    .sort((a, b) => (b.sortYear !== a.sortYear ? b.sortYear - a.sortYear : a.idx - b.idx))
    .map((entry) => entry.item);
}

const LEGACY_DEFAULT_ACHIEVEMENT_TITLES = new Set([
  'Automated Balcony Herb Waterer',
  'Neighborhood Café Outlet Map',
  'Morse-Code Desk Weather Ticker',
  'Sourdough Starter Fermentation Logger',
  'ACM SIGCOMM Best Systems Paper Award',
  'MIT Technology Review Innovators Under 35',
]);

export const INITIAL_ACHIEVEMENTS_DEFAULT: AchievementItem[] = [
  {
    id: 'ach_1',
    icon: '🏆',
    title: 'Best Fast & Private Sync Award',
    organization: 'Global Tech Forum · Private Messaging',
    year: '2025',
    badge: 'Top Award',
    description: 'Built an instant sync tool that keeps group chats fast and completely private.',
  },
  {
    id: 'ach_2',
    icon: '🌟',
    title: 'Top 35 Young Innovators Honoree',
    organization: 'Tech Review · Helpful AI & Privacy',
    year: '2024',
    badge: 'Top 35',
    description: 'Named among 35 creators making everyday messaging safer and easier to use.',
  },
  {
    id: 'ach_3',
    icon: '🌿',
    title: 'Self-Watering Balcony Herb Box',
    organization: 'Weekend Home Project',
    year: '2023',
    badge: 'Side Project',
    description: 'Made a simple smart planter that waters balcony herbs automatically each day.',
  },
  {
    id: 'ach_4',
    icon: '☕',
    title: 'Neighborhood Café Outlet Map',
    organization: 'Personal Side Project',
    year: '2022',
    badge: 'Weekend Project',
    description: 'Mapped 28 local cafés by power outlets, Wi-Fi quality, and cozy seating.',
  },
];

export interface SyncedProfileState {
  userName: string;
  userTitle: string;
  userBio: string;
  userOrganization: string;
  coverUrl: string;
  customUploadedCoverUrl: string | null;
  avatarUrl: string;
  avatarFrame: ProfileAvatarFrameId;
  workEmail: string;
  linkedinUrl: string;
  githubUrl: string;
  socialLinks: SocialProfileLink[];
  achievements: AchievementItem[];
  achievementMetrics: AchievementMetrics;
  profileMetricsOverride: ProfileMetricsOverride;
  deletedPostIds: string[];
  userPlan: UserPlan;
  darkMode: boolean;
  lastDeviceName: string;
  localUpdatedAt: number;
}

const LOCAL_PROFILE_STORAGE_KEY = 'cronium_synced_profile_v2';
const LOCAL_DEVICE_ID_STORAGE_KEY = 'cronium_device_id_v1';
const PROFILE_BROADCAST_CHANNEL = 'cronium_profile_sync_channel_v2';

export const STATE_RESET_EPOCH_STORAGE_KEY = 'cronium_state_reset_epoch';
export const DEFAULT_STATE_RESET_EPOCH = 'reset_2026_12_03_2123';
export const DEFAULT_STATE_RESET_CUTOFF_MS = Date.UTC(2026, 11, 4, 5, 23, 0);

export function getDefaultProfileState(): SyncedProfileState {
  return {
    userName: CURRENT_USER.name,
    userTitle: CURRENT_USER.customStatus || '',
    userBio: CURRENT_USER.bio || '',
    userOrganization: DEFAULT_ORGANIZATION,
    coverUrl: DEFAULT_COVER_URL,
    customUploadedCoverUrl: null,
    avatarUrl: CURRENT_USER.avatar,
    avatarFrame: 'none',
    workEmail: DEFAULT_WORK_EMAIL,
    linkedinUrl: DEFAULT_LINKEDIN_URL,
    githubUrl: DEFAULT_GITHUB_URL,
    socialLinks: [],
    achievements: INITIAL_ACHIEVEMENTS_DEFAULT,
    achievementMetrics: { ...DEFAULT_ACHIEVEMENT_METRICS },
    profileMetricsOverride: {},
    deletedPostIds: [],
    userPlan: 'free',
    darkMode: false,
    lastDeviceName: detectCurrentDeviceInfo().name,
    localUpdatedAt: 0,
  };
}

export interface DetectedDeviceInfo {
  deviceId: string;
  name: string;
  type: 'phone' | 'desktop' | 'tablet';
  os: string;
}

export function getOrCreatePersistentDeviceId(): string {
  if (typeof window === 'undefined') return 'dev_server';
  try {
    const existing = window.localStorage.getItem(LOCAL_DEVICE_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_\-]{6,64}$/.test(existing)) {
      return existing;
    }
    const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(LOCAL_DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return `dev_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function detectCurrentDeviceInfo(): DetectedDeviceInfo {
  const deviceId = getOrCreatePersistentDeviceId();
  if (typeof navigator === 'undefined') {
    return { deviceId, name: 'Web Client', type: 'desktop', os: 'Web Browser' };
  }

  const ua = navigator.userAgent || '';
  const isIPad =
    /iPad/i.test(ua) ||
    (navigator.platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1);
  const isIPhone = /iPhone|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isAndroidTablet = isAndroid && !/Mobile/i.test(ua);
  const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIPad;
  const isWindows = /Windows/i.test(ua);
  const isLinux = /Linux/i.test(ua) && !isAndroid;

  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /CriOS|Chrome/i.test(ua)
    ? 'Chrome'
    : /FxiOS|Firefox/i.test(ua)
    ? 'Firefox'
    : /Safari/i.test(ua)
    ? 'Safari'
    : 'Browser';

  if (isIPhone) {
    return { deviceId, name: `iPhone (${browser})`, type: 'phone', os: `iOS · ${browser}` };
  }
  if (isIPad) {
    return { deviceId, name: `iPad (${browser})`, type: 'tablet', os: `iPadOS · ${browser}` };
  }
  if (isAndroidTablet) {
    return { deviceId, name: `Android Tablet (${browser})`, type: 'tablet', os: `Android · ${browser}` };
  }
  if (isAndroid) {
    return { deviceId, name: `Android Phone (${browser})`, type: 'phone', os: `Android · ${browser}` };
  }
  if (isMac) {
    return { deviceId, name: `MacBook / macOS (${browser})`, type: 'desktop', os: `macOS · ${browser}` };
  }
  if (isWindows) {
    return { deviceId, name: `Windows PC (${browser})`, type: 'desktop', os: `Windows · ${browser}` };
  }
  if (isLinux) {
    return { deviceId, name: `Linux Desktop (${browser})`, type: 'desktop', os: `Linux · ${browser}` };
  }
  return { deviceId, name: `Web Device (${browser})`, type: 'desktop', os: browser };
}

function encodeAssetForStorage(url: string, kind: 'avatar' | 'cover'): string {
  if (!url) return '';
  if (kind === 'avatar' && url === CURRENT_USER.avatar) {
    return PRESET_DEFAULT_AVATAR_TOKEN;
  }
  if (kind === 'cover') {
    if (url === coverDolomitesAlpenglow) return PRESET_DOLOMITES_ALPENGLOW_TOKEN;
    if (url === coverBigsurMist) return PRESET_BIGSUR_MIST_TOKEN;
    if (url === coverHighlandDawn) return PRESET_HIGHLAND_DAWN_TOKEN;
    if (url === coverPatagoniaDusk) return PRESET_PATAGONIA_DUSK_TOKEN;
    if (url === coverTuscanHills) return PRESET_TUSCAN_HILLS_TOKEN;
  }
  return url;
}

function decodeAssetFromStorage(url: string, kind: 'avatar' | 'cover'): string {
  if (!url) {
    return kind === 'avatar' ? CURRENT_USER.avatar : DEFAULT_COVER_URL;
  }
  if (url === PRESET_DEFAULT_AVATAR_TOKEN) {
    return CURRENT_USER.avatar;
  }
  if (
    url === PRESET_DOLOMITES_ALPENGLOW_TOKEN ||
    url === PRESET_SAKURA_CANAL_TOKEN ||
    url === PRESET_KYOTO_BAMBOO_TOKEN ||
    url === PRESET_GLASS_TOWER_COVER_TOKEN
  ) {
    return coverDolomitesAlpenglow;
  }
  if (
    url === PRESET_BIGSUR_MIST_TOKEN ||
    url === PRESET_ICELAND_AURORA_TOKEN ||
    url === PRESET_AMALFI_DUSK_TOKEN
  ) {
    return coverBigsurMist;
  }
  if (
    url === PRESET_HIGHLAND_DAWN_TOKEN ||
    url === PRESET_SANTORINI_SUNRISE_TOKEN ||
    url === PRESET_RAINFOREST_FALLS_TOKEN
  ) {
    return coverHighlandDawn;
  }
  if (
    url === PRESET_PATAGONIA_DUSK_TOKEN ||
    url === PRESET_SWISS_LAKE_TOKEN ||
    url === PRESET_NORDIC_VALLEY_TOKEN
  ) {
    return coverPatagoniaDusk;
  }
  if (
    url === PRESET_TUSCAN_HILLS_TOKEN ||
    url === PRESET_RIAD_COURTYARD_TOKEN ||
    url === PRESET_DESERT_CANYON_TOKEN
  ) {
    return coverTuscanHills;
  }
  if (kind === 'cover' && url === LEGACY_NORDIC_VALLEY_URL) {
    return coverDolomitesAlpenglow;
  }
  // Guard against stale cross-environment dev asset paths (e.g. /src/assets/...)
  if (
    url.startsWith('/src/assets/images/cover_dolomites_alpenglow') ||
    url.startsWith('/src/assets/images/cover_sakura_canal') ||
    url.startsWith('/src/assets/images/cover_kyoto_bamboo') ||
    url.startsWith('/src/assets/images/profile_cover_skyscrapers')
  ) {
    return coverDolomitesAlpenglow;
  }
  if (
    url.startsWith('/src/assets/images/cover_bigsur_mist') ||
    url.startsWith('/src/assets/images/cover_iceland_aurora') ||
    url.startsWith('/src/assets/images/cover_amalfi_dusk')
  ) {
    return coverBigsurMist;
  }
  if (
    url.startsWith('/src/assets/images/cover_highland_dawn') ||
    url.startsWith('/src/assets/images/cover_santorini_sunrise') ||
    url.startsWith('/src/assets/images/cover_rainforest_falls')
  ) {
    return coverHighlandDawn;
  }
  if (
    url.startsWith('/src/assets/images/cover_patagonia_dusk') ||
    url.startsWith('/src/assets/images/cover_swiss_lake')
  ) {
    return coverPatagoniaDusk;
  }
  if (
    url.startsWith('/src/assets/images/cover_tuscan_hills') ||
    url.startsWith('/src/assets/images/cover_riad_courtyard') ||
    url.startsWith('/src/assets/images/cover_desert_canyon')
  ) {
    return coverTuscanHills;
  }
  if (url.startsWith('/src/assets/images/jennies_vance_avatar')) {
    return CURRENT_USER.avatar;
  }
  return url;
}

function sanitizeString(val: unknown, maxLength: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback.slice(0, maxLength);
  return val.slice(0, maxLength);
}

function sanitizeNonEmptyString(val: unknown, maxLength: number, fallback: string): string {
  const cleaned = typeof val === 'string' ? val.trim() : '';
  return (cleaned || fallback).slice(0, maxLength);
}

function sanitizeSocialLinks(links: unknown): SocialProfileLink[] {
  if (!Array.isArray(links)) return [];
  const valid: SocialProfileLink[] = [];
  for (const item of links) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const url = sanitizeString(rec.url, 300).trim();
    if (!url) continue;
    valid.push({
      id: sanitizeNonEmptyString(rec.id, 64, `link_${valid.length + 1}`),
      platform: sanitizeNonEmptyString(rec.platform, 32, 'other') as SocialProfileLink['platform'],
      label: sanitizeNonEmptyString(rec.label, 60, 'Link'),
      url,
    });
    if (valid.length >= 15) break;
  }
  return valid;
}

function sanitizeAchievements(items: unknown): AchievementItem[] {
  if (!Array.isArray(items)) return sortAchievementsByYearDesc(INITIAL_ACHIEVEMENTS_DEFAULT);
  const valid: AchievementItem[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title = sanitizeString(rec.title, 120).trim();
    if (!title) continue;
    const id = sanitizeNonEmptyString(rec.id, 64, `ach_${valid.length + 1}`);
    if (id === 'ach_1' && title === 'Systems Architect of the Year') {
      valid.push({ ...INITIAL_ACHIEVEMENTS_DEFAULT[0] });
    } else if (id === 'ach_2' && title === '12 Published International Patents') {
      valid.push({ ...INITIAL_ACHIEVEMENTS_DEFAULT[1] });
    } else if (id === 'ach_3' && title === '10M+ Daily Active Users Milestone') {
      valid.push({ ...INITIAL_ACHIEVEMENTS_DEFAULT[2] });
    } else if (id === 'ach_4' && title === 'NeurIPS Best Paper Contributor') {
      valid.push({ ...INITIAL_ACHIEVEMENTS_DEFAULT[3] });
    } else if (id === 'ach_5' && title === 'Open Source Ecosystem Champion') {
      continue;
    } else {
      valid.push({
        id,
        icon: sanitizeNonEmptyString(rec.icon, 16, '🏆'),
        title,
        organization: sanitizeString(rec.organization, 140, 'Weekend Build Log'),
        year: sanitizeString(rec.year, 32, '2025'),
        badge: sanitizeString(rec.badge, 48, 'Achievement'),
        description: sanitizeString(rec.description, 400, ''),
      });
    }
    if (valid.length >= 25) break;
  }

  // Upgrade cached legacy Jennies defaults cleanly to the friendly, approachable showcase highlights
  if (
    valid.length > 0 &&
    valid.every((entry) => LEGACY_DEFAULT_ACHIEVEMENT_TITLES.has(entry.title))
  ) {
    return sortAchievementsByYearDesc(INITIAL_ACHIEVEMENTS_DEFAULT);
  }

  return sortAchievementsByYearDesc(valid);
}

function sanitizeAchievementMetrics(metrics: unknown): AchievementMetrics {
  const rec = (metrics && typeof metrics === 'object' ? metrics : {}) as Record<string, unknown>;
  return {
    honors: sanitizeNonEmptyString(rec.honors, 40, DEFAULT_ACHIEVEMENT_METRICS.honors),
    patents: sanitizeNonEmptyString(rec.patents, 40, DEFAULT_ACHIEVEMENT_METRICS.patents),
    contributor: sanitizeNonEmptyString(
      rec.contributor,
      40,
      DEFAULT_ACHIEVEMENT_METRICS.contributor
    ),
  };
}

function sanitizeMetricsOverride(override: unknown): ProfileMetricsOverride {
  const rec = (override && typeof override === 'object' ? override : {}) as Record<string, unknown>;
  const clean: ProfileMetricsOverride = {};
  if (typeof rec.communities === 'number' && Number.isFinite(rec.communities)) {
    clean.communities = Math.min(1_000_000, Math.max(0, Math.floor(rec.communities)));
  }
  if (typeof rec.connections === 'number' && Number.isFinite(rec.connections)) {
    clean.connections = Math.min(10_000_000, Math.max(0, Math.floor(rec.connections)));
  }
  if (typeof rec.achievements === 'number' && Number.isFinite(rec.achievements)) {
    clean.achievements = Math.min(10_000, Math.max(0, Math.floor(rec.achievements)));
  }
  return clean;
}

function sanitizeDeletedPostIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of ids) {
    if (typeof id === 'string' && id.trim().length > 0) {
      const cleaned = id.trim().slice(0, 80);
      if (!seen.has(cleaned)) {
        seen.add(cleaned);
        result.push(cleaned);
      }
    }
    if (result.length >= 50) break;
  }
  return result;
}

export function hydrateProfileState(raw: Record<string, unknown>): SyncedProfileState {
  const defaults = getDefaultProfileState();
  const frameCandidate = typeof raw.avatarFrame === 'string' ? raw.avatarFrame : 'none';
  const safeFrame = (ALLOWED_FRAMES as readonly string[]).includes(frameCandidate)
    ? (frameCandidate as ProfileAvatarFrameId)
    : 'none';


  const rawCustomCover = typeof raw.customUploadedCoverUrl === 'string' ? raw.customUploadedCoverUrl : '';
  const decodedCustomCover = rawCustomCover
    ? decodeAssetFromStorage(rawCustomCover, 'cover')
    : null;

  let localUpdatedAt = 0;
  if (raw.updatedAt instanceof Timestamp) {
    localUpdatedAt = raw.updatedAt.toMillis();
  } else if (typeof raw.localUpdatedAt === 'number' && Number.isFinite(raw.localUpdatedAt)) {
    localUpdatedAt = raw.localUpdatedAt;
  }

  return {
    userName: sanitizeNonEmptyString(raw.userName, 100, defaults.userName),
    userTitle: sanitizeString(raw.userTitle, 160, defaults.userTitle),
    userBio: sanitizeString(raw.userBio, 600, defaults.userBio),
    userOrganization: sanitizeString(raw.userOrganization, 200, defaults.userOrganization),
    coverUrl: decodeAssetFromStorage(
      sanitizeString(raw.coverUrl, 300000, DEFAULT_COVER_URL),
      'cover'
    ),
    customUploadedCoverUrl: decodedCustomCover,
    avatarUrl: decodeAssetFromStorage(
      sanitizeString(raw.avatarUrl, 200000, PRESET_DEFAULT_AVATAR_TOKEN),
      'avatar'
    ),
    avatarFrame: safeFrame,
    workEmail: sanitizeString(raw.workEmail, 160, defaults.workEmail),
    linkedinUrl: sanitizeString(raw.linkedinUrl, 300, defaults.linkedinUrl),
    githubUrl: sanitizeString(raw.githubUrl, 300, defaults.githubUrl),
    socialLinks: sanitizeSocialLinks(raw.socialLinks),
    achievements: Array.isArray(raw.achievements)
      ? sanitizeAchievements(raw.achievements)
      : defaults.achievements,
    achievementMetrics: sanitizeAchievementMetrics(raw.achievementMetrics),
    profileMetricsOverride: sanitizeMetricsOverride(raw.profileMetricsOverride),
    deletedPostIds: sanitizeDeletedPostIds(raw.deletedPostIds),
    userPlan: 'free',
    darkMode: typeof raw.darkMode === 'boolean' ? raw.darkMode : false,
    lastDeviceName: sanitizeString(raw.lastDeviceName, 100, detectCurrentDeviceInfo().name),
    localUpdatedAt,
  };
}

function buildFirestoreMutablePayload(profile: SyncedProfileState) {
  const encodedCover = encodeAssetForStorage(profile.coverUrl, 'cover');
  const safeCover = encodedCover.length <= 300000 ? encodedCover : DEFAULT_COVER_URL;

  const encodedCustomCover = profile.customUploadedCoverUrl
    ? encodeAssetForStorage(profile.customUploadedCoverUrl, 'cover')
    : '';
  const safeCustomCover = encodedCustomCover.length <= 300000 ? encodedCustomCover : '';

  const encodedAvatar = encodeAssetForStorage(profile.avatarUrl, 'avatar');
  const safeAvatar = encodedAvatar.length <= 200000 ? encodedAvatar : PRESET_DEFAULT_AVATAR_TOKEN;

  const safeFrame = (ALLOWED_FRAMES as readonly string[]).includes(profile.avatarFrame)
    ? profile.avatarFrame
    : 'none';


  return {
    userName: sanitizeNonEmptyString(profile.userName, 100, CURRENT_USER.name),
    userTitle: sanitizeString(profile.userTitle, 160),
    userBio: sanitizeString(profile.userBio, 600),
    userOrganization: sanitizeString(profile.userOrganization, 200),
    coverUrl: safeCover,
    customUploadedCoverUrl: safeCustomCover,
    avatarUrl: safeAvatar,
    avatarFrame: safeFrame,
    workEmail: sanitizeString(profile.workEmail, 160),
    linkedinUrl: sanitizeString(profile.linkedinUrl, 300),
    githubUrl: sanitizeString(profile.githubUrl, 300),
    socialLinks: sanitizeSocialLinks(profile.socialLinks),
    achievements: sanitizeAchievements(profile.achievements),
    achievementMetrics: sanitizeAchievementMetrics(profile.achievementMetrics),
    profileMetricsOverride: sanitizeMetricsOverride(profile.profileMetricsOverride),
    deletedPostIds: sanitizeDeletedPostIds(profile.deletedPostIds),
    userPlan: 'free',
    darkMode: Boolean(profile.darkMode),
    lastDeviceName: sanitizeString(
      profile.lastDeviceName || detectCurrentDeviceInfo().name,
      100,
      'Web Client'
    ),
  };
}

export function loadLocalProfileState(): SyncedProfileState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    return hydrateProfileState(parsed);
  } catch {
    return null;
  }
}

export function saveLocalProfileState(profile: SyncedProfileState): void {
  if (typeof window === 'undefined') return;
  const payload = {
    ...buildFirestoreMutablePayload(profile),
    localUpdatedAt: profile.localUpdatedAt || Date.now(),
  };
  try {
    window.localStorage.setItem(LOCAL_PROFILE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // If mobile storage quota is tight, retry without custom uploaded cover data URI
    try {
      const compactPayload = {
        ...payload,
        coverUrl: payload.coverUrl.startsWith('data:') ? DEFAULT_COVER_URL : payload.coverUrl,
        customUploadedCoverUrl: '',
      };
      window.localStorage.setItem(LOCAL_PROFILE_STORAGE_KEY, JSON.stringify(compactPayload));
    } catch {
      // Ignore restricted private-browsing storage errors
    }
  }

  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(PROFILE_BROADCAST_CHANNEL);
      ch.postMessage({ type: 'PROFILE_UPDATED', payload });
      ch.close();
    }
  } catch {
    // BroadcastChannel unsupported
  }
}

export function clearLocalProfileState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_PROFILE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function subscribeLocalProfileTabs(
  onUpdate: (profile: SyncedProfileState) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (e: StorageEvent) => {
    if (e.key !== LOCAL_PROFILE_STORAGE_KEY || !e.newValue) return;
    try {
      const parsed = JSON.parse(e.newValue) as Record<string, unknown>;
      onUpdate(hydrateProfileState(parsed));
    } catch {
      // ignore malformed storage
    }
  };

  window.addEventListener('storage', handleStorage);

  let channel: BroadcastChannel | null = null;
  try {
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(PROFILE_BROADCAST_CHANNEL);
      channel.onmessage = (event: MessageEvent<{ type?: string; payload?: Record<string, unknown> }>) => {
        if (event.data?.type === 'PROFILE_UPDATED' && event.data.payload) {
          onUpdate(hydrateProfileState(event.data.payload));
        }
      };
    }
  } catch {
    channel = null;
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) {
      try {
        channel.close();
      } catch {
        // ignore
      }
    }
  };
}

export async function saveUserProfileToCloud(
  uid: string,
  profile: SyncedProfileState
): Promise<void> {
  const path = `users/${uid}`;
  const docRef = doc(db, 'users', uid);
  const mutablePayload = buildFirestoreMutablePayload({
    ...profile,
    lastDeviceName: detectCurrentDeviceInfo().name,
  });

  let exists = false;
  try {
    const snap = await getDoc(docRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!exists) {
    try {
      await setDoc(docRef, {
        uid,
        ...mutablePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(docRef, {
        ...mutablePayload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function fetchUserProfileFromCloud(
  uid: string,
  fromServer = false
): Promise<SyncedProfileState | null> {
  const path = `users/${uid}`;
  const docRef = doc(db, 'users', uid);
  try {
    const snap = fromServer ? await getDocFromServer(docRef) : await getDoc(docRef);
    if (!snap.exists()) return null;
    return hydrateProfileState(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeToUserProfileCloud(
  uid: string,
  onProfile: (profile: SyncedProfileState | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  const docRef = doc(db, 'users', uid);
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onProfile(null);
        return;
      }
      onProfile(hydrateProfileState(snap.data() as Record<string, unknown>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function upsertCurrentDeviceInCloud(uid: string): Promise<void> {
  const device = detectCurrentDeviceInfo();
  const path = `users/${uid}/devices/${device.deviceId}`;
  const deviceRef = doc(db, 'users', uid, 'devices', device.deviceId);

  let exists = false;
  try {
    const snap = await getDoc(deviceRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!exists) {
    try {
      await setDoc(deviceRef, {
        deviceId: device.deviceId,
        ownerId: uid,
        name: device.name.slice(0, 100),
        type: device.type,
        os: device.os.slice(0, 100),
        createdAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(deviceRef, {
        name: device.name.slice(0, 100),
        type: device.type,
        os: device.os.slice(0, 100),
        lastSeenAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

function formatRelativeSyncTime(ts: unknown): string {
  if (!(ts instanceof Timestamp)) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts.toMillis()) / 1000));
  if (diffSec < 45) return 'Live sync active';
  if (diffSec < 3600) return `Synced ${Math.max(1, Math.floor(diffSec / 60))}m ago`;
  if (diffSec < 86400) return `Synced ${Math.floor(diffSec / 3600)}h ago`;
  return `Synced ${Math.floor(diffSec / 86400)}d ago`;
}

export function subscribeToUserDevicesCloud(
  uid: string,
  onDevices: (devices: SyncDevice[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/devices`;
  const currentDeviceId = getOrCreatePersistentDeviceId();
  const devicesQuery = query(collection(db, 'users', uid, 'devices'), where('ownerId', '==', uid));

  return onSnapshot(
    devicesQuery,
    (snapshot) => {
      const devices: SyncDevice[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as Record<string, unknown>;
        const deviceId = typeof data.deviceId === 'string' ? data.deviceId : docSnap.id;
        const typeVal = data.type === 'phone' || data.type === 'tablet' ? data.type : 'desktop';
        const isCurrent = deviceId === currentDeviceId;
        return {
          id: deviceId,
          name: typeof data.name === 'string' ? data.name : 'Synced Device',
          type: typeVal,
          os: typeof data.os === 'string' ? data.os : 'Web Client',
          lastSync: isCurrent ? 'Live sync active' : formatRelativeSyncTime(data.lastSeenAt),
          isCurrent,
          status: 'synced',
        };
      });

      devices.sort((a, b) => (a.isCurrent === b.isCurrent ? 0 : a.isCurrent ? -1 : 1));
      onDevices(devices);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

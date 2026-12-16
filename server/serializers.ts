/** Shapes database rows into the objects the React app already understands. */

const AVATAR_COLORS = ['#6366f1', '#0ea5e9', '#14b8a6', '#f59e0b', '#ec4899', '#8b5cf6', '#22c55e', '#ef4444'];

/** A small SVG with the person's initials, used until they upload a photo. */
export function initialsAvatar(name: string, seed: string): string {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?';
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const color = AVATAR_COLORS[hash % AVATAR_COLORS.length];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">` +
    `<rect width="128" height="128" rx="64" fill="${color}"/>` +
    `<text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="Inter,Arial,sans-serif" ` +
    `font-size="52" font-weight="600" fill="#fff">${initials.replace(/[<>&"]/g, '')}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface UserRow {
  id: string;
  email?: string | null;
  name: string;
  username: string;
  avatar_url: string;
  cover_url?: string;
  headline: string;
  bio: string;
  organization?: string;
  location?: string;
  skills?: string[];
  is_demo?: boolean;
  last_seen_at?: Date | null;
  created_at: Date;
  followers_count?: number;
  following_count?: number;
  posts_count?: number;
  is_following?: boolean;
  profile_settings?: Record<string, unknown>;
}

const ONLINE_WINDOW_MS = 5 * 60 * 1000;

export function presence(lastSeen: Date | null | undefined): 'online' | 'offline' | 'away' {
  if (!lastSeen) return 'offline';
  const age = Date.now() - new Date(lastSeen).getTime();
  if (age < ONLINE_WINDOW_MS) return 'online';
  if (age < 30 * 60 * 1000) return 'away';
  return 'offline';
}

/** Public profile: never includes the email address. */
export function publicUser(row: UserRow) {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    avatar: row.avatar_url || initialsAvatar(row.name, row.id),
    coverUrl: row.cover_url || '',
    status: presence(row.last_seen_at),
    customStatus: row.headline,
    headline: row.headline,
    bio: row.bio,
    company: row.organization ?? '',
    location: row.location ?? '',
    skills: row.skills ?? [],
    isDemo: Boolean(row.is_demo),
    joinedDate: new Date(row.created_at).toISOString(),
    stats: {
      followersCount: row.followers_count ?? 0,
      followingCount: row.following_count ?? 0,
      connectionsCount: row.followers_count ?? 0,
      postsCount: row.posts_count ?? 0,
    },
    isFollowing: row.is_following ?? undefined,
  };
}

/** The signed-in person's own profile, including private fields. */
export function selfUser(row: UserRow) {
  return { ...publicUser(row), email: row.email ?? '', settings: row.profile_settings ?? {} };
}

/** A rough, human label for a browser's user agent ("Chrome on macOS"). */
export function describeUserAgent(ua: string): { name: string; type: 'phone' | 'desktop' | 'tablet'; os: string } {
  const os = /iPhone/.test(ua)
    ? 'iOS'
    : /iPad/.test(ua)
      ? 'iPadOS'
      : /Android/.test(ua)
        ? 'Android'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Windows/.test(ua)
            ? 'Windows'
            : /Linux/.test(ua)
              ? 'Linux'
              : 'Unknown OS';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Browser';
  const type = /iPad|Tablet/.test(ua) ? 'tablet' : /Mobile|iPhone|Android/.test(ua) ? 'phone' : 'desktop';
  return { name: `${browser} on ${os}`, type, os };
}

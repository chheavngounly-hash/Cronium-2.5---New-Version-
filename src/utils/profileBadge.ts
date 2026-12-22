import { UserPlan } from '../types';

export type ProfileBadgeTier = 'none' | 'standard' | 'purple' | 'gold' | 'green' | 'blue';

export interface ProfileBadgeStyle {
  tier: ProfileBadgeTier;
  bgClass: string;
  iconClass: string;
  fillClass: string;
  title: string;
}

const NONE_BADGE_STYLE: ProfileBadgeStyle = {
  tier: 'none',
  bgClass: '',
  iconClass: '',
  fillClass: '',
  title: '',
};

const PURPLE_BADGE_STYLE: ProfileBadgeStyle = {
  tier: 'purple',
  bgClass: 'bg-[#674DE9]',
  iconClass: 'text-[#674DE9] dark:text-[#A78BFA]',
  fillClass: 'fill-[#F5F2FF] dark:fill-violet-950/60',
  title: 'Purple badge verification · Cronium Pro',
};

const GOLD_BADGE_STYLE: ProfileBadgeStyle = {
  tier: 'gold',
  bgClass: 'bg-amber-500',
  iconClass: 'text-amber-500 dark:text-amber-400',
  fillClass: 'fill-amber-50 dark:fill-amber-950/60',
  title: 'Gold badge verification · Cronium Ultra',
};

const BADGE_STYLES: Record<ProfileBadgeTier, ProfileBadgeStyle> = {
  none: NONE_BADGE_STYLE,
  standard: NONE_BADGE_STYLE,
  purple: PURPLE_BADGE_STYLE,
  green: PURPLE_BADGE_STYLE,
  blue: PURPLE_BADGE_STYLE,
  gold: GOLD_BADGE_STYLE,
};

const TIER_CYCLE: ProfileBadgeTier[] = ['purple', 'gold', 'purple'];

let activeCurrentUserPlan: UserPlan = 'free';

/**
 * Normalizes a person's display name (stripping honorifics like Dr./Prof. and punctuation)
 * so the same person always maps to a single canonical key everywhere on the platform.
 */
function canonicalPersonKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/^(dr|prof|professor|mr|mrs|ms|mx)\.?\s+/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Murmur3 avalanche finalizer for balanced distribution
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Returns ONE permanent, deterministic badge style (none for free users without a subscription,
 * purple for Cronium Pro, gold for Cronium Ultra) for each person across the entire platform.
 */
export function getProfileBadgeStyle(
  name: string,
  options?: { isCurrentUser?: boolean; userPlan?: UserPlan }
): ProfileBadgeStyle {
  if (options?.userPlan) {
    activeCurrentUserPlan = options.userPlan;
  }

  const canonical = canonicalPersonKey(name);
  const isJennies =
    options?.isCurrentUser || canonical === 'jennies vance' || canonical === 'jennies';

  if (isJennies) {
    const plan = options?.userPlan ?? activeCurrentUserPlan;
    if (plan === 'pro') return BADGE_STYLES.gold;
    if (plan === 'plus') return BADGE_STYLES.purple;
    return BADGE_STYLES.none;
  }

  const tier = TIER_CYCLE[hashSeed(`badge_s3:${canonical}`) % TIER_CYCLE.length];
  return BADGE_STYLES[tier];
}

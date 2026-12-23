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

/**
 * Exact 10-slot distribution matching:
 * - 3.5 / 5 (70% = 7/10) without badge ('none')
 * - 1.0 / 5 (20% = 2/10) with Cronium Pro badge ('purple')
 * - 0.5 / 5 (10% = 1/10) with Cronium Ultra badge ('gold')
 */
const BADGE_DISTRIBUTION_BUCKET: ProfileBadgeTier[] = [
  'none',
  'none',
  'none',
  'none',
  'none',
  'none',
  'none',
  'purple',
  'purple',
  'gold',
];

let activeCurrentUserPlan: UserPlan = 'free';

// Shuffled deck + per-profile cache so badge assignments are randomly varied across profiles
// while staying consistent for the same person across lists, search, posts, and profile views.
const assignedTierByPerson = new Map<string, ProfileBadgeTier>();
let remainingShuffledDeck: ProfileBadgeTier[] = [];

function createShuffledDeck(): ProfileBadgeTier[] {
  const deck = [...BADGE_DISTRIBUTION_BUCKET];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function drawNextRandomTier(): ProfileBadgeTier {
  if (remainingShuffledDeck.length === 0) {
    remainingShuffledDeck = createShuffledDeck();
  }
  return remainingShuffledDeck.pop() ?? 'none';
}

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

/**
 * Returns a profile's verification badge style:
 * - For the current user (Jennies): follows their active subscription plan (`free` -> none, `plus` -> Pro purple, `pro` -> Ultra gold).
 * - For other profiles across the platform: randomly varied using a shuffled balanced distribution
 *   (3.5/5 without badge, 1/5 Cronium Pro purple, 0.5/5 Cronium Ultra gold), cached per profile
 *   so each person keeps a consistent badge everywhere they appear.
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

  let tier = assignedTierByPerson.get(canonical);
  if (!tier) {
    tier = drawNextRandomTier();
    assignedTierByPerson.set(canonical, tier);
  }
  return BADGE_STYLES[tier];
}

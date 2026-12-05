import { CorePostReactionType, PostReactionType } from '../types/social';

export interface PostReactionMeta {
  key: PostReactionType;
  label: string;
  emoji: string;
  color: string;
  activeClass: string;
  badgeBg: string;
  keywords?: string[];
}

export const CORE_POST_REACTIONS: PostReactionMeta[] = [
  {
    key: 'like',
    label: 'Like',
    emoji: '👍',
    color: 'text-indigo-600 dark:text-indigo-400',
    activeClass: 'bg-indigo-50 dark:bg-indigo-950/60 font-bold',
    badgeBg: 'bg-indigo-500',
    keywords: ['thumbs', 'up', 'agree', 'good'],
  },
  {
    key: 'insightful',
    label: 'Insightful',
    emoji: '💡',
    color: 'text-amber-600 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-500',
    keywords: ['idea', 'bulb', 'smart'],
  },
  {
    key: 'celebrate',
    label: 'Celebrate',
    emoji: '🚀',
    color: 'text-emerald-600 dark:text-emerald-400',
    activeClass: 'bg-emerald-50 dark:bg-emerald-950/60 font-bold',
    badgeBg: 'bg-emerald-500',
    keywords: ['rocket', 'launch', 'ship'],
  },
  {
    key: 'love',
    label: 'Love',
    emoji: '❤️',
    color: 'text-rose-600 dark:text-rose-400',
    activeClass: 'bg-rose-50 dark:bg-rose-950/60 font-bold',
    badgeBg: 'bg-rose-500',
    keywords: ['heart', 'adore'],
  },
  {
    key: 'support',
    label: 'Support',
    emoji: '👏',
    color: 'text-sky-600 dark:text-sky-400',
    activeClass: 'bg-sky-50 dark:bg-sky-950/60 font-bold',
    badgeBg: 'bg-sky-500',
    keywords: ['clap', 'applause', 'bravo'],
  },
  {
    key: 'brilliant',
    label: 'Brilliant',
    emoji: '🧠',
    color: 'text-purple-600 dark:text-purple-400',
    activeClass: 'bg-purple-50 dark:bg-purple-950/60 font-bold',
    badgeBg: 'bg-purple-500',
    keywords: ['brain', 'genius', 'think'],
  },
];

export const EXTRA_POST_REACTIONS: PostReactionMeta[] = [
  {
    key: 'fire',
    label: 'Fire',
    emoji: '🔥',
    color: 'text-orange-600 dark:text-orange-400',
    activeClass: 'bg-orange-50 dark:bg-orange-950/60 font-bold',
    badgeBg: 'bg-orange-500',
    keywords: ['hot', 'lit', 'flame'],
  },
  {
    key: 'hundred',
    label: '100%',
    emoji: '💯',
    color: 'text-rose-600 dark:text-rose-400',
    activeClass: 'bg-rose-50 dark:bg-rose-950/60 font-bold',
    badgeBg: 'bg-rose-500',
    keywords: ['perfect', 'agree', 'facts'],
  },
  {
    key: 'party',
    label: 'Party',
    emoji: '🎉',
    color: 'text-fuchsia-600 dark:text-fuchsia-400',
    activeClass: 'bg-fuchsia-50 dark:bg-fuchsia-950/60 font-bold',
    badgeBg: 'bg-fuchsia-500',
    keywords: ['congrats', 'tada', 'celebrate'],
  },
  {
    key: 'mindblown',
    label: 'Mind Blown',
    emoji: '🤯',
    color: 'text-violet-600 dark:text-violet-400',
    activeClass: 'bg-violet-50 dark:bg-violet-950/60 font-bold',
    badgeBg: 'bg-violet-500',
    keywords: ['wow', 'shocked', 'crazy'],
  },
  {
    key: 'amazed',
    label: 'Amazed',
    emoji: '🤩',
    color: 'text-amber-600 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-500',
    keywords: ['star', 'eyes', 'awesome'],
  },
  {
    key: 'haha',
    label: 'Haha',
    emoji: '😂',
    color: 'text-amber-600 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-500',
    keywords: ['laugh', 'funny', 'lol'],
  },
  {
    key: 'curious',
    label: 'Curious',
    emoji: '🤔',
    color: 'text-amber-600 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-500',
    keywords: ['thinking', 'hmm', 'question'],
  },
  {
    key: 'wow',
    label: 'Wow',
    emoji: '😮',
    color: 'text-sky-600 dark:text-sky-400',
    activeClass: 'bg-sky-50 dark:bg-sky-950/60 font-bold',
    badgeBg: 'bg-sky-500',
    keywords: ['surprised', 'whoa'],
  },
  {
    key: 'praise',
    label: 'Praise',
    emoji: '🙌',
    color: 'text-indigo-600 dark:text-indigo-400',
    activeClass: 'bg-indigo-50 dark:bg-indigo-950/60 font-bold',
    badgeBg: 'bg-indigo-500',
    keywords: ['hands', 'hooray', 'yes'],
  },
  {
    key: 'grateful',
    label: 'Grateful',
    emoji: '🙏',
    color: 'text-indigo-600 dark:text-indigo-400',
    activeClass: 'bg-indigo-50 dark:bg-indigo-950/60 font-bold',
    badgeBg: 'bg-indigo-500',
    keywords: ['thanks', 'please', 'thankful'],
  },
  {
    key: 'strong',
    label: 'Strong',
    emoji: '💪',
    color: 'text-emerald-600 dark:text-emerald-400',
    activeClass: 'bg-emerald-50 dark:bg-emerald-950/60 font-bold',
    badgeBg: 'bg-emerald-500',
    keywords: ['muscle', 'power', 'grind'],
  },
  {
    key: 'respect',
    label: 'Respect',
    emoji: '🤝',
    color: 'text-sky-600 dark:text-sky-400',
    activeClass: 'bg-sky-50 dark:bg-sky-950/60 font-bold',
    badgeBg: 'bg-sky-500',
    keywords: ['handshake', 'deal', 'agree'],
  },
  {
    key: 'appreciate',
    label: 'Appreciate',
    emoji: '🫶',
    color: 'text-rose-600 dark:text-rose-400',
    activeClass: 'bg-rose-50 dark:bg-rose-950/60 font-bold',
    badgeBg: 'bg-rose-500',
    keywords: ['heart', 'hands', 'care'],
  },
  {
    key: 'spoton',
    label: 'Spot On',
    emoji: '🎯',
    color: 'text-rose-600 dark:text-rose-400',
    activeClass: 'bg-rose-50 dark:bg-rose-950/60 font-bold',
    badgeBg: 'bg-rose-500',
    keywords: ['target', 'bullseye', 'accurate'],
  },
  {
    key: 'electric',
    label: 'Electric',
    emoji: '⚡',
    color: 'text-amber-600 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-500',
    keywords: ['lightning', 'fast', 'energy'],
  },
  {
    key: 'sparkle',
    label: 'Magic',
    emoji: '✨',
    color: 'text-violet-600 dark:text-violet-400',
    activeClass: 'bg-violet-50 dark:bg-violet-950/60 font-bold',
    badgeBg: 'bg-violet-500',
    keywords: ['shine', 'clean', 'stars'],
  },
  {
    key: 'gem',
    label: 'Gem',
    emoji: '💎',
    color: 'text-cyan-600 dark:text-cyan-400',
    activeClass: 'bg-cyan-50 dark:bg-cyan-950/60 font-bold',
    badgeBg: 'bg-cyan-500',
    keywords: ['diamond', 'gold', 'valuable'],
  },
  {
    key: 'trophy',
    label: 'Winner',
    emoji: '🏆',
    color: 'text-amber-600 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-500',
    keywords: ['award', 'champion', 'first'],
  },
  {
    key: 'cool',
    label: 'Cool',
    emoji: '😎',
    color: 'text-indigo-600 dark:text-indigo-400',
    activeClass: 'bg-indigo-50 dark:bg-indigo-950/60 font-bold',
    badgeBg: 'bg-indigo-500',
    keywords: ['sunglasses', 'slick'],
  },
  {
    key: 'salute',
    label: 'Salute',
    emoji: '🫡',
    color: 'text-emerald-600 dark:text-emerald-400',
    activeClass: 'bg-emerald-50 dark:bg-emerald-950/60 font-bold',
    badgeBg: 'bg-emerald-500',
    keywords: ['respect', 'yes sir'],
  },
  {
    key: 'eyes',
    label: 'Watching',
    emoji: '👀',
    color: 'text-slate-700 dark:text-slate-300',
    activeClass: 'bg-slate-100 dark:bg-slate-800 font-bold',
    badgeBg: 'bg-slate-500',
    keywords: ['look', 'interesting', 'following'],
  },
  {
    key: 'passionate',
    label: 'On Fire',
    emoji: '❤️‍🔥',
    color: 'text-rose-600 dark:text-rose-400',
    activeClass: 'bg-rose-50 dark:bg-rose-950/60 font-bold',
    badgeBg: 'bg-rose-500',
    keywords: ['heart', 'fire', 'love'],
  },
  {
    key: 'builder',
    label: 'Builder',
    emoji: '🛠️',
    color: 'text-indigo-600 dark:text-indigo-400',
    activeClass: 'bg-indigo-50 dark:bg-indigo-950/60 font-bold',
    badgeBg: 'bg-indigo-500',
    keywords: ['tools', 'engineering', 'ship'],
  },
  {
    key: 'growth',
    label: 'Growth',
    emoji: '📈',
    color: 'text-emerald-600 dark:text-emerald-400',
    activeClass: 'bg-emerald-50 dark:bg-emerald-950/60 font-bold',
    badgeBg: 'bg-emerald-500',
    keywords: ['chart', 'up', 'metrics'],
  },
  {
    key: 'deeptech',
    label: 'Deep Tech',
    emoji: '🧬',
    color: 'text-violet-600 dark:text-violet-400',
    activeClass: 'bg-violet-50 dark:bg-violet-950/60 font-bold',
    badgeBg: 'bg-violet-500',
    keywords: ['dna', 'science', 'bio'],
  },
  {
    key: 'robot',
    label: 'AI Power',
    emoji: '🤖',
    color: 'text-cyan-600 dark:text-cyan-400',
    activeClass: 'bg-cyan-50 dark:bg-cyan-950/60 font-bold',
    badgeBg: 'bg-cyan-500',
    keywords: ['ai', 'bot', 'ml'],
  },
  {
    key: 'star',
    label: 'Star',
    emoji: '🌟',
    color: 'text-amber-600 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-500',
    keywords: ['highlight', 'bookmark', 'great'],
  },
  {
    key: 'coffee',
    label: 'Fuel',
    emoji: '☕',
    color: 'text-amber-700 dark:text-amber-400',
    activeClass: 'bg-amber-50 dark:bg-amber-950/60 font-bold',
    badgeBg: 'bg-amber-600',
    keywords: ['morning', 'energy', 'cafe'],
  },
  {
    key: 'partyface',
    label: 'Cheers',
    emoji: '🥳',
    color: 'text-fuchsia-600 dark:text-fuchsia-400',
    activeClass: 'bg-fuchsia-50 dark:bg-fuchsia-950/60 font-bold',
    badgeBg: 'bg-fuchsia-500',
    keywords: ['congrats', 'happy', 'celebrate'],
  },
  {
    key: 'wave',
    label: 'Wave',
    emoji: '🌊',
    color: 'text-sky-600 dark:text-sky-400',
    activeClass: 'bg-sky-50 dark:bg-sky-950/60 font-bold',
    badgeBg: 'bg-sky-500',
    keywords: ['flow', 'momentum', 'trend'],
  },
];

export const ALL_POST_REACTIONS: PostReactionMeta[] = [
  ...CORE_POST_REACTIONS,
  ...EXTRA_POST_REACTIONS,
];

const REACTION_MAP: Record<string, PostReactionMeta> = ALL_POST_REACTIONS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<string, PostReactionMeta>
);

export const CORE_REACTION_KEYS: CorePostReactionType[] = CORE_POST_REACTIONS.map(
  (r) => r.key as CorePostReactionType
);

export function resolvePostReaction(
  key: PostReactionType | null | undefined
): PostReactionMeta | null {
  if (!key) return null;
  if (REACTION_MAP[key]) return REACTION_MAP[key];
  return {
    key,
    label: 'Reacted',
    emoji: key,
    color: 'text-indigo-600 dark:text-indigo-400',
    activeClass: 'bg-indigo-50 dark:bg-indigo-950/60 font-bold',
    badgeBg: 'bg-indigo-500',
  };
}

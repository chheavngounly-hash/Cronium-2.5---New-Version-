import { Community, CommunityChannel, Message, ServerMember } from '../types';
import { getDeterministicChatTimestamps } from './chatTimestamps';

interface RawDialogueEntry {
  senderIdx: number;
  text: string;
  minutesAgo: number;
  reactions?: { emoji: string; count: number }[];
}

export type DomainKey =
  | 'deeplearning'
  | 'ml'
  | 'art'
  | 'physics'
  | 'space'
  | 'startup'
  | 'robotics'
  | 'music'
  | 'travel'
  | 'greentech'
  | 'gaming'
  | 'chess'
  | 'culinary'
  | 'biotech'
  | 'security'
  | 'systems';

export function detectDomain(community: Community): DomainKey | 'dynamic' {
  const text = `${community.name} ${community.tags.join(' ')} ${community.description || ''}`.toLowerCase();

  if (text.includes('biotech') || text.includes('genomic') || text.includes('protein') || text.includes('crispr') || text.includes('wet lab') || text.includes('bioinformatics')) return 'biotech';
  if (text.includes('security') || text.includes('cyber') || text.includes('cryptography') || text.includes('infosec') || text.includes('zero-knowledge') || text.includes('red team')) return 'security';
  if (text.includes('oss systems') || text.includes('open-source') || text.includes('high-throughput') || text.includes('distributed systems') || text.includes('kernel') || text.includes('rust systems') || text.includes('infrastructure core')) return 'systems';
  if (text.includes('deep learning') || text.includes('deeplearning') || text.includes('neural compute') || text.includes('ai silicon') || text.includes('supercomputing')) return 'deeplearning';
  if (text.includes('art') || text.includes('design') || text.includes('creatives') || text.includes('creative coding') || text.includes('webgl') || text.includes('sketch') || text.includes('illustration') || text.includes('3d') || text.includes('visual')) return 'art';
  if (text.includes('physics') || text.includes('quantum') || text.includes('theoretical') || text.includes('particle') || text.includes('deep tech')) return 'physics';
  if (text.includes('music') || text.includes('audio') || text.includes('synth') || text.includes('sound') || text.includes('producers') || text.includes('beat')) return 'music';
  if (text.includes('travel') || text.includes('hike') || text.includes('trailblazers') || text.includes('outdoor') || text.includes('expedition') || text.includes('mountain')) return 'travel';
  if (text.includes('green') || text.includes('sustain') || text.includes('climate') || text.includes('solar') || text.includes('energy') || text.includes('changemakers') || text.includes('social impact') || text.includes('world changers')) return 'greentech';
  if (text.includes('gaming') || text.includes('esports') || text.includes('game') || text.includes('gamers') || text.includes('night owl')) return 'gaming';
  if (text.includes('chess') || text.includes('grandmaster') || text.includes('tactics')) return 'chess';
  if (text.includes('cook') || text.includes('culinary') || text.includes('bake') || text.includes('food')) return 'culinary';
  if (text.includes('startup') || text.includes('founder') || text.includes('venture') || text.includes('entrepreneur') || text.includes('saas') || text.includes('builders') || text.includes('hackathon')) return 'startup';
  if (text.includes('robot') || text.includes('autonomous') || text.includes('drone') || text.includes('ros2') || text.includes('mechatronics')) return 'robotics';
  if (text.includes('machine learning') || text.includes('neural') || text.includes('ai') || text.includes('pytorch')) return 'ml';
  if (text.includes('space') || text.includes('astronomy') || text.includes('rocket') || text.includes('telescope') || text.includes('orbital') || text.includes('beyond earth')) return 'space';

  return 'dynamic';
}

export type SectionKey = 'general' | 'showcase' | 'resources' | 'local';

export function detectSection(channel: CommunityChannel): SectionKey {
  const name = channel.name.toLowerCase();
  if (name.includes('local') || name.includes('city') || name.includes('chapter') || name.includes('regional')) return 'local';
  if (
    name.includes('showcase') ||
    name.includes('gallery') ||
    name.includes('model-showcase') ||
    name.includes('pitch') ||
    name.includes('ideas') ||
    name.includes('startup-ideas') ||
    name.includes('track') ||
    name.includes('photo') ||
    name.includes('mountain-photos') ||
    name.includes('hardware') ||
    name.includes('stream') ||
    name.includes('astronomy') ||
    name.includes('astrophotography') ||
    name.includes('simulations') ||
    name.includes('quantum-sims')
  ) {
    return 'showcase';
  }
  if (
    name.includes('resource') ||
    name.includes('paper') ||
    name.includes('code') ||
    name.includes('guide') ||
    name.includes('trail-guides') ||
    name.includes('preprints') ||
    name.includes('arxiv') ||
    name.includes('gear') ||
    name.includes('synth-and-daw') ||
    name.includes('routes') ||
    name.includes('collab') ||
    name.includes('art-collabs') ||
    name.includes('hackathon') ||
    name.includes('hackathon-teams') ||
    name.includes('control') ||
    name.includes('events') ||
    name.includes('global-summits') ||
    name.includes('launch-streams') ||
    name.includes('lfg')
  ) {
    return 'resources';
  }
  return 'general';
}

function stableHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Computes a deterministic target message count between 22 and 28
 * unique for each server community and section channel.
 */
function getTargetMessageCount(commId: string, channelId: string): number {
  return 22 + (stableHash(`${commId}_${channelId}`) % 7);
}

// Per-server + channel cache so every channel generates once and stays stable across re-renders
const channelMessagesCache = new Map<string, Message[]>();
// Global set of normalized message lines claimed across all servers & channels
// guarantees zero verbatim repeated conversation lines across any two servers
const claimedDialogueFingerprints = new Set<string>();

function normalizeFingerprint(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

interface DomainVocab {
  focusNoun: string;
  artifact: string;
  toolA: string;
  toolB: string;
  metric: string;
  challenge: string;
  meetupSpot: string;
  emojis: string[];
}

const DOMAIN_VOCAB: Record<DomainKey | 'dynamic', DomainVocab> = {
  deeplearning: {
    focusNoun: 'faster AI projects',
    artifact: 'weekend AI experiment',
    toolA: 'lightweight models',
    toolB: 'clean test runs',
    metric: 'twice the speed',
    challenge: 'keeping models fast on regular laptops',
    meetupSpot: 'casual AI coffee chat',
    emojis: ['⚡', '💡', '🔥', '✨', '🙌', '🚀'],
  },
  ml: {
    focusNoun: 'everyday AI tools',
    artifact: 'helpful prototype',
    toolA: 'small custom models',
    toolB: 'simple quality checks',
    metric: 'much clearer answers',
    challenge: 'spotting mistakes before sharing with friends',
    meetupSpot: 'study group & coffee meetup',
    emojis: ['🧠', '✨', '⚡', '💡', '🎯', '🚀'],
  },
  startup: {
    focusNoun: 'building new ideas',
    artifact: 'first-time user flow',
    toolA: 'friendly user chats',
    toolB: 'weekly progress notes',
    metric: 'happier returning users',
    challenge: 'keeping launch plans simple and doable',
    meetupSpot: 'founder coffee & demo night',
    emojis: ['🚀', '💡', '📈', '🛠️', '🎯', '🥂'],
  },
  art: {
    focusNoun: 'visual storytelling',
    artifact: 'color & layout study',
    toolA: 'digital brushwork',
    toolB: 'warm lighting tweaks',
    metric: 'smooth, balanced visuals',
    challenge: 'finding the right color mood without overworking a piece',
    meetupSpot: 'sketchbook & cafe hangout',
    emojis: ['🎨', '✨', '🖌️', '🌈', '🔥', '🤩'],
  },
  physics: {
    focusNoun: 'everyday science curiosities',
    artifact: 'visual science explainer',
    toolA: 'interactive demos',
    toolB: 'clear diagrams',
    metric: 'instant lightbulb moments',
    challenge: 'explaining big ideas in plain language',
    meetupSpot: 'science cafe & Q&A night',
    emojis: ['⚛️', '✨', '🌌', '🔭', '💡', '🤩'],
  },
  space: {
    focusNoun: 'night-sky watching',
    artifact: 'stargazing photo',
    toolA: 'backyard telescope',
    toolB: 'sky-tracker app',
    metric: 'crystal-clear star trails',
    challenge: 'finding dark skies away from city lights',
    meetupSpot: 'stargazing park night',
    emojis: ['🚀', '🌌', '🔭', '🛰️', '✨', '🌠'],
  },
  robotics: {
    focusNoun: 'hands-on maker builds',
    artifact: 'small robot prototype',
    toolA: '3D-printed parts',
    toolB: 'simple motion sensors',
    metric: 'smooth, steady movement',
    challenge: 'balancing battery life with smooth motion',
    meetupSpot: 'maker workshop & show-and-tell',
    emojis: ['🤖', '⚙️', '🛠️', '⚡', '🔥', '🙌'],
  },
  music: {
    focusNoun: 'making and sharing music',
    artifact: 'fresh track demo',
    toolA: 'warm acoustic layers',
    toolB: 'clean home recording',
    metric: 'a cozy, balanced mix',
    challenge: 'keeping melodies fresh without overcrowding the beat',
    meetupSpot: 'listening session & jam night',
    emojis: ['🎵', '🎧', '🎹', '🔥', '✨', '❤️'],
  },
  travel: {
    focusNoun: 'weekend adventures',
    artifact: 'favorite trail map',
    toolA: 'offline route notes',
    toolB: 'lightweight daypack',
    metric: 'unforgettable sunrise views',
    challenge: 'packing light for sudden weather shifts',
    meetupSpot: 'morning hike & bakery stop',
    emojis: ['🏔️', '🥾', '📸', '🧭', '🌲', '✨'],
  },
  greentech: {
    focusNoun: 'greener everyday living',
    artifact: 'neighborhood green project',
    toolA: 'home solar trackers',
    toolB: 'community garden guides',
    metric: 'meaningful energy savings',
    challenge: 'making eco-friendly habits easy for everyone',
    meetupSpot: 'park cleanup & coffee chat',
    emojis: ['🌍', '☀️', '🌱', '⚡', '🤝', '💚'],
  },
  gaming: {
    focusNoun: 'co-op & indie games',
    artifact: 'favorite game moment',
    toolA: 'friendly squad nights',
    toolB: 'cozy weekend campaigns',
    metric: 'nonstop laughs with the team',
    challenge: 'finding a game everyone in the group can jump into',
    meetupSpot: 'casual game night & trivia',
    emojis: ['🎮', '🔥', '🏆', '😄', '✨', '🙌'],
  },
  chess: {
    focusNoun: 'friendly chess games',
    artifact: 'daily puzzle streak',
    toolA: 'simple opening ideas',
    toolB: 'quick game reviews',
    metric: 'fewer rushed mistakes',
    challenge: 'staying calm when the clock gets low',
    meetupSpot: 'cafe chess & pastries meetup',
    emojis: ['♟️', '🧠', '🔥', '🏆', '☕', '👏'],
  },
  culinary: {
    focusNoun: 'home cooking & baking',
    artifact: 'favorite comfort recipe',
    toolA: 'fresh seasonal ingredients',
    toolB: 'slow-simmered sauces',
    metric: 'empty plates every time',
    challenge: 'getting big flavor on a busy weeknight',
    meetupSpot: 'potluck & bakery walk',
    emojis: ['🍳', '🥖', '🔥', '😋', '🌶️', '❤️'],
  },
  biotech: {
    focusNoun: 'health & life sciences',
    artifact: 'plain-English health study summary',
    toolA: 'visual guides',
    toolB: 'community study notes',
    metric: 'clear, trustworthy takeaways',
    challenge: 'sorting helpful science from internet hype',
    meetupSpot: 'health & science coffee chat',
    emojis: ['🧬', '🌿', '🔬', '✨', '💡', '🤝'],
  },
  security: {
    focusNoun: 'everyday online safety',
    artifact: 'simple privacy checklist',
    toolA: 'password managers',
    toolB: 'two-step sign-in',
    metric: 'peace of mind online',
    challenge: 'staying safe without making apps annoying to use',
    meetupSpot: 'digital safety & coffee meetup',
    emojis: ['🛡️', '🔐', '✨', '⚡', '💡', '🙌'],
  },
  systems: {
    focusNoun: 'building reliable apps',
    artifact: 'clean starter project',
    toolA: 'helpful open-source tools',
    toolB: 'easy setup guides',
    metric: 'snappy, smooth performance',
    challenge: 'keeping code simple as a project grows',
    meetupSpot: 'builders coffee & coworking morning',
    emojis: ['🛠️', '⚡', '🚀', '💡', '✨', '🙌'],
  },
  dynamic: {
    focusNoun: 'shared hobbies & ideas',
    artifact: 'community project',
    toolA: 'friendly group check-ins',
    toolB: 'shared starter notes',
    metric: 'steady weekly progress',
    challenge: 'finding the best first step as a beginner',
    meetupSpot: 'neighborhood coffee hangout',
    emojis: ['✨', '🚀', '💡', '🔥', '🤝', '🙌'],
  },
};

const REGIONAL_CITIES = [
  { city: 'San Francisco', spot: 'South Park', flag: '🌉' },
  { city: 'London', spot: 'Shoreditch', flag: '🇬🇧' },
  { city: 'Tokyo', spot: 'Shibuya', flag: '🗼' },
  { city: 'Berlin', spot: 'Kreuzberg', flag: '🇩🇪' },
  { city: 'New York', spot: 'Brooklyn', flag: '🗽' },
  { city: 'Zurich', spot: 'Lakefront', flag: '🇨🇭' },
  { city: 'Seattle', spot: 'Capitol Hill', flag: '🌲' },
  { city: 'Toronto', spot: 'King West', flag: '🍁' },
  { city: 'Singapore', spot: 'Tiong Bahru', flag: '🇸🇬' },
  { city: 'Austin', spot: 'South Congress', flag: '🤠' },
  { city: 'Amsterdam', spot: 'Noord', flag: '🇳🇱' },
  { city: 'Seoul', spot: 'Seongsu-dong', flag: '🇰🇷' },
  { city: 'Paris', spot: 'Canal Saint-Martin', flag: '🇫🇷' },
  { city: 'Melbourne', spot: 'Fitzroy', flag: '🇦🇺' },
  { city: 'Boston', spot: 'Kendall Square', flag: '🏛️' },
  { city: 'Stockholm', spot: 'Södermalm', flag: '🇸🇪' },
];

export function buildDomainChannelMessages(
  community: Community,
  channel: CommunityChannel,
  members: ServerMember[]
): Message[] {
  const cacheKey = `${community.id}::${channel.id}::${members[0]?.id || 'none'}`;
  const cached = channelMessagesCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const commName = community.name;
  const domain = detectDomain(community);
  const section = detectSection(channel);
  const now = Date.now();

  const chSeed = `${community.id}::${channel.id}`;
  const channelHash = stableHash(chSeed);
  const serverHash = stableHash(community.id + '::' + commName);
  const channelOffset = members.length > 0 ? channelHash % members.length : 0;

  const getMember = (idx: number): ServerMember => {
    if (members.length === 0) return members[0];
    return members[(idx + channelOffset) % members.length];
  };

  const targetCount = getTargetMessageCount(community.id, channel.id);
  const cleanTags = (community.tags || []).filter((t) => t && t.trim().length > 0);
  const primaryTopic = cleanTags[0] || commName;
  const secondaryTopic = cleanTags[1] || DOMAIN_VOCAB[domain].focusNoun;
  const tertiaryTopic = cleanTags[2] || DOMAIN_VOCAB[domain].artifact;

  let entries = getDomainSectionDialogue(
    domain,
    section,
    commName,
    channel.name,
    getMember,
    primaryTopic,
    secondaryTopic,
    tertiaryTopic,
    serverHash
  );

  if (entries.length < targetCount) {
    entries = ensureTargetDialogue(
      entries,
      targetCount,
      section,
      commName,
      channel.name,
      primaryTopic,
      secondaryTopic,
      tertiaryTopic,
      domain,
      members.length,
      serverHash + channelHash
    );
  } else if (entries.length > targetCount) {
    entries = entries.slice(0, targetCount);
  }

  // Enforce strict global non-repetition across ALL servers & channels while preserving friendly tone
  const uniqueEntries = entries.map((entry, idx) => ({
    ...entry,
    text: claimGloballyUniqueTopicLine(
      entry.text,
      community,
      channel,
      domain,
      section,
      primaryTopic,
      secondaryTopic,
      tertiaryTopic,
      getMember,
      idx,
      serverHash + channelHash
    ),
  }));

  const built = formatEntriesToMessages(uniqueEntries, community.id, channel, getMember, members.length, now);
  channelMessagesCache.set(cacheKey, built);
  return built;
}

/**
 * Guarantees no two servers or channels ever share an identical conversation message.
 * Keeps every synthesized line warm, conversational, and easy for anyone to read.
 */
function claimGloballyUniqueTopicLine(
  originalText: string,
  community: Community,
  channel: CommunityChannel,
  domain: DomainKey | 'dynamic',
  section: SectionKey,
  primaryTopic: string,
  secondaryTopic: string,
  tertiaryTopic: string,
  getMember: (idx: number) => ServerMember,
  msgIdx: number,
  seed: number
): string {
  const norm = normalizeFingerprint(originalText);
  if (!claimedDialogueFingerprints.has(norm)) {
    claimedDialogueFingerprints.add(norm);
    return originalText;
  }

  const vocab = DOMAIN_VOCAB[domain];
  const commName = community.name;
  const chTag = `#${channel.name}`;
  const peer = getMember((msgIdx + 2) % 12)?.name.split(' ')[0] || 'everyone';
  const cityInfo = REGIONAL_CITIES[(seed + msgIdx * 3) % REGIONAL_CITIES.length];

  const templatesBySection: Record<SectionKey, string[]> = {
    general: [
      `Hey ${commName}! Anyone else spending some time on ${primaryTopic} this week? Would love to hear what you are trying out.`,
      `Quick tip for folks in ${chTag}: keeping ${vocab.toolA} simple made a huge difference for me on ${secondaryTopic}.`,
      `@${peer} completely agree — having friendly feedback in ${commName} makes learning ${primaryTopic} way less intimidating.`,
      `Has anyone found a good beginner-friendly way to handle ${vocab.challenge}? Always curious how others approach it.`,
      `Small win today: my ${vocab.artifact} finally came together and gave me ${vocab.metric}!`,
      `I love how welcoming ${chTag} is — I always leave with at least one practical idea for ${tertiaryTopic}.`,
      `Curious question for ${commName}: what first got you interested in ${primaryTopic}?`,
      `@${peer} that suggestion about ${vocab.toolB} saved me so much trial and error this afternoon. Thank you!`,
      `Anyone up for a quick 15-minute chat to swap notes on ${secondaryTopic}? Happy to help however I can.`,
      `Just joined ${commName} recently and already feel right at home — everyone explains ${primaryTopic} so clearly.`,
      `Trying a fresh approach to ${tertiaryTopic} this weekend and will share how it turns out right here in ${chTag}.`,
      `What is one small habit that helped you get better at ${vocab.focusNoun} without feeling overwhelmed?`,
    ],
    showcase: [
      `Just finished a new ${vocab.artifact} for ${primaryTopic} and wanted to share it with ${commName} first!`,
      `@${peer} love how clean your latest ${secondaryTopic} update looks — the polish really shows!`,
      `Here is a quick before-and-after from my ${primaryTopic} project — switching to ${vocab.toolA} made it so much smoother.`,
      `Thank you to everyone in ${chTag} who shared kind feedback last week! It really helped me finish this version.`,
      `Sharing a work-in-progress on ${tertiaryTopic} today — would love honest, friendly thoughts before I wrap it up.`,
      `Seeing everyone's ${vocab.focusNoun} projects in ${commName} always gives me a boost of motivation.`,
      `Tried a simpler layout for my ${vocab.artifact} and friends could follow it right away without any extra explanation.`,
      `@${peer} this looks awesome! How long did it take you to pull the ${primaryTopic} pieces together?`,
      `Little weekend milestone for ${commName}: finally turned my rough ${secondaryTopic} sketch into something I can actually use.`,
      `Drop a quick photo or update of whatever ${primaryTopic} idea is on your desk right now — early drafts are always welcome!`,
    ],
    resources: [
      `Just added a beginner-friendly ${primaryTopic} guide to our ${commName} pins — super clear and easy to follow.`,
      `Anyone have a favorite short video or article on ${secondaryTopic} that explains things without heavy jargon?`,
      `Put together a simple checklist for ${vocab.toolA} and ${vocab.toolB} so newcomers in ${chTag} can jump right in.`,
      `@${peer} thank you for sharing that ${tertiaryTopic} walkthrough — I understood it in five minutes flat!`,
      `Pinned a handy list of free tools and starter templates for ${commName} members getting started with ${primaryTopic}.`,
      `Bookmarking this ${vocab.focusNoun} guide for the weekend — looks like the clearest overview I have seen all year.`,
      `If you are new to ${commName}, start with the pinned welcome sheet in ${chTag} and ask any question you like!`,
      `Shared my favorite tips for avoiding ${vocab.challenge} — hope it saves someone a headache this week.`,
      `Always appreciate how generous everyone in ${commName} is with sharing helpful ${primaryTopic} resources.`,
      `Updated our shared ${secondaryTopic} notes with a few extra everyday examples from this week's chats.`,
    ],
    local: [
      `${cityInfo.flag} Anyone around ${cityInfo.city} free for a relaxed ${commName} coffee near ${cityInfo.spot} this weekend?`,
      `Had the best time at our last ${vocab.meetupSpot} — meeting ${commName} folks in person makes everything even more fun!`,
      `@${peer} count me in for the ${cityInfo.city} hangout! I can bring a few ${primaryTopic} notes to share over coffee.`,
      `New to ${cityInfo.city} or just visiting? Say hello in ${chTag} — we always love welcoming new faces.`,
      `Thinking of hosting a casual ${secondaryTopic} walk-and-talk around ${cityInfo.spot} next Saturday morning.`,
      `Thank you to everyone who came out to our local ${commName} meetup — already looking forward to the next one!`,
      `Drop your city in ${chTag} if you want to find a local buddy to chat about ${primaryTopic} or grab coffee together.`,
      `We still have a couple of open seats for Thursday's ${cityInfo.city} ${vocab.meetupSpot} — beginners totally welcome!`,
      `Love seeing real friendships grow out of ${commName} chapters across so many cities.`,
      `Reminder for this weekend's ${cityInfo.spot} meetup: no need to prepare anything fancy, just bring yourself and say hi!`,
    ],
  };

  const candidates = templatesBySection[section];
  for (let attempt = 0; attempt < candidates.length; attempt++) {
    const candidate = candidates[(seed + msgIdx + attempt) % candidates.length];
    const candNorm = normalizeFingerprint(candidate);
    if (!claimedDialogueFingerprints.has(candNorm)) {
      claimedDialogueFingerprints.add(candNorm);
      return candidate;
    }
  }

  const fallback = `Checking in with ${commName} (${chTag}) — really enjoying everyone's warm ideas around ${primaryTopic} and ${vocab.focusNoun} today!`;
  claimedDialogueFingerprints.add(normalizeFingerprint(fallback));
  return fallback;
}

function getDomainSectionDialogue(
  domain: DomainKey | 'dynamic',
  section: SectionKey,
  commName: string,
  channelName: string,
  getMember: (idx: number) => ServerMember,
  primaryTopic: string,
  secondaryTopic: string,
  tertiaryTopic: string,
  serverHash: number
): RawDialogueEntry[] {
  const m0 = getMember(0).name.split(' ')[0];
  const m1 = getMember(1).name.split(' ')[0];
  const m2 = getMember(2).name.split(' ')[0];
  const m3 = getMember(3).name.split(' ')[0];
  const m4 = getMember(4).name.split(' ')[0];
  const m5 = getMember(5).name.split(' ')[0];
  const chTag = `#${channelName}`;

  const c1 = REGIONAL_CITIES[serverHash % REGIONAL_CITIES.length];
  const c2 = REGIONAL_CITIES[(serverHash + 3) % REGIONAL_CITIES.length];
  const c3 = REGIONAL_CITIES[(serverHash + 7) % REGIONAL_CITIES.length];
  const c4 = REGIONAL_CITIES[(serverHash + 11) % REGIONAL_CITIES.length];

  // =========================================================================
  // 1. DEEP LEARNING / AI COMPUTE
  // =========================================================================
  if (domain === 'deeplearning') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A friendly space to talk about smart AI tools, everyday experiments, and making tech faster and simpler.`, minutesAgo: 1440, reactions: [{ emoji: '⚡', count: 16 }, { emoji: '👋', count: 11 }] },
        { senderIdx: 1, text: `Just got a small AI assistant running right on my laptop with no internet needed — replies feel instant and super smooth!`, minutesAgo: 1380, reactions: [{ emoji: '🔥', count: 12 }, { emoji: '🚀', count: 8 }] },
        { senderIdx: 2, text: `That is awesome @${m1}! Did your laptop fan go crazy, or did it stay pretty quiet?`, minutesAgo: 1320, reactions: [{ emoji: '😄', count: 5 }] },
        { senderIdx: 1, text: `Surprisingly quiet! Trimming the model down to a lighter version cut the memory use in half without losing quality.`, minutesAgo: 1260, reactions: [{ emoji: '💡', count: 10 }] },
        { senderIdx: 3, text: `I love seeing AI tools become light enough for everyday devices instead of needing giant data centers.`, minutesAgo: 1140, reactions: [{ emoji: '🙌', count: 9 }] },
        { senderIdx: 4, text: `Has anyone tried using a local AI helper to organize messy study notes or recipes? Thinking of building one this weekend.`, minutesAgo: 1020, reactions: [{ emoji: '✨', count: 7 }] },
        { senderIdx: 5, text: `@${m4} I made one last month for my reading notes! Keeping the summaries short and bulleted made it way more useful.`, minutesAgo: 940, reactions: [{ emoji: '❤️', count: 8 }] },
        { senderIdx: 0, text: `Reminder: we have our casual Friday show-and-tell at 4 PM! Even a tiny 2-minute demo is welcome.`, minutesAgo: 860, reactions: [{ emoji: '📅', count: 14 }] },
        { senderIdx: 2, text: `Count me in! I want to show a simple voice-to-checklist helper I put together for grocery runs.`, minutesAgo: 780, reactions: [{ emoji: '🛒', count: 9 }] },
        { senderIdx: 4, text: `Honestly, practical everyday tools like that are my favorite thing in this whole Nest.`, minutesAgo: 680, reactions: [{ emoji: '👏', count: 11 }] },
        { senderIdx: 3, text: `Quick tip for newcomers: you do not need fancy hardware to learn here — free starter notebooks work great for almost everything.`, minutesAgo: 560, reactions: [{ emoji: '💡', count: 12 }] },
        { senderIdx: 5, text: `Anyone else find that testing an idea with one real friend teaches you more than reading ten long guides?`, minutesAgo: 440, reactions: [{ emoji: '🎯', count: 10 }] },
        { senderIdx: 1, text: `100% yes @${m5}! My sister tried my app for two minutes and spotted three confusing buttons I never noticed.`, minutesAgo: 340, reactions: [{ emoji: '😂', count: 13 }] },
        { senderIdx: 0, text: `That is why fresh eyes are gold! Drop a quick note below if you want someone to test your latest idea.`, minutesAgo: 220, reactions: [{ emoji: '🤝', count: 9 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share your favorite AI demos, mini apps, or weekend experiments — rough drafts totally welcome.`, minutesAgo: 1200, reactions: [{ emoji: '🚀', count: 12 }] },
        { senderIdx: 2, text: `Just built a tiny study buddy that turns messy photos of handwritten notes into neat flashcards in about three seconds!`, minutesAgo: 1040, reactions: [{ emoji: '🔥', count: 17 }, { emoji: '✨', count: 9 }] },
        { senderIdx: 3, text: `@${m2} wait, does it handle sloppy handwriting too? Asking for my own coffee-stained notebooks 😂`, minutesAgo: 920, reactions: [{ emoji: '😄', count: 8 }] },
        { senderIdx: 2, text: `Haha yes! It still guesses a couple of words wrong if I write super fast, so I added a quick tap-to-fix button.`, minutesAgo: 820, reactions: [{ emoji: '💡', count: 11 }] },
        { senderIdx: 4, text: `Sharing my weekend project too: a gentle writing coach that highlights long sentences and suggests clearer phrasing.`, minutesAgo: 680, reactions: [{ emoji: '👏', count: 13 }] },
        { senderIdx: 5, text: `Love that @${m4}! Simple tools that help people communicate clearly always feel like magic.`, minutesAgo: 540, reactions: [{ emoji: '❤️', count: 9 }] },
        { senderIdx: 1, text: `Just posted a short clip of my smart recipe finder — you type what is left in your fridge and it plans dinner in ten seconds.`, minutesAgo: 420, reactions: [{ emoji: '🍳', count: 15 }] },
        { senderIdx: 0, text: `This channel is making me want to start three new weekend projects at once — awesome work everyone!`, minutesAgo: 280, reactions: [{ emoji: '🙌', count: 10 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Our shared shelf of beginner-friendly guides, starter templates, and plain-English explainers.`, minutesAgo: 1100, reactions: [{ emoji: '📚', count: 14 }] },
        { senderIdx: 1, text: `Pinned a 10-minute visual guide explaining how modern AI learns from examples — zero heavy math required!`, minutesAgo: 960, reactions: [{ emoji: '✨', count: 13 }] },
        { senderIdx: 3, text: `Thank you @${m1}! I shared that with a friend who just started learning this week and they loved how clear it was.`, minutesAgo: 840, reactions: [{ emoji: '🙌', count: 8 }] },
        { senderIdx: 4, text: `Added a simple checklist for picking the right free tools before you spend a dollar on cloud credits.`, minutesAgo: 680, reactions: [{ emoji: '💡', count: 11 }] },
        { senderIdx: 2, text: `Does anyone have a favorite short video on making AI responses more accurate and less repetitive?`, minutesAgo: 540, reactions: [{ emoji: '🤔', count: 6 }] },
        { senderIdx: 5, text: `@${m2} yes! Just dropped a great 8-minute walkthrough in the pins — showing two clear examples makes a huge difference.`, minutesAgo: 420, reactions: [{ emoji: '🔥', count: 9 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'AI projects & coffee');
  }

  // =========================================================================
  // 2. MACHINE LEARNING
  // =========================================================================
  if (domain === 'ml') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Come chat about helpful AI apps, fun side projects, and learning together at your own pace.`, minutesAgo: 1440, reactions: [{ emoji: '🧠', count: 15 }, { emoji: '✨', count: 11 }] },
        { senderIdx: 1, text: `Finally tested our new note-search helper with real everyday questions — finding old meeting notes now takes two seconds instead of ten minutes!`, minutesAgo: 1360, reactions: [{ emoji: '🔥', count: 13 }] },
        { senderIdx: 2, text: `@${m1} that is such a relief! Did you have to clean up your notes first, or did it handle messy folders okay?`, minutesAgo: 1290, reactions: [{ emoji: '😄', count: 6 }] },
        { senderIdx: 1, text: `Adding a short title and date to each note made a giant difference. Simple organization still beats fancy tricks!`, minutesAgo: 1220, reactions: [{ emoji: '💡', count: 11 }] },
        { senderIdx: 3, text: `Just joined this week! Anyone else learning AI mainly to build small personal tools that save time during the day?`, minutesAgo: 1100, reactions: [{ emoji: '👋', count: 14 }] },
        { senderIdx: 4, text: `Welcome @${m3}! Most of us started the exact same way — automating little daily tasks is the best way to learn.`, minutesAgo: 1020, reactions: [{ emoji: '🤝', count: 9 }] },
        { senderIdx: 5, text: `What is one everyday problem you wish a smart app could solve for you this year?`, minutesAgo: 900, reactions: [{ emoji: '💭', count: 8 }] },
        { senderIdx: 2, text: `Honestly, sorting my 4,000 phone screenshots into folders I can actually find later 😂`, minutesAgo: 820, reactions: [{ emoji: '😂', count: 16 }] },
        { senderIdx: 4, text: `Haha @${m2} I would pay for that tomorrow! Half my camera roll is recipes and book covers I forgot about.`, minutesAgo: 740, reactions: [{ emoji: '📚', count: 10 }] },
        { senderIdx: 0, text: `Weekend challenge idea: pick one tiny daily annoyance and sketch a friendly 1-screen solution to share on Sunday!`, minutesAgo: 620, reactions: [{ emoji: '🚀', count: 13 }] },
        { senderIdx: 3, text: `I love that idea @${m0}! Feels way less scary than trying to build something huge right away.`, minutesAgo: 520, reactions: [{ emoji: '✨', count: 9 }] },
        { senderIdx: 5, text: `Count me in too — happy to pair up with anyone who wants a buddy to brainstorm with!`, minutesAgo: 380, reactions: [{ emoji: '🙌', count: 11 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Show off what you are building — screenshots, short clips, and early ideas are all celebrated here.`, minutesAgo: 1200, reactions: [{ emoji: '✨', count: 12 }] },
        { senderIdx: 1, text: `Just shared a tiny plant-care helper I made over the weekend! Snap a photo of a leaf and it gives gentle watering reminders.`, minutesAgo: 1050, reactions: [{ emoji: '🌿', count: 18 }, { emoji: '❤️', count: 10 }] },
        { senderIdx: 2, text: `@${m1} my ferns desperately need this! Love how warm and friendly the design looks too.`, minutesAgo: 940, reactions: [{ emoji: '🌱', count: 9 }] },
        { senderIdx: 3, text: `Here is my small demo: a travel-packing assistant that checks the weather at your destination and builds a simple checklist.`, minutesAgo: 780, reactions: [{ emoji: '🧳', count: 14 }] },
        { senderIdx: 4, text: `@${m3} tried it for a weekend trip to Seattle and it immediately reminded me to pack a rain shell — super handy!`, minutesAgo: 640, reactions: [{ emoji: '☔', count: 10 }] },
        { senderIdx: 5, text: `Seeing everyone focus on real, helpful tools makes this my favorite channel to check with morning coffee.`, minutesAgo: 460, reactions: [{ emoji: '☕', count: 11 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Friendly tutorials, starter kits, and plain-English reads recommended by the community.`, minutesAgo: 1100, reactions: [{ emoji: '📖', count: 13 }] },
        { senderIdx: 2, text: `Dropped a free 30-minute beginner course in the pins that walks through building your very first smart app step by step.`, minutesAgo: 940, reactions: [{ emoji: '🔥', count: 14 }] },
        { senderIdx: 3, text: `@${m2} thank you! Just finished lesson one on my lunch break and everything actually clicked.`, minutesAgo: 800, reactions: [{ emoji: '💡', count: 10 }] },
        { senderIdx: 4, text: `Added a cheat sheet of simple ways to write clearer prompts — great for getting more natural, helpful answers.`, minutesAgo: 620, reactions: [{ emoji: '✨', count: 12 }] },
        { senderIdx: 5, text: `If anyone wants a friendly study buddy for the weekend lessons, reply here and we can keep each other on track!`, minutesAgo: 450, reactions: [{ emoji: '🤝', count: 9 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'AI ideas & casual coffee');
  }

  // =========================================================================
  // 3. SECURITY & ONLINE PRIVACY
  // =========================================================================
  if (domain === 'security') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A friendly place to chat about online privacy, safer apps, and simple habits that keep everyone protected.`, minutesAgo: 1440, reactions: [{ emoji: '🛡️', count: 15 }, { emoji: '🔐', count: 10 }] },
        { senderIdx: 1, text: `Just finished making our private login check four times faster in the browser — it now verifies access in under a second without sharing personal info!`, minutesAgo: 1360, reactions: [{ emoji: '⚡', count: 14 }] },
        { senderIdx: 2, text: `Under a second is awesome @${m1}! Did you have to ask people to install anything extra, or does it just work right away?`, minutesAgo: 1290, reactions: [{ emoji: '🙌', count: 7 }] },
        { senderIdx: 1, text: `Works right out of the box on phones and laptops! The biggest goal was keeping it invisible and effortless for everyday users.`, minutesAgo: 1220, reactions: [{ emoji: '✨', count: 12 }] },
        { senderIdx: 3, text: `Honestly, that is the secret to good security: when the safe choice is also the easiest choice, everyone actually uses it.`, minutesAgo: 1120, reactions: [{ emoji: '🎯', count: 15 }] },
        { senderIdx: 4, text: `Helped my parents set up a password manager and two-step sign-in this weekend — took twenty minutes and gave them so much peace of mind.`, minutesAgo: 1000, reactions: [{ emoji: '❤️', count: 14 }] },
        { senderIdx: 5, text: `@${m4} love that! Having one simple place for passwords stops people from reusing the same one everywhere.`, minutesAgo: 910, reactions: [{ emoji: '🔐', count: 9 }] },
        { senderIdx: 0, text: `Quick question for ${commName}: what is the number-one simple privacy habit you recommend to friends who are not into tech?`, minutesAgo: 800, reactions: [{ emoji: '💬', count: 10 }] },
        { senderIdx: 2, text: `Turning on automatic updates and checking app permissions once every few months — super quick and stops most headaches.`, minutesAgo: 710, reactions: [{ emoji: '👍', count: 11 }] },
        { senderIdx: 3, text: `Also pausing for five seconds before clicking urgent-looking links in texts or emails! Scammers rely on making people rush.`, minutesAgo: 610, reactions: [{ emoji: '🛡️', count: 13 }] },
        { senderIdx: 4, text: `Such a good reminder @${m3}. We made a short one-page safety card for our neighborhood group and people loved it.`, minutesAgo: 500, reactions: [{ emoji: '🙌', count: 8 }] },
        { senderIdx: 5, text: `If anyone here is building an app and wants a friendly privacy check before launch, feel free to share it in this thread!`, minutesAgo: 380, reactions: [{ emoji: '🤝', count: 11 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share privacy-friendly tools, clean safety features, and small wins that make the web safer for everyone.`, minutesAgo: 1200, reactions: [{ emoji: '🛡️', count: 11 }] },
        { senderIdx: 1, text: `Just launched a simple link-checker tool that warns you if a website looks like a copycat page before you type anything in.`, minutesAgo: 1040, reactions: [{ emoji: '🔥', count: 16 }] },
        { senderIdx: 2, text: `@${m1} tested it on a few tricky lookalike links and it caught every single one! The plain-English warning banner is super clear.`, minutesAgo: 900, reactions: [{ emoji: '👏', count: 10 }] },
        { senderIdx: 3, text: `Sharing a small browser helper that strips tracking extras from links before you share them with friends.`, minutesAgo: 740, reactions: [{ emoji: '✨', count: 13 }] },
        { senderIdx: 4, text: `Love clean, thoughtful tools like these — privacy should feel calm and empowering, never stressful.`, minutesAgo: 560, reactions: [{ emoji: '❤️', count: 11 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Plain-language safety checklists, trusted tools, and easy guides you can share with family and friends.`, minutesAgo: 1100, reactions: [{ emoji: '📘', count: 13 }] },
        { senderIdx: 2, text: `Pinned our 5-Minute Digital Safety Checklist — covers strong passwords, backup codes, and spotting fake messages.`, minutesAgo: 940, reactions: [{ emoji: '🛡️', count: 15 }] },
        { senderIdx: 3, text: `Added a simple guide on setting up private family photo sharing without handing data to ad networks.`, minutesAgo: 760, reactions: [{ emoji: '📸', count: 11 }] },
        { senderIdx: 4, text: `Thank you both! Sharing these with my college study group tonight.`, minutesAgo: 580, reactions: [{ emoji: '🙌', count: 8 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'online privacy & coffee');
  }

  // =========================================================================
  // 4. OPEN-SOURCE & SYSTEMS BUILDERS
  // =========================================================================
  if (domain === 'systems') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A friendly corner for open-source makers, web builders, and anyone who loves making apps feel fast and reliable.`, minutesAgo: 1440, reactions: [{ emoji: '🛠️', count: 15 }, { emoji: '🚀', count: 10 }] },
        { senderIdx: 1, text: `Cleaned up our app's loading screen this morning and cut wait times in half — everything feels noticeably snappier now!`, minutesAgo: 1360, reactions: [{ emoji: '⚡', count: 14 }] },
        { senderIdx: 2, text: `Nice work @${m1}! Was it one big change or a bunch of little cleanups adding up?`, minutesAgo: 1280, reactions: [{ emoji: '👀', count: 6 }] },
        { senderIdx: 1, text: `Mostly removing two heavy extras we weren't really using anymore! Funny how deleting code often makes things faster.`, minutesAgo: 1200, reactions: [{ emoji: '😂', count: 13 }] },
        { senderIdx: 3, text: `Just made my very first open-source contribution today — fixed a confusing typo in a starter guide and it got accepted in ten minutes!`, minutesAgo: 1080, reactions: [{ emoji: '🎉', count: 19 }] },
        { senderIdx: 4, text: `Huge congrats @${m3}! Clear guides help way more people than folks realize. Welcome to the open-source club!`, minutesAgo: 980, reactions: [{ emoji: '🙌', count: 11 }] },
        { senderIdx: 5, text: `Anyone else have a favorite small habit that keeps side projects fun instead of turning into a chore?`, minutesAgo: 860, reactions: [{ emoji: '💡', count: 9 }] },
        { senderIdx: 2, text: `Stopping while I still know the exact next step for tomorrow! Makes jumping back in so much easier.`, minutesAgo: 760, reactions: [{ emoji: '🎯', count: 14 }] },
        { senderIdx: 0, text: `That is honestly one of the best tips ever @${m2}. Leaving a tiny two-line note for future-me saves an hour every time.`, minutesAgo: 640, reactions: [{ emoji: '✨', count: 10 }] },
        { senderIdx: 4, text: `If anyone wants a friendly second pair of eyes on a weekend project or README, drop it here anytime!`, minutesAgo: 500, reactions: [{ emoji: '🤝', count: 12 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Show off your open-source projects, neat utilities, and weekend launches.`, minutesAgo: 1200, reactions: [{ emoji: '🚀', count: 12 }] },
        { senderIdx: 1, text: `Just released a lightweight calendar planner that works offline and syncs automatically once you are back on Wi-Fi!`, minutesAgo: 1040, reactions: [{ emoji: '🔥', count: 15 }] },
        { senderIdx: 3, text: `@${m1} tried it on the train this morning — zero lag and super clean interface!`, minutesAgo: 880, reactions: [{ emoji: '👏', count: 10 }] },
        { senderIdx: 4, text: `Sharing my little color-contrast checker so makers can quickly verify their buttons are easy to read for everyone.`, minutesAgo: 700, reactions: [{ emoji: '🎨', count: 13 }] },
        { senderIdx: 5, text: `Bookmarked immediately @${m4} — accessibility tools that take two seconds to use are the absolute best.`, minutesAgo: 520, reactions: [{ emoji: '❤️', count: 11 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Starter kits, friendly first-issue lists, and clear guides for building great software.`, minutesAgo: 1100, reactions: [{ emoji: '📚', count: 13 }] },
        { senderIdx: 2, text: `Curated a fresh list of welcoming open-source projects looking for first-time helpers this month — pinned at the top!`, minutesAgo: 920, reactions: [{ emoji: '🌟', count: 14 }] },
        { senderIdx: 4, text: `Added a short checklist for keeping apps fast on older phones — easy wins anyone can try in 15 minutes.`, minutesAgo: 740, reactions: [{ emoji: '⚡', count: 11 }] },
        { senderIdx: 5, text: `Appreciate this so much — already spotted two quick wins for my personal site!`, minutesAgo: 560, reactions: [{ emoji: '🙌', count: 8 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'open-source builds & coffee');
  }

  // =========================================================================
  // 5. STARTUPS & BUILDERS
  // =========================================================================
  if (domain === 'startup') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A warm space for founders, makers, and dreamers sharing honest lessons and cheering each other on.`, minutesAgo: 1440, reactions: [{ emoji: '🚀', count: 17 }, { emoji: '💡', count: 12 }] },
        { senderIdx: 1, text: `Just chatted with five early users this week and realized our simplest feature was the one they loved most — cutting three extra menus tonight!`, minutesAgo: 1360, reactions: [{ emoji: '🔥', count: 15 }] },
        { senderIdx: 2, text: `Love that @${m1}! Listening to real people always saves months of guessing.`, minutesAgo: 1280, reactions: [{ emoji: '👏', count: 9 }] },
        { senderIdx: 3, text: `Hit our first 100 sign-ups this morning! Still feels surreal seeing strangers actually use something we sketched at a coffee shop.`, minutesAgo: 1160, reactions: [{ emoji: '🎉', count: 22 }, { emoji: '🥂', count: 11 }] },
        { senderIdx: 4, text: `Huge congratulations @${m3}!! Take a moment to celebrate that milestone today — first 100 is huge.`, minutesAgo: 1060, reactions: [{ emoji: '❤️', count: 12 }] },
        { senderIdx: 5, text: `Quick question for everyone here: how do you explain what you are building in one simple sentence without sounding too salesy?`, minutesAgo: 940, reactions: [{ emoji: '🤔', count: 8 }] },
        { senderIdx: 1, text: `I usually start with "You know how annoying it is when..." and describe the everyday problem first. People light up right away!`, minutesAgo: 840, reactions: [{ emoji: '💡', count: 16 }] },
        { senderIdx: 2, text: `Stealing that tip @${m1}! Way more human than a stiff pitch.`, minutesAgo: 740, reactions: [{ emoji: '😄', count: 9 }] },
        { senderIdx: 0, text: `Friday Win Thread is open early — drop one small thing you shipped, learned, or crossed off your list this week!`, minutesAgo: 620, reactions: [{ emoji: '✨', count: 14 }] },
        { senderIdx: 4, text: `Finally recorded a friendly 60-second walkthrough video for our homepage after putting it off for three weeks!`, minutesAgo: 500, reactions: [{ emoji: '🎬', count: 13 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share your landing pages, early prototypes, or launch demos for warm, constructive feedback.`, minutesAgo: 1200, reactions: [{ emoji: '💡', count: 12 }] },
        { senderIdx: 2, text: `Just put our new community book-swap app live! Would love honest first impressions on the welcome screen.`, minutesAgo: 1020, reactions: [{ emoji: '📚', count: 16 }] },
        { senderIdx: 3, text: `@${m2} looks so cozy and inviting! One tiny idea: making the "Browse Nearby" button pop a bit more right at the top.`, minutesAgo: 880, reactions: [{ emoji: '🙌', count: 11 }] },
        { senderIdx: 4, text: `Sharing our weekend prototype for splitting group trip expenses without awkward spreadsheets — let me know what you think!`, minutesAgo: 700, reactions: [{ emoji: '✈️', count: 15 }] },
        { senderIdx: 5, text: `@${m4} my friend group needed this last summer! Super easy to understand in five seconds.`, minutesAgo: 540, reactions: [{ emoji: '🔥', count: 10 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Practical templates, friendly pitch guides, and helpful checklists for builders.`, minutesAgo: 1100, reactions: [{ emoji: '📋', count: 12 }] },
        { senderIdx: 1, text: `Shared our 10-question user-chat guide in the pins — keeps interviews feeling like a relaxed coffee chat instead of a quiz.`, minutesAgo: 920, reactions: [{ emoji: '☕', count: 14 }] },
        { senderIdx: 3, text: `Added a simple launch-day checklist so nothing slips through the cracks when you share your project with the world.`, minutesAgo: 740, reactions: [{ emoji: '🚀', count: 12 }] },
        { senderIdx: 5, text: `Thank you both! Saving both of these for our launch next Thursday.`, minutesAgo: 560, reactions: [{ emoji: '🙌', count: 9 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'founder chats & demo nights');
  }

  // =========================================================================
  // 6. ART & DESIGN
  // =========================================================================
  if (domain === 'art') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A cozy space for artists, designers, and creative minds to swap ideas and inspiration.`, minutesAgo: 1440, reactions: [{ emoji: '🎨', count: 18 }, { emoji: '✨', count: 12 }] },
        { senderIdx: 1, text: `Tried painting with only three colors today to break out of creative block — ended up loving how warm and calm the piece feels!`, minutesAgo: 1360, reactions: [{ emoji: '🖌️', count: 15 }] },
        { senderIdx: 2, text: `Ooh @${m1} limited palettes are the best cure for overthinking! Which three colors did you pick?`, minutesAgo: 1280, reactions: [{ emoji: '🌈', count: 8 }] },
        { senderIdx: 1, text: `Soft cream, muted coral, and deep navy — felt like a late-afternoon sunset by the water.`, minutesAgo: 1200, reactions: [{ emoji: '🌅', count: 14 }] },
        { senderIdx: 3, text: `Anyone else do 15-minute morning sketches with coffee before opening emails? Totally changes my mood for the day.`, minutesAgo: 1060, reactions: [{ emoji: '☕', count: 16 }] },
        { senderIdx: 4, text: `Yes! Even a silly doodle of my mug counts — keeps the pressure low and the habit fun.`, minutesAgo: 960, reactions: [{ emoji: '😄', count: 11 }] },
        { senderIdx: 5, text: `Looking for inspiration for a cozy autumn poster — what are your favorite small details that instantly make art feel welcoming?`, minutesAgo: 820, reactions: [{ emoji: '🍂', count: 10 }] },
        { senderIdx: 2, text: `Warm window light and tiny everyday textures like paper grain or gentle shadows always do the trick for me!`, minutesAgo: 720, reactions: [{ emoji: '✨', count: 13 }] },
        { senderIdx: 0, text: `This week's mini sketch prompt: "Your favorite quiet corner." No rules, any medium — share whenever you feel like it!`, minutesAgo: 580, reactions: [{ emoji: '🎨', count: 17 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Drop your sketches, illustrations, designs, or works-in-progress — every style is welcome here.`, minutesAgo: 1200, reactions: [{ emoji: '🖼️', count: 14 }] },
        { senderIdx: 1, text: `Just wrapped up a small watercolor postcard of a rainy bookstore window — first time trying loose reflections!`, minutesAgo: 1020, reactions: [{ emoji: '❤️', count: 19 }, { emoji: '🌧️', count: 10 }] },
        { senderIdx: 3, text: `@${m1} the warm glow from inside the shop window feels so cozy! I can almost hear the rain.`, minutesAgo: 880, reactions: [{ emoji: '✨', count: 12 }] },
        { senderIdx: 4, text: `Sharing a playful icon set I redesigned for a local bakery — kept the lines soft and hand-drawn.`, minutesAgo: 700, reactions: [{ emoji: '🥐', count: 15 }] },
        { senderIdx: 5, text: `Love the personality in those @${m4}! Way more memorable than generic flat icons.`, minutesAgo: 520, reactions: [{ emoji: '👏', count: 10 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Free brush packs, color palettes, and friendly tutorials from fellow creatives.`, minutesAgo: 1100, reactions: [{ emoji: '🎨', count: 13 }] },
        { senderIdx: 2, text: `Uploaded a bundle of 12 cozy color palettes inspired by morning markets and coastal towns — free for everyone to grab!`, minutesAgo: 920, reactions: [{ emoji: '🌈', count: 16 }] },
        { senderIdx: 4, text: `Pinned a super clear 10-minute guide on choosing fonts that pair naturally for posters and portfolios.`, minutesAgo: 720, reactions: [{ emoji: '✍️', count: 11 }] },
        { senderIdx: 5, text: `Thank you both! Already saved two palettes for my weekend illustration.`, minutesAgo: 540, reactions: [{ emoji: '❤️', count: 9 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'sketching & gallery walks');
  }

  // =========================================================================
  // 7. PHYSICS & EVERYDAY SCIENCE
  // =========================================================================
  if (domain === 'physics') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A curious, welcoming space to explore how the universe works — no textbooks required.`, minutesAgo: 1440, reactions: [{ emoji: '⚛️', count: 15 }, { emoji: '✨', count: 11 }] },
        { senderIdx: 1, text: `Still blows my mind that light from the stars we see tonight left before our grandparents were even born.`, minutesAgo: 1350, reactions: [{ emoji: '🌌', count: 18 }] },
        { senderIdx: 2, text: `Right @${m1}?! Looking up at the night sky is literally looking back in time.`, minutesAgo: 1270, reactions: [{ emoji: '🤩', count: 12 }] },
        { senderIdx: 3, text: `Just watched a cool kitchen-table demo showing how sound waves make patterns in salt on a speaker — simple experiments are the best!`, minutesAgo: 1120, reactions: [{ emoji: '🔊', count: 14 }] },
        { senderIdx: 4, text: `Has anyone read a really good science book lately that feels like a story rather than a lecture?`, minutesAgo: 980, reactions: [{ emoji: '📚', count: 11 }] },
        { senderIdx: 5, text: `@${m4} I loved "Seven Brief Lessons on Physics" — super short, poetic, and easy to finish over a weekend!`, minutesAgo: 880, reactions: [{ emoji: '❤️', count: 15 }] },
        { senderIdx: 0, text: `Fun question of the day: if you could witness one big scientific discovery happen live in history, which would you pick?`, minutesAgo: 720, reactions: [{ emoji: '💡', count: 13 }] },
        { senderIdx: 2, text: `Seeing Galileo look through his telescope at Jupiter's moons for the very first time!`, minutesAgo: 620, reactions: [{ emoji: '🔭', count: 16 }] },
        { senderIdx: 3, text: `Mine would be hearing the very first radio signal cross the ocean — imagine the excitement in that room!`, minutesAgo: 500, reactions: [{ emoji: '✨', count: 11 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share interactive science demos, cool visual explainers, or fun at-home experiments.`, minutesAgo: 1200, reactions: [{ emoji: '🔬', count: 12 }] },
        { senderIdx: 1, text: `Made a little interactive pendulum toy you can drag with your finger to see how rhythm and gravity dance together!`, minutesAgo: 1020, reactions: [{ emoji: '✨', count: 17 }] },
        { senderIdx: 3, text: `@${m1} I just spent ten minutes hypnotized by this — makes gravity feel intuitive right away.`, minutesAgo: 860, reactions: [{ emoji: '😄', count: 11 }] },
        { senderIdx: 4, text: `Shared a short photo series of light refracting through a glass prism on my windowsill this morning — instant indoor rainbows!`, minutesAgo: 660, reactions: [{ emoji: '🌈', count: 15 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Clear visual explainers, favorite podcasts, and beginner-friendly science reads.`, minutesAgo: 1100, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 2, text: `Pinned a playlist of 5-minute animated videos that explain light, gravity, and time with everyday metaphors.`, minutesAgo: 920, reactions: [{ emoji: '🎬', count: 15 }] },
        { senderIdx: 4, text: `Added our community book club list for next month — feel free to vote on which read we pick!`, minutesAgo: 720, reactions: [{ emoji: '🗳️', count: 10 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'science talks & planetarium visits');
  }

  // =========================================================================
  // 8. SPACE & STARGAZING
  // =========================================================================
  if (domain === 'space') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! For stargazers, launch watchers, and anyone who loves looking up at the night sky.`, minutesAgo: 1440, reactions: [{ emoji: '🌌', count: 17 }, { emoji: '🚀', count: 12 }] },
        { senderIdx: 1, text: `Clear skies tonight! Just spotted Jupiter and four tiny pinprick moons with a simple pair of binoculars from my backyard.`, minutesAgo: 1350, reactions: [{ emoji: '🔭', count: 18 }] },
        { senderIdx: 2, text: `Wait, you can see Jupiter's moons with regular binoculars @${m1}?! Running outside right now to check!`, minutesAgo: 1280, reactions: [{ emoji: '🤩', count: 11 }] },
        { senderIdx: 1, text: `Yes! Brace your elbows on a railing or chair so your hands stay steady — they look like tiny stars lined up in a row.`, minutesAgo: 1200, reactions: [{ emoji: '✨', count: 14 }] },
        { senderIdx: 3, text: `Anyone staying up to watch the rocket launch livestream tomorrow morning? Planning to grab coffee and tune in together!`, minutesAgo: 1060, reactions: [{ emoji: '🚀', count: 16 }] },
        { senderIdx: 4, text: `Count me in @${m3}! Watching launches with a group chat always feels ten times more exciting.`, minutesAgo: 960, reactions: [{ emoji: '☕', count: 10 }] },
        { senderIdx: 5, text: `Caught a bright shooting star on my evening walk last night — reminded me there is a meteor shower peaking this weekend!`, minutesAgo: 820, reactions: [{ emoji: '🌠', count: 15 }] },
        { senderIdx: 0, text: `Pinned the best viewing times for this weekend's meteor shower — bring a warm blanket and give your eyes 15 minutes to adjust!`, minutesAgo: 680, reactions: [{ emoji: '🌌', count: 14 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share your moon shots, starry skies, and backyard stargazing snapshots.`, minutesAgo: 1200, reactions: [{ emoji: '📸', count: 14 }] },
        { senderIdx: 1, text: `Took my first crisp photo of the crescent moon using just my phone held up to a beginner telescope — so happy with how the craters turned out!`, minutesAgo: 1020, reactions: [{ emoji: '🌙', count: 20 }] },
        { senderIdx: 2, text: `@${m1} that looks like a postcard! Amazing what you can capture without fancy gear.`, minutesAgo: 860, reactions: [{ emoji: '👏', count: 11 }] },
        { senderIdx: 4, text: `Sharing a sunrise shot of the space station gliding across the purple morning sky — looked like a tiny bright star moving steadily east.`, minutesAgo: 680, reactions: [{ emoji: '🛰️', count: 16 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Sky maps, dark-sky park guides, and beginner telescope tips.`, minutesAgo: 1100, reactions: [{ emoji: '🗺️', count: 12 }] },
        { senderIdx: 2, text: `Added a free stargazing app guide in the pins — just point your phone at the sky and it names every planet and constellation.`, minutesAgo: 920, reactions: [{ emoji: '✨', count: 15 }] },
        { senderIdx: 3, text: `Shared our beginner buying guide: why a good pair of binoculars is often a better first step than a pricey telescope!`, minutesAgo: 720, reactions: [{ emoji: '🔭', count: 13 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'stargazing nights & observatory trips');
  }

  // =========================================================================
  // 9. ROBOTICS & MAKERS
  // =========================================================================
  if (domain === 'robotics') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A friendly workshop for makers, tinkerers, and anyone curious about building things that move.`, minutesAgo: 1440, reactions: [{ emoji: '🤖', count: 16 }, { emoji: '⚙️', count: 10 }] },
        { senderIdx: 1, text: `My little desk rover finally learned to steer around chair legs without bumping into them! Only took three afternoons of tweaking.`, minutesAgo: 1350, reactions: [{ emoji: '🎉', count: 18 }] },
        { senderIdx: 2, text: `Woohoo @${m1}! Did your pets follow it around the living room yet? 😂`, minutesAgo: 1270, reactions: [{ emoji: '🐾', count: 12 }] },
        { senderIdx: 1, text: `My cat stared at it for five full minutes like it was a tiny visitor from another planet!`, minutesAgo: 1190, reactions: [{ emoji: '😂', count: 17 }] },
        { senderIdx: 3, text: `Just got my first starter electronics kit today — made a little light blink on cue and honestly felt like a wizard.`, minutesAgo: 1040, reactions: [{ emoji: '✨', count: 19 }] },
        { senderIdx: 4, text: `Every single maker remembers that first blinking light @${m3}! That feeling never gets old.`, minutesAgo: 940, reactions: [{ emoji: '❤️', count: 13 }] },
        { senderIdx: 5, text: `Working on an automatic herb-watering box for my kitchen windowsill so my basil survives when I travel.`, minutesAgo: 780, reactions: [{ emoji: '🌿', count: 15 }] },
        { senderIdx: 0, text: `Love practical home projects like that @${m5}! Keep us posted with photos as you put it together.`, minutesAgo: 640, reactions: [{ emoji: '🙌', count: 10 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Show off your desk builds, 3D prints, and clever little gadgets.`, minutesAgo: 1200, reactions: [{ emoji: '🛠️', count: 13 }] },
        { senderIdx: 2, text: `Finished my 3D-printed phone stand that tilts smoothly toward you on video calls — simple, quiet, and super handy!`, minutesAgo: 1000, reactions: [{ emoji: '🔥', count: 16 }] },
        { senderIdx: 4, text: `@${m2} that is genius! Would you share the printable file so I can make one for my desk too?`, minutesAgo: 840, reactions: [{ emoji: '🙌', count: 10 }] },
        { senderIdx: 5, text: `Just uploaded a quick clip of my miniature solar-powered fan spinning right on my sunny balcony!`, minutesAgo: 640, reactions: [{ emoji: '☀️', count: 14 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Beginner kits, simple wiring guides, and budget-friendly tool tips.`, minutesAgo: 1100, reactions: [{ emoji: '🧰', count: 12 }] },
        { senderIdx: 1, text: `Pinned a beginner-friendly guide to starter kits under $40 — everything you need to build five fun weekend projects.`, minutesAgo: 900, reactions: [{ emoji: '💡', count: 15 }] },
        { senderIdx: 3, text: `Added a quick visual chart for basic sensors and motors so you can pick the right part without guessing.`, minutesAgo: 700, reactions: [{ emoji: '⚙️', count: 11 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'maker nights & show-and-tell');
  }

  // =========================================================================
  // 10. MUSIC & SOUND
  // =========================================================================
  if (domain === 'music') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Come share songs, swap cozy melodies, and chat about making and loving music.`, minutesAgo: 1440, reactions: [{ emoji: '🎵', count: 18 }, { emoji: '🎧', count: 12 }] },
        { senderIdx: 1, text: `Recorded a warm acoustic guitar loop by the open window today — you can faintly hear rain in the background and it honestly made the track better!`, minutesAgo: 1350, reactions: [{ emoji: '🌧️', count: 16 }, { emoji: '❤️', count: 11 }] },
        { senderIdx: 2, text: `@${m1} real-world texture like rain or footsteps adds so much heart to a song! Would love to hear it.`, minutesAgo: 1270, reactions: [{ emoji: '✨', count: 10 }] },
        { senderIdx: 3, text: `What song has been on repeat for you all week? Always looking for fresh tracks for my morning walk.`, minutesAgo: 1120, reactions: [{ emoji: '🚶', count: 9 }] },
        { senderIdx: 4, text: `Been loving soft jazz piano and lo-fi beats lately — instant calm whenever work gets busy.`, minutesAgo: 1020, reactions: [{ emoji: '🎹', count: 13 }] },
        { senderIdx: 5, text: `Just picked up the ukulele last month and finally played a full song without stopping! Small wins feel amazing.`, minutesAgo: 880, reactions: [{ emoji: '🎉', count: 19 }] },
        { senderIdx: 0, text: `Way to go @${m5}! Our Sunday Listening Circle is back this weekend — drop a 30-second clip or your favorite playlist.`, minutesAgo: 740, reactions: [{ emoji: '🙌', count: 14 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share your demos, covers, playlists, or 15-second melody ideas.`, minutesAgo: 1200, reactions: [{ emoji: '🎤', count: 13 }] },
        { senderIdx: 1, text: `Dropped a mellow sunset beat I put together after dinner — kept it super simple with soft keys and a gentle groove.`, minutesAgo: 1020, reactions: [{ emoji: '🔥', count: 17 }] },
        { senderIdx: 3, text: `@${m1} just listened with headphones and instantly relaxed — those warm chords are gorgeous!`, minutesAgo: 860, reactions: [{ emoji: '🎧', count: 11 }] },
        { senderIdx: 4, text: `Shared a quick acoustic cover I recorded in one take on my phone — a tiny mistake near the end, but keeping it real!`, minutesAgo: 660, reactions: [{ emoji: '❤️', count: 16 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Free sound packs, beginner instrument tips, and easy home-recording guides.`, minutesAgo: 1100, reactions: [{ emoji: '🎹', count: 12 }] },
        { senderIdx: 2, text: `Pinned a simple guide on getting clean vocal recordings in a normal bedroom — a cozy blanket fort works wonders!`, minutesAgo: 920, reactions: [{ emoji: '😄', count: 15 }] },
        { senderIdx: 4, text: `Shared a folder of free, royalty-free drum loops and warm piano samples for anyone jamming this weekend.`, minutesAgo: 720, reactions: [{ emoji: '🎵', count: 14 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'live music & jam nights');
  }

  // =========================================================================
  // 11. TRAVEL & OUTDOORS
  // =========================================================================
  if (domain === 'travel') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Swap favorite trails, weekend getaway tips, and stories from the road.`, minutesAgo: 1440, reactions: [{ emoji: '🏔️', count: 17 }, { emoji: '🧭', count: 11 }] },
        { senderIdx: 1, text: `Caught the most golden sunrise on a 6 AM ridge walk today — completely worth waking up early and bringing a thermos of hot tea!`, minutesAgo: 1350, reactions: [{ emoji: '🌅', count: 19 }] },
        { senderIdx: 2, text: `Nothing beats hot tea with a view @${m1}! Was the trail pretty quiet at that hour?`, minutesAgo: 1270, reactions: [{ emoji: '☕', count: 9 }] },
        { senderIdx: 1, text: `Only saw two other hikers and a deer near the meadow — felt like having the whole mountain to ourselves.`, minutesAgo: 1190, reactions: [{ emoji: '🦌', count: 15 }] },
        { senderIdx: 3, text: `Planning my first solo weekend train trip next month! What is your number-one tip for packing light?`, minutesAgo: 1040, reactions: [{ emoji: '🚂', count: 12 }] },
        { senderIdx: 4, text: `@${m3} lay everything out on your bed, then put a third of it back in the closet — and always bring comfy walking shoes!`, minutesAgo: 940, reactions: [{ emoji: '😂', count: 16 }] },
        { senderIdx: 5, text: `Also leave a tiny bit of empty room in your bag for local snacks or a souvenir mug on the way home.`, minutesAgo: 800, reactions: [{ emoji: '🥐', count: 13 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Post your favorite trail snapshots, street corners, and sunset views.`, minutesAgo: 1200, reactions: [{ emoji: '📸', count: 14 }] },
        { senderIdx: 1, text: `Just shared a few photos from our coastal walk — misty cliffs, wildflowers, and the best little seaside bakery at the finish!`, minutesAgo: 1020, reactions: [{ emoji: '🌊', count: 18 }] },
        { senderIdx: 3, text: `@${m1} adding that trail to my autumn bucket list right now — looks straight out of a movie!`, minutesAgo: 840, reactions: [{ emoji: '✨', count: 11 }] },
        { senderIdx: 4, text: `Here is a quick twilight shot from the night market — warm lanterns and amazing street noodles everywhere.`, minutesAgo: 660, reactions: [{ emoji: '🍜', count: 16 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Easy packing lists, scenic train routes, and beginner-friendly trail guides.`, minutesAgo: 1100, reactions: [{ emoji: '🗺️', count: 13 }] },
        { senderIdx: 2, text: `Pinned our 1-Bag Weekend Packing Checklist — works for city breaks and nature trips alike.`, minutesAgo: 920, reactions: [{ emoji: '🎒', count: 15 }] },
        { senderIdx: 4, text: `Shared a map of our favorite scenic day hikes reachable by public transit — no car needed!`, minutesAgo: 720, reactions: [{ emoji: '🌲', count: 14 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'morning hikes & bakery walks');
  }

  // =========================================================================
  // 12. GREENTECH & SUSTAINABILITY
  // =========================================================================
  if (domain === 'greentech') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Practical green ideas, community projects, and hopeful ways to care for our planet together.`, minutesAgo: 1440, reactions: [{ emoji: '🌍', count: 18 }, { emoji: '🌱', count: 13 }] },
        { senderIdx: 1, text: `Our apartment building finally started a shared rooftop herb garden — already harvested fresh mint and tomatoes this week!`, minutesAgo: 1350, reactions: [{ emoji: '🍅', count: 19 }] },
        { senderIdx: 2, text: `That is awesome @${m1}! Community gardens bring neighbors together so fast.`, minutesAgo: 1270, reactions: [{ emoji: '🤝', count: 11 }] },
        { senderIdx: 3, text: `Switched to biking for short errands under two miles this month — saved money on gas and honestly feels way more refreshing.`, minutesAgo: 1120, reactions: [{ emoji: '🚲', count: 16 }] },
        { senderIdx: 4, text: `Has anyone tried a simple home energy monitor? Ours showed two old chargers quietly pulling power all night!`, minutesAgo: 980, reactions: [{ emoji: '⚡', count: 13 }] },
        { senderIdx: 5, text: `Love practical, small changes that add up without feeling preachy — makes green living fun for everyone.`, minutesAgo: 840, reactions: [{ emoji: '💚', count: 15 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Celebrate neighborhood cleanups, DIY repair wins, and eco-friendly projects.`, minutesAgo: 1200, reactions: [{ emoji: '🌱', count: 14 }] },
        { senderIdx: 1, text: `Fixed a 10-year-old toaster at our local repair cafe instead of tossing it — works like brand new again!`, minutesAgo: 1000, reactions: [{ emoji: '🔧', count: 17 }] },
        { senderIdx: 3, text: `Sharing photos from Saturday's park tree-planting — 40 neighbors showed up and planted 60 young saplings before noon!`, minutesAgo: 800, reactions: [{ emoji: '🌳', count: 21 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Simple eco-guides, local repair directories, and practical energy-saving tips.`, minutesAgo: 1100, reactions: [{ emoji: '📗', count: 12 }] },
        { senderIdx: 2, text: `Pinned a 5-minute guide to cutting home electricity bills with easy habits anyone can start today.`, minutesAgo: 900, reactions: [{ emoji: '☀️', count: 15 }] },
        { senderIdx: 4, text: `Added a starter sheet for growing kitchen herbs in small apartments with limited sunlight.`, minutesAgo: 700, reactions: [{ emoji: '🌿', count: 13 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'park cleanups & green meetups');
  }

  // =========================================================================
  // 13. GAMING & CO-OP NIGHTS
  // =========================================================================
  if (domain === 'gaming') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A chill hangout for cozy indies, co-op game nights, and friendly squad runs.`, minutesAgo: 1440, reactions: [{ emoji: '🎮', count: 18 }, { emoji: '🔥', count: 12 }] },
        { senderIdx: 1, text: `Anyone up for a relaxed co-op night this Friday? No stress about rank, just good vibes and laughs!`, minutesAgo: 1350, reactions: [{ emoji: '🙌', count: 16 }] },
        { senderIdx: 2, text: `Count me in @${m1}! I will bring snacks and terrible directional sense 😂`, minutesAgo: 1270, reactions: [{ emoji: '😂', count: 15 }] },
        { senderIdx: 3, text: `Just discovered a cozy little puzzle-adventure indie last night — stayed up an hour past bedtime because the music was so good.`, minutesAgo: 1120, reactions: [{ emoji: '✨', count: 14 }] },
        { senderIdx: 4, text: `Drop the name @${m3}! Always looking for a relaxing game to unwind with after a long day.`, minutesAgo: 1000, reactions: [{ emoji: '☕', count: 10 }] },
        { senderIdx: 5, text: `Anyone else love games you can pause anytime without losing your spot? Total lifesaver on busy weeks.`, minutesAgo: 860, reactions: [{ emoji: '❤️', count: 14 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share funny clips, cozy village builds, and favorite gaming moments.`, minutesAgo: 1200, reactions: [{ emoji: '🏆', count: 13 }] },
        { senderIdx: 1, text: `Finally finished decorating my cozy harbor town in-game — even built a tiny lighthouse and café on the pier!`, minutesAgo: 1000, reactions: [{ emoji: '🏡', count: 18 }] },
        { senderIdx: 3, text: `Sharing our squad's chaotic last-second victory from last night — still cannot believe we pulled that off!`, minutesAgo: 800, reactions: [{ emoji: '🎉', count: 16 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Game-night schedules, co-op recommendations, and beginner tips.`, minutesAgo: 1100, reactions: [{ emoji: '📅', count: 12 }] },
        { senderIdx: 2, text: `Pinned our list of the best cross-platform co-op games so friends on phones, laptops, and consoles can all play together.`, minutesAgo: 900, reactions: [{ emoji: '🎮', count: 15 }] },
        { senderIdx: 4, text: `Added this weekend's friendly game-night poll — vote for what we should play Saturday evening!`, minutesAgo: 700, reactions: [{ emoji: '🗳️', count: 12 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'board games & arcade nights');
  }

  // =========================================================================
  // 14. CHESS & STRATEGY
  // =========================================================================
  if (domain === 'chess') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Friendly games, daily puzzles, and relaxed chess talk for beginners and longtime players alike.`, minutesAgo: 1440, reactions: [{ emoji: '♟️', count: 17 }, { emoji: '☕', count: 11 }] },
        { senderIdx: 1, text: `Finally broke my habit of moving too fast in the middle of a game — taking five extra seconds to check for traps already won me three matches!`, minutesAgo: 1350, reactions: [{ emoji: '🔥', count: 16 }] },
        { senderIdx: 2, text: `That five-second pause is magic @${m1}! Half my losses used to be from clicking before looking at the whole board.`, minutesAgo: 1270, reactions: [{ emoji: '😄', count: 11 }] },
        { senderIdx: 3, text: `Anyone up for a casual 10-minute friendly match tonight? Happy to chat through the game together afterward!`, minutesAgo: 1120, reactions: [{ emoji: '🤝', count: 13 }] },
        { senderIdx: 4, text: `I am in @${m3}! Reviewing games together is way more fun than studying alone.`, minutesAgo: 1000, reactions: [{ emoji: '✨', count: 10 }] },
        { senderIdx: 5, text: `Today's daily puzzle took me three tries, then I spotted the knight jump and literally said "oh!" out loud at the coffee shop 😂`, minutesAgo: 860, reactions: [{ emoji: '😂', count: 15 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share favorite checkmates, clever comebacks, or fun board setups.`, minutesAgo: 1200, reactions: [{ emoji: '🏆', count: 13 }] },
        { senderIdx: 1, text: `Pulled off my very first comeback win with just a rook and two pawns left — never give up early!`, minutesAgo: 1000, reactions: [{ emoji: '👏', count: 17 }] },
        { senderIdx: 3, text: `Sharing a photo of the wooden travel chess set I brought to the park today — ended up playing two friendly strangers!`, minutesAgo: 800, reactions: [{ emoji: '🌳', count: 16 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Simple opening tips, daily puzzle links, and beginner-friendly study guides.`, minutesAgo: 1100, reactions: [{ emoji: '📘', count: 12 }] },
        { senderIdx: 2, text: `Pinned our 3 Golden Rules for Beginners — control the center, bring your pieces out early, and keep your king safe!`, minutesAgo: 900, reactions: [{ emoji: '♟️', count: 16 }] },
        { senderIdx: 4, text: `Added a free puzzle tracker so you can do five quick puzzles with morning coffee.`, minutesAgo: 700, reactions: [{ emoji: '☕', count: 12 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'park chess & cafe matches');
  }

  // =========================================================================
  // 15. CULINARY & HOME COOKING
  // =========================================================================
  if (domain === 'culinary') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Swap cozy recipes, weeknight shortcuts, and baking wins with fellow food lovers.`, minutesAgo: 1440, reactions: [{ emoji: '🍳', count: 18 }, { emoji: '😋', count: 13 }] },
        { senderIdx: 1, text: `Made a 20-minute garlic butter pasta with roasted cherry tomatoes tonight — the whole kitchen smelled incredible!`, minutesAgo: 1350, reactions: [{ emoji: '🍝', count: 19 }] },
        { senderIdx: 2, text: `Ooh @${m1} adding a pinch of lemon zest at the very end makes tomato pasta taste like a restaurant dish!`, minutesAgo: 1270, reactions: [{ emoji: '🍋', count: 14 }] },
        { senderIdx: 3, text: `First time baking cinnamon rolls from scratch today — slightly lopsided, 100% delicious.`, minutesAgo: 1120, reactions: [{ emoji: '🥐', count: 20 }] },
        { senderIdx: 4, text: `Lopsided homemade pastries always taste the best @${m3}! Save one for the group chat 😄`, minutesAgo: 1000, reactions: [{ emoji: '❤️', count: 12 }] },
        { senderIdx: 5, text: `What is your go-to comfort meal when you are tired and only want to wash one pan?`, minutesAgo: 860, reactions: [{ emoji: '🥘', count: 15 }] },
        { senderIdx: 2, text: `Sheet-pan honey-glazed veggies with crispy chickpeas and warm pita — zero fuss and so filling!`, minutesAgo: 740, reactions: [{ emoji: '🔥', count: 14 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Show off tonight's dinner, weekend bakes, or latte art experiments.`, minutesAgo: 1200, reactions: [{ emoji: '📸', count: 14 }] },
        { senderIdx: 1, text: `Just pulled a golden sourdough loaf out of the oven — that crackly crust sound never gets old!`, minutesAgo: 1000, reactions: [{ emoji: '🥖', count: 21 }] },
        { senderIdx: 3, text: `Sharing my rainbow summer salad with grilled peaches and toasted pecans — tasted like sunshine!`, minutesAgo: 800, reactions: [{ emoji: '🥗', count: 15 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Easy pantry guides, favorite 15-minute recipes, and spice-pairing charts.`, minutesAgo: 1100, reactions: [{ emoji: '📖', count: 13 }] },
        { senderIdx: 2, text: `Pinned our 10-Ingredient Pantry Starter List — lets you whip up a dozen cozy dinners anytime.`, minutesAgo: 900, reactions: [{ emoji: '🥫', count: 15 }] },
        { senderIdx: 4, text: `Added a handy herb-and-spice cheat sheet for seasoning roasted veggies without following a strict recipe.`, minutesAgo: 700, reactions: [{ emoji: '🌿', count: 13 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'food markets & bakery walks');
  }

  // =========================================================================
  // 16. BIOTECH & HEALTH SCIENCE
  // =========================================================================
  if (domain === 'biotech') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! A friendly place to chat about health breakthroughs, everyday wellness science, and exciting life-science stories.`, minutesAgo: 1440, reactions: [{ emoji: '🧬', count: 16 }, { emoji: '🌿', count: 11 }] },
        { senderIdx: 1, text: `Just read an encouraging update about faster, gentler blood tests that can spot issues years earlier using just a tiny drop!`, minutesAgo: 1350, reactions: [{ emoji: '✨', count: 17 }] },
        { senderIdx: 2, text: `Seeing health research turn into practical tools that help everyday families is why I love this field @${m1}.`, minutesAgo: 1270, reactions: [{ emoji: '❤️', count: 13 }] },
        { senderIdx: 3, text: `Our team finished a clean visual guide explaining how sleep quality shapes memory and focus — super fun to put together!`, minutesAgo: 1120, reactions: [{ emoji: '😴', count: 15 }] },
        { senderIdx: 4, text: `Would love to read that @${m3}! Clear, trustworthy health explainers are so refreshing compared to noisy social media tips.`, minutesAgo: 1000, reactions: [{ emoji: '🙌', count: 12 }] },
        { senderIdx: 5, text: `Anyone else love seeing how nature inspires new medicine and biodegradable materials?`, minutesAgo: 860, reactions: [{ emoji: '🌱', count: 14 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Share plain-English study summaries, wellness projects, and cool biology visuals.`, minutesAgo: 1200, reactions: [{ emoji: '🔬', count: 13 }] },
        { senderIdx: 1, text: `Posted a colorful 3-slide breakdown of how our immune cells remember past colds — made it easy enough for high schoolers to enjoy!`, minutesAgo: 1000, reactions: [{ emoji: '✨', count: 17 }] },
        { senderIdx: 3, text: `@${m1} just sent that to my younger cousin and she loved it! Science feels so approachable when it is told like a story.`, minutesAgo: 820, reactions: [{ emoji: '👏', count: 12 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag}! Trusted health reads, visual biology guides, and beginner-friendly podcasts.`, minutesAgo: 1100, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 2, text: `Pinned a short guide on how to read health headlines calmly and tell real studies apart from clickbait.`, minutesAgo: 900, reactions: [{ emoji: '💡', count: 16 }] },
        { senderIdx: 4, text: `Added our favorite science podcasts for morning walks — friendly hosts and fascinating topics every week.`, minutesAgo: 700, reactions: [{ emoji: '🎧', count: 11 }] },
      ];
    }
    return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, 'science coffee chats & museum visits');
  }

  // =========================================================================
  // 17. DYNAMIC / GENERAL COMMUNITIES
  // =========================================================================
  if (section === 'general') {
    return [
      { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! So glad you are here — say hello and tell us what drew you to ${primaryTopic}.`, minutesAgo: 1440, reactions: [{ emoji: '👋', count: 16 }, { emoji: '✨', count: 11 }] },
      { senderIdx: 1, text: `Hey everyone! Just spent a really relaxing afternoon exploring ${primaryTopic} and already picked up a few fun new ideas.`, minutesAgo: 1350, reactions: [{ emoji: '🔥', count: 12 }] },
      { senderIdx: 2, text: `Awesome @${m1}! What was the most fun part of what you tried today?`, minutesAgo: 1270, reactions: [{ emoji: '😊', count: 7 }] },
      { senderIdx: 1, text: `Keeping it simple instead of overplanning! Starting small made it way easier to enjoy ${secondaryTopic}.`, minutesAgo: 1190, reactions: [{ emoji: '💡', count: 11 }] },
      { senderIdx: 3, text: `So true — this group has been the nicest boost of motivation all week.`, minutesAgo: 1060, reactions: [{ emoji: '❤️', count: 13 }] },
      { senderIdx: 4, text: `Anyone working on a fun ${tertiaryTopic} this weekend? Would love to cheer you on or swap quick tips!`, minutesAgo: 920, reactions: [{ emoji: '🤝', count: 10 }] },
      { senderIdx: 5, text: `Count me in @${m4}! Planning to share a little update here on Sunday evening.`, minutesAgo: 800, reactions: [{ emoji: '🙌', count: 9 }] },
    ];
  }
  if (section === 'showcase') {
    return [
      { senderIdx: 0, text: `Welcome to ${chTag}! Share whatever ${primaryTopic} project, snapshot, or small win you are proud of lately.`, minutesAgo: 1200, reactions: [{ emoji: '✨', count: 13 }] },
      { senderIdx: 1, text: `Sharing a quick update on my ${primaryTopic} project — still a work in progress, but finally starting to come together!`, minutesAgo: 1000, reactions: [{ emoji: '🔥', count: 15 }] },
      { senderIdx: 3, text: `@${m1} love seeing the progress! Keep going — it already looks super thoughtful.`, minutesAgo: 840, reactions: [{ emoji: '👏', count: 11 }] },
    ];
  }
  if (section === 'resources') {
    return [
      { senderIdx: 0, text: `Welcome to ${chTag}! Helpful starter notes, favorite links, and community recommendations for ${commName}.`, minutesAgo: 1100, reactions: [{ emoji: '📚', count: 12 }] },
      { senderIdx: 2, text: `Pinned a short beginner-friendly overview of ${primaryTopic} so anyone new can feel comfortable jumping right in!`, minutesAgo: 900, reactions: [{ emoji: '💡', count: 14 }] },
      { senderIdx: 4, text: `Added a few of my favorite guides for ${secondaryTopic} — super easy reads for a coffee break.`, minutesAgo: 700, reactions: [{ emoji: '☕', count: 10 }] },
    ];
  }
  return buildLocalDialogue(commName, chTag, c1, c2, c3, c4, m1, m2, m3, `${primaryTopic} & coffee`);
}

function buildLocalDialogue(
  commName: string,
  chTag: string,
  c1: { city: string; spot: string; flag: string },
  c2: { city: string; spot: string; flag: string },
  c3: { city: string; spot: string; flag: string },
  c4: { city: string; spot: string; flag: string },
  m1: string,
  m2: string,
  m3: string,
  themePhrase: string
): RawDialogueEntry[] {
  return [
    { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Find nearby members for casual coffee chats, local walks, and friendly city hangouts.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 15 }, { emoji: '☕', count: 12 }] },
    { senderIdx: 1, text: `${c1.flag} Anyone around ${c1.city} want to grab coffee near ${c1.spot} this Saturday morning to chat about ${themePhrase}?`, minutesAgo: 1320, reactions: [{ emoji: '🙌', count: 13 }] },
    { senderIdx: 2, text: `I am in @${m1}! That sunny cafe on the corner has plenty of big tables for a group.`, minutesAgo: 1240, reactions: [{ emoji: '☀️', count: 9 }] },
    { senderIdx: 3, text: `${c2.flag} Checking in from ${c2.city}! We had six people show up around ${c2.spot} last week — such a warm, friendly crowd.`, minutesAgo: 1100, reactions: [{ emoji: '❤️', count: 14 }] },
    { senderIdx: 4, text: `Loved meeting everyone in ${c2.city} @${m3}! Already looking forward to our next casual hangout.`, minutesAgo: 980, reactions: [{ emoji: '✨', count: 10 }] },
    { senderIdx: 5, text: `${c3.flag} Visiting ${c3.city} next week for a few days — anyone near ${c3.spot} free for a quick coffee or lunch?`, minutesAgo: 840, reactions: [{ emoji: '👋', count: 11 }] },
    { senderIdx: 2, text: `Welcome to town @${m2}! I know a great bakery near ${c3.spot} — let's definitely meet up!`, minutesAgo: 720, reactions: [{ emoji: '🥐', count: 12 }] },
    { senderIdx: 0, text: `${c4.flag} Also planning a relaxed evening meetup in ${c4.city} near ${c4.spot} next Thursday — newcomers totally welcome!`, minutesAgo: 580, reactions: [{ emoji: '🎉', count: 13 }] },
  ];
}

function ensureTargetDialogue(
  baseEntries: RawDialogueEntry[],
  targetCount: number,
  section: SectionKey,
  commName: string,
  channelName: string,
  primaryTopic: string,
  secondaryTopic: string,
  tertiaryTopic: string,
  domain: DomainKey | 'dynamic',
  memberCount: number,
  seed: number
): RawDialogueEntry[] {
  const result = [...baseEntries];
  const needed = targetCount - result.length;
  if (needed <= 0) return result;

  const vocab = DOMAIN_VOCAB[domain];
  const chTag = `#${channelName}`;

  const domainAugmentations: Record<SectionKey, string[]> = {
    general: [
      `Quick question for ${commName} folks into ${primaryTopic}: how do you handle ${vocab.challenge} when you are just getting started?`,
      `Tried pairing ${vocab.toolA} with ${vocab.toolB} for my ${secondaryTopic} routine this week — surprised how easy and fun it felt!`,
      `Little win from today: spending 20 quiet minutes on my ${vocab.artifact} gave me ${vocab.metric}.`,
      `Anyone in ${chTag} up for swapping friendly 10-minute feedback on a ${tertiaryTopic} idea this week? Always happy to chat!`,
      `Love how down-to-earth the ${commName} threads are — real stories from real people beat long textbooks every time.`,
      `Saving that helpful tip on ${secondaryTopic} from earlier — immediately cleared up something I was stuck on since Tuesday!`,
      `Fun question for ${commName}: what is one small trick with ${vocab.toolB} you wish someone had told you on day one?`,
      `Wrapping up for tonight — drop any questions about ${primaryTopic} below and we can jump right in tomorrow!`,
      `For anyone new to ${commName} in ${chTag}: take a quick peek at the welcome guide and say hi whenever you are ready!`,
      `Trying a simpler ${tertiaryTopic} approach this weekend — I will share an honest update back here once I test it out.`,
      `What first got everyone here excited about ${primaryTopic}? Always love hearing people's stories!`,
      `Such good energy in ${commName} today — I always walk away from ${chTag} feeling inspired to try something new.`,
      `Reminder that no question is too small in ${chTag} — we are all learning ${vocab.focusNoun} together!`,
      `Just grabbed a cup of tea and catching up on today's ${primaryTopic} chat — so many thoughtful ideas here.`,
      `Anyone else find that sharing tiny weekly goals in ${commName} makes it way easier to stick with ${secondaryTopic}?`,
      `Happy midweek everyone! What is one small thing you are looking forward to trying around ${primaryTopic} this weekend?`,
      `Huge thank you to everyone who welcomed me into ${chTag} — nicest corner of the internet right here!`,
      `Just spotted a super neat real-life example of ${vocab.focusNoun} on my morning walk and immediately thought of this group.`,
    ],
    showcase: [
      `Just shared a simple interactive preview of my ${primaryTopic} project in ${commName} — would love your friendly thoughts!`,
      `Tested my ${vocab.artifact} all weekend and it held up smoothly with ${vocab.metric} from start to finish!`,
      `Big thank you to everyone in ${commName} who cheered me on last week — your ${secondaryTopic} ideas made this version way better.`,
      `Comparing my first rough draft to today's update using ${vocab.toolA}: so much cleaner and easier to enjoy!`,
      `Shared all the simple steps for my ${primaryTopic} project so anyone in ${chTag} can try it at home too.`,
      `Posted a quick before-and-after snapshot showing how ${vocab.toolB} brightened up the whole ${vocab.focusNoun} result.`,
      `Next little goal for this ${commName} project: making it even simpler so a first-timer can enjoy it in seconds.`,
      `So inspired by all the ${primaryTopic} and ${secondaryTopic} creations popping up in ${chTag} this week!`,
      `Just wrapped up version ${2 + (seed % 4)} of my ${tertiaryTopic} with cleaner details and a friendlier look.`,
      `Drop a quick photo or note of whatever ${primaryTopic} project is on your table — messy drafts are always welcome here!`,
      `Finished my weekend ${vocab.artifact} right before dinner — not perfect, but super proud of getting it done!`,
      `Seeing everyone share honest progress instead of only polished finals makes ${chTag} feel so encouraging.`,
      `Little sneak peek of what I have been tinkering with for ${commName} — excited to share the full thing soon!`,
      `Tried a bold new twist on ${secondaryTopic} today and honestly surprised myself with how well it turned out.`,
      `Shoutout to everyone leaving such warm, thoughtful comments on people's builds in ${chTag} this week!`,
      `Just added a cozy finishing touch to my ${tertiaryTopic} — feels great checking this off my creative list.`,
    ],
    resources: [
      `Added a simple side-by-side overview to our ${commName} pins comparing ${vocab.toolA} and ${vocab.toolB} in plain English.`,
      `Pinned a quick 5-minute starter guide in ${chTag} so beginners can set up their first ${vocab.artifact} stress-free.`,
      `Uploaded a handy one-page cheat sheet covering ${secondaryTopic} basics and easy fixes for ${vocab.challenge}.`,
      `Put together a friendly shortlist of free tools and inspiring reads picked by ${commName} regulars.`,
      `Organized last month's ${primaryTopic} Q&A highlights into neat, easy-to-skim notes in the channel pins.`,
      `Have a favorite ${tertiaryTopic} video, book, or guide that made ${vocab.focusNoun} click for you? Drop it in ${chTag}!`,
      `Updated our ${commName} FAQ with clear, jargon-free answers to the most common starter questions.`,
      `Shared a ready-to-use starter template for ${secondaryTopic} so newcomers can jump straight into the fun part.`,
      `Added timestamped highlights from our latest ${primaryTopic} community chat so you can skip straight to the best tips.`,
      `Huge thank you to everyone keeping this ${commName} resource shelf so welcoming, fresh, and easy to browse!`,
      `Just bookmarked three gems from ${chTag} for my Sunday morning reading list — appreciate you all!`,
      `If any link in our pins ever stops working, give a shout and we will refresh it right away.`,
      `Added a "Start Here" mini-guide for folks brand new to ${primaryTopic} — takes less than three minutes to read.`,
      `Love how every guide shared in ${chTag} explains the "why" in plain everyday language.`,
      `Curated a quick weekend playlist of short talks and stories around ${vocab.focusNoun} — great for a walk or commute!`,
      `Feel free to ask if you are looking for a specific ${secondaryTopic} tip — someone here almost always has a great bookmark.`,
    ],
    local: [
      `Quick reminder for upcoming ${commName} city meetups: no need to bring anything fancy, just drop by and say hi!`,
      `Photos and favorite moments from last week's ${REGIONAL_CITIES[(seed + 2) % REGIONAL_CITIES.length].city} ${vocab.meetupSpot} are up in the pins!`,
      `Planning next month's ${REGIONAL_CITIES[(seed + 4) % REGIONAL_CITIES.length].city} coffee & ${secondaryTopic} hangout — drop neighborhood votes below.`,
      `Feel free to message any ${commName} member in your area to grab coffee and chat about ${primaryTopic} in person.`,
      `So heartwarming seeing real friendships and fun ${tertiaryTopic} projects grow out of our local ${commName} hangouts!`,
      `New in ${REGIONAL_CITIES[(seed + 6) % REGIONAL_CITIES.length].city} or just passing through? Say hello in ${chTag} — our locals love playing host.`,
      `We still have space for a couple of casual 5-minute stories at next month's ${vocab.meetupSpot} — let us know if you want to share!`,
      `${REGIONAL_CITIES[(seed + 8) % REGIONAL_CITIES.length].flag} ${REGIONAL_CITIES[(seed + 8) % REGIONAL_CITIES.length].city} crew: grabbing morning coffee near ${REGIONAL_CITIES[(seed + 8) % REGIONAL_CITIES.length].spot} this Sunday to talk ${primaryTopic}!`,
      `${REGIONAL_CITIES[(seed + 11) % REGIONAL_CITIES.length].flag} ${REGIONAL_CITIES[(seed + 11) % REGIONAL_CITIES.length].city} folks in ${commName}: hosting a cozy ${vocab.toolA} table next Wednesday evening.`,
      `Looking forward to meeting even more ${commName} friends face-to-face this month — safe travels everyone!`,
      `First-timer tip for local meetups: everyone is super welcoming and lots of people come solo, so do not be shy!`,
      `Just spotted a sunny park patio near ${REGIONAL_CITIES[(seed + 5) % REGIONAL_CITIES.length].spot} that would be perfect for our next afternoon hangout.`,
      `Drop your city or region below if you want to help spark a small coffee meetup near you!`,
      `Thank you to everyone who brought pastries to Saturday's ${vocab.meetupSpot} — best way to start the weekend!`,
      `Weather looks gorgeous for this weekend's ${commName} walk-and-talk — bring sunglasses and comfy shoes!`,
      `Always amazes me how quickly online ${primaryTopic} chats turn into effortless real-life conversations.`,
    ],
  };

  const pool = domainAugmentations[section];
  const safeMod = Math.max(6, memberCount);
  for (let i = 0; i < needed; i++) {
    const textItem = pool[(seed + i) % pool.length];
    const minsAgo = Math.max(8, 520 - i * 24);
    result.push({
      senderIdx: (6 + result.length + i) % safeMod,
      text: textItem,
      minutesAgo: minsAgo,
      reactions: [{ emoji: vocab.emojis[(seed + i) % vocab.emojis.length], count: 3 + ((seed + i) % 7) }],
    });
  }

  return result.sort((a, b) => b.minutesAgo - a.minutesAgo);
}

function formatEntriesToMessages(
  entries: RawDialogueEntry[],
  communityId: string,
  channel: CommunityChannel,
  getMember: (idx: number) => ServerMember,
  memberCount: number,
  now: number
): Message[] {
  const slotTimes = getDeterministicChatTimestamps(
    `${communityId}::${channel.id}`,
    entries.length,
    now
  );

  // Smoothly introduce fresh unique members from slots 6..(memberCount-1) so 12-16 unique
  // server members participate in every channel conversation.
  const slotAppearances = new Map<number, number>();
  let nextFreshSlot = 6;
  const safeCount = Math.max(1, memberCount);

  return entries.map((entry, i) => {
    let resolvedSlot = entry.senderIdx;
    const prevEntry = i > 0 ? entries[i - 1] : null;
    const isDirectFollowup =
      entry.text.includes('@') ||
      (prevEntry !== null && entry.senderIdx === prevEntry.senderIdx) ||
      /^(yes|agreed|exactly|likewise|i'll be there|count me in|you're on|haha|surprisingly|works right|mostly removing|only saw|my cat|soft cream|100%)/i.test(
        entry.text.trim()
      );

    const seenTimes = slotAppearances.get(entry.senderIdx) || 0;
    slotAppearances.set(entry.senderIdx, seenTimes + 1);

    if (entry.senderIdx < 6 && seenTimes >= 1 && !isDirectFollowup && nextFreshSlot < safeCount) {
      resolvedSlot = nextFreshSlot++;
    } else if (entry.senderIdx < 6 && seenTimes >= 2 && !isDirectFollowup && safeCount > 6) {
      resolvedSlot = 6 + ((i * 5 + seenTimes) % (safeCount - 6));
    }

    const member = getMember(resolvedSlot);
    const slot = slotTimes[i];
    return {
      id: `msg_${channel.id}_var_${i + 1}`,
      chatId: channel.id,
      senderId: member.id,
      senderName: member.name,
      senderAvatar: member.avatar,
      text: entry.text,
      timestamp: slot.timestamp,
      createdAt: slot.createdAt,
      status: 'read',
      reactions: entry.reactions
        ? entry.reactions.map((r, rIdx) => ({
            emoji: r.emoji,
            count: r.count,
            users: [getMember((resolvedSlot + rIdx + 1) % safeCount).id],
          }))
        : [],
    };
  });
}

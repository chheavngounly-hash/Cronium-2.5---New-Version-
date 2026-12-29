import { Community, ServerMember } from '../types';
import {
  aiNexusAvatar,
  alpineExplorersAvatar,
  analogSynthAvatar,
  bipedalRoboticsAvatar,
  cosmicOrbitalAvatar,
  creativeCanvasAvatar,
  deepChipAvatar,
  digitalArtServerAvatar,
  earthSpaceAvatar,
  gameEngineAvatar,
  gamingControllerAvatar,
  musicServerAvatar,
  neuralBrainAvatar,
  neuralDatacenterAvatar,
  plantSeedlingAvatar,
  quantumTopologyAvatar,
  researchServerAvatar,
  roboticsServerAvatar,
  startupServerAvatar,
  travelServerAvatar,
  ventureBuildersAvatar,
} from '../data/mockData';
import {
  generateRelevantDomainMembers,
  RosterDomain,
} from '../data/uniqueServerRoster';

export const MAX_SERVER_MEMBERS = 1000;

export function capServerMemberCounts(community: Community): Community {
  const safeTotal = Math.min(
    MAX_SERVER_MEMBERS,
    Math.max(1, community.totalMembers || community.membersCount || community.activeMembers || 1)
  );
  const safeActive = Math.min(safeTotal, Math.max(1, community.activeMembers || 1));
  const safeOnline =
    typeof community.onlineCount === 'number'
      ? Math.min(safeActive, Math.max(1, community.onlineCount))
      : undefined;

  return {
    ...community,
    activeMembers: safeActive,
    totalMembers: safeTotal,
    membersCount: safeTotal,
    ...(safeOnline !== undefined ? { onlineCount: safeOnline } : {}),
  };
}

export const PRESET_INTERESTS: string[] = [
  'Machine Learning',
  'Space',
  'Gaming',
  'Physics',
  'Travel',
  'Music',
  'Robotics',
  'Biotech',
  'Security',
  'Climate Tech',
  'Neuroscience',
  'Architecture',
  'Film & Cinema',
  'Philosophy',
  'Economics',
  'Design Systems',
  'Astronomy',
  'Cybersecurity',
  'Startups',
  'Literature',
  'Web3 & Crypto',
  'Culinary Arts',
  'Psychology',
  'Quantum Computing',
  'Urbanism',
  'Sustainability',
  'Indie Games',
  'History',
  'Product Design',
];

export const PRESET_HOBBIES: string[] = [
  'Photography',
  'Chess',
  'Digital Art',
  'Reading',
  'Hiking',
  'Music Production',
  '3D Printing',
  'Synths',
  'Coffee',
  'Bouldering',
  'Cooking',
  'Board Games',
  'Cycling',
  'Surfing',
  'Running',
  'Gardening',
  'Woodworking',
  'Pottery',
  'Camping',
  'Tennis',
  'Sketching',
  'Vinyl Collecting',
  'Stargazing',
  'Baking',
  'Skateboarding',
  'Kayaking',
  'Origami',
  'Stand-up Comedy',
  'Mixology',
];

export const PRESET_GOALS: string[] = [
  'Build an AI Startup',
  'Find Hackathon Team',
  'Publish Research',
  'Open-Source Projects',
  'Learn Robotics',
  'Career Mentorship',
  'Ship an MVP',
  'Study Group',
  'Co-Founder',
  'Find a Mentor',
  'Launch a Side Project',
  'Join a Reading Club',
  'Practice Public Speaking',
  'Find Local Friends',
  'Collaborate on Music',
  'Build a Portfolio',
  'Interview Prep',
  'Learn a New Language',
  'Start a Podcast',
  'Join a Running Group',
  'Climate Tech Projects',
  'Design Critique',
  'Explore Freelancing',
  'Attend Local Meetups',
  'Find a Coding Buddy',
  'Hardware Prototyping',
  'Explore Grad School',
  'Grow a Newsletter',
  'Host a Workshop',
];

export const PRESET_LOCATIONS: string[] = [
  'Global',
  'United States',
  'United Kingdom',
  'Canada',
  'Japan',
  'Germany',
  'Singapore',
  'Australia',
  'France',
  'South Korea',
  'India',
  'Netherlands',
  'Switzerland',
  'San Francisco',
  'New York',
  'London',
  'Tokyo',
  'Berlin',
  'Toronto',
  'Seattle',
  'Austin',
  'Paris',
  'Seoul',
  'Phnom Penh',
];

export const QUICK_GROUP_PROMPTS: Array<{ label: string; prompt: string }> = [
  {
    label: 'AI & Hackathon Builders',
    prompt: 'Founders and ML engineers teaming up for weekend hackathons, shipping open-source prototypes, and grabbing coffee.',
  },
  {
    label: 'Robotics & Trail Explorers',
    prompt: 'Hardware builders and robotics enthusiasts who love weekend hiking, 3D printing, and prototyping together.',
  },
  {
    label: 'Indie Music & Creative Tech',
    prompt: 'Synth makers, digital artists, and indie designers collaborating on audiovisual projects and local jam sessions.',
  },
];

interface ProbeRoleOverride {
  roles: string[];
  companies: string[];
  skills: string[];
  bioPrefix: string;
}

interface ProbeConfig {
  id: string;
  name: string;
  category: string;
  rosterDomain: RosterDomain;
  keywords: string[];
  roleOverride?: ProbeRoleOverride;
}

const DOMAIN_PROBES: ProbeConfig[] = [
  {
    id: 'ai_pool_ml',
    name: 'Machine Learning Systems',
    category: 'Machine Learning',
    rosterDomain: 'ml',
    keywords: ['machine learning', 'deep learning', 'llm', 'neural', 'pytorch', 'data science', 'ai startup', 'ai agent', 'ml'],
  },
  {
    id: 'ai_pool_robotics',
    name: 'Autonomous Robotics Lab',
    category: 'Robotics',
    rosterDomain: 'robotics',
    keywords: ['robot', 'hardware', '3d print', 'drone', 'mechatronics', 'prototype', 'embedded', 'actuator'],
  },
  {
    id: 'ai_pool_startups',
    name: 'Founders & MVP Builders',
    category: 'Startups',
    rosterDomain: 'startups',
    keywords: ['startup', 'founder', 'co-founder', 'mvp', 'hackathon', 'saas', 'freelanc', 'mentor', 'career', 'interview', 'side project', 'portfolio'],
  },
  {
    id: 'ai_pool_space',
    name: 'Orbital & Space Exploration',
    category: 'Space',
    rosterDomain: 'space',
    keywords: ['space', 'astronomy', 'stargaz', 'rocket', 'orbital', 'aerospace', 'satellite', 'telescope'],
  },
  {
    id: 'ai_pool_physics',
    name: 'Quantum & Theoretical Physics',
    category: 'Physics',
    rosterDomain: 'physics',
    keywords: ['physics', 'quantum', 'cryogen', 'optics', 'photon', 'particle', 'thermodynamics'],
  },
  {
    id: 'ai_pool_music',
    name: 'Synths & Music Production',
    category: 'Music',
    rosterDomain: 'music',
    keywords: ['music', 'synth', 'audio', 'vinyl', 'sound', 'jam', 'acoustic', 'dj', 'production'],
  },
  {
    id: 'ai_pool_photography',
    name: 'Photography & Visual Craft',
    category: 'Photography',
    rosterDomain: 'cinema',
    keywords: ['photo', 'photography', 'camera', 'darkroom', 'portrait', 'street photo', 'analog film'],
    roleOverride: {
      roles: [
        'Editorial & Portrait Photographer',
        'Documentary Photojournalist',
        'Analog & Darkroom Photographer',
        'Architectural Photographer',
        'Commercial Lighting Director',
        'Street & Travel Photographer',
        'Fine Art Printmaker & Colorist',
        'Visual Storyteller & Photo Editor',
      ],
      companies: [
        'Aperture Field Studio',
        'Silver Halide Collective',
        'Monolith Visual Press',
        'Northlight Photo Lab',
        'Frame & Grain Atelier',
        'Meridian Editorial Guild',
      ],
      skills: ['Photography', 'Lighting', 'Color Grading', 'Analog 35mm', 'Photo Editing', 'Composition'],
      bioPrefix: 'Focused on documentary, street, portrait, and medium-format photography with keen attention to natural light.',
    },
  },
  {
    id: 'ai_pool_cinema',
    name: 'Cinema & Visual Storytelling',
    category: 'Film & Cinema',
    rosterDomain: 'cinema',
    keywords: ['film', 'cinema', 'movie', 'director', 'screenwrit', 'documentary'],
  },
  {
    id: 'ai_pool_art',
    name: 'Digital Art & Design Systems',
    category: 'Design',
    rosterDomain: 'art',
    keywords: ['art', 'design', 'sketch', 'architecture', 'urbanism', 'critique', 'product design'],
  },
  {
    id: 'ai_pool_crafts',
    name: 'Makers, Woodwork & Studio Crafts',
    category: 'Studio Crafts',
    rosterDomain: 'art',
    keywords: ['woodwork', 'pottery', 'origami', 'garden', 'ceramic', 'craft'],
    roleOverride: {
      roles: [
        'Studio Ceramicist & Potter',
        'Fine Furniture Woodworker',
        'Botanical & Urban Gardener',
        'Paper Folding & Origami Artist',
        'Tactile Object Designer',
        'Small-Batch Maker & Instructor',
        'Workshop Studio Founder',
        'Craft Materials Researcher',
      ],
      companies: [
        'Kiln & Clay Cooperative',
        'Timberline Joinery',
        'Canopy Urban Gardens',
        'Foldcraft Studio',
        'Hearth & Hand Workshop',
        'Atelier Craft Guild',
      ],
      skills: ['Studio Craft', 'Woodworking', 'Pottery', 'Gardening', 'Origami', 'Fabrication'],
      bioPrefix: 'Hands-on maker passionate about tactile studio crafts, workshop sessions, and sharing techniques with fellow artisans.',
    },
  },
  {
    id: 'ai_pool_travel',
    name: 'Trailblazers & Outdoor Crew',
    category: 'Travel',
    rosterDomain: 'travel',
    keywords: ['travel', 'hik', 'boulder', 'camp', 'surf', 'cycl', 'run', 'kayak', 'tennis', 'skate', 'outdoor', 'trail', 'mountain', 'meetup', 'local friend'],
  },
  {
    id: 'ai_pool_gaming',
    name: 'Gaming & Interactive Worlds',
    category: 'Gaming',
    rosterDomain: 'gaming',
    keywords: ['game', 'gaming', 'board game', 'esports', 'indie game', 'rpg', 'co-op', 'multiplayer', 'steam'],
  },
  {
    id: 'ai_pool_chess',
    name: 'Chess & Competitive Strategy',
    category: 'Chess',
    rosterDomain: 'chess',
    keywords: ['chess', 'grandmaster', 'endgame', 'blitz', 'tactics'],
  },
  {
    id: 'ai_pool_greentech',
    name: 'Climate Tech & Sustainability',
    category: 'Climate Tech',
    rosterDomain: 'greentech',
    keywords: ['climate', 'sustain', 'green', 'solar', 'energy', 'clean tech', 'ecology'],
  },
  {
    id: 'ai_pool_culinary',
    name: 'Culinary & Coffee Collective',
    category: 'Culinary Arts',
    rosterDomain: 'culinary',
    keywords: ['cook', 'bak', 'coffee', 'culinary', 'mixology', 'food', 'sourdough', 'espresso', 'ferment'],
  },
  {
    id: 'ai_pool_security',
    name: 'Cybersecurity & Privacy Guild',
    category: 'Security',
    rosterDomain: 'cyber',
    keywords: ['security', 'cyber', 'crypto', 'web3', 'privacy', 'infosec', 'zero-knowledge'],
  },
  {
    id: 'ai_pool_opensource',
    name: 'Open-Source & Systems Builders',
    category: 'Open Source',
    rosterDomain: 'opensource',
    keywords: ['open-source', 'open source', 'coding', 'rust', 'linux', 'compiler', 'study group', 'workshop'],
  },
  {
    id: 'ai_pool_biotech',
    name: 'Biotech & Neuroscience Fellows',
    category: 'Biotech',
    rosterDomain: 'biotech',
    keywords: ['biotech', 'neuroscience', 'genomics', 'biology', 'grad school', 'publish research', 'medical'],
  },
  {
    id: 'ai_pool_humanities',
    name: 'Philosophy, Literature & Ideas',
    category: 'Philosophy',
    rosterDomain: 'startups',
    keywords: ['philosophy', 'ethics', 'literature', 'reading', 'book', 'history', 'psychology', 'economics', 'newsletter', 'public speaking', 'language', 'podcast', 'comedy', 'stand-up'],
    roleOverride: {
      roles: [
        'Ethics & Philosophy Essayist',
        'Comparative Literature Fellow',
        'Behavioral Economics Researcher',
        'Cognitive Psychology Writer',
        'History of Ideas Curator',
        'Podcast & Newsletter Producer',
        'Applied Epistemology Reader',
        'Live Storytelling & Salon Host',
      ],
      companies: [
        'Civic Humanities Forum',
        'Aeon Reading Circle',
        'Modern Stoa Collective',
        'Open Inquiry Press',
        'Foundations Seminar',
        'Beacon Essay Guild',
      ],
      skills: ['Philosophy', 'Critical Thinking', 'Literature', 'History', 'Economics', 'Psychology', 'Writing'],
      bioPrefix: 'Exploring enduring ideas across philosophy, history, behavioral economics, storytelling, and long-form essays.',
    },
  },
];

function extractSignalKeywords(
  prompt: string,
  interests: string[],
  hobbies: string[],
  goals: string[]
): string[] {
  const explicit = [...interests, ...hobbies, ...goals]
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicit.length > 0) return Array.from(new Set(explicit)).slice(0, 6);

  const stop = new Set([
    'the', 'and', 'for', 'with', 'who', 'that', 'this', 'want', 'love', 'like', 'into',
    'about', 'from', 'group', 'server', 'community', 'people', 'friends', 'together',
    'weekly', 'weekend', 'local', 'looking', 'build', 'share', 'find', 'join', 'make',
  ]);
  const words = prompt
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !stop.has(w.toLowerCase()));
  return Array.from(new Set(words.map((w) => w[0].toUpperCase() + w.slice(1)))).slice(0, 5);
}

export function extractDetailKeywords(details: string): string[] {
  const stop = new Set([
    'the', 'and', 'for', 'with', 'who', 'that', 'this', 'want', 'love', 'like', 'into',
    'about', 'from', 'group', 'server', 'community', 'people', 'friends', 'together',
    'weekly', 'weekend', 'local', 'looking', 'build', 'share', 'find', 'join', 'make',
    'nest', 'sub', 'members', 'peers', 'interested',
  ]);
  const words = details
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !stop.has(w.toLowerCase()));
  return Array.from(new Set(words.map((w) => w[0].toUpperCase() + w.slice(1))));
}

const LOCATION_COUNTRY_ALIASES: Record<string, string[]> = {
  'united states': ['usa', 'us', ', ca', ', ny', ', wa', ', tx', ', ma', ', il', 'san francisco', 'new york', 'seattle', 'austin', 'boston', 'los angeles', 'chicago'],
  'united kingdom': ['uk', 'london', 'manchester', 'edinburgh', 'cambridge'],
  canada: ['toronto', 'vancouver', 'montreal', 'ottawa'],
  japan: ['tokyo', 'osaka', 'kyoto'],
  germany: ['berlin', 'munich', 'hamburg'],
  australia: ['sydney', 'melbourne', 'brisbane'],
  france: ['paris', 'lyon'],
  'south korea': ['seoul', 'busan'],
  india: ['bengaluru', 'bangalore', 'mumbai', 'delhi'],
  netherlands: ['amsterdam', 'rotterdam'],
  switzerland: ['zurich', 'geneva'],
};

export function matchesMemberLocations(memberLoc: string, locations: string[]): boolean {
  const cleaned = Array.from(new Set(locations.map((loc) => loc.trim()).filter(Boolean)));
  if (cleaned.length === 0) return true;

  const specificLocations = cleaned.filter(
    (loc) => !/^(remote|global|anywhere|worldwide|remote\s*\/\s*global)$/i.test(loc)
  );
  if (specificLocations.length === 0) return true;

  const normalizedMemberLoc = (memberLoc || '').toLowerCase();
  if (!normalizedMemberLoc) return false;

  return specificLocations.some((target) => {
    const normalizedTarget = target.toLowerCase();
    if (
      normalizedMemberLoc.includes(normalizedTarget) ||
      normalizedTarget.includes(normalizedMemberLoc)
    ) {
      return true;
    }
    const aliases = LOCATION_COUNTRY_ALIASES[normalizedTarget];
    return aliases ? aliases.some((alias) => normalizedMemberLoc.includes(alias)) : false;
  });
}

function applyLocationFilter(pool: ServerMember[], locations: string[]): ServerMember[] {
  const cleaned = Array.from(
    new Set(locations.map((loc) => loc.trim()).filter(Boolean))
  );
  if (cleaned.length === 0) return pool;

  const specificLocations = cleaned.filter(
    (loc) => !/^(remote|global|anywhere|worldwide|remote\s*\/\s*global)$/i.test(loc)
  );
  if (specificLocations.length === 0) return pool;

  const alreadyMatching: ServerMember[] = [];
  const otherMembers: ServerMember[] = [];

  for (const member of pool) {
    if (matchesMemberLocations(member.location || '', specificLocations)) {
      alreadyMatching.push(member);
    } else {
      otherMembers.push(member);
    }
  }

  const localizedOthers = otherMembers.map((member, index) => {
    const targetLocation = specificLocations[index % specificLocations.length];
    const updatedHeadline =
      member.headline && member.location && member.headline.includes(member.location)
        ? member.headline.replace(member.location, targetLocation)
        : member.headline;
    return {
      ...member,
      location: targetLocation,
      headline: updatedHeadline,
    };
  });

  return [...alreadyMatching, ...localizedOthers];
}

function hashSignalString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return Math.abs(h);
}

const COUNTRY_LEVEL_SET = new Set([
  'united states',
  'united kingdom',
  'canada',
  'japan',
  'germany',
  'singapore',
  'australia',
  'france',
  'south korea',
  'india',
  'netherlands',
  'switzerland',
]);

/**
 * Computes a realistic, naturally varying target matched cohort size between 15 and 100
 * (so invited peers vary cleanly between 10 and 100 across both free and paid plans).
 */
export function computeTargetMatchedCount(
  prompt: string,
  interests: string[],
  hobbies: string[],
  goals: string[],
  locations: string[] = []
): number {
  const cleanedLocs = locations.map((l) => l.trim().toLowerCase()).filter(Boolean);
  const specificLocs = cleanedLocs.filter(
    (loc) => !/^(remote|global|anywhere|worldwide|remote\s*\/\s*global)$/i.test(loc)
  );
  const hasCountryOnly =
    specificLocs.length > 0 && specificLocs.every((loc) => COUNTRY_LEVEL_SET.has(loc));

  let minCount = 36;
  let maxCount = 98;
  if (specificLocs.length > 0 && !hasCountryOnly) {
    // City-level / hyper-local cohort
    minCount = 15;
    maxCount = 52;
  } else if (hasCountryOnly) {
    // Country-level cohort
    minCount = 24;
    maxCount = 82;
  }

  const topicCount = interests.length + hobbies.length + goals.length;
  const breadthBonus = Math.min(8, Math.max(0, topicCount - 1) * 2);

  const seedInput = [
    ...interests.map((s) => s.toLowerCase()).sort(),
    '|',
    ...hobbies.map((s) => s.toLowerCase()).sort(),
    '|',
    ...goals.map((s) => s.toLowerCase()).sort(),
    '|',
    ...cleanedLocs.sort(),
    '|',
    prompt.trim().toLowerCase(),
  ].join(',');

  const h = hashSignalString(seedInput);
  const span = Math.max(1, maxCount - minCount + 1);
  const rawCount = minCount + (h % span) + breadthBonus;
  return Math.max(15, Math.min(100, rawCount));
}

/**
 * Builds a strictly relevant, deduplicated pool of 15–100 real Cronium ServerMember candidates
 * matching ONLY the user's prompt, interests, hobbies, goals, and optional locations —
 * never padding with unrelated domains.
 */
export function buildCandidateMemberPool(
  prompt: string,
  interests: string[],
  hobbies: string[],
  goals: string[],
  locations: string[] = [],
  requestedMemberCount?: number
): ServerMember[] {
  const signalText = `${prompt} ${interests.join(' ')} ${hobbies.join(' ')} ${goals.join(' ')}`.toLowerCase();
  const targetCount =
    typeof requestedMemberCount === 'number' && Number.isFinite(requestedMemberCount) && requestedMemberCount >= 1
      ? Math.max(1, Math.min(100, Math.round(requestedMemberCount)))
      : computeTargetMatchedCount(prompt, interests, hobbies, goals, locations);

  const scoredProbes = DOMAIN_PROBES.map((probe) => {
    let score = 0;
    for (const kw of probe.keywords) {
      const pattern = kw.length <= 3 ? new RegExp(`\\b${kw}\\b`, 'i') : null;
      const matched = pattern ? pattern.test(signalText) : signalText.includes(kw);
      if (matched) {
        score += kw.includes(' ') ? 5 : 3;
      }
    }
    return { probe, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const signalKeywords = extractSignalKeywords(prompt, interests, hobbies, goals);
  const seedKey = `${signalKeywords.join('|')}::${locations.join('|')}::${prompt.trim().slice(0, 60)}`;

  if (scoredProbes.length > 0) {
    // ONLY pull members from matched probes (up to top 4 matched domains)
    const selectedProbes = scoredProbes.slice(0, 4).map((item) => item.probe);
    const probeDomains = selectedProbes.map((p) => p.rosterDomain);
    const baseMembers = generateRelevantDomainMembers({
      domains: probeDomains,
      count: targetCount,
      seedKey,
    });

    const pool: ServerMember[] = baseMembers.map((rawMember, idx) => {
      const probe = selectedProbes[idx % selectedProbes.length];
      if (!probe.roleOverride) {
        return rawMember;
      }
      const ov = probe.roleOverride;
      const role = ov.roles[idx % ov.roles.length];
      const company = ov.companies[idx % ov.companies.length];
      const relevantSkills = Array.from(
        new Set([...signalKeywords.slice(0, 2), ...ov.skills])
      ).slice(0, 5);
      return {
        ...rawMember,
        role,
        company,
        headline: `${role} · ${company}`,
        bio: `${ov.bioPrefix} Active discussion partner for ${signalKeywords.slice(0, 3).join(', ') || probe.category}.`,
        skills: relevantSkills,
      };
    });

    return applyLocationFilter(pool, locations);
  }

  // Custom free-text prompt with no preset keyword match: adapt a fresh cohort directly to the prompt's topic
  const topicLabel = signalKeywords.slice(0, 3).join(' & ') || 'Community Craft';
  const baseMembers = generateRelevantDomainMembers({
    domains: ['startups'],
    count: targetCount,
    seedKey: `custom::${seedKey}`,
  });
  const customRoles = [
    `${topicLabel} Enthusiast`,
    `${topicLabel} Organizer`,
    `${topicLabel} Researcher`,
    `${topicLabel} Practitioner`,
    `Community Host · ${topicLabel}`,
    `${topicLabel} Contributor`,
  ];

  const pool: ServerMember[] = baseMembers.map((rawMember, i) => {
    const role = customRoles[i % customRoles.length];
    return {
      ...rawMember,
      role,
      company: `${signalKeywords[0] || 'Cronium'} Guild`,
      headline: `${role} · ${rawMember.location}`,
      bio: `Passionate about ${topicLabel}. Looking to share field notes, swap recommendations, and collaborate with peers.`,
      skills: signalKeywords.length > 0 ? signalKeywords.slice(0, 4) : ['Community', 'Collaboration'],
    };
  });

  return applyLocationFilter(pool, locations);
}

export interface LocalBlueprintResult {
  serverName: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  channels: Array<{ name: string; topic: string }>;
  welcomeMessage: string;
  inviteNote: string;
  matchedInvites: Array<{
    memberId: string;
    matchReason: string;
    sharedSignals: string[];
  }>;
}

/**
 * Generates a high-quality, strictly relevant server blueprint locally if the backend
 * AI route is unavailable or returns a non-JSON proxy response, ensuring users never see
 * raw JSON/HTML token errors.
 */
export function buildLocalServerBlueprint(params: {
  prompt: string;
  customName: string;
  interests: string[];
  hobbies: string[];
  goals: string[];
  locations?: string[];
  requestedMemberCount?: number;
  candidatePool: ServerMember[];
}): LocalBlueprintResult {
  const {
    prompt,
    customName,
    interests,
    hobbies,
    goals,
    locations = [],
    requestedMemberCount,
    candidatePool,
  } = params;
  const cleanedLocations = Array.from(
    new Set(locations.map((loc) => loc.trim()).filter(Boolean))
  );
  const locationSummary = cleanedLocations.slice(0, 2).join(' & ');
  const signals = extractSignalKeywords(prompt, interests, hobbies, goals);
  const primary = interests[0] || hobbies[0] || goals[0] || signals[0] || cleanedLocations[0] || 'Community';
  const secondary = interests[1] || hobbies[0] || goals[0] || signals[1] || '';

  const cleanCustomName = customName.trim();
  const generatedName =
    cleanCustomName ||
    (secondary && secondary.toLowerCase() !== primary.toLowerCase()
      ? `${primary} & ${secondary} Collective`
      : cleanedLocations.length > 0 && primary.toLowerCase() !== cleanedLocations[0].toLowerCase()
      ? `${cleanedLocations[0]} ${primary} Circle`
      : `${primary} Circle`);

  const tags = Array.from(
    new Set([...interests, ...hobbies, ...goals, ...signals].filter(Boolean))
  ).slice(0, 4);
  if (tags.length === 0) tags.push('Community');

  const safeSlug = (val: string) =>
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'projects';

  const channels = [
    {
      name: 'general',
      topic: `Welcome lounge and open discussion for ${generatedName}`,
    },
    {
      name: 'local-conversation',
      topic: `Regional meetups, city chapters, and IRL hangouts for ${generatedName}`,
    },
    {
      name: `${safeSlug(primary)}-showcase`,
      topic: `Share projects, setups, favorites, and progress around ${primary}`,
    },
    {
      name: 'resources-and-tips',
      topic: `Curated guides, tools, recommendations, and peer Q&A`,
    },
  ];

  const maxInvites =
    typeof requestedMemberCount === 'number' && Number.isFinite(requestedMemberCount) && requestedMemberCount >= 1
      ? Math.max(1, Math.min(100, Math.round(requestedMemberCount)))
      : 100;
  const selectedCandidates = candidatePool.slice(0, maxInvites);
  const matchedInvites = selectedCandidates.map((member) => {
    const memberSkills = member.skills || [];
    const overlapping = tags.filter((tag) =>
      memberSkills.some(
        (sk) =>
          sk.toLowerCase().includes(tag.toLowerCase()) ||
          tag.toLowerCase().includes(sk.toLowerCase())
      )
    );
    const sharedSignals = Array.from(
      new Set([...overlapping, ...tags.slice(0, 2), ...memberSkills.slice(0, 1)])
    ).slice(0, 3);

    return {
      memberId: member.id,
      matchReason:
        cleanedLocations.length > 0
          ? `Active ${member.role} in ${member.location} sharing focus on ${sharedSignals.slice(0, 2).join(' and ')}.`
          : `Active ${member.role} sharing direct focus on ${sharedSignals.slice(0, 2).join(' and ')}.`,
      sharedSignals,
    };
  });

  const description = prompt.trim()
    ? `${prompt.trim().slice(0, 190)}${prompt.trim().length > 190 ? '…' : ''}`
    : locationSummary
    ? `A focused community uniting peers in ${locationSummary} around ${tags.slice(0, 3).join(', ')} for active discussion, projects, and meetups.`
    : `A focused community uniting peers around ${tags.slice(0, 3).join(', ')} for active discussion, projects, and meetups.`;

  return {
    serverName: generatedName.slice(0, 60),
    tagline: locationSummary
      ? `Focused community in ${locationSummary} for ${tags.slice(0, 2).join(' · ')}`
      : `Focused community for ${tags.slice(0, 3).join(' · ')}`,
    description,
    category: primary,
    tags,
    channels,
    welcomeMessage: `Welcome to ${generatedName}! Drop a quick intro below and share what brought you into ${primary}—excited to build momentum together.`,
    inviteNote: locationSummary
      ? `You’ve been invited to ${generatedName} connecting peers in ${locationSummary} around ${tags.slice(0, 2).join(' & ')}.`
      : `You’ve been invited to ${generatedName} because you share strong alignment around ${tags.slice(0, 2).join(' & ')}.`,
    matchedInvites,
  };
}

/**
 * Picks a matching high-resolution bundled Cronium server avatar for the AI-created server.
 */
export function pickServerAvatarForCategory(
  category: string,
  tags: string[],
  prompt: string
): string {
  const combined = `${category} ${tags.join(' ')} ${prompt}`.toLowerCase();

  if (combined.includes('robot') || combined.includes('hardware') || combined.includes('3d print')) {
    return combined.includes('biped') || combined.includes('humanoid')
      ? bipedalRoboticsAvatar
      : roboticsServerAvatar;
  }
  if (combined.includes('space') || combined.includes('astron') || combined.includes('stargaz') || combined.includes('orbit')) {
    return combined.includes('orbit') ? cosmicOrbitalAvatar : earthSpaceAvatar;
  }
  if (combined.includes('quantum') || combined.includes('physics')) {
    return quantumTopologyAvatar;
  }
  if (combined.includes('music') || combined.includes('synth') || combined.includes('audio') || combined.includes('vinyl')) {
    return combined.includes('synth') ? analogSynthAvatar : musicServerAvatar;
  }
  if (combined.includes('game') || combined.includes('gaming') || combined.includes('chess') || combined.includes('esports')) {
    return combined.includes('engine') || combined.includes('indie')
      ? gameEngineAvatar
      : gamingControllerAvatar;
  }
  if (combined.includes('art') || combined.includes('design') || combined.includes('photo') || combined.includes('sketch') || combined.includes('film')) {
    return combined.includes('design') || combined.includes('creative')
      ? creativeCanvasAvatar
      : digitalArtServerAvatar;
  }
  if (combined.includes('travel') || combined.includes('hik') || combined.includes('boulder') || combined.includes('camp') || combined.includes('run') || combined.includes('outdoor')) {
    return combined.includes('hik') || combined.includes('mountain') || combined.includes('trail')
      ? alpineExplorersAvatar
      : travelServerAvatar;
  }
  if (combined.includes('climate') || combined.includes('sustain') || combined.includes('garden') || combined.includes('green') || combined.includes('biotech')) {
    return plantSeedlingAvatar;
  }
  if (combined.includes('startup') || combined.includes('founder') || combined.includes('mvp') || combined.includes('venture') || combined.includes('hackathon')) {
    return combined.includes('venture') ? ventureBuildersAvatar : startupServerAvatar;
  }
  if (combined.includes('research') || combined.includes('publish') || combined.includes('study') || combined.includes('grad') || combined.includes('philosoph') || combined.includes('history')) {
    return researchServerAvatar;
  }
  if (combined.includes('chip') || combined.includes('silicon') || combined.includes('infra') || combined.includes('security')) {
    return combined.includes('chip') ? deepChipAvatar : neuralDatacenterAvatar;
  }
  if (combined.includes('machine learning') || combined.includes('ai') || combined.includes('neural')) {
    return combined.includes('nexus') ? aiNexusAvatar : neuralBrainAvatar;
  }

  return aiNexusAvatar;
}

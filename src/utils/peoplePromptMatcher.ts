import { ServerMember } from '../types';
import {
  COMMUNITY_MEMBERS_MAP,
  CURRENT_USER,
  INITIAL_COMMUNITIES,
  resolveGenderMatchedAvatar,
} from '../data/mockData';
import {
  MEMBER_PROFILES,
  MemberProfileDetail,
  allocateUniqueLocationForPerson,
  getMemberProfile,
} from '../data/mockMemberProfiles';
import {
  getUniqueServerMembers,
  generateRelevantDomainMembers,
  RosterDomain,
} from '../data/uniqueServerRoster';

export interface PromptSearchPerson {
  id: string;
  name: string;
  username: string;
  avatar: string;
  role: string;
  company: string;
  headline: string;
  bio: string;
  location: string;
  skills: string[];
  communities: string[];
  achievements: string[];
  status: 'online' | 'away' | 'offline';
  verified: boolean;
  openToConnect: boolean;
  sourceMember?: ServerMember;
  sourceProfile?: MemberProfileDetail;
}

export interface PromptMatchedPerson {
  person: PromptSearchPerson;
  score: number;
  matchPercent: number;
  matchedTerms: string[];
  matchSummary: string;
}

export interface PeoplePromptSearchOptions {
  scopedMembers?: ServerMember[];
  limit?: number;
  excludeIds?: string[];
}

export const SAMPLE_PEOPLE_PROMPTS: string[] = [
  'Robotics & autonomous systems',
  'Startup founder who hikes',
  'AI & neural systems researcher',
  'Filmmaker or synth musician',
  'Climate & clean energy builder',
];

const STOPWORDS = new Set<string>([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'so', 'as', 'at', 'by', 'for', 'from',
  'in', 'into', 'of', 'on', 'onto', 'to', 'up', 'with', 'without', 'about', 'around', 'near',
  'i', 'me', 'my', 'we', 'us', 'our', 'you', 'your', 'they', 'them', 'their', 'he', 'she', 'it',
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
  'did', 'will', 'would', 'could', 'should', 'can', 'may', 'might', 'must',
  'who', 'whom', 'whose', 'which', 'that', 'this', 'these', 'those', 'what', 'where', 'when',
  'someone', 'somebody', 'anyone', 'person', 'people', 'folks', 'peers', 'peer', 'member',
  'members', 'user', 'users', 'friend', 'friends', 'partner', 'collaborator', 'teammate',
  'looking', 'look', 'find', 'finding', 'search', 'searching', 'want', 'wanting', 'need',
  'needing', 'seeking', 'meet', 'connect', 'chat', 'talk', 'know', 'knows', 'like', 'likes',
  'love', 'loves', 'enjoy', 'enjoys', 'passionate', 'interested', 'enthusiast', 'fan',
  'work', 'works', 'working', 'build', 'builds', 'building', 'make', 'makes', 'making',
  'based', 'living', 'lives', 'located', 'good', 'great', 'strong', 'really', 'very', 'super',
  'also', 'just', 'maybe', 'preferably', 'ideally', 'currently', 'experience', 'experienced',
  'background', 'skilled', 'expert', 'proficient', 'doing', 'focus', 'focused', 'using',
  'kind', 'nice', 'cool', 'friendly', 'smart', 'creative', 'ambitious', 'curious', 'active',
  'some', 'any', 'more', 'most', 'much', 'many', 'other', 'another', 'such', 'than', 'too',
]);

// Domain concept clusters: if a user writes any word in a cluster, sibling concepts receive softer semantic expansion weight
const CONCEPT_CLUSTERS: Record<string, string[]> = {
  ai_ml: [
    'ai', 'ml', 'artificial', 'intelligence', 'machine', 'learning', 'deep', 'neural', 'llm',
    'transformer', 'agent', 'agents', 'nlp', 'vision', 'pytorch', 'cuda', 'inference', 'diffusion',
    'generative', 'alignment', 'rlhf', 'multimodal', 'model', 'models', 'foundation', 'data',
  ],
  software: [
    'software', 'code', 'coding', 'developer', 'dev', 'engineer', 'programming', 'backend',
    'frontend', 'fullstack', 'systems', 'distributed', 'rust', 'python', 'typescript', 'golang',
    'cpp', 'kernel', 'compiler', 'database', 'cloud', 'infrastructure', 'devops', 'api', 'web',
    'opensource', 'github', 'linux', 'architecture', 'protocol',
  ],
  robotics: [
    'robotics', 'robot', 'robots', 'hardware', 'embedded', 'firmware', 'mechatronics', 'drone',
    'drones', 'autonomous', 'actuator', 'sensor', 'sensors', 'lidar', 'control', 'bipedal',
    'humanoid', 'mechanical', 'pcb', 'fpga', 'silicon', 'chip', 'chips', 'semiconductor', 'cad',
    'manipulation', 'ros', 'kinematics',
  ],
  space: [
    'space', 'aerospace', 'orbital', 'rocket', 'rockets', 'satellite', 'satellites', 'propulsion',
    'astronomy', 'astrophysics', 'cosmos', 'lunar', 'mars', 'telemetry', 'avionics', 'flight',
    'spacecraft', 'constellation', 'launch', 'navigation',
  ],
  physics: [
    'physics', 'quantum', 'qubit', 'photonics', 'optics', 'laser', 'topology', 'superconductor',
    'cryogenic', 'materials', 'condensed', 'particle', 'nuclear', 'fusion', 'simulation', 'math',
    'mathematics', 'theoretical', 'lab', 'research',
  ],
  biotech: [
    'biotech', 'biology', 'bio', 'health', 'healthcare', 'medical', 'medicine', 'genomics',
    'crispr', 'protein', 'folding', 'molecular', 'longevity', 'neuroscience', 'brain', 'clinical',
    'pharma', 'therapeutics', 'cell', 'diagnostics', 'wetlab', 'bioinformatics',
  ],
  greentech: [
    'climate', 'greentech', 'clean', 'energy', 'renewable', 'solar', 'wind', 'battery', 'grid',
    'carbon', 'sustainability', 'sustainable', 'ecology', 'environment', 'ev', 'electrification',
    'hydrogen', 'geothermal', 'conservation', 'ocean', 'green',
  ],
  startups: [
    'startup', 'startups', 'founder', 'founders', 'entrepreneur', 'venture', 'vc', 'investor',
    'angel', 'seed', 'product', 'pm', 'growth', 'strategy', 'saas', 'b2b', 'gtm', 'ceo', 'cto',
    'co-founder', 'cofounder', 'operator', 'business', 'scaling', 'fundraising', 'bootstrapped',
  ],
  design: [
    'design', 'designer', 'ui', 'ux', 'product', 'visual', 'graphic', 'typography', 'branding',
    'interaction', 'interface', 'figma', 'prototype', 'prototyping', 'industrial', 'motion',
    'aesthetic', 'creative', 'studio', 'minimalist', 'accessibility', 'architecture',
  ],
  art_cinema: [
    'art', 'artist', 'digital', 'illustration', 'illustrator', 'painting', 'sculpture', '3d',
    'blender', 'shader', 'film', 'filmmaker', 'cinema', 'director', 'cinematography', 'photo',
    'photography', 'photographer', 'camera', 'color', 'grading', 'animation', 'storytelling',
    'documentary', 'indie', 'screenplay', 'vfx', 'visual',
  ],
  music: [
    'music', 'musician', 'audio', 'sound', 'synth', 'synthesizer', 'analog', 'modular', 'dsp',
    'producer', 'production', 'composer', 'composition', 'acoustic', 'acoustics', 'dj', 'jazz',
    'electronic', 'vinyl', 'guitar', 'piano', 'mixing', 'mastering', 'spatial', 'songwriting',
  ],
  gaming: [
    'game', 'games', 'gaming', 'gamedev', 'engine', 'graphics', 'rendering', 'vulkan', 'opengl',
    'unity', 'unreal', 'indie', 'shader', 'shaders', 'physics', 'vr', 'ar', 'xr', 'multiplayer',
    'level', 'narrative', 'esports', 'interactive', 'procedural', 'pixel',
  ],
  travel_outdoors: [
    'travel', 'outdoors', 'outdoor', 'hiking', 'hike', 'trail', 'trails', 'mountain', 'alpine',
    'climbing', 'climb', 'bouldering', 'mountaineering', 'camping', 'backpacking', 'nature',
    'running', 'marathon', 'cycling', 'bike', 'surfing', 'skiing', 'adventure', 'expedition',
    'explorer', 'nomad', 'fitness', 'wellness', 'national',
  ],
  culinary: [
    'food', 'culinary', 'chef', 'cooking', 'cook', 'baking', 'baker', 'pastry', 'coffee',
    'espresso', 'barista', 'roasting', 'tea', 'fermentation', 'sourdough', 'ramen', 'kitchen',
    'recipe', 'gastronomy', 'wine', 'sommelier', 'restaurant', 'flavor', 'tasting',
  ],
  cyber: [
    'cyber', 'cybersecurity', 'security', 'infosec', 'cryptography', 'crypto', 'encryption',
    'privacy', 'zero-knowledge', 'zk', 'zkp', 'audit', 'pentest', 'vulnerability', 'redteam',
    'threat', 'defense', 'enclave', 'hardware', 'passkey', 'network', 'protocol', 'forensics',
  ],
  chess_strategy: [
    'chess', 'grandmaster', 'gm', 'strategy', 'tactics', 'endgame', 'opening', 'puzzle',
    'puzzles', 'board', 'go', 'poker', 'game-theory', 'competitive', 'elo', 'tournament',
    'analytical', 'logic',
  ],
  finance: [
    'finance', 'fintech', 'quant', 'quantitative', 'trading', 'economics', 'economist', 'market',
    'markets', 'portfolio', 'risk', 'payments', 'banking', 'defi', 'treasury', 'macro',
  ],
  mentorship_research: [
    'mentor', 'mentorship', 'professor', 'phd', 'fellow', 'researcher', 'scientist', 'academic',
    'postdoc', 'lab', 'paper', 'publications', 'advisor', 'coach', 'teacher', 'educator',
    'lead', 'principal', 'staff', 'director', 'chief',
  ],
};

// City / region aliases so "SF" matches "San Francisco", "NYC" matches "New York", etc.
const LOCATION_ALIASES: Record<string, string[]> = {
  sf: ['san francisco', 'bay area', 'palo alto', 'oakland', 'berkeley', 'silicon valley', 'california'],
  'san francisco': ['sf', 'bay area', 'california', 'palo alto', 'berkeley'],
  'bay area': ['san francisco', 'palo alto', 'berkeley', 'oakland', 'mountain view', 'california'],
  nyc: ['new york', 'brooklyn', 'manhattan'],
  'new york': ['nyc', 'brooklyn', 'manhattan'],
  uk: ['london', 'oxford', 'cambridge', 'edinburgh', 'britain'],
  london: ['uk', 'oxford', 'cambridge'],
  japan: ['tokyo', 'kyoto', 'osaka'],
  tokyo: ['japan', 'kyoto'],
  switzerland: ['zurich', 'zürich', 'geneva', 'basel', 'eth'],
  zurich: ['zürich', 'switzerland'],
  germany: ['berlin', 'munich', 'hamburg'],
  berlin: ['germany'],
  france: ['paris', 'lyon'],
  paris: ['france'],
  sweden: ['stockholm', 'nordic'],
  stockholm: ['sweden', 'nordic'],
  norway: ['oslo', 'nordic'],
  oslo: ['norway', 'nordic'],
  europe: ['london', 'paris', 'berlin', 'zurich', 'zürich', 'stockholm', 'oslo', 'amsterdam', 'madrid', 'munich', 'vienna', 'copenhagen', 'milan'],
  asia: ['tokyo', 'kyoto', 'singapore', 'seoul', 'taipei', 'bengaluru', 'bangalore', 'shanghai', 'phnom penh', 'cambodia'],
  'phnom penh': ['cambodia', 'asia'],
  cambodia: ['phnom penh', 'asia'],
  canada: ['toronto', 'vancouver', 'montreal'],
  texas: ['austin', 'dallas', 'houston'],
  austin: ['texas'],
  seattle: ['washington', 'pacific northwest'],
  boston: ['cambridge', 'massachusetts', 'mit'],
  california: ['san francisco', 'los angeles', 'san diego', 'palo alto', 'berkeley', 'la'],
  la: ['los angeles', 'california'],
  'los angeles': ['la', 'california'],
};

const MULTIWORD_PHRASES: string[] = [
  'machine learning', 'deep learning', 'computer vision', 'natural language', 'reinforcement learning',
  'neural network', 'product design', 'ui design', 'ux design', 'open source', 'full stack',
  'distributed systems', 'clean energy', 'climate tech', 'quantum computing', 'san francisco',
  'new york', 'bay area', 'los angeles', 'silicon valley', 'venture capital', 'indie game',
  'game engine', 'analog synth', 'sound design', 'film director', 'digital art', 'street food',
  'cyber security', 'zero knowledge', 'trail running', 'rock climbing', 'coffee roasting',
  'protein folding', 'autonomous systems', 'spatial audio', 'data science', 'supply chain',
  'mental health', 'public speaking', 'creative coding', 'hardware hacking', 'graphic design',
];

function canonicalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|gm|chef|sir)\s+/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemToken(raw: string): string {
  let t = raw.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (t.length <= 3) return t;
  if (t.endsWith('ies') && t.length > 4) return `${t.slice(0, -3)}y`;
  if (t.endsWith('ing') && t.length > 5) return t.slice(0, -3);
  if (t.endsWith('ers') && t.length > 5) return t.slice(0, -3);
  if (t.endsWith('er') && t.length > 5) return t.slice(0, -2);
  if (t.endsWith('ed') && t.length > 4) return t.slice(0, -2);
  if (t.endsWith('es') && t.length > 4) return t.slice(0, -2);
  if (t.endsWith('s') && !t.endsWith('ss') && t.length > 3) return t.slice(0, -1);
  return t;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length >= 2);
}

function extractIntentTokens(query: string): {
  rawTokens: string[];
  stemmedTokens: string[];
  phrases: string[];
  expandedTerms: Map<string, number>;
  locationTerms: Set<string>;
} {
  const normalized = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const phrases = MULTIWORD_PHRASES.filter((phrase) => normalized.includes(phrase));

  const allWords = tokenize(normalized);
  const meaningful = allWords.filter((w) => !STOPWORDS.has(w));
  const rawTokens = Array.from(new Set(meaningful.length > 0 ? meaningful : allWords));
  const stemmedTokens = Array.from(new Set(rawTokens.map(stemToken)));

  const expandedTerms = new Map<string, number>();
  const locationTerms = new Set<string>();

  // Check phrase-level and token-level location matches
  for (const [locKey, aliases] of Object.entries(LOCATION_ALIASES)) {
    if (
      normalized.includes(` ${locKey} `) ||
      normalized.startsWith(`${locKey} `) ||
      normalized.endsWith(` ${locKey}`) ||
      normalized === locKey
    ) {
      locationTerms.add(locKey);
      aliases.forEach((a) => locationTerms.add(a));
    }
  }

  // Build concept expansion map
  const clusterEntries = Object.values(CONCEPT_CLUSTERS);
  for (const token of rawTokens) {
    const stemmed = stemToken(token);
    for (const cluster of clusterEntries) {
      const hit = cluster.some(
        (c) => c === token || stemToken(c) === stemmed || (token.length >= 4 && c.startsWith(token))
      );
      if (hit) {
        for (const sibling of cluster) {
          const sibStem = stemToken(sibling);
          if (sibling !== token && sibStem !== stemmed) {
            expandedTerms.set(sibling, Math.max(expandedTerms.get(sibling) || 0, 1));
          }
        }
      }
    }
  }

  return { rawTokens, stemmedTokens, phrases, expandedTerms, locationTerms };
}

export function serverMemberToPromptPerson(member: ServerMember, communityName?: string): PromptSearchPerson {
  const cleanHandle = `@${canonicalizeName(member.name).replace(/\s+/g, '')}`;
  return {
    id: member.id,
    name: member.name,
    username: cleanHandle,
    avatar: member.avatar,
    role: member.role || member.headline?.split('·')[0]?.trim() || 'Community Member',
    company: member.company || member.headline?.split('·')[1]?.trim() || 'Cronium',
    headline: member.headline || `${member.role} · ${member.company}`,
    bio: member.bio || '',
    location: member.location || '',
    skills: Array.isArray(member.skills) ? member.skills : [],
    communities: communityName ? [communityName] : [],
    achievements: [],
    status: member.status || 'online',
    verified: Boolean(member.verified),
    openToConnect: member.openToConnect !== false,
    sourceMember: member,
  };
}

function profileDetailToPromptPerson(profile: MemberProfileDetail): PromptSearchPerson {
  const titleParts = (profile.title || '').split(/[•·]/).map((s) => s.trim()).filter(Boolean);
  const role = titleParts[0] || profile.badge || 'Member';
  const company =
    titleParts[1] ||
    (profile.organization || '').split(/[•·]/)[0]?.trim() ||
    'Cronium';
  const status: 'online' | 'away' | 'offline' =
    profile.status === 'offline' ? 'offline' : profile.status === 'away' ? 'away' : 'online';

  return {
    id: profile.id,
    name: profile.name,
    username: profile.username || `@${canonicalizeName(profile.name).replace(/\s+/g, '')}`,
    avatar: profile.avatar,
    role,
    company,
    headline: profile.title || `${role} · ${company}`,
    bio: profile.bio || '',
    location: profile.location || '',
    skills: Array.isArray(profile.recentTopics) ? profile.recentTopics : [],
    communities: [],
    achievements: (profile.achievements || []).map((a) =>
      [a.title, a.org, a.description].filter(Boolean).join(' ')
    ),
    status,
    verified: true,
    openToConnect: true,
    sourceProfile: profile,
  };
}

const ALL_DIVERSE_ROSTER_DOMAINS: RosterDomain[] = [
  'ml',
  'biotech',
  'art',
  'greentech',
  'robotics',
  'culinary',
  'startups',
  'music',
  'cyber',
  'space',
  'cinema',
  'travel',
  'physics',
  'gaming',
  'chess',
  'opensource',
  'deeplearning',
];

const DOMAIN_COMMUNITY_LABELS: Record<RosterDomain, string> = {
  ml: 'Machine Learning & AI',
  deeplearning: 'Deep Learning Research',
  space: 'Space & Aerospace',
  robotics: 'Robotics & Hardware',
  physics: 'Quantum & Physics',
  gaming: 'Game Dev & Graphics',
  travel: 'Travel & Outdoors',
  music: 'Music & Spatial Audio',
  art: 'Design & Digital Art',
  startups: 'Startups & Founders',
  greentech: 'Climate & Clean Energy',
  cyber: 'Cybersecurity & Privacy',
  chess: 'Chess & Strategy',
  culinary: 'Culinary & Coffee Craft',
  cinema: 'Indie Cinema & Visuals',
  biotech: 'Biotech & Longevity',
  opensource: 'Open-Source Systems',
};

let cachedDirectory: PromptSearchPerson[] | null = null;

export function getAllCroniumPeople(): PromptSearchPerson[] {
  if (cachedDirectory) return cachedDirectory;

  const byCanon = new Map<string, PromptSearchPerson>();
  const currentCanon = canonicalizeName(CURRENT_USER.name);

  const upsert = (person: PromptSearchPerson) => {
    const canon = canonicalizeName(person.name);
    if (!canon || canon === currentCanon || person.id === CURRENT_USER.id || person.id === 'user_jennies') {
      return;
    }

    const existing = byCanon.get(canon);
    if (!existing) {
      byCanon.set(canon, person);
      return;
    }

    // Merge richer fields without duplicating skills/communities
    const mergedSkills = Array.from(new Set([...existing.skills, ...person.skills]));
    const mergedCommunities = Array.from(new Set([...existing.communities, ...person.communities]));
    const mergedAchievements = Array.from(new Set([...existing.achievements, ...person.achievements]));

    byCanon.set(canon, {
      ...existing,
      bio: person.bio.length > existing.bio.length ? person.bio : existing.bio,
      location: existing.location || person.location,
      skills: mergedSkills,
      communities: mergedCommunities,
      achievements: mergedAchievements,
      sourceMember: existing.sourceMember || person.sourceMember,
      sourceProfile: existing.sourceProfile || person.sourceProfile,
    });
  };

  // 1. Rich core member profiles
  Object.values(MEMBER_PROFILES).forEach((profile) => {
    upsert(profileDetailToPromptPerson(profile));
  });

  // 2. Community members map
  Object.entries(COMMUNITY_MEMBERS_MAP).forEach(([commId, members]) => {
    const comm = INITIAL_COMMUNITIES.find((c) => c.id === commId);
    members.forEach((m) => upsert(serverMemberToPromptPerson(m, comm?.name)));
  });

  // 3. Unique server rosters across all Cronium communities
  INITIAL_COMMUNITIES.forEach((comm) => {
    try {
      const roster = getUniqueServerMembers(comm);
      roster.forEach((m) => upsert(serverMemberToPromptPerson(m, comm.name)));
    } catch {
      // Ignore if a community roster fails to generate
    }
  });

  // 4. Diverse global multi-field cohort spanning all 17 disciplines (guarantees 360+ diverse peers for rich name search)
  const coreKeys = new Set(byCanon.keys());
  const diverseCohort: PromptSearchPerson[] = [];
  try {
    const generated = generateRelevantDomainMembers({
      domains: ALL_DIVERSE_ROSTER_DOMAINS,
      count: 360,
      seedKey: 'cronium_global_diverse_directory_v2',
    });
    generated.forEach((m, idx) => {
      const domain = ALL_DIVERSE_ROSTER_DOMAINS[idx % ALL_DIVERSE_ROSTER_DOMAINS.length];
      const person = serverMemberToPromptPerson(m, DOMAIN_COMMUNITY_LABELS[domain]);
      const canon = canonicalizeName(person.name);
      const wasExisting = byCanon.has(canon);
      upsert(person);
      if (!wasExisting && byCanon.has(canon)) {
        diverseCohort.push(byCanon.get(canon)!);
      }
    });
  } catch {
    // Ignore if cohort generation fails
  }

  const UNIQUE_ORG_PREFIXES = [
    'Northstar', 'Vespera', 'Kestrel', 'Solstice', 'Meridian', 'Cobalt', 'Veridian', 'Halcyon',
    'Stratos', 'Boreal', 'Arcadia', 'Polaris', 'Cinder', 'Calypso', 'Tectonic', 'Helios',
    'Aether', 'Oakhaven', 'Lumina', 'Quarry', 'Vanguard', 'Alba', 'Sable', 'Orchid',
    'Alder', 'Cairn', 'Juniper', 'Mariner', 'Summit', 'Harbor', 'Cascade', 'Zephyr',
    'Redwood', 'Glacier', 'Monolith', 'Canopy', 'Vector', 'Keystone', 'Beacon', 'Prism',
  ];
  const UNIQUE_ORG_SUFFIXES = [
    'Research', 'Labs', 'Systems', 'Collective', 'Foundry', 'Studio', 'Works',
    'Institute', 'Group', 'Dynamics', 'Atelier', 'Technologies', 'Core', 'Ventures',
  ];

  const usedAvatars = new Set<string>();
  const usedCompanies = new Set<string>();
  const usedBios = new Set<string>();
  const usedHeadlines = new Set<string>();
  const usedUsernames = new Set<string>();

  const enforceStrictDirectoryUniqueness = (person: PromptSearchPerson, idx: number): PromptSearchPerson => {
    const h = hashPersonKey(person.id, person.name);

    // 1. Strictly unique professional avatar (never reused across any two people)
    let avatar = person.avatar;
    if (!avatar || usedAvatars.has(avatar)) {
      avatar = resolveGenderMatchedAvatar(person.name);
      if (usedAvatars.has(avatar)) {
        // Fallback deterministic probe with salted name so zero collision ever occurs
        for (let attempt = 1; attempt <= 20; attempt++) {
          const cand = resolveGenderMatchedAvatar(`${person.name} ${attempt}`);
          if (!usedAvatars.has(cand)) {
            avatar = cand;
            break;
          }
        }
      }
    }
    usedAvatars.add(avatar);

    // 2. Strictly unique location synced with MemberProfileDetail
    const location = person.sourceProfile?.location
      ? person.sourceProfile.location
      : allocateUniqueLocationForPerson(person.name, person.location);

    // 3. Strictly unique username
    let username = person.username || `@${canonicalizeName(person.name).replace(/\s+/g, '')}`;
    if (usedUsernames.has(username.toLowerCase())) {
      let suffix = 2;
      while (usedUsernames.has(`${username}${suffix}`.toLowerCase())) {
        suffix++;
      }
      username = `${username}${suffix}`;
    }
    usedUsernames.add(username.toLowerCase());

    // 4. Strictly unique company
    let company = (person.company || 'Cronium').trim();
    if (!person.sourceProfile && usedCompanies.has(company.toLowerCase())) {
      for (let attempt = 0; attempt < UNIQUE_ORG_PREFIXES.length * UNIQUE_ORG_SUFFIXES.length; attempt++) {
        const prefix = UNIQUE_ORG_PREFIXES[(h + idx + attempt * 7) % UNIQUE_ORG_PREFIXES.length];
        const suffix = UNIQUE_ORG_SUFFIXES[(h * 3 + idx + attempt) % UNIQUE_ORG_SUFFIXES.length];
        const cand = `${prefix} ${suffix}`;
        if (!usedCompanies.has(cand.toLowerCase())) {
          company = cand;
          break;
        }
      }
    }
    usedCompanies.add(company.toLowerCase());

    // 5. Strictly unique headline
    let headline = person.sourceProfile
      ? person.headline
      : `${person.role} · ${company}`;
    if (usedHeadlines.has(headline.toLowerCase())) {
      const topSkill = person.skills[0] || person.communities[0] || 'Systems';
      headline = `${person.role} (${topSkill}) · ${company}`;
    }
    usedHeadlines.add(headline.toLowerCase());

    // 6. Strictly unique bio
    let bio = (person.bio || '').trim();
    const cityOnly = location.split(',')[0]?.trim() || 'remotely';
    const focusPair = person.skills.slice(0, 2).join(' and ');
    if (!bio || usedBios.has(bio.toLowerCase())) {
      const bioVariants = [
        `${person.role} at ${company} in ${cityOnly}, focused on ${focusPair || 'applied research'} and open peer collaboration.`,
        `Building next-generation ${focusPair || 'craft'} tools with ${company} from ${cityOnly}.`,
        `Based in ${cityOnly}, leading ${focusPair || 'specialized systems'} work at ${company} while trading field notes across Cronium.`,
        `Exploring ${focusPair || 'new ideas'} as ${person.role} at ${company} (${cityOnly}).`,
      ];
      let picked = bioVariants[(h + idx) % bioVariants.length];
      let attempt = 0;
      while (usedBios.has(picked.toLowerCase()) && attempt < 10) {
        attempt++;
        picked = `${bioVariants[(h + idx + attempt) % bioVariants.length]} Active in ${person.communities[0] || 'Cronium'}.`;
      }
      bio = picked;
    }
    usedBios.add(bio.toLowerCase());

    return {
      ...person,
      avatar,
      username,
      company,
      headline,
      bio,
      location,
    };
  };

  // Interleave core members with diverse multi-domain cohort so scrolling showcases every field right away
  const coreList = Array.from(coreKeys)
    .map((k) => byCanon.get(k))
    .filter((p): p is PromptSearchPerson => Boolean(p));

  const interleaved: PromptSearchPerson[] = [];
  const maxLen = Math.max(coreList.length, diverseCohort.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < coreList.length) interleaved.push(coreList[i]);
    if (i < diverseCohort.length) interleaved.push(diverseCohort[i]);
  }

  // First claim canonical sourceProfiles' fields so core profiles retain their exact original data,
  // then normalize every entry in display order with zero overlap across all fields.
  const finalized = interleaved.map((p, idx) => enforceStrictDirectoryUniqueness(p, idx));

  cachedDirectory = finalized;
  return cachedDirectory;
}

export function resolvePromptPersonProfile(person: PromptSearchPerson): MemberProfileDetail {
  if (person.sourceProfile) return person.sourceProfile;
  return getMemberProfile(person.id, person.name, person.avatar, person.headline, {
    role: person.role,
    company: person.company,
    location: person.location,
    bio: person.bio,
    skills: person.skills,
    linkedinUrl: person.sourceMember?.linkedinUrl,
    githubUrl: person.sourceMember?.githubUrl,
  });
}

function buildSearchableDoc(person: PromptSearchPerson) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const nameText = norm(`${person.name} ${person.username}`);
  const roleText = norm(`${person.role} ${person.headline}`);
  const skillsText = norm(person.skills.join(' '));
  const companyText = norm(`${person.company} ${person.communities.join(' ')}`);
  const locationText = norm(person.location);
  const bioText = norm(`${person.bio} ${person.achievements.join(' ')}`);
  const fullText = `${nameText} ${roleText} ${skillsText} ${companyText} ${locationText} ${bioText}`;

  const tokenSet = new Set(tokenize(fullText));
  const stemSet = new Set(Array.from(tokenSet).map(stemToken));

  const roleStems = new Set(tokenize(roleText).map(stemToken));
  const skillStems = new Set(tokenize(skillsText).map(stemToken));
  const companyStems = new Set(tokenize(companyText).map(stemToken));
  const locationTokens = new Set(tokenize(locationText));
  const bioStems = new Set(tokenize(bioText).map(stemToken));

  return {
    nameText,
    roleText,
    skillsText,
    companyText,
    locationText,
    bioText,
    fullText,
    tokenSet,
    stemSet,
    roleStems,
    skillStems,
    companyStems,
    locationTokens,
    bioStems,
  };
}

function formatHighlightLabel(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 3) return trimmed.toUpperCase();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Deterministic natural-language query & ranking algorithm.
 * Scores candidates across weighted profile fields, IDF term rarity,
 * multi-word phrases, concept clusters, location aliases, and intent coverage.
 */
export function searchPeopleByPrompt(
  description: string,
  options: PeoplePromptSearchOptions = {}
): PromptMatchedPerson[] {
  const trimmed = description.trim();
  if (!trimmed) return [];

  const limit = options.limit ?? 8;
  const excludeSet = new Set(options.excludeIds || []);

  // Build candidate pool: scoped members if provided, otherwise full Cronium directory
  let pool: PromptSearchPerson[];
  if (options.scopedMembers && options.scopedMembers.length > 0) {
    const currentCanon = canonicalizeName(CURRENT_USER.name);
    pool = options.scopedMembers
      .filter(
        (m) =>
          m.id !== CURRENT_USER.id &&
          m.id !== 'user_jennies' &&
          canonicalizeName(m.name) !== currentCanon
      )
      .map((m) => serverMemberToPromptPerson(m));
  } else {
    pool = getAllCroniumPeople();
  }

  if (excludeSet.size > 0) {
    pool = pool.filter((p) => !excludeSet.has(p.id));
  }

  const intent = extractIntentTokens(trimmed);
  if (intent.rawTokens.length === 0 && intent.phrases.length === 0) {
    return [];
  }

  // Pre-build searchable docs & compute document frequencies for IDF weighting
  const docs = pool.map((person) => ({
    person,
    doc: buildSearchableDoc(person),
  }));

  const docCount = Math.max(docs.length, 1);
  const stemDf = new Map<string, number>();

  for (const { doc } of docs) {
    for (const s of intent.stemmedTokens) {
      if (doc.stemSet.has(s)) {
        stemDf.set(s, (stemDf.get(s) || 0) + 1);
      }
    }
  }

  const getIdf = (stem: string) => {
    const df = stemDf.get(stem) || 0;
    return Math.min(2.6, Math.max(0.85, Math.log((docCount + 1) / (df + 1)) + 0.65));
  };

  const scored: Array<{
    person: PromptSearchPerson;
    rawScore: number;
    matchedTerms: string[];
    directHits: number;
    locationHit: string | null;
    matchedSkill: string | null;
  }> = [];

  for (const { person, doc } of docs) {
    let score = 0;
    let directHits = 0;
    const reasons: string[] = [];
    let locationHit: string | null = null;
    let matchedSkill: string | null = null;

    // 1. Multi-word phrase matches (highest precision signal)
    for (const phrase of intent.phrases) {
      if (doc.fullText.includes(phrase)) {
        score += 24;
        directHits += 1.5;
        reasons.push(formatHighlightLabel(phrase));
      }
    }

    // 2. Direct intent token matching across weighted fields
    for (const rawTok of intent.rawTokens) {
      const stem = stemToken(rawTok);
      const idf = getIdf(stem);
      let tokenMatched = false;

      if (doc.nameText.includes(rawTok) && rawTok.length >= 3) {
        score += 18;
        tokenMatched = true;
      }

      if (doc.skillStems.has(stem) || (rawTok.length >= 3 && doc.skillsText.includes(rawTok))) {
        score += 14 * idf;
        tokenMatched = true;
        // Find actual skill label for crisp UI display
        const exactSkill = person.skills.find(
          (sk) =>
            sk.toLowerCase().includes(rawTok) ||
            tokenize(sk).some((st) => stemToken(st) === stem)
        );
        if (exactSkill) {
          matchedSkill = matchedSkill || exactSkill;
          reasons.push(exactSkill);
        } else {
          reasons.push(formatHighlightLabel(rawTok));
        }
      }

      if (doc.roleStems.has(stem) || (rawTok.length >= 4 && doc.roleText.includes(rawTok))) {
        score += 13 * idf;
        tokenMatched = true;
        reasons.push(formatHighlightLabel(rawTok));
      }

      if (doc.companyStems.has(stem) || (rawTok.length >= 4 && doc.companyText.includes(rawTok))) {
        score += 10 * idf;
        tokenMatched = true;
        reasons.push(formatHighlightLabel(rawTok));
      }

      if (doc.bioStems.has(stem) || (rawTok.length >= 4 && doc.bioText.includes(rawTok))) {
        score += 8.5 * idf;
        tokenMatched = true;
        reasons.push(formatHighlightLabel(rawTok));
      }

      // Prefix fallback for partial words (e.g. "robo" -> "robotics")
      if (!tokenMatched && rawTok.length >= 4) {
        for (const docTok of doc.tokenSet) {
          if (docTok.startsWith(rawTok)) {
            score += 7 * idf;
            tokenMatched = true;
            reasons.push(formatHighlightLabel(docTok));
            break;
          }
        }
      }

      if (tokenMatched) {
        directHits += 1;
      }
    }

    // 3. Location / city alias boost
    if (intent.locationTerms.size > 0 && doc.locationText) {
      for (const locTerm of intent.locationTerms) {
        if (doc.locationText.includes(locTerm)) {
          score += 17;
          directHits += 1;
          locationHit = person.location.split(',')[0].trim();
          reasons.unshift(locationHit);
          break;
        }
      }
    }

    // 4. Semantic concept expansion (so "coder" finds "systems engineer", "outdoorsy" finds "alpine hiking", etc.)
    let expansionScore = 0;
    let expansionCount = 0;
    for (const [expTerm] of intent.expandedTerms.entries()) {
      const expStem = stemToken(expTerm);
      if (doc.skillStems.has(expStem)) {
        expansionScore += 4.5;
        expansionCount += 1;
        const matchedSk = person.skills.find((sk) =>
          tokenize(sk).some((st) => stemToken(st) === expStem)
        );
        if (matchedSk && reasons.length < 4) reasons.push(matchedSk);
      } else if (doc.roleStems.has(expStem)) {
        expansionScore += 4.0;
        expansionCount += 1;
      } else if (doc.bioStems.has(expStem) || doc.companyStems.has(expStem)) {
        expansionScore += 2.6;
        expansionCount += 1;
      }
      if (expansionCount >= 5) break;
    }
    score += Math.min(expansionScore, 19);

    if (score <= 0) continue;

    // 5. Intent coverage multiplier (heavily rewards matching MULTIPLE parts of the user's description)
    const intentUnitCount = Math.max(intent.rawTokens.length, 1);
    const coverageRatio = Math.min(1, directHits / intentUnitCount);
    score *= 1 + coverageRatio * 0.45;

    // Subtle tie-breakers for active & connectable peers
    if (person.status === 'online') score += 0.9;
    if (person.verified) score += 0.5;
    if (person.openToConnect) score += 0.35;

    const uniqueReasons = Array.from(
      new Map(
        reasons
          .filter(Boolean)
          .map((r) => [r.toLowerCase(), r])
      ).values()
    ).slice(0, 3);

    scored.push({
      person,
      rawScore: score,
      matchedTerms: uniqueReasons,
      directHits,
      locationHit,
      matchedSkill,
    });
  }

  scored.sort((a, b) => b.rawScore - a.rawScore);

  const top = scored.slice(0, limit);
  if (top.length === 0) return [];

  const maxScore = top[0].rawScore;

  return top.map((item, idx) => {
    // Normalize relevance percentage gracefully between 68% and 98%
    const relative = maxScore > 0 ? item.rawScore / maxScore : 0.7;
    const strengthBonus = Math.min(10, item.directHits * 3.2);
    const rawPct = Math.round(66 + relative * 24 + strengthBonus - Math.min(18, idx * 0.45));
    const matchPercent = Math.max(64, Math.min(98, rawPct));

    // Craft a concise, readable match summary
    let matchSummary = '';
    if (item.matchedTerms.length >= 2) {
      matchSummary = `Matches ${item.matchedTerms.slice(0, 2).join(' & ')}`;
    } else if (item.matchedTerms.length === 1) {
      matchSummary = `Strong fit for ${item.matchedTerms[0]}`;
    } else if (item.person.skills.length > 0) {
      matchSummary = `Related background in ${item.person.skills[0]}`;
    } else {
      matchSummary = `${item.person.role} at ${item.person.company}`;
    }

    return {
      person: item.person,
      score: item.rawScore,
      matchPercent,
      matchedTerms:
        item.matchedTerms.length > 0
          ? item.matchedTerms
          : item.person.skills.slice(0, 2),
      matchSummary,
    };
  });
}

const FALLBACK_INTEREST_TAGS: string[] = [
  'Photography',
  'Hiking',
  'Bouldering',
  'Coffee',
  'Reading',
  'Chess',
  'Cycling',
  'Cooking',
  'Stargazing',
  'Vinyl Collecting',
  'Running',
  'Board Games',
  'Sketching',
  'Podcasting',
  '3D Printing',
  'Travel',
  'Film',
  'Music',
  'Gardening',
  'Surfing',
  'Woodworking',
  'Camping',
  'Baking',
  'Tennis',
];

function hashPersonKey(id: string, name: string): number {
  const key = `${id}::${name}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Computes a deterministic baseline match percentage (78%–97%) for a person
 * so Members and pre-search profile cards consistently display a match percentage.
 */
export function computeBaselineMatchPercent(
  id: string,
  name: string,
  sharedCount = 3
): number {
  const hash = hashPersonKey(id, name);
  const sharedBonus = Math.min(8, Math.max(0, sharedCount - 2) * 2);
  return Math.min(97, 78 + (hash % 13) + sharedBonus);
}

/**
 * Returns 4–8 unique interest/skill tags (3 visible + 1..5 overflow) so the
 * "+N" overflow pill consistently varies between +1 and +5 and never exceeds 5.
 */
export function getNormalizedInterestTags(
  id: string,
  name: string,
  rawSkills: string[],
  fallbackTerms: string[] = []
): string[] {
  const hash = hashPersonKey(id, name);
  const extraCount = 1 + (hash % 5); // strictly varies between 1 and 5
  const targetTotal = 3 + extraCount;

  const unique: string[] = [];
  const seen = new Set<string>();
  const addItem = (label: string) => {
    const trimmed = (label || '').trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) return;
    seen.add(lower);
    unique.push(trimmed);
  };

  (rawSkills || []).forEach(addItem);
  if (unique.length === 0) {
    fallbackTerms.forEach(addItem);
  }

  let offset = 0;
  while (unique.length < targetTotal && offset < FALLBACK_INTEREST_TAGS.length) {
    const candidate =
      FALLBACK_INTEREST_TAGS[(hash + offset * 5) % FALLBACK_INTEREST_TAGS.length];
    addItem(candidate);
    offset++;
  }

  return unique.slice(0, targetTotal);
}

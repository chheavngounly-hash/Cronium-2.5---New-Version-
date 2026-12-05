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
    focusNoun: 'multi-node GPU training',
    artifact: 'Triton kernel patch',
    toolA: 'PyTorch FSDP-2',
    toolB: 'NCCL all-reduce',
    metric: '91.8% MFU',
    challenge: 'KV-cache memory fragmentation',
    meetupSpot: 'systems benchmark night',
    emojis: ['⚡', '🖥️', '🔥', '📐', '💾', '🚀'],
  },
  ml: {
    focusNoun: 'applied model evaluation',
    artifact: 'retrieval eval harness',
    toolA: 'PyTorch Lightning',
    toolB: 'LoRA fine-tuning',
    metric: '+6.4% pass@1 recall',
    challenge: 'silent distribution drift in eval sets',
    meetupSpot: 'paper reading & eval roundtable',
    emojis: ['🧠', '📊', '⚡', '🔬', '🎯', '🚀'],
  },
  startup: {
    focusNoun: 'early-stage shipping',
    artifact: 'customer onboarding flow',
    toolA: 'design partner interviews',
    toolB: 'weekly ship logs',
    metric: '38% week-4 retention lift',
    challenge: 'cutting scope before launch Friday',
    meetupSpot: 'founder demo & pitch teardown',
    emojis: ['🚀', '💡', '📈', '🛠️', '🎯', '🥂'],
  },
  robotics: {
    focusNoun: 'embodied perception & control',
    artifact: 'ROS2 Nav2 trajectory node',
    toolA: 'Isaac Sim',
    toolB: 'CAN-bus motor firmware',
    metric: '1.2ms closed-loop jitter',
    challenge: 'sim-to-real friction mismatch on tile floors',
    meetupSpot: 'hardware bench & test arena night',
    emojis: ['🤖', '⚙️', '🛠️', '📡', '🔋', '🚀'],
  },
  space: {
    focusNoun: 'orbital mission engineering',
    artifact: 'CubeSat attitude-control simulation',
    toolA: 'GMAT trajectory solver',
    toolB: 'S-band telemetry decoder',
    metric: '0.04° pointing accuracy',
    challenge: 'thermal cycling across LEO eclipse passes',
    meetupSpot: 'dark-sky telescope & telemetry night',
    emojis: ['🛰️', '🚀', '🌌', '🔭', '☄️', '✨'],
  },
  art: {
    focusNoun: 'visual craft & shaders',
    artifact: 'procedural WebGL study',
    toolA: 'Blender geometry nodes',
    toolB: 'GLSL fragment shaders',
    metric: 'locked 60 FPS at 4K',
    challenge: 'balancing rim lighting with subtle film grain',
    meetupSpot: 'sketch walk & shader critique circle',
    emojis: ['🎨', '✨', '🌀', '📐', '📷', '🔥'],
  },
  physics: {
    focusNoun: 'quantum & condensed-matter theory',
    artifact: 'Hamiltonian solver notebook',
    toolA: 'Julia tensor networks',
    toolB: 'Qiskit pulse calibration',
    metric: '10^-11 ground-state convergence',
    challenge: 'suppressing quasiparticle leakage at low temp',
    meetupSpot: 'preprint seminar & blackboard hangout',
    emojis: ['⚛️', '🔬', '📐', '🧪', '🌌', '💡'],
  },
  music: {
    focusNoun: 'sound design & mixing',
    artifact: 'modular patch stem bounce',
    toolA: 'Ableton Live 12',
    toolB: 'Eurorack granular delay',
    metric: '-9.2 LUFS with clean transient punch',
    challenge: 'carving sub-bass headroom below 70 Hz',
    meetupSpot: 'listening room & synth jam session',
    emojis: ['🎧', '🎹', '🔊', '🎛️', '🎵', '✨'],
  },
  travel: {
    focusNoun: 'alpine trekking & routecraft',
    artifact: 'GPX ridge traverse log',
    toolA: 'CalTopo topo layers',
    toolB: 'ultralight bivouac kit',
    metric: '2,100m vertical gain over 19 km',
    challenge: 'timing snowmelt stream crossings before noon',
    meetupSpot: 'dawn trailhead carpool & coffee',
    emojis: ['🏔️', '🥾', '🗺️', '🌄', '⛺', '🌲'],
  },
  greentech: {
    focusNoun: 'clean energy & microgrids',
    artifact: 'solar-plus-storage dispatch model',
    toolA: 'LFP battery telemetry',
    toolB: 'grid-forming inverters',
    metric: '24% peak-shaving cost reduction',
    challenge: 'forecasting cloud-transient irradiance dips',
    meetupSpot: 'climate hardware field tour',
    emojis: ['🌱', '☀️', '🔋', '⚡', '🌍', '💡'],
  },
  gaming: {
    focusNoun: 'competitive play & engine craft',
    artifact: 'rollback netcode replay clip',
    toolA: 'Unreal Engine 5 profiler',
    toolB: 'custom aim/frame telemetry',
    metric: 'sub-9ms input-to-photon latency',
    challenge: 'fixing micro-stutters during particle-heavy fights',
    meetupSpot: 'late-night LAN & co-op raid night',
    emojis: ['🎮', '🕹️', '🏆', '⚡', '🔥', '👾'],
  },
  chess: {
    focusNoun: 'positional chess & calculation',
    artifact: 'annotated endgame study',
    toolA: 'Lichess opening tree',
    toolB: 'Stockfish NNUE depth-34 line',
    metric: '+1.85 positional edge out of move 16',
    challenge: 'converting opposite-colored bishop endgames under time trouble',
    meetupSpot: 'OTB blitz & post-mortem club night',
    emojis: ['♟️', '👑', '🧠', '⏱️', '🏆', '💡'],
  },
  culinary: {
    focusNoun: 'fermentation & kitchen technique',
    artifact: '78% hydration sourdough crumb test',
    toolA: 'digital probe thermometer',
    toolB: 'koji lacto-fermentation jar',
    metric: '4.1 pH tangy flavor balance',
    challenge: 'keeping oven spring high without scorching the crust',
    meetupSpot: 'tasting potluck & spice market walk',
    emojis: ['🍳', '🍞', '🔥', '🌿', '🍜', '✨'],
  },
  biotech: {
    focusNoun: 'computational biology & lab ops',
    artifact: 'protein binder folding run',
    toolA: 'ESM-3 structure embeddings',
    toolB: 'Opentrons pipetting protocol',
    metric: '0.89 pLDDT backbone confidence',
    challenge: 'reducing reagent dead-volume in 384-well plates',
    meetupSpot: 'bio-design journal club',
    emojis: ['🧬', '🔬', '🧪', '📊', '💡', '✨'],
  },
  security: {
    focusNoun: 'applied cryptography & hardening',
    artifact: 'eBPF syscall anomaly policy',
    toolA: 'Rust memory-safe parser',
    toolB: 'cargo-fuzz differential harness',
    metric: '0 critical findings across 4M fuzz inputs',
    challenge: 'verifying constant-time scalar multiplication on ARM64',
    meetupSpot: 'CTF tabletop & threat-modeling night',
    emojis: ['🛡️', '🔐', '🔍', '⚡', '💻', '✅'],
  },
  systems: {
    focusNoun: 'high-throughput OSS infrastructure',
    artifact: 'lock-free ring buffer benchmark',
    toolA: 'io_uring async I/O',
    toolB: 'flamegraph perf profiler',
    metric: '1.4M ops/sec at P99 < 420µs',
    challenge: 'eliminating false sharing across NUMA cache lines',
    meetupSpot: 'systems hacking & kernel profiling night',
    emojis: ['⚙️', '⚡', '💻', '📊', '🛠️', '🚀'],
  },
  dynamic: {
    focusNoun: 'hands-on craft & exploration',
    artifact: 'working field prototype',
    toolA: 'open community toolkit',
    toolB: 'reproducible workflow notes',
    metric: '2.6x faster iteration cycle',
    challenge: 'catching subtle edge cases before sharing with the group',
    meetupSpot: 'local community coffee & show-and-tell',
    emojis: ['✨', '💡', '🛠️', '🚀', '🤝', '🎯'],
  },
};

const REGIONAL_CITIES = [
  { city: 'San Francisco', spot: 'South Park', flag: '🌉' },
  { city: 'London', spot: 'Shoreditch', flag: '🇬🇧' },
  { city: 'Tokyo', spot: 'Shibuya', flag: '🗼' },
  { city: 'Berlin', spot: 'Kreuzberg', flag: '🇩🇪' },
  { city: 'New York', spot: 'DUMBO Brooklyn', flag: '🗽' },
  { city: 'Zurich', spot: 'Zurich West', flag: '🇨🇭' },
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

  // Enforce strict global non-repetition across ALL servers & channels while preserving topic alignment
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
 * If another server already claimed a line from a shared domain bank, synthesizes a fresh,
 * deeply topic-aligned message anchored directly to this server's name, tags, and channel.
 */
function claimGloballyUniqueTopicLine(
  candidate: string,
  community: Community,
  channel: CommunityChannel,
  domain: DomainKey | 'dynamic',
  section: SectionKey,
  primaryTopic: string,
  secondaryTopic: string,
  tertiaryTopic: string,
  getMember: (idx: number) => ServerMember,
  idx: number,
  seed: number
): string {
  const fp = normalizeFingerprint(candidate);
  if (!claimedDialogueFingerprints.has(fp)) {
    claimedDialogueFingerprints.add(fp);
    return candidate;
  }

  const vocab = DOMAIN_VOCAB[domain];
  const peerFirst = getMember((idx + 2) % 6)?.name.split(' ')[0] || 'Alex';
  const chLabel = `#${channel.name}`;
  const commName = community.name;
  const cityPick = REGIONAL_CITIES[(seed + idx * 3) % REGIONAL_CITIES.length];
  const weekNum = 4 + ((seed + idx) % 19);
  const pctGain = 14 + ((seed + idx * 7) % 41);

  const sectionGenerators: Record<SectionKey, (() => string)[]> = {
    general: [
      () => `Welcome to ${chLabel} inside ${commName}! Folks here are comparing real-world notes on ${primaryTopic}, ${secondaryTopic}, and ${vocab.focusNoun}.`,
      () => `Quick temperature check for ${commName}: has anyone paired ${vocab.toolA} with ${primaryTopic} workflows to cut down ${vocab.challenge}?`,
      () => `@${peerFirst} that point on ${secondaryTopic} resonates — once we tightened our ${vocab.artifact} loop, we saw a ${pctGain}% cleaner signal.`,
      () => `Spent the morning stress-testing ${primaryTopic} setups for ${commName}. Moving our core config onto ${vocab.toolB} removed almost all edge-case drift.`,
      () => `Curious how other ${commName} builders handle ${tertiaryTopic} trade-offs when ${vocab.challenge} starts creeping in under real workloads?`,
      () => `In our group's sprint #${weekNum} on ${primaryTopic}, switching from ad-hoc scripts to ${vocab.toolA} saved nearly two evenings of debugging.`,
      () => `Love how specific the discussions in ${chLabel} stay — comparing actual ${vocab.metric} numbers beats vague theory every single time.`,
      () => `Anyone else exploring how ${secondaryTopic} intersects with ${tertiaryTopic} right now? Happy to compare notes with fellow ${commName} regulars.`,
      () => `Just wrapped an experiment for ${primaryTopic}: tuning ${vocab.toolB} gave us ${pctGain}% more consistency without adding extra overhead.`,
      () => `One lesson from this week's ${commName} thread: verify your ${vocab.artifact} assumptions early before scaling ${secondaryTopic}.`,
      () => `Shoutout to @${peerFirst} for flagging that ${vocab.challenge} gotcha in ${chLabel} — saved our entire weekend build!`,
      () => `Before we head into tomorrow's ${commName} sync, drop any open questions about ${primaryTopic} or ${vocab.toolA} right here.`,
    ],
    showcase: [
      () => `Welcome to ${chLabel} in ${commName}! Share your latest ${primaryTopic} builds, ${vocab.artifact} demos, and honest before/after metrics.`,
      () => `Sharing build #${weekNum} for ${commName}: a ${primaryTopic} prototype powered by ${vocab.toolA} that hit ${vocab.metric} on its first full run!`,
      () => `@${peerFirst} the polish on that ${secondaryTopic} demo is unreal — how did you keep ${vocab.challenge} under control?`,
      () => `Just published my weekend ${tertiaryTopic} experiment for ${commName}: trimmed latency by ${pctGain}% after refactoring around ${vocab.toolB}.`,
      () => `Live walkthrough from our ${primaryTopic} bench: stress-tested the ${vocab.artifact} for 12 straight hours with zero regressions.`,
      () => `Feedback welcome in ${chLabel}! Comparing two ${secondaryTopic} approaches side-by-side — variant B outperformed by ${pctGain}% on our test rig.`,
      () => `Finally wrapped v0.${weekNum} of our open ${commName} starter demo for ${primaryTopic}. Screenshots and reproduction steps are pinned above!`,
      () => `Tested @${peerFirst}'s ${vocab.artifact} locally — worked on the first run and immediately exposed a hidden bottleneck in our ${tertiaryTopic} flow.`,
      () => `Mini milestone for ${commName}: our ${primaryTopic} sandbox crossed ${120 + ((seed + idx * 13) % 240)} community test runs with rock-solid telemetry.`,
      () => `Next up for ${chLabel}: pairing ${vocab.toolA} with ${vocab.toolB} to push ${secondaryTopic} reliability even further.`,
    ],
    resources: [
      () => `${commName} ${chLabel} archive: pinned ${primaryTopic} references, ${vocab.toolA} templates, and peer-tested guides for ${secondaryTopic}.`,
      () => `Added a step-by-step ${primaryTopic} checklist for ${commName} members — covers ${vocab.toolA}, ${vocab.toolB}, and avoiding ${vocab.challenge}.`,
      () => `Bookmarking this deep-dive notes deck on ${secondaryTopic} & ${tertiaryTopic}: the diagnostic table in section 3 is gold.`,
      () => `Just pushed a clean ${vocab.artifact} starter template tailored for ${commName} newcomers so setup takes under 3 minutes.`,
      () => `@${peerFirst} thanks for curating that ${primaryTopic} benchmark sheet! Comparing ${vocab.metric} across setups clarified our next decision.`,
      () => `For anyone debugging ${vocab.challenge} in ${primaryTopic}, pinned a concise troubleshooting matrix right at the top of ${chLabel}.`,
      () => `Compiled ${5 + (idx % 6)} high-signal papers and hands-on walkthroughs on ${secondaryTopic} specifically vetted by ${commName} members.`,
      () => `Quick tip for ${commName} folks using ${vocab.toolB}: enable deterministic seed logging early so others in ${chLabel} can reproduce your results.`,
      () => `Drop any underrated ${tertiaryTopic} books, repos, or field notes below so we can keep the ${commName} vault sharp!`,
    ],
    local: [
      () => `Welcome to ${chLabel} for ${commName}! Meet fellow ${primaryTopic} enthusiasts in your city for coffee, demos, and ${vocab.meetupSpot}s.`,
      () => `${cityPick.flag} ${cityPick.city} ${commName} chapter: hosting a casual ${vocab.meetupSpot} near ${cityPick.spot} this Thursday at 6:30 PM!`,
      () => `Count me in for ${cityPick.city}, @${peerFirst}! I'll bring my ${primaryTopic} ${vocab.artifact} to compare notes in person.`,
      () => `Any ${commName} members around ${REGIONAL_CITIES[(seed + idx * 5 + 1) % REGIONAL_CITIES.length].city} free for a Saturday morning ${secondaryTopic} coffee & co-work?`,
      () => `Just wrapped a great ${REGIONAL_CITIES[(seed + idx * 5 + 2) % REGIONAL_CITIES.length].city} meetup — ${6 + (idx % 9)} of us geeked out over ${primaryTopic} and ${vocab.toolA} for three hours!`,
      () => `${REGIONAL_CITIES[(seed + idx * 5 + 3) % REGIONAL_CITIES.length].flag} ${REGIONAL_CITIES[(seed + idx * 5 + 3) % REGIONAL_CITIES.length].city} folks in ${commName}: planning a weekend ${tertiaryTopic} hangout near ${REGIONAL_CITIES[(seed + idx * 5 + 3) % REGIONAL_CITIES.length].spot}. DM to join!`,
      () => `If you're traveling through ${cityPick.city} this month, ping our ${commName} local crew — always happy to grab espresso and talk ${primaryTopic}.`,
      () => `What city are you joining ${commName} from today? Say hello in ${chLabel} and link up with nearby ${secondaryTopic} peers!`,
    ],
  };

  const pool = sectionGenerators[section];
  for (let attempt = 0; attempt < pool.length; attempt++) {
    const generated = pool[(seed + idx + attempt) % pool.length]();
    const genFp = normalizeFingerprint(generated);
    if (!claimedDialogueFingerprints.has(genFp)) {
      claimedDialogueFingerprints.add(genFp);
      return generated;
    }
  }

  // Final deterministic tie-breaker guaranteed unique for this exact server+channel+slot
  const finalUnique = `${commName} (${chLabel}) note on ${primaryTopic}: testing a fresh ${vocab.artifact} angle with ${vocab.toolA} cut ${vocab.challenge} by ${pctGain}% in sprint #${weekNum}.`;
  claimedDialogueFingerprints.add(normalizeFingerprint(finalUnique));
  return finalUnique;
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
  const chTag = `#${channelName}`;
  const m1 = getMember(1)?.name.split(' ')[0] || 'Alex';
  const m2 = getMember(2)?.name.split(' ')[0] || 'Maya';

  // 1. DEEP LEARNING SYSTEMS
  if (domain === 'deeplearning') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! This room is dedicated to multi-node training clusters, custom CUDA/Triton kernels, distributed parallelism, and inference engine scaling.`, minutesAgo: 1440, reactions: [{ emoji: '⚡', count: 14 }, { emoji: '🖥️', count: 9 }] },
        { senderIdx: 1, text: `Just finished scaling our PyTorch 2.5 FSDP training run to 512 H100 SXM5 GPUs. We hit 91.4% MFU across all nodes!`, minutesAgo: 1380, reactions: [{ emoji: '🔥', count: 12 }, { emoji: '🚀', count: 8 }] },
        { senderIdx: 2, text: `91.4% MFU is remarkable! Did you overlap all-gather collective communications with GEMM forward computations?`, minutesAgo: 1320 },
        { senderIdx: 1, text: `Yes, we enabled torch.compile with custom stream assignment so backward reduce-scatter overlaps cleanly with the gradient calculation.`, minutesAgo: 1260, reactions: [{ emoji: '💡', count: 8 }] },
        { senderIdx: 3, text: `What InfiniBand topology are you running? NDR 400Gbps with fat-tree rail-optimized switches?`, minutesAgo: 1190 },
        { senderIdx: 4, text: `We are running 8x NDR NICs per server node with dual-rail fat-tree routing. Eliminating leaf switch oversubscription made NCCL ring all-reduce rock steady.`, minutesAgo: 1110, reactions: [{ emoji: '🌐', count: 6 }] },
        { senderIdx: 5, text: `Has anyone benchmarked FP8 GEMM kernels on Blackwell B200 compared to Hopper? Tensor core throughput is supposed to double.`, minutesAgo: 1030, reactions: [{ emoji: '📈', count: 7 }] },
        { senderIdx: 0, text: `Early lab runs show Blackwell FP8 matrix engines sustaining 1.95x speedups on 4096-dim feedforward projections with dynamic per-tensor scaling.`, minutesAgo: 950, reactions: [{ emoji: '🤯', count: 10 }] },
        { senderIdx: 2, text: `How are teams handling asynchronous checkpoint saving for trillion-token runs without stalling compute cycles?`, minutesAgo: 870 },
        { senderIdx: 3, text: `We implemented async non-blocking checkpoint offloading to node-local NVMe-oF arrays: checkpointing a 70B model takes only 380ms of GPU lock time.`, minutesAgo: 790, reactions: [{ emoji: '💾', count: 7 }] },
        { senderIdx: 4, text: `Are people standardizing on Megatron-LM or DeepSpeed for pipeline parallelism when sequence lengths exceed 64k?`, minutesAgo: 710 },
        { senderIdx: 1, text: `Megatron-Core 3D parallelism (Tensor + Sequence + Pipeline) gives much cleaner bubble scheduling with 1F1B.`, minutesAgo: 630, reactions: [{ emoji: '📐', count: 6 }] },
        { senderIdx: 5, text: `We just rewrote our cross-entropy loss in Triton: saved 4.2GB of VRAM per GPU by avoiding full logits materialization in HBM.`, minutesAgo: 550, reactions: [{ emoji: '⚡', count: 9 }] },
        { senderIdx: 0, text: `Avoiding logits materialization in high-vocab tokenizers is huge. Did you use online softmax normalization?`, minutesAgo: 470 },
        { senderIdx: 5, text: `Exactly! Online softmax accumulation in SRAM registers before writing the single scalar loss back to global memory.`, minutesAgo: 390, reactions: [{ emoji: '🎯', count: 8 }] },
        { senderIdx: 2, text: `Anyone profiling RoCE v2 vs InfiniBand for multi-node clusters in cloud deployments?`, minutesAgo: 310 },
        { senderIdx: 3, text: `RoCE v2 works well if you strictly tune PFC and ECN thresholds on your spine switches; otherwise packet drops trigger head-of-line blocking.`, minutesAgo: 240, reactions: [{ emoji: '🛡️', count: 5 }] },
        { senderIdx: 4, text: `For inference: we benchmarked TensorRT-LLM against vLLM on 8x L40S GPUs. Chunked prefill cut our P99 time-to-first-token by 60%.`, minutesAgo: 170, reactions: [{ emoji: '🏎️', count: 7 }] },
        { senderIdx: 1, text: `Chunked prefill is essential when serving live interactive chat streams alongside long-context document ingestion.`, minutesAgo: 110, reactions: [{ emoji: '🤝', count: 6 }] },
        { senderIdx: 2, text: `What thermal throttling levels are you seeing under continuous 700W TDP on SXM5 sockets?`, minutesAgo: 70 },
        { senderIdx: 0, text: `With closed-loop liquid cooling manifolds, GPU hotspot temps stay locked under 68°C even during 48-hour matrix GEMM burns.`, minutesAgo: 40, reactions: [{ emoji: '❄️', count: 9 }] },
        { senderIdx: 3, text: `Dropping our latest cluster performance graphs for ${commName} into the showcase channel right now!`, minutesAgo: 12, reactions: [{ emoji: '🚀', count: 6 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Drop your cluster benchmarks, custom Triton/CUDA kernels, and inference throughput wins here.`, minutesAgo: 1440, reactions: [{ emoji: '🚀', count: 12 }] },
        { senderIdx: 1, text: `Showcasing our 1,024-H100 cluster benchmark: trained a 40B dense transformer with Megatron-Core across 128 nodes at 92.1% weak scaling efficiency!`, minutesAgo: 1370, reactions: [{ emoji: '🏆', count: 15 }, { emoji: '🔥', count: 9 }] },
        { senderIdx: 2, text: `Incredible weak scaling! Did you hit any silent data corruption or single-bit ECC faults during the multi-day run?`, minutesAgo: 1290 },
        { senderIdx: 1, text: `Our health-check daemon caught 2 transient memory ECC flips on node 47; automatic checkpoint rollback resumed within 90 seconds.`, minutesAgo: 1210, reactions: [{ emoji: '🛡️', count: 7 }] },
        { senderIdx: 3, text: `Open-sourced our Triton FlashAttention-3 kernel with FP8 accumulation: sustains 1,180 TFLOPs per H100!`, minutesAgo: 1120, reactions: [{ emoji: '⚡', count: 11 }, { emoji: '⭐', count: 8 }] },
        { senderIdx: 4, text: `Cloned your repo and ran pytest on our DGX node — numerically exact against PyTorch reference with a 2.1x speedup!`, minutesAgo: 1040, reactions: [{ emoji: '👏', count: 6 }] },
        { senderIdx: 5, text: `Demoing our heterogeneous GPU scheduler: dynamically balances microbatch sizes across mixed A100 and H100 pools.`, minutesAgo: 960, reactions: [{ emoji: '📊', count: 7 }] },
        { senderIdx: 0, text: `The live Grafana dashboard tracking NCCL bus bandwidth per switch port is crisp. Pinned!`, minutesAgo: 880, reactions: [{ emoji: '📌', count: 5 }] },
        { senderIdx: 2, text: `Released our distributed checkpoint sharding tool: splits 70B+ parameter tensors into zero-copy safetensors chunks.`, minutesAgo: 790, reactions: [{ emoji: '💾', count: 8 }] },
        { senderIdx: 3, text: `Benchmarking vLLM with speculative decoding on 2x H100: hit 2,800 tokens/sec throughput for our production gateway.`, minutesAgo: 700, reactions: [{ emoji: '🏎️', count: 9 }] },
        { senderIdx: 4, text: `Showcasing our CUDA kernel for block-sparse rotary embeddings: cuts kernel launch overhead from 42µs down to 8µs.`, minutesAgo: 610, reactions: [{ emoji: '⚙️', count: 8 }] },
        { senderIdx: 5, text: `What shared memory footprint did your block-sparse kernel need per streaming multiprocessor?`, minutesAgo: 520 },
        { senderIdx: 4, text: `Only 48KB per SM, leaving plenty of occupancy for concurrent warp scheduling across Hopper's 132 SMs!`, minutesAgo: 430, reactions: [{ emoji: '📐', count: 6 }] },
        { senderIdx: 1, text: `Open-sourced our Slurm pre-flight script that verifies every InfiniBand rail before allocating multi-node jobs.`, minutesAgo: 340, reactions: [{ emoji: '🛡️', count: 9 }] },
        { senderIdx: 2, text: `Uploaded our FP8 dynamic quantization calibration configs for Llama-3-70B — zero perplexity regression on WikiText-2!`, minutesAgo: 60, reactions: [{ emoji: '✨', count: 8 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag} Vault: Pinned kernel repos, NCCL tuning flags, cluster orchestration templates, and hardware specs.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 1, text: `Cheat sheet: Essential NCCL env vars for InfiniBand clusters (NCCL_IB_HCA, NCCL_IB_TC, NCCL_NET_GDR_LEVEL=5).`, minutesAgo: 1370, reactions: [{ emoji: '🛠️', count: 10 }] },
        { senderIdx: 2, text: `Paper breakdown: 'Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism' with annotated 3D parallel diagrams.`, minutesAgo: 1290, reactions: [{ emoji: '📄', count: 8 }] },
        { senderIdx: 3, text: `GitHub template for multi-node Slurm job submission with automated PyTorch Elastic rendezvous and watchdog restarts.`, minutesAgo: 1200, reactions: [{ emoji: '💻', count: 9 }] },
        { senderIdx: 4, text: `Hardware spec table: H100 vs H200 vs B200 SXM memory bandwidth, TDP, FP8 TFLOPs, and NVLink generations side by side.`, minutesAgo: 1110, reactions: [{ emoji: '📊', count: 11 }] },
        { senderIdx: 5, text: `Deep-dive post: 'Understanding Hopper TMA (Tensor Memory Accelerator) and Asynchronous Data Copies in CUDA C++.'`, minutesAgo: 1010, reactions: [{ emoji: '📖', count: 8 }] },
        { senderIdx: 0, text: `Guide to RoCE v2 DSCP-to-COS priority mapping and PFC watchdogs on ConnectX-6 / ConnectX-7 NICs.`, minutesAgo: 910, reactions: [{ emoji: '🌐', count: 7 }] },
        { senderIdx: 1, text: `Repo: PyTorch FSDP-2 mixed-precision recipes with activation checkpointing and selective CPU offload.`, minutesAgo: 820, reactions: [{ emoji: '⚡', count: 9 }] },
        { senderIdx: 2, text: `Reference notes on FlashAttention-3 warp-specialized ping-pong GEMMs and FP8 tensor core accumulation.`, minutesAgo: 710, reactions: [{ emoji: '📐', count: 8 }] },
        { senderIdx: 3, text: `Production Dockerfiles with pre-built CUDA 12.4, FlashAttention-3, vLLM, and PyTorch 2.5 multi-arch wheels.`, minutesAgo: 210, reactions: [{ emoji: '🐳', count: 9 }] },
        { senderIdx: 5, text: `If anyone has fresh benchmarks comparing CXL memory pooling for KV-cache expansion, drop links below!`, minutesAgo: 35, reactions: [{ emoji: '💬', count: 4 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Connect with GPU cluster architects and kernel engineers in your city.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 12 }] },
      { senderIdx: 1, text: `Bay Area Systems Cohort: informal GPU cluster & Triton kernel night at South Park in San Francisco this Thursday at 6:30 PM!`, minutesAgo: 1370, reactions: [{ emoji: '🌉', count: 11 }, { emoji: '☕', count: 8 }] },
      { senderIdx: 2, text: `I'll be there! Bringing thermal imaging plots from our 256-node liquid-cooled training rack.`, minutesAgo: 1290, reactions: [{ emoji: '🙌', count: 7 }] },
      { senderIdx: 3, text: `Seattle HPC Chapter: meeting at South Lake Union for coffee and a walkthrough of fast checkpoint recovery.`, minutesAgo: 1200, reactions: [{ emoji: '🌲', count: 8 }] },
      { senderIdx: 4, text: `Count me in for Seattle! Would love to compare Slurm multi-node allocation scripts.`, minutesAgo: 1110, reactions: [{ emoji: '👍', count: 6 }] },
      { senderIdx: 5, text: `Austin AI Silicon crew: co-working hack session on FPGA accelerator emulation next Tuesday evening.`, minutesAgo: 1020, reactions: [{ emoji: '🤠', count: 9 }] },
      { senderIdx: 0, text: `Zurich Systems Circle: ETH HPC datacenter tour and dinner on the 18th. DM to grab a spot!`, minutesAgo: 930, reactions: [{ emoji: '🇨🇭', count: 10 }] },
      { senderIdx: 1, text: `Tokyo AI Systems group: anyone going to HPC Asia in Akihabara next month? Let's organize a community dinner!`, minutesAgo: 840, reactions: [{ emoji: '🗼', count: 7 }] },
      { senderIdx: 3, text: `London Systems Engineers: pints and distributed training chats in Shoreditch this Friday evening.`, minutesAgo: 660, reactions: [{ emoji: '🇬🇧', count: 8 }] },
      { senderIdx: 4, text: `Boston / Cambridge group: ArXiv reading circle on distributed inference at MIT Stata Center Saturday afternoon.`, minutesAgo: 520, reactions: [{ emoji: '🏛️', count: 7 }] },
    ];
  }

  // 2. MACHINE LEARNING & APPLIED AI
  if (domain === 'ml') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Dive into ${primaryTopic}, model evaluation, RAG architecture, fine-tuning, and production ML engineering.`, minutesAgo: 1440, reactions: [{ emoji: '🧠', count: 14 }, { emoji: '⚡', count: 9 }] },
        { senderIdx: 1, text: `Just swapped our dense bi-encoder retriever for hybrid BM25 + ColBERT reranking — recall@10 on technical docs jumped from 74% to 89.2%!`, minutesAgo: 1380, reactions: [{ emoji: '📈', count: 13 }, { emoji: '🔥', count: 8 }] },
        { senderIdx: 2, text: `What latency hit did ColBERT add at P95? We are trying to keep total retrieval under 95ms.`, minutesAgo: 1310 },
        { senderIdx: 1, text: `Only +28ms on CPU after quantizing the token vectors to int8 and capping first-stage candidates to top-60.`, minutesAgo: 1240, reactions: [{ emoji: '💡', count: 9 }] },
        { senderIdx: 3, text: `Has anyone compared DPO vs GRPO for teaching smaller 7B models structured JSON tool-calling without hurting general reasoning?`, minutesAgo: 1160, reactions: [{ emoji: '🤔', count: 7 }] },
        { senderIdx: 4, text: `GRPO with deterministic schema + unit-test rewards crushed DPO in our evals — hallucinated parameter names dropped by 71%.`, minutesAgo: 1080, reactions: [{ emoji: '🎯', count: 11 }] },
        { senderIdx: 5, text: `Curious how folks here prevent benchmark contamination when curating synthetic fine-tuning datasets?`, minutesAgo: 990 },
        { senderIdx: 0, text: `We run 13-gram MinHash deduplication against every held-out eval suite plus semantic cosine filtering above 0.88.`, minutesAgo: 910, reactions: [{ emoji: '🛡️', count: 8 }] },
        { senderIdx: 2, text: `PSA for PyTorch 2.5 users: setting deterministic cuBLAS workspaces fixed a subtle gradient NaN we only saw on A10G instances.`, minutesAgo: 820, reactions: [{ emoji: '🙏', count: 10 }] },
        { senderIdx: 3, text: `Anyone experimenting with Matryoshka embeddings to shrink vector DB RAM bills by 4x?`, minutesAgo: 730 },
        { senderIdx: 4, text: `Truncating from 1536d down to 384d lost less than 0.6% nDCG@10 on our domain corpus while cutting memory by 75%!`, minutesAgo: 640, reactions: [{ emoji: '⚡', count: 9 }] },
        { senderIdx: 5, text: `How often are teams refreshing golden human-labeled eval sets for live LLM agents?`, minutesAgo: 540 },
        { senderIdx: 1, text: `We sample 50 real production edge failures every Monday and promote the trickiest 15 into our permanent regression harness.`, minutesAgo: 450, reactions: [{ emoji: '✅', count: 8 }] },
        { senderIdx: 0, text: `That weekly failure-harvesting cadence is honestly the highest-ROI habit in applied ML.`, minutesAgo: 350, reactions: [{ emoji: '💯', count: 11 }] },
        { senderIdx: 2, text: `Testing Qwen2.5-14B quantized to Q4_K_M on a laptop M3 Max — getting 46 tokens/sec locally for offline coding workflows!`, minutesAgo: 210, reactions: [{ emoji: '💻', count: 9 }] },
        { senderIdx: 3, text: `What ${primaryTopic} bottlenecks is everyone debugging this week in ${commName}? Drop your eval plots!`, minutesAgo: 45, reactions: [{ emoji: '🚀', count: 7 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share your trained checkpoints, eval dashboards, RAG pipelines, and ML prototypes.`, minutesAgo: 1440, reactions: [{ emoji: '🚀', count: 13 }] },
        { senderIdx: 1, text: `Showcasing my compact 1.5B domain classifier distilled from a 70B teacher: 96.8% F1 at 4ms inference on a single T4 GPU!`, minutesAgo: 1360, reactions: [{ emoji: '🏆', count: 14 }, { emoji: '⚡', count: 9 }] },
        { senderIdx: 2, text: `4ms latency at 96.8% F1 is wild @${m1}! Did you use soft logit KL-divergence loss or hard pseudo-labels?`, minutesAgo: 1280 },
        { senderIdx: 1, text: `Temperature-scaled KL divergence (T=2.5) blended 70/30 with hard ground-truth cross-entropy — way smoother calibration.`, minutesAgo: 1200, reactions: [{ emoji: '💡', count: 8 }] },
        { senderIdx: 3, text: `Built an open-source prompt & retrieval diff viewer that highlights exactly which retrieved chunk shifted the model's answer.`, minutesAgo: 1110, reactions: [{ emoji: '🔍', count: 12 }] },
        { senderIdx: 4, text: `Demoing our audio-to-structured-notes Whisper-Turbo pipeline: processes a 60-minute lecture in 19 seconds locally.`, minutesAgo: 1010, reactions: [{ emoji: '🎙️', count: 10 }] },
        { senderIdx: 5, text: `Trained a tiny tabular gradient-boosted + neural ensemble for bike-share demand prediction — beat our previous RMSE by 18%!`, minutesAgo: 900, reactions: [{ emoji: '📊', count: 8 }] },
        { senderIdx: 0, text: `Uploaded an interactive UMAP embedding explorer for visualizing cluster drift across 500k customer support tickets.`, minutesAgo: 760, reactions: [{ emoji: '🌌', count: 9 }] },
        { senderIdx: 2, text: `Just open-sourced our synthetic math-word-problem verifier built with SymPy: filters out 100% of flawed reasoning traces before SFT.`, minutesAgo: 610, reactions: [{ emoji: '✅', count: 11 }] },
        { senderIdx: 3, text: `Running real-time pose estimation at 120 FPS in WebGPU via ONNX Runtime Web — zero backend GPU cost!`, minutesAgo: 420, reactions: [{ emoji: '🔥', count: 12 }] },
        { senderIdx: 4, text: `Incredible wave of lean, fast ML builds in ${commName} this week. Keep sharing notebooks and eval curves!`, minutesAgo: 90, reactions: [{ emoji: '👏', count: 9 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag} Library: Curated ML papers, reproducible PyTorch recipes, evaluation suites, and dataset links.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 13 }] },
        { senderIdx: 1, text: `Pinned our clean LoRA / QLoRA hyperparameter guide: rank selection, learning-rate warmup schedules, and target linear projections.`, minutesAgo: 1360, reactions: [{ emoji: '📌', count: 11 }] },
        { senderIdx: 2, text: `Must-read paper notes: 'Evaluating Retrieval-Augmented Generation Beyond Exact Match' — great breakdown of faithfulness vs completeness.`, minutesAgo: 1260, reactions: [{ emoji: '📄', count: 9 }] },
        { senderIdx: 3, text: `Minimal Python template for running bootstrapped confidence intervals on your model A/B evals so you don't chase noise.`, minutesAgo: 1140, reactions: [{ emoji: '📊', count: 10 }] },
        { senderIdx: 4, text: `Curated list of clean, permissively licensed datasets for instruction tuning, code reasoning, and multimodal grounding.`, minutesAgo: 990, reactions: [{ emoji: '🗂️', count: 8 }] },
        { senderIdx: 5, text: `Visual explainer on Rotary Positional Embeddings (RoPE) and YaRN context length extension — best intuitive math walk I've seen.`, minutesAgo: 830, reactions: [{ emoji: '📐', count: 9 }] },
        { senderIdx: 0, text: `Quick comparison chart: FAISS HNSW vs DiskANN vs pgvectorscale recall/latency curves at 10M vectors.`, minutesAgo: 640, reactions: [{ emoji: '⚡', count: 11 }] },
        { senderIdx: 1, text: `Pinned our zero-bloat Dockerfile for reproducible CUDA + PyTorch + uv Python environments.`, minutesAgo: 380, reactions: [{ emoji: '🐳', count: 8 }] },
        { senderIdx: 2, text: `Drop any standout ${primaryTopic} repos or lecture series below so we can index them for ${commName}!`, minutesAgo: 70, reactions: [{ emoji: '💬', count: 6 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Link up with ML researchers, data scientists, and AI builders in your city.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 11 }] },
      { senderIdx: 1, text: `San Francisco ML Builders: paper reading circle & espresso at Mission Dolores this Saturday at 10 AM!`, minutesAgo: 1350, reactions: [{ emoji: '🌉', count: 10 }] },
      { senderIdx: 2, text: `Toronto & Waterloo AI crew: informal evening hack night near Vector Institute next Wednesday. Bring a laptop!`, minutesAgo: 1220, reactions: [{ emoji: '🍁', count: 9 }] },
      { senderIdx: 3, text: `London Applied AI meetup: lightning talks on small language models in King's Cross this Thursday at 6:30 PM.`, minutesAgo: 1080, reactions: [{ emoji: '🇬🇧', count: 8 }] },
      { senderIdx: 4, text: `Berlin PyData & ML circle: weekend eval-engineering workshop at Kreuzberg — 4 seats left!`, minutesAgo: 910, reactions: [{ emoji: '🇩🇪', count: 7 }] },
      { senderIdx: 5, text: `Singapore AI practitioners: kopi & RAG architecture swap near Marina Bay this Friday afternoon.`, minutesAgo: 730, reactions: [{ emoji: '🇸🇬', count: 8 }] },
      { senderIdx: 0, text: `New York ML chapter: co-working sprint in SoHo this Tuesday — DM if you want to compare fine-tuning setups.`, minutesAgo: 490, reactions: [{ emoji: '🗽', count: 9 }] },
    ];
  }

  // 3. STARTUPS, FOUNDERS, VENTURE & HACKATHONS
  if (domain === 'startup') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Honest founder lessons, product teardowns, ${primaryTopic} experiments, and zero-fluff shipping updates.`, minutesAgo: 1440, reactions: [{ emoji: '🚀', count: 15 }, { emoji: '💡', count: 10 }] },
        { senderIdx: 1, text: `We just cut our onboarding flow from 7 screens down to 1 live interactive sandbox — activation jumped from 29% to 61% in 72 hours!`, minutesAgo: 1370, reactions: [{ emoji: '🔥', count: 14 }, { emoji: '📈', count: 9 }] },
        { senderIdx: 2, text: `Huge jump @${m1}! Did you still ask for email signup up front, or defer account creation until after the aha moment?`, minutesAgo: 1300 },
        { senderIdx: 1, text: `Deferred signup completely until they hit Save or Export. People happily type their email once they see real output.`, minutesAgo: 1230, reactions: [{ emoji: '🎯', count: 12 }] },
        { senderIdx: 3, text: `Pricing sanity check for B2B dev-tools founders: are you seeing better close rates with usage-based tiers or simple flat seat pricing?`, minutesAgo: 1140 },
        { senderIdx: 4, text: `Flat predictable base tier + soft overage buffer closed 2x faster for us. Engineering managers hate unpredictable surprise invoices.`, minutesAgo: 1050, reactions: [{ emoji: '💯', count: 11 }] },
        { senderIdx: 5, text: `What is everyone's favorite tactic for landing the first 10 design partners without spending a dollar on paid ads?`, minutesAgo: 960, reactions: [{ emoji: '🤝', count: 8 }] },
        { senderIdx: 0, text: `Sending 90-second custom Loom teardown videos showing a prospect's exact workflow fixed with our prototype got a 44% reply rate!`, minutesAgo: 870, reactions: [{ emoji: '🎥', count: 13 }] },
        { senderIdx: 2, text: `Just wrapped 14 customer discovery calls this week — wild how 11 of them cared more about audit logs than our shiny AI sidebar.`, minutesAgo: 770, reactions: [{ emoji: '👀', count: 9 }] },
        { senderIdx: 3, text: `Classic truth: ship the boring workflow glue that saves teams 4 hours every Monday, then layer the magic on top.`, minutesAgo: 680, reactions: [{ emoji: '🛠️', count: 10 }] },
        { senderIdx: 4, text: `Anyone prepping for a 48-hour ${primaryTopic} hackathon sprint this weekend? Looking to bounce scope-cutting ideas.`, minutesAgo: 580 },
        { senderIdx: 5, text: `Rule #1 for 48-hour builds: lock your 2-minute demo script on Friday night so you don't spend Saturday writing auth boilerplate!`, minutesAgo: 480, reactions: [{ emoji: '⚡', count: 11 }] },
        { senderIdx: 1, text: `How are tiny 2–3 person teams handling customer support without breaking deep-work coding blocks?`, minutesAgo: 360 },
        { senderIdx: 0, text: `Rotating daily "on-call captain" — one founder handles all user tickets & bug triage while the other two stay 100% heads-down.`, minutesAgo: 240, reactions: [{ emoji: '🙌', count: 9 }] },
        { senderIdx: 2, text: `Friday ship check-in for ${commName}: what single user-facing feature are you pushing to production before 5 PM?`, minutesAgo: 55, reactions: [{ emoji: '🚢', count: 10 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Pitch your MVP, drop a 60-second demo, and get brutally helpful founder feedback.`, minutesAgo: 1440, reactions: [{ emoji: '🚀', count: 14 }] },
        { senderIdx: 1, text: `Launched our beta invoicing reconciler for indie hardware studios — landed 4 paying customers ($1.2k MRR) in our very first week!`, minutesAgo: 1360, reactions: [{ emoji: '🥂', count: 16 }, { emoji: '🔥', count: 10 }] },
        { senderIdx: 2, text: `Congrats @${m1}! Your landing page headline immediately nailed the pain point — zero buzzword soup.`, minutesAgo: 1280, reactions: [{ emoji: '👏', count: 8 }] },
        { senderIdx: 3, text: `Sharing our weekend hackathon prototype: turns messy Figma comment threads into prioritized linear tickets with screenshots attached.`, minutesAgo: 1180, reactions: [{ emoji: '✨', count: 12 }] },
        { senderIdx: 4, text: `Tested your demo link — the diff preview before creating tickets is super thoughtful. Would pay $19/mo for my team!`, minutesAgo: 1090, reactions: [{ emoji: '💳', count: 9 }] },
        { senderIdx: 5, text: `Rebuilt our pricing calculator from scratch after last week's teardown here: enterprise demo bookings doubled since Tuesday!`, minutesAgo: 960, reactions: [{ emoji: '📈', count: 11 }] },
        { senderIdx: 0, text: `Showcasing our open-source changelog widget — drops into any React app in 12 lines and automatically emails opted-in power users.`, minutesAgo: 820, reactions: [{ emoji: '📦', count: 10 }] },
        { senderIdx: 1, text: `Just crossed 1,000 weekly active builders on our ${primaryTopic} CLI tool with 100% organic word-of-mouth!`, minutesAgo: 640, reactions: [{ emoji: '🏆', count: 15 }] },
        { senderIdx: 2, text: `Drop your staging URLs below if you want 5 minutes of honest first-time-user UX critique today!`, minutesAgo: 190, reactions: [{ emoji: '👀', count: 8 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Hackathon squad matching, clean SAFE/term-sheet checklists, GTM playbooks, and launch directories.`, minutesAgo: 1440, reactions: [{ emoji: '🧰', count: 13 }] },
        { senderIdx: 1, text: `Forming a 3-person squad for next weekend's ${primaryTopic} buildathon — I handle backend & infra, looking for a sharp product designer!`, minutesAgo: 1350, reactions: [{ emoji: '🤝', count: 10 }] },
        { senderIdx: 2, text: `I'm a product designer who codes Tailwind/React prototypes — DMing you my portfolio right now @${m1}!`, minutesAgo: 1260, reactions: [{ emoji: '⚡', count: 8 }] },
        { senderIdx: 3, text: `Pinned our no-nonsense 1-page customer interview script (Mom Test style) so you uncover real budget pain instead of polite compliments.`, minutesAgo: 1150, reactions: [{ emoji: '📄', count: 12 }] },
        { senderIdx: 4, text: `Shared our cold-outreach teardown spreadsheet: 18 real emails that actually booked VP Engineering demos + why they worked.`, minutesAgo: 1020, reactions: [{ emoji: '✉️', count: 11 }] },
        { senderIdx: 5, text: `Checklist for SOC 2 Type I readiness for 4-person seed startups without wasting 3 months of engineering velocity.`, minutesAgo: 870, reactions: [{ emoji: '🛡️', count: 9 }] },
        { senderIdx: 0, text: `Updated our list of founder-friendly cloud credit programs and open-source analytics stacks in the channel pins!`, minutesAgo: 650, reactions: [{ emoji: '🎁', count: 12 }] },
        { senderIdx: 1, text: `Looking for a technical co-founder passionate about ${secondaryTopic}? Drop your stack, timezone, and what you want to build!`, minutesAgo: 180, reactions: [{ emoji: '🚀', count: 9 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Meet fellow builders, indie founders, and hackathon teammates in your city.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 12 }] },
      { senderIdx: 1, text: `SF Founders & Hackers: Sunday afternoon demo sprint & espresso in Hayes Valley — 3-minute live demos only, no slide decks!`, minutesAgo: 1360, reactions: [{ emoji: '🌉', count: 13 }] },
      { senderIdx: 2, text: `NYC Builders Club: co-working and product teardown evening in Flatiron this Thursday at 6 PM. Who's joining?`, minutesAgo: 1230, reactions: [{ emoji: '🗽', count: 10 }] },
      { senderIdx: 3, text: `London Startup Crew: informal founder breakfast near Old Street this Wednesday morning before standups.`, minutesAgo: 1090, reactions: [{ emoji: '🇬🇧', count: 9 }] },
      { senderIdx: 4, text: `Austin Indie Hackers: tacos & MRR milestone check-in on East 6th this Friday at 5:30 PM!`, minutesAgo: 930, reactions: [{ emoji: '🤠', count: 8 }] },
      { senderIdx: 5, text: `Bangalore & Singapore founders: hosting a synced weekend shipathon with live Slack/Cronium check-ins!`, minutesAgo: 740, reactions: [{ emoji: '🚀', count: 10 }] },
    ];
  }

  // 4. ROBOTICS & AUTONOMOUS HARDWARE
  if (domain === 'robotics') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Covering ROS2 control loops, SLAM perception, actuator design, embedded RTOS, and sim-to-real transfer.`, minutesAgo: 1440, reactions: [{ emoji: '🤖', count: 15 }, { emoji: '⚙️', count: 9 }] },
        { senderIdx: 1, text: `Finally got our quadruped's MPC locomotion policy running at 500 Hz on Jetson Orin NX with zero packet drops over CAN-FD!`, minutesAgo: 1370, reactions: [{ emoji: '🔥', count: 13 }, { emoji: '⚡', count: 9 }] },
        { senderIdx: 2, text: `500 Hz over CAN-FD is super clean @${m1}! Did you patch the Linux kernel with PREEMPT_RT to keep loop jitter tight?`, minutesAgo: 1290 },
        { senderIdx: 1, text: `Yes! PREEMPT_RT + pinning the motor-bus thread to an isolated CPU core dropped worst-case jitter from 4.8ms down to 0.35ms.`, minutesAgo: 1210, reactions: [{ emoji: '🎯', count: 10 }] },
        { senderIdx: 3, text: `Anyone comparing solid-state Mid-360 LiDAR vs stereo depth cameras for dusty warehouse SLAM?`, minutesAgo: 1120 },
        { senderIdx: 4, text: `Mid-360 LiDAR + IMU tightly-coupled FAST-LIO2 held sub-2cm drift across a 400m loop even in dim lighting where stereo struggled.`, minutesAgo: 1030, reactions: [{ emoji: '📡', count: 11 }] },
        { senderIdx: 5, text: `PSA for custom 3D-printed planetary gearboxes: switching from PETG to PA12-CF doubled tooth wear life under 8 Nm peak torque.`, minutesAgo: 930, reactions: [{ emoji: '🛠️', count: 9 }] },
        { senderIdx: 0, text: `How are teams domain-randomizing floor friction and payload inertia in Isaac Sim before deploying on real hardware?`, minutesAgo: 840 },
        { senderIdx: 2, text: `Randomizing contact friction between 0.35–1.1 plus injecting 12ms random actuator lag bridged 90% of our sim-to-real gap.`, minutesAgo: 740, reactions: [{ emoji: '💡', count: 10 }] },
        { senderIdx: 3, text: `Just toasted an ESC MOSFET during regenerative braking on a downhill ramp — adding a 4700µF bulk cap + brake resistor tonight!`, minutesAgo: 630, reactions: [{ emoji: '⚡', count: 8 }] },
        { senderIdx: 4, text: `Been there! A bidirectional TVS diode across the battery rail saves controllers every single time.`, minutesAgo: 530, reactions: [{ emoji: '🛡️', count: 9 }] },
        { senderIdx: 5, text: `Anyone using Zenoh as the ROS2 Jazzy middleware instead of CycloneDDS over spotty factory Wi-Fi?`, minutesAgo: 410 },
        { senderIdx: 1, text: `Switched last month — Zenoh cut discovery storms by 80% and cleanly bridges across cellular uplinks.`, minutesAgo: 290, reactions: [{ emoji: '🌐', count: 10 }] },
        { senderIdx: 0, text: `What robot chassis, manipulator, or autonomy stack is on your workbench in ${commName} this week?`, minutesAgo: 70, reactions: [{ emoji: '🤖', count: 8 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share your bench tests, CAD assemblies, SLAM maps, and autonomy clips.`, minutesAgo: 1440, reactions: [{ emoji: '🤖', count: 14 }] },
        { senderIdx: 1, text: `First untethered outdoor walk for my 6-DOF desktop rover! Climbed a 24-degree gravel incline using rocker-bogie suspension.`, minutesAgo: 1360, reactions: [{ emoji: '🏆', count: 15 }, { emoji: '🔥', count: 9 }] },
        { senderIdx: 2, text: `Showcasing our low-cost tactile fingertip sensor built with Hall-effect arrays + silicone elastomer: resolves 0.05 N grip forces!`, minutesAgo: 1240, reactions: [{ emoji: '✨', count: 12 }] },
        { senderIdx: 3, text: `Demoing my dual-arm teleop rig built with leader-follower Dynamixels: trained an ACT policy that folds towels in 35 demos.`, minutesAgo: 1120, reactions: [{ emoji: '🤯', count: 14 }] },
        { senderIdx: 4, text: `Just machined the aluminum hip brackets on a desktop 3-axis CNC — assembly weight dropped by 310g per leg!`, minutesAgo: 980, reactions: [{ emoji: '🛠️', count: 9 }] },
        { senderIdx: 5, text: `Autonomous indoor drone navigating through 4 narrow doorways at 3.2 m/s using only monocular VIO + optical flow.`, minutesAgo: 820, reactions: [{ emoji: '🚁', count: 13 }] },
        { senderIdx: 0, text: `Open-sourced our real-time Foxglove telemetry layout for inspecting joint torque saturation alongside camera feeds.`, minutesAgo: 610, reactions: [{ emoji: '📊', count: 10 }] },
        { senderIdx: 1, text: `Keep posting the messy test-bench bloopers too — half our best breakthroughs in ${commName} come from debugging hardware crashes!`, minutesAgo: 140, reactions: [{ emoji: '🙌', count: 11 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: URDF templates, ROS2 Jazzy launch configs, BOM spreadsheets, and control-theory references.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 1, text: `Pinned our complete motor-sizing calculator: estimates continuous torque, thermal rise, and gear ratio from payload + acceleration.`, minutesAgo: 1340, reactions: [{ emoji: '📐', count: 11 }] },
        { senderIdx: 2, text: `Open-source MuJoCo + Isaac Lab starter pack for training bipedal & quadruped RL locomotion policies from scratch.`, minutesAgo: 1210, reactions: [{ emoji: '💻', count: 10 }] },
        { senderIdx: 3, text: `Wiring harness sanity checklist: crimped JST-GH pinouts, twisted-pair CAN termination, and EMI shielding near brushless leads.`, minutesAgo: 1060, reactions: [{ emoji: '⚡', count: 9 }] },
        { senderIdx: 4, text: `Curated list of reliable brushless quasi-direct-drive (QDD) actuator suppliers with real measured backlash numbers.`, minutesAgo: 890, reactions: [{ emoji: '⚙️', count: 10 }] },
        { senderIdx: 5, text: `Clean Kalibr camera-IMU extrinsic calibration guide + printable AprilGrid targets in the channel pins.`, minutesAgo: 670, reactions: [{ emoji: '🎯', count: 8 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Meet robotics builders, makerspace crews, and autonomy engineers near you.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 11 }] },
      { senderIdx: 1, text: `Bay Area Robotics Hack Night: open test arena in Dogpatch this Saturday afternoon — bring rovers, arms, or drones!`, minutesAgo: 1350, reactions: [{ emoji: '🌉', count: 12 }] },
      { senderIdx: 2, text: `Boston / Somerville makers: meeting at Artisan's Asylum to swap brushless actuator designs this Thursday evening.`, minutesAgo: 1200, reactions: [{ emoji: '🏛️', count: 9 }] },
      { senderIdx: 3, text: `Zurich Robotics Circle: ETH autonomous systems demo walk & coffee this Friday at 4 PM!`, minutesAgo: 1040, reactions: [{ emoji: '🇨🇭', count: 10 }] },
      { senderIdx: 4, text: `Tokyo Mechatronics group: Akihabara component run + soldering session next Sunday morning.`, minutesAgo: 860, reactions: [{ emoji: '🗼', count: 8 }] },
      { senderIdx: 5, text: `Munich Robotics & Drones meetup: outdoor FPV & autonomous waypoint test field session Saturday morning!`, minutesAgo: 620, reactions: [{ emoji: '🇩🇪', count: 9 }] },
    ];
  }

  // 5. SPACE, AEROSPACE & ASTRONOMY
  if (domain === 'space') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Orbital mechanics, propulsion, CubeSat avionics, radio astronomy, and deep-sky observing.`, minutesAgo: 1440, reactions: [{ emoji: '🛰️', count: 15 }, { emoji: '🚀', count: 10 }] },
        { senderIdx: 1, text: `Just decoded clean telemetry frames from a 3U weather CubeSat on a 14-degree horizon pass using my homemade QFH antenna + RTL-SDR!`, minutesAgo: 1370, reactions: [{ emoji: '📡', count: 13 }, { emoji: '🔥', count: 8 }] },
        { senderIdx: 2, text: `Awesome catch @${m1}! Did you need an LNA right at the feedpoint, or did coax loss stay low enough without one?`, minutesAgo: 1290 },
        { senderIdx: 1, text: `Put a Sawbird+ LNA directly at the antenna base with a bias-tee — SNR jumped by +9 dB immediately.`, minutesAgo: 1210, reactions: [{ emoji: '💡', count: 8 }] },
        { senderIdx: 3, text: `Modeling a low-thrust spiral transfer from GTO to lunar capture in GMAT — the eclipse shadow duty cycle adds 11 days to the burn.`, minutesAgo: 1120, reactions: [{ emoji: '🌌', count: 10 }] },
        { senderIdx: 4, text: `Anyone tracking tonight's clear-sky Bortle 2 window? Jupiter's Great Red Spot transits right around 10:40 PM local.`, minutesAgo: 1010, reactions: [{ emoji: '🔭', count: 11 }] },
        { senderIdx: 5, text: `Comparing methalox vs RP-1 regenerative cooling channel designs for small-scale student liquid bipropellant engines.`, minutesAgo: 900, reactions: [{ emoji: '🔥', count: 9 }] },
        { senderIdx: 0, text: `Methalox coking resistance makes reusable throttle-back testing way cleaner, though cryogenic boil-off complicates pad GSE.`, minutesAgo: 790, reactions: [{ emoji: '📐', count: 8 }] },
        { senderIdx: 2, text: `Just calibrated our star-tracker centroid algorithm against Hipparcos catalog stars — attitude error is under 18 arcseconds!`, minutesAgo: 650, reactions: [{ emoji: '⭐', count: 11 }] },
        { senderIdx: 3, text: `Reminder: geomagnetic Kp index just spiked to 6.3 — northern latitude observers should keep an eye out for aurora tonight!`, minutesAgo: 420, reactions: [{ emoji: '🌠', count: 14 }] },
        { senderIdx: 4, text: `What missions, ground stations, or observing targets is everyone tracking in ${commName} this week?`, minutesAgo: 95, reactions: [{ emoji: '🚀', count: 8 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Drop your deep-sky astrophotography stacks, rocket hot-fire clips, and orbital sims.`, minutesAgo: 1440, reactions: [{ emoji: '🔭', count: 15 }] },
        { senderIdx: 1, text: `14 hours of SHO narrowband integration on the Veil Nebula with an 80mm APO refractor — delicate oxygen filaments finally popped!`, minutesAgo: 1360, reactions: [{ emoji: '🌌', count: 18 }, { emoji: '✨', count: 12 }] },
        { senderIdx: 2, text: `Star shapes in the corners are pinpoint @${m1}! What backfocus spacing did you dial in on the field flattener?`, minutesAgo: 1280 },
        { senderIdx: 1, text: `55.4mm with a 0.4mm brass shim — that tiny shim eliminated the last bit of edge astigmatism.`, minutesAgo: 1190, reactions: [{ emoji: '🎯', count: 9 }] },
        { senderIdx: 3, text: `Completed a 6-second cold-flow & ignition test on our 3D-printed Inconel swirl injector — rock-steady chamber pressure at 24 bar!`, minutesAgo: 1060, reactions: [{ emoji: '🔥', count: 14 }] },
        { senderIdx: 4, text: `Showcasing my browser WebGL orbital rendezvous visualizer: lets you experiment with Clohessy-Wiltshire docking burns in real time.`, minutesAgo: 910, reactions: [{ emoji: '🛰️', count: 12 }] },
        { senderIdx: 5, text: `Captured the ISS solar transit in 1/4000s frames using a Baader solar film filter — silhouette of the solar arrays is razor sharp!`, minutesAgo: 720, reactions: [{ emoji: '☀️', count: 15 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Open-source orbital mechanics solvers, SDR satellite schedules, launch webcasts, and astrophotography workflows.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 1, text: `Pinned our live TLE pass predictor & SatNOGS ground-station setup guide for receiving NOAA and amateur CubeSat passes.`, minutesAgo: 1340, reactions: [{ emoji: '📡', count: 11 }] },
        { senderIdx: 2, text: `PixInsight & Siril open-source stacking pipeline checklist: darks, flats, background extraction, and starless stretching.`, minutesAgo: 1190, reactions: [{ emoji: '🌌', count: 10 }] },
        { senderIdx: 3, text: `NASA GMAT + Python Poliastro mission design notebook templates uploaded to our shared repo!`, minutesAgo: 1020, reactions: [{ emoji: '🛰️', count: 9 }] },
        { senderIdx: 4, text: `Upcoming orbital launch calendar & webcast telemetry overlays pinned right at the top of ${chTag}.`, minutesAgo: 780, reactions: [{ emoji: '🚀', count: 12 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Organize dark-sky star parties, launch viewings, and aerospace meetups.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 11 }] },
      { senderIdx: 1, text: `Southern California / Mojave crew: heading out to Joshua Tree dark-sky site for New Moon observing this Saturday night!`, minutesAgo: 1340, reactions: [{ emoji: '🔭', count: 12 }] },
      { senderIdx: 2, text: `Space Coast / Florida folks: gathering at Playalinda Beach for Thursday's twilight orbital launch window!`, minutesAgo: 1190, reactions: [{ emoji: '🚀', count: 14 }] },
      { senderIdx: 3, text: `Toulouse & Munich aerospace circle: coffee & CubeSat avionics roundtable this Friday evening.`, minutesAgo: 990, reactions: [{ emoji: '🛰️', count: 9 }] },
      { senderIdx: 4, text: `Colorado Front Range stargazers: bringing a 12" Dobsonian to Pawnee Grasslands next weekend — 2 carpool seats open.`, minutesAgo: 760, reactions: [{ emoji: '🌌', count: 10 }] },
    ];
  }

  // 6. DIGITAL ART, CREATIVE CODING & VISUAL CREATORS
  if (domain === 'art') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Covering ${primaryTopic}, procedural shaders, 3D craft, visual storytelling, and creative tooling.`, minutesAgo: 1440, reactions: [{ emoji: '🎨', count: 15 }, { emoji: '✨', count: 11 }] },
        { senderIdx: 1, text: `Experimenting with domain-warped curl noise in GLSL — adding subtle chromatic aberration at high velocity gives a liquid-glass look!`, minutesAgo: 1370, reactions: [{ emoji: '🌀', count: 13 }] },
        { senderIdx: 2, text: `Love that liquid-glass feel @${m1}! Are you sampling the curl gradient analytically or using finite differences?`, minutesAgo: 1300 },
        { senderIdx: 1, text: `Analytic simplex derivatives — cuts texture fetches in half and stays locked at 120 FPS on mobile GPUs.`, minutesAgo: 1220, reactions: [{ emoji: '⚡', count: 9 }] },
        { senderIdx: 3, text: `Quick lighting debate for ${commName}: do you prefer building mood with a single strong key + bounced ambient, or three-point studio rigs?`, minutesAgo: 1130 },
        { senderIdx: 4, text: `Single motivated window key + warm practical accents almost always feels more cinematic and grounded.`, minutesAgo: 1040, reactions: [{ emoji: '🎬', count: 10 }] },
        { senderIdx: 5, text: `Just tried pen-plotter hatching algorithms on heavyweight cotton rag paper — seeing generative code physically drawn with fountain ink hits different!`, minutesAgo: 940, reactions: [{ emoji: '🖋️', count: 12 }] },
        { senderIdx: 0, text: `Anyone migrating interactive WebGL installations over to WebGPU compute shaders this year?`, minutesAgo: 830 },
        { senderIdx: 2, text: `Moved our 2M-particle fluid simulation to WebGPU storage buffers — frame times dropped from 14ms down to 2.1ms!`, minutesAgo: 720, reactions: [{ emoji: '🔥', count: 11 }] },
        { senderIdx: 3, text: `What color palette, brush engine, or shader experiment are you obsessing over in ${commName} today?`, minutesAgo: 140, reactions: [{ emoji: '🎨', count: 9 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share your 3D procedural sculpts, digital illustrations, concept art, and shader experiments.`, minutesAgo: 1440, reactions: [{ emoji: '🎨', count: 15 }, { emoji: '✨', count: 11 }] },
        { senderIdx: 1, text: `Finished my procedural crystal cavern environment in Blender 4.2 using geometry nodes! 4K render took 18 minutes on an RTX 4090.`, minutesAgo: 1380, reactions: [{ emoji: '💎', count: 14 }, { emoji: '🔥', count: 9 }] },
        { senderIdx: 2, text: `The subsurface scattering on the quartz facets looks completely photorealistic! Did you use custom microfacet roughness maps?`, minutesAgo: 1310 },
        { senderIdx: 1, text: `Yes! Multi-layered anisotropic roughness with slight chromatic dispersion in the glass BSDF shader.`, minutesAgo: 1250, reactions: [{ emoji: '💡', count: 8 }] },
        { senderIdx: 3, text: `Sharing my cyberpunk street market concept piece: painted in Procreate with over 40 distinct neon sign lighting layers.`, minutesAgo: 1180, reactions: [{ emoji: '🌃', count: 12 }, { emoji: '🚀', count: 7 }] },
        { senderIdx: 4, text: `The atmospheric volumetric rain fog reflections on wet asphalt are jaw-dropping. Beautiful composition!`, minutesAgo: 1100, reactions: [{ emoji: '👏', count: 8 }] },
        { senderIdx: 5, text: `Testing real-time volumetric raymarching in WebGPU: rendering a morphing 4D quaternion fractal at 60 FPS in browser!`, minutesAgo: 1020, reactions: [{ emoji: '🌀', count: 10 }] },
        { senderIdx: 0, text: `Runs buttery smooth on Safari M3. The SDF lighting falloff is super clean.`, minutesAgo: 940, reactions: [{ emoji: '⚡', count: 6 }] },
        { senderIdx: 2, text: `Completed character design sheets for our dark fantasy comic: orthographic views and armor detail closeups.`, minutesAgo: 860, reactions: [{ emoji: '⚔️', count: 9 }] },
        { senderIdx: 4, text: `Color grading study: 35mm Kodak Portra 400 film grain emulation applied to mirrorless RAW frames.`, minutesAgo: 700, reactions: [{ emoji: '📷', count: 8 }] },
        { senderIdx: 1, text: `Rigged a wind-driven cloth sim in Houdini for our indie trailer — 120k poly mesh with zero self-intersection.`, minutesAgo: 540, reactions: [{ emoji: '🌪️', count: 7 }] },
        { senderIdx: 0, text: `Vellum solver in Houdini is magic. Did you cache bgeo sequences directly to NVMe?`, minutesAgo: 460 },
        { senderIdx: 1, text: `Cached to NVMe with point velocity vectors for native motion blur in Octane!`, minutesAgo: 380, reactions: [{ emoji: '🎬', count: 6 }] },
        { senderIdx: 2, text: `New animated vector icon pack in Illustrator & Lottie: sub-10KB with silky spring hover states.`, minutesAgo: 260, reactions: [{ emoji: '📐', count: 8 }] },
        { senderIdx: 4, text: `Sculpted a bioluminescent deep-sea creature in ZBrush: 38M polys with micro-pore alpha brushes.`, minutesAgo: 110, reactions: [{ emoji: '👾', count: 11 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Form squads with game developers, find 3D modelers, UI designers, and shader artists.`, minutesAgo: 1440, reactions: [{ emoji: '🤝', count: 14 }, { emoji: '🎮', count: 9 }] },
        { senderIdx: 1, text: `Looking for a 2D pixel artist or concept illustrator to collaborate on a sci-fi roguelite built in Bevy Rust!`, minutesAgo: 1370, reactions: [{ emoji: '👾', count: 8 }] },
        { senderIdx: 2, text: `I specialize in 32x32 sprite sheets, attack animations, and tilesets! Sending my portfolio in DMs.`, minutesAgo: 1290, reactions: [{ emoji: '🎨', count: 9 }] },
        { senderIdx: 1, text: `Your sprite timing is incredible! Let's sync on the character movement state machine tonight.`, minutesAgo: 1210, reactions: [{ emoji: '🚀', count: 6 }] },
        { senderIdx: 3, text: `UI/UX designer seeking a Three.js / WebGL engineer to build an interactive 3D exhibition site.`, minutesAgo: 1120, reactions: [{ emoji: '💻', count: 7 }] },
        { senderIdx: 4, text: `I've built several React-Three-Fiber shader sites — would love to bring your Figma prototypes to life!`, minutesAgo: 1040, reactions: [{ emoji: '✨', count: 8 }] },
        { senderIdx: 5, text: `Sound designer offering custom procedural foley and UI feedback chimes for any creative build in development.`, minutesAgo: 950, reactions: [{ emoji: '🎧', count: 10 }] },
        { senderIdx: 0, text: `Pinned our open collaboration template and CC0 HDRI / PBR texture library in the header!`, minutesAgo: 860, reactions: [{ emoji: '📌', count: 6 }] },
        { senderIdx: 2, text: `Forming a squad for next month's 72-Hour Game Jam — need 1 environment artist and 1 lighting designer.`, minutesAgo: 740, reactions: [{ emoji: '🏆', count: 9 }] },
        { senderIdx: 1, text: `Our indie demo just got greenlit for Steam Next Fest thanks to the art collab we formed right here!`, minutesAgo: 410, reactions: [{ emoji: '🎉', count: 16 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Connect with local illustrators, 3D artists, and creative coders in your city.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 12 }] },
      { senderIdx: 1, text: `Tokyo Creative Cohort: sketch walk & digital art meetup through Ueno Park this Saturday at 10 AM!`, minutesAgo: 1370, reactions: [{ emoji: '🗼', count: 12 }, { emoji: '🎨', count: 9 }] },
      { senderIdx: 2, text: `I'll be there with my iPad Pro! Happy to share my custom charcoal and watercolor brush packs.`, minutesAgo: 1290, reactions: [{ emoji: '☕', count: 8 }] },
      { senderIdx: 3, text: `London Visual Creators: meeting at the Tate Modern cafe for a gallery stroll and sketching session Sunday.`, minutesAgo: 1200, reactions: [{ emoji: '🇬🇧', count: 9 }] },
      { senderIdx: 4, text: `San Francisco Design District: co-working sprint at Sightglass Coffee Thursday at 2 PM.`, minutesAgo: 1110, reactions: [{ emoji: '🌉', count: 7 }] },
      { senderIdx: 5, text: `NYC artists: DUMBO waterfront golden hour photo walk & plein air digital painting Friday evening.`, minutesAgo: 1020, reactions: [{ emoji: '🗽', count: 10 }] },
      { senderIdx: 0, text: `Paris Visual Arts group: Palais de Tokyo digital media installation meetup next Wednesday night!`, minutesAgo: 900, reactions: [{ emoji: '🇫🇷', count: 8 }] },
      { senderIdx: 1, text: `Berlin creatives: Blender geometry nodes walkthrough at Betahaus Kreuzberg this Tuesday.`, minutesAgo: 760, reactions: [{ emoji: '🇩🇪', count: 7 }] },
    ];
  }

  // 7. THEORETICAL & APPLIED PHYSICS
  if (domain === 'physics') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Quantum hardware, condensed matter, field theory, optics, and computational physics.`, minutesAgo: 1440, reactions: [{ emoji: '⚛️', count: 15 }, { emoji: '🔬', count: 9 }] },
        { senderIdx: 1, text: `Anyone following the latest neutral-atom Rydberg tweezer array scaling results? 1,000+ defect-free traps rearranged in under 40ms!`, minutesAgo: 1360, reactions: [{ emoji: '🤯', count: 13 }] },
        { senderIdx: 2, text: `Coherent shuttling with acousto-optic deflectors gives neutral atoms a huge connectivity edge for qLDPC error-correcting codes.`, minutesAgo: 1280, reactions: [{ emoji: '💡', count: 9 }] },
        { senderIdx: 3, text: `Switched our cryostat thermometry readout to a low-noise lock-in amplifier — thermal floor noise dropped by a full order of magnitude.`, minutesAgo: 1180, reactions: [{ emoji: '❄️', count: 10 }] },
        { senderIdx: 4, text: `Fun conceptual check: what's your favorite intuitive analogy for explaining Berry phase to undergrads without losing rigor?`, minutesAgo: 1060 },
        { senderIdx: 5, text: `Parallel-transporting a vector around a curved triangle on a globe! Everyone grasps holonomy in 30 seconds with an orange and a toothpick.`, minutesAgo: 960, reactions: [{ emoji: '🍊', count: 12 }] },
        { senderIdx: 0, text: `Testing Floquet engineering in driven optical lattices — synthetic gauge fields let us probe Hofstadter butterfly bands cleanly.`, minutesAgo: 810, reactions: [{ emoji: '✨', count: 8 }] },
        { senderIdx: 2, text: `What derivations, lab instruments, or simulations is everyone wrestling with in ${commName} this week?`, minutesAgo: 150, reactions: [{ emoji: '⚛️', count: 9 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Weekly preprint reviews, mathematical derivations, and quantum hardware benchmarks.`, minutesAgo: 1440, reactions: [{ emoji: '⚛️', count: 16 }, { emoji: '📄', count: 10 }] },
        { senderIdx: 1, text: `Reviewing arXiv:2410.18921 on topological Majorana bound states in planar Josephson junctions: 4x coherence protection observed!`, minutesAgo: 1380, reactions: [{ emoji: '🔬', count: 12 }, { emoji: '💡', count: 8 }] },
        { senderIdx: 2, text: `The magnetic field alignment in their epitaxial Al-InAs heterostructures suppressed quasiparticle poisoning dramatically.`, minutesAgo: 1310 },
        { senderIdx: 3, text: `Did they measure fractional Josephson effect with 4π-periodic current-phase relations under microwave irradiation?`, minutesAgo: 1240 },
        { senderIdx: 1, text: `Yes, missing Shapiro steps at odd integers confirmed topological 4π periodicity at 15 millikelvin!`, minutesAgo: 1170, reactions: [{ emoji: '📈', count: 9 }] },
        { senderIdx: 4, text: `Paper alert: Non-equilibrium thermodynamics of active matter under chiral boundary conditions just dropped in PRL.`, minutesAgo: 1090, reactions: [{ emoji: '📚', count: 7 }] },
        { senderIdx: 0, text: `Anyone analyzing transmon two-qubit pulse calibration benchmarks on Heron-class processors?`, minutesAgo: 930 },
        { senderIdx: 2, text: `Two-qubit gate errors dipped below 0.18% with dynamic DRAG pulse shaping suppressing leakage into |2⟩.`, minutesAgo: 840, reactions: [{ emoji: '🎯', count: 8 }] },
        { senderIdx: 4, text: `In AdS/CFT holographic entanglement entropy, how do you regularize extremal Ryu-Takayanagi surface divergences?`, minutesAgo: 690 },
        { senderIdx: 5, text: `Introduce a Fefferman-Graham coordinate UV cutoff at the conformal boundary; the leading pole matches the CFT area law.`, minutesAgo: 600, reactions: [{ emoji: '🧠', count: 10 }] },
        { senderIdx: 3, text: `Tested Zero-Noise Extrapolation (ZNE) with Richardson polynomials on our 20-qubit circuit: fidelity climbed from 68% back to 91.2%!`, minutesAgo: 210, reactions: [{ emoji: '⚡', count: 8 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Showcase numerical Hamiltonian solvers, DMRG tensor networks, and physics sims.`, minutesAgo: 1440, reactions: [{ emoji: '💻', count: 14 }, { emoji: '⚛️', count: 10 }] },
        { senderIdx: 1, text: `Simulated a 100-site 1D Heisenberg spin chain using Matrix Product States in Julia — ground state converged to 10^-12 precision!`, minutesAgo: 1370, reactions: [{ emoji: '🏆', count: 12 }, { emoji: '🔥', count: 8 }] },
        { senderIdx: 2, text: `What max bond dimension χ did you need near critical coupling to avoid entanglement truncation error?`, minutesAgo: 1300 },
        { senderIdx: 1, text: `Bond dimension χ = 512 with SVD truncation keeping discarded weight under 10^-14.`, minutesAgo: 1220, reactions: [{ emoji: '📐', count: 7 }] },
        { senderIdx: 3, text: `Showcasing our Variational Quantum Eigensolver for H2O ground-state energy on Qiskit Aer within chemical accuracy (1.6 mHa)!`, minutesAgo: 1130, reactions: [{ emoji: '💧', count: 9 }] },
        { senderIdx: 5, text: `Benchmarking GPU statevector simulation: cuQuantum ran 32-qubit evolution in 420ms with FP16 tensor cores.`, minutesAgo: 950, reactions: [{ emoji: '⚡', count: 10 }] },
        { senderIdx: 2, text: `Built an interactive WebGL Bloch Sphere trajectory visualizer illustrating Rabi oscillations & Ramsey T2* dephasing.`, minutesAgo: 770, reactions: [{ emoji: '🌐', count: 8 }] },
        { senderIdx: 4, text: `Open-sourced our Julia split-step Fourier solver for optical solitons in nonlinear Kerr media!`, minutesAgo: 560, reactions: [{ emoji: '📦', count: 6 }] },
        { senderIdx: 3, text: `Next week: benchmarking QAOA depth-4 circuits on weighted Max-Cut graphs!`, minutesAgo: 80, reactions: [{ emoji: '🚀', count: 7 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Connect with physicists, cryo-lab researchers, and quantum engineers locally.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 12 }] },
      { senderIdx: 1, text: `Zurich / ETH Physics Chapter: cryogenic lab tour & dinner at Zurich West this Thursday at 6:30 PM!`, minutesAgo: 1370, reactions: [{ emoji: '🇨🇭', count: 11 }] },
      { senderIdx: 2, text: `I'll be there! Happy to walk folks through our dilution fridge microwave shielding setup.`, minutesAgo: 1290, reactions: [{ emoji: '☕', count: 7 }] },
      { senderIdx: 3, text: `Tokyo & RIKEN researchers: quantum optics journal club at Wako campus Friday afternoon.`, minutesAgo: 1200, reactions: [{ emoji: '🗼', count: 9 }] },
      { senderIdx: 4, text: `Geneva / CERN cohort: informal dinner near Meyrin Saturday night for collider & detector chats.`, minutesAgo: 1110, reactions: [{ emoji: '⚛️', count: 10 }] },
      { senderIdx: 5, text: `Boston / Cambridge group: MIT CTP colloquium hangout Friday at 4 PM in Building 6C.`, minutesAgo: 980, reactions: [{ emoji: '🏛️', count: 8 }] },
      { senderIdx: 1, text: `Berkeley & SF: quantum hardware coffee at LBNL cafe next Wednesday at 3 PM.`, minutesAgo: 780, reactions: [{ emoji: '🌉', count: 9 }] },
    ];
  }

  // 8. MUSIC PRODUCTION & SOUND DESIGN
  if (domain === 'music') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Synthesis, mixing, acoustics, sound design, and live hardware rigs.`, minutesAgo: 1440, reactions: [{ emoji: '🎧', count: 14 }, { emoji: '🎹', count: 10 }] },
        { senderIdx: 1, text: `Recorded rain hitting a corrugated tin awning with a stereo contact mic and pitched it down two octaves — instant sci-fi drone bed!`, minutesAgo: 1360, reactions: [{ emoji: '🌧️', count: 13 }] },
        { senderIdx: 2, text: `Foley resynthesis beats presets every time @${m1}! Did you feed it into a granular sampler or convolution reverb?`, minutesAgo: 1280 },
        { senderIdx: 1, text: `Both — sliced 80ms grains in Granulator III, then convolved a snare hit through the rain tail for textured percussion.`, minutesAgo: 1200, reactions: [{ emoji: '✨', count: 9 }] },
        { senderIdx: 3, text: `Room acoustics win: hanging four 4-inch rockwool bass traps in my corners flattened a +9 dB 112 Hz resonance overnight!`, minutesAgo: 1090, reactions: [{ emoji: '🔊', count: 11 }] },
        { senderIdx: 4, text: `What's your go-to trick for making programmed hi-hats feel like a real human drummer instead of a rigid 16th-note grid?`, minutesAgo: 960 },
        { senderIdx: 5, text: `Micro-nudging off-beats 7ms late + subtle random LFO on decay time and band-pass resonance gives instant pocket.`, minutesAgo: 850, reactions: [{ emoji: '🥁', count: 10 }] },
        { senderIdx: 0, text: `What tempo, patch, or mix problem is everyone dialing in inside ${commName} tonight?`, minutesAgo: 160, reactions: [{ emoji: '🎵', count: 8 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Upload WIP clips, mix stems, and master bounces for technical critique.`, minutesAgo: 1440, reactions: [{ emoji: '🎧', count: 14 }, { emoji: '🎵', count: 10 }] },
        { senderIdx: 1, text: `Uploading a preview of my melodic techno track: focusing on sub-bass separation under a rolling 126 BPM kick.`, minutesAgo: 1370, reactions: [{ emoji: '🔊', count: 11 }] },
        { senderIdx: 2, text: `Low-end transient punch is crisp! What sidechain curve did you set on the 808 sub?`, minutesAgo: 1300 },
        { senderIdx: 1, text: `Fast 4ms lookahead with Trackspacer carving only the 45–80 Hz pocket when the kick fires!`, minutesAgo: 1220, reactions: [{ emoji: '💡', count: 8 }] },
        { senderIdx: 3, text: `One-take ambient modular piece: Moog Mother-32 patched through Chase Bliss stereo reverb.`, minutesAgo: 1130, reactions: [{ emoji: '✨', count: 12 }, { emoji: '🎹', count: 9 }] },
        { senderIdx: 5, text: `Mastering check: sitting at -8.5 LUFS with 0.8 dB true-peak headroom. Is the 12kHz air shelf too bright?`, minutesAgo: 950 },
        { senderIdx: 0, text: `Highs sparkle cleanly with zero harsh sibilance — that dynamic EQ dip at 4.5kHz kept it silky!`, minutesAgo: 850, reactions: [{ emoji: '🎯', count: 8 }] },
        { senderIdx: 2, text: `Experimental 174 BPM breakbeat chop processed through tape flutter and granular pitch delay.`, minutesAgo: 740, reactions: [{ emoji: '🔥', count: 10 }] },
        { senderIdx: 4, text: `Vocal chain test: SM7B into 1073 preamp emulation + optical 2A leveling and gentle tape saturation.`, minutesAgo: 560, reactions: [{ emoji: '🎙️', count: 8 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Synth patch architecture, DAW workflows, free VST gems, and analog routing.`, minutesAgo: 1440, reactions: [{ emoji: '🎹', count: 12 }, { emoji: '🎛️', count: 9 }] },
        { senderIdx: 1, text: `Ableton Live 12 tip: map the continuous envelope follower straight to wavetable morph for breathing drum-driven pads!`, minutesAgo: 1370, reactions: [{ emoji: '💡', count: 8 }] },
        { senderIdx: 3, text: `Built a Euclidean polyrhythm sequencer in Bitwig's Grid that outputs MIDI clock and CV gates simultaneously.`, minutesAgo: 1210, reactions: [{ emoji: '⚡', count: 9 }] },
        { senderIdx: 4, text: `Moog Grandmother ladder filter vs Prophet-6 discrete Curtis filters on mono basslines — posted raw A/B WAVs above.`, minutesAgo: 1090, reactions: [{ emoji: '🎚️', count: 7 }] },
        { senderIdx: 0, text: `Pinned our list of zero-cost studio-grade VSTs: Vital synth, Surge XT, Tokyo Dawn Nova EQ, and ChowDSP Tape!`, minutesAgo: 910, reactions: [{ emoji: '🎁', count: 15 }] },
        { senderIdx: 4, text: `Mid/side rule of thumb: keep everything under 120 Hz mono so club subwoofers never cancel out your low end.`, minutesAgo: 480, reactions: [{ emoji: '📐', count: 8 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Connect with producers, sound designers, and synth nerds in your city.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `Berlin Audio Circle: live modular synth jam at Kreuzberg cafe this Saturday at 5 PM!`, minutesAgo: 1370, reactions: [{ emoji: '🇩🇪', count: 11 }] },
      { senderIdx: 2, text: `London Sound Designers: casual Shoreditch studio hang this Friday evening.`, minutesAgo: 1260, reactions: [{ emoji: '🇬🇧', count: 9 }] },
      { senderIdx: 3, text: `LA Beatmakers: SP-404 listening cipher in Silver Lake next Tuesday at 7 PM!`, minutesAgo: 1140, reactions: [{ emoji: '🌴', count: 10 }] },
      { senderIdx: 4, text: `Tokyo Modular group: Akihabara Eurorack DIY faceplate & cable hunt Sunday afternoon.`, minutesAgo: 960, reactions: [{ emoji: '🗼', count: 8 }] },
      { senderIdx: 5, text: `NYC Bushwick listening room session this Sunday — bring 24-bit mixes to test on midfield monitors!`, minutesAgo: 780, reactions: [{ emoji: '🗽', count: 9 }] },
    ];
  }

  // 9. TRAVEL, HIKING & OUTDOOR EXPEDITIONS
  if (domain === 'travel') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Alpine traverses, ultralight kits, remote trail conditions, and backcountry planning.`, minutesAgo: 1440, reactions: [{ emoji: '🏔️', count: 15 }, { emoji: '🥾', count: 10 }] },
        { senderIdx: 1, text: `Just got back from a 4-day high-route loop in the Wind River Range — snow bridges above 3,400m are finally solid enough for morning crossings.`, minutesAgo: 1360, reactions: [{ emoji: '❄️', count: 12 }] },
        { senderIdx: 2, text: `Did you bring microspikes or full crampons for the cols @${m1}? Heading there next Thursday!`, minutesAgo: 1280 },
        { senderIdx: 1, text: `Aluminum strap-on crampons + an ultralight whippet axe were worth every gram on the shaded north couloir.`, minutesAgo: 1200, reactions: [{ emoji: '⛏️', count: 9 }] },
        { senderIdx: 3, text: `Trail food upgrade of the year: cold-soaked sesame peanut noodles with dehydrated edamame — 650 kcal and zero stove fuel!`, minutesAgo: 1060, reactions: [{ emoji: '🍜', count: 11 }] },
        { senderIdx: 4, text: `Anyone testing merino-nylon blend sun hoodies on exposed granite ridges? My old synthetic one started smelling on day two.`, minutesAgo: 880 },
        { senderIdx: 5, text: `150gsm merino-nylon holds up way better under pack straps and stays fresh across 5-day traverses.`, minutesAgo: 740, reactions: [{ emoji: '🎒', count: 8 }] },
        { senderIdx: 0, text: `Which ridge, canyon, or coastal trail is at the top of your ${commName} bucket list this season?`, minutesAgo: 160, reactions: [{ emoji: '🗺️', count: 10 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share alpine summits, wilderness sunrises, and backcountry ridge captures.`, minutesAgo: 1440, reactions: [{ emoji: '🏔️', count: 16 }, { emoji: '📸', count: 12 }] },
        { senderIdx: 1, text: `Sunrise alpenglow over the Matterhorn at 3,800m! -6°C at dawn, but the crimson light on the north face made it unforgettable.`, minutesAgo: 1370, reactions: [{ emoji: '🌄', count: 18 }] },
        { senderIdx: 2, text: `Razor-sharp crevasse detail! What lens and aperture did you shoot that with?`, minutesAgo: 1300 },
        { senderIdx: 1, text: `Sony A7CR + 24-70mm f/2.8 at f/8, 1/250s, ISO 100 with a circular polarizer to cut glacial glare.`, minutesAgo: 1220, reactions: [{ emoji: '📷', count: 9 }] },
        { senderIdx: 3, text: `Camped beside an emerald glacial tarn in the North Cascades with the Milky Way arching straight over Eldorado Peak.`, minutesAgo: 1130, reactions: [{ emoji: '🌌', count: 15 }] },
        { senderIdx: 5, text: `Autumn ridge walk on Seceda in the Dolomites: limestone spires piercing a sea of valley clouds right before first lift!`, minutesAgo: 920, reactions: [{ emoji: '☁️', count: 10 }] },
        { senderIdx: 4, text: `Golden hour illuminating Patagonia's Torres del Paine in 70 km/h gusts — braced my tripod with two rocks in a stuff sack!`, minutesAgo: 520, reactions: [{ emoji: '💨', count: 9 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Verified GPX tracks, permit calendars, water reports, and base-weight spreadsheets.`, minutesAgo: 1440, reactions: [{ emoji: '🗺️', count: 14 }, { emoji: '🎒', count: 10 }] },
        { senderIdx: 1, text: `Tour du Mont Blanc breakdown: 170 km, 10,000m elevation gain, rifugio booking windows, and counter-clockwise resupply stops.`, minutesAgo: 1370, reactions: [{ emoji: '🏔️', count: 12 }] },
        { senderIdx: 3, text: `Sub-4.2kg Sierra Nevada 5-day gear list: Dyneema tarp + 900-fill quilt saves 1.5kg over traditional double-wall tents.`, minutesAgo: 1110, reactions: [{ emoji: '⚖️', count: 9 }] },
        { senderIdx: 5, text: `Safety reminder: squeeze water filters crack invisibly if frozen overnight — always sleep with your filter inside your quilt!`, minutesAgo: 840, reactions: [{ emoji: '🛡️', count: 14 }] },
        { senderIdx: 3, text: `Offline nav checklist: cache CalTopo 1:24k USGS topos and verify Garmin inReach SOS check-in contacts before leaving trailhead.`, minutesAgo: 570, reactions: [{ emoji: '🛰️', count: 8 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Find local hiking partners, dawn carpools, and regional trail scouts.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 12 }] },
      { senderIdx: 1, text: `Seattle / PNW hikers: Mount Rainier Skyline Trail day loop this Saturday — Paradise lot at 6:30 AM!`, minutesAgo: 1370, reactions: [{ emoji: '🌲', count: 11 }] },
      { senderIdx: 3, text: `Boulder / Front Range: Green Mountain sunrise scramble Thursday at 6 AM sharp.`, minutesAgo: 1200, reactions: [{ emoji: '🌄', count: 9 }] },
      { senderIdx: 4, text: `Munich & Bavarian Alps: Zugspitze via Reintal planning coffee in Garmisch Friday evening.`, minutesAgo: 1040, reactions: [{ emoji: '🇩🇪', count: 8 }] },
      { senderIdx: 5, text: `Bay Area crew: Marin Headlands 14 km coastal ridge loop Sunday morning + tacos in Sausalito.`, minutesAgo: 860, reactions: [{ emoji: '🌉', count: 10 }] },
    ];
  }

  // 10. GREENTECH, CLIMATE & CLEAN ENERGY
  if (domain === 'greentech') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Microgrids, battery chemistry, solar telemetry, heat pumps, and measurable climate engineering.`, minutesAgo: 1440, reactions: [{ emoji: '🌱', count: 14 }, { emoji: '⚡', count: 10 }] },
        { senderIdx: 1, text: `Our campus LFP battery microgrid rode through a 3-hour utility feeder outage yesterday with a 9ms seamless islanding transfer!`, minutesAgo: 1360, reactions: [{ emoji: '🔋', count: 13 }, { emoji: '🔥', count: 8 }] },
        { senderIdx: 2, text: `9ms seamless islanding is slick @${m1}! Are you running virtual synchronous machine (VSM) droop curves on the grid-forming inverters?`, minutesAgo: 1280 },
        { senderIdx: 1, text: `Yes — VSM synthetic inertia kept frequency within 59.92–60.06 Hz even when two rooftop HVAC chillers kicked on.`, minutesAgo: 1190, reactions: [{ emoji: '💡', count: 9 }] },
        { senderIdx: 3, text: `Has anyone measured real winter COP numbers on cold-climate air-to-water heat pumps below -12°C?`, minutesAgo: 1060 },
        { senderIdx: 4, text: `Monitored our retrofitted R290 propane unit all January: held COP 2.45 at -14°C and cut annual heating emissions by 68%!`, minutesAgo: 940, reactions: [{ emoji: '❄️', count: 11 }] },
        { senderIdx: 5, text: `Excited to see sodium-ion stationary storage cells crossing 4,000 cycles — huge win for sub-zero rural microgrids where LFP struggles.`, minutesAgo: 790, reactions: [{ emoji: '🌍', count: 10 }] },
        { senderIdx: 0, text: `What clean-energy deployments or sustainability projects are folks pushing forward in ${commName} this month?`, minutesAgo: 140, reactions: [{ emoji: '☀️', count: 9 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share your solar dashboards, battery builds, climate datasets, and field installs.`, minutesAgo: 1440, reactions: [{ emoji: '☀️', count: 13 }] },
        { senderIdx: 1, text: `Showcasing our balcony bifacial solar + Home Assistant load-shifter: automatically triggers EV trickle charging only on surplus watts!`, minutesAgo: 1340, reactions: [{ emoji: '⚡', count: 14 }] },
        { senderIdx: 2, text: `Published our open satellite-imagery model that maps urban heat-island canopy gaps at 10m resolution across 12 cities.`, minutesAgo: 1160, reactions: [{ emoji: '🌳', count: 12 }] },
        { senderIdx: 3, text: `Completed a 60-day pilot of smart thermal-mass pre-cooling in 8 apartment buildings — shaved 27% off peak evening grid draw!`, minutesAgo: 940, reactions: [{ emoji: '📉', count: 11 }] },
        { senderIdx: 4, text: `Built a $45 ESP32 indoor CO2 + PM2.5 + VOC air-quality monitor with e-ink display and solar trickle panel.`, minutesAgo: 680, reactions: [{ emoji: '🛠️', count: 10 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Open energy-grid APIs, lifecycle carbon calculators, inverter Modbus docs, and climate grant trackers.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 1, text: `Pinned our Python notebook pulling real-time marginal grid carbon intensity (gCO2/kWh) to schedule batch compute jobs cleanly.`, minutesAgo: 1310, reactions: [{ emoji: '🌍', count: 11 }] },
        { senderIdx: 2, text: `Reference sheet: comparing LFP, NMC, and Sodium-Ion cycle life, thermal runaway thresholds, and $/kWh pack trajectories.`, minutesAgo: 1110, reactions: [{ emoji: '🔋', count: 10 }] },
        { senderIdx: 3, text: `Open-source SunSpec Modbus register map for pulling sub-second telemetry from residential and commercial inverters.`, minutesAgo: 860, reactions: [{ emoji: '⚙️', count: 8 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Meet climate engineers, urban planners, and clean-energy builders near you.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `Oakland / Bay Area Climate Tech: tour of our community microgrid battery shed this Saturday at 11 AM!`, minutesAgo: 1310, reactions: [{ emoji: '🌉', count: 11 }] },
      { senderIdx: 2, text: `Amsterdam & Rotterdam clean-energy crew: canal-side coffee & heat-pump retrofit swap Thursday evening.`, minutesAgo: 1120, reactions: [{ emoji: '🇳🇱', count: 9 }] },
      { senderIdx: 3, text: `Boston Greentown Labs neighbors: informal Friday demo beers & climate hardware roundtable.`, minutesAgo: 880, reactions: [{ emoji: '🏛️', count: 8 }] },
    ];
  }

  // 11. GAMING & ESPORTS
  if (domain === 'gaming') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Patch breakdowns, competitive squads, game-engine tech, and late-night co-op runs.`, minutesAgo: 1440, reactions: [{ emoji: '🎮', count: 15 }, { emoji: '🔥', count: 9 }] },
        { senderIdx: 1, text: `Anyone test the new patch's tick-rate netcode update yet? Peekers' advantage around tight corners finally feels fair!`, minutesAgo: 1360, reactions: [{ emoji: '⚡', count: 12 }] },
        { senderIdx: 2, text: `Frame-time pacing is way smoother too — 1% lows jumped from 142 FPS to 198 FPS after turning off hardware-accelerated overlays.`, minutesAgo: 1270, reactions: [{ emoji: '🖥️', count: 9 }] },
        { senderIdx: 3, text: `Hot take for ${commName}: compact 12-hour handcrafted indie campaigns beat bloated 90-hour open worlds every single time.`, minutesAgo: 1140, reactions: [{ emoji: '💯', count: 16 }] },
        { senderIdx: 4, text: `Zero argument there! Tight level design + zero filler fetch quests is why we keep replaying classics.`, minutesAgo: 1030, reactions: [{ emoji: '🕹️', count: 11 }] },
        { senderIdx: 5, text: `Building a custom Hall-effect rapid-trigger keypad on weekends — actuation set to 0.2mm makes counter-strafing instantaneous.`, minutesAgo: 870, reactions: [{ emoji: '⌨️', count: 10 }] },
        { senderIdx: 0, text: `Who's queuing for ranked or co-op boss runs tonight in ${commName}? Drop your roles and region!`, minutesAgo: 180, reactions: [{ emoji: '🏆', count: 12 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Drop clutch replay clips, speedrun PBs, custom mods, and desk rigs.`, minutesAgo: 1440, reactions: [{ emoji: '🏆', count: 14 }] },
        { senderIdx: 1, text: `Just clipped a 1v4 overtime clutch with 0.4 seconds left on the defuse clock — hands were shaking!`, minutesAgo: 1340, reactions: [{ emoji: '🔥', count: 16 }] },
        { senderIdx: 2, text: `New Any% speedrun PB: shaved 11.4 seconds off by nailing the pixel-perfect ledge skip in Chapter 3!`, minutesAgo: 1170, reactions: [{ emoji: '⏱️', count: 13 }] },
        { senderIdx: 3, text: `Finished my custom Godot 4 roguelite boss fight prototype — 60 FPS bullet-hell patterns with reactive synth audio!`, minutesAgo: 940, reactions: [{ emoji: '👾', count: 12 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: LFG squad finder, mouse-DPI/eDPI converters, latency tweaks, and tournament brackets.`, minutesAgo: 1440, reactions: [{ emoji: '🎮', count: 12 }] },
        { senderIdx: 1, text: `LFG: Need 1 support & 1 flex player (NA-West / 9 PM PT) for tonight's weekend tournament bracket — chill comms only!`, minutesAgo: 1320, reactions: [{ emoji: '🤝', count: 9 }] },
        { senderIdx: 2, text: `Pinned our PC frame-pacing optimization guide: Reflex + VRR cap math (refresh rate minus 3 FPS) for lowest input lag.`, minutesAgo: 1120, reactions: [{ emoji: '⚡', count: 11 }] },
        { senderIdx: 3, text: `Updated this month's community scrim schedule and VOD review sign-up sheet in the channel pins.`, minutesAgo: 820, reactions: [{ emoji: '🗓️', count: 8 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Organize local LAN nights, arcade hangouts, and esports watch parties.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `Seattle & Bellevue gamers: weekend fighting-game & Smash local meetup this Saturday at 4 PM!`, minutesAgo: 1300, reactions: [{ emoji: '🕹️', count: 11 }] },
      { senderIdx: 2, text: `Seoul & Tokyo night owls: Finals watch party + PC bang squad queue next Sunday night!`, minutesAgo: 1090, reactions: [{ emoji: '🏆', count: 12 }] },
    ];
  }

  // 12. CHESS & STRATEGY
  if (domain === 'chess') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Opening prep, endgame technique, annotated post-mortems, and classical calculation.`, minutesAgo: 1440, reactions: [{ emoji: '♟️', count: 14 }, { emoji: '👑', count: 9 }] },
        { senderIdx: 1, text: `Finally crossed 2050 rapid after committing to 15 minutes of pure rook-endgame drills every morning instead of bullet spam!`, minutesAgo: 1360, reactions: [{ emoji: '🏆', count: 15 }] },
        { senderIdx: 2, text: `Congrats @${m1}! Lucena & Philidor positions alone probably saved you 80 rating points in time scrambles.`, minutesAgo: 1270, reactions: [{ emoji: '💡', count: 9 }] },
        { senderIdx: 3, text: `Anyone else loving the Rossolimo (1.e4 c5 2.Nf3 Nc6 3.Bb5) to sidestep 25 moves of razor-sharp Open Sicilian theory?`, minutesAgo: 1120, reactions: [{ emoji: '🧠', count: 11 }] },
        { senderIdx: 4, text: `Rossolimo gives such clean positional squeezes — even if Black avoids doubled c-pawns, your piece harmony is effortless.`, minutesAgo: 980, reactions: [{ emoji: '♟️', count: 8 }] },
        { senderIdx: 5, text: `Daily puzzle check: found a quiet king walk (Kf2-e3-d4) that zugzwangs Black's knight on move 41 — pure endgame art!`, minutesAgo: 740, reactions: [{ emoji: '✨', count: 10 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share your cleanest miniatures, exchange sacrifices, and OTB tournament games.`, minutesAgo: 1440, reactions: [{ emoji: '👑', count: 12 }] },
        { senderIdx: 1, text: `Played a thematic Rxc3 exchange sacrifice on move 17 in my Sunday classical league — opponent's light squares collapsed in 9 moves!`, minutesAgo: 1320, reactions: [{ emoji: '🔥', count: 14 }] },
        { senderIdx: 2, text: `Zero-blunder 94.6% accuracy win in a 52-move Caro-Kann endgame — annotated PGN pinned above for critique!`, minutesAgo: 1110, reactions: [{ emoji: '📈', count: 11 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Annotated PGN studies, endgame manuals, Spaced-Repetition repertoire decks, and tournament pairings.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 11 }] },
        { senderIdx: 1, text: `Pinned my curated 40-position practical rook endgame Lichess study — every pattern comes up constantly in real games.`, minutesAgo: 1290, reactions: [{ emoji: '♟️', count: 12 }] },
        { senderIdx: 2, text: `Book rec: 'Silman's Complete Endgame Course' + 'Dvoretsky's Endgame Manual' once you pass 1900 OTB.`, minutesAgo: 1040, reactions: [{ emoji: '📖', count: 9 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Find over-the-board chess clubs, park blitz tables, and weekend Swiss tournaments.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `NYC Washington Square & Bryant Park blitz meetup this Saturday at 1 PM — bringing 3 vinyl tournament boards + DGT clocks!`, minutesAgo: 1320, reactions: [{ emoji: '🗽', count: 12 }] },
      { senderIdx: 2, text: `London Chess & Espresso: casual 10+5 rapid games in Soho every Wednesday evening.`, minutesAgo: 1110, reactions: [{ emoji: '🇬🇧', count: 9 }] },
    ];
  }

  // 13. CULINARY & FERMENTATION
  if (domain === 'culinary') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Sourdough hydration, lacto-fermentation, knife work, spice blending, and food science.`, minutesAgo: 1440, reactions: [{ emoji: '🍳', count: 14 }, { emoji: '🍞', count: 10 }] },
        { senderIdx: 1, text: `Dropped my sourdough bulk fermentation temp by 2°C and extended cold retard to 18 hours — blistered crust + open honeycomb crumb!`, minutesAgo: 1350, reactions: [{ emoji: '🔥', count: 13 }] },
        { senderIdx: 2, text: `That cold retard flavor depth is unbeatable @${m1}! What percentage whole-grain rye or spelt did you blend in?`, minutesAgo: 1260 },
        { senderIdx: 1, text: `15% freshly milled red fife + 5% dark rye with 78% hydration — nutty aroma fills the entire apartment.`, minutesAgo: 1170, reactions: [{ emoji: '🌾', count: 10 }] },
        { senderIdx: 3, text: `Just jarred a 3% brine lacto-fermented peach & habanero hot sauce — bubbling steadily on day 4!`, minutesAgo: 1010, reactions: [{ emoji: '🌶️', count: 11 }] },
        { senderIdx: 4, text: `PSA for cast-iron fans: ultra-thin grapeseed oil layers polymerized at 240°C give a glass-smooth slidey-egg surface in two cycles.`, minutesAgo: 840, reactions: [{ emoji: '🍳', count: 9 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Drop crumb shots, plated experiments, ramen bowls, and fermentation jars.`, minutesAgo: 1440, reactions: [{ emoji: '🍜', count: 14 }] },
        { senderIdx: 1, text: `18-hour tonkotsu-style roasted mushroom & kombu tare ramen with hand-cut alkaline noodles — emulsified like velvet!`, minutesAgo: 1320, reactions: [{ emoji: '🔥', count: 15 }] },
        { senderIdx: 2, text: `First batch of homemade black garlic finished 21 days in my insulated rice-cooker setup — tastes like sweet balsamic fudge!`, minutesAgo: 1100, reactions: [{ emoji: '🧄', count: 12 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Baker's percentage spreadsheets, fermentation salinity charts, whetstone sharpening guides, and spice sources.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 11 }] },
        { senderIdx: 1, text: `Pinned our exact baker's percentage & dough-temp calculator (factors in flour temp, room temp, and friction factor).`, minutesAgo: 1280, reactions: [{ emoji: '⚖️', count: 10 }] },
        { senderIdx: 2, text: `1000/6000 whetstone bevel angle guide + leather strop tips for keeping Japanese carbon-steel gyutos razor sharp.`, minutesAgo: 1040, reactions: [{ emoji: '🔪', count: 9 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Coordinate starter swaps, spice market walks, and weekend tasting potlucks.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `SF Ferry Building farmers market walk + sourdough starter culture swap this Saturday at 9:30 AM!`, minutesAgo: 1310, reactions: [{ emoji: '🍞', count: 11 }] },
      { senderIdx: 2, text: `London Borough Market spice hunt & tasting lunch next Sunday — bring jars to split bulk Sichuan peppercorns!`, minutesAgo: 1080, reactions: [{ emoji: '🌶️', count: 9 }] },
    ];
  }

  // 14. BIOTECH & COMPUTATIONAL BIOLOGY
  if (domain === 'biotech') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Protein design, wet-lab automation, genomics pipelines, and open computational biology.`, minutesAgo: 1440, reactions: [{ emoji: '🧬', count: 14 }, { emoji: '🔬', count: 9 }] },
        { senderIdx: 1, text: `Just filtered 4,000 de-novo miniprotein binder candidates with RFdiffusion + ProteinMPNN — top 48 cleared 0.90 pLDDT and sub-1Å RMSD!`, minutesAgo: 1360, reactions: [{ emoji: '🔥', count: 13 }] },
        { senderIdx: 2, text: `Super crisp hit rate @${m1}! Are you expressing those 48 in yeast display first or straight to E. coli cell-free lysates?`, minutesAgo: 1270 },
        { senderIdx: 1, text: `Cell-free expression in 384-well plates so we can run binding kinetics assays inside 48 hours!`, minutesAgo: 1180, reactions: [{ emoji: '🧪', count: 10 }] },
        { senderIdx: 3, text: `Switched our single-cell RNA-seq preprocessing pipeline to Polars + AnnData backed mode — memory footprint dropped by 65%.`, minutesAgo: 1020, reactions: [{ emoji: '⚡', count: 9 }] },
        { senderIdx: 4, text: `Anyone writing custom Python protocols for Opentrons Flex robots to minimize viscous glycerol pipetting errors?`, minutesAgo: 840 },
        { senderIdx: 5, text: `Aspirating at 20 µL/s with a 2-second post-aspirate pause + reverse pipetting brought CV under 1.8%!`, minutesAgo: 710, reactions: [{ emoji: '🎯', count: 8 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Showcase molecular viewers, assay pipelines, open labware, and folding benchmarks.`, minutesAgo: 1440, reactions: [{ emoji: '🧬', count: 13 }] },
        { senderIdx: 1, text: `Built a browser-native Mol* trajectory inspector that overlays per-residue hydrogen-bond occupancy directly onto predicted folds!`, minutesAgo: 1330, reactions: [{ emoji: '✨', count: 12 }] },
        { senderIdx: 2, text: `Open-sourced our 3D-printable magnetic bead rack for 96-well DNA extraction — $14 BOM vs $450 commercial racks!`, minutesAgo: 1110, reactions: [{ emoji: '🛠️', count: 14 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Nextflow bioinformatics templates, protein-design notebooks, PDB datasets, and wet-lab SOPs.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 11 }] },
        { senderIdx: 1, text: `Pinned our zero-config ColabFold + ESM-3 batch screening template with automated PAE interface scoring.`, minutesAgo: 1290, reactions: [{ emoji: '🧬', count: 11 }] },
        { senderIdx: 2, text: `Clean Snakemake / Nextflow checklist for deterministic alignment & variant calling across cloud spot nodes.`, minutesAgo: 1040, reactions: [{ emoji: '💻', count: 9 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Meet computational biologists, lab engineers, and bio-founders locally.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `Boston / Kendall Square Bio-Builders: coffee & protein-design paper club Thursday at 5:30 PM!`, minutesAgo: 1320, reactions: [{ emoji: '🏛️', count: 11 }] },
      { senderIdx: 2, text: `South San Francisco Biotech crew: informal Friday lab-automation demo & lunch near Oyster Point.`, minutesAgo: 1090, reactions: [{ emoji: '🌉', count: 9 }] },
    ];
  }

  // 15. SECURITY & CRYPTOGRAPHY
  if (domain === 'security') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Applied cryptography, zero-knowledge proofs, kernel hardening, fuzzing, and threat modeling.`, minutesAgo: 1440, reactions: [{ emoji: '🛡️', count: 15 }, { emoji: '🔐', count: 10 }] },
        { senderIdx: 1, text: `Just finished porting our Halo2 circuit witness generator to SIMD-accelerated Rust — client-side proving time dropped from 2.9s to 640ms!`, minutesAgo: 1360, reactions: [{ emoji: '⚡', count: 14 }] },
        { senderIdx: 2, text: `640ms in-browser is wild @${m1}! Are you compiling to WASM with multi-threading via SharedArrayBuffer?`, minutesAgo: 1280 },
        { senderIdx: 1, text: `Yes, rayon-wasm across 8 Web Workers + precomputed lookup tables for the Poseidon hash rounds.`, minutesAgo: 1190, reactions: [{ emoji: '💡', count: 9 }] },
        { senderIdx: 3, text: `Caught a subtle integer-underflow edge case in a legacy ASN.1 certificate parser after 18 hours of coverage-guided fuzzing with libFuzzer!`, minutesAgo: 1060, reactions: [{ emoji: '🔍', count: 12 }] },
        { senderIdx: 4, text: `Anyone deploying eBPF LSM hooks in production to block unexpected child-process spawns inside distroless containers?`, minutesAgo: 910 },
        { senderIdx: 5, text: `Running Tetragon eBPF enforcement across 400 nodes — under 0.6% CPU overhead and instant alert fidelity.`, minutesAgo: 780, reactions: [{ emoji: '✅', count: 10 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share formal verification proofs, fuzz harnesses, CTF writeups, and crypto tooling.`, minutesAgo: 1440, reactions: [{ emoji: '🔐', count: 13 }] },
        { senderIdx: 1, text: `Verified our double-ratchet state machine in TLA+ across 14,000 simulated Byzantine message reorderings — zero invariant violations!`, minutesAgo: 1330, reactions: [{ emoji: '🏆', count: 15 }] },
        { senderIdx: 2, text: `Open-sourced a tiny constant-time Rust Ed25519 batch verifier with full side-channel timing test suite.`, minutesAgo: 1120, reactions: [{ emoji: '🛡️', count: 12 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Threat-modeling playbooks, fuzzing corpora, cryptographic audit checklists, and formal-methods notes.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 1, text: `Pinned our Rust + cargo-fuzz differential testing template for verifying parsers against reference implementations.`, minutesAgo: 1290, reactions: [{ emoji: '🛠️', count: 11 }] },
        { senderIdx: 2, text: `Clean reference guide to post-quantum hybrid ML-KEM-768 + X25519 TLS handshakes and packet size budgets.`, minutesAgo: 1050, reactions: [{ emoji: '🔐', count: 10 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Meet security researchers, cryptographers, and CTF squads in your city.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `Zurich & Berlin Crypto Circle: informal ZK proving meetup & dinner next Thursday evening!`, minutesAgo: 1310, reactions: [{ emoji: '🇨🇭', count: 11 }] },
      { senderIdx: 2, text: `San Francisco InfoSec & Hardware Hacking night: badge soldering & threat modeling Tuesday at 6:30 PM.`, minutesAgo: 1080, reactions: [{ emoji: '🌉', count: 9 }] },
    ];
  }

  // 16. HIGH-THROUGHPUT OSS SYSTEMS & INFRASTRUCTURE
  if (domain === 'systems') {
    if (section === 'general') {
      return [
        { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! Low-latency Rust/C++ systems, lock-free data structures, io_uring, distributed consensus, and profiling.`, minutesAgo: 1440, reactions: [{ emoji: '⚙️', count: 15 }, { emoji: '⚡', count: 10 }] },
        { senderIdx: 1, text: `Eliminated a nasty false-sharing bottleneck by padding our atomic ring-buffer head/tail pointers to 64-byte cache lines — throughput jumped 3.1x!`, minutesAgo: 1360, reactions: [{ emoji: '🔥', count: 14 }] },
        { senderIdx: 2, text: `Classic perf win @${m1}! Did perf c2c pinpoint the bouncing cache line right away?`, minutesAgo: 1280 },
        { senderIdx: 1, text: `Yep — perf c2c lit up HITM stalls on that exact struct within 10 seconds of sampling.`, minutesAgo: 1200, reactions: [{ emoji: '🎯', count: 10 }] },
        { senderIdx: 3, text: `Migrated our write-ahead log flush path to Linux io_uring with registered buffers: P99.9 write latency dropped from 4.6ms to 310µs!`, minutesAgo: 1080, reactions: [{ emoji: '🏎️', count: 12 }] },
        { senderIdx: 4, text: `Anyone running deterministic simulation testing (FoundationDB style) for Raft leader-election edge cases?`, minutesAgo: 940 },
        { senderIdx: 5, text: `Built a single-threaded seeded mock network in Rust — caught 3 split-brain bugs in 20 minutes that never showed up in staging!`, minutesAgo: 820, reactions: [{ emoji: '🧪', count: 13 }] },
        { senderIdx: 0, text: `What flamegraphs, allocators, or consensus bugs are folks hunting down in ${commName} this week?`, minutesAgo: 160, reactions: [{ emoji: '💻', count: 9 }] },
      ];
    }
    if (section === 'showcase') {
      return [
        { senderIdx: 0, text: `Welcome to ${chTag} in ${commName}! Share your OSS benchmarks, flamegraph wins, storage engines, and clean PRs.`, minutesAgo: 1440, reactions: [{ emoji: '🚀', count: 13 }] },
        { senderIdx: 1, text: `Released v0.8 of our embedded LSM-tree storage engine in Rust: sustains 1.2M point lookups/sec with zero-copy mmap reads!`, minutesAgo: 1330, reactions: [{ emoji: '🏆', count: 15 }] },
        { senderIdx: 2, text: `Built a tiny eBPF TCP retransmit visualizer that flags noisy neighbor NIC queues in real time.`, minutesAgo: 1120, reactions: [{ emoji: '📊', count: 12 }] },
      ];
    }
    if (section === 'resources') {
      return [
        { senderIdx: 0, text: `${commName} ${chTag}: Systems papers, Linux perf/eBPF cheat sheets, lock-free references, and benchmark harnesses.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 12 }] },
        { senderIdx: 1, text: `Pinned Brendan Gregg's flamegraph workflow + our minimal Criterion Rust micro-benchmarking checklist.`, minutesAgo: 1290, reactions: [{ emoji: '🔥', count: 11 }] },
        { senderIdx: 2, text: `Annotated reading list on Raft, Paxos Made Moderately Complex, and TigerBeetle deterministic simulation.`, minutesAgo: 1050, reactions: [{ emoji: '📄', count: 10 }] },
      ];
    }
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Connect with OSS maintainers, kernel hackers, and database engineers locally.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
      { senderIdx: 1, text: `SF Systems & Rust Meetup: lightning talks on io_uring and custom allocators in SOMA Thursday at 6:30 PM!`, minutesAgo: 1310, reactions: [{ emoji: '🌉', count: 11 }] },
      { senderIdx: 2, text: `Berlin Systems Coffee: Saturday morning flamegraph & database internals chat in Mitte.`, minutesAgo: 1080, reactions: [{ emoji: '🇩🇪', count: 9 }] },
    ];
  }

  // 17. DYNAMIC TOPIC-ALIGNED DIALOGUE (tailored cleanly to custom user-prompted servers)
  const vocab = DOMAIN_VOCAB[domain];
  const cityA = REGIONAL_CITIES[serverHash % REGIONAL_CITIES.length];
  const cityB = REGIONAL_CITIES[(serverHash + 5) % REGIONAL_CITIES.length];
  const cityC = REGIONAL_CITIES[(serverHash + 9) % REGIONAL_CITIES.length];

  if (section === 'general') {
    return [
      { senderIdx: 0, text: `Welcome to ${commName} (${chTag})! This is our main space for hands-on conversations around ${primaryTopic}, ${secondaryTopic}, and ${tertiaryTopic}.`, minutesAgo: 1440, reactions: [{ emoji: '👋', count: 12 }, { emoji: '🌟', count: 8 }] },
      { senderIdx: 1, text: `Excited to join ${commName}! Been experimenting with ${primaryTopic} workflows all month and eager to compare notes with practitioners here.`, minutesAgo: 1380, reactions: [{ emoji: '✨', count: 7 }] },
      { senderIdx: 2, text: `Welcome @${m1}! Which angle of ${primaryTopic} are you digging into right now — fundamentals or live ${secondaryTopic} builds?`, minutesAgo: 1310, reactions: [{ emoji: '🤝', count: 5 }] },
      { senderIdx: 1, text: `Mostly hands-on ${secondaryTopic} experiments — trying to make our ${primaryTopic} feedback loop faster and more repeatable.`, minutesAgo: 1240, reactions: [{ emoji: '💡', count: 7 }] },
      { senderIdx: 3, text: `Has anyone compared the latest open toolchains for ${primaryTopic} this season? Curious what actually held up in real use.`, minutesAgo: 1160 },
      { senderIdx: 4, text: `Simplifying our stack around clean ${secondaryTopic} primitives cut our setup friction in half without losing flexibility.`, minutesAgo: 1070, reactions: [{ emoji: '🎯', count: 8 }] },
      { senderIdx: 5, text: `Quick question for ${commName}: what's the #1 mistake newcomers make when combining ${primaryTopic} with ${tertiaryTopic}?`, minutesAgo: 970 },
      { senderIdx: 0, text: `Over-engineering the first draft before testing a tiny end-to-end slice! A 30-minute baseline teaches more than a week of planning.`, minutesAgo: 880, reactions: [{ emoji: '💯', count: 10 }] },
      { senderIdx: 2, text: `Seconding that — keeping a small validation harness around ${primaryTopic} caught three subtle issues before our demo.`, minutesAgo: 780, reactions: [{ emoji: '⚡', count: 7 }] },
      { senderIdx: 3, text: `Reminder that our ${commName} weekly lightning roundtable is Friday! Two short 10-minute breakdowns on ${secondaryTopic} and ${tertiaryTopic}.`, minutesAgo: 620, reactions: [{ emoji: '🗓️', count: 8 }] },
      { senderIdx: 4, text: `Count me in! Happy to walk through the before/after metrics from our latest ${primaryTopic} sprint.`, minutesAgo: 510, reactions: [{ emoji: '📊', count: 6 }] },
      { senderIdx: 5, text: `Always impressed by the signal-to-noise ratio in ${commName}. What ${primaryTopic} question is on everyone's desk today?`, minutesAgo: 140, reactions: [{ emoji: '🚀', count: 7 }] },
    ];
  }

  if (section === 'showcase') {
    return [
      { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Drop your ${primaryTopic} prototypes, field tests, and ${secondaryTopic} demos.`, minutesAgo: 1440, reactions: [{ emoji: '🚀', count: 12 }] },
      { senderIdx: 1, text: `Sharing my latest ${primaryTopic} prototype: simplified our ${secondaryTopic} workflow and cut manual effort by 3x!`, minutesAgo: 1360, reactions: [{ emoji: '🔥', count: 11 }] },
      { senderIdx: 2, text: `Clean execution @${m1}! The clear breakdown of how you handled ${tertiaryTopic} edge cases is super helpful.`, minutesAgo: 1270, reactions: [{ emoji: '👏', count: 7 }] },
      { senderIdx: 3, text: `Just open-sourced our lightweight starter template for ${commName} builders — docs and sample configs are pinned above!`, minutesAgo: 1120, reactions: [{ emoji: '📦', count: 9 }] },
      { senderIdx: 4, text: `Tested your repo locally — initialized cleanly in under a minute and the ${primaryTopic} output matched expectations.`, minutesAgo: 960, reactions: [{ emoji: '⭐', count: 8 }] },
      { senderIdx: 5, text: `Wrapped a 14-day community pilot focused on ${secondaryTopic} — 94% completion rate on first-run trials!`, minutesAgo: 720, reactions: [{ emoji: '📈', count: 10 }] },
    ];
  }

  if (section === 'resources') {
    return [
      { senderIdx: 0, text: `${commName} ${chTag} Vault: Starter kits, field guides, benchmarks, and peer-vetted references for ${primaryTopic}.`, minutesAgo: 1440, reactions: [{ emoji: '📚', count: 11 }] },
      { senderIdx: 1, text: `Pinned our quick-start checklist for ${primaryTopic} covering ${secondaryTopic} best practices and common gotchas.`, minutesAgo: 1340, reactions: [{ emoji: '📌', count: 9 }] },
      { senderIdx: 2, text: `Sharing a well-written primer on ${tertiaryTopic} — chapters 2 and 4 clarified several nuances we debated last week.`, minutesAgo: 1180, reactions: [{ emoji: '📄', count: 8 }] },
      { senderIdx: 3, text: `Compiled a directory of free open-source tools and starter datasets tailored for ${commName} practitioners.`, minutesAgo: 980, reactions: [{ emoji: '🛠️', count: 9 }] },
      { senderIdx: 4, text: `Drop any standout ${primaryTopic} guides or notebooks below so we can keep this ${chTag} shelf fresh!`, minutesAgo: 420, reactions: [{ emoji: '💬', count: 6 }] },
    ];
  }

  return [
    { senderIdx: 0, text: `Welcome to ${chTag} for ${commName}! Meet fellow ${primaryTopic} enthusiasts in your city for coffee and ${vocab.meetupSpot}s.`, minutesAgo: 1440, reactions: [{ emoji: '📍', count: 10 }] },
    { senderIdx: 1, text: `${cityA.flag} ${cityA.city} chapter: casual coffee & ${primaryTopic} show-and-tell near ${cityA.spot} this Saturday morning!`, minutesAgo: 1340, reactions: [{ emoji: '☕', count: 9 }] },
    { senderIdx: 2, text: `I'll be there @${m2}! Bringing my notebook and latest ${secondaryTopic} demo to share.`, minutesAgo: 1230, reactions: [{ emoji: '🙌', count: 7 }] },
    { senderIdx: 3, text: `${cityB.flag} ${cityB.city} crew: informal evening meetup near ${cityB.spot} next Thursday — great spot to swap ${primaryTopic} ideas!`, minutesAgo: 1080, reactions: [{ emoji: '🤝', count: 8 }] },
    { senderIdx: 4, text: `${cityC.flag} ${cityC.city} chapter: weekend co-working sprint focusing on ${tertiaryTopic} — DM to RSVP!`, minutesAgo: 860, reactions: [{ emoji: '🚀', count: 7 }] },
  ];
}

/**
 * Ensures dialogue reaches targetCount (22–28) using domain- and server-specific
 * augmentations tightly aligned with the server's exact topic and channel.
 */
function ensureTargetDialogue(
  current: RawDialogueEntry[],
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
  const result = [...current];
  const needed = targetCount - result.length;
  if (needed <= 0) return result;

  const vocab = DOMAIN_VOCAB[domain];
  const chTag = `#${channelName}`;

  const domainAugmentations: Record<SectionKey, string[]> = {
    general: [
      `Quick question for ${commName} folks working on ${primaryTopic}: how do you catch ${vocab.challenge} before it hits real usage?`,
      `Just ran a side-by-side check with ${vocab.toolA} vs ${vocab.toolB} on our ${secondaryTopic} workflow — surprised how cleanly ${vocab.toolA} held up.`,
      `One small win from today's ${primaryTopic} session: tightening our ${vocab.artifact} checks bumped consistency up near ${vocab.metric}.`,
      `Anyone in ${chTag} looking to trade 15 minutes of peer review on a ${tertiaryTopic} setup this week? Happy to swap notes via DM!`,
      `Love how practical the ${commName} threads stay — seeing real ${vocab.focusNoun} trade-offs beats abstract blog posts every time.`,
      `Bookmarking that tip on ${secondaryTopic} from earlier — immediately cleared a snag we'd been chasing since Tuesday.`,
      `Quick pulse check for ${commName}: what's the one ${vocab.toolB} trick you wish you had learned six months sooner?`,
      `Wrapping up tonight's ${primaryTopic} notes — drop any fresh ${vocab.focusNoun} questions before tomorrow's deep dive!`,
      `For newcomers joining ${commName} in ${chTag}: skim the pinned ${vocab.artifact} walkthrough, then jump right into the thread!`,
      `Testing a leaner ${tertiaryTopic} approach tomorrow morning — will post honest numbers back here once the run completes.`,
      `Curious if anyone here has paired ${primaryTopic} with lightweight automated sanity tests for ${secondaryTopic}?`,
      `Great energy across ${commName} today — always leave ${chTag} with at least two concrete ideas to try out.`,
    ],
    showcase: [
      `Pushed a quick interactive sandbox for our ${primaryTopic} build in ${commName} — pinned the walkthrough right at the top of ${chTag}!`,
      `Ran our ${vocab.artifact} continuously overnight to test ${vocab.challenge}: zero drift and steady ${vocab.metric} from start to finish!`,
      `Big thanks to everyone in ${commName} who critiqued v1 last week — your ${secondaryTopic} suggestions made this iteration twice as sharp.`,
      `Comparing our baseline vs the new ${vocab.toolA} build: cleaner output across every ${tertiaryTopic} test case we threw at it.`,
      `Open-sourced the full configuration and reproduction steps for this ${primaryTopic} experiment so anyone in ${chTag} can fork it.`,
      `Uploaded a quick before/after comparison graph showing how ${vocab.toolB} smoothed out our ${vocab.focusNoun} curve.`,
      `Next milestone for this ${commName} build: shrinking the footprint so the entire ${vocab.artifact} runs comfortably offline.`,
      `Seriously inspiring wave of ${primaryTopic} and ${secondaryTopic} builds in ${chTag} this week — raising the craft bar!`,
      `Just tagged v1.${2 + (seed % 7)} of our community ${tertiaryTopic} demo with cleaner onboarding and live presets.`,
      `Drop a screenshot or quick clip of whatever ${primaryTopic} experiment is on your desk — WIP builds are always welcome here!`,
    ],
    resources: [
      `Added a fresh ${primaryTopic} comparison matrix to the ${commName} vault: contrasts ${vocab.toolA}, ${vocab.toolB}, and setup complexity.`,
      `Pinned a concise 5-minute setup guide in ${chTag} for getting a reproducible ${vocab.artifact} environment running cleanly.`,
      `Uploaded a printable reference sheet covering core ${secondaryTopic} formulas, diagnostic checks, and ${vocab.challenge} fixes.`,
      `Curated a shortlist of vetted open-source repos and field notes tailored specifically for ${commName} practitioners.`,
      `Indexed last month's ${primaryTopic} workshop slides and example configs under searchable tags in the channel pins.`,
      `Have a favorite ${tertiaryTopic} tutorial, dataset, or tool that helped you master ${vocab.focusNoun}? Drop it in ${chTag}!`,
      `Updated the ${commName} troubleshooting FAQ with verified fixes for the top 6 ${vocab.toolA} environment quirks.`,
      `Shared a minimal starter template for ${secondaryTopic} so newcomers can skip boilerplate and jump straight into experimenting.`,
      `Added annotated notes from our latest ${primaryTopic} deep dive — timestamped links to the best walkthrough segments included.`,
      `Keeping this ${commName} resource shelf crisp and current is a team effort — huge thanks to everyone contributing verified links!`,
    ],
    local: [
      `Quick reminder for upcoming ${commName} city chapters: bring a quick ${primaryTopic} demo or ${vocab.artifact} sketch if you'd like feedback!`,
      `Photos and takeaways from last week's ${REGIONAL_CITIES[(seed + 2) % REGIONAL_CITIES.length].city} ${vocab.meetupSpot} are up in the pins!`,
      `Planning next month's ${REGIONAL_CITIES[(seed + 4) % REGIONAL_CITIES.length].city} coffee & ${secondaryTopic} hangout — drop neighborhood votes below.`,
      `Feel free to DM any ${commName} member in your metro area to co-work at a local cafe and swap ${primaryTopic} notes.`,
      `Awesome seeing real friendships and ${tertiaryTopic} collaborations spark out of these local ${commName} meetups!`,
      `New in ${REGIONAL_CITIES[(seed + 6) % REGIONAL_CITIES.length].city} or just visiting? Say hi in ${chTag} — our chapter regulars love hosting visitors.`,
      `Two 10-minute lightning-talk slots are still open for next month's regional ${vocab.meetupSpot} — ping a chapter lead to claim one!`,
      `${REGIONAL_CITIES[(seed + 8) % REGIONAL_CITIES.length].flag} ${REGIONAL_CITIES[(seed + 8) % REGIONAL_CITIES.length].city} crew: grabbing espresso near ${REGIONAL_CITIES[(seed + 8) % REGIONAL_CITIES.length].spot} this Sunday to talk ${primaryTopic}!`,
      `${REGIONAL_CITIES[(seed + 11) % REGIONAL_CITIES.length].flag} ${REGIONAL_CITIES[(seed + 11) % REGIONAL_CITIES.length].city} folks in ${commName}: organizing a small ${vocab.toolA} study table next Wednesday night.`,
      `Looking forward to meeting more ${commName} builders face-to-face this month — safe travels to everyone heading out!`,
    ],
  };

  const pool = domainAugmentations[section];
  const safeMod = Math.max(6, memberCount);
  for (let i = 0; i < needed; i++) {
    const textItem = pool[(seed + i) % pool.length];
    const minsAgo = Math.max(8, 125 - i * 9);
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
      /^(yes|agreed|exactly|likewise|i'll be there|count me in|you're on|only 48kb|cached to|bond dimension|deferred signup|temperature-scaled|55\.4mm|analytic simplex|both —|15% freshly|cell-free)/i.test(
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

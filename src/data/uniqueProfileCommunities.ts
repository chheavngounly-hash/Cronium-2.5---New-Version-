import {
  INITIAL_COMMUNITIES,
  aiNexusAvatar,
  cosmicOrbitalAvatar,
  bipedalRoboticsAvatar,
  quantumTopologyAvatar,
  gameEngineAvatar,
  alpineExplorersAvatar,
  analogSynthAvatar,
  creativeCanvasAvatar,
  ventureBuildersAvatar,
  roboticsServerAvatar,
  startupServerAvatar,
  researchServerAvatar,
  digitalArtServerAvatar,
  musicServerAvatar,
  travelServerAvatar,
  neuralBrainAvatar,
  neuralDatacenterAvatar,
  deepChipAvatar,
  earthSpaceAvatar,
  plantSeedlingAvatar,
  gamingControllerAvatar,
} from './mockData';

export interface NetworkCommunityItem {
  id: string;
  name: string;
  avatar: string;
  category: string;
  membersLabel: string;
  status: string;
  isOnlineStatus: boolean;
  mutualLabel: string;
}

interface CommunityDomainBlueprint {
  key: string;
  avatars: string[];
  categories: string[];
  prefixes: string[];
  cores: string[];
  suffixes: string[];
}

const COMMUNITY_DOMAIN_BLUEPRINTS: CommunityDomainBlueprint[] = [
  {
    key: 'ai_systems',
    avatars: [aiNexusAvatar, neuralBrainAvatar, neuralDatacenterAvatar],
    categories: [
      'Artificial Intelligence · Systems',
      'Foundation Models · Inference',
      'Multi-Agent · Alignment',
      'MLOps · Evaluation',
      'Distributed Training · Kernels',
      'Reasoning Systems · Benchmarks',
    ],
    prefixes: [
      'Applied',
      'Frontier',
      'Sparse',
      'Agentic',
      'Neural',
      'Adaptive',
      'Federated',
      'Latent',
      'Precision',
      'Verifiable',
      'Multimodal',
      'Open-Weight',
    ],
    cores: [
      'Inference',
      'Alignment',
      'Transformer',
      'Tensor',
      'Reasoning',
      'Distillation',
      'Synthetic Data',
      'Interpretability',
      'Vector Search',
      'Agent',
      'Evaluation',
      'Compute',
    ],
    suffixes: [
      'Collective',
      'Guild',
      'Lab',
      'Foundry',
      'Circle',
      'Forum',
      'Consortium',
      'Commons',
      'Network',
      'Exchange',
    ],
  },
  {
    key: 'quantum_crypto',
    avatars: [quantumTopologyAvatar, deepChipAvatar, researchServerAvatar],
    categories: [
      'Quantum Computing · Cryptography',
      'Zero-Knowledge · Formal Proofs',
      'Post-Quantum · Protocols',
      'Error Correction · Qubits',
      'Mesh Privacy · Consensus',
      'Applied Math · Security',
    ],
    prefixes: [
      'Post-Quantum',
      'Zero-Knowledge',
      'Topological',
      'Fault-Tolerant',
      'Lattice',
      'Cryptographic',
      'Deterministic',
      'Homomorphic',
      'Photonic',
      'Formal',
      'Verifiable',
      'Sovereign',
    ],
    cores: [
      'Proof',
      'Qubit',
      'Cipher',
      'Protocol',
      'Enclave',
      'Verification',
      'Ledger',
      'Entanglement',
      'Mesh',
      'Circuit',
      'Key-Exchange',
      'Security',
    ],
    suffixes: [
      'Collective',
      'Council',
      'Alliance',
      'Lab',
      'Society',
      'Fellowship',
      'Forum',
      'Guild',
      'Network',
      'Circle',
    ],
  },
  {
    key: 'robotics_hardware',
    avatars: [bipedalRoboticsAvatar, roboticsServerAvatar, deepChipAvatar],
    categories: [
      'Robotics · Edge Perception',
      'Semiconductors · Silicon Core',
      'Actuators · Motion Control',
      'Autonomous Systems · SLAM',
      'Embedded Firmware · FPGA',
      'Mechatronics · Field Ops',
    ],
    prefixes: [
      'Autonomous',
      'Dexterous',
      'Bipedal',
      'Embedded',
      'Tactile',
      'Edge',
      'Precision',
      'Kinematic',
      'Micro-Silicon',
      'Swarm',
      'Haptic',
      'Modular',
    ],
    cores: [
      'Robotics',
      'Actuator',
      'Silicon',
      'Firmware',
      'Control',
      'Perception',
      'Telemetry',
      'Locomotion',
      'Mechatronics',
      'Sensor Fusion',
      'Hardware',
      'Photolithography',
    ],
    suffixes: [
      'Guild',
      'Foundry',
      'Lab',
      'Workshop',
      'Collective',
      'Alliance',
      'Syndicate',
      'Commons',
      'Circle',
      'Hub',
    ],
  },
  {
    key: 'aerospace_orbital',
    avatars: [cosmicOrbitalAvatar, earthSpaceAvatar, researchServerAvatar],
    categories: [
      'Aerospace · Orbital Telemetry',
      'RF Links · Constellation Ops',
      'Propulsion · Flight Dynamics',
      'Deep Space · Astrodynamics',
      'Satellite Imaging · Earth Obs',
      'Avionics · Mission Systems',
    ],
    prefixes: [
      'Orbital',
      'Cislunar',
      'Deep-Space',
      'Low-Earth',
      'Heliocentric',
      'Stratospheric',
      'Telemetry',
      'Apogee',
      'Meridian',
      'Starlight',
      'Trajectory',
      'Suborbital',
    ],
    cores: [
      'Propulsion',
      'Constellation',
      'Avionics',
      'Astrodynamics',
      'Downlink',
      'Flight Ops',
      'Navigation',
      'Payload',
      'Spectroscopy',
      'Ground Station',
      'Orbital Mechanics',
      'Remote Sensing',
    ],
    suffixes: [
      'Network',
      'Society',
      'Collective',
      'Observatory',
      'Forum',
      'Guild',
      'Consortium',
      'Alliance',
      'Circle',
      'Lab',
    ],
  },
  {
    key: 'ventures_product',
    avatars: [ventureBuildersAvatar, startupServerAvatar, aiNexusAvatar],
    categories: [
      'Startups · Deep Tech Capital',
      'Product Architecture · Scale',
      'Go-To-Market · Enterprise',
      'Founder Ops · Seed Stage',
      'Developer Tools · Growth',
      'Category Design · Strategy',
    ],
    prefixes: [
      'Zero-to-One',
      'Seed-Stage',
      'Deep-Tech',
      'Operator',
      'Principal',
      'Category',
      'Velocity',
      'Bootstrap',
      'Global',
      'Technical',
      'Series-A',
      'Independent',
    ],
    cores: [
      'Founder',
      'Product',
      'Venture',
      'Distribution',
      'Architecture',
      'Scale',
      'DevTools',
      'Strategy',
      'Revenue',
      'Playbook',
      'Platform',
      'Ecosystem',
    ],
    suffixes: [
      'Builders',
      'Syndicate',
      'Council',
      'Roundtable',
      'Collective',
      'Network',
      'Forum',
      'Circle',
      'Exchange',
      'Alliance',
    ],
  },
  {
    key: 'design_hci',
    avatars: [creativeCanvasAvatar, digitalArtServerAvatar, startupServerAvatar],
    categories: [
      'Interaction Design · Interfaces',
      'Design Systems · Typography',
      'Spatial UX · Motion Craft',
      'Creative Coding · Shaders',
      'Brand Architecture · Visuals',
      'Human Factors · Prototyping',
    ],
    prefixes: [
      'Spatial',
      'Tactile',
      'Editorial',
      'Kinetic',
      'Minimal',
      'Adaptive',
      'Generative',
      'Swiss-Grid',
      'Ambient',
      'Human-Centered',
      'Expressive',
      'Modular',
    ],
    cores: [
      'Interface',
      'Typography',
      'Interaction',
      'Design System',
      'Motion',
      'Prototyping',
      'Visual Craft',
      'HCI',
      'Canvas',
      'Wayfinding',
      'Micro-Interaction',
      'Component',
    ],
    suffixes: [
      'Atelier',
      'Studio',
      'Lab',
      'Collective',
      'Guild',
      'Salon',
      'Circle',
      'Commons',
      'Forum',
      'Society',
    ],
  },
  {
    key: 'simulation_graphics',
    avatars: [gameEngineAvatar, gamingControllerAvatar, creativeCanvasAvatar],
    categories: [
      'Graphics · Physics Compute',
      'WebGPU · Real-Time Shaders',
      'Procedural Worlds · Engines',
      'Game Architecture · Netcode',
      'Raytracing · Rendering',
      'Interactive Audio · Physics',
    ],
    prefixes: [
      'Real-Time',
      'Procedural',
      'Volumetric',
      'Isometric',
      'Sub-Millisecond',
      'GPU-Native',
      'Physically-Based',
      'Voxel',
      'Deterministic',
      'Indie',
      'Next-Gen',
      'Low-Level',
    ],
    cores: [
      'Shader',
      'Rendering',
      'Netcode',
      'Physics Engine',
      'Simulation',
      'Raytracing',
      'Worldbuilding',
      'Framegraph',
      'ECS',
      'Pipeline',
      'Compute',
      'Animation',
    ],
    suffixes: [
      'Collective',
      'Guild',
      'Foundry',
      'Lab',
      'Workshop',
      'Forum',
      'Network',
      'Circle',
      'Commons',
      'Hub',
    ],
  },
  {
    key: 'audio_dsp',
    avatars: [analogSynthAvatar, musicServerAvatar, creativeCanvasAvatar],
    categories: [
      'Audio Engineering · Signal Lab',
      'Modular Synthesis · Acoustics',
      'Spatial Sound · Mastering',
      'DSP Firmware · Audio Plugins',
      'Live Scoring · Composition',
      'Psychoacoustics · Studio Gear',
    ],
    prefixes: [
      'Acoustic',
      'Analog',
      'Modular',
      'Spatial',
      'Harmonic',
      'Polyphonic',
      'Tape-Warm',
      'Sub-Bass',
      'Binaural',
      'Electro-Acoustic',
      'Spectral',
      'Studio',
    ],
    cores: [
      'DSP',
      'Synthesis',
      'Mastering',
      'Soundscape',
      'Acoustics',
      'Signal Flow',
      'Eurorack',
      'Audio Plugin',
      'Foley',
      'Resonance',
      'Field Recording',
      'Mixing',
    ],
    suffixes: [
      'Lab',
      'Collective',
      'Atelier',
      'Society',
      'Circle',
      'Guild',
      'Studio',
      'Forum',
      'Commons',
      'Session',
    ],
  },
  {
    key: 'biotech_science',
    avatars: [researchServerAvatar, plantSeedlingAvatar, neuralBrainAvatar],
    categories: [
      'Protein Folding · Genomics',
      'Peer Review · Open Science',
      'Bioinformatics · Wet Labs',
      'Neuroscience · Diagnostics',
      'Materials Science · Polymers',
      'Longevity · Clinical Data',
    ],
    prefixes: [
      'Computational',
      'Molecular',
      'Cellular',
      'Open-Science',
      'Structural',
      'Translational',
      'Synthetic',
      'Biomedical',
      'Proteomic',
      'Genomic',
      'Precision',
      'Quantitative',
    ],
    cores: [
      'Biology',
      'Genomics',
      'Protein Design',
      'Neuroscience',
      'Biomaterials',
      'Diagnostics',
      'Assay',
      'Microfluidics',
      'Cell Engineering',
      'Research',
      'Pathways',
      'Discovery',
    ],
    suffixes: [
      'Fellows',
      'Circle',
      'Consortium',
      'Lab',
      'Society',
      'Forum',
      'Collective',
      'Alliance',
      'Commons',
      'Network',
    ],
  },
  {
    key: 'climate_energy',
    avatars: [plantSeedlingAvatar, alpineExplorersAvatar, earthSpaceAvatar],
    categories: [
      'Microgrids · Storage Systems',
      'Clean Energy · Carbon Tech',
      'Battery Chemistry · EVs',
      'Climate Modeling · Hydrology',
      'Circular Materials · Agritech',
      'Grid Optimization · Renewables',
    ],
    prefixes: [
      'Grid-Scale',
      'Net-Zero',
      'Regenerative',
      'Solid-State',
      'Circular',
      'Distributed',
      'Geothermal',
      'Solar-Flux',
      'Oceanic',
      'Watershed',
      'Carbon-Aware',
      'Resilient',
    ],
    cores: [
      'CleanTech',
      'Microgrid',
      'Battery',
      'Energy Storage',
      'Climate Data',
      'Electrification',
      'Direct-Air',
      'Hydrology',
      'Materials',
      'Power Electronics',
      'Sustainability',
      'Grid Ops',
    ],
    suffixes: [
      'Alliance',
      'Lab',
      'Collective',
      'Forum',
      'Network',
      'Council',
      'Consortium',
      'Commons',
      'Guild',
      'Foundry',
    ],
  },
  {
    key: 'systems_oss',
    avatars: [neuralDatacenterAvatar, deepChipAvatar, aiNexusAvatar],
    categories: [
      'Compilers · Embedded Rust',
      'Distributed Databases · Raft',
      'Kernel Hacking · eBPF',
      'Cloud Native · Networking',
      'High-Frequency · Storage',
      'Open Source · Maintainers',
    ],
    prefixes: [
      'Deterministic',
      'Zero-Copy',
      'Lock-Free',
      'Kernel-Space',
      'Memory-Safe',
      'Bare-Metal',
      'High-Throughput',
      'Distributed',
      'Cloud-Native',
      'Low-Latency',
      'Polyglot',
      'Resilient',
    ],
    cores: [
      'Systems',
      'Compiler',
      'Storage Engine',
      'Networking',
      'Runtime',
      'Database',
      'eBPF',
      'Consensus',
      'Observability',
      'Scheduler',
      'Toolchain',
      'Infrastructure',
    ],
    suffixes: [
      'Guild',
      'Collective',
      'Commons',
      'Forum',
      'Foundry',
      'Circle',
      'Network',
      'Lab',
      'Society',
      'Council',
    ],
  },
  {
    key: 'outdoor_expedition',
    avatars: [alpineExplorersAvatar, travelServerAvatar, earthSpaceAvatar],
    categories: [
      'Endurance · Outdoor Leadership',
      'Field Photography · Nomads',
      'Alpine Routes · Cartography',
      'Remote Work · Global Chapters',
      'Sailing · Coastal Navigation',
      'Ultralight Gear · Expeditions',
    ],
    prefixes: [
      'Alpine',
      'High-Altitude',
      'Backcountry',
      'Coastal',
      'Nordic',
      'Pacific',
      'Transcontinental',
      'Nomadic',
      'Trailhead',
      'Wayfarer',
      'Summit',
      'Ridgeline',
    ],
    cores: [
      'Expedition',
      'Trail',
      'Cartography',
      'Endurance',
      'Fieldcraft',
      'Overland',
      'Mountaineering',
      'Navigation',
      'Chapter',
      'Trekking',
      'Voyage',
      'Outpost',
    ],
    suffixes: [
      'Guild',
      'Club',
      'Society',
      'Collective',
      'Circle',
      'Network',
      'Fellowship',
      'Commons',
      'Chapter',
      'Crew',
    ],
  },
];

const ALL_COMMUNITY_AVATARS: string[] = [
  aiNexusAvatar,
  quantumTopologyAvatar,
  bipedalRoboticsAvatar,
  ventureBuildersAvatar,
  cosmicOrbitalAvatar,
  researchServerAvatar,
  startupServerAvatar,
  creativeCanvasAvatar,
  analogSynthAvatar,
  gameEngineAvatar,
  alpineExplorersAvatar,
  roboticsServerAvatar,
  digitalArtServerAvatar,
  musicServerAvatar,
  travelServerAvatar,
  neuralBrainAvatar,
  neuralDatacenterAvatar,
  deepChipAvatar,
  earthSpaceAvatar,
  plantSeedlingAvatar,
  gamingControllerAvatar,
];

function stableHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function normalizePersonKey(profileId: string, profileName: string): string {
  const canonName = (profileName || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');
  if (canonName) return canonName;
  return (profileId || 'member').trim().toLowerCase();
}

// Pre-seed with all existing app communities so no profile duplicates Jennies' or catalog servers
const globallyClaimedCommunityNames = new Set<string>(
  INITIAL_COMMUNITIES.map((c) => c.name.trim().toLowerCase())
);

// Track unique member counts lightly so items inside and across profiles feel varied
const communitiesByProfileKey = new Map<string, NetworkCommunityItem[]>();
let globalAllocationCounter = 0;

function buildCandidateName(
  domain: CommunityDomainBlueprint,
  pIdx: number,
  cIdx: number,
  sIdx: number
): string {
  const prefix = domain.prefixes[pIdx % domain.prefixes.length];
  const core = domain.cores[cIdx % domain.cores.length];
  const suffix = domain.suffixes[sIdx % domain.suffixes.length];
  return `${prefix} ${core} ${suffix}`;
}

function allocateExclusiveCommunity(
  personKey: string,
  profileSeed: number,
  itemIndex: number,
  usedAvatarsInProfile: Set<string>,
  usedCategoriesInProfile: Set<string>
): NetworkCommunityItem {
  const domainCount = COMMUNITY_DOMAIN_BLUEPRINTS.length;
  // Give each profile a distinct domain preference spread while cycling through multiple domains
  const baseDomainOffset = (profileSeed + itemIndex * 5) % domainCount;

  let chosenName = '';
  let chosenDomain = COMMUNITY_DOMAIN_BLUEPRINTS[baseDomainOffset];
  let chosenSeed = stableHash(`${personKey}::comm::${itemIndex}`);

  // Probe deterministic combinations first, then widen with globalAllocationCounter until globally unclaimed
  for (let attempt = 0; attempt < 240; attempt++) {
    const seq = globalAllocationCounter + attempt;
    const dIdx = (baseDomainOffset + Math.floor(attempt / 12)) % domainCount;
    const domain = COMMUNITY_DOMAIN_BLUEPRINTS[dIdx];
    const h = stableHash(`${personKey}::${itemIndex}::${seq}::${attempt}`);
    const pIdx = (h + itemIndex * 3 + attempt) % domain.prefixes.length;
    const cIdx = ((h >>> 4) + itemIndex * 7 + attempt * 5) % domain.cores.length;
    const sIdx = ((h >>> 8) + itemIndex * 11 + attempt * 3) % domain.suffixes.length;
    const candidate = buildCandidateName(domain, pIdx, cIdx, sIdx);
    const sig = candidate.toLowerCase();

    if (!globallyClaimedCommunityNames.has(sig)) {
      globallyClaimedCommunityNames.add(sig);
      chosenName = candidate;
      chosenDomain = domain;
      chosenSeed = h;
      globalAllocationCounter += 1;
      break;
    }
  }

  // Guaranteed unique fallback even after tens of thousands of profiles
  if (!chosenName) {
    globalAllocationCounter += 1;
    const domain = COMMUNITY_DOMAIN_BLUEPRINTS[globalAllocationCounter % domainCount];
    const prefix = domain.prefixes[globalAllocationCounter % domain.prefixes.length];
    const core = domain.cores[(globalAllocationCounter * 3) % domain.cores.length];
    chosenName = `${prefix} ${core} Chapter ${globalAllocationCounter}`;
    globallyClaimedCommunityNames.add(chosenName.toLowerCase());
    chosenDomain = domain;
    chosenSeed = stableHash(chosenName);
  }

  // Pick a distinct avatar within this profile whenever possible
  let avatar = chosenDomain.avatars[(chosenSeed + itemIndex) % chosenDomain.avatars.length];
  if (usedAvatarsInProfile.has(avatar)) {
    const altDomainAvatar = chosenDomain.avatars.find((a) => !usedAvatarsInProfile.has(a));
    if (altDomainAvatar) {
      avatar = altDomainAvatar;
    } else {
      const altAny = ALL_COMMUNITY_AVATARS.find((a) => !usedAvatarsInProfile.has(a));
      if (altAny) avatar = altAny;
    }
  }
  usedAvatarsInProfile.add(avatar);
  if (usedAvatarsInProfile.size >= ALL_COMMUNITY_AVATARS.length) {
    usedAvatarsInProfile.clear();
  }

  // Pick a category avoiding immediate repeats in the same profile
  let category =
    chosenDomain.categories[(chosenSeed + itemIndex * 2) % chosenDomain.categories.length];
  if (usedCategoriesInProfile.has(category)) {
    const altCat = chosenDomain.categories.find((c) => !usedCategoriesInProfile.has(c));
    if (altCat) category = altCat;
  }
  usedCategoriesInProfile.add(category);

  // Distinct member count (184..968), online count, status, and mutual count
  const membersCount = 184 + ((chosenSeed * 13 + itemIndex * 37 + globalAllocationCounter * 7) % 785);
  const onlineCount = Math.max(
    18,
    Math.min(
      Math.floor(membersCount * 0.34),
      26 + ((chosenSeed + itemIndex * 19) % 182)
    )
  );

  const statusRoll = (chosenSeed + itemIndex) % 7;
  let status: string;
  let isOnlineStatus = true;
  if (statusRoll === 0) {
    status = `Verified · ${onlineCount} Online`;
  } else if (statusRoll === 1) {
    status = `Host · Live Discussion`;
  } else if (statusRoll === 2) {
    status = `Core Member · Active`;
  } else if (statusRoll === 3) {
    status = `Quiet · ${Math.max(14, Math.floor(onlineCount * 0.45))} Online`;
    isOnlineStatus = false;
  } else if (statusRoll === 4) {
    status = `Weekend Sync · ${Math.max(19, Math.floor(onlineCount * 0.55))} Online`;
    isOnlineStatus = false;
  } else {
    status = `Active · ${onlineCount} Online`;
  }

  const mutualCount = 3 + ((chosenSeed + itemIndex * 5) % 29);

  return {
    id: `ucomm_${stableHash(`${personKey}::${chosenName}`).toString(36)}_${itemIndex + 1}`,
    name: chosenName,
    avatar,
    category,
    membersLabel: `${membersCount.toLocaleString()} members`,
    status,
    isOnlineStatus,
    mutualLabel: `${mutualCount} mutual connections`,
  };
}

/**
 * Returns a strictly unique, globally non-overlapping list of Communities for a given profile.
 * Every profile receives its own exclusive communities (never duplicated in any other profile
 * and never colliding with Jennies' joined communities).
 */
export function getUniqueCommunitiesForProfile(
  profileId: string,
  profileName: string,
  count: number
): NetworkCommunityItem[] {
  const personKey = normalizePersonKey(profileId, profileName);
  const targetCount = Math.max(1, Math.min(64, Math.round(count || 8)));

  const existing = communitiesByProfileKey.get(personKey) ?? [];
  if (existing.length >= targetCount) {
    return existing.slice(0, targetCount);
  }

  const profileSeed = stableHash(`profile_communities::${personKey}`);
  const usedAvatars = new Set<string>(existing.map((c) => c.avatar));
  const usedCategories = new Set<string>(existing.map((c) => c.category));
  const nextList = [...existing];

  for (let i = existing.length; i < targetCount; i++) {
    nextList.push(
      allocateExclusiveCommunity(personKey, profileSeed, i, usedAvatars, usedCategories)
    );
  }

  communitiesByProfileKey.set(personKey, nextList);
  return nextList;
}

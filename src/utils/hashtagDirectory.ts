import { Post } from '../types/social';
import { INITIAL_SOCIAL_POSTS } from '../data/mockSocialPosts';
import { COMPREHENSIVE_FRESH_POSTS } from '../data/freshFeedPostsData';
import { DEDICATED_USER_POSTS } from '../data/userPostsData';
import {
  portraitAlexanderPatrick,
  portraitAnnaSan,
  portraitElenaRostova,
  portraitHiroshiTanaka,
  portraitLiamChen,
  portraitMarcusVance,
  portraitPriyaPatel,
  portraitZoeKim,
  portraitTariqAlmansoor,
  portraitAmaraOkafor,
  portraitGeorgeAllan,
  portraitClassieWilley,
  jenniesPortrait,
} from '../data/mockData';

export type BrandLogoVariant =
  | 'a16z'
  | 'ycombinator'
  | 'stanford'
  | 'jaxa'
  | 'neuralmesh'
  | 'cerebras'
  | 'nvidia'
  | 'mlir'
  | 'riscv'
  | 'cronium'
  | 'rwc'
  | 'sep'
  | 'aeon'
  | 'oxfordethics'
  | 'sierraclub'
  | 'alltrails'
  | 'patagonia'
  | 'hbr'
  | 'stripepress'
  | 'calmwork'
  | 'breakthrough'
  | 'mitclimate'
  | 'nrel'
  | 'allenbrain'
  | 'broad'
  | 'cern'
  | 'aps'
  | 'nasa'
  | 'eso'
  | 'aes'
  | 'ableton'
  | 'siggraph'
  | 'dezeen'
  | 'sca'
  | 'slowfood'
  | 'linux'
  | 'rust'
  | 'ieee'
  | 'eff'
  | 'calmscience';

export interface BrandPageInfo {
  kind: 'organization';
  name: string;
  verified: boolean;
  pillText: string;
  activityUnit: string;
  logoVariant: BrandLogoVariant;
  tag: string;
  followers: number;
  weeklyActivity: number;
  description: string;
}

export interface HashtagMetadata {
  tag: string;
  displayTag: string;
  description: string;
  baseFollowers: number;
  weeklyPosts: number;
  activityUnit: string;
  category: string;
  relatedTags: string[];
  isSpecificBrand: boolean;
  brand?: BrandPageInfo;
  relatedPages: BrandPageInfo[];
}

export const cleanHashtag = (raw: string): string => {
  return raw.trim().replace(/^#+/, '');
};

export const normalizeHashtagKey = (raw: string): string => {
  return cleanHashtag(raw)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
};

export const formatHashtagDisplay = (raw: string): string => {
  const cleaned = cleanHashtag(raw);
  return `#${cleaned}`;
};

export const SPECIFIC_BRAND_PAGES: Record<string, BrandPageInfo> = {
  // Venture, Startups & AI Infra
  a16z: {
    kind: 'organization',
    name: 'Andreessen Horowitz',
    verified: true,
    pillText: 'Venture Capital · Menlo Park',
    activityUnit: 'portfolio updates this week',
    logoVariant: 'a16z',
    tag: 'a16z',
    followers: 142800,
    weeklyActivity: 48,
    description:
      'Backing bold founders building the future across AI, bio, crypto, American dynamism, consumer, enterprise, and fintech.',
  },
  ycombinator: {
    kind: 'organization',
    name: 'Y Combinator',
    verified: true,
    pillText: 'Startup Accelerator · San Francisco',
    activityUnit: 'batch launches this week',
    logoVariant: 'ycombinator',
    tag: 'YCombinator',
    followers: 215400,
    weeklyActivity: 64,
    description:
      'Funding early-stage technical founders twice a year to make something people want across AI, developer tools, bio, and frontier hardware.',
  },
  stanfordai: {
    kind: 'organization',
    name: 'Stanford AI Lab',
    verified: true,
    pillText: 'AI Research Lab · Stanford, CA',
    activityUnit: 'research updates this week',
    logoVariant: 'stanford',
    tag: 'StanfordAI',
    followers: 128600,
    weeklyActivity: 31,
    description:
      'Advancing foundational machine learning, robotics, verifiable reasoning, and human-centered autonomous systems since 1962.',
  },
  neuralmesh: {
    kind: 'organization',
    name: 'NeuralMesh',
    verified: true,
    pillText: 'AI Infrastructure · San Francisco',
    activityUnit: 'engineering updates this week',
    logoVariant: 'neuralmesh',
    tag: 'NeuralMesh',
    followers: 48200,
    weeklyActivity: 22,
    description:
      'Building decentralized compute fabrics, custom GPU kernels, and autonomous agent orchestration for production AI teams.',
  },
  cerebras: {
    kind: 'organization',
    name: 'Cerebras Systems',
    verified: true,
    pillText: 'AI Semiconductors · Sunnyvale',
    activityUnit: 'silicon updates this week',
    logoVariant: 'cerebras',
    tag: 'Cerebras',
    followers: 84500,
    weeklyActivity: 27,
    description:
      'Pioneering wafer-scale compute engines with on-chip SRAM fabrics delivering ultra-low-latency AI training and inference.',
  },
  nvidia: {
    kind: 'organization',
    name: 'NVIDIA Compute',
    verified: true,
    pillText: 'GPU Architecture · Santa Clara',
    activityUnit: 'kernel updates this week',
    logoVariant: 'nvidia',
    tag: 'CUDA',
    followers: 318900,
    weeklyActivity: 74,
    description:
      'Accelerated computing, CUDA and Triton kernel engineering, Hopper clusters, and full-stack infrastructure for AI and simulation.',
  },
  mlir: {
    kind: 'organization',
    name: 'MLIR & LLVM',
    verified: true,
    pillText: 'Compiler Infrastructure · Open Source',
    activityUnit: 'compiler updates this week',
    logoVariant: 'mlir',
    tag: 'MLIR',
    followers: 67300,
    weeklyActivity: 39,
    description:
      'Modular intermediate representations, polyhedral optimization dialects, and next-generation heterogeneous compiler toolchains.',
  },
  riscv: {
    kind: 'organization',
    name: 'RISC-V International',
    verified: true,
    pillText: 'Open Silicon ISA · Zurich',
    activityUnit: 'tape-out updates this week',
    logoVariant: 'riscv',
    tag: 'RISCV',
    followers: 73100,
    weeklyActivity: 29,
    description:
      'Open-standard instruction set architecture enabling custom accelerators, edge controllers, and verifiable open-source silicon.',
  },
  realworldcrypto: {
    kind: 'organization',
    name: 'Real-World Crypto',
    verified: true,
    pillText: 'Cryptography Symposium · Global',
    activityUnit: 'protocol updates this week',
    logoVariant: 'rwc',
    tag: 'RealWorldCrypto',
    followers: 52900,
    weeklyActivity: 24,
    description:
      'Bridging applied cryptographic research and deployed zero-knowledge, post-quantum, and privacy-preserving systems.',
  },
  cronium: {
    kind: 'organization',
    name: 'Cronium Core',
    verified: true,
    pillText: 'Sovereign Network · San Francisco',
    activityUnit: 'network updates this week',
    logoVariant: 'cronium',
    tag: 'Cronium',
    followers: 112400,
    weeklyActivity: 42,
    description:
      'Zero-knowledge peer-to-peer communities, encrypted messaging, and verifiable identity infrastructure for independent builders.',
  },

  // Philosophy, Ethics & Humanities
  sep: {
    kind: 'organization',
    name: 'Stanford Encyclopedia of Philosophy',
    verified: true,
    pillText: 'Philosophy Reference · Stanford, CA',
    activityUnit: 'peer-reviewed entries this week',
    logoVariant: 'sep',
    tag: 'StanfordPhilosophy',
    followers: 94300,
    weeklyActivity: 28,
    description:
      'Dynamic peer-reviewed reference work spanning epistemology, philosophy of mind, moral philosophy, logic, and history of ideas.',
  },
  aeon: {
    kind: 'organization',
    name: 'Aeon Ideas & Essays',
    verified: true,
    pillText: 'Philosophy & Culture · London',
    activityUnit: 'essays published this week',
    logoVariant: 'aeon',
    tag: 'AeonEssays',
    followers: 138400,
    weeklyActivity: 34,
    description:
      'Long-form essays and dialogues from philosophers, historians, and scientists examining human consciousness, ethics, and meaning.',
  },
  oxfordethics: {
    kind: 'organization',
    name: 'Oxford Uehiro Institute',
    verified: true,
    pillText: 'Practical Ethics · Oxford',
    activityUnit: 'seminars & papers this week',
    logoVariant: 'oxfordethics',
    tag: 'OxfordEthics',
    followers: 61800,
    weeklyActivity: 19,
    description:
      'Research institute dedicated to applied ethics, neuroethics, civic philosophy, and moral reasoning in emerging technologies.',
  },

  // Hiking, Outdoors & Nature
  alltrails: {
    kind: 'organization',
    name: 'AllTrails Collective',
    verified: true,
    pillText: 'Alpine & Trail Guides · San Francisco',
    activityUnit: 'trail logs this week',
    logoVariant: 'alltrails',
    tag: 'AllTrailsCollective',
    followers: 184200,
    weeklyActivity: 86,
    description:
      'Curated alpine ridge routes, topographic trail reports, seasonal snowline updates, and backcountry navigation notes worldwide.',
  },
  sierraclub: {
    kind: 'organization',
    name: 'Sierra Club Outdoors',
    verified: true,
    pillText: 'Conservation & Trails · Oakland',
    activityUnit: 'stewardship updates this week',
    logoVariant: 'sierraclub',
    tag: 'SierraClub',
    followers: 156900,
    weeklyActivity: 43,
    description:
      'Protecting wild landscapes, alpine watersheds, and public backcountry trails through grassroots stewardship and guided outings.',
  },
  patagonia: {
    kind: 'organization',
    name: 'Patagonia Field Notes',
    verified: true,
    pillText: 'Outdoor Craft & Conservation · Ventura',
    activityUnit: 'field dispatches this week',
    logoVariant: 'patagonia',
    tag: 'PatagoniaFieldNotes',
    followers: 211500,
    weeklyActivity: 52,
    description:
      'Stories from high-altitude mountaineers, trail runners, river conservationists, and durable repair-first outdoor gear makers.',
  },

  // Workplace, Leadership & Calm Work
  hbr: {
    kind: 'organization',
    name: 'Harvard Business Review',
    verified: true,
    pillText: 'Leadership & Workplace · Boston',
    activityUnit: 'case studies this week',
    logoVariant: 'hbr',
    tag: 'HarvardBusinessReview',
    followers: 264000,
    weeklyActivity: 57,
    description:
      'Evidence-based research on organizational trust, psychological safety, leadership habits, and sustainable team performance.',
  },
  stripepress: {
    kind: 'organization',
    name: 'Stripe Press',
    verified: true,
    pillText: 'Engineering & Culture Books · San Francisco',
    activityUnit: 'reading notes this week',
    logoVariant: 'stripepress',
    tag: 'StripePress',
    followers: 89400,
    weeklyActivity: 18,
    description:
      'Publishing enduring books and field essays on institutional craft, scientific progress, organizational design, and engineering culture.',
  },
  calmwork: {
    kind: 'organization',
    name: 'Calm Company Collective',
    verified: true,
    pillText: 'Async & Remote Work · Global',
    activityUnit: 'playbooks shared this week',
    logoVariant: 'calmwork',
    tag: 'CalmWork',
    followers: 71200,
    weeklyActivity: 31,
    description:
      'Practical playbooks for written-first collaboration, deep focus blocks, healthy boundaries, and distributed engineering teams.',
  },

  // Climate, Sustainability & Clean Energy
  breakthrough: {
    kind: 'organization',
    name: 'Breakthrough Energy',
    verified: true,
    pillText: 'Climate & Clean Tech · Kirkland',
    activityUnit: 'grid deployments this week',
    logoVariant: 'breakthrough',
    tag: 'BreakthroughEnergy',
    followers: 129500,
    weeklyActivity: 37,
    description:
      'Accelerating grid-scale battery storage, geothermal baseload, green steel, and zero-carbon industrial breakthroughs.',
  },
  mitclimate: {
    kind: 'organization',
    name: 'MIT Climate Portal',
    verified: true,
    pillText: 'Energy & Sustainability · Cambridge',
    activityUnit: 'climate explainers this week',
    logoVariant: 'mitclimate',
    tag: 'MITClimate',
    followers: 108700,
    weeklyActivity: 29,
    description:
      'Peer-reviewed science on decarbonization pathways, microgrids, fusion engineering, and global climate systems modeling.',
  },
  nrel: {
    kind: 'organization',
    name: 'NREL Energy Lab',
    verified: true,
    pillText: 'Renewable & Grid Science · Golden, CO',
    activityUnit: 'lab benchmarks this week',
    logoVariant: 'nrel',
    tag: 'NREL',
    followers: 82600,
    weeklyActivity: 25,
    description:
      'Advancing photovoltaic efficiency, electrochemistry, wind aerodynamics, and autonomous inverter-based microgrid resilience.',
  },

  // Neuroscience, Genomics & Life Sciences
  allenbrain: {
    kind: 'organization',
    name: 'Allen Brain Institute',
    verified: true,
    pillText: 'Neuroscience & Open Data · Seattle',
    activityUnit: 'datasets released this week',
    logoVariant: 'allenbrain',
    tag: 'AllenBrain',
    followers: 93400,
    weeklyActivity: 23,
    description:
      'Open-access cortical cell atlases, neural signal decoding benchmarks, and large-scale collaborative brain science.',
  },
  broad: {
    kind: 'organization',
    name: 'Broad Institute',
    verified: true,
    pillText: 'Genomics & Bio · Cambridge, MA',
    activityUnit: 'bio papers this week',
    logoVariant: 'broad',
    tag: 'BroadInstitute',
    followers: 146200,
    weeklyActivity: 41,
    description:
      'Uniting computational biology, CRISPR therapeutics, single-cell genomics, and privacy-preserving biomedical research.',
  },

  // Physics, Quantum & Space
  cern: {
    kind: 'organization',
    name: 'CERN & Quantum Lab',
    verified: true,
    pillText: 'Particle & Quantum Physics · Geneva',
    activityUnit: 'experiment logs this week',
    logoVariant: 'cern',
    tag: 'CERN',
    followers: 231800,
    weeklyActivity: 45,
    description:
      'High-energy physics, cryogenic superconducting cavities, quantum error correction, and open international research instrumentation.',
  },
  aps: {
    kind: 'organization',
    name: 'American Physical Society',
    verified: true,
    pillText: 'Physics Research · College Park',
    activityUnit: 'preprints & reviews this week',
    logoVariant: 'aps',
    tag: 'APSPhysics',
    followers: 114900,
    weeklyActivity: 38,
    description:
      'Advancing condensed matter, quantum optics, plasma physics, and fluid dynamics through peer-reviewed journals and open symposia.',
  },
  nasa: {
    kind: 'organization',
    name: 'NASA Jet Propulsion Lab',
    verified: true,
    pillText: 'Deep Space & Robotics · Pasadena',
    activityUnit: 'mission dispatches this week',
    logoVariant: 'nasa',
    tag: 'NASAJPL',
    followers: 342000,
    weeklyActivity: 63,
    description:
      'Robotic planetary exploration, deep-space optical communications, orbital mechanics, and autonomous flight software.',
  },
  jaxa: {
    kind: 'organization',
    name: 'JAXA Aerospace',
    verified: true,
    pillText: 'Space Agency · Tokyo',
    activityUnit: 'mission updates this week',
    logoVariant: 'jaxa',
    tag: 'JAXA',
    followers: 96400,
    weeklyActivity: 19,
    description:
      'Deep-space electric propulsion, orbital navigation, lunar exploration, and cryogenic instrumentation research from Japan.',
  },
  eso: {
    kind: 'organization',
    name: 'European Southern Observatory',
    verified: true,
    pillText: 'Astronomy & Optics · Atacama',
    activityUnit: 'sky surveys this week',
    logoVariant: 'eso',
    tag: 'ESOObservatory',
    followers: 118300,
    weeklyActivity: 26,
    description:
      'Adaptive optics, high-altitude Atacama interferometry, exoplanet spectroscopy, and deep-sky astrophotography.',
  },

  // Audio, Music & Creative Graphics / Design
  aes: {
    kind: 'organization',
    name: 'Audio Engineering Society',
    verified: true,
    pillText: 'Spatial Audio & DSP · New York',
    activityUnit: 'acoustics papers this week',
    logoVariant: 'aes',
    tag: 'AudioEngineering',
    followers: 68400,
    weeklyActivity: 27,
    description:
      'Spatial HRTF rendering, psychoacoustics, low-latency digital signal processing, and studio acoustic engineering standards.',
  },
  ableton: {
    kind: 'organization',
    name: 'Ableton Sound Lab',
    verified: true,
    pillText: 'Music & Acoustic Design · Berlin',
    activityUnit: 'sound explorations this week',
    logoVariant: 'ableton',
    tag: 'AbletonLab',
    followers: 152100,
    weeklyActivity: 49,
    description:
      'Modular synthesis, live performance workflows, sound design craft, and creative music technology from studio artists.',
  },
  siggraph: {
    kind: 'organization',
    name: 'ACM SIGGRAPH',
    verified: true,
    pillText: 'Graphics & Shaders · Global',
    activityUnit: 'shader demos this week',
    logoVariant: 'siggraph',
    tag: 'SIGGRAPH',
    followers: 124600,
    weeklyActivity: 44,
    description:
      'Real-time WebGPU rendering, physically based shaders, procedural geometry, and interactive computational aesthetics.',
  },
  dezeen: {
    kind: 'organization',
    name: 'Dezeen Design & Craft',
    verified: true,
    pillText: 'Architecture & Design · London',
    activityUnit: 'studio showcases this week',
    logoVariant: 'dezeen',
    tag: 'DezeenDesign',
    followers: 198400,
    weeklyActivity: 61,
    description:
      'Industrial design, tactile ergonomics, calm architectural interiors, and thoughtful material craftsmanship worldwide.',
  },

  // Culinary, Coffee & Craft
  sca: {
    kind: 'organization',
    name: 'Specialty Coffee Association',
    verified: true,
    pillText: 'Coffee Science & Craft · Santa Ana',
    activityUnit: 'brewing notes this week',
    logoVariant: 'sca',
    tag: 'SpecialtyCoffeeAssoc',
    followers: 109800,
    weeklyActivity: 46,
    description:
      'Water chemistry, extraction yield science, micro-lot roasting profiles, and sustainable origin partnerships.',
  },
  slowfood: {
    kind: 'organization',
    name: 'Artisanal Bake & Ferment Guild',
    verified: true,
    pillText: 'Culinary Craft & Fermentation · Turin',
    activityUnit: 'kitchen logs this week',
    logoVariant: 'slowfood',
    tag: 'FermentationGuild',
    followers: 77900,
    weeklyActivity: 35,
    description:
      'Wild-yeast sourdough hydration ratios, heritage grain milling, slow fermentation science, and weekend craft baking.',
  },

  // Open Source, Linux, Rust, Robotics, Privacy & Wellness
  linux: {
    kind: 'organization',
    name: 'Linux Foundation & eBPF',
    verified: true,
    pillText: 'Open Source Kernel · San Francisco',
    activityUnit: 'kernel patches this week',
    logoVariant: 'linux',
    tag: 'LinuxFoundation',
    followers: 248300,
    weeklyActivity: 82,
    description:
      'Stewarding Linux kernel subsystems, eBPF observability, open networking stacks, and neutral infrastructure collaboration.',
  },
  rust: {
    kind: 'organization',
    name: 'Rust Foundation',
    verified: true,
    pillText: 'Systems & Memory Safety · Global',
    activityUnit: 'crate releases this week',
    logoVariant: 'rust',
    tag: 'RustFoundation',
    followers: 173500,
    weeklyActivity: 59,
    description:
      'Supporting fearless concurrency, zero-cost abstractions, formal verification tooling, and embedded firmware written in Rust.',
  },
  ieee: {
    kind: 'organization',
    name: 'IEEE Robotics & Automation',
    verified: true,
    pillText: 'Embodied AI & Control · Global',
    activityUnit: 'robotics papers this week',
    logoVariant: 'ieee',
    tag: 'IEEERobotics',
    followers: 162700,
    weeklyActivity: 47,
    description:
      'Dexterous manipulation, SLAM sensor fusion, autonomous drones, tactile sensing, and real-time control theory.',
  },
  eff: {
    kind: 'organization',
    name: 'Electronic Frontier Foundation',
    verified: true,
    pillText: 'Digital Privacy & Rights · San Francisco',
    activityUnit: 'privacy advisories this week',
    logoVariant: 'eff',
    tag: 'EFFPrivacy',
    followers: 221400,
    weeklyActivity: 36,
    description:
      'Defending end-to-end encryption, open protocols, security research rights, and user sovereignty across the open web.',
  },
  calmscience: {
    kind: 'organization',
    name: 'Mindful Focus Lab',
    verified: true,
    pillText: 'Wellness & Slow Living · Zurich',
    activityUnit: 'wellbeing studies this week',
    logoVariant: 'calmscience',
    tag: 'MindfulFocusLab',
    followers: 86500,
    weeklyActivity: 33,
    description:
      'Research-backed habits for cognitive restoration, ergonomic calm workspaces, digital minimalism, and sustainable creative energy.',
  },
};

const BRAND_ALIAS_MAP: Record<string, string> = {
  a16z: 'a16z',
  andreessenhorowitz: 'a16z',
  ycombinator: 'ycombinator',
  yc: 'ycombinator',
  stanfordai: 'stanfordai',
  stanfordailab: 'stanfordai',
  jaxa: 'jaxa',
  neuralmesh: 'neuralmesh',
  cerebras: 'cerebras',
  cerebrassystems: 'cerebras',
  cuda: 'nvidia',
  h100: 'nvidia',
  triton: 'nvidia',
  nvidia: 'nvidia',
  mlir: 'mlir',
  llvm: 'mlir',
  riscv: 'riscv',
  realworldcrypto: 'realworldcrypto',
  cronium: 'cronium',
  stanfordphilosophy: 'sep',
  aeonessays: 'aeon',
  oxfordethics: 'oxfordethics',
  alltrailscollective: 'alltrails',
  sierraclub: 'sierraclub',
  patagoniafieldnotes: 'patagonia',
  harvardbusinessreview: 'hbr',
  hbr: 'hbr',
  stripepress: 'stripepress',
  calmwork: 'calmwork',
  breakthroughenergy: 'breakthrough',
  mitclimate: 'mitclimate',
  nrel: 'nrel',
  allenbrain: 'allenbrain',
  broadinstitute: 'broad',
  cern: 'cern',
  apsphysics: 'aps',
  nasajpl: 'nasa',
  nasa: 'nasa',
  esoobservatory: 'eso',
  audioengineering: 'aes',
  abletonlab: 'ableton',
  siggraph: 'siggraph',
  dezeendesign: 'dezeen',
  specialtycoffeeassoc: 'sca',
  fermentationguild: 'slowfood',
  linuxfoundation: 'linux',
  rustfoundation: 'rust',
  ieeerobotics: 'ieee',
  effprivacy: 'eff',
  mindfulfocuslab: 'calmscience',
};

const BRAND_RELATED_TAGS: Record<string, string[]> = {
  a16z: ['VentureCapital', 'YCombinator', 'Funding', 'AIStartups', 'Startups'],
  ycombinator: ['Startups', 'VentureCapital', 'Funding', 'a16z', 'AutonomousAgents'],
  stanfordai: ['AIArchitecture', 'Robotics', 'AutonomousAgents', 'Research', 'MachineLearning'],
  neuralmesh: ['AIArchitecture', 'DistributedSystems', 'GPUClusters', 'Inference', 'Systems'],
  cerebras: ['WaferScale', 'AIHardware', 'ThermalEngineering', 'Hardware', 'Systems'],
  nvidia: ['CUDA', 'Triton', 'GPUClusters', 'HighPerformanceComputing', 'AIHardware'],
  mlir: ['Compilers', 'LLVM', 'Systems', 'FormalVerification', 'OpenSource'],
  riscv: ['Hardware', 'HardwareDesign', 'EmbeddedSystems', 'OpenSource', 'SiliconPhotonics'],
  realworldcrypto: ['Cryptography', 'ZKProofs', 'PostQuantum', 'Privacy', 'Infosec'],
  cronium: ['DistributedSystems', 'Privacy', 'ZeroKnowledge', 'MeshTelemetry', 'P2P'],
  sep: ['Philosophy', 'Ethics', 'Epistemology', 'Logic', 'ReadingNotes'],
  aeon: ['Philosophy', 'HistoryOfTech', 'Perspective', 'SlowLiving', 'Ethics'],
  oxfordethics: ['Philosophy', 'Ethics', 'CriticalThinking', 'Neuroscience', 'OpenScience'],
  alltrails: ['Hiking', 'AlpineHiking', 'Outdoors', 'HighSierra', 'Nature'],
  sierraclub: ['Outdoors', 'Hiking', 'Sustainability', 'Nature', 'Conservation'],
  patagonia: ['Outdoors', 'Hiking', 'Resilience', 'Travel', 'Sustainability'],
  hbr: ['Workplace', 'Leadership', 'Culture', 'RemoteWork', 'EngineeringLeadership'],
  stripepress: ['EngineeringLeadership', 'HistoryOfTech', 'ReadingNotes', 'Culture', 'Craft'],
  calmwork: ['RemoteWork', 'AsyncWork', 'DeepWork', 'TeamWellness', 'Focus'],
  breakthrough: ['CleanTech', 'CleanEnergy', 'BatteryStorage', 'Geothermal', 'FusionEnergy'],
  mitclimate: ['Sustainability', 'CleanEnergy', 'SolarEnergy', 'Microgrid', 'CleanTech'],
  nrel: ['SolarEnergy', 'Microgrid', 'SmartGrid', 'RenewableEnergy', 'BatteryStorage'],
  allenbrain: ['Neuroscience', 'Neurotech', 'BCI', 'NeuroAI', 'OpenScience'],
  broad: ['Bioinformatics', 'Genomics', 'OpenScience', 'Research', 'Neuroscience'],
  cern: ['Physics', 'Quantum', 'QuantumPhysics', 'Cryogenics', 'PlasmaPhysics'],
  aps: ['Physics', 'QuantumOptics', 'SurfaceCodes', 'FluidDynamics', 'Math'],
  nasa: ['Aerospace', 'DeepSpace', 'OrbitalMechanics', 'Propulsion', 'SpaceFlight'],
  jaxa: ['Aerospace', 'Astrodynamics', 'DeepSpace', 'Propulsion', 'CubeSat'],
  eso: ['Astronomy', 'Astrophotography', 'OpticalComms', 'Space', 'Photonics'],
  aes: ['SpatialAudio', 'Acoustics', 'DSP', 'SoundEngineering', 'AudioDesign'],
  ableton: ['Music', 'AudioDesign', 'SpatialAudio', 'SoundEngineering', 'CreativeCoding'],
  siggraph: ['WebGPU', 'Shaders', 'Graphics', 'GenerativeArt', 'CreativeCoding'],
  dezeen: ['Design', 'DesignTech', 'Ergonomics', 'DeskSetup', 'Craft'],
  sca: ['SpecialtyCoffee', 'Coffee', 'Brewing', 'ExtractionYield', 'Craft'],
  slowfood: ['Sourdough', 'Fermentation', 'Baking', 'WeekendCraft', 'SlowLiving'],
  linux: ['LinuxKernel', 'eBPF', 'OpenSource', 'Observability', 'Systems'],
  rust: ['Rust', 'Systems', 'Compilers', 'FormalVerification', 'DistributedSystems'],
  ieee: ['Robotics', 'Drones', 'SLAM', 'TactileSensing', 'Sim2Real'],
  eff: ['Privacy', 'Cryptography', 'ZeroTrust', 'Infosec', 'OpenSource'],
  calmscience: ['SlowLiving', 'Lifestyle', 'TeamWellness', 'Focus', 'CalmTech'],
};

const BROAD_TOPIC_RELATED_PAGES: Record<string, string[]> = {
  // Philosophy & Ideas
  philosophy: ['sep', 'aeon', 'oxfordethics'],
  ethics: ['oxfordethics', 'sep', 'aeon'],
  epistemology: ['sep', 'aeon'],
  criticalthinking: ['sep', 'aeon', 'oxfordethics'],
  perspective: ['aeon', 'sep', 'calmscience'],
  readingnotes: ['stripepress', 'aeon', 'sep'],
  historyoftech: ['stripepress', 'aeon'],
  writing: ['stripepress', 'aeon'],

  // Hiking, Outdoors & Travel
  hiking: ['alltrails', 'sierraclub', 'patagonia'],
  alpinehiking: ['alltrails', 'patagonia', 'sierraclub'],
  outdoors: ['sierraclub', 'alltrails', 'patagonia'],
  highsierra: ['alltrails', 'sierraclub'],
  nature: ['sierraclub', 'patagonia'],
  travel: ['patagonia', 'alltrails'],
  resilience: ['patagonia', 'calmscience'],
  conservation: ['sierraclub', 'patagonia'],

  // Workplace, Leadership & Culture
  workplace: ['hbr', 'stripepress', 'calmwork'],
  remotework: ['calmwork', 'hbr'],
  asyncwork: ['calmwork', 'hbr'],
  culture: ['hbr', 'stripepress', 'calmwork'],
  leadership: ['hbr', 'stripepress'],
  productleadership: ['hbr', 'stripepress'],
  engineeringleadership: ['stripepress', 'hbr'],
  careers: ['hbr', 'calmwork'],
  hiring: ['hbr', 'calmwork'],
  mentorship: ['hbr', 'stripepress'],
  womeninstem: ['hbr', 'ieee'],
  deepwork: ['calmwork', 'calmscience'],
  focus: ['calmscience', 'calmwork'],
  teamwellness: ['calmscience', 'calmwork'],

  // Lifestyle, Craft, Coffee & Culinary
  lifestyle: ['calmscience', 'dezeen', 'patagonia'],
  slowliving: ['calmscience', 'aeon', 'slowfood'],
  ergonomics: ['dezeen', 'calmscience'],
  desksetup: ['dezeen', 'calmscience'],
  calmtech: ['calmscience', 'dezeen'],
  coffee: ['sca', 'slowfood'],
  specialtycoffee: ['sca', 'slowfood'],
  brewing: ['sca', 'slowfood'],
  extractionyield: ['sca'],
  sourdough: ['slowfood', 'sca'],
  fermentation: ['slowfood'],
  baking: ['slowfood'],
  weekendcraft: ['slowfood', 'sca', 'dezeen'],
  craft: ['dezeen', 'stripepress', 'sca'],

  // CleanTech, Climate & Energy
  cleantech: ['breakthrough', 'mitclimate', 'nrel'],
  cleanenergy: ['nrel', 'breakthrough', 'mitclimate'],
  solarenergy: ['nrel', 'mitclimate'],
  batterystorage: ['nrel', 'breakthrough'],
  electrochemistry: ['nrel', 'breakthrough'],
  microgrid: ['nrel', 'mitclimate'],
  smartgrid: ['nrel', 'breakthrough'],
  renewableenergy: ['nrel', 'mitclimate', 'breakthrough'],
  sustainability: ['mitclimate', 'sierraclub', 'breakthrough'],
  geothermal: ['breakthrough', 'nrel'],
  fusionenergy: ['breakthrough', 'cern', 'mitclimate'],
  energy: ['breakthrough', 'nrel', 'mitclimate'],

  // Neuroscience & Life Sciences
  neuroscience: ['allenbrain', 'broad'],
  neurotech: ['allenbrain', 'ieee'],
  neuroai: ['allenbrain', 'stanfordai'],
  braininterfaces: ['allenbrain', 'ieee'],
  brainmachine: ['allenbrain', 'ieee'],
  bci: ['allenbrain', 'ieee'],
  bioinformatics: ['broad', 'allenbrain'],
  genomics: ['broad'],
  openscience: ['allenbrain', 'broad', 'cern'],

  // Physics & Quantum
  physics: ['cern', 'aps'],
  quantum: ['cern', 'aps'],
  quantumphysics: ['cern', 'aps'],
  quantumcomputing: ['cern', 'aps'],
  quantumoptics: ['aps', 'cern'],
  quantumerrorcorrection: ['cern', 'aps'],
  surfacecodes: ['cern', 'aps'],
  cryogenics: ['cern', 'jaxa'],
  plasmaphysics: ['aps', 'cern'],
  math: ['aps', 'realworldcrypto'],

  // Space, Aerospace & Astronomy
  aerospace: ['nasa', 'jaxa'],
  space: ['nasa', 'jaxa', 'eso'],
  spaceflight: ['nasa', 'jaxa'],
  deepspace: ['nasa', 'jaxa', 'eso'],
  astrodynamics: ['jaxa', 'nasa'],
  orbitalmechanics: ['nasa', 'jaxa'],
  cubesat: ['nasa', 'jaxa'],
  propulsion: ['nasa', 'jaxa'],
  opticalcomms: ['nasa', 'eso'],
  astronomy: ['eso', 'nasa'],
  astrophotography: ['eso', 'nasa'],
  atacama: ['eso'],

  // Audio, Music & Design/Graphics
  spatialaudio: ['aes', 'ableton'],
  acoustics: ['aes', 'ableton'],
  audiodesign: ['ableton', 'aes'],
  soundengineering: ['aes', 'ableton'],
  dsp: ['aes', 'ableton'],
  music: ['ableton', 'aes'],
  webgpu: ['siggraph', 'nvidia'],
  shaders: ['siggraph'],
  glsl: ['siggraph'],
  graphics: ['siggraph'],
  creativecoding: ['siggraph', 'ableton'],
  generativeart: ['siggraph', 'dezeen'],
  designtech: ['dezeen', 'siggraph'],
  designclarity: ['dezeen', 'stripepress'],
  design: ['dezeen', 'siggraph'],

  // Robotics & Autonomy
  robotics: ['ieee', 'stanfordai'],
  drones: ['ieee', 'nasa'],
  autonomous: ['ieee', 'stanfordai'],
  autonomousvehicles: ['ieee', 'nvidia'],
  slam: ['ieee', 'stanfordai'],
  sensorfusion: ['ieee', 'stanfordai'],
  tactilesensing: ['ieee', 'stanfordai'],
  manipulation: ['ieee', 'stanfordai'],
  dexterousmanipulation: ['ieee', 'stanfordai'],
  sim2real: ['ieee', 'stanfordai'],
  neuromorphic: ['ieee', 'allenbrain'],
  maritimerobotics: ['ieee'],

  // Systems, Compilers, Linux & Rust
  systems: ['linux', 'rust', 'mlir'],
  systemsengineering: ['linux', 'rust', 'mlir'],
  distributedsystems: ['linux', 'rust', 'cronium'],
  compilers: ['mlir', 'rust'],
  formalverification: ['rust', 'mlir'],
  rust: ['rust', 'linux', 'mlir'],
  cpp: ['mlir', 'linux'],
  ebpf: ['linux'],
  linuxkernel: ['linux', 'rust'],
  observability: ['linux'],
  databases: ['linux', 'rust'],
  storageengines: ['linux', 'rust'],
  networking: ['linux', 'cronium'],
  opensource: ['linux', 'rust', 'eff'],
  performance: ['linux', 'nvidia', 'mlir'],

  // Cryptography, Privacy & Security
  cryptography: ['realworldcrypto', 'eff', 'cronium'],
  zkproofs: ['realworldcrypto', 'cronium'],
  zeroknowledge: ['realworldcrypto', 'cronium'],
  privacy: ['eff', 'realworldcrypto', 'cronium'],
  postquantum: ['realworldcrypto', 'eff'],
  security: ['eff', 'realworldcrypto'],
  infosec: ['eff', 'realworldcrypto'],
  zerotrust: ['eff', 'cronium'],
  devsecops: ['eff', 'linux'],

  // Semiconductors & AI Infrastructure
  waferscale: ['cerebras', 'nvidia', 'mlir'],
  hardware: ['cerebras', 'riscv', 'nvidia'],
  aihardware: ['cerebras', 'nvidia', 'riscv'],
  hardwaredesign: ['riscv', 'cerebras'],
  photonics: ['cerebras', 'aps'],
  siliconphotonics: ['cerebras', 'riscv'],
  thermalengineering: ['cerebras', 'nvidia'],
  autonomousagents: ['stanfordai', 'neuralmesh'],
  aiarchitecture: ['stanfordai', 'cerebras', 'nvidia'],
  diffusion: ['stanfordai', 'nvidia'],
  edgeai: ['riscv', 'nvidia', 'stanfordai'],
  tinyml: ['riscv', 'stanfordai'],
  ai: ['stanfordai', 'nvidia', 'cerebras'],
  machinelearning: ['stanfordai', 'nvidia'],

  // Venture, Funding & Startups (ONLY here do YC and a16z appear!)
  venturecapital: ['a16z', 'ycombinator'],
  funding: ['a16z', 'ycombinator'],
  startups: ['ycombinator', 'a16z'],
  aistartups: ['ycombinator', 'a16z', 'neuralmesh'],
  aistartupshardware: ['ycombinator', 'a16z', 'cerebras'],
  hardtech: ['ycombinator', 'a16z', 'cerebras'],
  founders: ['ycombinator', 'a16z'],
  hackathons: ['ycombinator', 'cronium'],
};

const resolveRelatedPagesForTopic = (key: string): BrandPageInfo[] => {
  const mappedKeys = BROAD_TOPIC_RELATED_PAGES[key];
  if (mappedKeys) {
    return mappedKeys.map((k) => SPECIFIC_BRAND_PAGES[k]).filter(Boolean);
  }

  // Domain-specific keyword routing — strictly relevant pages only
  if (
    key.includes('philosoph') ||
    key.includes('ethic') ||
    key.includes('stoic') ||
    key.includes('epistem') ||
    key.includes('logic') ||
    key.includes('humanit') ||
    key.includes('literat') ||
    key.includes('history')
  ) {
    return [SPECIFIC_BRAND_PAGES.sep, SPECIFIC_BRAND_PAGES.aeon, SPECIFIC_BRAND_PAGES.oxfordethics];
  }
  if (
    key.includes('hik') ||
    key.includes('outdoor') ||
    key.includes('trail') ||
    key.includes('alpine') ||
    key.includes('mount') ||
    key.includes('sierra') ||
    key.includes('camp') ||
    key.includes('nature') ||
    key.includes('trek')
  ) {
    return [SPECIFIC_BRAND_PAGES.alltrails, SPECIFIC_BRAND_PAGES.sierraclub, SPECIFIC_BRAND_PAGES.patagonia];
  }
  if (
    key.includes('workplace') ||
    key.includes('remote') ||
    key.includes('async') ||
    key.includes('leader') ||
    key.includes('culture') ||
    key.includes('career') ||
    key.includes('hiring') ||
    key.includes('mentor')
  ) {
    return [SPECIFIC_BRAND_PAGES.hbr, SPECIFIC_BRAND_PAGES.stripepress, SPECIFIC_BRAND_PAGES.calmwork];
  }
  if (
    key.includes('coffee') ||
    key.includes('espresso') ||
    key.includes('brew') ||
    key.includes('sourdough') ||
    key.includes('ferment') ||
    key.includes('bak') ||
    key.includes('culinar') ||
    key.includes('food')
  ) {
    return [SPECIFIC_BRAND_PAGES.sca, SPECIFIC_BRAND_PAGES.slowfood];
  }
  if (
    key.includes('wellness') ||
    key.includes('mindful') ||
    key.includes('slowliving') ||
    key.includes('calm') ||
    key.includes('ergonom') ||
    key.includes('lifestyle')
  ) {
    return [SPECIFIC_BRAND_PAGES.calmscience, SPECIFIC_BRAND_PAGES.dezeen];
  }
  if (
    key.includes('clean') ||
    key.includes('climate') ||
    key.includes('solar') ||
    key.includes('battery') ||
    key.includes('grid') ||
    key.includes('energy') ||
    key.includes('geotherm') ||
    key.includes('sustain') ||
    key.includes('fusion') ||
    key.includes('renew')
  ) {
    return [SPECIFIC_BRAND_PAGES.breakthrough, SPECIFIC_BRAND_PAGES.mitclimate, SPECIFIC_BRAND_PAGES.nrel];
  }
  if (
    key.includes('neuro') ||
    key.includes('brain') ||
    key.includes('bci') ||
    key.includes('bio') ||
    key.includes('genom') ||
    key.includes('plasticity')
  ) {
    return [SPECIFIC_BRAND_PAGES.allenbrain, SPECIFIC_BRAND_PAGES.broad];
  }
  if (
    key.includes('quantum') ||
    key.includes('physic') ||
    key.includes('cryogen') ||
    key.includes('plasma') ||
    key.includes('entangle') ||
    key.includes('fluid')
  ) {
    return [SPECIFIC_BRAND_PAGES.cern, SPECIFIC_BRAND_PAGES.aps];
  }
  if (
    key.includes('space') ||
    key.includes('aero') ||
    key.includes('astro') ||
    key.includes('orbit') ||
    key.includes('satellit') ||
    key.includes('propul') ||
    key.includes('lunar') ||
    key.includes('avionics')
  ) {
    return [SPECIFIC_BRAND_PAGES.nasa, SPECIFIC_BRAND_PAGES.jaxa, SPECIFIC_BRAND_PAGES.eso];
  }
  if (
    key.includes('audio') ||
    key.includes('sound') ||
    key.includes('music') ||
    key.includes('acoustic') ||
    key.includes('dsp') ||
    key.includes('synth')
  ) {
    return [SPECIFIC_BRAND_PAGES.aes, SPECIFIC_BRAND_PAGES.ableton];
  }
  if (
    key.includes('shader') ||
    key.includes('webgpu') ||
    key.includes('graphic') ||
    key.includes('art') ||
    key.includes('design') ||
    key.includes('visual') ||
    key.includes('architect')
  ) {
    return [SPECIFIC_BRAND_PAGES.siggraph, SPECIFIC_BRAND_PAGES.dezeen];
  }
  if (
    key.includes('robot') ||
    key.includes('drone') ||
    key.includes('slam') ||
    key.includes('lidar') ||
    key.includes('sensor') ||
    key.includes('autonom') ||
    key.includes('airframe')
  ) {
    return [SPECIFIC_BRAND_PAGES.ieee, SPECIFIC_BRAND_PAGES.stanfordai];
  }
  if (
    key.includes('linux') ||
    key.includes('kernel') ||
    key.includes('ebpf') ||
    key.includes('rust') ||
    key.includes('compiler') ||
    key.includes('llvm') ||
    key.includes('database') ||
    key.includes('storage') ||
    key.includes('network') ||
    key.includes('system') ||
    key.includes('opensource')
  ) {
    return [SPECIFIC_BRAND_PAGES.linux, SPECIFIC_BRAND_PAGES.rust, SPECIFIC_BRAND_PAGES.mlir];
  }
  if (
    key.includes('crypto') ||
    key.includes('zk') ||
    key.includes('privacy') ||
    key.includes('security') ||
    key.includes('infosec') ||
    key.includes('trust')
  ) {
    return [SPECIFIC_BRAND_PAGES.realworldcrypto, SPECIFIC_BRAND_PAGES.eff, SPECIFIC_BRAND_PAGES.cronium];
  }
  if (
    key.includes('chip') ||
    key.includes('gpu') ||
    key.includes('silicon') ||
    key.includes('wafer') ||
    key.includes('photonic') ||
    key.includes('hardware') ||
    key.includes('thermal')
  ) {
    return [SPECIFIC_BRAND_PAGES.cerebras, SPECIFIC_BRAND_PAGES.nvidia, SPECIFIC_BRAND_PAGES.riscv];
  }
  if (
    key.includes('venture') ||
    key.includes('fund') ||
    key.includes('startup') ||
    key.includes('seed') ||
    key.includes('founder')
  ) {
    return [SPECIFIC_BRAND_PAGES.ycombinator, SPECIFIC_BRAND_PAGES.a16z];
  }
  if (
    key.includes('ml') ||
    key.includes('agent') ||
    key.includes('diffusion') ||
    key.includes('inference') ||
    key.includes('quantiz')
  ) {
    return [SPECIFIC_BRAND_PAGES.stanfordai, SPECIFIC_BRAND_PAGES.nvidia, SPECIFIC_BRAND_PAGES.cerebras];
  }

  // Never pollute unrelated topics with startup/VC pages
  return [];
};

const resolveDomainRelatedTags = (key: string): string[] => {
  if (
    key.includes('philosoph') ||
    key.includes('ethic') ||
    key.includes('stoic') ||
    key.includes('epistem') ||
    key.includes('logic')
  ) {
    return ['Ethics', 'Epistemology', 'SlowLiving', 'ReadingNotes', 'Perspective'];
  }
  if (
    key.includes('hik') ||
    key.includes('outdoor') ||
    key.includes('trail') ||
    key.includes('alpine') ||
    key.includes('mount') ||
    key.includes('nature') ||
    key.includes('travel')
  ) {
    return ['Hiking', 'Outdoors', 'AlpineHiking', 'Nature', 'Resilience'];
  }
  if (
    key.includes('workplace') ||
    key.includes('remote') ||
    key.includes('async') ||
    key.includes('leader') ||
    key.includes('culture') ||
    key.includes('career') ||
    key.includes('hiring')
  ) {
    return ['Workplace', 'RemoteWork', 'Leadership', 'AsyncWork', 'Culture'];
  }
  if (
    key.includes('coffee') ||
    key.includes('brew') ||
    key.includes('sourdough') ||
    key.includes('ferment') ||
    key.includes('bak') ||
    key.includes('craft')
  ) {
    return ['SpecialtyCoffee', 'Sourdough', 'Fermentation', 'WeekendCraft', 'SlowLiving'];
  }
  if (
    key.includes('wellness') ||
    key.includes('mindful') ||
    key.includes('slowliving') ||
    key.includes('calm') ||
    key.includes('ergonom') ||
    key.includes('lifestyle') ||
    key.includes('desk')
  ) {
    return ['SlowLiving', 'Lifestyle', 'Ergonomics', 'CalmTech', 'Focus'];
  }
  if (
    key.includes('clean') ||
    key.includes('climate') ||
    key.includes('solar') ||
    key.includes('battery') ||
    key.includes('grid') ||
    key.includes('energy') ||
    key.includes('geotherm') ||
    key.includes('sustain') ||
    key.includes('fusion')
  ) {
    return ['CleanTech', 'CleanEnergy', 'SolarEnergy', 'BatteryStorage', 'Sustainability'];
  }
  if (
    key.includes('neuro') ||
    key.includes('brain') ||
    key.includes('bci') ||
    key.includes('bio') ||
    key.includes('genom')
  ) {
    return ['Neuroscience', 'Neurotech', 'BCI', 'Bioinformatics', 'OpenScience'];
  }
  if (
    key.includes('quantum') ||
    key.includes('physic') ||
    key.includes('cryogen') ||
    key.includes('plasma')
  ) {
    return ['Physics', 'Quantum', 'QuantumPhysics', 'Cryogenics', 'Math'];
  }
  if (
    key.includes('space') ||
    key.includes('aero') ||
    key.includes('astro') ||
    key.includes('orbit') ||
    key.includes('propul')
  ) {
    return ['Aerospace', 'DeepSpace', 'Astronomy', 'Astrophotography', 'Propulsion'];
  }
  if (
    key.includes('audio') ||
    key.includes('sound') ||
    key.includes('music') ||
    key.includes('acoustic') ||
    key.includes('dsp')
  ) {
    return ['SpatialAudio', 'Acoustics', 'AudioDesign', 'Music', 'DSP'];
  }
  if (
    key.includes('shader') ||
    key.includes('webgpu') ||
    key.includes('graphic') ||
    key.includes('art') ||
    key.includes('design') ||
    key.includes('visual')
  ) {
    return ['WebGPU', 'Shaders', 'GenerativeArt', 'Design', 'CreativeCoding'];
  }
  if (
    key.includes('robot') ||
    key.includes('drone') ||
    key.includes('slam') ||
    key.includes('autonom') ||
    key.includes('sensor')
  ) {
    return ['Robotics', 'Drones', 'SLAM', 'Sim2Real', 'Hardware'];
  }
  if (
    key.includes('linux') ||
    key.includes('kernel') ||
    key.includes('ebpf') ||
    key.includes('rust') ||
    key.includes('compiler') ||
    key.includes('database') ||
    key.includes('system') ||
    key.includes('opensource')
  ) {
    return ['Systems', 'Rust', 'LinuxKernel', 'DistributedSystems', 'OpenSource'];
  }
  if (
    key.includes('crypto') ||
    key.includes('zk') ||
    key.includes('privacy') ||
    key.includes('security') ||
    key.includes('infosec')
  ) {
    return ['Cryptography', 'ZKProofs', 'Privacy', 'PostQuantum', 'Security'];
  }
  if (
    key.includes('venture') ||
    key.includes('fund') ||
    key.includes('startup') ||
    key.includes('founder')
  ) {
    return ['Startups', 'VentureCapital', 'Funding', 'YCombinator', 'a16z'];
  }
  if (key.includes('chip') || key.includes('gpu') || key.includes('hardware') || key.includes('silicon')) {
    return ['Hardware', 'WaferScale', 'AIHardware', 'RISCV', 'SiliconPhotonics'];
  }
  return [];
};

const CURATED_HASHTAG_META: Record<
  string,
  Omit<HashtagMetadata, 'tag' | 'displayTag' | 'isSpecificBrand' | 'brand' | 'relatedPages' | 'activityUnit'> & {
    activityUnit?: string;
  }
> = {
  // Philosophy & Humanities
  philosophy: {
    description:
      'Inquiries into epistemology, applied ethics, philosophy of mind, stoic practice, and thoughtful dialogue on how we live and reason.',
    baseFollowers: 112400,
    weeklyPosts: 1940,
    category: 'Philosophy & Ideas',
    relatedTags: ['Ethics', 'Epistemology', 'SlowLiving', 'ReadingNotes', 'Perspective'],
  },
  ethics: {
    description:
      'Moral philosophy, civic responsibility, scientific integrity, and practical ethical frameworks for modern institutions.',
    baseFollowers: 74800,
    weeklyPosts: 1120,
    category: 'Applied Ethics',
    relatedTags: ['Philosophy', 'Epistemology', 'OpenScience', 'Perspective'],
  },
  epistemology: {
    description:
      'How we establish truth, evaluate evidence, calibrate uncertainty, and reason rigorously across science and daily life.',
    baseFollowers: 48600,
    weeklyPosts: 690,
    category: 'Philosophy & Inquiry',
    relatedTags: ['Philosophy', 'Ethics', 'ReadingNotes', 'CriticalThinking'],
  },
  slowliving: {
    description:
      'Intentional pacing, unhurried craft, cognitive clarity, and designing calm daily rituals outside constant digital urgency.',
    baseFollowers: 91200,
    weeklyPosts: 1640,
    category: 'Mindful Living',
    relatedTags: ['Philosophy', 'Lifestyle', 'Hiking', 'CalmTech', 'Sourdough'],
  },
  readingnotes: {
    description:
      'Annotated book notes, archival essays, primary-source synthesis, and enduring literature across history, science, and design.',
    baseFollowers: 63500,
    weeklyPosts: 980,
    category: 'Literature & Essays',
    relatedTags: ['Philosophy', 'HistoryOfTech', 'Perspective', 'Writing'],
  },
  historyoftech: {
    description:
      'Lessons from Bell Labs, Xerox PARC, early spaceflight, and the pioneers who shaped computing and scientific tools.',
    baseFollowers: 58900,
    weeklyPosts: 740,
    category: 'History & Archives',
    relatedTags: ['ReadingNotes', 'Philosophy', 'Design', 'OpenSource'],
  },

  // Outdoors & Hiking
  hiking: {
    description:
      'High-altitude alpine routes, weekend summit trails, topographic field notes, and recharging offline in the backcountry.',
    baseFollowers: 128300,
    weeklyPosts: 2340,
    category: 'Outdoors & Trails',
    relatedTags: ['Outdoors', 'AlpineHiking', 'Nature', 'Resilience', 'Travel'],
  },
  alpinehiking: {
    description:
      'High-elevation ridge traverses, granite passes, seasonal snowline checks, and lightweight mountain gear craft.',
    baseFollowers: 64200,
    weeklyPosts: 890,
    category: 'Alpine & Mountaineering',
    relatedTags: ['Hiking', 'Outdoors', 'HighSierra', 'Resilience', 'Nature'],
  },
  outdoors: {
    description:
      'Trail dispatches, wilderness conservation, backcountry navigation, and community adventures across mountain ranges and coastlines.',
    baseFollowers: 152400,
    weeklyPosts: 2790,
    category: 'Wilderness & Outdoors',
    relatedTags: ['Hiking', 'AlpineHiking', 'Nature', 'Travel', 'Sustainability'],
  },
  travel: {
    description:
      'Slow regional travel, alpine rail routes, architectural walks, and field photography from around the globe.',
    baseFollowers: 189500,
    weeklyPosts: 3420,
    category: 'Travel & Exploration',
    relatedTags: ['Outdoors', 'Hiking', 'Photography', 'Nature', 'SlowLiving'],
  },

  // Workplace & Leadership
  workplace: {
    description:
      'High-trust team culture, written-first collaboration, sustainable pace, and humane leadership practices across modern teams.',
    baseFollowers: 144700,
    weeklyPosts: 2250,
    category: 'Leadership & Culture',
    relatedTags: ['RemoteWork', 'Leadership', 'AsyncWork', 'Culture', 'TeamWellness'],
  },
  remotework: {
    description:
      'Distributed team rituals, timezone-friendly documentation, home-studio ergonomics, and deep-work autonomy.',
    baseFollowers: 168200,
    weeklyPosts: 2890,
    category: 'Distributed Work',
    relatedTags: ['Workplace', 'AsyncWork', 'TeamWellness', 'Focus', 'Ergonomics'],
  },
  culture: {
    description:
      'Psychological safety, blameless retrospectives, craft standards, and building organizations people love working in.',
    baseFollowers: 121900,
    weeklyPosts: 1870,
    category: 'Team Culture',
    relatedTags: ['Workplace', 'Leadership', 'RemoteWork', 'AsyncWork'],
  },
  leadership: {
    description:
      'Practical reflections on mentorship, clear decision-making, technical strategy, and supporting autonomous builders.',
    baseFollowers: 179400,
    weeklyPosts: 2640,
    category: 'Leadership & Management',
    relatedTags: ['Workplace', 'Culture', 'EngineeringLeadership', 'Mentorship'],
  },
  asyncwork: {
    description:
      'Replacing calendar sprawl with crisp written RFCs, recorded walkthroughs, and uninterrupted maker schedules.',
    baseFollowers: 76300,
    weeklyPosts: 1180,
    category: 'Work Craft',
    relatedTags: ['RemoteWork', 'Workplace', 'DeepWork', 'Focus'],
  },

  // Lifestyle, Culinary & Craft
  lifestyle: {
    description:
      'Tactile workspace craft, morning coffee rituals, ergonomic setups, and balanced routines for creative longevity.',
    baseFollowers: 136800,
    weeklyPosts: 2410,
    category: 'Lifestyle & Craft',
    relatedTags: ['SlowLiving', 'Ergonomics', 'Coffee', 'DeskSetup', 'CalmTech'],
  },
  coffee: {
    description:
      'Single-origin pour-overs, water mineral chemistry, grinder geometry, and neighborhood roaster recommendations.',
    baseFollowers: 118400,
    weeklyPosts: 2150,
    category: 'Coffee & Craft',
    relatedTags: ['SpecialtyCoffee', 'Brewing', 'Sourdough', 'SlowLiving', 'Craft'],
  },
  specialtycoffee: {
    description:
      'Extraction yield profiling, washed vs. natural fermentation lots, refractometer logs, and dialing in seasonal roasts.',
    baseFollowers: 74900,
    weeklyPosts: 1290,
    category: 'Coffee Science',
    relatedTags: ['Coffee', 'Brewing', 'ExtractionYield', 'Craft'],
  },
  sourdough: {
    description:
      'Wild levain maintenance, high-hydration country loaves, stone-milled heritage wheats, and cold-retard crumb structure.',
    baseFollowers: 82100,
    weeklyPosts: 1460,
    category: 'Baking & Fermentation',
    relatedTags: ['Fermentation', 'Baking', 'WeekendCraft', 'SlowLiving'],
  },
  ergonomics: {
    description:
      'Split mechanical keyboards, acoustic desk lighting, posture-friendly studios, and calm physical environments.',
    baseFollowers: 64300,
    weeklyPosts: 910,
    category: 'Workspace Design',
    relatedTags: ['DeskSetup', 'CalmTech', 'Lifestyle', 'Design'],
  },

  // CleanTech, Climate & Sustainability
  cleantech: {
    description:
      'Grid-scale storage, solid-state batteries, geothermal sensors, and practical decarbonization hardware deployed in the field.',
    baseFollowers: 119600,
    weeklyPosts: 1840,
    category: 'Climate & Energy',
    relatedTags: ['CleanEnergy', 'SolarEnergy', 'BatteryStorage', 'Microgrid', 'Sustainability'],
  },
  cleanenergy: {
    description:
      'Utility-scale renewables, inverter control systems, next-gen electrochemistry, and resilient clean power infrastructure.',
    baseFollowers: 132400,
    weeklyPosts: 2070,
    category: 'Renewable Energy',
    relatedTags: ['CleanTech', 'SolarEnergy', 'RenewableEnergy', 'Microgrid', 'Geothermal'],
  },
  sustainability: {
    description:
      'Circular material design, ecological restoration, low-carbon architecture, and measurable climate stewardship.',
    baseFollowers: 164800,
    weeklyPosts: 2630,
    category: 'Sustainability & Ecology',
    relatedTags: ['CleanTech', 'CleanEnergy', 'Outdoors', 'Microgrid'],
  },
  microgrid: {
    description:
      'Autonomous community microgrids, solar-plus-storage dispatch algorithms, and islanding resilience during peak loads.',
    baseFollowers: 47200,
    weeklyPosts: 680,
    category: 'Grid Engineering',
    relatedTags: ['CleanTech', 'SmartGrid', 'SolarEnergy', 'BatteryStorage'],
  },

  // Neuroscience & Biotech
  neuroscience: {
    description:
      'Cortical mapping, neural signal processing, synaptic plasticity, and open-science tools for studying the living brain.',
    baseFollowers: 143200,
    weeklyPosts: 2190,
    category: 'Brain & Life Sciences',
    relatedTags: ['Neurotech', 'BCI', 'NeuroAI', 'OpenScience', 'Bioinformatics'],
  },
  neurotech: {
    description:
      'Non-invasive and implantable brain-computer interfaces, low-noise neural amplifiers, and restorative neuro-robotics.',
    baseFollowers: 84600,
    weeklyPosts: 1270,
    category: 'Neural Engineering',
    relatedTags: ['Neuroscience', 'BCI', 'BrainInterfaces', 'Robotics'],
  },
  bioinformatics: {
    description:
      'Computational genomics, protein folding pipelines, single-cell atlases, and privacy-preserving clinical datasets.',
    baseFollowers: 79300,
    weeklyPosts: 1160,
    category: 'Computational Biology',
    relatedTags: ['Genomics', 'OpenScience', 'Neuroscience', 'Privacy'],
  },

  // Physics, Quantum & Space
  physics: {
    description:
      'Experimental quantum mechanics, cryogenic instrumentation, fluid dynamics, optics, and fundamental physics discussions.',
    baseFollowers: 176500,
    weeklyPosts: 2580,
    category: 'Physics & Research',
    relatedTags: ['Quantum', 'QuantumPhysics', 'Cryogenics', 'PlasmaPhysics', 'Math'],
  },
  quantum: {
    description:
      'Fault-tolerant surface codes, dilution refrigerators, photonic qubits, and realistic benchmarks in quantum computing.',
    baseFollowers: 124900,
    weeklyPosts: 1920,
    category: 'Quantum Science',
    relatedTags: ['Physics', 'QuantumPhysics', 'QuantumErrorCorrection', 'Cryogenics'],
  },
  aerospace: {
    description:
      'Orbital mechanics, electric propulsion, CubeSat avionics, optical deep-space downlinks, and flight-tested telemetry.',
    baseFollowers: 158400,
    weeklyPosts: 2140,
    category: 'Aerospace & Spaceflight',
    relatedTags: ['DeepSpace', 'Propulsion', 'OrbitalMechanics', 'CubeSat', 'Space'],
  },
  space: {
    description:
      'Planetary exploration, deep-sky astronomy, launch engineering, and high-altitude observatory field reports.',
    baseFollowers: 214600,
    weeklyPosts: 3180,
    category: 'Space & Astronomy',
    relatedTags: ['Aerospace', 'Astronomy', 'Astrophotography', 'DeepSpace'],
  },
  astrophotography: {
    description:
      'Long-exposure nebula imaging, dark-sky alpine expeditions, narrowband filter stacks, and optical telescope calibration.',
    baseFollowers: 92700,
    weeklyPosts: 1580,
    category: 'Astronomy & Imaging',
    relatedTags: ['Space', 'Astronomy', 'Outdoors', 'Optics'],
  },

  // Audio, Music & Creative Tech
  spatialaudio: {
    description:
      'Binaural HRTF rendering, room impulse modeling, ambisonics, and immersive soundscapes for cinema and XR.',
    baseFollowers: 67800,
    weeklyPosts: 970,
    category: 'Audio & Acoustics',
    relatedTags: ['Acoustics', 'AudioDesign', 'SoundEngineering', 'DSP', 'Music'],
  },
  music: {
    description:
      'Modular synthesis, acoustic instrumentation, studio production notes, and creative sound exploration.',
    baseFollowers: 204500,
    weeklyPosts: 3690,
    category: 'Music & Sound',
    relatedTags: ['AudioDesign', 'SpatialAudio', 'Acoustics', 'SoundEngineering'],
  },
  webgpu: {
    description:
      'Compute shaders in the browser, real-time fluid simulation, zero-copy GPU pipelines, and interactive 3D graphics.',
    baseFollowers: 78400,
    weeklyPosts: 1240,
    category: 'Graphics & Shaders',
    relatedTags: ['Shaders', 'Graphics', 'CreativeCoding', 'GenerativeArt'],
  },
  design: {
    description:
      'Industrial craft, typographic hierarchy, calm interfaces, architectural clarity, and material-honest product design.',
    baseFollowers: 219300,
    weeklyPosts: 3540,
    category: 'Design & Craft',
    relatedTags: ['DesignTech', 'GenerativeArt', 'Ergonomics', 'Craft'],
  },

  // Venture & Startups
  venturecapital: {
    description:
      'Institutional funding rounds, deep-tech thesis memos, founder fundraising notes, and frontier hardware capital allocation.',
    baseFollowers: 148200,
    weeklyPosts: 2410,
    category: 'Finance & Venture',
    relatedTags: ['Funding', 'YCombinator', 'a16z', 'Startups', 'AIStartups'],
  },
  funding: {
    description:
      'Seed to Series C announcements, cap table lessons, non-dilutive research grants, and investor updates across deep tech.',
    baseFollowers: 94600,
    weeklyPosts: 1680,
    category: 'Capital & Growth',
    relatedTags: ['VentureCapital', 'Startups', 'YCombinator', 'a16z', 'HardTech'],
  },
  startups: {
    description:
      'Zero-to-one engineering, founder journeys, early hiring playbooks, and product launches from technical builders.',
    baseFollowers: 412500,
    weeklyPosts: 6840,
    category: 'Entrepreneurship',
    relatedTags: ['VentureCapital', 'YCombinator', 'Funding', 'AIStartups', 'Hackathons'],
  },
  aistartupshardware: {
    description:
      'Custom silicon, neural mesh interconnects, robotics startups, and wafer-scale AI infrastructure builders.',
    baseFollowers: 78400,
    weeklyPosts: 1290,
    category: 'AI & Hardware',
    relatedTags: ['VentureCapital', 'WaferScale', 'AIHardware', 'Robotics', 'Startups'],
  },
  aistartups: {
    description:
      'Applied AI companies shipping autonomous agents, inference engines, and next-gen developer workflows.',
    baseFollowers: 164300,
    weeklyPosts: 3450,
    category: 'Artificial Intelligence',
    relatedTags: ['Startups', 'VentureCapital', 'YCombinator', 'AutonomousAgents', 'Funding'],
  },
  hackathons: {
    description:
      '48-hour hardware & AI build sprints, live demos, benchmark breakthroughs, and rapid open-source prototyping.',
    baseFollowers: 63200,
    weeklyPosts: 980,
    category: 'Builder Events',
    relatedTags: ['WaferScale', 'Systems', 'Rust', 'Startups', 'AIArchitecture'],
  },

  // Systems, Hardware, Robotics & Cryptography
  waferscale: {
    description:
      'Wafer-scale compute fabrics, ultra-low-latency chip interconnects, and massive parallel AI training clusters.',
    baseFollowers: 31800,
    weeklyPosts: 420,
    category: 'Semiconductors',
    relatedTags: ['Systems', 'AIHardware', 'ThermalEngineering', 'Hardware'],
  },
  diffusion: {
    description:
      'Distributed diffusion architectures, generative synthesis benchmarks, and real-time inference optimizations.',
    baseFollowers: 54900,
    weeklyPosts: 870,
    category: 'Machine Learning',
    relatedTags: ['AIArchitecture', 'WaferScale', 'AutonomousAgents', 'Systems'],
  },
  systems: {
    description:
      'Kernel engineering, lock-free concurrency, memory bandwidth tuning, and high-throughput distributed runtimes.',
    baseFollowers: 118500,
    weeklyPosts: 1840,
    category: 'Systems Engineering',
    relatedTags: ['DistributedSystems', 'Rust', 'LinuxKernel', 'Compilers'],
  },
  distributedsystems: {
    description:
      'Raft consensus, Jepsen linearizability testing, storage engines, and fault-tolerant geo-replicated clusters.',
    baseFollowers: 109400,
    weeklyPosts: 1690,
    category: 'Distributed Systems',
    relatedTags: ['Systems', 'Rust', 'Databases', 'Networking'],
  },
  compilers: {
    description:
      'Intermediate representations, affine type checking, SIMD auto-vectorization, and formally verified code generation.',
    baseFollowers: 74200,
    weeklyPosts: 1080,
    category: 'Compilers & Languages',
    relatedTags: ['MLIR', 'Rust', 'FormalVerification', 'Systems'],
  },
  linuxkernel: {
    description:
      'eBPF tracing, io_uring asynchronous I/O, scheduler tuning, and open-source Linux kernel engineering.',
    baseFollowers: 146800,
    weeklyPosts: 2120,
    category: 'Operating Systems',
    relatedTags: ['eBPF', 'Systems', 'Rust', 'OpenSource', 'Observability'],
  },
  cryptography: {
    description:
      'Applied cryptography, zero-knowledge proofs, post-quantum primitives, and verifiable computation.',
    baseFollowers: 68900,
    weeklyPosts: 940,
    category: 'Security & Cryptography',
    relatedTags: ['ZKProofs', 'Privacy', 'PostQuantum', 'Rust'],
  },
  zkproofs: {
    description:
      'Succinct zk-SNARKs, recursive folding schemes, mobile prover optimization, and private state verification.',
    baseFollowers: 49200,
    weeklyPosts: 760,
    category: 'Zero-Knowledge',
    relatedTags: ['Cryptography', 'Privacy', 'Math', 'DistributedSystems'],
  },
  privacy: {
    description:
      'End-to-end encryption, local-first software, anonymous credentials, and user-owned digital infrastructure.',
    baseFollowers: 104300,
    weeklyPosts: 1610,
    category: 'Digital Privacy',
    relatedTags: ['Cryptography', 'ZKProofs', 'PostQuantum', 'Security'],
  },
  robotics: {
    description:
      'Humanoid kinematics, actuator control loops, ROS2 autonomy stacks, and real-world embodied AI.',
    baseFollowers: 156100,
    weeklyPosts: 2310,
    category: 'Robotics & Hardware',
    relatedTags: ['Hardware', 'Drones', 'SLAM', 'Sim2Real', 'TactileSensing'],
  },
  autonomousagents: {
    description:
      'Multi-agent orchestration, verifiable tool execution, and real-time reasoning protocols in production.',
    baseFollowers: 129400,
    weeklyPosts: 2680,
    category: 'Agentic AI',
    relatedTags: ['AIArchitecture', 'DistributedSystems', 'EdgeAI', 'Systems'],
  },
  rust: {
    description:
      'Memory-safe systems programming, async runtimes, WebAssembly compilers, and embedded firmware in Rust.',
    baseFollowers: 141600,
    weeklyPosts: 2290,
    category: 'Programming Languages',
    relatedTags: ['Systems', 'DistributedSystems', 'Compilers', 'LinuxKernel'],
  },
};

const hashString = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

export const getHashtagMetadata = (rawTag: string): HashtagMetadata => {
  const cleaned = cleanHashtag(rawTag);
  const key = normalizeHashtagKey(cleaned);

  // 1. Check if this hashtag corresponds to a specific organization / brand page
  const brandKey = BRAND_ALIAS_MAP[key];
  const brand = brandKey ? SPECIFIC_BRAND_PAGES[brandKey] : undefined;
  const curated = CURATED_HASHTAG_META[key];

  if (brand && brandKey) {
    const brandRelatedTags = (BRAND_RELATED_TAGS[brandKey] || curated?.relatedTags || []).filter(
      (t) => normalizeHashtagKey(t) !== key
    );
    return {
      tag: cleaned,
      displayTag: `#${cleaned}`,
      description: brand.description,
      baseFollowers: brand.followers,
      weeklyPosts: brand.weeklyActivity,
      activityUnit: brand.activityUnit,
      category: brand.pillText,
      relatedTags: brandRelatedTags,
      isSpecificBrand: true,
      brand,
      relatedPages: [],
    };
  }

  if (curated) {
    return {
      tag: cleaned,
      displayTag: `#${cleaned}`,
      description: curated.description,
      baseFollowers: curated.baseFollowers,
      weeklyPosts: curated.weeklyPosts,
      activityUnit: curated.activityUnit || 'posts this week',
      category: curated.category,
      relatedTags: curated.relatedTags.filter((t) => normalizeHashtagKey(t) !== key),
      isSpecificBrand: false,
      relatedPages: resolveRelatedPagesForTopic(key),
    };
  }

  const seed = hashString(key || 'cronium');
  const baseFollowers = 12400 + (seed % 85000);
  const weeklyPosts = 180 + (seed % 1450);
  const inferredRelatedTags = resolveDomainRelatedTags(key).filter(
    (t) => normalizeHashtagKey(t) !== key
  );

  return {
    tag: cleaned,
    displayTag: `#${cleaned}`,
    description: `Curated discussions, field notes, and perspectives from members exploring #${cleaned} across Cronium.`,
    baseFollowers,
    weeklyPosts,
    activityUnit: 'posts this week',
    category: 'Cronium Topic',
    relatedTags: inferredRelatedTags,
    isSpecificBrand: false,
    relatedPages: resolveRelatedPagesForTopic(key),
  };
};

// Rich, diverse curated posts spanning philosophy, outdoors, workplace, craft, climate, bio, physics, audio, graphics, open-source, and venture
const HASHTAG_ENRICHMENT_POSTS: Post[] = [
  // Philosophy & Ethics (3 diverse posts, zero startup/VC pollution)
  {
    id: 'hashtag_philosophy_epistemology_elena',
    authorId: 'user_elena',
    authorName: 'Elena Rostova',
    authorAvatar: portraitElenaRostova,
    authorHeadline: 'Philosophy of Science Essayist & Research Fellow',
    communityId: 'philosophy',
    communityName: 'Philosophy & Ideas',
    communityColor: 'violet',
    timestamp: '2h ago',
    content: `Re-reading Karl Popper alongside C. Thi Nguyen's work on echo chambers and epistemic trust this weekend.

One idea that keeps echoing: genuine intellectual humility isn't being unsure of everything—it's designing your habits so that reality actually has a fair chance to prove you wrong.

Which philosophical essay changed how you evaluate evidence in everyday life?`,
    tags: ['Philosophy', 'Epistemology', 'Ethics', 'ReadingNotes', 'Perspective'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 146,
      insightful: 112,
      brilliant: 54,
    },
    userReaction: null,
    totalCommentsCount: 87,
    sharesCount: 49,
    comments: [
      {
        id: 'c_ht_phil_1',
        authorId: 'user_hiroshi',
        authorName: 'Dr. Hiroshi Tanaka',
        authorAvatar: portraitHiroshiTanaka,
        authorHeadline: 'Principal Quantum Physicist & JAXA Fellow',
        text: 'Michael Polanyi’s Personal Knowledge did that for me—especially how tacit craft shapes what experiments we even notice.',
        timestamp: '1h ago',
        likes: 31,
        hasLiked: false,
      },
    ],
  },
  {
    id: 'hashtag_philosophy_attention_classie',
    authorId: 'user_classie',
    authorName: 'Classie Willey',
    authorAvatar: portraitClassieWilley,
    authorHeadline: 'Applied Ethics & Human-Centered Design Lead',
    communityId: 'philosophy',
    communityName: 'Philosophy & Ideas',
    communityColor: 'violet',
    timestamp: '7h ago',
    content: `Simone Weil wrote that "attention is the rarest and purest form of generosity."

In an era engineered to fracture our focus into 8-second increments, practicing unhurried, single-threaded attention—whether reading a dense text, listening to a friend, or walking without headphones—feels quietly radical.`,
    tags: ['Philosophy', 'SlowLiving', 'Ethics', 'Focus', 'Perspective'],
    reactions: {
      like: 214,
      love: 96,
      insightful: 108,
    },
    userReaction: null,
    totalCommentsCount: 104,
    sharesCount: 73,
    comments: [],
  },
  {
    id: 'hashtag_philosophy_stoic_marcus',
    authorId: 'user_marcus',
    authorName: 'Dr. Marcus Vance',
    authorAvatar: portraitMarcusVance,
    authorHeadline: 'Moral Philosophy Reader & Systems Researcher',
    communityId: 'philosophy',
    communityName: 'Philosophy & Ideas',
    communityColor: 'violet',
    timestamp: '1d ago',
    content: `Hosted our Sunday seminar comparing Aristotle's phronesis (practical wisdom) with modern rule-based decision frameworks.

Rules handle routine cases well, but every consequential dilemma lives in the boundary where two good principles collide. That's where lived judgment—not just checklists—still matters most.`,
    tags: ['Philosophy', 'Ethics', 'CriticalThinking', 'StanfordPhilosophy', 'AeonEssays', 'OxfordEthics'],
    reactions: {
      like: 131,
      insightful: 89,
      brilliant: 47,
    },
    userReaction: null,
    totalCommentsCount: 62,
    sharesCount: 34,
    comments: [],
  },

  // Outdoors & Hiking
  {
    id: 'hashtag_hiking_dolomites_george',
    authorId: 'user_george',
    authorName: 'George Allan',
    authorAvatar: portraitGeorgeAllan,
    authorHeadline: 'Alpine Trail Photographer & Backcountry Guide',
    communityId: 'travel',
    communityName: 'Global Trailblazers & Outdoor Treks',
    communityColor: 'emerald',
    timestamp: '4h ago',
    content: `Started at 4:40 AM under clear frost to catch first light along the high granite ridgeline before afternoon thermals rolled in.

Zero cell reception for 14 miles, 3,400 ft of vertical gain, and a flask of hot oolong at the saddle. Reminder to check snowpack reports early this season and pack microspikes above 9,500 ft.`,
    tags: ['Hiking', 'AlpineHiking', 'Outdoors', 'HighSierra', 'Nature', 'AllTrailsCollective', 'PatagoniaFieldNotes'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 238,
      love: 115,
      celebrate: 44,
    },
    userReaction: null,
    totalCommentsCount: 79,
    sharesCount: 51,
    comments: [],
  },
  {
    id: 'hashtag_outdoors_stewardship_zoe',
    authorId: 'user_zoe',
    authorName: 'Zoe Kim',
    authorAvatar: portraitZoeKim,
    authorHeadline: 'Watershed Volunteer & Trail Runner',
    communityId: 'travel',
    communityName: 'Global Trailblazers & Outdoor Treks',
    communityColor: 'emerald',
    timestamp: '1d ago',
    content: `Spent Saturday morning rebuilding stone water-bars along a washed-out coastal switchback with 22 trail volunteers.

Once you spend four hours moving granite slabs to prevent erosion, you never cut a switchback again. Huge respect for the local conservation crews keeping public trails passable year-round.`,
    tags: ['Outdoors', 'Hiking', 'Conservation', 'Nature', 'SierraClub', 'Sustainability'],
    reactions: {
      like: 167,
      love: 82,
      support: 59,
    },
    userReaction: null,
    totalCommentsCount: 48,
    sharesCount: 29,
    comments: [],
  },

  // Workplace, Leadership & Calm Work
  {
    id: 'hashtag_workplace_async_classie',
    authorId: 'user_classie',
    authorName: 'Classie Willey',
    authorAvatar: portraitClassieWilley,
    authorHeadline: 'VP of Product Culture • Distributed Teams',
    communityId: 'workplace',
    communityName: 'Workplace & Leadership',
    communityColor: 'indigo',
    timestamp: '5h ago',
    content: `We replaced 6 hours of recurring status meetings with two concise written memos and a protected Wednesday deep-work block.

Six months later: project clarity is dramatically higher, junior teammates write sharper proposals, and weekend burnout scores dropped by half.`,
    tags: ['Workplace', 'RemoteWork', 'AsyncWork', 'Culture', 'Leadership', 'CalmWork', 'HarvardBusinessReview'],
    reactions: {
      like: 224,
      love: 78,
      insightful: 119,
      support: 52,
    },
    userReaction: null,
    totalCommentsCount: 116,
    sharesCount: 68,
    comments: [],
  },
  {
    id: 'hashtag_leadership_rfcs_jennies',
    authorId: 'user_jennies',
    authorName: 'Jennies Vance',
    authorAvatar: jenniesPortrait,
    authorHeadline: 'Head of AI Product & Systems Architecture',
    communityId: 'workplace',
    communityName: 'Workplace & Leadership',
    communityColor: 'indigo',
    timestamp: '14h ago',
    content: `Best leadership habit I've kept over the past five years: writing a one-page "decision journal" before every major technical or org call—stating what we believe, what would change our mind, and when we'll review it.

It turns hindsight bias into institutional learning.`,
    tags: ['Leadership', 'Workplace', 'EngineeringLeadership', 'Culture', 'StripePress', 'HarvardBusinessReview'],
    reactions: {
      like: 189,
      insightful: 104,
      brilliant: 46,
    },
    userReaction: null,
    totalCommentsCount: 71,
    sharesCount: 44,
    comments: [],
  },

  // Coffee, Sourdough & Craft
  {
    id: 'hashtag_coffee_ethiopia_liam',
    authorId: 'user_liam',
    authorName: 'Liam Chen',
    authorAvatar: portraitLiamChen,
    authorHeadline: 'Specialty Coffee Enthusiast & Home Roaster',
    communityId: 'lifestyle',
    communityName: 'Craft, Coffee & Slow Living',
    communityColor: 'amber',
    timestamp: '6h ago',
    content: `Dialed in a washed Guji Ethiopian lot this morning using remineralized water (45 ppm GH / 20 ppm KH) at 93°C with a flat-bottom dripper.

Lowering agitation on the final pour completely cleared the astringency and brought out jasmine, bergamot, and white peach clarity. Full recipe curve in the notes!`,
    tags: ['SpecialtyCoffee', 'Coffee', 'Brewing', 'ExtractionYield', 'Craft', 'SpecialtyCoffeeAssoc'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 158,
      love: 74,
      insightful: 43,
    },
    userReaction: null,
    totalCommentsCount: 59,
    sharesCount: 27,
    comments: [],
  },
  {
    id: 'hashtag_sourdough_hydration_anna',
    authorId: 'user_anna',
    authorName: 'Anna San',
    authorAvatar: portraitAnnaSan,
    authorHeadline: 'Weekend Baker & Grain Fermentation Hobbyist',
    communityId: 'lifestyle',
    communityName: 'Craft, Coffee & Slow Living',
    communityColor: 'amber',
    timestamp: '1d ago',
    content: `78% hydration country loaf using 30% freshly milled Red Fife wheat and an 18-hour cold retard at 4°C.

Cutting bulk fermentation at a 55% rise instead of waiting for a full double gave the cleanest ear and most custardy open crumb I've baked all winter.`,
    tags: ['Sourdough', 'Fermentation', 'Baking', 'WeekendCraft', 'SlowLiving', 'FermentationGuild'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 193,
      love: 98,
      celebrate: 37,
    },
    userReaction: null,
    totalCommentsCount: 64,
    sharesCount: 31,
    comments: [],
  },

  // CleanTech, Climate & Renewable Energy
  {
    id: 'hashtag_cleantech_microgrid_tariq',
    authorId: 'user_tariq',
    authorName: 'Tariq Al-Mansoor',
    authorAvatar: portraitTariqAlmansoor,
    authorHeadline: 'Grid Systems Engineer • Renewable Storage',
    communityId: 'cleantech',
    communityName: 'CleanTech & Grid Resilience',
    communityColor: 'emerald',
    timestamp: '8h ago',
    content: `Just wrapped 90 days of live telemetry on a rural 12 MWh sodium-ion microgrid paired with bifacial solar arrays.

Grid-forming inverters held frequency within ±0.03 Hz during three utility brownouts with zero diesel generator kicks. Sub-zero winter charge efficiency also outperformed LFP by 11%.`,
    tags: ['CleanTech', 'CleanEnergy', 'Microgrid', 'BatteryStorage', 'SolarEnergy', 'Sustainability', 'BreakthroughEnergy', 'NREL', 'MITClimate'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 172,
      brilliant: 68,
      celebrate: 51,
    },
    userReaction: null,
    totalCommentsCount: 74,
    sharesCount: 46,
    comments: [],
  },

  // Neuroscience & Genomics
  {
    id: 'hashtag_neuro_atlas_priya',
    authorId: 'user_priya',
    authorName: 'Dr. Priya Patel',
    authorAvatar: portraitPriyaPatel,
    authorHeadline: 'Computational Neuroscientist & Open-Science Lead',
    communityId: 'neuroscience',
    communityName: 'Neuroscience & Open Bio',
    communityColor: 'violet',
    timestamp: '10h ago',
    content: `Released our open-access benchmarking suite for non-invasive EEG motor-imagery decoding across 60 subjects.

Standardizing artifact rejection pipelines improved cross-session generalization by 19% without touching model size—clean signal preprocessing still beats blind parameter scaling in neural engineering.`,
    tags: ['Neuroscience', 'Neurotech', 'BCI', 'OpenScience', 'Bioinformatics', 'Genomics', 'AllenBrain', 'BroadInstitute'],
    reactions: {
      like: 149,
      insightful: 88,
      brilliant: 57,
    },
    userReaction: null,
    totalCommentsCount: 61,
    sharesCount: 38,
    comments: [],
  },

  // Physics, Quantum & Space
  {
    id: 'hashtag_quantum_cryo_hiroshi',
    authorId: 'user_hiroshi',
    authorName: 'Dr. Hiroshi Tanaka',
    authorAvatar: portraitHiroshiTanaka,
    authorHeadline: 'Principal Quantum Physicist & JAXA Fellow',
    communityId: 'physics',
    communityName: 'Quantum Physics & Deep Space',
    communityColor: 'indigo',
    timestamp: '12h ago',
    content: `Cooling down our new dual-stage dilution insert to 11 mK overnight to characterize fluxonium coherence times under improved infrared shielding.

Simultaneously syncing notes with our Atacama optical downlink team—amazing how much low-noise detector physics overlaps between quantum optics and deep-space astronomy.`,
    tags: ['Physics', 'Quantum', 'QuantumPhysics', 'Cryogenics', 'Astronomy', 'Astrophotography', 'CERN', 'APSPhysics', 'NASAJPL', 'ESOObservatory'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 184,
      brilliant: 92,
      insightful: 64,
    },
    userReaction: null,
    totalCommentsCount: 68,
    sharesCount: 42,
    comments: [],
  },

  // Spatial Audio, Music & WebGPU / Design
  {
    id: 'hashtag_audio_webgpu_zoe',
    authorId: 'user_zoe',
    authorName: 'Zoe Kim',
    authorAvatar: portraitZoeKim,
    authorHeadline: 'Creative Technologist • Spatial Audio & Shaders',
    communityId: 'design',
    communityName: 'Creative Tech, Audio & Design',
    communityColor: 'indigo',
    timestamp: '9h ago',
    content: `Combined an ambisonic room-impulse reverb engine with real-time WebGPU compute shaders visualizing standing acoustic waves at 120fps in the browser.

Hearing how early reflections shift as you drag curved timber diffusers across the virtual studio makes acoustic physics immediately intuitive.`,
    tags: ['SpatialAudio', 'Acoustics', 'AudioDesign', 'Music', 'WebGPU', 'Shaders', 'GenerativeArt', 'Design', 'AudioEngineering', 'AbletonLab', 'SIGGRAPH', 'DezeenDesign'],
    reactions: {
      like: 164,
      brilliant: 79,
      love: 61,
    },
    userReaction: null,
    totalCommentsCount: 53,
    sharesCount: 39,
    comments: [],
  },

  // Open Source, Linux, Rust & Cryptography
  {
    id: 'hashtag_linux_ebpf_george',
    authorId: 'user_george',
    authorName: 'George Allan',
    authorAvatar: portraitGeorgeAllan,
    authorHeadline: 'Kernel & Distributed Systems Engineer',
    communityId: 'systems',
    communityName: 'Systems, Linux & Rust',
    communityColor: 'indigo',
    timestamp: '15h ago',
    content: `Replaced a noisy user-space packet profiler with a 140-line Rust + eBPF ring-buffer probe.

CPU overhead fell from 4.8% to 0.14% at 40 Gbps line rate, and we caught a subtle tail-latency lock contention bug in under ten minutes.`,
    tags: ['LinuxKernel', 'eBPF', 'Rust', 'Systems', 'OpenSource', 'Observability', 'LinuxFoundation', 'RustFoundation'],
    reactions: {
      like: 176,
      brilliant: 83,
      insightful: 71,
    },
    userReaction: null,
    totalCommentsCount: 66,
    sharesCount: 45,
    comments: [],
  },
  {
    id: 'hashtag_zk_amara',
    authorId: 'user_amara',
    authorName: 'Amara Okafor',
    authorAvatar: portraitAmaraOkafor,
    authorHeadline: 'Zero-Knowledge Proofs & Distributed Cryptography Lead',
    communityId: 'machine-learning',
    communityName: 'ZK Proofs & Cryptographic Mesh',
    communityColor: 'violet',
    timestamp: '1d ago',
    content: `Just shipped v0.9 of our browser-native zero-knowledge credential verifier. Users prove verified employment, university alumni status, and conference attendance in 62ms without exposing a single byte of personal data.`,
    tags: ['ZKProofs', 'Cryptography', 'Privacy', 'PostQuantum', 'Rust', 'EFFPrivacy', 'RealWorldCrypto'],
    reactions: {
      like: 141,
      brilliant: 74,
      insightful: 61,
    },
    userReaction: null,
    totalCommentsCount: 58,
    sharesCount: 34,
    comments: [],
  },

  // Robotics
  {
    id: 'hashtag_robotics_elena',
    authorId: 'user_elena',
    authorName: 'Elena Rostova',
    authorAvatar: portraitElenaRostova,
    authorHeadline: 'Neuromorphic Hardware Researcher • Quantum Lab',
    communityId: 'robotics',
    communityName: 'Robotics & Embodied AI',
    communityColor: 'indigo',
    timestamp: '11h ago',
    content: `Benchmarked our closed-loop tendon actuator rig running deterministic ROS2 control at 2kHz with zero dropped frames. Open-sourcing the CAD files and Rust firmware controller ahead of next weekend's hardware sprint!`,
    tags: ['Robotics', 'Hardware', 'Rust', 'Systems', 'TactileSensing', 'IEEERobotics'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 132,
      brilliant: 58,
      celebrate: 44,
    },
    userReaction: null,
    totalCommentsCount: 73,
    sharesCount: 41,
    comments: [],
  },

  // Venture, YC & a16z (strictly tagged for Venture/Startup topics)
  {
    id: 'hashtag_vc_memo_priya',
    authorId: 'user_priya',
    authorName: 'Dr. Priya Patel',
    authorAvatar: portraitPriyaPatel,
    authorHeadline: 'Partner @ Frontier Bio & Compute Ventures • Stanford PhD',
    communityId: 'machine-learning',
    communityName: 'AI Startups & Hardware',
    communityColor: 'indigo',
    timestamp: '3h ago',
    content: `What separates deep-tech Series A decks that close in 14 days from the ones stuck in diligence for 4 months?

1. Real hardware or cluster telemetry — not synthetic slides.
2. Clear unit economics at 10x utilization, not just lab benchmarks.
3. Three design partners who would break production if you shut down tomorrow.

We just published our Q4 deep-tech investment thesis memo covering decentralized inference, wafer-scale interconnects, and verifiable agent networks.`,
    tags: ['VentureCapital', 'Funding', 'Startups', 'AIStartups'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 118,
      insightful: 84,
      brilliant: 41,
      celebrate: 29,
    },
    userReaction: null,
    totalCommentsCount: 94,
    sharesCount: 52,
    comments: [
      {
        id: 'c_ht_vc_1',
        authorId: 'user_alexander',
        authorName: 'Alexander Patrick',
        authorAvatar: portraitAlexanderPatrick,
        authorHeadline: 'Founder & CEO @ NeuralMesh • YC Alum',
        text: 'Point #3 is everything. Live telemetry from design partners cut our entire Series A diligence cycle in half.',
        timestamp: '2h ago',
        likes: 27,
        hasLiked: false,
      },
    ],
  },
  {
    id: 'hashtag_yc_demo_liam',
    authorId: 'user_liam',
    authorName: 'Liam Chen',
    authorAvatar: portraitLiamChen,
    authorHeadline: 'Co-Founder & CTO @ PulseKernel • YC W24',
    communityId: 'machine-learning',
    communityName: 'AI Startups & Hardware',
    communityColor: 'indigo',
    timestamp: '6h ago',
    content: `12 months post-Y Combinator Demo Day retrospective: we rewrote our distributed scheduler twice, cut cold-start latency from 480ms to 19ms, and scaled to 42 enterprise teams with a 7-person engineering core.

Biggest lesson from our YC group partners and seed investors: talk to users every morning, ship benchmarks every Friday, and ignore vanity headcount.`,
    tags: ['YCombinator', 'Startups', 'Funding', 'VentureCapital'],
    mediaType: 'image',
    mediaUrl:
      'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=1200&auto=format&fit=crop&q=80',
    reactions: {
      like: 156,
      celebrate: 72,
      insightful: 53,
      love: 24,
    },
    userReaction: null,
    totalCommentsCount: 81,
    sharesCount: 37,
    comments: [
      {
        id: 'c_ht_yc_1',
        authorId: 'user_jennies',
        authorName: 'Jennies Vance',
        authorAvatar: jenniesPortrait,
        authorHeadline: 'Head of AI Product & Systems Architecture',
        text: '19ms cold starts with a 7-person core is an incredible benchmark Liam. Congrats on the momentum!',
        timestamp: '4h ago',
        likes: 19,
        hasLiked: true,
      },
    ],
  },
  {
    id: 'hashtag_a16z_infra_tariq',
    authorId: 'user_tariq',
    authorName: 'Tariq Al-Mansoor',
    authorAvatar: portraitTariqAlmansoor,
    authorHeadline: 'Principal Infrastructure Architect • Sovereign Cloud & AI',
    communityId: 'machine-learning',
    communityName: 'AI Startups & Hardware',
    communityColor: 'indigo',
    timestamp: '9h ago',
    content: `Fascinating panel at the a16z Infrastructure Summit this morning on energy-aware inference routing and custom photonic backplanes.

The consensus among founders and LPs alike: the next decade of #VentureCapital returns won't come from thin wrapper apps—it will come from full-stack systems teams owning both orchestration software and bare-metal performance.`,
    tags: ['a16z', 'VentureCapital', 'AIStartups', 'Funding', 'Startups'],
    reactions: {
      like: 96,
      insightful: 67,
      brilliant: 33,
    },
    userReaction: null,
    totalCommentsCount: 64,
    sharesCount: 28,
    comments: [],
  },
];

const buildDynamicFallbackPosts = (displayTag: string, cleanTag: string, needed: number): Post[] => {
  const key = normalizeHashtagKey(cleanTag);
  const seed = hashString(key);
  const meta = getHashtagMetadata(cleanTag);
  const extraTags = meta.relatedTags.slice(0, 2);
  const postTags = [cleanTag, ...extraTags].filter(
    (t, idx, arr) => arr.findIndex((x) => normalizeHashtagKey(x) === normalizeHashtagKey(t)) === idx
  );

  const authors = [
    {
      id: 'user_classie',
      name: 'Classie Willey',
      avatar: portraitClassieWilley,
      headline: 'Research Writer & Community Curator',
    },
    {
      id: 'user_hiroshi',
      name: 'Dr. Hiroshi Tanaka',
      avatar: portraitHiroshiTanaka,
      headline: 'Principal Scientist & Interdisciplinary Fellow',
    },
    {
      id: 'user_zoe',
      name: 'Zoe Kim',
      avatar: portraitZoeKim,
      headline: 'Independent Designer & Field Researcher',
    },
    {
      id: 'user_marcus',
      name: 'Dr. Marcus Vance',
      avatar: portraitMarcusVance,
      headline: 'Applied Researcher & Essayist',
    },
    {
      id: 'user_amara',
      name: 'Amara Okafor',
      avatar: portraitAmaraOkafor,
      headline: 'Protocol Architect & Seminar Host',
    },
  ];

  const templates = [
    `Notes from this week's community salon on ${displayTag}. Comparing lived field experiences and primary references—rather than recycled hot takes—made every thread worth bookmarking. What's the single best resource on ${displayTag} you've read lately?`,
    `Curating a living reading list for newcomers exploring ${displayTag}. Looking for essays, foundational books, or real-world case studies that hold up five years later—drop your favorites below!`,
    `One pattern I keep noticing across conversations in ${displayTag}: the practitioners who stay curious about neighboring disciplines always surface the sharpest insights.`,
  ];

  const timestamps = ['4h ago', '11h ago', '1d ago'];
  const results: Post[] = [];

  for (let i = 0; i < needed; i++) {
    const author = authors[(seed + i) % authors.length];
    results.push({
      id: `hashtag_curated_${key}_${i}`,
      authorId: author.id,
      authorName: author.name,
      authorAvatar: author.avatar,
      authorHeadline: author.headline,
      communityId: key || 'community',
      communityName: meta.isSpecificBrand && meta.brand ? meta.brand.name : cleanTag,
      communityColor: i % 2 === 0 ? 'indigo' : 'violet',
      timestamp: timestamps[i % timestamps.length],
      content: templates[(seed + i) % templates.length],
      tags: postTags,
      reactions: {
        like: 48 + ((seed + i * 19) % 75),
        insightful: 26 + ((seed + i * 13) % 42),
        brilliant: 14 + ((seed + i * 7) % 24),
      },
      userReaction: null,
      totalCommentsCount: 24 + ((seed + i * 11) % 40),
      sharesCount: 10 + ((seed + i * 5) % 18),
      comments: [],
    });
  }

  return results;
};

export const getPostsForHashtag = (rawTag: string, extraPosts: Post[] = []): Post[] => {
  const cleaned = cleanHashtag(rawTag);
  const targetKey = normalizeHashtagKey(cleaned);
  if (!targetKey) return [];

  // Pool all posts across active feed + catalogs and deduplicate by id
  const pool: Post[] = [
    ...extraPosts,
    ...INITIAL_SOCIAL_POSTS,
    ...COMPREHENSIVE_FRESH_POSTS,
    ...HASHTAG_ENRICHMENT_POSTS,
    ...Object.values(DEDICATED_USER_POSTS).flat(),
  ];

  const seenIds = new Set<string>();
  const uniquePool: Post[] = [];
  for (const post of pool) {
    if (!post?.id || seenIds.has(post.id)) continue;
    seenIds.add(post.id);
    uniquePool.push(post);
  }

  const exactMatches: Post[] = [];
  const partialMatches: Post[] = [];

  for (const post of uniquePool) {
    const tagKeys = (post.tags || []).map((t) => normalizeHashtagKey(t));
    const communityKey = normalizeHashtagKey(post.communityName || '');
    const contentLower = (post.content || '').toLowerCase();
    const cleanedLower = cleaned.toLowerCase();

    const isExactTag = tagKeys.includes(targetKey) || communityKey === targetKey;
    if (isExactTag) {
      exactMatches.push(post);
      continue;
    }

    // Strict relevance matching so unrelated posts never bleed across domains
    const isPartial =
      (targetKey.length >= 4 &&
        tagKeys.some((k) => k.length >= 4 && (k.includes(targetKey) || targetKey.includes(k)))) ||
      (targetKey.length >= 4 &&
        communityKey.length >= 4 &&
        (communityKey.includes(targetKey) || targetKey.includes(communityKey))) ||
      contentLower.includes(`#${cleanedLower}`) ||
      (cleanedLower.length >= 5 && new RegExp(`\\b${cleanedLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(contentLower));

    if (isPartial) {
      partialMatches.push(post);
    }
  }

  const combined = [...exactMatches, ...partialMatches];

  if (combined.length < 3) {
    combined.push(...buildDynamicFallbackPosts(`#${cleaned}`, cleaned, 3 - combined.length));
  }

  return combined;
};

const sessionFollowedHashtags = new Set<string>();

export const hashtagFollowService = {
  getFollowedKeys(): Set<string> {
    return new Set(sessionFollowedHashtags);
  },

  isFollowing(rawTag: string): boolean {
    const key = normalizeHashtagKey(rawTag);
    return sessionFollowedHashtags.has(key);
  },

  toggleFollow(rawTag: string): boolean {
    const key = normalizeHashtagKey(rawTag);
    const nextState = !sessionFollowedHashtags.has(key);
    if (nextState) {
      sessionFollowedHashtags.add(key);
    } else {
      sessionFollowedHashtags.delete(key);
    }
    return nextState;
  },
};

export const formatCompactCount = (count: number): string => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toLocaleString();
};

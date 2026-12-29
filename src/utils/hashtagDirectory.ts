import { Post } from '../types/social';
import { INITIAL_SOCIAL_POSTS } from '../data/mockSocialPosts';
import { COMPREHENSIVE_FRESH_POSTS } from '../data/freshFeedPostsData';
import { DEDICATED_USER_POSTS } from '../data/userPostsData';
import { BRAND_PAGE_POSTS } from '../data/brandPagePosts';
import { enrichHashtagPagePostsMedia } from './hashtagPostMedia';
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
  portraitMacRoseville,
  portraitAstridLindholm,
  portraitCamilleLaurent,
  portraitEvelynFoster,
  portraitMayaLin,
  portraitNadiaChernova,
  portraitKiraHalvorsen,
  portraitKenjiTakahashi,
  portraitMalikWashington,
  portraitMateoSilva,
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

const resolveRelatedPagesForTopic = (key: string, excludeBrandKey?: string): BrandPageInfo[] => {
  const finalize = (pages: BrandPageInfo[]): BrandPageInfo[] => {
    const seen = new Set<string>();
    const out: BrandPageInfo[] = [];
    for (const p of pages) {
      if (!p) continue;
      if (excludeBrandKey && SPECIFIC_BRAND_PAGES[excludeBrandKey]?.tag === p.tag) continue;
      if (seen.has(p.tag)) continue;
      seen.add(p.tag);
      out.push(p);
    }
    return out.slice(0, 3);
  };

  const mappedKeys = BROAD_TOPIC_RELATED_PAGES[key];
  if (mappedKeys) {
    const res = finalize(mappedKeys.map((k) => SPECIFIC_BRAND_PAGES[k]).filter(Boolean));
    if (res.length > 0) return res;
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
    key.includes('history') ||
    key.includes('curios') ||
    key.includes('perspect') ||
    key.includes('simplic')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.sep, SPECIFIC_BRAND_PAGES.aeon, SPECIFIC_BRAND_PAGES.oxfordethics]);
  }
  if (
    key.includes('hik') ||
    key.includes('outdoor') ||
    key.includes('trail') ||
    key.includes('alpine') ||
    key.includes('mount') ||
    key.includes('sierra') ||
    key.includes('mojave') ||
    key.includes('tamalpais') ||
    key.includes('nagano') ||
    key.includes('camp') ||
    key.includes('nature') ||
    key.includes('trek') ||
    key.includes('desert')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.alltrails, SPECIFIC_BRAND_PAGES.sierraclub, SPECIFIC_BRAND_PAGES.patagonia]);
  }
  if (
    key.includes('workplace') ||
    key.includes('remote') ||
    key.includes('async') ||
    key.includes('leader') ||
    key.includes('culture') ||
    key.includes('career') ||
    key.includes('hiring') ||
    key.includes('mentor') ||
    key.includes('worklife') ||
    key.includes('collaborat') ||
    key.includes('retrospect') ||
    key.includes('lesson') ||
    key.includes('workflow') ||
    key.includes('product') ||
    key.includes('rfc') ||
    key.includes('communit')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.hbr, SPECIFIC_BRAND_PAGES.stripepress, SPECIFIC_BRAND_PAGES.calmwork]);
  }
  if (
    key.includes('coffee') ||
    key.includes('espresso') ||
    key.includes('brew') ||
    key.includes('sourdough') ||
    key.includes('ferment') ||
    key.includes('bak') ||
    key.includes('culinar') ||
    key.includes('food') ||
    key.includes('extract')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.sca, SPECIFIC_BRAND_PAGES.slowfood]);
  }
  if (
    key.includes('wellness') ||
    key.includes('mindful') ||
    key.includes('slowliving') ||
    key.includes('calm') ||
    key.includes('ergonom') ||
    key.includes('lifestyle') ||
    key.includes('paris') ||
    key.includes('sanfrancisco')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.calmscience, SPECIFIC_BRAND_PAGES.dezeen, SPECIFIC_BRAND_PAGES.patagonia]);
  }
  if (
    key.includes('clean') ||
    key.includes('climate') ||
    key.includes('solar') ||
    key.includes('battery') ||
    key.includes('grid') ||
    key.includes('energy') ||
    key.includes('geotherm') ||
    key.includes('geophys') ||
    key.includes('hydrogen') ||
    key.includes('electrochem') ||
    key.includes('sustain') ||
    key.includes('fusion') ||
    key.includes('renew') ||
    key.includes('ocean')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.breakthrough, SPECIFIC_BRAND_PAGES.mitclimate, SPECIFIC_BRAND_PAGES.nrel]);
  }
  if (
    key.includes('neuro') ||
    key.includes('brain') ||
    key.includes('bci') ||
    key.includes('bio') ||
    key.includes('genom') ||
    key.includes('plasticity')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.allenbrain, SPECIFIC_BRAND_PAGES.broad]);
  }
  if (
    key.includes('quantum') ||
    key.includes('physic') ||
    key.includes('cryogen') ||
    key.includes('plasma') ||
    key.includes('entangle') ||
    key.includes('fluid') ||
    key.includes('surfacecode') ||
    key.includes('optic') ||
    key.includes('fiber') ||
    key.includes('math') ||
    key.includes('differentiable')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.cern, SPECIFIC_BRAND_PAGES.aps]);
  }
  if (
    key.includes('space') ||
    key.includes('aero') ||
    key.includes('astro') ||
    key.includes('orbit') ||
    key.includes('cislunar') ||
    key.includes('satellit') ||
    key.includes('cubesat') ||
    key.includes('propul') ||
    key.includes('lunar') ||
    key.includes('avionics') ||
    key.includes('flight') ||
    key.includes('atacama')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.nasa, SPECIFIC_BRAND_PAGES.jaxa, SPECIFIC_BRAND_PAGES.eso]);
  }
  if (
    key.includes('audio') ||
    key.includes('sound') ||
    key.includes('music') ||
    key.includes('acoustic') ||
    key.includes('dsp') ||
    key.includes('signal') ||
    key.includes('synth')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.aes, SPECIFIC_BRAND_PAGES.ableton]);
  }
  if (
    key.includes('shader') ||
    key.includes('webgpu') ||
    key.includes('glsl') ||
    key.includes('graphic') ||
    key.includes('art') ||
    key.includes('design') ||
    key.includes('visual') ||
    key.includes('chart') ||
    key.includes('xr') ||
    key.includes('interact') ||
    key.includes('install') ||
    key.includes('architect') ||
    key.includes('whiteboard') ||
    key.includes('craft')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.siggraph, SPECIFIC_BRAND_PAGES.dezeen]);
  }
  if (
    key.includes('robot') ||
    key.includes('drone') ||
    key.includes('slam') ||
    key.includes('lidar') ||
    key.includes('sensor') ||
    key.includes('autonom') ||
    key.includes('airframe') ||
    key.includes('control') ||
    key.includes('maritime') ||
    key.includes('swarm') ||
    key.includes('percept') ||
    key.includes('manipul') ||
    key.includes('tactile') ||
    key.includes('sim2real') ||
    key.includes('calibrat') ||
    key.includes('automat')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.ieee, SPECIFIC_BRAND_PAGES.stanfordai]);
  }
  if (
    key.includes('crypto') ||
    key.includes('zk') ||
    key.includes('privacy') ||
    key.includes('security') ||
    key.includes('infosec') ||
    key.includes('trust') ||
    key.includes('keymanag') ||
    key.includes('devsecops') ||
    key.includes('audit') ||
    key.includes('mtls') ||
    key.includes('kyber') ||
    key.includes('halo') ||
    key.includes('elliptic') ||
    key.includes('confidential') ||
    key.includes('sandbox') ||
    key.includes('sovereign') ||
    key.includes('p2p')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.realworldcrypto, SPECIFIC_BRAND_PAGES.eff, SPECIFIC_BRAND_PAGES.cronium]);
  }
  if (
    key.includes('reliab') ||
    key.includes('chaos') ||
    key.includes('jepsen') ||
    key.includes('raft') ||
    key.includes('consensus') ||
    key.includes('lineariz') ||
    key.includes('tla') ||
    key.includes('formal') ||
    key.includes('linux') ||
    key.includes('kernel') ||
    key.includes('ebpf') ||
    key.includes('iouring') ||
    key.includes('rust') ||
    key.includes('affine') ||
    key.includes('compiler') ||
    key.includes('llvm') ||
    key.includes('database') ||
    key.includes('storage') ||
    key.includes('network') ||
    key.includes('anycast') ||
    key.includes('apigateway') ||
    key.includes('rdma') ||
    key.includes('roce') ||
    key.includes('infiniband') ||
    key.includes('system') ||
    key.includes('infra') ||
    key.includes('observ') ||
    key.includes('debug') ||
    key.includes('diagnos') ||
    key.includes('mainten') ||
    key.includes('latency') ||
    key.includes('perf') ||
    key.includes('scale') ||
    key.includes('benchmark') ||
    key.includes('devtool') ||
    key.includes('opensource') ||
    key.includes('mesh') ||
    key.includes('iot') ||
    key.includes('lorawan')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.linux, SPECIFIC_BRAND_PAGES.rust, SPECIFIC_BRAND_PAGES.cronium]);
  }
  if (
    key.includes('chip') ||
    key.includes('gpu') ||
    key.includes('silicon') ||
    key.includes('wafer') ||
    key.includes('photonic') ||
    key.includes('hardware') ||
    key.includes('thermal') ||
    key.includes('cooling') ||
    key.includes('interconnect') ||
    key.includes('analog') ||
    key.includes('embedded') ||
    key.includes('avx') ||
    key.includes('simd') ||
    key.includes('hpc') ||
    key.includes('maker') ||
    key.includes('prototyp')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.cerebras, SPECIFIC_BRAND_PAGES.nvidia, SPECIFIC_BRAND_PAGES.riscv]);
  }
  if (
    key.includes('venture') ||
    key.includes('fund') ||
    key.includes('startup') ||
    key.includes('seed') ||
    key.includes('founder') ||
    key.includes('hackathon') ||
    key.includes('deeptech') ||
    key.includes('hardtech')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.ycombinator, SPECIFIC_BRAND_PAGES.a16z, SPECIFIC_BRAND_PAGES.neuralmesh]);
  }
  if (
    key.includes('ml') ||
    key.includes('ai') ||
    key.includes('agent') ||
    key.includes('diffusion') ||
    key.includes('inference') ||
    key.includes('quantiz') ||
    key.includes('sparse') ||
    key.includes('continual') ||
    key.includes('reinforce') ||
    key.includes('cluster') ||
    key.includes('simul') ||
    key.includes('optimiz') ||
    key.includes('comput')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.stanfordai, SPECIFIC_BRAND_PAGES.nvidia, SPECIFIC_BRAND_PAGES.cerebras]);
  }
  if (
    key.includes('research') ||
    key.includes('science') ||
    key.includes('academ') ||
    key.includes('alumn') ||
    key.includes('peerreview') ||
    key.includes('method') ||
    key.includes('experiment') ||
    key.includes('labnote') ||
    key.includes('fieldnote') ||
    key.includes('fieldwork') ||
    key.includes('benchlog') ||
    key.includes('opennote') ||
    key.includes('learn') ||
    key.includes('fundamental') ||
    key.includes('keynote') ||
    key.includes('conferen')
  ) {
    return finalize([SPECIFIC_BRAND_PAGES.stanfordai, SPECIFIC_BRAND_PAGES.aps, SPECIFIC_BRAND_PAGES.stripepress]);
  }

  // Deterministic relevant fallback so EVERY hashtag always features 2-3 curated pages
  const broadFallbackPools: BrandPageInfo[][] = [
    [SPECIFIC_BRAND_PAGES.stripepress, SPECIFIC_BRAND_PAGES.cronium, SPECIFIC_BRAND_PAGES.linux],
    [SPECIFIC_BRAND_PAGES.stanfordai, SPECIFIC_BRAND_PAGES.ieee, SPECIFIC_BRAND_PAGES.aps],
    [SPECIFIC_BRAND_PAGES.aeon, SPECIFIC_BRAND_PAGES.stripepress, SPECIFIC_BRAND_PAGES.calmwork],
    [SPECIFIC_BRAND_PAGES.linux, SPECIFIC_BRAND_PAGES.rust, SPECIFIC_BRAND_PAGES.eff],
    [SPECIFIC_BRAND_PAGES.dezeen, SPECIFIC_BRAND_PAGES.siggraph, SPECIFIC_BRAND_PAGES.calmscience],
  ];
  let fallbackHash = 0;
  for (let i = 0; i < key.length; i++) {
    fallbackHash = (fallbackHash * 31 + key.charCodeAt(i)) & 0x7fffffff;
  }
  return finalize(broadFallbackPools[fallbackHash % broadFallbackPools.length]);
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

const TOPIC_DESCRIPTIONS_BY_KEY: Record<string, { description: string; category: string }> = {
  reliability: {
    description:
      'Production resilience, failover drills, SLO budgeting, incident postmortems, and keeping distributed infrastructure steady under real-world faults.',
    category: 'Systems & Reliability',
  },
  keymanagement: {
    description:
      'Automated cryptographic key rotation, hardware security modules, threshold custody, and zero-downtime secret lifecycles.',
    category: 'Security & Cryptography',
  },
  devsecops: {
    description:
      'Embedding threat modeling, reproducible builds, supply-chain signing, and automated security guardrails into continuous delivery pipelines.',
    category: 'Security Engineering',
  },
  zerotrust: {
    description:
      'Identity-aware access control, short-lived certificates, workload attestation, and eliminating implicit perimeter trust across networks.',
    category: 'Network Security',
  },
  lessonslearned: {
    description:
      'Candid engineering retrospectives, unexpected failure modes, and hard-won takeaways shared after real launches and field tests.',
    category: 'Engineering Craft',
  },
  geothermal: {
    description:
      'Enhanced geothermal drilling, closed-loop subsurface heat exchangers, reservoir sensing, and 24/7 firm clean baseload power.',
    category: 'Clean Energy',
  },
  cleanenergy: {
    description:
      'Utility-scale renewables, inverter-based grid stability, long-duration storage, and practical pathways to carbon-free electricity.',
    category: 'Clean Energy',
  },
  solarenergy: {
    description:
      'Tandem perovskite-silicon cells, bifacial array yields, power electronics, and distributed solar forecasting.',
    category: 'Renewable Power',
  },
  batterystorage: {
    description:
      'Sodium-ion, solid-state, and flow battery chemistries, pack thermal management, and grid-scale storage economics.',
    category: 'Energy Storage',
  },
  microgrid: {
    description:
      'Autonomous islanding controllers, local renewable dispatch, and resilient community power networks during utility outages.',
    category: 'Grid Engineering',
  },
  smartgrid: {
    description:
      'Real-time demand response, synchrophasor telemetry, and distributed energy orchestration across modern transmission lines.',
    category: 'Grid Systems',
  },
  renewableenergy: {
    description:
      'Wind, solar, hydro, and geothermal deployment metrics alongside transmission upgrades for decarbonized grids.',
    category: 'Clean Energy',
  },
  fusionenergy: {
    description:
      'High-field superconducting magnets, plasma confinement milestones, divertor materials, and commercial fusion reactor engineering.',
    category: 'Fusion & Plasma',
  },
  hydrogen: {
    description:
      'Electrolyzer efficiency, green industrial feedstocks, cryogenic storage logistics, and heavy-transport fuel cells.',
    category: 'Clean Fuels',
  },
  electrochemistry: {
    description:
      'Electrode degradation physics, solid electrolyte interfaces, catalysis, and next-generation energy conversion cells.',
    category: 'Materials & Energy',
  },
  geophysics: {
    description:
      'Distributed acoustic sensing, seismic imaging, crustal heat flow modeling, and subsurface instrumentation.',
    category: 'Earth Science',
  },
  chaostesting: {
    description:
      'Controlled fault injection, network partitions, clock-skew drills, and verifying graceful degradation before real outages strike.',
    category: 'Reliability Testing',
  },
  jepsen: {
    description:
      'Adversarial distributed-database verification, split-brain reproduction, and auditing strict consistency guarantees.',
    category: 'Distributed Systems',
  },
  raft: {
    description:
      'Leader election tuning, replicated state machines, log compaction, and practical consensus implementations.',
    category: 'Consensus Protocols',
  },
  consensus: {
    description:
      'Byzantine and crash-fault-tolerant protocols, quorum design, state replication, and distributed coordination theory.',
    category: 'Distributed Systems',
  },
  linearizability: {
    description:
      'Strong consistency models, atomic register guarantees, history checkers, and reasoning about concurrent state transitions.',
    category: 'Formal Systems',
  },
  tla: {
    description:
      'Temporal logic specifications, exhaustive state-space model checking, and catching subtle concurrency bugs prior to writing code.',
    category: 'Formal Methods',
  },
  formalmethods: {
    description:
      'Mathematical specification, theorem provers, and machine-checked invariants for safety-critical software and protocols.',
    category: 'Formal Verification',
  },
  formalverification: {
    description:
      'SMT solvers, proof assistants, and verifiable compiler passes ensuring critical systems never violate core safety invariants.',
    category: 'Formal Verification',
  },
  observability: {
    description:
      'High-cardinality tracing, continuous profiling, structured telemetry, and diagnosing unknown-unknown production latency.',
    category: 'Systems & Telemetry',
  },
  debugging: {
    description:
      'Deterministic replay, kernel flamegraphs, memory sanitizer hunts, and methodical root-cause detective work.',
    category: 'Systems Craft',
  },
  performance: {
    description:
      'CPU cache locality, lock-free data structures, tail-latency budgets, and mechanical sympathy across the full software stack.',
    category: 'Performance Engineering',
  },
  lowlatency: {
    description:
      'Kernel bypass networking, zero-copy queues, deterministic scheduling, and shaving microseconds off hot execution paths.',
    category: 'Low-Latency Systems',
  },
  ebpf: {
    description:
      'In-kernel bytecode verification, zero-overhead packet filtering, and programmable Linux tracing without kernel module risk.',
    category: 'Linux & Kernel',
  },
  linuxkernel: {
    description:
      'Scheduler internals, memory management patches, Rust-for-Linux drivers, and upstream subsystem engineering.',
    category: 'Operating Systems',
  },
  iouring: {
    description:
      'Asynchronous submission-queue I/O, registered buffers, and high-throughput disk and socket pipelines on modern Linux.',
    category: 'Linux I/O',
  },
  rdma: {
    description:
      'Remote direct memory access fabrics, kernel-bypass collective communications, and zero-copy GPU cluster transfers.',
    category: 'High-Speed Networking',
  },
  roce: {
    description:
      'RDMA over Converged Ethernet tuning, congestion control, and lossless fabric design for distributed AI clusters.',
    category: 'Cluster Networking',
  },
  infiniband: {
    description:
      'Ultra-low-latency switch topologies, adaptive routing, and multi-terabit interconnects powering supercomputing clusters.',
    category: 'HPC Interconnects',
  },
  clusternetworking: {
    description:
      'All-reduce fabric topologies, rail-optimized switching, and preventing stragglers across multi-node training jobs.',
    category: 'Cluster Infrastructure',
  },
  networking: {
    description:
      'BGP routing, QUIC transport tuning, packet-level diagnostics, and resilient global internet architecture.',
    category: 'Network Engineering',
  },
  anycast: {
    description:
      'Global edge routing, BGP failover convergence, and steering users to the nearest healthy point of presence.',
    category: 'Edge Networking',
  },
  apigateway: {
    description:
      'Edge rate limiting, request authentication, schema routing, and resilient ingress proxies at high request volume.',
    category: 'Cloud Infrastructure',
  },
  mtls: {
    description:
      'Mutual TLS certificate rotation, workload SPIFFE identities, and authenticated service-to-service encryption.',
    category: 'Transport Security',
  },
  databases: {
    description:
      'Query planners, MVCC isolation levels, WAL durability, and scaling relational and analytical engines cleanly.',
    category: 'Data Systems',
  },
  storageengines: {
    description:
      'LSM-trees, B+Tree page layouts, NVMe compaction scheduling, and crash-safe persistence layers.',
    category: 'Storage Systems',
  },
  compilers: {
    description:
      'SSA optimization passes, register allocation, polyhedral loop transforms, and code generation for specialized targets.',
    category: 'Compilers & Toolchains',
  },
  affinetypes: {
    description:
      'Substructural type systems, linear ownership semantics, and static guarantees for safe resource cleanup without GC pauses.',
    category: 'Programming Languages',
  },
  cpp: {
    description:
      'Modern C++23 idioms, zero-overhead abstractions, constexpr metaprogramming, and high-throughput native libraries.',
    category: 'Systems Languages',
  },
  simd: {
    description:
      'Vectorized data-parallel loops, lane masking, and hand-tuned intrinsics accelerating codecs, physics, and ML kernels.',
    category: 'Low-Level Compute',
  },
  avx512: {
    description:
      '512-bit vector instruction pipelines, frequency-throttling tradeoffs, and dense linear algebra throughput on x86 cores.',
    category: 'CPU Architecture',
  },
  waferscale: {
    description:
      'Monolithic wafer-sized processors, on-wafer SRAM bandwidth, power delivery, and eliminating off-chip memory bottlenecks.',
    category: 'AI Silicon',
  },
  aihardware: {
    description:
      'Custom matrix accelerators, HBM packaging, systolic arrays, and hardware-software co-design for frontier models.',
    category: 'Semiconductors',
  },
  hardwaredesign: {
    description:
      'RTL synthesis, PCB signal integrity, custom enclosure prototyping, and bringing physical electronics from schematic to bench.',
    category: 'Hardware Engineering',
  },
  frontierhardware: {
    description:
      'Deep-tech physical engineering spanning custom silicon, precision robotics, photonics, and novel lab instrumentation.',
    category: 'Hard Tech',
  },
  siliconphotonics: {
    description:
      'Co-packaged optical transceivers, waveguide modulators, and light-speed chip-to-chip interconnects.',
    category: 'Photonics & Silicon',
  },
  photoniccomputing: {
    description:
      'Optical interference meshes and wavelength-division linear algebra operating at picosecond latency and low thermal draw.',
    category: 'Optical Compute',
  },
  opticalcomputing: {
    description:
      'Light-based analog and digital compute architectures pushing energy efficiency past traditional copper limits.',
    category: 'Optical Compute',
  },
  opticalai: {
    description:
      'Photonic tensor cores and laser-driven matrix multiplication tailored for high-throughput neural inference.',
    category: 'Photonics & AI',
  },
  analogcomputing: {
    description:
      'In-memory resistive arrays, continuous-time differential solvers, and ultra-low-power mixed-signal inference chips.',
    category: 'Novel Architectures',
  },
  liquidcooling: {
    description:
      'Direct-to-chip cold plates, two-phase immersion tanks, and thermal loops engineered for high-density compute racks.',
    category: 'Thermal Engineering',
  },
  thermalengineering: {
    description:
      'Heat-flux modeling, vapor chambers, cryogenic shielding, and managing extreme power densities in hardware systems.',
    category: 'Thermal Systems',
  },
  thermalsystems: {
    description:
      'Closed-loop heat rejection, radiator sizing, and transient thermal control across aerospace and datacenter hardware.',
    category: 'Thermal Systems',
  },
  interconnects: {
    description:
      'High-radix copper and optical links, SerDes signaling, and coherent fabrics binding multi-chip packages together.',
    category: 'Hardware Fabrics',
  },
  embeddedsystems: {
    description:
      'Bare-metal microcontrollers, deterministic RTOS interrupts, DMA peripherals, and ultra-low-power firmware craft.',
    category: 'Embedded Engineering',
  },
  realtimesystems: {
    description:
      'Bounded worst-case execution times, priority inheritance, and hard-deadline control loops for robotics and avionics.',
    category: 'Real-Time Systems',
  },
  iot: {
    description:
      'Battery-powered field nodes, resilient OTA firmware rollouts, and edge telemetry across remote physical environments.',
    category: 'Connected Hardware',
  },
  lorawan: {
    description:
      'Long-range sub-GHz mesh links, chirp spread spectrum budgets, and multi-year coin-cell agricultural and environmental sensors.',
    category: 'Wireless & RF',
  },
  sensors: {
    description:
      'MEMS accelerometers, thermal arrays, optical encoders, and noise-floor characterization for precision measurement.',
    category: 'Instrumentation',
  },
  calibration: {
    description:
      'Intrinsic and extrinsic sensor alignment, drift compensation, and reference-grade metrology workflows.',
    category: 'Measurement & Lab',
  },
  diagnostics: {
    description:
      'Anomaly telemetry, oscilloscope fault tracing, and isolating intermittent hardware or software defects quickly.',
    category: 'Engineering Diagnostics',
  },
  predictivemaintenance: {
    description:
      'Vibration spectral analysis, early bearing-wear models, and preventing unplanned downtime in industrial machinery.',
    category: 'Industrial Systems',
  },
  inference: {
    description:
      'Speculative decoding, KV-cache paging, continuous batching, and cutting cost-per-token in live AI deployments.',
    category: 'AI Inference',
  },
  quantization: {
    description:
      'FP8, INT4, and mixed-precision calibration preserving reasoning accuracy while shrinking model memory footprints.',
    category: 'Model Compression',
  },
  sparseattention: {
    description:
      'Block-sparse kernels, linear-time context routing, and scaling transformer memory to million-token windows.',
    category: 'AI Research',
  },
  continuallearning: {
    description:
      'Adapting deployed neural weights to shifting data distributions without catastrophic forgetting.',
    category: 'Machine Learning',
  },
  reinforcementlearning: {
    description:
      'Reward shaping, policy optimization, verifier-guided self-play, and sample-efficient control agents.',
    category: 'Machine Learning',
  },
  mlops: {
    description:
      'Reproducible dataset lineage, automated evaluation gates, and dependable training-to-serving infrastructure.',
    category: 'ML Infrastructure',
  },
  ondeviceml: {
    description:
      'Running compact neural models locally on phones, laptops, and wearables with zero cloud latency and full privacy.',
    category: 'Edge AI',
  },
  tinyml: {
    description:
      'Kilobyte-scale neural networks running wake-word, vibration, and vision detection directly on milliwatt microcontrollers.',
    category: 'Edge AI',
  },
  edgeai: {
    description:
      'Local perception, low-power NPUs, and autonomous decision-making right where physical sensors capture data.',
    category: 'Edge AI',
  },
  agenticai: {
    description:
      'Tool-using reasoning loops, sandboxed execution guardrails, and verifiable multi-step autonomous workflows.',
    category: 'Agentic Systems',
  },
  diffusion: {
    description:
      'Flow matching, latent denoising schedules, controllable guidance, and real-time generative media synthesis.',
    category: 'Generative Models',
  },
  differentiablephysics: {
    description:
      'End-to-end gradient-propagating mechanics simulators uniting analytical equations with learned neural priors.',
    category: 'Scientific ML',
  },
  simulation: {
    description:
      'High-fidelity digital twins, Monte Carlo stress tests, and GPU-accelerated physical environments.',
    category: 'Computational Science',
  },
  benchmarks: {
    description:
      'Reproducible evaluation harnesses, uncontaminated test suites, and transparent performance reporting.',
    category: 'Evaluation & Metrics',
  },
  hpc: {
    description:
      'Exascale MPI workloads, roofline performance modeling, and scientific simulation on leadership supercomputers.',
    category: 'High-Performance Computing',
  },
  highperformancecomputing: {
    description:
      'Parallel numerical solvers, multi-GPU domain decomposition, and squeezing peak FLOPs out of modern clusters.',
    category: 'High-Performance Computing',
  },
  gpuclusters: {
    description:
      'Multi-thousand-accelerator scheduling, checkpoint resilience, and high-utilization training cluster operations.',
    category: 'Compute Infrastructure',
  },
  securityaudit: {
    description:
      'Line-by-line protocol reviews, invariant fuzzing, and adversarial assessments hardening critical codebases.',
    category: 'Security Audits',
  },
  auditing: {
    description:
      'Systematic verification of cryptographic assumptions, financial ledgers, and operational compliance controls.',
    category: 'Assurance & Audits',
  },
  networksecurity: {
    description:
      'Packet-level intrusion detection, micro-segmentation, DDoS mitigation, and encrypted transport hardening.',
    category: 'Network Security',
  },
  confidentialcompute: {
    description:
      'Hardware-attested enclaves, encrypted memory pages, and running sensitive workloads on untrusted cloud hosts.',
    category: 'Hardware Security',
  },
  trustzone: {
    description:
      'ARM secure-world isolation, verified boot chains, and hardware-backed key storage on mobile and embedded chips.',
    category: 'Hardware Security',
  },
  sandbox: {
    description:
      'Seccomp filters, WebAssembly capability isolation, microVMs, and safely executing untrusted code.',
    category: 'Systems Isolation',
  },
  kyber: {
    description:
      'ML-KEM lattice key encapsulation, hybrid TLS handshakes, and practical migration to post-quantum encryption.',
    category: 'Post-Quantum Crypto',
  },
  halo2: {
    description:
      'PLONKish arithmetization, recursive lookup arguments, and no-trusted-setup zero-knowledge circuits.',
    category: 'Zero-Knowledge Proofs',
  },
  ellipticcurves: {
    description:
      'Pairing-friendly curves, constant-time scalar multiplication, and algebraic foundations of modern public-key crypto.',
    category: 'Applied Cryptography',
  },
  zksecurity: {
    description:
      'Detecting under-constrained circuits, soundness proofs, and auditing production zero-knowledge verifiers.',
    category: 'Zero-Knowledge Security',
  },
  cryptocurrency: {
    description:
      'Decentralized settlement protocols, cryptographic consensus economics, and open verifiable ledger engineering.',
    category: 'Decentralized Protocols',
  },
  sovereigncloud: {
    description:
      'Self-hosted infrastructure, regional data residency, and portable cloud architectures free from vendor lock-in.',
    category: 'Cloud Architecture',
  },
  p2p: {
    description:
      'NAT traversal, distributed hash tables, CRDT state sync, and resilient peer-to-peer mesh applications.',
    category: 'Peer-to-Peer Systems',
  },
  meshtelemetry: {
    description:
      'Decentralized node health metrics, gossip-protocol routing diagnostics, and resilient offline-first mesh monitoring.',
    category: 'Mesh Networking',
  },
  slam: {
    description:
      'Simultaneous localization and mapping combining visual-inertial odometry, loop closures, and real-time 3D scene graphs.',
    category: 'Robotics Perception',
  },
  lidar: {
    description:
      'Solid-state laser ranging, point-cloud registration, and all-weather depth perception for autonomous navigation.',
    category: '3D Sensing',
  },
  sensorfusion: {
    description:
      'Factor-graph state estimation blending IMUs, cameras, radar, and wheel odometry into crisp pose trajectories.',
    category: 'Autonomy & Estimation',
  },
  opticalflow: {
    description:
      'Dense pixel-motion estimation, event-camera tracking, and high-speed visual velocity feedback.',
    category: 'Computer Vision',
  },
  perception: {
    description:
      'Real-time 3D object understanding, semantic scene segmentation, and multimodal spatial reasoning in dynamic worlds.',
    category: 'Embodied Perception',
  },
  tactilesensing: {
    description:
      'Gel-based optical skin, piezoresistive fingertip arrays, and force-feedback control for delicate robotic grasping.',
    category: 'Robotic Touch',
  },
  manipulation: {
    description:
      'Bimanual dexterity, contact-rich trajectory planning, and general-purpose robotic tool use.',
    category: 'Robotics Control',
  },
  dexterousmanipulation: {
    description:
      'Multi-finger in-hand reorientation, compliance control, and viscoelastic policies bridging lab hands to real objects.',
    category: 'Robotics Control',
  },
  sim2real: {
    description:
      'Domain randomization, system identification, and transferring policies trained in physics simulators onto real robots.',
    category: 'Embodied AI',
  },
  drones: {
    description:
      'High-agility quadrotor flight controllers, onboard obstacle avoidance, and long-endurance autonomous aerial platforms.',
    category: 'Aerial Robotics',
  },
  airframes: {
    description:
      'Carbon-composite structural optimization, aeroelastic flutter testing, and lightweight VTOL fuselage design.',
    category: 'Aerospace Structures',
  },
  avionics: {
    description:
      'Triple-redundant flight computers, radiation-tolerant buses, and deterministic guidance hardware for air and space.',
    category: 'Flight Systems',
  },
  flightcontrol: {
    description:
      'Model-predictive attitude loops, wind-gust rejection, and fault-tolerant stability augmentation for aerial vehicles.',
    category: 'Control Engineering',
  },
  controlsystems: {
    description:
      'PID, LQR, and nonlinear MPC feedback loops stabilizing physical actuators under uncertainty and latency.',
    category: 'Control Theory',
  },
  control: {
    description:
      'Closed-loop dynamics, Lyapunov stability proofs, and precision regulation across robotics, grids, and aerospace.',
    category: 'Control Theory',
  },
  autonomousvehicles: {
    description:
      'Urban motion planning, safety-case validation, and sensor-redundant stacks for self-driving mobility.',
    category: 'Autonomous Mobility',
  },
  autonomous: {
    description:
      'Self-directed physical and software agents combining real-time perception, planning, and verified safety bounds.',
    category: 'Autonomy',
  },
  autonomy: {
    description:
      'End-to-end decision-making architectures allowing robots, spacecraft, and systems to operate reliably without constant supervision.',
    category: 'Autonomy',
  },
  maritimerobotics: {
    description:
      'Autonomous surface vessels, deep-sea AUV sonar mapping, and corrosion-resistant ocean robotics.',
    category: 'Marine Engineering',
  },
  oceantech: {
    description:
      'Subsea acoustic modems, marine carbon monitoring, autonomous hydrography, and resilient offshore sensors.',
    category: 'Ocean Science',
  },
  swarmintelligence: {
    description:
      'Decentralized multi-robot coordination, consensus flocking, and resilient emergent behaviors without central bottlenecks.',
    category: 'Multi-Agent Robotics',
  },
  neuromorphic: {
    description:
      'Event-driven spiking neural hardware inspired by biological synapses for microsecond, milliwatt edge processing.',
    category: 'Neuromorphic Compute',
  },
  cislunar: {
    description:
      'Earth-Moon transfer trajectories, lunar relay constellations, and persistent infrastructure beyond geostationary orbit.',
    category: 'Space Exploration',
  },
  orbitalmechanics: {
    description:
      'Low-thrust spiral transfers, station-keeping budgets, rendezvous dynamics, and perturbation modeling.',
    category: 'Astrodynamics',
  },
  astrodynamics: {
    description:
      'Three-body halo orbits, gravity-assist mission design, and precision trajectory optimization across the solar system.',
    category: 'Spaceflight Science',
  },
  propulsion: {
    description:
      'Hall-effect ion thrusters, methalox turbopumps, nozzle cooling, and high-specific-impulse rocket engineering.',
    category: 'Space Propulsion',
  },
  cubesat: {
    description:
      'Compact modular satellites, attitude-determination reaction wheels, and university-to-orbit mission hardware.',
    category: 'Small Satellites',
  },
  deepspace: {
    description:
      'Interplanetary mission architecture, autonomous optical navigation, and long-baseline telemetry across millions of kilometers.',
    category: 'Deep Space',
  },
  spacenetworks: {
    description:
      'Delay-tolerant routing, laser cross-links, and low-Earth-orbit constellation handoffs connecting remote regions.',
    category: 'Orbital Comms',
  },
  opticalcomms: {
    description:
      'Free-space laser downlinks, adaptive pointing stabilization, and gigabit-class deep-space data links.',
    category: 'Optical Communications',
  },
  astronomy: {
    description:
      'Exoplanet transit photometry, radio interferometry, sky surveys, and observational astrophysics notes.',
    category: 'Astronomy',
  },
  astrophotography: {
    description:
      'Narrowband deep-sky stacking, equatorial guiding precision, dark-sky site logs, and optical calibration frames.',
    category: 'Astrophotography',
  },
  atacama: {
    description:
      'High-altitude Chilean desert observatories, ultra-dry millimeter-wave seeing, and southern-hemisphere sky campaigns.',
    category: 'Observational Astronomy',
  },
  cryogenics: {
    description:
      'Millikelvin dilution refrigerators, closed-cycle cryocoolers, and thermal isolation for quantum and space detectors.',
    category: 'Low-Temperature Physics',
  },
  plasmaphysics: {
    description:
      'Magnetohydrodynamic instabilities, tokamak edge transport, and ionized-gas diagnostics for fusion and thrusters.',
    category: 'Plasma Science',
  },
  entanglement: {
    description:
      'Bell-state distribution, quantum repeaters, photonic entanglement swapping, and foundational non-locality experiments.',
    category: 'Quantum Mechanics',
  },
  surfacecodes: {
    description:
      'Topological stabilizer lattices, syndrome decoding latency, and crossing fault-tolerant logical qubit thresholds.',
    category: 'Quantum Error Correction',
  },
  quantumerrorcorrection: {
    description:
      'LDPC quantum codes, real-time syndrome decoders, and preserving fragile quantum states beyond physical lifetimes.',
    category: 'Quantum Computing',
  },
  quantumoptics: {
    description:
      'Single-photon emitters, squeezed light interferometry, and cavity-QED platforms for quantum sensing and networks.',
    category: 'Quantum Photonics',
  },
  quantumcomputing: {
    description:
      'Superconducting, trapped-ion, and neutral-atom processors alongside practical algorithms and error mitigation.',
    category: 'Quantum Computing',
  },
  fluiddynamics: {
    description:
      'Turbulence modeling, lattice-Boltzmann solvers, aerodynamic boundary layers, and wind-tunnel visualization.',
    category: 'Applied Physics',
  },
  photonics: {
    description:
      'Integrated lasers, metasurface lenses, frequency combs, and precision light manipulation on chip.',
    category: 'Optics & Photonics',
  },
  optics: {
    description:
      'Adaptive wavefront correction, precision lens assemblies, interferometry, and imaging system design.',
    category: 'Optical Engineering',
  },
  fiberoptics: {
    description:
      'Hollow-core fibers, coherent wavelength multiplexing, and long-haul subsea photonic transmission.',
    category: 'Optical Networks',
  },
  signalprocessing: {
    description:
      'Kalman filters, wavelet transforms, spectral estimation, and extracting crisp information from noisy waveforms.',
    category: 'DSP & Signals',
  },
  dsp: {
    description:
      'Real-time digital filtering, fixed-point audio synthesis, and low-latency FPGA signal chains.',
    category: 'Digital Signal Processing',
  },
  webgpu: {
    description:
      'Modern browser compute shaders, zero-copy GPU pipelines, and desktop-class 3D rendering on the open web.',
    category: 'Graphics Engineering',
  },
  shaders: {
    description:
      'Signed distance fields, physically based lighting, raymarching techniques, and expressive GPU fragment craft.',
    category: 'Real-Time Graphics',
  },
  glsl: {
    description:
      'Procedural noise functions, custom post-processing passes, and portable OpenGL shading language patterns.',
    category: 'Shader Craft',
  },
  graphics: {
    description:
      'Path tracing, geometry compression, GPU memory layouts, and visual computing from engines to cinema.',
    category: 'Computer Graphics',
  },
  generativeart: {
    description:
      'Algorithmic plotter drawings, emergent cellular systems, and code-driven visual compositions.',
    category: 'Creative Technology',
  },
  creativecoding: {
    description:
      'Interactive sketches, audio-reactive shaders, physical computing installations, and playful software experiments.',
    category: 'Creative Technology',
  },
  visualization: {
    description:
      'High-dimensional scientific plots, interactive telemetry explorers, and turning dense datasets into immediate clarity.',
    category: 'Data Visualization',
  },
  charts: {
    description:
      'Clean statistical typography, perceptual color scales, and honest visual storytelling with quantitative data.',
    category: 'Information Design',
  },
  xr: {
    description:
      'Spatial computing interfaces, low-persistence pancake optics, hand tracking, and grounded mixed-reality design.',
    category: 'Spatial Computing',
  },
  interactive: {
    description:
      'Tactile micro-interactions, responsive physics canvases, and interfaces that reward direct human manipulation.',
    category: 'Interaction Design',
  },
  installation: {
    description:
      'Site-specific light, sound, and kinetic media works blending architecture with real-time sensors.',
    category: 'Spatial Media',
  },
  designtech: {
    description:
      'Design systems engineering, interactive prototyping in code, and bridging visual craft with production implementation.',
    category: 'Design Engineering',
  },
  designclarity: {
    description:
      'Stripping away visual clutter, sharpening typographic hierarchy, and making complex tools effortlessly legible.',
    category: 'Product Design',
  },
  productcraft: {
    description:
      'Sweating micro-copy, latency budgets, edge-case polish, and shipping software that feels calm and deliberate.',
    category: 'Product Craft',
  },
  ergonomics: {
    description:
      'Split mechanical keyboards, neutral posture setups, lighting ratios, and physical tools built for comfortable long sessions.',
    category: 'Workspace & Ergonomics',
  },
  desksetup: {
    description:
      'Minimalist workstations, acoustic desk treatments, cable routing, and calm studio environments.',
    category: 'Workspace Design',
  },
  calmtech: {
    description:
      'Quiet notifications, humane defaults, and tools that assist without hijacking human attention.',
    category: 'Humane Technology',
  },
  devtools: {
    description:
      'Fast local builds, ergonomic CLIs, instant feedback loops, and developer workflows that stay out of your way.',
    category: 'Developer Tools',
  },
  workflows: {
    description:
      'Repeatable engineering rituals, keyboard-first automation, and streamlining team handoffs.',
    category: 'Productivity & Craft',
  },
  rfcs: {
    description:
      'Structured architecture proposals, tradeoff documentation, and asynchronous technical decision reviews.',
    category: 'Engineering Process',
  },
  retrospective: {
    description:
      'Blameless post-project reviews surfacing systemic improvements and celebrating what worked well.',
    category: 'Team Learning',
  },
  iteration: {
    description:
      'Tight build-measure-learn loops, rapid refinement, and compounding small quality gains over time.',
    category: 'Product Craft',
  },
  prototyping: {
    description:
      'Cardboard mockups, breadboard circuits, and quick weekend software spikes that test risky ideas fast.',
    category: 'Making & Prototyping',
  },
  sideproject: {
    description:
      'Independent weekend builds, curious hobby apps, and creative tools made purely for the joy of shipping.',
    category: 'Independent Builds',
  },
  sidescripts: {
    description:
      'Tiny single-purpose utilities, shell one-liners, and personal automations that save hours every month.',
    category: 'Personal Tooling',
  },
  makerspace: {
    description:
      'CNC routing, 3D printing tolerances, soldering benches, and shared community fabrication workshops.',
    category: 'Hardware & Making',
  },
  whiteboard: {
    description:
      'First-principles system diagrams, collaborative sketching sessions, and visual problem decomposition.',
    category: 'Architecture & Thinking',
  },
  benchlog: {
    description:
      'Timestamped lab-bench measurements, oscilloscope captures, and raw hardware bring-up journals.',
    category: 'Lab Journals',
  },
  labnotes: {
    description:
      'Working experimental logs, negative results worth sharing, and transparent research notebooks.',
    category: 'Open Research',
  },
  fieldnotes: {
    description:
      'On-site observations, environmental measurements, and candid dispatches gathered outside the office.',
    category: 'Field Dispatches',
  },
  fieldwork: {
    description:
      'Deploying sensors, interviewing practitioners, and testing prototypes under unpredictable real-world conditions.',
    category: 'Applied Research',
  },
  opennotes: {
    description:
      'Public digital gardens, living study guides, and openly shared synthesis notes across disciplines.',
    category: 'Open Knowledge',
  },
  peerreview: {
    description:
      'Constructive methodological critique, replication checks, and strengthening scientific rigor through open review.',
    category: 'Scientific Publishing',
  },
  methodology: {
    description:
      'Experimental controls, statistical power, clean study design, and avoiding confounding artifacts.',
    category: 'Research Methods',
  },
  experiments: {
    description:
      'Hypothesis-driven tests, unexpected measurements, and hands-on inquiry across science and engineering.',
    category: 'Experimental Science',
  },
  fundamentals: {
    description:
      'Enduring first principles in math, physics, algorithms, and design that outlast every framework cycle.',
    category: 'Core Foundations',
  },
  curiosity: {
    description:
      'Cross-disciplinary rabbit holes, playful questions, and following interesting anomalies wherever they lead.',
    category: 'Inquiry & Ideas',
  },
  academia: {
    description:
      'Graduate advising, open lab culture, grant writing, and bridging university research with real-world impact.',
    category: 'Academic Life',
  },
  alumni: {
    description:
      'Cross-cohort mentorship, shared institutional roots, and collaborations sparked among fellow graduates.',
    category: 'Alumni Network',
  },
  keynote: {
    description:
      'Memorable conference talks, distilled big ideas, and slide decks worth revisiting with teammates.',
    category: 'Talks & Summits',
  },
  conference: {
    description:
      'Hallway-track conversations, symposium highlights, and paper roundups from global technical gatherings.',
    category: 'Events & Symposia',
  },
  collaboration: {
    description:
      'Cross-functional problem solving, open-source co-authorship, and habits that make small teams punch above their weight.',
    category: 'Teamwork',
  },
  community: {
    description:
      'Nurturing high-signal peer circles, welcoming newcomers, and sustaining thoughtful group spaces.',
    category: 'Community Building',
  },
  simplicity: {
    description:
      'Subtracting unnecessary complexity until architectures, interfaces, and explanations become unmistakably clear.',
    category: 'Design & Architecture',
  },
  worklifebalance: {
    description:
      'Protecting restorative evenings, sustainable career pacing, and thriving both inside and outside demanding work.',
    category: 'Sustainable Work',
  },
  trailrunning: {
    description:
      'Singletrack pacing, vertical endurance training, lightweight hydration vests, and dawn ridge runs.',
    category: 'Trail & Endurance',
  },
  highsierra: {
    description:
      'Granite alpine lakes, high-elevation passes, permit planning, and seasonal trail conditions across the Sierra Nevada.',
    category: 'Alpine Trails',
  },
  mojavedesert: {
    description:
      'Arid-climate field testing, star-filled desert bivouacs, and Joshua-tree backcountry exploration.',
    category: 'Desert & Field',
  },
  mounttamalpais: {
    description:
      'Coastal redwood loops, Marin fog ridges, and sunrise climbs overlooking the Pacific and San Francisco Bay.',
    category: 'Local Trails',
  },
  nagano: {
    description:
      'Japanese Alps mountain routes, winter powder culture, hot-spring towns, and quiet highland craft.',
    category: 'Regional Exploration',
  },
  paris: {
    description:
      'Architectural strolls, independent bookshops, research salons, and neighborhood cafés across Paris.',
    category: 'City & Culture',
  },
  sanfrancisco: {
    description:
      'Bay Area builder meetups, coastal trail mornings, hardware labs, and local community gatherings.',
    category: 'City & Community',
  },
  specialtycoffee: {
    description:
      'Single-origin roast curves, water mineral balancing, precision pour-over recipes, and sensory cupping notes.',
    category: 'Coffee Craft',
  },
  extractionyield: {
    description:
      'Refractometer measurements, grind particle distributions, and dialing espresso and filter clarity.',
    category: 'Coffee Science',
  },
  sourdough: {
    description:
      'Wild levain maintenance, high-hydration folding techniques, heritage grains, and blistered open-crumb loaves.',
    category: 'Artisan Baking',
  },
  fermentation: {
    description:
      'Koji cultures, lacto-fermented preserves, wild yeast ecosystems, and patient culinary microbiology.',
    category: 'Culinary Science',
  },
  baking: {
    description:
      'Flour protein ratios, oven steam physics, laminated pastry craft, and weekend kitchen experiments.',
    category: 'Culinary Craft',
  },
  weekendcraft: {
    description:
      'Hands-on analog hobbies—woodworking, ceramics, film development, and baking—away from screens.',
    category: 'Analog Craft',
  },
  conservation: {
    description:
      'Watershed restoration, native habitat stewardship, and volunteer trail maintenance preserving wild lands.',
    category: 'Environmental Stewardship',
  },
  resilience: {
    description:
      'Staying composed under setbacks, long-horizon grit, and building both personal and technical adaptability.',
    category: 'Mindset & Endurance',
  },
  plasticity: {
    description:
      'Synaptic adaptation, skill acquisition across adulthood, and how neural circuits reorganize with practice.',
    category: 'Neuroscience',
  },
  braininterfaces: {
    description:
      'Non-invasive EEG, high-channel neural arrays, and closed-loop assistive brain-computer communication.',
    category: 'Neurotechnology',
  },
  brainmachine: {
    description:
      'Real-time neural decoding algorithms translating cortical signals into prosthetic and digital control.',
    category: 'Neurotechnology',
  },
  bci: {
    description:
      'Signal-to-noise breakthroughs, biocompatible electrodes, and clinical pathways for brain-computer interfaces.',
    category: 'Neurotechnology',
  },
  neuroai: {
    description:
      'Biologically inspired learning rules, predictive coding, and the fertile intersection of brain science and AI.',
    category: 'Neuroscience & AI',
  },
  neurotech: {
    description:
      'Wearable neuro-sensing hardware, closed-loop neuromodulation, and ethical human-brain augmentation.',
    category: 'Neurotechnology',
  },
  bioinformatics: {
    description:
      'Sequence alignment pipelines, protein folding workflows, and reproducible computational genomics at scale.',
    category: 'Computational Biology',
  },
  genomics: {
    description:
      'Single-cell RNA sequencing, CRISPR base editing, and high-throughput functional biology.',
    category: 'Life Sciences',
  },
  openscience: {
    description:
      'Public datasets, reproducible code supplements, open preprints, and collaborative global discovery.',
    category: 'Open Research',
  },
  scale: {
    description:
      'Capacity planning, horizontal sharding tradeoffs, and evolving architectures smoothly across orders of magnitude.',
    category: 'Distributed Architecture',
  },
  learning: {
    description:
      'Spaced repetition, active recall, mental models, and deliberate practice for mastering complex domains.',
    category: 'Lifelong Learning',
  },
  engineering: {
    description:
      'Practical problem solving under real constraints—balancing elegance, safety margins, cost, and maintainability.',
    category: 'Engineering',
  },
  systemsdesign: {
    description:
      'Clean component boundaries, backpressure patterns, and resilient architecture diagrams built to evolve.',
    category: 'Systems Architecture',
  },
  systemsengineering: {
    description:
      'Integrating hardware, firmware, and software subsystems with rigorous interface contracts and verification.',
    category: 'Systems Engineering',
  },
  infrastructure: {
    description:
      'Bare-metal provisioning, multi-region failover, observability pipelines, and dependable foundational tooling.',
    category: 'Infrastructure',
  },
  automation: {
    description:
      'Eliminating repetitive toil through reliable scripts, robotic cells, and self-healing operational workflows.',
    category: 'Automation',
  },
  computing: {
    description:
      'From silicon physics and operating systems to human-centered software interfaces shaping how we think.',
    category: 'Computing',
  },
  science: {
    description:
      'Cross-disciplinary discoveries, empirical rigor, and curiosity-driven inquiry across the natural sciences.',
    category: 'Science',
  },
  research: {
    description:
      'Preprint discussions, open problem statements, and bridging exploratory breakthroughs into practice.',
    category: 'Research',
  },
  math: {
    description:
      'Linear algebra, probability, topology, and intuitive proofs illuminating algorithms and physical laws.',
    category: 'Mathematics',
  },
  focus: {
    description:
      'Protecting uninterrupted attention blocks, single-tasking habits, and clearing cognitive noise.',
    category: 'Deep Focus',
  },
  deepwork: {
    description:
      'Structured distraction-free sessions dedicated to cognitively demanding writing, design, and engineering.',
    category: 'Deep Work',
  },
  teamwellness: {
    description:
      'Preventing burnout, normalizing genuine rest, and fostering psychological safety across ambitious teams.',
    category: 'Healthy Teams',
  },
  productleadership: {
    description:
      'Sharpening customer intuition, clear roadmap bets, and aligning design and engineering around real outcomes.',
    category: 'Product Strategy',
  },
  engineeringleadership: {
    description:
      'Growing senior technical judgment, unblocking teams, and maintaining high engineering standards at scale.',
    category: 'Engineering Leadership',
  },
  careers: {
    description:
      'Navigating technical growth paths, portfolio transitions, and finding craft-aligned work.',
    category: 'Career Craft',
  },
  hiring: {
    description:
      'High-signal work-sample interviews, thoughtful onboarding, and building cohesive founding teams.',
    category: 'Team Building',
  },
  mentorship: {
    description:
      'Generous feedback, career sponsorship, and sharing hard-won context with emerging builders.',
    category: 'Mentorship',
  },
  womeninstem: {
    description:
      'Spotlighting technical breakthroughs, peer mentorship, and leadership across science and engineering.',
    category: 'STEM Community',
  },
  criticalthinking: {
    description:
      'Spotting hidden assumptions, steelmanning opposing arguments, and reasoning clearly under uncertainty.',
    category: 'Reasoning & Inquiry',
  },
  perspective: {
    description:
      'Stepping back from daily urgency to examine long-term tradeoffs, history, and broader human context.',
    category: 'Ideas & Reflection',
  },
  writing: {
    description:
      'Crisp technical prose, clear memos, narrative essays, and editing until every sentence pulls its weight.',
    category: 'Writing Craft',
  },
  craft: {
    description:
      'Careful attention to detail, durable materials, and pride in unseen structural quality across physical and digital work.',
    category: 'Craftsmanship',
  },
  lifestyle: {
    description:
      'Balanced daily rhythms, restorative routines, and designing a thoughtful life around meaningful work.',
    category: 'Intentional Living',
  },
  nature: {
    description:
      'Wild ecosystems, seasonal field sketches, biodiversity notes, and slowing down outdoors.',
    category: 'Natural World',
  },
  founders: {
    description:
      'Zero-to-one product validation, early customer discovery, and candid lessons from building new ventures.',
    category: 'Founders & Startups',
  },
  hardtech: {
    description:
      'Bringing atoms-first breakthroughs in robotics, energy, aerospace, and silicon from lab bench to production.',
    category: 'Hard Tech',
  },
  deeptech: {
    description:
      'Commercializing foundational scientific and engineering advances with defensible technical depth.',
    category: 'Deep Tech',
  },
  hackathons: {
    description:
      '48-hour prototype sprints, bold demos, scrappy teamwork, and turning wild sketches into working code.',
    category: 'Builder Sprints',
  },
  aistartups: {
    description:
      'Applied AI companies tackling real workflow bottlenecks, defensible data loops, and sustainable inference margins.',
    category: 'AI Ventures',
  },
  ai: {
    description:
      'Foundation models, reasoning systems, real-world evaluations, and practical applications across every discipline.',
    category: 'Artificial Intelligence',
  },
  machinelearning: {
    description:
      'Model architectures, training dynamics, dataset quality, and reproducible empirical benchmarks.',
    category: 'Machine Learning',
  },
};

function humanizeTagLabel(rawTag: string): string {
  const cleaned = cleanHashtag(rawTag);
  return cleaned
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim();
}

function synthesizeTopicMeta(
  cleaned: string,
  key: string,
  seed: number
): { description: string; category: string } {
  const exact = TOPIC_DESCRIPTIONS_BY_KEY[key];
  if (exact) return exact;

  const phrase = humanizeTagLabel(cleaned);
  const lowerPhrase = phrase.toLowerCase();

  if (/security|crypto|privacy|trust|audit|auth|key/.test(key)) {
    return {
      description: `Threat models, defensive patterns, and real-world practitioner notes advancing ${lowerPhrase} across modern systems.`,
      category: 'Security & Privacy',
    };
  }
  if (/energy|solar|grid|climate|sustain|carbon|geo|hydro|wind|eco/.test(key)) {
    return {
      description: `Field measurements, deployment economics, and engineering breakthroughs accelerating ${lowerPhrase} at scale.`,
      category: 'Climate & Energy',
    };
  }
  if (/robot|drone|sensor|control|autonom|lidar|slam|actuat/.test(key)) {
    return {
      description: `Closed-loop hardware testing, perception benchmarks, and real-world lessons pushing ${lowerPhrase} forward.`,
      category: 'Robotics & Autonomy',
    };
  }
  if (/space|astro|orbit|lunar|aero|propul|satellit/.test(key)) {
    return {
      description: `Mission telemetry, instrumentation design, and orbital engineering notes centered on ${lowerPhrase}.`,
      category: 'Space & Aerospace',
    };
  }
  if (/quantum|physic|optic|photon|plasma|cryo|fluid|math/.test(key)) {
    return {
      description: `Experimental setups, analytical derivations, and peer exchanges exploring ${lowerPhrase} from first principles.`,
      category: 'Physics & Science',
    };
  }
  if (/bio|neuro|brain|genom|med|health|cell/.test(key)) {
    return {
      description: `Open datasets, experimental protocols, and interdisciplinary findings advancing ${lowerPhrase}.`,
      category: 'Life Sciences',
    };
  }
  if (/ai|ml|agent|model|infer|gpu|neural|data|compute/.test(key)) {
    return {
      description: `Architecture tradeoffs, evaluation benchmarks, and production engineering insights around ${lowerPhrase}.`,
      category: 'AI & Compute',
    };
  }
  if (/design|art|shader|audio|music|visual|craft|photo|film/.test(key)) {
    return {
      description: `Studio breakdowns, aesthetic studies, and hands-on creative techniques exploring ${lowerPhrase}.`,
      category: 'Design & Creative Craft',
    };
  }
  if (/hik|trail|outdoor|mount|nature|travel|run|camp/.test(key)) {
    return {
      description: `Route conditions, gear notes, and seasonal dispatches from people spending time in ${lowerPhrase}.`,
      category: 'Outdoors & Exploration',
    };
  }
  if (/coffee|bake|food|ferment|cook|brew|sourdough/.test(key)) {
    return {
      description: `Recipes, process variables, and tactile kitchen experiments dedicated to ${lowerPhrase}.`,
      category: 'Culinary Craft',
    };
  }

  const distinctAngles = [
    {
      description: `Hands-on case studies, technical tradeoffs, and lived practitioner lessons shaping ${lowerPhrase}.`,
      category: 'Applied Practice',
    },
    {
      description: `Deep-dive notes, primary references, and candid peer discussions centered on ${lowerPhrase}.`,
      category: 'Community Research',
    },
    {
      description: `Practical playbooks, tool comparisons, and real-world benchmarks from builders working on ${lowerPhrase}.`,
      category: 'Builder Craft',
    },
    {
      description: `First-principles essays, working prototypes, and thoughtful exchanges exploring ${lowerPhrase}.`,
      category: 'Ideas & Systems',
    },
  ];
  return distinctAngles[seed % distinctAngles.length];
}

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
    const seedTagKey =
      brandRelatedTags.length > 0
        ? normalizeHashtagKey(brandRelatedTags[0])
        : normalizeHashtagKey(brand.pillText);
    const brandRelatedPages = resolveRelatedPagesForTopic(seedTagKey, brandKey);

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
      relatedPages: brandRelatedPages,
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
  const synthesized = synthesizeTopicMeta(cleaned, key, seed);

  return {
    tag: cleaned,
    displayTag: `#${cleaned}`,
    description: synthesized.description,
    baseFollowers,
    weeklyPosts,
    activityUnit: 'posts this week',
    category: synthesized.category,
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
  const readableTopic = cleanTag.replace(/([a-z])([A-Z])/g, '$1 $2').trim() || cleanTag;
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
      headline: 'Principal Systems Architect & Fellow',
    },
    {
      id: 'user_zoe',
      name: 'Zoe Kim',
      avatar: portraitZoeKim,
      headline: 'Industrial Designer & Field Researcher',
    },
    {
      id: 'user_marcus',
      name: 'Dr. Marcus Vance',
      avatar: portraitMarcusVance,
      headline: 'Applied Scientist & Technical Author',
    },
    {
      id: 'user_amara',
      name: 'Amara Okafor',
      avatar: portraitAmaraOkafor,
      headline: 'Climate Grid & Infrastructure Architect',
    },
    {
      id: 'user_anna',
      name: 'Anna San',
      avatar: portraitAnnaSan,
      headline: 'Product Strategist & Design Systems Lead',
    },
    {
      id: 'user_liam',
      name: 'Liam Chen',
      avatar: portraitLiamChen,
      headline: 'Kernel & Distributed Systems Engineer',
    },
    {
      id: 'user_priya',
      name: 'Priya Patel',
      avatar: portraitPriyaPatel,
      headline: 'Founder & Robotics Hardware Engineer',
    },
    {
      id: 'user_tariq',
      name: 'Tariq Al-Mansoor',
      avatar: portraitTariqAlmansoor,
      headline: 'Cryptography & Security Protocol Lead',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      headline: 'Acoustic Engineer & Sound Designer',
    },
    {
      id: 'user_astrid',
      name: 'Astrid Lindholm',
      avatar: portraitAstridLindholm,
      headline: 'Neurotechnology & Open Science Researcher',
    },
    {
      id: 'user_camille',
      name: 'Camille Laurent',
      avatar: portraitCamilleLaurent,
      headline: 'Culinary Scientist & Sensory Lead',
    },
    {
      id: 'user_evelyn',
      name: 'Evelyn Foster',
      avatar: portraitEvelynFoster,
      headline: 'Organizational Psychologist & Work Strategist',
    },
    {
      id: 'user_maya',
      name: 'Maya Lin',
      avatar: portraitMayaLin,
      headline: 'Graphics Programmer & Creative Technologist',
    },
    {
      id: 'user_nadia',
      name: 'Nadia Chernova',
      avatar: portraitNadiaChernova,
      headline: 'Aerospace Mission & Guidance Engineer',
    },
    {
      id: 'user_kira',
      name: 'Kira Halvorsen',
      avatar: portraitKiraHalvorsen,
      headline: 'Compiler Infrastructure & Silicon Lead',
    },
    {
      id: 'user_kenji',
      name: 'Kenji Takahashi',
      avatar: portraitKenjiTakahashi,
      headline: 'Embedded Firmware & Mechatronics Lead',
    },
    {
      id: 'user_malik',
      name: 'Malik Washington',
      avatar: portraitMalikWashington,
      headline: 'Open-Source Maintainer & Policy Advocate',
    },
    {
      id: 'user_mateo',
      name: 'Mateo Silva',
      avatar: portraitMateoSilva,
      headline: 'Observational Astronomer & Instrument Designer',
    },
    {
      id: 'user_mac',
      name: 'Mac Roseville',
      avatar: portraitMacRoseville,
      headline: 'Alpine Conservationist & Trail Cartographer',
    },
  ];

  const formatPlainTag = (tag: string) =>
    tag
      .replace(/^#/, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .trim();

  const primaryRel = extraTags[0] ? formatPlainTag(extraTags[0]) : 'adjacent disciplines';
  const secondaryRel = extraTags[1] ? formatPlainTag(extraTags[1]) : 'hands-on workshops';

  const templates = [
    `Just wrapped a deep teardown on ${readableTopic} with three practitioners in our Nest. Comparing real failure logs—instead of polished slide decks—surfaced two practical shortcuts we hadn’t seen documented anywhere in ${readableTopic}.`,
    `Putting together a starter syllabus for folks entering ${readableTopic} this quarter. Which single paper, book chapter, or benchmark repo changed how you think about ${readableTopic}?`,
    `Biggest shift I’ve noticed in ${readableTopic} over the past twelve months: small independent teams are outshipping legacy labs by borrowing tooling directly from ${primaryRel}.`,
    `Weekend experiment log for ${readableTopic}: stripped our setup back to bare fundamentals, logged every bottleneck before optimizing, and got a cleaner baseline than our complex v2 stack.`,
    `Unpopular opinion inside ${readableTopic}—most beginners over-index on shiny tools when 80% of durable craft comes from repeatable measurement and tight feedback loops.`,
    `Spent Sunday afternoon tracing the early history of ${readableTopic}. Seeing which design trade-offs survived thirty years of real-world pressure makes modern debates around ${readableTopic} click immediately.`,
    `Hosting a quiet peer-review thread for anyone building in ${readableTopic} right now. Share a screenshot, rough draft, or tricky edge case—constructive critiques only.`,
    `Cross-pollination win: an idea we lifted from ${secondaryRel} solved a stubborn edge case we’d been wrestling with in ${readableTopic} for weeks.`,
    `Three tiny habits that leveled up my daily work in ${readableTopic}: keeping a dated decision journal, writing one-page postmortems, and pairing with someone outside ${readableTopic} once a month.`,
    `Fresh benchmark notes from testing two competing workflows in ${readableTopic}. The simpler architecture ran cooler, stayed easier to audit, and onboarding a teammate took half an hour.`,
    `Whenever ${readableTopic} starts feeling noisy, I go back to primary field data and talk to people using these ideas under real constraints. Clarity always lives close to the metal.`,
    `Compiled our Nest’s favorite open tools and reference guides for ${readableTopic}—especially resources that pair cleanly with ${primaryRel}. Drop anything we missed below.`,
    `One question that unlocked our entire ${readableTopic} roadmap this week: what would this look like if it had to stay reliable for five years with zero maintenance drama?`,
    `Loved the candid roundtable on ${readableTopic} tonight. Hearing practitioners share what broke in production taught everyone in the room more than ten keynote talks combined.`,
    `Sketching a weekend side project at the intersection of ${readableTopic} and ${primaryRel}. Aiming for one small, verifiable milestone before Sunday evening.`,
    `Surprising lesson from mentoring newcomers in ${readableTopic}: the fastest learners ask "why did the original designers reject the obvious option?" before touching any defaults.`,
    `Annotated a dense classic monograph on ${readableTopic} over morning coffee. Half the "new" breakthroughs trending in ${readableTopic} were sketched in footnotes decades ago.`,
    `Looking for collaborators who care deeply about craft and reproducibility in ${readableTopic}. Let’s trade notes and compare benchmarks this week.`,
  ];

  const timestamps = ['2h ago', '5h ago', '8h ago', '11h ago', '16h ago', '1d ago', '2d ago'];
  const results: Post[] = [];

  for (let i = 0; i < needed; i++) {
    const authorIdx = (seed + i * 7) % authors.length;
    const templateIdx = (seed + i * 5) % templates.length;
    const author = authors[authorIdx];
    results.push({
      id: `hashtag_curated_${key}_${i}`,
      authorId: author.id,
      authorName: author.name,
      authorAvatar: author.avatar,
      authorHeadline: author.headline,
      communityId: key || 'community',
      communityName: meta.isSpecificBrand && meta.brand ? meta.brand.name : readableTopic,
      communityColor: (seed + i) % 2 === 0 ? 'indigo' : 'violet',
      timestamp: timestamps[(seed + i * 2) % timestamps.length],
      content: templates[templateIdx],
      tags: postTags,
      reactions: {
        like: 48 + ((seed + i * 19) % 75),
        insightful: 26 + ((seed + i * 13) % 42),
        brilliant: 14 + ((seed + i * 7) % 24),
      },
      userReaction: null,
      totalCommentsCount: 16 + ((seed + i * 11) % 34),
      sharesCount: 8 + ((seed + i * 5) % 18),
      comments: [],
    });
  }

  return results;
};

export const getPostsForHashtag = (rawTag: string, extraPosts: Post[] = []): Post[] => {
  const cleaned = cleanHashtag(rawTag);
  const targetKey = normalizeHashtagKey(cleaned);
  if (!targetKey) return [];

  // Dedicated Brand Pages always return their own exclusive, unique post set
  // so no two pages ever share duplicate posts or identical templates.
  const matchedBrandKey = BRAND_ALIAS_MAP[targetKey];
  if (matchedBrandKey && BRAND_PAGE_POSTS[matchedBrandKey]) {
    const brandExclusivePosts = BRAND_PAGE_POSTS[matchedBrandKey];
    const seenIds = new Set<string>(brandExclusivePosts.map((p) => p.id));
    const seenContent = new Set<string>(
      brandExclusivePosts.map((p) => (p.content || '').trim().toLowerCase().slice(0, 90))
    );

    // Include any brand-specific posts created live by the user during this session
    const userCreatedForBrand = extraPosts.filter((post) => {
      if (!post?.id || seenIds.has(post.id)) return false;
      const contentKey = (post.content || '').trim().toLowerCase().slice(0, 90);
      if (contentKey && seenContent.has(contentKey)) return false;
      const isUserCreated =
        post.id.startsWith('post_user_') ||
        post.id.startsWith('post_repost_') ||
        post.authorId === 'current_user';
      if (!isUserCreated) return false;
      const tagKeys = (post.tags || []).map((t) => normalizeHashtagKey(t));
      return tagKeys.includes(targetKey) || tagKeys.includes(matchedBrandKey);
    });

    return [...userCreatedForBrand, ...brandExclusivePosts];
  }

  // Pool all posts across active feed + catalogs and deduplicate by both id and content
  const pool: Post[] = [
    ...extraPosts,
    ...INITIAL_SOCIAL_POSTS,
    ...COMPREHENSIVE_FRESH_POSTS,
    ...HASHTAG_ENRICHMENT_POSTS,
    ...Object.values(DEDICATED_USER_POSTS).flat(),
  ];

  const seenIds = new Set<string>();
  const seenContent = new Set<string>();
  const uniquePool: Post[] = [];
  for (const post of pool) {
    if (!post?.id || seenIds.has(post.id)) continue;
    const contentSig = (post.content || '').trim().toLowerCase().slice(0, 90);
    if (contentSig && seenContent.has(contentSig)) continue;
    seenIds.add(post.id);
    if (contentSig) seenContent.add(contentSig);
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

  return enrichHashtagPagePostsMedia(combined, cleaned);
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

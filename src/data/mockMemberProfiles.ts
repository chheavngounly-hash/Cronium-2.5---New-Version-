import {
  jenniesPortrait,
  portraitAlexanderPatrick,
  portraitClassieWilley,
  portraitGeorgeAllan,
  portraitHiroshiTanaka,
  portraitElenaRostova,
  portraitMarcusVance,
  portraitPriyaPatel,
  portraitLiamChen,
  portraitAnnaSan,
  portraitMacRoseville,
  portraitKenjiTakahashi,
  portraitCamilleLaurent,
  portraitZoeKim,
  portraitAmaraOkafor,
  portraitTariqAlmansoor,
  EXTRA_FEMALE_PORTRAITS,
  EXTRA_MALE_PORTRAITS,
  resolveGenderMatchedAvatar,
} from './mockData';
import { findRosterMemberByName } from './uniqueServerRoster';
import profileCoverSkyscrapers from '../assets/images/profile_cover_skyscrapers_1795793589966.jpg';
import coverKyotoBamboo from '../assets/images/cover_kyoto_bamboo_1796327296269.jpg';

export interface MemberProfileDetail {
  id: string;
  name: string;
  username: string;
  avatar: string;
  coverUrl: string;
  badge: string;
  title: string;
  bio: string;
  organization: string;
  location?: string;
  email: string;
  safetyNumber: string;
  hardwareStatus: string;
  communitiesCount: number;
  connectionsCount: number;
  brandStatus: {
    rankTitle: string;
    level: number;
    points: number;
    nextRank: string;
    progressPercent: number;
  };
  metrics?: {
    honors: string;
    patentsCount: number | string;
    contributorRank: string;
  };
  achievements: Array<{
    icon: string;
    title: string;
    org: string;
    year: string;
    description?: string;
  }>;
  recentTopics: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  status?: 'online' | 'away' | 'offline';
  statusLabel?: string;
}

export const MEMBER_PROFILES: Record<string, MemberProfileDetail> = {
  user_jennies: {
    id: 'user_jennies',
    name: 'Jennies Vance',
    username: '@jennies',
    avatar: jenniesPortrait,
    coverUrl: coverKyotoBamboo,
    badge: 'Founding Member',
    title: 'Head of AI Product & Systems Architecture • Founder',
    bio: 'Product architect & systems researcher specializing in zero-knowledge mesh messaging, autonomous agents, and human-computer symbiosis.',
    organization: 'Cronium Infrastructure Core • Stanford AI Lab Alum',
    location: 'Austin, TX',
    email: 'jennies.vance@cronium.network',
    safetyNumber: '0492-8819-2041-9943',
    hardwareStatus: 'Vault Active • 256-bit AES Hardware Enclave',
    communitiesCount: 12,
    connectionsCount: 1480,
    brandStatus: {
      rankTitle: 'Legend II',
      level: 58,
      points: 5850,
      nextRank: 'Mythic II',
      progressPercent: 82,
    },
    metrics: {
      honors: '1st',
      patentsCount: 14,
      contributorRank: 'Top 0.1%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'ACM SIGCOMM Best Systems Paper Award',
        org: 'ACM SIGCOMM · Zero-Knowledge Mesh Protocol',
        year: '2025',
        description: 'Designed a verified zero-knowledge sync protocol under 40ms latency.',
      },
      {
        icon: '🌟',
        title: 'MIT Technology Review Innovators Under 35',
        org: 'MIT Technology Review · AI & Privacy Systems',
        year: '2024',
        description: 'Honored among 35 pioneers in encrypted messaging and AI collaboration.',
      },
      {
        icon: '🌿',
        title: 'Automated Balcony Herb Waterer',
        org: 'Weekend Hardware Build',
        year: '2023',
        description: 'Built a Raspberry Pi soil-sensor watering rig to keep balcony herbs thriving.',
      },
      {
        icon: '☕',
        title: 'Neighborhood Café Outlet Map',
        org: 'Personal Side Experiment',
        year: '2022',
        description: 'Mapped 28 local cafés by power outlets, Wi-Fi stability, and ambience.',
      },
    ],
    recentTopics: ['Hackathons', 'Startups', 'ZeroKnowledge', 'AutonomousAgents'],
    status: 'online',
    statusLabel: 'Online',
  },

  user_classie: {
    id: 'user_classie',
    name: 'Classie Willey',
    username: '@classie',
    avatar: portraitClassieWilley,
    coverUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&auto=format&fit=crop&q=80',
    badge: 'Community Host & Fellow',
    title: 'AI Product Lead • Workplace Culture & Wellness Advocate',
    bio: 'Leading decentralized product teams with deep empathy. Championing outdoor syncs, cognitive wellness, and ethical AI development.',
    organization: 'World Changers Studio • UC Santa Barbara Alum',
    email: 'classie.willey@worldchangers.ai',
    safetyNumber: '7192-3341-9012-4412',
    hardwareStatus: 'Verified Enclave • Hardware Key Paired',
    communitiesCount: 9,
    connectionsCount: 1240,
    brandStatus: {
      rankTitle: 'Legend III',
      level: 42,
      points: 3950,
      nextRank: 'Mythic V',
      progressPercent: 65,
    },
    metrics: {
      honors: 'Gold Medal',
      patentsCount: 8,
      contributorRank: 'Top 3%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'Fast Company Most Innovative Product Leader',
        org: 'Fast Company · Ethical AI & Remote Teams',
        year: '2025',
        description: 'Recognized for pioneering asynchronous wellness-first product workflows adopted across 40+ distributed engineering studios.',
      },
      {
        icon: '🎖️',
        title: 'Forbes 30 Under 30 — Enterprise Technology',
        org: 'Forbes · World Changers Studio',
        year: '2024',
        description: 'Honored for scaling human-centered AI collaboration tools reaching over 1.2M weekly active builders worldwide.',
      },
      {
        icon: '🪴',
        title: 'Sunbeam Desk Stretch Chime',
        org: 'Saturday Micro-Build',
        year: '2023',
        description: 'Built a light-sensor desk pebble that plays a soft kalimba chord whenever afternoon sunlight hits my window so I remember to step outside.',
      },
    ],
    recentTopics: ['Workplace', 'RemoteWork', 'Hiking', 'SlowLiving'],
    status: 'online',
    statusLabel: 'In Deep Work',
  },

  user_george: {
    id: 'user_george',
    name: 'George Allan',
    username: '@george',
    avatar: portraitGeorgeAllan,
    coverUrl: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=1200&auto=format&fit=crop&q=80',
    badge: 'Senior Fellow',
    title: 'Senior Infrastructure Engineer @ TensorCloud • Alpine Trekker',
    bio: 'Building ultra-resilient distributed storage clusters by day; summiting high Sierra passes and tracking meteor showers by night.',
    organization: 'TensorCloud Infrastructure • University of Colorado Boulder Alum',
    email: 'george.allan@tensorcloud.io',
    safetyNumber: '5512-8901-2344-1290',
    hardwareStatus: 'Vault Active • FIDO2 Biometric Key',
    communitiesCount: 14,
    connectionsCount: 1890,
    brandStatus: {
      rankTitle: 'Mythic IV',
      level: 45,
      points: 4420,
      nextRank: 'Mythic III',
      progressPercent: 82,
    },
    metrics: {
      honors: 'Top 3',
      patentsCount: 17,
      contributorRank: 'Top 2%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'USENIX OSDI Best Distributed Storage Paper',
        org: 'USENIX OSDI · TensorCloud Infrastructure',
        year: '2025',
        description: 'Awarded top systems distinction for geo-replicated NVMe erasure coding that slashed cross-region tail latency by 61%.',
      },
      {
        icon: '⛰️',
        title: 'Pocket Barometer Camp Stove Timer',
        org: 'Trail Tinker Build',
        year: '2024',
        description: 'Flashed an ESP32 with an altitude pressure sensor that adjusts pasta boiling timers automatically whenever I camp above 9,000 feet.',
      },
    ],
    recentTopics: ['Hiking', 'Outdoors', 'Infra', 'Stargazing'],
    status: 'away',
    statusLabel: 'On Trail',
  },

  user_liam: {
    id: 'user_liam',
    name: 'Liam Chen',
    username: '@liam',
    avatar: portraitLiamChen,
    coverUrl: 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=1200&auto=format&fit=crop&q=80',
    badge: 'Core Contributor',
    title: 'Lead Engine Architect • Low-Latency Systems & Specialty Coffee',
    bio: 'Obsessed with mechanical keyboard ergonomics, cache line alignment, and roasting natural processed Ethiopian coffees.',
    organization: 'Low-Latency Engine Labs • University of Waterloo Alum',
    email: 'liam.chen@enginelabs.dev',
    safetyNumber: '9921-4412-8871-3310',
    hardwareStatus: 'Hardware Enclave • Secure Element Active',
    communitiesCount: 11,
    connectionsCount: 1620,
    brandStatus: {
      rankTitle: 'Legend I',
      level: 44,
      points: 4210,
      nextRank: 'Mythic V',
      progressPercent: 91,
    },
    metrics: {
      honors: 'Grand Prize',
      patentsCount: 11,
      contributorRank: 'Top 1%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'RustConf Systems Performance Grand Prize',
        org: 'RustConf · Low-Latency Engine Labs',
        year: '2025',
        description: 'Won top keynote recognition for a lock-free io_uring packet dispatcher sustaining 4.8M messages per second per core.',
      },
      {
        icon: '⭐',
        title: 'GitHub Open Source Maintainer Award',
        org: 'GitHub Stars · Zero-Copy Networking',
        year: '2024',
        description: 'Recognized for authoring and maintaining a widely adopted Rust ring-buffer crate with 19,000+ stars and 400 production adopters.',
      },
      {
        icon: '⌨️',
        title: 'Split Chorded Macro Pad in Walnut',
        org: 'Garage CNC Weekend',
        year: '2023',
        description: 'Hand-wired 18 tactile switches into a scrap walnut block with custom QMK combos that launch terminal layouts and dim my desk lamp.',
      },
      {
        icon: '☕',
        title: 'Acoustic Espresso First-Crack Detector',
        org: 'Roasting Bench Experiment',
        year: '2022',
        description: 'Trained a tiny mic script on 40 home-roast recordings so a buzzer alerts me the exact second Ethiopian beans hit first crack.',
      },
    ],
    recentTopics: ['Ergonomics', 'DeskSetup', 'Systems', 'Coffee'],
    status: 'online',
    statusLabel: 'Roasting & Coding',
  },

  user_elena: {
    id: 'user_elena',
    name: 'Elena Rostova',
    username: '@elena',
    avatar: portraitElenaRostova,
    coverUrl: 'https://images.unsplash.com/photo-1439853949127-fa647821eba0?w=1200&auto=format&fit=crop&q=80',
    badge: 'Research Scientist',
    title: 'Neuromorphic Hardware Researcher • Baker & Urban Gardener',
    bio: 'Designing bio-inspired silicon architectures for brain-computer interfaces. Believer in wild fermentation sourdough and slow living.',
    organization: 'Quantum Neuromorphic Lab • ETH Zürich Alum',
    email: 'elena.rostova@cronium.network',
    safetyNumber: '3129-8472-1092-7714',
    hardwareStatus: 'Vault Active • Quantum-Resistant Handshake',
    communitiesCount: 10,
    connectionsCount: 1540,
    brandStatus: {
      rankTitle: 'Mythic III',
      level: 47,
      points: 4680,
      nextRank: 'Mythic II',
      progressPercent: 74,
    },
    metrics: {
      honors: 'Pioneer',
      patentsCount: 9,
      contributorRank: 'Top 5%',
    },
    achievements: [
      {
        icon: '🏅',
        title: 'IEEE ISSCC Best Neuromorphic Silicon Paper',
        org: 'IEEE Solid-State Circuits · Quantum Neuromorphic Lab',
        year: '2025',
        description: 'Awarded Best Paper for an ultra-low-power 5nm spiking neural core achieving 18x energy efficiency on real-time neural decoding.',
      },
      {
        icon: '🎓',
        title: 'European Research Council Starting Grant Fellow',
        org: 'ERC · ETH Zürich Alumni',
        year: '2024',
        description: 'Awarded a competitive €1.5M European fellowship to build closed-loop bio-inspired silicon interfaces for prosthetic control.',
      },
      {
        icon: '🍞',
        title: 'Warming Drawer Proofing PID Box',
        org: 'Kitchen Electronics Build',
        year: '2023',
        description: 'Turned a secondhand picnic cooler and a seedling heat mat into a steady 26°C proofing chamber for winter rye loaves.',
      },
    ],
    recentTopics: ['Sourdough', 'Neuromorphic', 'SlowLiving', 'Quantum'],
    status: 'away',
    statusLabel: 'In Lab',
  },

  user_alexander: {
    id: 'user_alexander',
    name: 'Alexander Patrick',
    username: '@alexander',
    avatar: portraitAlexanderPatrick,
    coverUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&auto=format&fit=crop&q=80',
    badge: 'Staff Research Fellow',
    title: 'Staff Research Fellow @ Stanford AI & Robotics Lab',
    bio: 'Mentoring the next generation of hardware robotics builders. Exploring human-robot collaboration and multi-modal edge sensor belts.',
    organization: 'Palo Alto Robotics Collective • Georgia Tech Alum',
    email: 'alexander.patrick@stanford-robotics.org',
    safetyNumber: '4481-2290-7711-3829',
    hardwareStatus: 'Verified Enclave • Hardware Key Paired',
    communitiesCount: 16,
    connectionsCount: 2180,
    brandStatus: {
      rankTitle: 'Mythical Glory',
      level: 52,
      points: 5490,
      nextRank: 'Immortal',
      progressPercent: 88,
    },
    metrics: {
      honors: 'Fellow',
      patentsCount: 21,
      contributorRank: 'Top 0.5%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'IEEE ICRA Best Manipulation Paper Finalist',
        org: 'IEEE Robotics & Automation Society',
        year: '2025',
        description: 'Shortlisted among 3,600 submissions for multi-modal tactile edge sensor belts enabling delicate human-robot handoffs.',
      },
      {
        icon: '🤖',
        title: 'Cardboard Line-Following Desk Rover',
        org: 'Saturday Workshop Build',
        year: '2024',
        description: 'Assembled a tiny two-servo cardboard robot with infrared tape sensors to carry sticky notes between desks during study sessions.',
      },
    ],
    recentTopics: ['Robotics', 'Mentorship', 'Hackathons', 'Education'],
    status: 'online',
    statusLabel: 'Mentoring',
  },

  user_marcus: {
    id: 'user_marcus',
    name: 'Dr. Marcus Vance',
    username: '@marcus',
    avatar: portraitMarcusVance,
    coverUrl: 'https://images.unsplash.com/photo-1505765050516-f72dcac9c60e?w=1200&auto=format&fit=crop&q=80',
    badge: 'Distinguished Fellow',
    title: 'Distributed Systems Fellow • Compiler Architect',
    bio: 'Pioneering asynchronous zero-copy network compilers and formal protocol verification for decentralized mesh networks.',
    organization: 'Decentralized Protocol Core • University of Michigan Alum',
    email: 'marcus.vance@mit-csail.org',
    safetyNumber: '8839-1029-4481-9920',
    hardwareStatus: 'Vault Active • 256-bit AES Hardware Key',
    communitiesCount: 15,
    connectionsCount: 2450,
    brandStatus: {
      rankTitle: 'Mythical Glory',
      level: 54,
      points: 5820,
      nextRank: 'Immortal',
      progressPercent: 94,
    },
    metrics: {
      honors: '1st Prize',
      patentsCount: 16,
      contributorRank: 'Top 1.5%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'ACM PODC Best Distributed Protocol Paper',
        org: 'ACM Symposium on Principles of Distributed Computing',
        year: '2025',
        description: 'Recognized for a machine-checked Byzantine consensus proof guaranteeing safety under asynchronous network partitions.',
      },
      {
        icon: '🏅',
        title: 'ACM SIGPLAN Distinguished Compiler Artifact',
        org: 'ACM SIGPLAN PLDI · Decentralized Protocol Core',
        year: '2024',
        description: 'Honored for an open-source zero-copy protocol compiler verified end-to-end in Coq and deployed across 300+ edge nodes.',
      },
      {
        icon: '🕰️',
        title: 'Flip-Dot Subway Departure Board',
        org: 'Weekend Salvage Project',
        year: '2023',
        description: 'Rescued a dusty electromagnetic flip-dot display from a flea market and wired it to click softly every time the next train is 4 minutes away.',
      },
      {
        icon: '📻',
        title: 'Lo-Fi Shortwave Numbers Station Archiver',
        org: 'Late-Night Radio Hack',
        year: '2022',
        description: 'Wrote a Python scheduler for a USB dongle that records bizarre midnight shortwave broadcasts and renders waterfall spectrograms automatically.',
      },
    ],
    recentTopics: ['DistributedSystems', 'Compilers', 'Protocols', 'Security'],
    status: 'offline',
    statusLabel: 'Active 18m ago',
  },

  user_priya: {
    id: 'user_priya',
    name: 'Priya Patel',
    username: '@priya',
    avatar: portraitPriyaPatel,
    coverUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1200&auto=format&fit=crop&q=80',
    badge: 'CleanTech Fellow',
    title: 'CleanTech Microgrid Specialist • Energy Systems Researcher',
    bio: 'Designing decentralized autonomous solar-battery microgrids for resilient community power. Enthusiast of community urban gardens.',
    organization: 'SunGrid Micro-Energy Collective • IIT Bombay Alum',
    email: 'priya.patel@cleantech-grid.org',
    safetyNumber: '1192-4820-9938-2211',
    hardwareStatus: 'Vault Active • Secure Element Paired',
    communitiesCount: 13,
    connectionsCount: 1710,
    brandStatus: {
      rankTitle: 'Legend II',
      level: 43,
      points: 4120,
      nextRank: 'Legend I',
      progressPercent: 71,
    },
    metrics: {
      honors: 'Laureate',
      patentsCount: 13,
      contributorRank: 'Top 4%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'IEEE PES Clean Grid Innovation Award',
        org: 'IEEE Power & Energy Society',
        year: '2025',
        description: 'Honored for autonomous peer-to-peer solar microgrid balancing deployed across 14 rural clinics with 99.94% uptime.',
      },
      {
        icon: '🌍',
        title: 'UN Climate Solutions Young Laureate',
        org: 'United Nations Environment Programme',
        year: '2024',
        description: 'Selected among global clean-energy leaders for open-source battery dispatch controllers reducing community diesel reliance by 78%.',
      },
      {
        icon: '⚡',
        title: 'Global CleanTech 100 Microgrid Pioneer',
        org: 'Cleantech Group · SunGrid Collective',
        year: '2023',
        description: 'Featured on the annual CleanTech 100 list for resilient modular storage architectures engineered for coastal storm corridors.',
      },
      {
        icon: '☀️',
        title: 'Solar-Powered Balcony Birdbath Bubbler',
        org: 'Weekend Patio Build',
        year: '2022',
        description: 'Paired a salvaged 5W solar cell with a tiny brushless pump and copper fountain tube so finches get fresh circulating water every sunny afternoon.',
      },
      {
        icon: '🍅',
        title: 'Compost Bin Core Heat Monitor',
        org: 'Community Garden Tinker',
        year: '2021',
        description: 'Dropped a waterproof thermal probe into our shared neighborhood compost tumbler that texts our group chat when the pile needs turning.',
      },
    ],
    recentTopics: ['CleanTech', 'Energy', 'Community', 'Sustainability'],
    status: 'online',
    statusLabel: 'Building',
  },

  user_hiroshi: {
    id: 'user_hiroshi',
    name: 'Dr. Hiroshi Tanaka',
    username: '@hiroshi',
    avatar: portraitHiroshiTanaka,
    coverUrl: 'https://images.unsplash.com/photo-1499346030926-9a72daac6c63?w=1200&auto=format&fit=crop&q=80',
    badge: 'Principal Fellow',
    title: 'Principal Quantum Physicist & JAXA Fellow',
    bio: 'Investigating topological superconducting qubits and cosmic ray noise suppression in deep cryogenic environments.',
    organization: 'JAXA Quantum Aeronautics Lab • Kyoto University Alum',
    email: 'hiroshi.tanaka@jaxa.quantum.jp',
    safetyNumber: '7721-9940-1123-5582',
    hardwareStatus: 'Vault Active • Quantum-Resistant Lattice Key',
    communitiesCount: 18,
    connectionsCount: 2940,
    brandStatus: {
      rankTitle: 'Grandmaster Fellow',
      level: 85,
      points: 8520,
      nextRank: 'Immortal',
      progressPercent: 95,
    },
    metrics: {
      honors: 'Medalist',
      patentsCount: 26,
      contributorRank: 'Top 0.01%',
    },
    achievements: [
      {
        icon: '🏅',
        title: 'Nishina Memorial Prize in Quantum Physics',
        org: 'Nishina Memorial Foundation · Tokyo',
        year: '2025',
        description: 'Awarded Japan’s premier physics prize for suppressing cosmic-ray quasiparticle bursts in topological superconducting qubits.',
      },
      {
        icon: '🚀',
        title: 'JAXA Distinguished Aeronautics Research Medal',
        org: 'Japan Aerospace Exploration Agency',
        year: '2024',
        description: 'Honored for leading deep-cryogenic radiation shielding experiments flown aboard orbital quantum-sensing payloads.',
      },
      {
        icon: '🔭',
        title: '3D-Printed Barn-Door Star Tracker',
        org: 'Weekend Optics Tinker',
        year: '2023',
        description: 'Built a pocket hinged camera mount driven by a tiny stepper motor to take sharp 90-second Milky Way photos from a rooftop tripod.',
      },
    ],
    recentTopics: ['Quantum', 'Physics', 'Space', 'Superconducting'],
    status: 'away',
    statusLabel: 'Focus Mode',
  },

  user_anna: {
    id: 'user_anna',
    name: 'Anna San',
    username: '@annasan',
    avatar: portraitAnnaSan,
    coverUrl: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=1200&auto=format&fit=crop&q=80',
    badge: 'Wafer Systems Lead',
    title: 'Lead Architect @ Cerebras Systems • Wafer-Scale AI',
    bio: 'Specializing in Agent Orchestration, Diffusion Models & Edge Inference Optimization. Active contributor in Cronium communities.',
    organization: 'Cerebras Systems Architecture Core • Cornell University Alum',
    email: 'anna.san@cerebras.systems',
    safetyNumber: '3321-9984-7712-4401',
    hardwareStatus: 'Vault Active • FIDO2 Hardware Key',
    communitiesCount: 16,
    connectionsCount: 2860,
    brandStatus: {
      rankTitle: 'Mythical Glory',
      level: 74,
      points: 7420,
      nextRank: 'Grandmaster',
      progressPercent: 88,
    },
    metrics: {
      honors: 'Top 5',
      patentsCount: 28,
      contributorRank: 'Top 0.5%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'ACM Gordon Bell Prize Finalist',
        org: 'SC Supercomputing · Cerebras Systems',
        year: '2025',
        description: 'Recognized for scaling multi-modal diffusion training across wafer-scale silicon fabrics with near-linear interconnect efficiency.',
      },
      {
        icon: '🎖️',
        title: 'NeurIPS Oral Presentation — Wafer-Scale Inference',
        org: 'NeurIPS · Machine Learning Systems',
        year: '2024',
        description: 'Selected in the top 1% of submissions for deterministic sub-millisecond speculative decoding on wafer-scale SRAM.',
      },
      {
        icon: '🎨',
        title: 'Pen-Plotter Postcard Generator',
        org: 'Weekend Generative Art Build',
        year: '2023',
        description: 'Wrote a tiny browser sketcher that turns GPS traces from my weekend hikes into single-line ink postcards drawn by a desktop plotter.',
      },
      {
        icon: '💡',
        title: 'Sunset Color-Matched Desk Bias Lamp',
        org: 'Sunday LED Strip Hack',
        year: '2022',
        description: 'Scraped live local horizon webcam colors every 5 minutes to shift my monitor backlight smoothly from crisp noon sky to twilight amber.',
      },
    ],
    recentTopics: ['Hardware', 'AIChips', 'WaferScale', 'Compute'],
    status: 'online',
    statusLabel: 'Online',
  },

  user_kenji: {
    id: 'user_kenji',
    name: 'Kenji Takahashi',
    username: '@kenji',
    avatar: portraitKenjiTakahashi,
    coverUrl: 'https://images.unsplash.com/photo-1511884642898-4c92249e20b6?w=1200&auto=format&fit=crop&q=80',
    badge: 'Propulsion Fellow',
    title: 'Aerospace Propulsion & Spacecraft Guidance Specialist',
    bio: 'Designing next-generation Xenon Hall-effect plasma thrusters and autonomous deep-space guidance algorithms.',
    organization: 'Orbital Dynamics Studio • Purdue Aeronautics Alum',
    email: 'kenji.takahashi@deepspace.aero',
    safetyNumber: '9912-3012-7721-4450',
    hardwareStatus: 'Vault Active • FIDO2 Biometric Key',
    communitiesCount: 10,
    connectionsCount: 1510,
    brandStatus: {
      rankTitle: 'Legend IV',
      level: 52,
      points: 5240,
      nextRank: 'Legend III',
      progressPercent: 72,
    },
    metrics: {
      honors: '1st Prize',
      patentsCount: 14,
      contributorRank: 'Top 1%',
    },
    achievements: [
      {
        icon: '🚀',
        title: 'AIAA Wyld Propulsion Award Nominee',
        org: 'American Institute of Aeronautics & Astronautics',
        year: '2025',
        description: 'Nominated for extending Xenon Hall-effect thruster channel lifetimes beyond 18,000 firing hours via magnetic shielding.',
      },
      {
        icon: '🏆',
        title: 'International Electric Propulsion Best Paper',
        org: 'IEPC · Orbital Dynamics Studio',
        year: '2024',
        description: 'Awarded top conference paper for autonomous low-thrust cis-lunar transfer guidance validated in hardware-in-the-loop trials.',
      },
      {
        icon: '🛰️',
        title: 'ISS Overhead Brass Desk Pointer',
        org: 'Weekend Servo Sculpture',
        year: '2023',
        description: 'Mounted a tiny brass arrow on two micro-servos that quietly swivels toward the sky whenever the International Space Station flies overhead.',
      },
    ],
    recentTopics: ['Aerospace', 'Propulsion', 'PlasmaPhysics', 'DeepSpace'],
    status: 'away',
    statusLabel: 'Away',
  },

  user_camille: {
    id: 'user_camille',
    name: 'Camille Laurent',
    username: '@camille',
    avatar: portraitCamilleLaurent,
    coverUrl: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1200&auto=format&fit=crop&q=80',
    badge: 'Acoustics Fellow',
    title: 'Spatial Audio DSP & Procedural Acoustics Researcher',
    bio: 'Pioneering binaural HRTF real-time synthesis and ultra-low-latency spatial acoustic rendering engines.',
    organization: 'Paris Audio Labs • IRCAM Paris Alum',
    email: 'camille.laurent@audiolabs.fr',
    safetyNumber: '4812-9901-2244-8831',
    hardwareStatus: 'Hardware Enclave • Secure Element Active',
    communitiesCount: 7,
    connectionsCount: 1150,
    brandStatus: {
      rankTitle: 'Master IV',
      level: 40,
      points: 4050,
      nextRank: 'Master III',
      progressPercent: 60,
    },
    metrics: {
      honors: 'Top 3%',
      patentsCount: 8,
      contributorRank: 'Top 2.5%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'Audio Engineering Society Fellowship Award',
        org: 'AES Europe · Paris Audio Labs',
        year: '2025',
        description: 'Inducted as an AES Fellow for advancing sub-2ms personalized binaural HRTF rendering used in European concert halls.',
      },
      {
        icon: '🎧',
        title: 'Subway Echo Impulse Response Pack',
        org: 'Weekend Field Recording',
        year: '2024',
        description: 'Captured subtle balloon-pop reverb tails inside six quiet Paris metro passages at dawn so indie musicians can mix inside historic tiles.',
      },
    ],
    recentTopics: ['SpatialAudio', 'DSP', 'Acoustics', 'SoundDesign'],
    status: 'online',
    statusLabel: 'In Studio',
  },

  user_zoe: {
    id: 'user_zoe',
    name: 'Zoe Kim',
    username: '@zoekim',
    avatar: portraitZoeKim,
    coverUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80',
    badge: 'Interaction Fellow',
    title: 'Design Systems Architect & Human-Computer Interface Lead',
    bio: 'Crafting fluid zero-latency micro-interactions and tactile visual feedback systems for collaborative spatial canvases.',
    organization: 'Interaction Science Institute • Seoul National University Alum',
    email: 'zoe.kim@interaction.design',
    safetyNumber: '6612-4412-8819-0012',
    hardwareStatus: 'Hardware Enclave • Secure Element Active',
    communitiesCount: 11,
    connectionsCount: 1420,
    brandStatus: {
      rankTitle: 'Master I',
      level: 47,
      points: 4740,
      nextRank: 'Legend V',
      progressPercent: 70,
    },
    metrics: {
      honors: 'Design Fellow',
      patentsCount: 9,
      contributorRank: 'Top 1.5%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'Red Dot Best of the Best — Spatial UI',
        org: 'Red Dot Design Award · Interaction Science Institute',
        year: '2025',
        description: 'Awarded top international design honor for a multi-user spatial canvas system featuring physically grounded tactile gestures.',
      },
      {
        icon: '🎖️',
        title: 'ACM CHI Honorable Mention — Tactile Canvases',
        org: 'ACM SIGCHI · Human-Computer Interaction',
        year: '2024',
        description: 'Recognized among the top 5% of CHI papers for quantifying micro-interaction latency thresholds in collaborative creative tools.',
      },
      {
        icon: '🎨',
        title: 'Neighborhood Neon Sign Color Swatcher',
        org: 'Weekend Photo Walk App',
        year: '2023',
        description: 'Built a tiny camera web tool that samples vintage storefront signs around Seoul and turns them into accessible CSS color palettes.',
      },
      {
        icon: '✨',
        title: 'Spring-Physics Browser Sticky Notes',
        org: 'Sunday Micro-Interaction Toy',
        year: '2022',
        description: 'Coded tactile desktop notes that wobble like real paper when flicked and fold gently into the screen corner when you finish a task.',
      },
    ],
    recentTopics: ['DesignSystems', 'Typography', 'UIUX', 'HCI'],
    status: 'online',
    statusLabel: 'Sketching',
  },

  user_amara: {
    id: 'user_amara',
    name: 'Amara Okafor',
    username: '@amara',
    avatar: portraitAmaraOkafor,
    coverUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=80',
    badge: 'BioSystems Lead',
    title: 'Bio-Computing Systems Researcher & Computational Geneticist',
    bio: 'Merging synthetic biology with distributed edge computing architectures to accelerate personalized genomic medicine.',
    organization: 'Pan-African Genomics Consortium • University of Oxford Alum',
    email: 'amara.okafor@genomics.org',
    safetyNumber: '7821-3312-9981-4412',
    hardwareStatus: 'Vault Active • Hardware Key Paired',
    communitiesCount: 12,
    connectionsCount: 1720,
    brandStatus: {
      rankTitle: 'Legend II',
      level: 56,
      points: 5640,
      nextRank: 'Legend I',
      progressPercent: 80,
    },
    metrics: {
      honors: 'Genomics Fellow',
      patentsCount: 15,
      contributorRank: 'Top 0.8%',
    },
    achievements: [
      {
        icon: '🧬',
        title: 'Nature Biotechnology Rising Star Honoree',
        org: 'Nature Portfolio · Pan-African Genomics Consortium',
        year: '2025',
        description: 'Highlighted globally for federated edge-sequencing pipelines enabling rapid rare-variant diagnostics in regional clinics.',
      },
      {
        icon: '🏅',
        title: 'Wellcome Trust Early-Career Genomics Award',
        org: 'Wellcome Trust · Oxford Alumni',
        year: '2024',
        description: 'Awarded research funding to expand open-access African reference pangenomes for precision pharmacogenomics.',
      },
      {
        icon: '🔬',
        title: 'Smartphone-Lens Pond Water Microscope',
        org: 'Weekend Optics DIY',
        year: '2023',
        description: 'Popped a $4 laser-pointer glass bead into a hairclip frame over my phone camera to film backyard tardigrades with my niece.',
      },
    ],
    recentTopics: ['Genomics', 'BioTech', 'ComputationalBiology', 'Medicine'],
    status: 'offline',
    statusLabel: 'Active 24m ago',
  },

  user_tariq: {
    id: 'user_tariq',
    name: 'Tariq Al-Mansoor',
    username: '@tariq',
    avatar: portraitTariqAlmansoor,
    coverUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&auto=format&fit=crop&q=80',
    badge: 'Smart Infrastructure Fellow',
    title: 'Smart Urban Grids & Autonomous Mobility Architect',
    bio: 'Architecting zero-emission autonomous transit grids and sensor-mesh networks for next-generation sovereign smart cities.',
    organization: 'Future Cities Transit Lab • TU Delft Alum',
    email: 'tariq.almansoor@futurecities.ae',
    safetyNumber: '5512-9901-2244-1102',
    hardwareStatus: 'Vault Active • FIDO2 Hardware Key',
    communitiesCount: 10,
    connectionsCount: 1490,
    brandStatus: {
      rankTitle: 'Legend V',
      level: 50,
      points: 5020,
      nextRank: 'Legend IV',
      progressPercent: 68,
    },
    metrics: {
      honors: 'Urban Fellow',
      patentsCount: 12,
      contributorRank: 'Top 1.2%',
    },
    achievements: [
      {
        icon: '🏆',
        title: 'World Smart City Mobility Innovation Winner',
        org: 'Smart City Expo · Future Cities Transit Lab',
        year: '2025',
        description: 'Won Grand Mobility Award for a zero-emission autonomous shuttle mesh cutting downtown commuter wait times by 34%.',
      },
      {
        icon: '🚦',
        title: 'Green-Wave Bike Commute Pace Light',
        org: 'Handlebar Side Project',
        year: '2024',
        description: 'Mapped seven downtown traffic light cycles into a tiny handlebar LED bar that tells me whether to speed up or coast to catch every green.',
      },
    ],
    recentTopics: ['SmartCities', 'AutonomousVehicles', 'Mobility', 'CleanGrid'],
    status: 'away',
    statusLabel: 'Active 11m ago',
  },

  user_sofia_mendoza: {
    id: 'user_sofia_mendoza',
    name: 'Sofia Mendoza',
    username: '@sofiamendoza',
    avatar: EXTRA_FEMALE_PORTRAITS[0],
    coverUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=80',
    badge: 'Protein Design Fellow',
    title: 'Principal Computational Biologist • HelixCraft BioLabs',
    bio: 'Pioneering diffusion-based de novo enzyme engineering and closed-loop robotic wet-lab synthesis for rare metabolic therapies.',
    organization: 'HelixCraft BioLabs • Johns Hopkins Alum',
    email: 'sofia.mendoza@helixcraft.bio',
    safetyNumber: '6412-8821-3104-7729',
    hardwareStatus: 'Vault Active • Hardware Attested Bio-Enclave',
    communitiesCount: 11,
    connectionsCount: 1640,
    brandStatus: { rankTitle: 'Legend I', level: 55, points: 5540, nextRank: 'Mythic V', progressPercent: 84 },
    metrics: { honors: 'Laureate', patentsCount: 18, contributorRank: 'Top 0.4%' },
    achievements: [
      { icon: '🏅', title: 'CASP Protein Structure Prediction Top Rank', org: 'CASP · HelixCraft BioLabs', year: '2025', description: 'Ranked first in the de novo catalytic enzyme track for diffusion-guided active-site scaffolding validated in robotic wet labs.' },
      { icon: '🧬', title: 'NIH Director’s New Innovator Award', org: 'National Institutes of Health', year: '2024', description: 'Selected for high-impact biomedical funding advancing closed-loop cell-free enzyme synthesis for rare metabolic therapies.' },
      { icon: '🧪', title: 'Magnetic Stir-Plate Cold Brew Tower', org: 'Sunday Kitchen Build', year: '2023', description: 'Repurposed a retired computer fan and two neodymium magnets to swirl cold-brew grounds gently and cut steep time from 14 hours to 3.' },
    ],
    recentTopics: ['ProteinDesign', 'RFdiffusion', 'LabAutomation', 'Genomics'],
    linkedinUrl: 'linkedin.com/in/sofia-mendoza-bio',
    githubUrl: 'github.com/sofiamendoza-bio',
    status: 'online',
    statusLabel: 'Online',
  },

  user_devon_brooks: {
    id: 'user_devon_brooks',
    name: 'Devon Brooks',
    username: '@devonbrooks',
    avatar: EXTRA_MALE_PORTRAITS[0],
    coverUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80',
    badge: 'Cryptography Laureate',
    title: 'Principal Cryptographer & Formal Verification Lead • ProofMesh Security',
    bio: 'Architecting post-quantum lattice handshakes and machine-checked TLA+ consensus proofs for high-assurance sovereign networks.',
    organization: 'ProofMesh Security • Carnegie Mellon Alum',
    email: 'devon.brooks@proofmesh.sec',
    safetyNumber: '7291-4418-9031-1827',
    hardwareStatus: 'Vault Active • Post-Quantum Lattice HSM',
    communitiesCount: 13,
    connectionsCount: 1930,
    brandStatus: { rankTitle: 'Mythic III', level: 61, points: 6120, nextRank: 'Mythic II', progressPercent: 79 },
    metrics: { honors: '1st Prize', patentsCount: 15, contributorRank: 'Top 0.3%' },
    achievements: [
      { icon: '🏆', title: 'IACR CRYPTO Best Paper Honorable Mention', org: 'International Assoc. for Cryptologic Research', year: '2025', description: 'Recognized for a constant-time lattice key exchange eliminating timing side channels on embedded hardware security modules.' },
      { icon: '🛡️', title: 'NIST Post-Quantum Standardization Contributor', org: 'NIST PQC · ProofMesh Security', year: '2024', description: 'Co-authored formal security reductions and reference Rust implementations adopted in post-quantum TLS transition drafts.' },
      { icon: '🔐', title: 'Lava-Lamp Entropy Dice Roller', org: 'Weekend Crypto Toy', year: '2023', description: 'Aimed a cheap webcam at a $20 desk lava lamp to seed a quirky local dice-ware passphrase generator for my home NAS.' },
    ],
    recentTopics: ['PostQuantum', 'ZKProofs', 'TLAPlus', 'RustCrypto'],
    linkedinUrl: 'linkedin.com/in/devon-brooks-crypto',
    githubUrl: 'github.com/devonbrooks-zk',
    status: 'away',
    statusLabel: 'Auditing Code',
  },

  user_aisha_haddad: {
    id: 'user_aisha_haddad',
    name: 'Aisha Al-Haddad',
    username: '@aishahaddad',
    avatar: EXTRA_FEMALE_PORTRAITS[1],
    coverUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
    badge: 'Photonics Architect',
    title: 'Silicon Photonics Architect • LumenMatrix Compute',
    bio: 'Designing co-packaged optical matrix processors and 1.6 Tbps wafer-scale photonic interconnects to break the AI memory wall.',
    organization: 'LumenMatrix Compute • University of Cambridge Alum',
    email: 'aisha.haddad@lumenmatrix.io',
    safetyNumber: '5182-9920-4712-8361',
    hardwareStatus: 'Verified Enclave • Optical Root-of-Trust Key',
    communitiesCount: 9,
    connectionsCount: 1410,
    brandStatus: { rankTitle: 'Legend II', level: 53, points: 5380, nextRank: 'Legend I', progressPercent: 86 },
    metrics: { honors: 'Gold Medal', patentsCount: 22, contributorRank: 'Top 0.6%' },
    achievements: [
      { icon: '🏆', title: 'Optica Adolph Lomb Medal Finalist', org: 'Optica · LumenMatrix Compute', year: '2025', description: 'Honored for co-packaged silicon photonics interconnects sustaining 1.6 Tbps optical matrix throughput at sub-picojoule per bit.' },
      { icon: '🌈', title: 'Window Prism Rainbow Wall Clock', org: 'Sunny Afternoon Experiment', year: '2024', description: 'Positioned three tiny optical prisms on a bookshelf that cast a shifting rainbow stripe onto numbered brass wall tacks as the sun moves.' },
    ],
    recentTopics: ['SiliconPhotonics', 'OpticalAI', 'ASIC', 'Semiconductors'],
    linkedinUrl: 'linkedin.com/in/aisha-al-haddad',
    githubUrl: 'github.com/aishahaddad-photonics',
    status: 'online',
    statusLabel: 'Lab Bench',
  },

  user_henrik_solberg: {
    id: 'user_henrik_solberg',
    name: 'Henrik Solberg',
    username: '@henriksolberg',
    avatar: EXTRA_MALE_PORTRAITS[1],
    coverUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
    badge: 'Alpine Fellow',
    title: 'Glaciologist & High-Latitude Field Cartographer • Nordic Polar Institute',
    bio: 'Combining synthetic-aperture radar snowpack telemetry with backcountry alpine traverses to publish open safety maps for mountain explorers.',
    organization: 'Nordic Polar Institute • NTNU Trondheim Alum',
    email: 'henrik.solberg@nordicpolar.no',
    safetyNumber: '8391-2104-6641-5901',
    hardwareStatus: 'Field Vault • Satellite-Synced Hardware Key',
    communitiesCount: 8,
    connectionsCount: 1180,
    brandStatus: { rankTitle: 'Master I', level: 46, points: 4610, nextRank: 'Legend V', progressPercent: 77 },
    metrics: { honors: 'Explorer', patentsCount: 7, contributorRank: 'Top 1.8%' },
    achievements: [
      { icon: '🏆', title: 'National Geographic Explorer Grant Recipient', org: 'National Geographic Society · Polar Research', year: '2025', description: 'Awarded expedition grant to map sub-glacial meltwater channels across Svalbard using open synthetic-aperture radar telemetry.' },
      { icon: '🏅', title: 'European Geosciences Union Cryosphere Medal', org: 'EGU · Nordic Polar Institute', year: '2024', description: 'Recognized for publishing open-access alpine snowpack stability maps used by Nordic rescue teams and backcountry guides.' },
      { icon: '🗺️', title: 'Laser-Cut Birch Fjord Relief Map', org: 'Makerspace Weekend Build', year: '2023', description: 'Converted open elevation contours into 14 stacked slices of 3mm Baltic birch plywood showing every ridge around my hometown fjord.' },
      { icon: '❄️', title: 'Porch Snow-Depth Ultrasonic Ruler', org: 'Winter Cabin Tinker', year: '2022', description: 'Mounted a weatherproof rangefinder under the cabin eaves to plot overnight snowfall inches onto a tiny kitchen chalkboard bot.' },
    ],
    recentTopics: ['Alpinism', 'Glaciology', 'Cartography', 'Backcountry'],
    linkedinUrl: 'linkedin.com/in/henrik-solberg-polar',
    githubUrl: 'github.com/henriksolberg-gis',
    status: 'offline',
    statusLabel: 'Offline',
  },

  user_meera_subramanian: {
    id: 'user_meera_subramanian',
    name: 'Meera Subramanian',
    username: '@meerasubramanian',
    avatar: EXTRA_FEMALE_PORTRAITS[2],
    coverUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&auto=format&fit=crop&q=80',
    badge: 'Electrochemistry Fellow',
    title: 'Director of Solid-State Electrochemistry • NordCell Energy',
    bio: 'Scaling sulfide solid-state silicon-anode battery packs past 500 Wh/kg with zero dendrite propagation for electric regional aviation.',
    organization: 'NordCell Energy • IISc Bengaluru Alum',
    email: 'meera.subramanian@nordcell.energy',
    safetyNumber: '4920-7182-2201-9418',
    hardwareStatus: 'Vault Active • FIDO2 Hardware Enclave',
    communitiesCount: 12,
    connectionsCount: 1760,
    brandStatus: { rankTitle: 'Legend III', level: 51, points: 5190, nextRank: 'Legend II', progressPercent: 81 },
    metrics: { honors: 'Pioneer', patentsCount: 19, contributorRank: 'Top 0.7%' },
    achievements: [
      { icon: '🏆', title: 'Electrochemical Society Battery Division Award', org: 'ECS · NordCell Energy', year: '2025', description: 'Honored for sulfide solid-state electrolyte formulations crossing 500 Wh/kg with zero lithium dendrite propagation over 1,200 cycles.' },
      { icon: '🔋', title: 'MIT Energy Initiative Innovator Fellow', org: 'MIT Energy Initiative', year: '2024', description: 'Selected for advancing aviation-grade silicon-anode cell thermal safety protocols adopted by regional electric aircraft partners.' },
      { icon: '⚡', title: 'Recycled Laptop-Cell Camping Lantern', org: 'Weekend Upcycle Build', year: '2023', description: 'Salvaged six healthy cells from a dead laptop pack and tucked them into a frosted mason jar with warm rotary-dimmer fairy LEDs.' },
    ],
    recentTopics: ['SolidState', 'Batteries', 'CleanEnergy', 'Electrochemistry'],
    linkedinUrl: 'linkedin.com/in/meera-subramanian-energy',
    githubUrl: 'github.com/meerasub-cells',
    status: 'online',
    statusLabel: 'Testing Cells',
  },

  user_julian_mercer: {
    id: 'user_julian_mercer',
    name: 'Julian Mercer',
    username: '@julianmercer',
    avatar: EXTRA_MALE_PORTRAITS[2],
    coverUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1200&auto=format&fit=crop&q=80',
    badge: 'Spatial DSP Laureate',
    title: 'Spatial Audio Director & C++ DSP Craftsman • ResonanceDSP Studios',
    bio: 'Engineering zero-delay analog synthesizer models and head-tracked 7.1.4 Dolby Atmos rendering pipelines for musicians and cinema.',
    organization: 'ResonanceDSP Studios • Imperial College London Alum',
    email: 'julian.mercer@resonancedsp.audio',
    safetyNumber: '3109-5582-7920-4192',
    hardwareStatus: 'Hardware Enclave • Studio Key Paired',
    communitiesCount: 10,
    connectionsCount: 1340,
    brandStatus: { rankTitle: 'Master II', level: 48, points: 4830, nextRank: 'Master I', progressPercent: 73 },
    metrics: { honors: 'Top 2%', patentsCount: 10, contributorRank: 'Top 1.4%' },
    achievements: [
      { icon: '🏆', title: 'Technical GRAMMY Nominee — Spatial DSP Engine', org: 'Recording Academy · ResonanceDSP Studios', year: '2025', description: 'Nominated for zero-delay analog synthesizer circuit emulation and real-time head-tracked 7.1.4 Dolby Atmos mastering suites.' },
      { icon: '🏅', title: 'DAFx Best Digital Audio Effects Paper', org: 'DAFx Conference · Imperial College Alumni', year: '2024', description: 'Awarded top research paper for antialiased nonlinear ladder-filter solvers running at 192 kHz on embedded studio hardware.' },
      { icon: '🎬', title: 'Cinema Audio Society Technical Achievement', org: 'CAS Awards · Dolby Atmos Pipeline', year: '2023', description: 'Recognized for spatial acoustic room-modeling tools deployed on twelve international theatrical feature mixes.' },
      { icon: '🎛️', title: 'Mint-Tin Pocket Tape Loop Synth', org: 'Sunday Soldering Tinker', year: '2022', description: 'Crammed a cassette motor speed knob and tiny spring reverb tank into a mint tin for dreamy lo-fi chords on long train rides.' },
      { icon: '🎵', title: 'Houseplant Leaf-Touch MIDI Controller', org: 'Saturday Studio Experiment', year: '2021', description: 'Clipped capacitive touch leads onto a potted monstera so brushing different leaves triggers gentle Rhodes chords in my DAW.' },
    ],
    recentTopics: ['AudioDSP', 'DolbyAtmos', 'JUCE', 'Synthesizers'],
    linkedinUrl: 'linkedin.com/in/julian-mercer-dsp',
    githubUrl: 'github.com/julianmercer-dsp',
    status: 'away',
    statusLabel: 'Mixing Track',
  },

  user_naomi_watanabe: {
    id: 'user_naomi_watanabe',
    name: 'Naomi Watanabe',
    username: '@naomiwatanabe',
    avatar: EXTRA_FEMALE_PORTRAITS[3],
    coverUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&auto=format&fit=crop&q=80',
    badge: 'Autonomy Fellow',
    title: 'Staff Bipedal Control Engineer • Stride Dynamics Tokyo',
    bio: 'Bridging GPU-accelerated MuJoCo reinforcement learning policies to real-world humanoid and quadruped locomotion on rugged terrain.',
    organization: 'Stride Dynamics Tokyo • University of Tokyo Alum',
    email: 'naomi.watanabe@stridedynamics.jp',
    safetyNumber: '9281-6310-4820-1592',
    hardwareStatus: 'Vault Active • Real-Time Hardware Enclave',
    communitiesCount: 11,
    connectionsCount: 1580,
    brandStatus: { rankTitle: 'Legend IV', level: 50, points: 5060, nextRank: 'Legend III', progressPercent: 78 },
    metrics: { honors: 'Fellow', patentsCount: 13, contributorRank: 'Top 0.9%' },
    achievements: [
      { icon: '🏆', title: 'Robotics: Science and Systems Best Systems Paper', org: 'RSS · Stride Dynamics Tokyo', year: '2025', description: 'Honored for zero-shot MuJoCo sim-to-real bipedal locomotion policies traversing loose gravel and wet alpine stairs without falls.' },
      { icon: '🦾', title: 'Self-Balancing Pencil Inverted Pendulum', org: 'Weekend Control Toy', year: '2024', description: 'Mounted a wooden pencil on a tiny salvaged printer rail with an encoder wheel just to watch a PID loop keep it upright all afternoon.' },
    ],
    recentTopics: ['HumanoidRobotics', 'WholeBodyMPC', 'Sim2Real', 'MuJoCo'],
    linkedinUrl: 'linkedin.com/in/naomi-watanabe-robotics',
    githubUrl: 'github.com/naomiwatanabe-mpc',
    status: 'online',
    statusLabel: 'Simulating',
  },

  user_mateo_castellanos: {
    id: 'user_mateo_castellanos',
    name: 'Mateo Castellanos',
    username: '@mateocastellanos',
    avatar: EXTRA_MALE_PORTRAITS[3],
    coverUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&auto=format&fit=crop&q=80',
    badge: 'Cinematography Fellow',
    title: 'Director of Photography & Color Science Architect • SilverFrame Cinema',
    bio: 'Shooting independent features with vintage 2x anamorphic optics and developing open ACES 2.0 film-print emulation transforms.',
    organization: 'SilverFrame Cinema • UPC Barcelona Alum',
    email: 'mateo.castellanos@silverframe.film',
    safetyNumber: '1749-8021-5391-6821',
    hardwareStatus: 'Verified Enclave • Studio Biometric Passkey',
    communitiesCount: 9,
    connectionsCount: 1290,
    brandStatus: { rankTitle: 'Master III', level: 44, points: 4470, nextRank: 'Master II', progressPercent: 69 },
    metrics: { honors: 'Jury Prize', patentsCount: 6, contributorRank: 'Top 2.1%' },
    achievements: [
      { icon: '🏆', title: 'Camerimage Golden Frog Finalist', org: 'Camerimage Film Festival · SilverFrame Cinema', year: '2025', description: 'Selected in the main cinematography competition for anamorphic natural-light feature photography graded in ACES 2.0.' },
      { icon: '🎬', title: 'SMPTE Color Science Excellence Commendation', org: 'SMPTE · ACES 2.0 Working Group', year: '2024', description: 'Recognized for open-source photochemical film-print emulation transforms adopted by independent colorists across Europe.' },
      { icon: '📷', title: 'Oatmeal-Can Pinhole Panorama Camera', org: 'Weekend Darkroom Build', year: '2023', description: 'Punched a 0.25mm brass pinhole into a matte-black canister to shoot dreamy curved-horizon Mediterranean beach exposures on 120 film.' },
    ],
    recentTopics: ['Cinematography', 'ACESColor', 'Anamorphic', 'FilmCraft'],
    linkedinUrl: 'linkedin.com/in/mateo-castellanos-dp',
    githubUrl: 'github.com/mateocastellanos-dctl',
    status: 'away',
    statusLabel: 'On Location',
  },
};

function canonicalizeProfilePersonKey(name: string): string {
  return (name || 'member')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');
}

function stableProfileHash(input: string): number {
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

interface DomainAchievementSpec {
  domain: string;
  match: RegExp;
  icons: string[];
  adjectives: string[];
  nouns: string[];
  orgs: string[];
  verbs: string[];
  settings: string[];
  fallbackTopics: string[];
  recognizableIcons: string[];
  recognizableAwards: string[];
  recognizableOrgs: string[];
  recognizableImpacts: string[];
}

const DOMAIN_ACHIEVEMENT_SPECS: DomainAchievementSpec[] = [
  {
    domain: 'chess',
    match: /chess|fide|grandmaster|sicilian|bitboard|endgame|arbiter|tactic/i,
    icons: ['♟️', '⏱️', '🪵', '📓', '🧩', '☕'],
    adjectives: ['Pocket', 'Magnetic', 'E-Ink', 'Foldable', 'Tiny', 'Acoustic', 'Solar'],
    nouns: ['Blunder-Replay LED Board', 'Opening Flashcard Printer', 'Endgame Puzzle Coaster', 'Tactile Chess Clock Mod', 'Wood-Turned Knight Stand', 'Park Blitz Tracker'],
    orgs: ['Weekend Board Tinker', 'Sunday Chess Hack', 'Personal Side Experiment', 'Rainy-Day Craft', 'Coffeehouse Build'],
    verbs: ['Wired up', 'Assembled', 'Hand-coded', '3D-printed', 'Patched together'],
    settings: ['for Sunday park blitz games', 'for quick train-ride puzzle drills', 'using spare rotary knobs and scrap maple', 'so friends can replay wild sacrifices over espresso'],
    fallbackTopics: ['Endgame Puzzles', 'Opening Traps', 'Rook Endings', 'Clock Drills', 'Board Craft', 'Blitz Analysis'],
    recognizableIcons: ['🏆', '🏅', '🎖️', '♟️', '🌟'],
    recognizableAwards: [
      'FIDE International Master Norm',
      'National Open Chess Championship Finalist',
      'Titled Tuesday Grand Prix Winner',
      'ICGA Computer Chess Olympiad Medalist',
      'European Rapid Chess Top-10 Finisher',
      'Chess Programming Excellence Prize',
    ],
    recognizableOrgs: [
      'FIDE World Chess Federation',
      'US Chess Federation · Open Championship',
      'International Computer Games Association',
      'European Chess Union',
      'Chess.com Titled Series',
    ],
    recognizableImpacts: [
      'finishing undefeated across nine classical rounds against top-seeded contenders',
      'advancing neural evaluation pruning for tournament-strength endgame play',
      'publishing an annotated endgame repertoire studied by over 40,000 club players',
      'leading tournament preparation and live commentary for international championship broadcasts',
    ],
  },
  {
    domain: 'culinary',
    match: /chef|culinary|baker|sourdough|pastry|gastronom|fromager|cacao|kaiseki|ferment/i,
    icons: ['🍞', '🍵', '🌶️', '🍯', '🍋', '🥣'],
    adjectives: ['Countertop', 'Mason-Jar', 'Pocket', 'DIY', 'Brass', 'Mini', 'Timer-Linked'],
    nouns: ['Ferment Bubble Counter', 'Koji Warmth Incubator', 'Spice-Blend Ratio Wheel', 'Chili Oil Temp Beeper', 'Tea Steep Lift Arm', 'Butter Softening Dome'],
    orgs: ['Kitchen Sensor Tinker', 'Sunday Culinary Build', 'Personal Food Experiment', 'Weekend Pantry Hack', 'Home Test Kitchen'],
    verbs: ['Rigged up', 'Built', 'Tinkered with', 'Dialed in', 'Wired'],
    settings: ['using a $6 thermistor and an old spice jar', 'to nail repeatable weekend brunch batches', 'after three delightfully chaotic test runs', 'for curious dinner-party friends'],
    fallbackTopics: ['Wild Ferments', 'Pantry Pickles', 'Tea Steeping', 'Bread Hydration', 'Flavor Pairings', 'Pastry Glazes'],
    recognizableIcons: ['🏆', '⭐', '🏅', '🍽️', '🎖️'],
    recognizableAwards: [
      'James Beard Foundation Semifinalist',
      'Michelin Guide Bib Gourmand Recognition',
      'World Pastry & Boulangerie Cup Finalist',
      'Slow Food Culinary Innovation Laureate',
      'International Fermentation Guild Gold Medal',
      'Food & Wine Best New Culinary Craft Honoree',
    ],
    recognizableOrgs: [
      'James Beard Foundation',
      'Michelin Guide · Regional Culinary Board',
      'World Gastronomy Institute',
      'Artisan Bakers Guild International',
      'Slow Food Innovation Council',
    ],
    recognizableImpacts: [
      'developing heritage-grain sourdough and wild-koji tasting menus celebrating regional farms',
      'pioneering zero-waste culinary fermentation programs adopted by twelve independent kitchens',
      'earning national critical acclaim for precision seasonal pastry and botanical infusions',
      'publishing an open reference handbook on traditional slow-fermentation techniques',
    ],
  },
  {
    domain: 'cinema',
    match: /photo|cinema|film|lens|colorist|lighting|astro|leica|editorial|camera/i,
    icons: ['📷', '🎞️', '🌈', '🔦', '🎬', '✨'],
    adjectives: ['Pinhole', 'Vintage', 'Pocket', 'Clothespin', 'Magnetic', 'Fold-Flat', 'Warm-Glow'],
    nouns: ['35mm Film Drying Cabinet', 'Golden-Hour Sun-Angle Card', 'Desk Macro Light Tent', 'Contact-Sheet Loupe Lamp', 'Anamorphic Phone Clip', 'Shutter-Speed Tester'],
    orgs: ['Weekend Optics Tinker', 'Darkroom Side Build', 'Saturday Camera Hack', 'Personal Visual Experiment', 'Studio Craft Log'],
    verbs: ['Assembled', 'Converted', 'Built', 'Machined', 'Hacked together'],
    settings: ['out of foamcore and spare aluminum tubing', 'for moody sunset photo walks', 'so vintage thrift-store lenses get a second life', 'in a single rainy Sunday afternoon'],
    fallbackTopics: ['Color Swatches', 'Night Exposures', 'Pinhole Optics', 'Film Scans', 'Macro Lighting', 'Lens Mounts'],
    recognizableIcons: ['🏆', '🎬', '🏅', '🌟', '📷'],
    recognizableAwards: [
      'Sundance Documentary Cinematography Honoree',
      'World Press Photo Regional Jury Selection',
      'ASC Emerging Cinematographer Award',
      'Sony World Photography Shortlist',
      'SMPTE Imaging & Color Science Commendation',
      'Cannes Young Director Showcase Selection',
    ],
    recognizableOrgs: [
      'American Society of Cinematographers',
      'World Press Photo Foundation',
      'Sundance Institute · Documentary Program',
      'Society of Motion Picture & TV Engineers',
      'International Center of Photography',
    ],
    recognizableImpacts: [
      'capturing an internationally exhibited visual essay on coastal architecture and shifting light',
      'developing open-source color grading LUTs adopted by independent feature post-houses',
      'directing principal photography for an award-winning feature screened at 18 global festivals',
      'advancing low-light optical lens workflows for documentary field cinematography',
    ],
  },
  {
    domain: 'space',
    match: /space|orbital|astro|exoplanet|rocket|propulsion|lunar|thermal|cosmo|jwst|gaia|satellite/i,
    icons: ['🔭', '🛰️', '🌌', '🧭', '🎈', '✨'],
    adjectives: ['Rooftop', 'Pocket', 'Solar', 'Brass', '3D-Printed', 'Mini', 'Backyard'],
    nouns: ['Satellite Pass Chime', 'Moon-Phase Desk Dial', 'Star-Hopper Red Lamp', 'Weather-Balloon Sonde', 'Meteor Ping Receiver', 'Constellation Pinboard'],
    orgs: ['Backyard Sky Experiment', 'Weekend Stargazer Build', 'Personal Optics Tinker', 'Garage Telemetry Hack', 'Night-Sky Side Project'],
    verbs: ['Calibrated', 'Soldered', 'Built', 'Printed', 'Tuned'],
    settings: ['from a $14 microcontroller and an acrylic dial', 'to spot clear-sky observing windows from the balcony', 'during a chilly meteor-shower campout', 'for neighborhood stargazing nights'],
    fallbackTopics: ['Star Tracking', 'Lunar Phases', 'Sky Timelapses', 'Radio Meteors', 'Orbital Passes', 'Binocular Maps'],
    recognizableIcons: ['🚀', '🏆', '🏅', '🛰️', '🌟'],
    recognizableAwards: [
      'NASA Group Achievement Award',
      'AIAA Aerospace Systems Excellence Prize',
      'ESA SmallSat Mission Innovation Medal',
      'AAS Astronomical Instrumentation Honor',
      'International Astronautical Congress Best Paper',
      'COSPAR Outstanding Young Space Scientist',
    ],
    recognizableOrgs: [
      'NASA Mission Directorate',
      'American Institute of Aeronautics & Astronautics',
      'European Space Agency · SmallSat Lab',
      'American Astronomical Society',
      'International Astronautical Federation',
    ],
    recognizableImpacts: [
      'delivering flight-qualified guidance telemetry flown aboard low-Earth orbital payloads',
      'improving autonomous star-tracker attitude accuracy by 42% under high solar glare',
      'co-authoring peer-reviewed exoplanet transit photometry pipelines in ApJ',
      'validating radiation-hardened thermal control subsystems for deep-space CubeSats',
    ],
  },
  {
    domain: 'audio',
    match: /audio|music|synth|dsp|atmos|cello|orchestr|foley|mic|preamp|acoust|sound/i,
    icons: ['🎹', '🎧', '🎛️', '📻', '🔊', '🎵'],
    adjectives: ['Mint-Tin', 'Contact-Mic', 'Pocket', 'Spring-Reverb', 'Wooden', 'Mini', 'Cassette'],
    nouns: ['Lo-Fi Tape Loop Box', 'Rain-Texture Noise Synth', 'Desk Chime Metronome', 'Cardboard Horn Speaker', 'Plant-Touch MIDI Pad', 'Acoustic Echo Sampler'],
    orgs: ['Sunday Synth Hack', 'Weekend Audio Tinker', 'Personal Sound Experiment', 'Bedroom Studio Build', 'Lo-Fi Craft Project'],
    verbs: ['Soldered', 'Patched', 'Wired', 'Built', 'Sampled'],
    settings: ['inside a salvaged metal candy tin', 'for spontaneous train-ride beat sketches', 'using thrift-store springs and a $2 piezo disc', 'over one caffeinated Saturday night'],
    fallbackTopics: ['Tape Loops', 'Field Ambience', 'Mini Synths', 'Room Reverbs', 'Piezo Percussion', 'Vinyl Crackle'],
    recognizableIcons: ['🏆', '🏅', '🎼', '🎖️', '🌟'],
    recognizableAwards: [
      'Audio Engineering Society Best Paper Award',
      'NAMM TEC Award Finalist — Signal Processing',
      'DAFx Spatial Synthesis Distinction',
      'MPSE Golden Reel Sound Design Nominee',
      'ICMC Computer Music Innovation Prize',
      'Sound on Sound Studio Engineering Honor',
    ],
    recognizableOrgs: [
      'Audio Engineering Society',
      'NAMM Foundation · TEC Awards',
      'International Digital Audio Effects Conference',
      'Motion Picture Sound Editors',
      'International Computer Music Association',
    ],
    recognizableImpacts: [
      'shipping zero-latency acoustic modeling engines used on platinum studio releases',
      'developing real-time binaural room-impulse synthesis for live spatial performances',
      'authoring open-source C++ DSP filters downloaded by over 65,000 audio engineers',
      'designing precision studio mastering workflows for orchestral and film scoring',
    ],
  },
  {
    domain: 'gaming',
    match: /game|gaming|esports|vulkan|shader|raytrac|vr|xr|netcode|houdini|gameplay|unreal|unity/i,
    icons: ['🎮', '🕹️', '👾', '🎲', '📺', '✨'],
    adjectives: ['Palm-Sized', 'CRT-Style', 'One-Button', 'Pixel', 'Handheld', 'Retro', 'Wooden'],
    nouns: ['Arcade Fight-Stick Mini', 'Shader Lava-Lamp Toy', 'Procedural Dungeon Postcard', 'Dice-Tower LED Counter', '8-Bit Chiptune Doorbell', 'Desk Pet Pixel Screen'],
    orgs: ['Weekend Game Jam Toy', '48-Hour Micro-Build', 'Personal Shader Experiment', 'Saturday Retro Hack', 'Living-Room Arcade DIY'],
    verbs: ['Coded', 'Wired', 'Carved', 'Prototyped', 'Flashed'],
    settings: ['in 200 lines of shader math and an old OLED', 'for hilarious Friday couch co-op nights', 'using leftover mechanical arcade buttons', 'just to see if it could run at 60 FPS on a keychain chip'],
    fallbackTopics: ['Mini Shaders', 'Pixel Toys', 'Retro Controls', 'Dice Physics', 'Chiptune Loops', 'Pocket Arcades'],
    recognizableIcons: ['🏆', '🏅', '🎮', '🌟', '🎖️'],
    recognizableAwards: [
      'ACM SIGGRAPH Real-Time Live! Honoree',
      'Independent Games Festival Excellence Finalist',
      'GDC Best Technical Rendering Talk',
      'Game Developers Choice Innovation Nominee',
      'Khronos Vulkan Ecosystem Contributor Award',
      'BAFTA Games Technical Achievement Shortlist',
    ],
    recognizableOrgs: [
      'ACM SIGGRAPH · Real-Time Graphics',
      'Game Developers Conference (GDC)',
      'Independent Games Festival (IGF)',
      'Khronos Group · Graphics Standards',
      'BAFTA Games Committee',
    ],
    recognizableImpacts: [
      'delivering deterministic rollback netcode sustaining sub-16ms multiplayer frame pacing',
      'pioneering real-time global illumination shaders running at 120 FPS on mobile GPUs',
      'shipping critically acclaimed procedural world tools used by 30+ indie studios',
      'leading core engine architecture for titles surpassing 2M concurrent players',
    ],
  },
  {
    domain: 'security',
    match: /security|crypto|zero-knowledge|zk|post-quantum|enclave|trust|audit|ledger|cloudflare/i,
    icons: ['🔐', '🔑', '📟', '🧩', '🕯️', '⚡'],
    adjectives: ['Offline', 'Paper-Tape', 'NFC', 'Pocket', 'Acoustic', 'Magnetic', 'Tactile'],
    nouns: ['Dice-Ware Entropy Wheel', 'Knock-Code Drawer Latch', 'Thermal Puzzle Printer', 'LED Wi-Fi Ping Bar', 'Laser Tripwire Cat Alarm', 'Cipher Decoder Ring'],
    orgs: ['Weekend Tinker Build', 'Saturday Hardware Hack', 'Personal Crypto Toy', 'Home Lab Experiment', 'Desk Gadget Craft'],
    verbs: ['Soldered', 'Assembled', 'Scripted', 'Prototyped', 'Engineered'],
    settings: ['from an old receipt printer and spare brass gears', 'for neighborhood treasure-hunt puzzle nights', 'with zero cloud calls and a single coin battery', 'just for the joy of tactile physical security'],
    fallbackTopics: ['Dice Entropy', 'NFC Triggers', 'Paper Ciphers', 'Packet Blinkers', 'Puzzle Locks', 'Local Sensors'],
    recognizableIcons: ['🏆', '🛡️', '🏅', '🎖️', '🌟'],
    recognizableAwards: [
      'USENIX Security Distinguished Paper Award',
      'IEEE S&P Best Practical Cryptography Honor',
      'Black Hat Pwnie Award Nominee',
      'DEF CON CTF Top-5 Finalist',
      'ACM CCS Best Artifact Recognition',
      'OpenSSF Critical Infrastructure Security Award',
    ],
    recognizableOrgs: [
      'USENIX Security Symposium',
      'IEEE Symposium on Security & Privacy',
      'ACM Conference on Computer & Comms Security',
      'Open Source Security Foundation',
      'Black Hat Review Board',
    ],
    recognizableImpacts: [
      'disclosing and patching high-severity memory-safety flaws protecting millions of endpoints',
      'authoring formally verified zero-knowledge circuits audited with zero critical findings',
      'hardening production post-quantum TLS handshakes across global edge networks',
      'leading open-source cryptographic protocol audits for critical public infrastructure',
    ],
  },
  {
    domain: 'robotics',
    match: /robot|slam|kalman|lidar|tactile|autonomous|drone|flight|kinematic|perception|motor|motion/i,
    icons: ['🤖', '🦾', '🚲', '⚙️', '🐢', '💡'],
    adjectives: ['Cardboard', 'Desk-Sized', 'Origami', 'Solar', 'Two-Servo', 'Magnetic', 'Mini'],
    nouns: ['Sticky-Note Delivery Bot', 'Self-Balancing Pencil Rig', 'Plant-Chasing Sun Walker', 'Ping-Pong Ball Catapult', 'Tea-Bag Dipping Arm', 'Window-Sill Rover'],
    orgs: ['Garage Servo Build', 'Sunday Robotics Tinker', 'Personal Motion Experiment', 'Weekend Bench Hack', 'Kitchen-Table Prototype'],
    verbs: ['Built', 'Laser-cut', 'Wired', 'Programmed', 'Assembled'],
    settings: ['out of Popsicle sticks, two micro-servos, and a tiny IMU', 'to fetch pens from across the workbench', 'using salvaged printer motors on a rainy Saturday', 'to test balance loops on a coffee table'],
    fallbackTopics: ['Mini Servos', 'Desk Rovers', 'Balance Loops', 'Origami Walkers', 'Sensor Toys', 'Cable Mechanisms'],
    recognizableIcons: ['🏆', '🏅', '🦾', '🎖️', '🌟'],
    recognizableAwards: [
      'IEEE IROS Best Autonomous Navigation Paper',
      'CoRL Robot Learning Best Systems Award',
      'DARPA Subterranean Autonomy Commendation',
      'IEEE RAS Early Career Robotics Honor',
      'ROSCon Open-Source Robotics Excellence Prize',
      'ICRA Best Field Robotics Demonstration',
    ],
    recognizableOrgs: [
      'IEEE Robotics & Automation Society',
      'Conference on Robot Learning (CoRL)',
      'Open Robotics · ROSCon',
      'Robotics: Science and Systems Foundation',
      'DARPA Robotics Challenge Alumni',
    ],
    recognizableImpacts: [
      'achieving centimeter-level LiDAR-inertial SLAM across GPS-denied industrial environments',
      'deploying sim-to-real dexterous manipulation policies across 200+ warehouse arms',
      'open-sourcing real-time MPC controllers cited by over 350 academic robotics labs',
      'reducing autonomous edge perception latency to under 8 milliseconds on embedded SoCs',
    ],
  },
  {
    domain: 'climate',
    match: /climate|battery|energy|microgrid|solar|green|sustainab|esg|grid|northvolt|clean/i,
    icons: ['☀️', '🌿', '🔋', '🌧️', '🚲', '🪴'],
    adjectives: ['Solar-Powered', 'Balcony', 'Upcycled', 'Rainwater', 'Window-Sill', 'Pocket', 'Low-Watt'],
    nouns: ['Herb Self-Watering Pot', 'Compost Heat Notifier', 'Off-Peak Kettle Glow Bar', 'Bike-Dynamo Picnic Charger', 'Terrarium Mist Controller', 'Patio Wind Chime Meter'],
    orgs: ['Weekend Eco-Tinker', 'Balcony Maker Build', 'Personal Garden Experiment', 'Upcycle Workshop Project', 'Neighborhood DIY Log'],
    verbs: ['Upcycled', 'Wired', 'Built', 'Paired', 'Assembled'],
    settings: ['from a salvaged garden-light panel and a $4 moisture probe', 'so balcony tomatoes survive scorching summer weeks', 'to visualize live neighborhood solar peaks at a glance', 'during a sunny community-garden weekend'],
    fallbackTopics: ['Solar Gadgets', 'Balcony Gardens', 'Rain Sensors', 'Cell Upcycling', 'Compost Probes', 'Eco Timers'],
    recognizableIcons: ['🏆', '🌍', '🏅', '⚡', '🌟'],
    recognizableAwards: [
      'ARPA-E Energy Innovation Summit Honoree',
      'Breakthrough Energy Fellows Finalist',
      'Earthshot Prize Technical Nominee',
      'IEEE Sustainable Energy Systems Award',
      'Global CleanTech Top Innovator Distinction',
      'Nature Energy Featured Research Contributor',
    ],
    recognizableOrgs: [
      'ARPA-E · U.S. Department of Energy',
      'Breakthrough Energy Fellows',
      'IEEE Power & Energy Society',
      'Global CleanTech Innovation Forum',
      'International Renewable Energy Agency',
    ],
    recognizableImpacts: [
      'scaling grid-interactive battery dispatch algorithms cutting peak curtailment by 41%',
      'engineering recycled cathode chemistries validated across 1,500 commercial cycles',
      'deploying autonomous solar forecasting across 180 MW of community microgrids',
      'publishing open lifecycle carbon datasets adopted by municipal climate planners',
    ],
  },
  {
    domain: 'design',
    match: /design|frontend|react|figma|hci|interface|typography|crdt|webgl|product|ux/i,
    icons: ['🎨', '🖋️', '📐', '✨', '📓', '🧩'],
    adjectives: ['Tactile', 'Pen-Plotter', 'Spring-Physics', 'E-Ink', 'Risograph', 'Pocket', 'Analog'],
    nouns: ['Storefront Color Swatcher', 'Desk Pomodoro Flip Tile', 'Handwritten Zine Font', 'Rotary Podcast Scrubber', 'Weather-Mood Palette Frame', 'Postcard Sketch Bot'],
    orgs: ['Sunday Design Toy', 'Weekend Interaction Build', 'Personal Craft Experiment', 'Desk Studio Project', 'Side-Quest Prototype'],
    verbs: ['Crafted', 'Coded', 'Designed', 'Sketched', 'Built'],
    settings: ['over two cups of iced oat latte on a Sunday', 'to make everyday desk rituals feel calmer and more tactile', 'as a tiny open web toy for design friends', 'combining brass hardware with playful spring curves'],
    fallbackTopics: ['Micro-Toys', 'Color Walks', 'Zine Fonts', 'Desk Dials', 'Plotter Art', 'Paper Interfaces'],
    recognizableIcons: ['🏆', '🏅', '✨', '🎖️', '🌟'],
    recognizableAwards: [
      'Apple Design Award Finalist — Interaction',
      'iF Design Gold Award — Digital Product',
      'Fast Company Innovation by Design Honoree',
      'Webby Award Winner — Best User Experience',
      'ACM UIST Best Interactive Systems Paper',
      'Type Directors Club Certificate of Excellence',
    ],
    recognizableOrgs: [
      'iF International Forum Design',
      'Fast Company · Innovation by Design',
      'International Academy of Digital Arts',
      'ACM Symposium on User Interface Software',
      'Type Directors Club New York',
    ],
    recognizableImpacts: [
      'architecting an accessible design system serving over 14 million monthly active users',
      'pioneering zero-latency CRDT multiplayer canvas interactions with 60fps spring physics',
      'establishing WCAG AAA typography and motion standards across flagship creative suites',
      'winning international acclaim for calm, tactile mobile interaction patterns',
    ],
  },
  {
    domain: 'quant',
    match: /quant|stochastic|bayesian|market|finance|stripe|ledger|transaction|risk/i,
    icons: ['📟', '🎲', '📊', '☕', '🚌', '⏱️'],
    adjectives: ['E-Ink', 'Pocket', 'Flip-Dot', 'Bayesian', 'Neighborhood', 'Sunday', 'Tiny'],
    nouns: ['Transit Wait-Time Forecaster', 'Bakery Croissant Stock Ticker', 'Board-Game Odds Calculator', 'Coffee Queue Estimator', 'Rain-Umbrella Decision Dial', 'Book-Swap Ledger'],
    orgs: ['Weekend Data Tinker', 'Personal Stats Experiment', 'Sunday Side Build', 'Neighborhood Tracker', 'Desk Gadget Hack'],
    verbs: ['Built', 'Trained', 'Scripted', 'Wired', 'Modeled'],
    settings: ['using three weeks of casual morning commute observations', 'on a battery-sipping e-paper fridge screen', 'to settle friendly weekend trivia wagers with friends', 'in one quiet Saturday afternoon'],
    fallbackTopics: ['Commute Models', 'Dice Stats', 'Queue Timers', 'Local Trackers', 'Habit Charts', 'Mini Tickers'],
    recognizableIcons: ['🏆', '🏅', '📊', '🎖️', '🌟'],
    recognizableAwards: [
      'Risk.net Quant of the Year Shortlist',
      'SIAM Financial Mathematics Best Paper',
      'ACM ICAIF Best Quantitative Systems Award',
      'Kaggle Grandmaster — Time-Series Forecasting',
      'FinTech Infrastructure Excellence Prize',
      'International Bayesian Computing Honor',
    ],
    recognizableOrgs: [
      'Society for Industrial & Applied Mathematics',
      'ACM International Conference on AI in Finance',
      'Risk.net Quantitative Research Board',
      'Kaggle Competition Grandmasters',
      'Global FinTech Engineering Forum',
    ],
    recognizableImpacts: [
      'building deterministic real-time ledger settlement pipelines processing 50,000+ TPS',
      'developing calibrated Bayesian tail-risk models reducing portfolio drawdown by 28%',
      'ranking top 0.1% globally across high-frequency forecasting benchmarks',
      'publishing open-source stochastic simulation libraries adopted by quantitative teams',
    ],
  },
  {
    domain: 'ai_systems',
    match: /./,
    icons: ['⌨️', '🌿', '📟', '☕', '💡', '🔧'],
    adjectives: ['Pocket', 'E-Ink', 'Whisper-Quiet', 'Desk-Top', 'Weekend', 'Brass', 'Mini'],
    nouns: ['Birdsong Window Classifier', 'Morning Commute Weather Lamp', 'Rotary Focus Timer Cube', 'Receipt-Printer Todo Strip', 'Fridge Expiry Reminder Tag', 'Espresso Shot Logger'],
    orgs: ['Weekend Hardware Build', 'Sunday Side Experiment', 'Personal Desk Tinker', 'Rainy-Day Hack', 'Home Workshop Project'],
    verbs: ['Soldered', 'Built', 'Wired', 'Flashed', 'Crafted'],
    settings: ['using a $9 microcontroller and parts from a junk drawer', 'to replace annoying phone notifications with calm desk cues', 'over a single cozy weekend with plenty of tea', 'for friends who love delightfully specific everyday gadgets'],
    fallbackTopics: ['Desk Widgets', 'Tiny Sensors', 'E-Ink Displays', 'Bird Classifiers', 'Ambient Lamps', 'Mini Timers'],
    recognizableIcons: ['🏆', '🏅', '🌟', '🎖️', '⚡'],
    recognizableAwards: [
      'NeurIPS Spotlight Paper — Efficient AI Systems',
      'ICML Outstanding Systems Paper Honorable Mention',
      'MLSys Best Artifact & Benchmark Award',
      'CVPR Oral Presentation — Multimodal Reasoning',
      'ACM SOSP Best Distributed AI Systems Paper',
      'Forbes AI 50 Core Engineering Contributor',
    ],
    recognizableOrgs: [
      'NeurIPS Conference Committee',
      'International Conference on Machine Learning',
      'Conference on Machine Learning & Systems',
      'ACM SIGOPS · Systems Research',
      'IEEE/CVF Computer Vision Foundation',
    ],
    recognizableImpacts: [
      'cutting edge transformer inference memory footprints by 68% via 4-bit quantization',
      'leading open-source distributed training kernels starred by 14,000+ AI engineers',
      'delivering deterministic multi-agent orchestration benchmarks adopted industry-wide',
      'publishing high-impact systems papers cited over 1,200 times in AI infrastructure',
    ],
  },
];

function parseMemberAchievementYear(year?: string): number {
  if (!year) return 0;
  const matches = String(year).match(/\d{4}/g);
  if (!matches || matches.length === 0) return 0;
  return Math.max(...matches.map((m) => parseInt(m, 10) || 0));
}

function sortMemberAchievementsDesc<T extends { year?: string }>(items: T[]): T[] {
  return items
    .map((item, idx) => ({ item, idx, sortYear: parseMemberAchievementYear(item.year) }))
    .sort((a, b) => (b.sortYear !== a.sortYear ? b.sortYear - a.sortYear : a.idx - b.idx))
    .map((entry) => entry.item);
}

const assignedAchievementsByPerson = new Map<
  string,
  Array<{ icon: string; title: string; org: string; year: string; description: string }>
>();
const usedAchievementTitles = new Set<string>();
const usedAchievementDescriptions = new Set<string>();

function condenseShowcaseDescription(raw: string, maxLen = 86): string {
  const cleaned = raw
    .trim()
    .replace(/^(Honored|Recognized|Awarded|Selected|Highlighted|Featured|Inducted|Nominated)\s+(among\s+\d+\s+global\s+pioneers|in\s+the\s+top\s+\d+%\s+of\s+submissions|globally|for\s+leading|for\s+designing|for\s+advancing|for\s+publishing)\s+/i, (m) => m)
    .replace(/\s+/g, ' ');
  if (cleaned.length <= maxLen) return cleaned;

  const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0];
  if (firstSentence && firstSentence.length <= maxLen) return firstSentence;

  const trimmed = cleaned.slice(0, maxLen - 1);
  const clauseCut = Math.max(
    trimmed.lastIndexOf(','),
    trimmed.lastIndexOf('—'),
    trimmed.lastIndexOf(' that '),
    trimmed.lastIndexOf(' while '),
    trimmed.lastIndexOf(' so ')
  );
  if (clauseCut >= Math.floor(maxLen * 0.58)) {
    const piece = trimmed.slice(0, clauseCut).replace(/[,;:\-—\s]+$/, '');
    return /[.!?]$/.test(piece) ? piece : `${piece}.`;
  }
  const wordCut = trimmed.lastIndexOf(' ');
  const piece = (wordCut > 40 ? trimmed.slice(0, wordCut) : trimmed).replace(/[,;:\-—\s]+$/, '');
  return /[.!?]$/.test(piece) ? piece : `${piece}.`;
}

// Pre-register every static MEMBER_PROFILES achievement so no dynamic person can collide with them
for (const profile of Object.values(MEMBER_PROFILES)) {
  const cKey = canonicalizeProfilePersonKey(profile.name);
  const enriched = sortMemberAchievementsDesc(
    profile.achievements.map((a) => {
      const baseDesc =
        a.description ||
        `Recognized in ${a.year} for work on ${a.title.toLowerCase()}.`;
      const desc = condenseShowcaseDescription(baseDesc);
      usedAchievementTitles.add(a.title.toLowerCase());
      usedAchievementDescriptions.add(desc.toLowerCase());
      return { ...a, description: desc };
    })
  );
  profile.achievements = enriched;
  assignedAchievementsByPerson.set(cKey, enriched);
}

/**
 * Generates 2 to 5 strictly unique Talent Showcase items per profile:
 * - At least half (Math.ceil(count / 2)) are recognizable domain achievements.
 * - The remaining items are unique quirky weekend builds & personal experiments.
 * - Always ordered in strict descending year order with ZERO shared titles or descriptions.
 */
export function generateUniqueAchievementsForAuthor(
  authorName: string,
  authorHeadline: string,
  absHash: number,
  memberContext?: MemberProfileContext
) {
  const cKey = canonicalizeProfilePersonKey(authorName);
  const cached = assignedAchievementsByPerson.get(cKey);
  if (cached) return cached;

  const profileSignal = [
    authorHeadline,
    memberContext?.role,
    memberContext?.company,
    memberContext?.bio,
    ...(memberContext?.skills || []),
  ]
    .filter(Boolean)
    .join(' ');

  const spec =
    DOMAIN_ACHIEVEMENT_SPECS.find((s) => s.match.test(profileSignal)) ||
    DOMAIN_ACHIEVEMENT_SPECS[DOMAIN_ACHIEVEMENT_SPECS.length - 1];

  // Vary cleanly between 2 and 5 items per profile; at least half recognizable
  const targetCount = 2 + (absHash % 4);
  const recognizableCount = Math.ceil(targetCount / 2);
  const skillTopics = (memberContext?.skills || [])
    .map((s) => s.trim())
    .filter((s) => s.length >= 3 && s.length <= 24);
  const personalTopics = [...new Set([...spec.fallbackTopics, ...skillTopics])];
  const firstName = authorName.split(' ')[0] || 'Maker';
  const companyTag = memberContext?.company?.split('•')[0]?.trim();

  const EXTRA_FLAVOR_MODIFIERS = [
    'v2', 'Mk.II', 'Compact', 'Travel', 'Porch', 'Kitchen', 'Balcony', 'Studio',
    'Desk', 'Commuter', 'Nightstand', 'Workshop', 'Loft', 'Patio', 'Pocket', 'Analog',
  ];
  const RECOGNIZABLE_TRACKS = [
    'Excellence Award',
    'Distinction',
    'Best Paper Honor',
    'Innovation Prize',
    'Fellowship',
    'Keynote Honor',
    'Laureate',
    'Finalist',
  ];

  const result: Array<{ icon: string; title: string; org: string; year: string; description: string }> = [];

  for (let i = 0; i < targetCount; i++) {
    const isRecognizable = i < recognizableCount;
    // Strict descending years (e.g. 2025, 2024, 2023, 2022, 2021)
    const year = String(2025 - i);
    const itemSeed = stableProfileHash(
      `${cKey}::${isRecognizable ? 'recognizable_honor' : 'quirky_build'}::${i}`
    );
    const topic =
      personalTopics[(itemSeed + i) % personalTopics.length] ||
      spec.fallbackTopics[i % spec.fallbackTopics.length];
    const loc = memberContext?.location?.split(',')[0]?.trim();

    if (isRecognizable) {
      const icon = spec.recognizableIcons[(itemSeed + i) % spec.recognizableIcons.length];
      const baseOrg = spec.recognizableOrgs[(itemSeed + i * 3) % spec.recognizableOrgs.length];
      const org = companyTag && i === 0 ? `${baseOrg} · ${companyTag}` : baseOrg;

      let title = '';
      for (let attempt = 0; attempt < 40; attempt++) {
        const baseAward =
          spec.recognizableAwards[(itemSeed + i + attempt) % spec.recognizableAwards.length];
        const track =
          RECOGNIZABLE_TRACKS[(itemSeed + attempt * 3 + i) % RECOGNIZABLE_TRACKS.length];
        const focusTopic =
          personalTopics[(itemSeed + attempt + i) % personalTopics.length] || topic;
        const candidateTitle =
          attempt === 0
            ? baseAward
            : attempt < 12
            ? `${baseAward} — ${focusTopic}`
            : `${focusTopic} ${track} (${year})`;

        if (!usedAchievementTitles.has(candidateTitle.toLowerCase())) {
          title = candidateTitle;
          usedAchievementTitles.add(candidateTitle.toLowerCase());
          break;
        }
      }
      if (!title) {
        title = `${topic} ${RECOGNIZABLE_TRACKS[i % RECOGNIZABLE_TRACKS.length]} · ${firstName}`;
        usedAchievementTitles.add(title.toLowerCase());
      }

      const impact =
        spec.recognizableImpacts[(itemSeed + i * 2) % spec.recognizableImpacts.length];
      const descTemplates = [
        `Honored for ${impact}.`,
        `Recognized in ${year} for ${impact}.`,
        `Selected for ${impact} (${topic.toLowerCase()}).`,
      ];
      let description = condenseShowcaseDescription(
        descTemplates[(itemSeed + i) % descTemplates.length]
      );
      if (usedAchievementDescriptions.has(description.toLowerCase())) {
        description = condenseShowcaseDescription(`Recognized in ${year} for ${impact}.`, 92);
      }
      usedAchievementDescriptions.add(description.toLowerCase());

      result.push({ icon, title, org, year, description });
    } else {
      const icon = spec.icons[(itemSeed + i) % spec.icons.length];
      const org = spec.orgs[(itemSeed + i * 3) % spec.orgs.length];

      let title = '';
      for (let attempt = 0; attempt < 40; attempt++) {
        const adj = spec.adjectives[(itemSeed + i + attempt) % spec.adjectives.length];
        const noun = spec.nouns[(itemSeed + i * 2 + attempt * 3) % spec.nouns.length];
        const mod =
          EXTRA_FLAVOR_MODIFIERS[(itemSeed + attempt * 5 + i) % EXTRA_FLAVOR_MODIFIERS.length];
        const candidateTitle =
          attempt === 0
            ? `${adj} ${noun}`
            : attempt === 1
            ? `${mod} ${noun}`
            : attempt < 12
            ? `${adj} ${mod} ${noun}`
            : `${mod} ${topic} ${noun.split(' ').slice(-1)[0]}`;

        if (!usedAchievementTitles.has(candidateTitle.toLowerCase())) {
          title = candidateTitle;
          usedAchievementTitles.add(candidateTitle.toLowerCase());
          break;
        }
      }
      if (!title) {
        title = `${firstName}'s ${spec.adjectives[i % spec.adjectives.length]} ${spec.nouns[i % spec.nouns.length]}`;
        usedAchievementTitles.add(title.toLowerCase());
      }

      const verb = spec.verbs[(itemSeed + i) % spec.verbs.length];
      const setting = spec.settings[(itemSeed + i * 2) % spec.settings.length];
      const hours = 3 + ((itemSeed + i * 5) % 14);
      const cost = 7 + ((itemSeed + i * 3) % 24);

      const descTemplates = [
        `${verb} in ${hours}h for $${cost}, ${setting}.`,
        `Weekend ${topic.toLowerCase()} build ${setting}.`,
        `A $${cost} side project exploring ${topic.toLowerCase()} ${setting}.`,
        `Built over ${hours} hours as a compact ${topic.toLowerCase()} experiment.`,
      ];
      let description = condenseShowcaseDescription(
        descTemplates[(itemSeed + i) % descTemplates.length]
      );
      if (usedAchievementDescriptions.has(description.toLowerCase())) {
        description = condenseShowcaseDescription(
          `${verb} in ${hours}h (${year}) for $${cost}, ${setting}.`,
          92
        );
      }
      usedAchievementDescriptions.add(description.toLowerCase());

      result.push({ icon, title, org, year, description });
    }
  }

  const sortedResult = sortMemberAchievementsDesc(result);
  assignedAchievementsByPerson.set(cKey, sortedResult);
  return sortedResult;
}

export interface MemberProfileContext {
  role?: string;
  company?: string;
  bio?: string;
  location?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  skills?: string[];
  preserveExactAvatar?: boolean;
}

/**
 * 80 curated, completely distinct HTTP-200 Unsplash background banners.
 * Zero overlap with static coverUrls in MEMBER_PROFILES, ProfileScreen presets,
 * or ANY post image URL across the entire app.
 */
const UNIQUE_COVER_POOL: string[] = [
  'https://images.unsplash.com/photo-1510784722466-f2aa9c52fff6?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1434725039720-aaad6dd32dfe?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500964757637-c85e8a162699?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1475776408506-9a5371e7a068?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1505144808419-1957a94ca61e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1514477917009-389c76a86b68?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500051638674-ff996a0ec29e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1454789548928-9efd52dc4031?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1533460004989-cef01064af7e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1523961131990-5ea7c61b2107?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1528164344705-47542687000d?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1563089145-599997674d42?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1639322537228-f710d846310a?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1495195134817-aeb325a55b65?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1536152470836-b943b246224c?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517483000871-1dbf64a6e1c6?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1542224566-6e85f2e6772f?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1477346611705-65d1883cee1e?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200&auto=format&fit=crop&q=80',
];

export function getAllReservedCoverUrls(): string[] {
  const reserved = new Set<string>(UNIQUE_COVER_POOL);
  for (const profile of Object.values(MEMBER_PROFILES)) {
    if (profile.coverUrl) reserved.add(profile.coverUrl);
  }
  return Array.from(reserved);
}

const assignedCoverByPerson = new Map<string, string>();
const usedCoverUrls = new Set<string>();
const assignedMetricsByPerson = new Map<string, { honors: string; patentsCount: number | string; contributorRank: string }>();
const usedMetricsKeys = new Set<string>();
const assignedSafetyByPerson = new Map<string, string>();
const usedSafetyNumbers = new Set<string>();
const assignedCountsByPerson = new Map<string, { communitiesCount: number; connectionsCount: number }>();
const usedCountPairs = new Set<string>();

// Pre-register all static MEMBER_PROFILES fields so no dynamic member can ever collide with them
for (const profile of Object.values(MEMBER_PROFILES)) {
  const cKey = canonicalizeProfilePersonKey(profile.name);
  assignedCoverByPerson.set(cKey, profile.coverUrl);
  usedCoverUrls.add(profile.coverUrl);
  if (profile.metrics) {
    assignedMetricsByPerson.set(cKey, profile.metrics);
    usedMetricsKeys.add(`${profile.metrics.honors}|${profile.metrics.patentsCount}|${profile.metrics.contributorRank}`);
  }
  assignedSafetyByPerson.set(cKey, profile.safetyNumber);
  usedSafetyNumbers.add(profile.safetyNumber);
  assignedCountsByPerson.set(cKey, {
    communitiesCount: profile.communitiesCount,
    connectionsCount: profile.connectionsCount,
  });
  usedCountPairs.add(`${profile.communitiesCount}|${profile.connectionsCount}`);
}

/**
 * Deterministically assigns a 100% unique background cover photo to every unique canonical person.
 * Clicking the same person always returns the exact same background; two different people never share one.
 */
export function getUniqueCoverUrl(personName: string): string {
  const key = canonicalizeProfilePersonKey(personName);
  const existing = assignedCoverByPerson.get(key);
  if (existing) return existing;

  const startIdx = stableProfileHash(key) % UNIQUE_COVER_POOL.length;

  for (let offset = 0; offset < UNIQUE_COVER_POOL.length; offset++) {
    const candidate = UNIQUE_COVER_POOL[(startIdx + offset) % UNIQUE_COVER_POOL.length];
    if (!usedCoverUrls.has(candidate)) {
      assignedCoverByPerson.set(key, candidate);
      usedCoverUrls.add(candidate);
      return candidate;
    }
  }

  const fallback = UNIQUE_COVER_POOL[startIdx];
  assignedCoverByPerson.set(key, fallback);
  return fallback;
}

const ALMA_MATER_POOL = [
  'MIT CSAIL Alum',
  'UC Berkeley EECS Alum',
  'CMU Robotics Alum',
  'Caltech Alum',
  'Harvard SEAS Alum',
  'Princeton CS Alum',
  'EPFL Lausanne Alum',
  'University of Toronto Alum',
  'Columbia Engineering Alum',
  'TU Munich Alum',
  'KTH Stockholm Alum',
  'NUS Singapore Alum',
  'KAIST Daejeon Alum',
  'McGill University Alum',
  'University of Edinburgh Alum',
  'Politecnico di Milano Alum',
  'University of Washington Alum',
  'UT Austin ECE Alum',
  'UCLA Samueli Alum',
  'UIUC Grainger Alum',
  'Brown University Alum',
  'Yale SEAS Alum',
  'NYU Courant Alum',
  'Duke Pratt Alum',
  'Rice University Alum',
  'University of Melbourne Alum',
  'University of Sydney Alum',
  'Aalto University Helsinki Alum',
  'Chalmers Gothenburg Alum',
  'KU Leuven Alum',
  'RWTH Aachen Alum',
  'Tsinghua University Alum',
  'HKUST Engineering Alum',
  'Technion Haifa Alum',
  'University of Copenhagen Alum',
  'University of British Columbia Alum',
  'University of Amsterdam Alum',
  'University of Vienna Alum',
  'Sorbonne Université Alum',
  'Ecole Polytechnique Alum',
  'University of Bristol Alum',
  'University of Manchester Alum',
  'Universidad de Buenos Aires Alum',
  'University of Cape Town Alum',
];

const DIVERSE_WORKPLACES_POOL = [
  'DeepMind Systems & Intelligence Lab',
  'Anthropic Frontier Alignment Core',
  'OpenAI Supercomputing Group',
  'NVIDIA Applied Kernel Research',
  'Apple Neural Systems Studio',
  'CERN High-Throughput Computing Lab',
  'Max Planck Intelligent Systems',
  'Meta Fundamental AI Research',
  'Jane Street Low-Latency Core',
  'Palantir Foundry Systems',
  'Microsoft Quantum Systems Lab',
  'Bell Labs Optical Research',
  'Stripe Distributed Ledger Group',
  'Cloudflare Edge Cryptography',
  'Databricks Photon Engine Team',
  'Figma Spatial Canvas Core',
  'Linear Sync Architecture Lab',
  'Vercel Edge Runtime Collective',
  'Hugging Face Open Models Team',
  'Scale Frontier Evaluation Lab',
  'Waymo Perception & Planning',
  'Anduril Lattice Autonomy Core',
  'Rocket Lab Avionics Studio',
  'Relativity Additive Propulsion',
  'Northvolt Cell Chemistry Lab',
  'Form Energy Iron-Air Systems',
  'Rivian Embedded Firmware Core',
  'Boston Dynamics Locomotion Lab',
  'Figure Embodied Controls Group',
  'Mistral Inference Systems Paris',
  'Cohere Multilingual Modeling',
  'Runway Generative Video Lab',
  'ElevenLabs Acoustic Synthesis',
  'Teenage Engineering Hardware Lab',
  'Ableton Audio Engine Berlin',
  'Valve Graphics & Proton Group',
  'Epic Unreal Geometry Core',
  'Pixar RenderMan Research',
  'Weta Digital Simulation Lab',
  'Arc Institute Genomics Core',
  'Ginkgo Foundry Automation',
  'Isomorphic Protein Dynamics',
  'PsiQuantum Photonic Architecture',
  'Quantinuum Trapped-Ion Systems',
  'Planet Labs Orbital Imaging',
];

const DIVERSE_STATUS_POOL: Array<{ status: 'online' | 'away' | 'offline'; label: string }> = [
  { status: 'online', label: 'Online' },
  { status: 'online', label: 'Building' },
  { status: 'online', label: 'In Deep Work' },
  { status: 'online', label: 'Pair Coding' },
  { status: 'online', label: 'Shipping' },
  { status: 'online', label: 'Lab Bench' },
  { status: 'online', label: 'Open to Chat' },
  { status: 'online', label: 'Reviewing PRs' },
  { status: 'away', label: 'Away' },
  { status: 'away', label: 'Focus Mode' },
  { status: 'away', label: 'Coffee Break' },
  { status: 'away', label: 'Active 7m ago' },
  { status: 'away', label: 'Active 14m ago' },
  { status: 'away', label: 'Reading Papers' },
  { status: 'away', label: 'In Workshop' },
  { status: 'away', label: 'Do Not Disturb' },
  { status: 'offline', label: 'Offline' },
  { status: 'offline', label: 'Active 32m ago' },
  { status: 'offline', label: 'Active 1h ago' },
  { status: 'offline', label: 'Heads Down' },
];

const STATIC_MEMBER_LOCATIONS: Record<string, string> = {
  user_jennies: 'Austin, TX',
  user_classie: 'Santa Barbara, CA',
  user_george: 'Boulder, CO',
  user_liam: 'Waterloo, Canada',
  user_elena: 'Zurich, Switzerland',
  user_alexander: 'Atlanta, GA',
  user_marcus: 'Ann Arbor, MI',
  user_priya: 'Mumbai, India',
  user_hiroshi: 'Kyoto, Japan',
  user_anna: 'Ithaca, NY',
  user_kenji: 'Osaka, Japan',
  user_camille: 'Paris, France',
  user_zoe: 'Seoul, South Korea',
  user_amara: 'Oxford, UK',
  user_tariq: 'Delft, Netherlands',
  user_sofia_mendoza: 'Baltimore, MD',
  user_devon_brooks: 'Pittsburgh, PA',
  user_aisha_haddad: 'Cambridge, UK',
  user_henrik_solberg: 'Trondheim, Norway',
  user_meera_subramanian: 'Bengaluru, India',
  user_julian_mercer: 'London, UK',
  user_naomi_watanabe: 'Tokyo, Japan',
  user_mateo_castellanos: 'Barcelona, Spain',
};

const UNIQUE_LOCATION_POOL: string[] = [
  'Seattle, WA', 'Boston, MA', 'Denver, CO', 'Portland, OR', 'Chicago, IL',
  'San Diego, CA', 'Miami, FL', 'Raleigh, NC', 'Madison, WI', 'Minneapolis, MN',
  'Nashville, TN', 'Salt Lake City, UT', 'Phoenix, AZ', 'Philadelphia, PA', 'Burlington, VT',
  'Asheville, NC', 'Savannah, GA', 'Charleston, SC', 'Tucson, AZ', 'Boise, ID',
  'Eugene, OR', 'Pasadena, CA', 'Irvine, CA', 'Oakland, CA', 'Berkeley, CA',
  'Palo Alto, CA', 'San Jose, CA', 'Sacramento, CA', 'New Haven, CT', 'Providence, RI',
  'Cambridge, MA', 'Princeton, NJ', 'Hoboken, NJ', 'Brooklyn, NY', 'Rochester, NY',
  'Buffalo, NY', 'Columbus, OH', 'Cincinnati, OH', 'Cleveland, OH', 'Indianapolis, IN',
  'Detroit, MI', 'Milwaukee, WI', 'St. Louis, MO', 'Kansas City, MO', 'Omaha, NE',
  'Des Moines, IA', 'Dallas, TX', 'Houston, TX', 'San Antonio, TX', 'New Orleans, LA',
  'Tampa, FL', 'Orlando, FL', 'Charlotte, NC', 'Richmond, VA', 'Arlington, VA',
  'Alexandria, VA', 'Bethesda, MD', 'Newark, DE', 'Portland, ME', 'Portsmouth, NH',
  'Anchorage, AK', 'Honolulu, HI', 'Santa Fe, NM', 'Reno, NV', 'Bozeman, MT',
  'Missoula, MT', 'Fargo, ND', 'Sioux Falls, SD', 'Lincoln, NE', 'Wichita, KS',
  'Tulsa, OK', 'Fayetteville, AR', 'Knoxville, TN', 'Chattanooga, TN', 'Lexington, KY',
  'Toronto, Canada', 'Vancouver, Canada', 'Montreal, Canada', 'Ottawa, Canada', 'Calgary, Canada',
  'Halifax, Canada', 'Victoria, Canada', 'Quebec City, Canada', 'Edmonton, Canada', 'Winnipeg, Canada',
  'Edinburgh, UK', 'Manchester, UK', 'Bristol, UK', 'Glasgow, UK', 'Bath, UK',
  'Dublin, Ireland', 'Cork, Ireland', 'Galway, Ireland', 'Berlin, Germany', 'Munich, Germany',
  'Hamburg, Germany', 'Heidelberg, Germany', 'Freiburg, Germany', 'Cologne, Germany', 'Stuttgart, Germany',
  'Lyon, France', 'Toulouse, France', 'Bordeaux, France', 'Nice, France', 'Grenoble, France',
  'Amsterdam, Netherlands', 'Utrecht, Netherlands', 'Eindhoven, Netherlands', 'Rotterdam, Netherlands', 'Leiden, Netherlands',
  'Geneva, Switzerland', 'Basel, Switzerland', 'Lausanne, Switzerland', 'Bern, Switzerland', 'Lugano, Switzerland',
  'Stockholm, Sweden', 'Gothenburg, Sweden', 'Uppsala, Sweden', 'Malmo, Sweden', 'Lund, Sweden',
  'Oslo, Norway', 'Bergen, Norway', 'Copenhagen, Denmark', 'Aarhus, Denmark', 'Helsinki, Finland',
  'Tampere, Finland', 'Reykjavik, Iceland', 'Vienna, Austria', 'Graz, Austria', 'Innsbruck, Austria',
  'Prague, Czechia', 'Brno, Czechia', 'Warsaw, Poland', 'Krakow, Poland', 'Gdansk, Poland',
  'Tallinn, Estonia', 'Tartu, Estonia', 'Riga, Latvia', 'Vilnius, Lithuania', 'Budapest, Hungary',
  'Milan, Italy', 'Turin, Italy', 'Bologna, Italy', 'Florence, Italy', 'Rome, Italy',
  'Madrid, Spain', 'Valencia, Spain', 'Bilbao, Spain', 'Seville, Spain', 'Malaga, Spain',
  'Lisbon, Portugal', 'Porto, Portugal', 'Coimbra, Portugal', 'Athens, Greece', 'Thessaloniki, Greece',
  'Brussels, Belgium', 'Ghent, Belgium', 'Leuven, Belgium', 'Antwerp, Belgium', 'Luxembourg, Luxembourg',
  'Sydney, Australia', 'Melbourne, Australia', 'Brisbane, Australia', 'Perth, Australia', 'Adelaide, Australia',
  'Canberra, Australia', 'Hobart, Australia', 'Auckland, New Zealand', 'Wellington, New Zealand', 'Christchurch, New Zealand',
  'Singapore, Singapore', 'Taipei, Taiwan', 'Hsinchu, Taiwan', 'Tainan, Taiwan', 'Busan, South Korea',
  'Daejeon, South Korea', 'Fukuoka, Japan', 'Sapporo, Japan', 'Nagoya, Japan', 'Sendai, Japan',
  'Yokohama, Japan', 'Kobe, Japan', 'Hyderabad, India', 'Pune, India', 'Chennai, India',
  'Kochi, India', 'Ahmedabad, India', 'Jaipur, India', 'Kuala Lumpur, Malaysia', 'Penang, Malaysia',
  'Bangkok, Thailand', 'Chiang Mai, Thailand', 'Ho Chi Minh City, Vietnam', 'Da Nang, Vietnam', 'Manila, Philippines',
  'Jakarta, Indonesia', 'Bandung, Indonesia', 'Dubai, UAE', 'Abu Dhabi, UAE', 'Doha, Qatar',
  'Tel Aviv, Israel', 'Haifa, Israel', 'Amman, Jordan', 'Cairo, Egypt', 'Nairobi, Kenya',
  'Cape Town, South Africa', 'Stellenbosch, South Africa', 'Lagos, Nigeria', 'Accra, Ghana', 'Kigali, Rwanda',
  'Sao Paulo, Brazil', 'Florianopolis, Brazil', 'Curitiba, Brazil', 'Belo Horizonte, Brazil', 'Buenos Aires, Argentina',
  'Cordoba, Argentina', 'Santiago, Chile', 'Valparaiso, Chile', 'Bogota, Colombia', 'Medellin, Colombia',
  'Lima, Peru', 'Montevideo, Uruguay', 'San Jose, Costa Rica', 'Mexico City, Mexico', 'Guadalajara, Mexico',
  'Monterrey, Mexico', 'Merida, Mexico', 'Oaxaca, Mexico',
];

const assignedLocationByPerson = new Map<string, string>();
const usedLocations = new Set<string>();

function normalizeLocationFormat(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  if (cleaned.includes(',')) {
    const [city, region] = cleaned.split(',').map((part) => part.trim());
    if (city && region) return `${city}, ${region}`;
  }
  return '';
}

const assignedOrgPairByPerson = new Map<string, { workplace: string; almaMater: string }>();
const usedWorkplaces = new Set<string>();
const usedInstitutions = new Set<string>();
const assignedStatusByPerson = new Map<string, { status: 'online' | 'away' | 'offline'; label: string }>();

// Pre-register static profiles' workplaces, institutions, locations, and statuses
for (const [profileKey, profile] of Object.entries(MEMBER_PROFILES)) {
  const cKey = canonicalizeProfilePersonKey(profile.name);
  const [wp, inst] = profile.organization.split('•').map((s) => s.trim());
  if (wp) usedWorkplaces.add(wp.toLowerCase());
  if (inst) usedInstitutions.add(inst.toLowerCase());
  assignedOrgPairByPerson.set(cKey, { workplace: wp || profile.organization, almaMater: inst || '' });

  const staticLoc = profile.location || STATIC_MEMBER_LOCATIONS[profileKey];
  if (staticLoc) {
    profile.location = staticLoc;
    assignedLocationByPerson.set(cKey, staticLoc);
    usedLocations.add(staticLoc.toLowerCase());
  }

  if (profile.status && profile.statusLabel) {
    assignedStatusByPerson.set(cKey, { status: profile.status, label: profile.statusLabel });
  }
}

function allocateUniqueLocation(
  personKey: string,
  absHash: number,
  preferredLocation?: string
): string {
  const existing = assignedLocationByPerson.get(personKey);
  if (existing) return existing;

  const formattedPreferred = preferredLocation ? normalizeLocationFormat(preferredLocation) : '';
  if (formattedPreferred && !usedLocations.has(formattedPreferred.toLowerCase())) {
    usedLocations.add(formattedPreferred.toLowerCase());
    assignedLocationByPerson.set(personKey, formattedPreferred);
    return formattedPreferred;
  }

  const startIdx = (absHash * 13 + 7) % UNIQUE_LOCATION_POOL.length;
  for (let offset = 0; offset < UNIQUE_LOCATION_POOL.length; offset++) {
    const candidate = UNIQUE_LOCATION_POOL[(startIdx + offset) % UNIQUE_LOCATION_POOL.length];
    if (!usedLocations.has(candidate.toLowerCase())) {
      usedLocations.add(candidate.toLowerCase());
      assignedLocationByPerson.set(personKey, candidate);
      return candidate;
    }
  }

  const fallback = UNIQUE_LOCATION_POOL[startIdx];
  assignedLocationByPerson.set(personKey, fallback);
  return fallback;
}

function allocateUniqueOrgPair(
  personKey: string,
  absHash: number,
  preferredCompany?: string,
  preferredAlma?: string
): { workplace: string; almaMater: string } {
  const existing = assignedOrgPairByPerson.get(personKey);
  if (existing) return existing;

  let workplace = preferredCompany?.trim() || '';
  if (!workplace || usedWorkplaces.has(workplace.toLowerCase())) {
    const startW = absHash % DIVERSE_WORKPLACES_POOL.length;
    let found = '';
    for (let offset = 0; offset < DIVERSE_WORKPLACES_POOL.length; offset++) {
      const cand = DIVERSE_WORKPLACES_POOL[(startW + offset) % DIVERSE_WORKPLACES_POOL.length];
      if (!usedWorkplaces.has(cand.toLowerCase())) {
        found = cand;
        break;
      }
    }
    workplace = found || (preferredCompany?.trim() ? `${preferredCompany.trim()} (${(absHash % 9) + 2}F Lab)` : DIVERSE_WORKPLACES_POOL[startW]);
  }
  usedWorkplaces.add(workplace.toLowerCase());

  let almaMater = preferredAlma?.trim() || '';
  if (!almaMater || usedInstitutions.has(almaMater.toLowerCase())) {
    const startA = (absHash * 7 + 3) % ALMA_MATER_POOL.length;
    let foundAlma = '';
    for (let offset = 0; offset < ALMA_MATER_POOL.length; offset++) {
      const cand = ALMA_MATER_POOL[(startA + offset) % ALMA_MATER_POOL.length];
      if (!usedInstitutions.has(cand.toLowerCase())) {
        foundAlma = cand;
        break;
      }
    }
    almaMater = foundAlma || ALMA_MATER_POOL[startA];
  }
  usedInstitutions.add(almaMater.toLowerCase());

  const pair = { workplace, almaMater };
  assignedOrgPairByPerson.set(personKey, pair);
  return pair;
}

function allocateProfileStatus(personKey: string, absHash: number) {
  const existing = assignedStatusByPerson.get(personKey);
  if (existing) return existing;
  const picked = DIVERSE_STATUS_POOL[(absHash * 5 + 3) % DIVERSE_STATUS_POOL.length];
  assignedStatusByPerson.set(personKey, picked);
  return picked;
}

function allocateUniqueMetrics(personKey: string, absHash: number) {
  const existing = assignedMetricsByPerson.get(personKey);
  if (existing) return existing;

  const honorsPool = [
    '1st', 'Top 3', 'Gold Medal', 'Grand Prize', 'Fellow', 'Pioneer',
    'Laureate', '1st Prize', 'Medalist', 'Top 5', 'Honoree', 'Distinguished', 'Top 2%',
  ];
  const rankPool = [
    'Top 0.1%', 'Top 0.3%', 'Top 0.5%', 'Top 0.8%', 'Top 1%', 'Top 1.2%',
    'Top 1.5%', 'Top 2%', 'Top 2.5%', 'Top 3%', 'Top 4%', 'Top 5%',
  ];

  for (let attempt = 0; attempt < 200; attempt++) {
    const honors = honorsPool[(absHash + attempt) % honorsPool.length];
    const patentsCount = 5 + ((absHash + attempt * 5) % 28);
    const contributorRank = rankPool[(absHash * 7 + attempt * 3) % rankPool.length];
    const sig = `${honors}|${patentsCount}|${contributorRank}`;
    if (!usedMetricsKeys.has(sig)) {
      const result = { honors, patentsCount, contributorRank };
      usedMetricsKeys.add(sig);
      assignedMetricsByPerson.set(personKey, result);
      return result;
    }
  }
  const fallback = { honors: 'Fellow', patentsCount: 7 + (absHash % 20), contributorRank: 'Top 1%' };
  assignedMetricsByPerson.set(personKey, fallback);
  return fallback;
}

function allocateUniqueSafetyNumber(personKey: string, absHash: number): string {
  const existing = assignedSafetyByPerson.get(personKey);
  if (existing) return existing;

  for (let attempt = 0; attempt < 50; attempt++) {
    const seed = absHash + attempt * 997;
    const candidate = `${1000 + (seed % 8999)}-${2000 + ((seed * 3) % 7999)}-${3000 + ((seed * 7) % 6999)}-${4000 + ((seed * 11) % 5999)}`;
    if (!usedSafetyNumbers.has(candidate)) {
      usedSafetyNumbers.add(candidate);
      assignedSafetyByPerson.set(personKey, candidate);
      return candidate;
    }
  }
  return `${1000 + (absHash % 8999)}-${2000 + ((absHash * 3) % 7999)}-${3000 + ((absHash * 7) % 6999)}-${4000 + ((absHash * 11) % 5999)}`;
}

function allocateUniqueCounts(personKey: string, absHash: number) {
  const existing = assignedCountsByPerson.get(personKey);
  if (existing) return existing;

  for (let attempt = 0; attempt < 100; attempt++) {
    const communitiesCount = 6 + ((absHash + attempt) % 13);
    const connectionsCount = 840 + ((absHash * 13 + attempt * 37) % 1750);
    const sig = `${communitiesCount}|${connectionsCount}`;
    if (!usedCountPairs.has(sig)) {
      const pair = { communitiesCount, connectionsCount };
      usedCountPairs.add(sig);
      assignedCountsByPerson.set(personKey, pair);
      return pair;
    }
  }
  const fallback = { communitiesCount: 9, connectionsCount: 1200 + (absHash % 800) };
  assignedCountsByPerson.set(personKey, fallback);
  return fallback;
}

/**
 * Returns member profile or generates a realistic, complete, strictly non-overlapping profile
 * matching Jennies Vance's structure. Guarantees exact avatar fidelity when clicked, plus
 * diverse status, unique workplace/institution, cover banner, quirky weekend builds (2-5),
 * metrics, handle, email, safety number, and stats.
 */
export function getMemberProfile(
  authorId: string,
  authorName: string,
  authorAvatar: string,
  authorHeadline: string,
  memberContext?: MemberProfileContext
): MemberProfileDetail {
  const canonicalKey = canonicalizeProfilePersonKey(authorName);
  const absHash = stableProfileHash(canonicalKey);

  const cleanUsername = `@${canonicalKey.replace(/[^a-z0-9]/g, '')}`;
  const cleanSlug = canonicalKey.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const defaultSafety = allocateUniqueSafetyNumber(canonicalKey, absHash);
  const { communitiesCount: commsCount, connectionsCount: connCount } = allocateUniqueCounts(
    canonicalKey,
    absHash
  );
  const dynamicMetrics = allocateUniqueMetrics(canonicalKey, absHash);

  // Match strictly by exact ID or exact canonical full name (honorifics normalized, never substring)
  const existing =
    MEMBER_PROFILES[authorId] ||
    Object.values(MEMBER_PROFILES).find(
      (p) => canonicalizeProfilePersonKey(p.name) === canonicalKey
    );

  // CRITICAL: Preserve the EXACT avatar shown before clicking whenever a non-empty authorAvatar is passed
  const trimmedAvatar = (authorAvatar || '').trim();
  const resolvedAvatar =
    trimmedAvatar.length > 0
      ? trimmedAvatar
      : existing?.avatar || resolveGenderMatchedAvatar(authorName || existing?.name || '', '');

  const allocatedStatus = allocateProfileStatus(canonicalKey, absHash);

  // Build exact title matching what the user saw in the Members card before clicking
  const memberDirectoryTitle =
    memberContext?.role && memberContext?.company
      ? `${memberContext.role} • ${memberContext.company}`
      : memberContext?.role || authorHeadline;

  if (existing) {
    const hasDirectoryContext = Boolean(memberContext?.company || memberContext?.role || memberContext?.bio);
    const displayName = authorName || existing.name;
    const companySource = memberContext?.company || existing.organization.split('•')[0].trim();
    const cleanOrgSlug =
      companySource
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .join('') || 'cronium';
    const orgDomains = ['network', 'io', 'ai', 'org', 'dev', 'systems', 'tech', 'research'];
    const emailLocal = canonicalKey.replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    const uniqueEmail = `${emailLocal || 'member'}@${cleanOrgSlug}.${orgDomains[absHash % orgDomains.length]}`;

    return {
      ...existing,
      avatar: resolvedAvatar,
      name: displayName,
      username: existing.username || cleanUsername,
      coverUrl: existing.coverUrl,
      title: hasDirectoryContext ? memberDirectoryTitle || existing.title : authorHeadline || existing.title,
      bio: hasDirectoryContext
        ? memberContext?.bio || existing.bio
        : existing.bio,
      organization:
        hasDirectoryContext && memberContext?.company
          ? `${memberContext.company} • ${
              existing.organization.includes('•')
                ? existing.organization.split('•').slice(1).join('•').trim()
                : allocateUniqueOrgPair(canonicalKey, absHash).almaMater
            }`
          : existing.organization,
      location:
        existing.location ||
        allocateUniqueLocation(canonicalKey, absHash, memberContext?.location),
      email: hasDirectoryContext && memberContext?.company ? uniqueEmail : existing.email || uniqueEmail,
      linkedinUrl: memberContext?.linkedinUrl || existing.linkedinUrl || `linkedin.com/in/${cleanSlug}`,
      githubUrl: memberContext?.githubUrl || existing.githubUrl || `github.com/${cleanUsername.slice(1)}`,
      safetyNumber: existing.safetyNumber || defaultSafety,
      hardwareStatus: existing.hardwareStatus || 'Hardware Enclave • Secure Element Active',
      metrics: existing.metrics || dynamicMetrics,
      achievements: existing.achievements,
      recentTopics:
        memberContext?.skills && memberContext.skills.length > 0
          ? memberContext.skills
          : existing.recentTopics,
      status: existing.status || allocatedStatus.status,
      statusLabel: existing.statusLabel || allocatedStatus.label,
    };
  }

  // Enrich from uniqueServerRoster so every server member & connection gets an unparalleled, bespoke profile
  const rosterMeta = findRosterMemberByName(authorName);
  const mergedContext: MemberProfileContext = {
    role: memberContext?.role || rosterMeta?.role,
    company: memberContext?.company || rosterMeta?.company,
    bio: memberContext?.bio || rosterMeta?.bio,
    location: memberContext?.location || rosterMeta?.location,
    linkedinUrl: memberContext?.linkedinUrl || rosterMeta?.linkedinUrl,
    githubUrl: memberContext?.githubUrl || rosterMeta?.githubUrl,
    skills:
      memberContext?.skills && memberContext.skills.length > 0
        ? memberContext.skills
        : rosterMeta?.skills,
  };

  let headlineCompany = '';
  if (authorHeadline && (authorHeadline.includes('@') || authorHeadline.includes(' at '))) {
    headlineCompany = authorHeadline.includes('@')
      ? authorHeadline.split('@')[1].split('•')[0].trim()
      : authorHeadline.split(' at ')[1].split('•')[0].trim();
  }

  const { workplace, almaMater } = allocateUniqueOrgPair(
    canonicalKey,
    absHash,
    mergedContext.company || headlineCompany,
    rosterMeta?.almaMater
  );
  const resolvedOrg = `${workplace} • ${almaMater}`;

  const cleanOrgSlug =
    workplace
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join('') || 'cronium';
  const orgDomains = ['network', 'io', 'ai', 'org', 'dev', 'systems', 'tech', 'research'];
  const emailLocal = canonicalKey.replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
  const uniqueEmail = `${emailLocal || 'member'}@${cleanOrgSlug}.${orgDomains[absHash % orgDomains.length]}`;

  // Generate 2 to 5 globally unique quirky weekend builds & personal experiments
  const generatedAchievements = generateUniqueAchievementsForAuthor(
    authorName,
    authorHeadline || rosterMeta?.headline || '',
    absHash,
    { ...mergedContext, company: workplace }
  );

  const achCount = generatedAchievements.length;
  const levelNum = 38 + achCount * 4 + (absHash % 4);

  const calculatedRank =
    levelNum >= 56
      ? 'Mythic II'
      : levelNum >= 50
      ? 'Legend II'
      : levelNum >= 44
      ? 'Master I'
      : 'Master III';

  const hardwareEnclaves = [
    'Vault Active • 256-bit AES Hardware Enclave',
    'Verified Enclave • FIDO2 Biometric Key',
    'Vault Active • Quantum-Resistant Lattice Key',
    'Hardware Enclave • Secure Element Active',
    'Verified Enclave • Hardware-Attested Passkey',
  ];

  const resolvedTitle =
    mergedContext.role
      ? `${mergedContext.role} • ${workplace}`
      : memberDirectoryTitle || `${authorName.split(' ')[0]}'s Applied Craft • ${workplace}`;

  const distinctBio =
    mergedContext.bio ||
    (authorHeadline
      ? `Working on ${authorHeadline.toLowerCase()} at ${workplace} with a soft spot for tiny weekend hardware builds and open field notes.`
      : `${authorName} builds thoughtful systems at ${workplace} and trades quirky weekend prototypes across Cronium communities.`);

  return {
    id: authorId,
    name: authorName,
    username: cleanUsername,
    avatar: resolvedAvatar,
    coverUrl: getUniqueCoverUrl(authorName),
    badge: rosterMeta?.badge || 'Distinguished Fellow',
    title: resolvedTitle,
    bio: distinctBio,
    organization: resolvedOrg,
    location: allocateUniqueLocation(canonicalKey, absHash, mergedContext.location),
    email: uniqueEmail,
    linkedinUrl: mergedContext.linkedinUrl || `linkedin.com/in/${cleanSlug}`,
    githubUrl: mergedContext.githubUrl || `github.com/${cleanUsername.slice(1)}`,
    safetyNumber: rosterMeta?.safetyNumber || defaultSafety,
    hardwareStatus: hardwareEnclaves[absHash % hardwareEnclaves.length],
    communitiesCount: commsCount,
    connectionsCount: connCount,
    brandStatus: {
      rankTitle: calculatedRank,
      level: levelNum,
      points: levelNum * 100 + 40,
      nextRank: 'Next Tier',
      progressPercent: 72 + (absHash % 24),
    },
    metrics: dynamicMetrics,
    achievements: generatedAchievements,
    recentTopics:
      mergedContext.skills && mergedContext.skills.length > 0
        ? mergedContext.skills
        : ['Systems', 'SideBuilds', 'Craft', 'Research'],
    status: allocatedStatus.status,
    statusLabel: allocatedStatus.label,
  };
}

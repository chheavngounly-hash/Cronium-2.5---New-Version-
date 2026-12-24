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
import { allocateUniqueBioForPerson, registerReservedBio } from './uniqueProfileBios';
import profileCoverSkyscrapers from '../assets/images/profile_cover_skyscrapers_1795793589966.jpg';
import coverDolomitesAlpenglow from '../assets/images/cover_dolomites_alpenglow_1798066851088.jpg';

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
    coverUrl: coverDolomitesAlpenglow,
    badge: 'Founding Member',
    title: 'Head of AI Product & Systems Architecture • Founder',
    bio: 'Product architect & systems researcher building zero-knowledge mesh messaging, autonomous agents, and resilient everyday AI tools.',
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
        title: 'Best Fast & Private Sync Award',
        org: 'Global Tech Forum · Private Messaging',
        year: '2025',
        description: 'Built an instant sync tool that keeps group chats fast and completely private.',
      },
      {
        icon: '🌟',
        title: 'Top 35 Young Innovators Honoree',
        org: 'Tech Review · Helpful AI & Privacy',
        year: '2024',
        description: 'Named among 35 creators making everyday messaging safer and easier to use.',
      },
      {
        icon: '🌿',
        title: 'Self-Watering Balcony Herb Box',
        org: 'Weekend Home Project',
        year: '2023',
        description: 'Made a simple smart planter that waters balcony herbs automatically each day.',
      },
      {
        icon: '☕',
        title: 'Neighborhood Café Outlet Map',
        org: 'Personal Side Project',
        year: '2022',
        description: 'Mapped 28 local cafés by power outlets, Wi-Fi quality, and cozy seating.',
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
    bio: 'Leading remote product teams with deep empathy while championing outdoor syncs, cognitive wellness, and ethical everyday AI tools.',
    organization: 'World Changers Studio • UC Santa Barbara Alum',
    email: 'classie.willey@worldchangers.ai',
    safetyNumber: '7192-3341-9012-4412',
    hardwareStatus: 'Verified Enclave • Hardware Key Paired',
    communitiesCount: 19,
    connectionsCount: 1247,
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
        title: 'Most Innovative Product Leader',
        org: 'Fast Company · Healthy Remote Teams',
        year: '2025',
        description: 'Honored for creating calmer, wellness-first team habits used by 40+ studios.',
      },
      {
        icon: '🎖️',
        title: '30 Under 30 — Everyday Tech',
        org: 'Forbes · World Changers Studio',
        year: '2024',
        description: 'Recognized for friendly team tools helping over 1M people collaborate smoothly.',
      },
      {
        icon: '🪴',
        title: 'Sunlight Desk Stretch Chime',
        org: 'Weekend Home Project',
        year: '2023',
        description: 'Made a desk pebble that chimes softly when afternoon sun hits so I take a break.',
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
    bio: 'Building resilient cloud storage clusters by day while summiting rugged Sierra passes and tracking bright summer meteor showers outdoors.',
    organization: 'TensorCloud Infrastructure • University of Colorado Boulder Alum',
    email: 'george.allan@tensorcloud.io',
    safetyNumber: '5512-8901-2344-1290',
    hardwareStatus: 'Vault Active • FIDO2 Biometric Key',
    communitiesCount: 27,
    connectionsCount: 1893,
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
        title: 'Best Reliable Cloud Storage Award',
        org: 'Cloud Builders Forum · TensorCloud',
        year: '2025',
        description: 'Honored for making cloud backups faster and more dependable across regions.',
      },
      {
        icon: '⛰️',
        title: 'Mountain Camp Cooking Timer',
        org: 'Weekend Trail Project',
        year: '2024',
        description: 'Built a pocket camp timer that adjusts pasta cooking times for high-altitude hikes.',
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
    bio: 'Obsessed with ergonomic mechanical keyboards, cache-line tuning, and small-batch home roasting of bright natural Ethiopian coffees.',
    organization: 'Low-Latency Engine Labs • University of Waterloo Alum',
    email: 'liam.chen@enginelabs.dev',
    safetyNumber: '9921-4412-8871-3310',
    hardwareStatus: 'Hardware Enclave • Secure Element Active',
    communitiesCount: 8,
    connectionsCount: 1624,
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
        title: 'Top Speed & Performance Prize',
        org: 'Builder Summit · Engine Labs',
        year: '2025',
        description: 'Won top honors for a messaging engine that keeps live updates feeling instant.',
      },
      {
        icon: '⭐',
        title: 'Open Source Community Award',
        org: 'GitHub Stars · Open Tools',
        year: '2024',
        description: 'Maintains a popular open toolkit loved by 19,000+ builders and 400 teams.',
      },
      {
        icon: '⌨️',
        title: 'Handmade Walnut Shortcut Pad',
        org: 'Weekend Woodshop Build',
        year: '2023',
        description: 'Crafted a cozy walnut keypad that opens favorite apps and dims my desk lamp.',
      },
      {
        icon: '☕',
        title: 'Home Coffee Roast Sound Alert',
        org: 'Kitchen Side Project',
        year: '2022',
        description: 'Made a small sound alert that chimes right when home-roasted coffee beans pop.',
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
    bio: 'Designing bio-inspired silicon for brain-computer interfaces while baking crusty wild sourdough and enjoying slow weekend mornings.',
    organization: 'Quantum Neuromorphic Lab • ETH Zürich Alum',
    email: 'elena.rostova@cronium.network',
    safetyNumber: '3129-8472-1092-7714',
    hardwareStatus: 'Vault Active • Quantum-Resistant Handshake',
    communitiesCount: 23,
    connectionsCount: 1548,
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
        title: 'Best Low-Power Smart Chip Award',
        org: 'Hardware Design Forum · Brain Tech Lab',
        year: '2025',
        description: 'Recognized for a tiny brain-inspired chip that uses far less battery power.',
      },
      {
        icon: '🎓',
        title: 'European Innovation Grant Fellow',
        org: 'European Research Council · Zurich',
        year: '2024',
        description: 'Awarded a fellowship to make gentle, responsive helpers for prosthetic limbs.',
      },
      {
        icon: '🍞',
        title: 'Cozy Sourdough Warmth Box',
        org: 'Weekend Kitchen Build',
        year: '2023',
        description: 'Turned a picnic cooler into a steady warm box so winter rye loaves rise evenly.',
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
    bio: 'Mentoring hardware robotics builders and exploring safe human-robot teamwork using responsive tactile and multi-modal edge sensors.',
    organization: 'Palo Alto Robotics Collective • Georgia Tech Alum',
    email: 'alexander.patrick@stanford-robotics.org',
    safetyNumber: '4481-2290-7711-3829',
    hardwareStatus: 'Verified Enclave • Hardware Key Paired',
    communitiesCount: 14,
    connectionsCount: 2186,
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
        title: 'Gentle Robotics Design Finalist',
        org: 'Global Robotics Society · Stanford Lab',
        year: '2025',
        description: 'Honored for soft touch sensors that help robots hand objects safely to people.',
      },
      {
        icon: '🤖',
        title: 'Cardboard Note-Carrying Desk Bot',
        org: 'Weekend Workshop Project',
        year: '2024',
        description: 'Built a playful cardboard mini-bot that carries sticky notes across study desks.',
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
    bio: 'Pioneering asynchronous zero-copy network compilers and formal protocol verification for ultra-reliable decentralized mesh networks.',
    organization: 'Decentralized Protocol Core • University of Michigan Alum',
    email: 'marcus.vance@mit-csail.org',
    safetyNumber: '8839-1029-4481-9920',
    hardwareStatus: 'Vault Active • 256-bit AES Hardware Key',
    communitiesCount: 30,
    connectionsCount: 2459,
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
        title: 'Best Resilient Network Award',
        org: 'Connected Systems Summit',
        year: '2025',
        description: 'Honored for keeping group networks steady and safe even when connections drop.',
      },
      {
        icon: '🏅',
        title: 'Open Tooling Excellence Award',
        org: 'Global Builders Guild · Core Team',
        year: '2024',
        description: 'Created a free reliability toolkit now helping 300+ community servers stay smooth.',
      },
      {
        icon: '🕰️',
        title: 'Vintage Train Departure Board',
        org: 'Weekend Flea-Market Project',
        year: '2023',
        description: 'Restored an old flip-tile sign that clicks softly when the next train is 4 mins away.',
      },
      {
        icon: '📻',
        title: 'Midnight Shortwave Radio Recorder',
        org: 'Late-Night Hobby Project',
        year: '2022',
        description: 'Built a simple radio recorder that captures late-night broadcasts automatically.',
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
    bio: 'Designing decentralized autonomous solar-battery microgrids for resilient local power while tending vibrant neighborhood urban gardens.',
    organization: 'SunGrid Micro-Energy Collective • IIT Bombay Alum',
    email: 'priya.patel@cleantech-grid.org',
    safetyNumber: '1192-4820-9938-2211',
    hardwareStatus: 'Vault Active • Secure Element Paired',
    communitiesCount: 11,
    connectionsCount: 1714,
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
        title: 'Clean Community Power Award',
        org: 'Clean Energy Society · SunGrid',
        year: '2025',
        description: 'Honored for shared solar power grids keeping 14 rural clinics running smoothly.',
      },
      {
        icon: '🌍',
        title: 'UN Young Climate Leader Award',
        org: 'United Nations Environment Program',
        year: '2024',
        description: 'Recognized for open solar battery tools helping towns cut backup fuel use by 78%.',
      },
      {
        icon: '⚡',
        title: 'Global Clean Energy 100 Pioneer',
        org: 'CleanTech Group · SunGrid Collective',
        year: '2023',
        description: 'Featured for storm-ready neighborhood battery packs built for coastal towns.',
      },
      {
        icon: '☀️',
        title: 'Solar Balcony Birdbath Fountain',
        org: 'Weekend Patio Project',
        year: '2022',
        description: 'Paired a mini solar panel with a quiet pump so local birds get fresh water daily.',
      },
      {
        icon: '🍅',
        title: 'Garden Compost Warmth Alert',
        org: 'Community Garden Project',
        year: '2021',
        description: 'Added a simple heat sensor that texts our garden group when compost needs turning.',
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
    bio: 'Investigating topological superconducting qubits and cosmic-ray noise suppression inside ultra-cold deep cryogenic space laboratories.',
    organization: 'JAXA Quantum Aeronautics Lab • Kyoto University Alum',
    email: 'hiroshi.tanaka@jaxa.quantum.jp',
    safetyNumber: '7721-9940-1123-5582',
    hardwareStatus: 'Vault Active • Quantum-Resistant Lattice Key',
    communitiesCount: 26,
    connectionsCount: 2943,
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
        title: 'Nishina Prize for Physics',
        org: 'Nishina Foundation · Tokyo',
        year: '2025',
        description: 'Awarded Japan’s top physics honor for protecting delicate space sensors from interference.',
      },
      {
        icon: '🚀',
        title: 'JAXA Space Research Medal',
        org: 'Japan Aerospace Agency',
        year: '2024',
        description: 'Honored for designing super-cold protective shields flown on space missions.',
      },
      {
        icon: '🔭',
        title: 'Pocket Milky Way Camera Mount',
        org: 'Weekend Stargazing Build',
        year: '2023',
        description: 'Made a small hinged camera mount to snap crisp Milky Way photos from rooftops.',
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
    bio: 'Specializing in agent orchestration, fast diffusion models, and edge inference tuning while mentoring curious builders across Cronium.',
    organization: 'Cerebras Systems Architecture Core • Cornell University Alum',
    email: 'anna.san@cerebras.systems',
    safetyNumber: '3321-9984-7712-4401',
    hardwareStatus: 'Vault Active • FIDO2 Hardware Key',
    communitiesCount: 7,
    connectionsCount: 2864,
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
        title: 'Supercomputing Innovation Finalist',
        org: 'Global Computing Summit · Cerebras',
        year: '2025',
        description: 'Honored for helping large creative AI tools train much faster on giant chips.',
      },
      {
        icon: '🎖️',
        title: 'Featured Speaker — Fast AI Chips',
        org: 'AI Systems Conference',
        year: '2024',
        description: 'Selected in the top 1% of talks for making AI responses feel nearly instantaneous.',
      },
      {
        icon: '🎨',
        title: 'Trail Map Postcard Sketcher',
        org: 'Weekend Creative Project',
        year: '2023',
        description: 'Made a fun tool that turns weekend hike routes into minimalist drawn postcards.',
      },
      {
        icon: '💡',
        title: 'Live Sunset Desk Glow Lamp',
        org: 'Sunday Home Project',
        year: '2022',
        description: 'Built a cozy desk lamp that matches real local sky colors from noon to sunset.',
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
    bio: 'Designing next-generation Xenon Hall-effect plasma thrusters and autonomous deep-space guidance software for upcoming lunar missions.',
    organization: 'Orbital Dynamics Studio • Purdue Aeronautics Alum',
    email: 'kenji.takahashi@deepspace.aero',
    safetyNumber: '9912-3012-7721-4450',
    hardwareStatus: 'Vault Active • FIDO2 Biometric Key',
    communitiesCount: 17,
    connectionsCount: 1517,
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
        title: 'Space Propulsion Award Nominee',
        org: 'Aerospace & Flight Institute',
        year: '2025',
        description: 'Nominated for helping deep-space engines run smoothly for over 18,000 hours.',
      },
      {
        icon: '🏆',
        title: 'Best Space Navigation Project',
        org: 'Orbital Dynamics Studio',
        year: '2024',
        description: 'Awarded top honors for smart flight paths guiding small spacecraft toward the Moon.',
      },
      {
        icon: '🛰️',
        title: 'Space Station Desk Pointer',
        org: 'Weekend Hobby Sculpture',
        year: '2023',
        description: 'Built a brass desk arrow that quietly points up whenever the Space Station passes.',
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
    communitiesCount: 29,
    connectionsCount: 1152,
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
        title: 'Audio Society Fellowship Award',
        org: 'Audio Society Europe · Paris Labs',
        year: '2025',
        description: 'Honored for lifelike 3D sound tools now used in concert halls across Europe.',
      },
      {
        icon: '🎧',
        title: 'Paris Metro Echo Sound Pack',
        org: 'Weekend Sound Recording',
        year: '2024',
        description: 'Recorded crisp echo effects in six quiet Paris tunnels at dawn for indie musicians.',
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
    bio: 'Crafting fluid zero-latency micro-interactions, calm editorial typography, and tactile visual feedback for shared spatial workspaces.',
    organization: 'Interaction Science Institute • Seoul National University Alum',
    email: 'zoe.kim@interaction.design',
    safetyNumber: '6612-4412-8819-0012',
    hardwareStatus: 'Hardware Enclave • Secure Element Active',
    communitiesCount: 13,
    connectionsCount: 1426,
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
        title: 'Red Dot Best of the Best — Design',
        org: 'Red Dot Award · Interaction Studio',
        year: '2025',
        description: 'Won top global design honors for a shared canvas with natural, lifelike touch feel.',
      },
      {
        icon: '🎖️',
        title: 'Top Design Craft Mention',
        org: 'Human-Centered Design Forum',
        year: '2024',
        description: 'Recognized for research on making creative apps feel snappy and effortless to use.',
      },
      {
        icon: '🎨',
        title: 'Street Neon Color Picker App',
        org: 'Weekend Photo Walk App',
        year: '2023',
        description: 'Built a fun camera app that turns vintage Seoul storefront signs into color palettes.',
      },
      {
        icon: '✨',
        title: 'Bouncy Paper Sticky Notes',
        org: 'Sunday Creative Toy',
        year: '2022',
        description: 'Made playful screen notes that wobble like real paper and fold away when done.',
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
    bio: 'Merging synthetic biology with distributed edge computing systems to accelerate accessible, personalized genomic care for clinics.',
    organization: 'Pan-African Genomics Consortium • University of Oxford Alum',
    email: 'amara.okafor@genomics.org',
    safetyNumber: '7821-3312-9981-4412',
    hardwareStatus: 'Vault Active • Hardware Key Paired',
    communitiesCount: 21,
    connectionsCount: 1729,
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
        title: 'Biotech Rising Star Honoree',
        org: 'Nature · Pan-African Health Network',
        year: '2025',
        description: 'Celebrated for faster local health testing tools helping regional clinics diagnose quicker.',
      },
      {
        icon: '🏅',
        title: 'Wellcome Early-Career Health Award',
        org: 'Wellcome Trust · Oxford Alumni',
        year: '2024',
        description: 'Received a grant to build open medical reference guides tailored to African communities.',
      },
      {
        icon: '🔬',
        title: 'Phone-Clip Pond Microscope',
        org: 'Weekend Family Project',
        year: '2023',
        description: 'Clipped a tiny glass bead over my phone lens to film backyard pond life with my niece.',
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
    bio: 'Architecting zero-emission autonomous transit grids and resilient sensor-mesh networks for cleaner, calmer modern sovereign cities.',
    organization: 'Future Cities Transit Lab • TU Delft Alum',
    email: 'tariq.almansoor@futurecities.ae',
    safetyNumber: '5512-9901-2244-1102',
    hardwareStatus: 'Vault Active • FIDO2 Hardware Key',
    communitiesCount: 6,
    connectionsCount: 1495,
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
        title: 'World Smart City Transit Winner',
        org: 'Smart City Expo · Future Transit Lab',
        year: '2025',
        description: 'Won top mobility honors for clean electric shuttles that cut downtown waits by 34%.',
      },
      {
        icon: '🚦',
        title: 'Green-Light Bike Pace Strip',
        org: 'Weekend Cycling Project',
        year: '2024',
        description: 'Built a handlebar light bar that helps riders pace downtown blocks to catch green lights.',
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
    bio: 'Pioneering diffusion-based de novo enzyme engineering and closed-loop robotic wet-lab synthesis for rare pediatric metabolic cures.',
    organization: 'HelixCraft BioLabs • Johns Hopkins Alum',
    email: 'sofia.mendoza@helixcraft.bio',
    safetyNumber: '6412-8821-3104-7729',
    hardwareStatus: 'Vault Active • Hardware Attested Bio-Enclave',
    communitiesCount: 25,
    connectionsCount: 1643,
    brandStatus: { rankTitle: 'Legend I', level: 55, points: 5540, nextRank: 'Mythic V', progressPercent: 84 },
    metrics: { honors: 'Laureate', patentsCount: 18, contributorRank: 'Top 0.4%' },
    achievements: [
      { icon: '🏅', title: 'Top Protein Design Challenge Rank', org: 'Global Bio Challenge · HelixCraft', year: '2025', description: 'Ranked first for designing helpful new enzymes tested right in automated labs.' },
      { icon: '🧬', title: 'NIH New Innovator Award', org: 'National Institutes of Health', year: '2024', description: 'Awarded funding to create gentle, faster lab methods for rare health treatments.' },
      { icon: '🧪', title: 'Magnetic Cold Brew Swirl Tower', org: 'Sunday Kitchen Project', year: '2023', description: 'Reused a quiet fan and magnets to gently swirl cold brew and cut steep time to 3 hours.' },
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
    communitiesCount: 16,
    connectionsCount: 1938,
    brandStatus: { rankTitle: 'Mythic III', level: 61, points: 6120, nextRank: 'Mythic II', progressPercent: 79 },
    metrics: { honors: '1st Prize', patentsCount: 15, contributorRank: 'Top 0.3%' },
    achievements: [
      { icon: '🏆', title: 'Top Privacy & Security Mention', org: 'Global Privacy Summit', year: '2025', description: 'Honored for safer digital locks that keep personal accounts protected on small devices.' },
      { icon: '🛡️', title: 'Next-Gen Web Safety Contributor', org: 'Open Security Standards · ProofMesh', year: '2024', description: 'Helped craft future-proof encryption standards keeping everyday web traffic private.' },
      { icon: '🔐', title: 'Lava-Lamp Password Generator', org: 'Weekend Hobby Project', year: '2023', description: 'Used a desk lava lamp and a small webcam to generate fun, random home passwords.' },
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
    bio: 'Designing co-packaged optical matrix processors and 1.6 Tbps wafer-scale photonic interconnects to surpass the modern AI memory wall.',
    organization: 'LumenMatrix Compute • University of Cambridge Alum',
    email: 'aisha.haddad@lumenmatrix.io',
    safetyNumber: '5182-9920-4712-8361',
    hardwareStatus: 'Verified Enclave • Optical Root-of-Trust Key',
    communitiesCount: 5,
    connectionsCount: 1412,
    brandStatus: { rankTitle: 'Legend II', level: 53, points: 5380, nextRank: 'Legend I', progressPercent: 86 },
    metrics: { honors: 'Gold Medal', patentsCount: 22, contributorRank: 'Top 0.6%' },
    achievements: [
      { icon: '🏆', title: 'Optics Innovation Medal Finalist', org: 'Optica · LumenMatrix', year: '2025', description: 'Honored for light-powered computer links that move data faster with far less heat.' },
      { icon: '🌈', title: 'Sunbeam Rainbow Wall Clock', org: 'Sunny Afternoon Project', year: '2024', description: 'Placed three glass prisms on a shelf to cast a moving rainbow onto numbered wall pins.' },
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
    bio: 'Combining radar snowpack telemetry with backcountry alpine traverses to publish free winter avalanche safety maps for all hikers.',
    organization: 'Nordic Polar Institute • NTNU Trondheim Alum',
    email: 'henrik.solberg@nordicpolar.no',
    safetyNumber: '8391-2104-6641-5901',
    hardwareStatus: 'Field Vault • Satellite-Synced Hardware Key',
    communitiesCount: 28,
    connectionsCount: 1184,
    brandStatus: { rankTitle: 'Master I', level: 46, points: 4610, nextRank: 'Legend V', progressPercent: 77 },
    metrics: { honors: 'Explorer', patentsCount: 7, contributorRank: 'Top 1.8%' },
    achievements: [
      { icon: '🏆', title: 'National Geographic Explorer Grant', org: 'National Geographic · Polar Team', year: '2025', description: 'Awarded a field grant to map hidden glacier streams across Arctic valleys.' },
      { icon: '🏅', title: 'European Mountain Science Medal', org: 'Nordic Polar Institute', year: '2024', description: 'Honored for free snow safety maps used daily by mountain guides and rescue teams.' },
      { icon: '🗺️', title: 'Layered Wood Fjord Wall Map', org: 'Makerspace Weekend Build', year: '2023', description: 'Cut 14 stacked birch-wood layers showing every ridge and valley of my hometown fjord.' },
      { icon: '❄️', title: 'Cabin Porch Snowfall Tracker', org: 'Winter Cabin Project', year: '2022', description: 'Added a tiny sensor under the cabin roof that charts overnight snowfall each morning.' },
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
    bio: 'Scaling solid-state silicon-anode battery packs past 500 Wh/kg with zero dendrites to power clean electric regional commuter aircraft.',
    organization: 'NordCell Energy • IISc Bengaluru Alum',
    email: 'meera.subramanian@nordcell.energy',
    safetyNumber: '4920-7182-2201-9418',
    hardwareStatus: 'Vault Active • FIDO2 Hardware Enclave',
    communitiesCount: 10,
    connectionsCount: 1768,
    brandStatus: { rankTitle: 'Legend III', level: 51, points: 5190, nextRank: 'Legend II', progressPercent: 81 },
    metrics: { honors: 'Pioneer', patentsCount: 19, contributorRank: 'Top 0.7%' },
    achievements: [
      { icon: '🏆', title: 'Next-Gen Battery Innovation Award', org: 'Clean Battery Forum · NordCell', year: '2025', description: 'Honored for lighter, longer-lasting batteries that stay strong past 1,200 charges.' },
      { icon: '🔋', title: 'MIT Energy Innovator Fellow', org: 'MIT Energy Initiative', year: '2024', description: 'Recognized for safer battery standards adopted by regional electric flight teams.' },
      { icon: '⚡', title: 'Upcycled Mason-Jar Camp Lantern', org: 'Weekend Upcycle Project', year: '2023', description: 'Reused old laptop batteries inside a frosted jar with warm, dimmable fairy lights.' },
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
    bio: 'Engineering zero-delay analog synthesizer models and head-tracked 7.1.4 Dolby Atmos spatial rendering pipelines for modern cinema.',
    organization: 'ResonanceDSP Studios • Imperial College London Alum',
    email: 'julian.mercer@resonancedsp.audio',
    safetyNumber: '3109-5582-7920-4192',
    hardwareStatus: 'Hardware Enclave • Studio Key Paired',
    communitiesCount: 22,
    connectionsCount: 1346,
    brandStatus: { rankTitle: 'Master II', level: 48, points: 4830, nextRank: 'Master I', progressPercent: 73 },
    metrics: { honors: 'Top 2%', patentsCount: 10, contributorRank: 'Top 1.4%' },
    achievements: [
      { icon: '🏆', title: 'GRAMMY Nominee — Surround Sound', org: 'Recording Academy · Resonance Studios', year: '2025', description: 'Nominated for warm virtual synthesizers and immersive movie surround-sound tools.' },
      { icon: '🏅', title: 'Best Studio Sound Design Award', org: 'Audio Innovation Forum · London', year: '2024', description: 'Honored for crisp vintage sound filters built for modern music studios.' },
      { icon: '🎬', title: 'Cinema Sound Craft Recognition', org: 'Cinema Audio Society', year: '2023', description: 'Created room-sound tools used in twelve international feature film mixes.' },
      { icon: '🎛️', title: 'Mint-Tin Pocket Music Synth', org: 'Sunday Music Project', year: '2022', description: 'Tucked a mini tape loop and echo knob into a mint tin for dreamy train-ride beats.' },
      { icon: '🎵', title: 'Houseplant Touch Music Player', org: 'Saturday Studio Project', year: '2021', description: 'Wired gentle touch sensors to a monstera plant so brushing leaves plays soft chords.' },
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
    bio: 'Bridging GPU-accelerated MuJoCo control policies to real-world humanoid and quadruped robots navigating steep, rugged outdoor terrain.',
    organization: 'Stride Dynamics Tokyo • University of Tokyo Alum',
    email: 'naomi.watanabe@stridedynamics.jp',
    safetyNumber: '9281-6310-4820-1592',
    hardwareStatus: 'Vault Active • Real-Time Hardware Enclave',
    communitiesCount: 15,
    connectionsCount: 1589,
    brandStatus: { rankTitle: 'Legend IV', level: 50, points: 5060, nextRank: 'Legend III', progressPercent: 78 },
    metrics: { honors: 'Fellow', patentsCount: 13, contributorRank: 'Top 0.9%' },
    achievements: [
      { icon: '🏆', title: 'Best Walking Robot Award', org: 'Global Robotics Forum · Tokyo', year: '2025', description: 'Honored for steady balance software helping walking robots handle gravel and wet stairs.' },
      { icon: '🦾', title: 'Self-Balancing Desk Pencil Toy', org: 'Weekend Workshop Project', year: '2024', description: 'Built a fun desktop rail that keeps a wooden pencil balanced upright all afternoon.' },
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
    communitiesCount: 24,
    connectionsCount: 1297,
    brandStatus: { rankTitle: 'Master III', level: 44, points: 4470, nextRank: 'Master II', progressPercent: 69 },
    metrics: { honors: 'Jury Prize', patentsCount: 6, contributorRank: 'Top 2.1%' },
    achievements: [
      { icon: '🏆', title: 'Camerimage Film Craft Finalist', org: 'Camerimage Festival · SilverFrame', year: '2025', description: 'Shortlisted for natural-light filmmaking with classic wide-screen cinema lenses.' },
      { icon: '🎬', title: 'Film Color Craft Commendation', org: 'European Film Guild', year: '2024', description: 'Shared free classic-film color presets now used by indie filmmakers across Europe.' },
      { icon: '📷', title: 'Oatmeal-Can Pinhole Beach Camera', org: 'Weekend Darkroom Project', year: '2023', description: 'Turned a matte-black canister into a pinhole camera for dreamy wide beach photos.' },
    ],
    recentTopics: ['Cinematography', 'ACESColor', 'Anamorphic', 'FilmCraft'],
    linkedinUrl: 'linkedin.com/in/mateo-castellanos-dp',
    githubUrl: 'github.com/mateocastellanos-dctl',
    status: 'away',
    statusLabel: 'On Location',
  },
};

Object.values(MEMBER_PROFILES).forEach((profile) => {
  registerReservedBio(profile.name, profile.bio);
});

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
      'International Master Chess Milestone',
      'National Open Chess Championship Finalist',
      'Weekly Titled Blitz Winner',
      'Computer Chess Olympiad Medalist',
      'European Rapid Chess Top-10 Finisher',
      'Chess Tools & Training Award',
    ],
    recognizableOrgs: [
      'World Chess Federation',
      'National Chess Open Championship',
      'International Chess Games Group',
      'European Chess Union',
      'Online Chess Masters Series',
    ],
    recognizableImpacts: [
      'finishing undefeated across nine long tournament games against top-ranked players',
      'building smarter endgame training hints that help club players spot winning moves',
      'sharing an easy-to-follow endgame study guide used by over 40,000 club players',
      'hosting friendly live commentary and prep sessions for major chess tournaments',
    ],
  },
  {
    domain: 'culinary',
    match: /chef|culinary|baker|sourdough|pastry|gastronom|fromager|cacao|kaiseki|ferment/i,
    icons: ['🍞', '🍵', '🌶️', '🍯', '🍋', '🥣'],
    adjectives: ['Countertop', 'Mason-Jar', 'Pocket', 'DIY', 'Brass', 'Mini', 'Timer-Linked'],
    nouns: ['Ferment Bubble Counter', 'Warm Sourdough Proofer', 'Spice-Blend Ratio Wheel', 'Chili Oil Temp Beeper', 'Tea Steep Lift Arm', 'Butter Softening Dome'],
    orgs: ['Kitchen Side Project', 'Sunday Cooking Build', 'Personal Food Experiment', 'Weekend Pantry Craft', 'Home Test Kitchen'],
    verbs: ['Put together', 'Built', 'Tinkered with', 'Dialed in', 'Made'],
    settings: ['using a tiny thermometer and an old spice jar', 'to nail repeatable weekend brunch batches', 'after three delightfully chaotic test runs', 'for curious dinner-party friends'],
    fallbackTopics: ['Wild Ferments', 'Pantry Pickles', 'Tea Steeping', 'Bread Baking', 'Flavor Pairings', 'Pastry Glazes'],
    recognizableIcons: ['🏆', '⭐', '🏅', '🍽️', '🎖️'],
    recognizableAwards: [
      'James Beard Foundation Semifinalist',
      'Michelin Guide Local Favorite Award',
      'World Pastry & Baking Cup Finalist',
      'Slow Food Culinary Craft Honoree',
      'Artisan Fermentation Gold Medal',
      'Best New Culinary Craft Honoree',
    ],
    recognizableOrgs: [
      'James Beard Foundation',
      'Michelin Guide · Regional Dining',
      'World Culinary Institute',
      'Artisan Bakers Guild',
      'Slow Food Community Council',
    ],
    recognizableImpacts: [
      'creating seasonal sourdough and farm-to-table tasting menus with local growers',
      'starting low-waste kitchen fermentation habits adopted by twelve neighborhood restaurants',
      'earning wide praise for seasonal pastries and fresh herbal infusions',
      'sharing a beginner-friendly guide to slow fermentation at home',
    ],
  },
  {
    domain: 'cinema',
    match: /photo|cinema|film|lens|colorist|lighting|astro|leica|editorial|camera/i,
    icons: ['📷', '🎞️', '🌈', '🔦', '🎬', '✨'],
    adjectives: ['Pinhole', 'Vintage', 'Pocket', 'Clothespin', 'Magnetic', 'Fold-Flat', 'Warm-Glow'],
    nouns: ['35mm Film Drying Box', 'Golden-Hour Sun Card', 'Desk Photo Light Tent', 'Contact-Sheet Viewing Lamp', 'Wide-Angle Phone Lens Clip', 'Camera Shutter Tester'],
    orgs: ['Weekend Camera Project', 'Darkroom Side Build', 'Saturday Photo Craft', 'Personal Visual Project', 'Home Studio Log'],
    verbs: ['Assembled', 'Converted', 'Built', 'Crafted', 'Put together'],
    settings: ['out of foam board and spare aluminum rods', 'for moody sunset photo walks', 'so vintage thrift-store lenses get a second life', 'in a single rainy Sunday afternoon'],
    fallbackTopics: ['Color Swatches', 'Night Photos', 'Pinhole Cameras', 'Film Scans', 'Desk Lighting', 'Vintage Lenses'],
    recognizableIcons: ['🏆', '🎬', '🏅', '🌟', '📷'],
    recognizableAwards: [
      'Sundance Documentary Camera Honoree',
      'World Press Photo Regional Selection',
      'Emerging Cinematographer Award',
      'World Photography Shortlist',
      'Film Color & Visual Craft Award',
      'Young Director Showcase Selection',
    ],
    recognizableOrgs: [
      'Cinematographers Guild',
      'World Press Photo Foundation',
      'Sundance Documentary Program',
      'Film & Visual Storytelling Society',
      'International Center of Photography',
    ],
    recognizableImpacts: [
      'capturing an international photo story on coastal homes and changing light',
      'sharing free film color presets used by indie filmmakers around the world',
      'filming an award-winning feature screened at 18 international festivals',
      'making low-light camera setups simpler for documentary crews on the road',
    ],
  },
  {
    domain: 'space',
    match: /space|orbital|astro|exoplanet|rocket|propulsion|lunar|thermal|cosmo|jwst|gaia|satellite/i,
    icons: ['🔭', '🛰️', '🌌', '🧭', '🎈', '✨'],
    adjectives: ['Rooftop', 'Pocket', 'Solar', 'Brass', '3D-Printed', 'Mini', 'Backyard'],
    nouns: ['Satellite Pass Chime', 'Moon-Phase Desk Dial', 'Stargazer Red Lamp', 'Weather-Balloon Tracker', 'Meteor Chime Detector', 'Constellation Pinboard'],
    orgs: ['Backyard Sky Project', 'Weekend Stargazer Build', 'Personal Sky Hobby', 'Garage Space Project', 'Night-Sky Side Project'],
    verbs: ['Tuned', 'Built', 'Assembled', '3D-printed', 'Put together'],
    settings: ['from a small hobby board and a clear dial', 'to spot clear-sky stargazing nights from the balcony', 'during a chilly meteor-shower campout', 'for neighborhood stargazing nights'],
    fallbackTopics: ['Star Tracking', 'Moon Phases', 'Sky Timelapses', 'Meteor Watching', 'Satellite Spotting', 'Night Sky Maps'],
    recognizableIcons: ['🚀', '🏆', '🏅', '🛰️', '🌟'],
    recognizableAwards: [
      'NASA Team Achievement Award',
      'Aerospace Innovation Prize',
      'Small Satellite Mission Medal',
      'Astronomy Tools & Discovery Honor',
      'Global Space Conference Best Talk',
      'Outstanding Young Space Explorer',
    ],
    recognizableOrgs: [
      'NASA Mission Team',
      'Aeronautics & Space Institute',
      'European Space Agency · SmallSat Team',
      'American Astronomical Society',
      'International Space Federation',
    ],
    recognizableImpacts: [
      'helping guide small earth-orbiting satellites safely through live missions',
      'making star-tracking cameras much clearer even in bright sunlight',
      'co-writing a planet-spotting guide used by amateur and pro astronomers alike',
      'testing tough temperature shields that keep tiny spacecraft working in deep space',
    ],
  },
  {
    domain: 'audio',
    match: /audio|music|synth|dsp|atmos|cello|orchestr|foley|mic|preamp|acoust|sound/i,
    icons: ['🎹', '🎧', '🎛️', '📻', '🔊', '🎵'],
    adjectives: ['Mint-Tin', 'Pocket', 'Wooden', 'Mini', 'Cassette', 'Cozy', 'Handheld'],
    nouns: ['Lo-Fi Tape Loop Box', 'Rain-Sound Ambient Box', 'Desk Chime Metronome', 'Cardboard Horn Speaker', 'Plant-Touch Music Pad', 'Acoustic Echo Sampler'],
    orgs: ['Sunday Music Project', 'Weekend Audio Craft', 'Personal Sound Project', 'Bedroom Studio Build', 'Lo-Fi Craft Project'],
    verbs: ['Wired', 'Built', 'Crafted', 'Assembled', 'Sampled'],
    settings: ['inside a salvaged metal candy tin', 'for spontaneous train-ride beat sketches', 'using thrift-store springs and a tiny contact mic', 'over one fun Saturday night'],
    fallbackTopics: ['Tape Loops', 'Field Sounds', 'Mini Synths', 'Room Echoes', 'Found Percussion', 'Vinyl Warmth'],
    recognizableIcons: ['🏆', '🏅', '🎼', '🎖️', '🌟'],
    recognizableAwards: [
      'Audio Engineering Best Paper Award',
      'Studio Sound Innovation Finalist',
      '3D Audio & Spatial Sound Honor',
      'Golden Reel Sound Design Nominee',
      'Creative Music Tech Innovation Prize',
      'Studio Recording Excellence Honor',
    ],
    recognizableOrgs: [
      'Audio Engineering Society',
      'Music Makers Foundation · Sound Awards',
      'Digital Audio Effects Community',
      'Motion Picture Sound Editors',
      'Computer Music Community',
    ],
    recognizableImpacts: [
      'building natural room-sound tools used on chart-topping studio albums',
      'creating lifelike 3D surround sound effects for live music shows',
      'sharing free audio filters downloaded by over 65,000 musicians and producers',
      'designing clear, warm mastering setups for live orchestras and film scores',
    ],
  },
  {
    domain: 'gaming',
    match: /game|gaming|esports|vulkan|shader|raytrac|vr|xr|netcode|houdini|gameplay|unreal|unity/i,
    icons: ['🎮', '🕹️', '👾', '🎲', '📺', '✨'],
    adjectives: ['Palm-Sized', 'Retro-TV', 'One-Button', 'Pixel', 'Handheld', 'Retro', 'Wooden'],
    nouns: ['Mini Arcade Fight-Stick', 'Glowing Lava-Lamp Toy', 'Random Dungeon Postcard', 'Dice-Tower LED Counter', '8-Bit Chiptune Doorbell', 'Desk Pet Pixel Screen'],
    orgs: ['Weekend Game Jam Toy', '48-Hour Mini Game', 'Personal Visual Toy', 'Saturday Retro Project', 'Living-Room Arcade DIY'],
    verbs: ['Coded', 'Built', 'Carved', 'Prototyped', 'Made'],
    settings: ['on a tiny pocket screen with colorful visuals', 'for hilarious Friday couch co-op nights', 'using leftover arcade buttons', 'just to see if it could run smoothly on a keychain gadget'],
    fallbackTopics: ['Visual Toys', 'Pixel Art', 'Retro Controls', 'Dice Physics', 'Chiptune Loops', 'Pocket Arcades'],
    recognizableIcons: ['🏆', '🏅', '🎮', '🌟', '🎖️'],
    recognizableAwards: [
      'Real-Time Graphics Showcase Honoree',
      'Indie Games Festival Excellence Finalist',
      'Game Creators Choice Best Talk',
      'Game Design Innovation Nominee',
      'Open Game Graphics Contributor Award',
      'BAFTA Games Craft Shortlist',
    ],
    recognizableOrgs: [
      'Global Graphics Showcase',
      'Game Developers Conference',
      'Independent Games Festival',
      'Open Graphics Community',
      'BAFTA Games Committee',
    ],
    recognizableImpacts: [
      'making online multiplayer games feel smooth and responsive with almost zero lag',
      'creating realistic real-time lighting that runs smoothly even on everyday phones',
      'building friendly world-building tools used by more than 30 indie game studios',
      'helping build game worlds enjoyed by over 2 million players at once',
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
      'Top Online Safety Award',
      'Best Practical Privacy Tool',
      'Open Security Community Award',
      'Global Security Challenge Finalist',
      'Trusted Privacy Craft Mention',
      'Public Infrastructure Safety Prize',
    ],
    recognizableOrgs: [
      'Global Privacy Summit',
      'Online Safety & Privacy Forum',
      'Open Security Community',
      'Open Source Safety Foundation',
      'Independent Security Board',
    ],
    recognizableImpacts: [
      'finding and fixing key safety bugs protecting millions of everyday devices',
      'building easy-to-trust privacy tools that passed independent safety checks',
      'making everyday web connections faster and more private worldwide',
      'leading open safety reviews for community-run public web tools',
    ],
  },
  {
    domain: 'robotics',
    match: /robot|slam|kalman|lidar|tactile|autonomous|drone|flight|kinematic|perception|motor|motion/i,
    icons: ['🤖', '🦾', '🚲', '⚙️', '🐢', '💡'],
    adjectives: ['Cardboard', 'Desk-Sized', 'Origami', 'Solar', 'Mini', 'Magnetic', 'Pocket'],
    nouns: ['Sticky-Note Delivery Bot', 'Self-Balancing Pencil Toy', 'Plant-Chasing Sun Walker', 'Ping-Pong Ball Launcher', 'Tea-Bag Dipping Arm', 'Window-Sill Rover'],
    orgs: ['Weekend Workshop Build', 'Sunday Robotics Project', 'Personal Motion Project', 'Weekend Bench Build', 'Kitchen-Table Prototype'],
    verbs: ['Built', 'Crafted', 'Wired', 'Created', 'Assembled'],
    settings: ['out of craft sticks and two tiny motors', 'to carry pens and notes across the desk', 'using recycled printer parts on a rainy Saturday', 'to test fun balance tricks on a coffee table'],
    fallbackTopics: ['Mini Motors', 'Desk Rovers', 'Balance Toys', 'Origami Walkers', 'Sensor Toys', 'Creative Bots'],
    recognizableIcons: ['🏆', '🏅', '🦾', '🎖️', '🌟'],
    recognizableAwards: [
      'Best Smart Navigation Award',
      'Robot Learning Systems Prize',
      'Field Robotics Excellence Honor',
      'Early Career Robotics Award',
      'Open Robotics Community Prize',
      'Best Live Robot Demo Honor',
    ],
    recognizableOrgs: [
      'Global Robotics Society',
      'Robot Learning Forum',
      'Open Robotics Community',
      'Robotics Craft Foundation',
      'Autonomous Makers Guild',
    ],
    recognizableImpacts: [
      'helping delivery robots navigate smoothly indoors even without GPS',
      'teaching gentle robotic arms to work safely across 200+ workshops',
      'sharing free motion tools now used by over 350 robotics clubs',
      'making small helper robots react smoothly and safely in real time',
    ],
  },
  {
    domain: 'climate',
    match: /climate|battery|energy|microgrid|solar|green|sustainab|esg|grid|northvolt|clean/i,
    icons: ['☀️', '🌿', '🔋', '🌧️', '🚲', '🪴'],
    adjectives: ['Solar-Powered', 'Balcony', 'Upcycled', 'Rainwater', 'Window-Sill', 'Pocket', 'Cozy'],
    nouns: ['Self-Watering Herb Pot', 'Compost Warmth Notifier', 'Clean Energy Glow Bar', 'Bike-Powered Picnic Charger', 'Terrarium Mist Helper', 'Patio Wind Chime Meter'],
    orgs: ['Weekend Eco Project', 'Balcony Maker Build', 'Personal Garden Project', 'Upcycle Workshop Project', 'Neighborhood DIY Log'],
    verbs: ['Upcycled', 'Wired', 'Built', 'Paired', 'Assembled'],
    settings: ['from a small garden solar light and a moisture sensor', 'so balcony tomatoes thrive through hot summer weeks', 'to show local sunny energy peaks at a glance', 'during a sunny community-garden weekend'],
    fallbackTopics: ['Solar Gadgets', 'Balcony Gardens', 'Rain Sensors', 'Battery Upcycling', 'Garden Helpers', 'Eco Timers'],
    recognizableIcons: ['🏆', '🌍', '🏅', '⚡', '🌟'],
    recognizableAwards: [
      'Clean Energy Innovation Honoree',
      'Breakthrough Climate Fellows Finalist',
      'Earthshot Climate Nominee',
      'Clean Power Community Award',
      'Global Clean Energy Innovator',
      'Featured Clean Energy Contributor',
    ],
    recognizableOrgs: [
      'Clean Energy Innovation Summit',
      'Breakthrough Climate Fellows',
      'Clean Power & Energy Society',
      'Global Clean Energy Forum',
      'Renewable Energy Alliance',
    ],
    recognizableImpacts: [
      'building smart neighborhood battery tools that cut wasted energy by 41%',
      'creating recycled battery designs that stay strong past 1,500 charges',
      'bringing reliable solar forecasting to hundreds of community power grids',
      'sharing free local climate data used by city sustainability planners',
    ],
  },
  {
    domain: 'design',
    match: /design|frontend|react|figma|hci|interface|typography|crdt|webgl|product|ux/i,
    icons: ['🎨', '🖋️', '📐', '✨', '📓', '🧩'],
    adjectives: ['Tactile', 'Sketch', 'Bouncy', 'E-Ink', 'Print-Style', 'Pocket', 'Cozy'],
    nouns: ['Storefront Color Picker', 'Desk Focus Flip Tile', 'Handwritten Zine Font', 'Podcast Dial Scrubber', 'Weather-Mood Color Frame', 'Postcard Sketch Bot'],
    orgs: ['Sunday Design Toy', 'Weekend Creative Build', 'Personal Craft Project', 'Desk Studio Project', 'Side-Quest Project'],
    verbs: ['Crafted', 'Built', 'Designed', 'Sketched', 'Created'],
    settings: ['over two cups of iced oat latte on a Sunday', 'to make everyday desk moments feel calmer and nicer', 'as a fun open web toy for creative friends', 'blending warm wood feel with playful motion'],
    fallbackTopics: ['Mini Toys', 'Color Walks', 'Zine Fonts', 'Desk Dials', 'Sketch Art', 'Paper Apps'],
    recognizableIcons: ['🏆', '🏅', '✨', '🎖️', '🌟'],
    recognizableAwards: [
      'Apple Design Award Finalist',
      'Gold Award — Digital Product Design',
      'Innovation by Design Honoree',
      'Best User Experience Winner',
      'Best Interactive Design Award',
      'Typography Craft Excellence Award',
    ],
    recognizableOrgs: [
      'International Design Forum',
      'Fast Company · Design Awards',
      'Digital Arts Academy',
      'Interactive Design Symposium',
      'Type Craft Guild New York',
    ],
    recognizableImpacts: [
      'creating an easy-to-use design kit enjoyed by 14M+ people every month',
      'making shared creative boards feel smooth, instant, and natural to touch',
      'setting clear, readable typography standards across popular creative apps',
      'earning global praise for calm, thoughtful everyday mobile experiences',
    ],
  },
  {
    domain: 'quant',
    match: /quant|stochastic|bayesian|market|finance|stripe|ledger|transaction|risk/i,
    icons: ['📟', '🎲', '📊', '☕', '🚌', '⏱️'],
    adjectives: ['E-Ink', 'Pocket', 'Flip-Tile', 'Smart', 'Neighborhood', 'Sunday', 'Mini'],
    nouns: ['Bus Wait-Time Forecaster', 'Bakery Croissant Stock Board', 'Board-Game Odds Helper', 'Coffee Line Estimator', 'Rain-Umbrella Decision Dial', 'Book-Swap Tracker'],
    orgs: ['Weekend Data Project', 'Personal Stats Project', 'Sunday Side Build', 'Neighborhood Tracker', 'Desk Gadget Project'],
    verbs: ['Built', 'Created', 'Crafted', 'Wired', 'Modeled'],
    settings: ['using three weeks of casual morning commute notes', 'on a gentle e-paper fridge screen', 'to settle friendly weekend trivia games with friends', 'in one quiet Saturday afternoon'],
    fallbackTopics: ['Commute Timers', 'Game Odds', 'Line Estimators', 'Local Trackers', 'Habit Charts', 'Mini Boards'],
    recognizableIcons: ['🏆', '🏅', '📊', '🎖️', '🌟'],
    recognizableAwards: [
      'Top Forecasting Innovator Shortlist',
      'Applied Math Clarity Award',
      'Best Smart Finance Tool Award',
      'Global Forecasting Grandmaster',
      'Payment Reliability Excellence Prize',
      'Data Modeling Craft Honor',
    ],
    recognizableOrgs: [
      'Applied Mathematics Society',
      'Global Finance & AI Forum',
      'Forecasting Research Board',
      'Global Data Competition Guild',
      'Modern Payments Forum',
    ],
    recognizableImpacts: [
      'building rock-solid payment pipelines handling 50,000+ smooth transactions a second',
      'creating clearer risk forecasts that helped teams avoid major market swings',
      'ranking in the top 0.1% globally across real-world forecasting challenges',
      'sharing free forecasting tools adopted by friendly analysts worldwide',
    ],
  },
  {
    domain: 'ai_systems',
    match: /./,
    icons: ['⌨️', '🌿', '📟', '☕', '💡', '🔧'],
    adjectives: ['Pocket', 'E-Ink', 'Whisper-Quiet', 'Desk-Top', 'Weekend', 'Brass', 'Mini'],
    nouns: ['Backyard Birdsong Listener', 'Morning Weather Glow Lamp', 'Focus Timer Cube', 'Paper Todo Strip Printer', 'Fridge Freshness Reminder', 'Espresso Shot Journal'],
    orgs: ['Weekend Home Project', 'Sunday Side Project', 'Personal Desk Build', 'Rainy-Day Project', 'Home Workshop Build'],
    verbs: ['Crafted', 'Built', 'Wired', 'Made', 'Designed'],
    settings: ['using simple spare parts from a home desk drawer', 'to replace noisy phone pings with calm desk cues', 'over a single cozy weekend with plenty of tea', 'for friends who love clever everyday gadgets'],
    fallbackTopics: ['Desk Widgets', 'Tiny Sensors', 'E-Ink Displays', 'Bird Listeners', 'Ambient Lamps', 'Mini Timers'],
    recognizableIcons: ['🏆', '🏅', '🌟', '🎖️', '⚡'],
    recognizableAwards: [
      'Spotlight Award — Helpful AI Tools',
      'Outstanding Everyday AI Mention',
      'Best Fast AI Project Award',
      'Featured Talk — Creative AI',
      'Best Shared AI Platform Award',
      'Top 50 AI Builder Contributor',
    ],
    recognizableOrgs: [
      'Global AI Builders Forum',
      'Machine Learning Community',
      'Fast & Friendly AI Summit',
      'Open Systems Guild',
      'Creative Vision Foundation',
    ],
    recognizableImpacts: [
      'making helpful AI tools run smoothly on everyday phones using far less memory',
      'sharing open AI speedups starred by over 14,000 builders worldwide',
      'creating clear team-AI helpers now used across friendly product studios',
      'writing practical AI guides read and loved by thousands of creators',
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
  ...[
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 24, 25, 26,
    27, 28, 29, 30, 32, 33, 34, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51,
    52, 54, 55, 56, 58, 59, 60, 61, 62, 63, 64, 65, 66, 68, 69, 70, 71, 72, 73, 74, 76, 77, 80,
    81, 82, 83, 84, 85, 87, 89, 90, 91, 92, 93, 94, 96, 98, 99, 100, 101, 102, 103, 104, 106,
    107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124,
    125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 141, 142, 143, 144, 145,
    146, 149, 151, 152, 153, 154, 155, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167,
    168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185,
    186, 187, 188, 189, 190, 191, 193, 194, 196, 197, 198, 199, 200, 201, 202, 203, 204, 206,
    208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 225, 227,
    228, 229, 231, 232, 233, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 247, 248, 249,
    250, 251, 252, 254, 255, 256, 257, 258, 259, 261, 264, 265, 266, 267, 268, 269, 270, 271,
    272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 287, 288, 289, 290, 291,
    292, 293, 294, 295, 296, 297, 299, 300, 301, 302, 304, 305, 306, 307, 308, 309,
  ].map((id) => `https://picsum.photos/id/${id}/1200/480`),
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
const usedConnectionsCounts = new Set<number>();
const usedCommunitiesCounts = new Set<number>();

// Reserve Jennies' dynamic connection baseline range so no other profile ever matches her total connections
for (let jConn = 1480; jConn <= 1492; jConn++) {
  usedConnectionsCounts.add(jConn);
}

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
  usedConnectionsCounts.add(profile.connectionsCount);
  usedCommunitiesCounts.add(profile.communitiesCount);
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

function normalizeStrictStatusLabel(status: 'online' | 'away' | 'offline'): string {
  return status === 'online' ? 'Online' : status === 'away' ? 'Just Away' : 'Offline';
}

const DIVERSE_STATUS_POOL: Array<{ status: 'online' | 'away' | 'offline'; label: string }> = [
  { status: 'online', label: 'Online' },
  { status: 'online', label: 'Online' },
  { status: 'online', label: 'Online' },
  { status: 'online', label: 'Online' },
  { status: 'online', label: 'Online' },
  { status: 'away', label: 'Just Away' },
  { status: 'away', label: 'Just Away' },
  { status: 'away', label: 'Just Away' },
  { status: 'offline', label: 'Offline' },
  { status: 'offline', label: 'Offline' },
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
  'Strasbourg, France', 'Nantes, France', 'Lille, France', 'Montpellier, France', 'Rennes, France',
  'Verona, Italy', 'Padua, Italy', 'Genoa, Italy', 'Naples, Italy', 'Palermo, Italy',
  'Zaragoza, Spain', 'Granada, Spain', 'San Sebastian, Spain', 'Alicante, Spain', 'Palma, Spain',
  'Braga, Portugal', 'Faro, Portugal', 'Aveiro, Portugal', 'Aachen, Germany', 'Bonn, Germany',
  'Leipzig, Germany', 'Dresden, Germany', 'Nuremberg, Germany', 'Bremen, Germany', 'Hannover, Germany',
  'Salzburg, Austria', 'Linz, Austria', 'St. Gallen, Switzerland', 'Winterthur, Switzerland', 'Lucerne, Switzerland',
  'Groningen, Netherlands', 'Maastricht, Netherlands', 'Haarlem, Netherlands', 'Nijmegen, Netherlands', 'Tilburg, Netherlands',
  'Stavanger, Norway', 'Tromso, Norway', 'Odense, Denmark', 'Aalborg, Denmark', 'Turku, Finland',
  'Oulu, Finland', 'Linkoping, Sweden', 'Umea, Sweden', 'Cardiff, UK', 'Belfast, UK',
  'Leeds, UK', 'Liverpool, UK', 'Sheffield, UK', 'Newcastle, UK', 'Brighton, UK',
  'York, UK', 'Exeter, UK', 'Limerick, Ireland', 'Wroclaw, Poland', 'Poznan, Poland',
  'Ljubljana, Slovenia', 'Zagreb, Croatia', 'Split, Croatia', 'Bratislava, Slovakia', 'Bucharest, Romania',
  'Cluj-Napoca, Romania', 'Sofia, Bulgaria', 'Belgrade, Serbia', 'Nicosia, Cyprus', 'Valletta, Malta',
  'Izmir, Turkey', 'Ankara, Turkey', 'Istanbul, Turkey', 'Tbilisi, Georgia', 'Yerevan, Armenia',
  'Muscat, Oman', 'Riyadh, Saudi Arabia', 'Jeddah, Saudi Arabia', 'Tunis, Tunisia', 'Rabat, Morocco',
  'Marrakech, Morocco', 'Addis Ababa, Ethiopia', 'Kampala, Uganda', 'Dar es Salaam, Tanzania', 'Lusaka, Zambia',
  'Windhoek, Namibia', 'Gaborone, Botswana', 'Dakar, Senegal', 'Abidjan, Ivory Coast', 'Almaty, Kazakhstan',
  'Tashkent, Uzbekistan', 'Colombo, Sri Lanka', 'Kathmandu, Nepal', 'Dhaka, Bangladesh', 'Cebu, Philippines',
  'Surabaya, Indonesia', 'Yogyakarta, Indonesia', 'Hanoi, Vietnam', 'Phnom Penh, Cambodia', 'Vientiane, Laos',
  'Incheon, South Korea', 'Daegu, South Korea', 'Gwangju, South Korea', 'Hiroshima, Japan', 'Kanazawa, Japan',
  'Naha, Japan', 'Kaohsiung, Taiwan', 'Taichung, Taiwan', 'Dunedin, New Zealand', 'Queenstown, New Zealand',
  'Gold Coast, Australia', 'Newcastle, Australia', 'Wollongong, Australia', 'Darwin, Australia', 'Saskatoon, Canada',
  'Regina, Canada', 'Kelowna, Canada', 'Kingston, Canada', 'Hamilton, Canada', 'London, Canada',
  'Cupertino, CA', 'Mountain View, CA', 'Santa Cruz, CA', 'Carmel, CA', 'Monterey, CA',
  'Bend, OR', 'Tacoma, WA', 'Spokane, WA', 'Bellingham, WA', 'Fort Collins, CO',
  'Colorado Springs, CO', 'Albuquerque, NM', 'Flagstaff, AZ', 'Sedona, AZ', 'Provo, UT',
  'Park City, UT', 'Jackson, WY', 'Cheyenne, WY', 'Iowa City, IA', 'Lawrence, KS',
  'Norman, OK', 'Baton Rouge, LA', 'Birmingham, AL', 'Huntsville, AL', 'Athens, GA',
  'Durham, NC', 'Chapel Hill, NC', 'Charlottesville, VA', 'Roanoke, VA', 'Annapolis, MD',
  'Lancaster, PA', 'State College, PA', 'Syracuse, NY', 'Albany, NY', 'Saratoga Springs, NY',
  'Amherst, MA', 'Worcester, MA', 'Hanover, NH', 'Bar Harbor, ME', 'Newport, RI',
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

  if (profile.status) {
    const strictLabel = normalizeStrictStatusLabel(profile.status);
    profile.statusLabel = strictLabel;
    assignedStatusByPerson.set(cKey, { status: profile.status, label: strictLabel });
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

export function allocateUniqueLocationForPerson(
  personName: string,
  preferredLocation?: string
): string {
  const canonicalKey = canonicalizeProfilePersonKey(personName);
  const absHash = stableProfileHash(canonicalKey);
  return allocateUniqueLocation(canonicalKey, absHash, preferredLocation);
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

  // 1. Pick a strictly unique connectionsCount across a wide realistic range (340..4950)
  let connectionsCount = 340 + ((absHash * 31 + 17) % 4610);
  for (let step = 0; step < 5000; step++) {
    const candidate = 340 + ((absHash * 31 + step * 19 + 17) % 4610);
    if (!usedConnectionsCounts.has(candidate)) {
      connectionsCount = candidate;
      break;
    }
  }

  // 2. Vary communitiesCount randomly between 5 and 30 across profiles (preferring globally unused counts first)
  let communitiesCount = 5 + ((absHash * 7 + 5) % 26);
  let foundUniqueComm = false;
  for (let step = 0; step < 26; step++) {
    const candidate = 5 + ((absHash * 7 + step * 11 + 5) % 26);
    if (!usedCommunitiesCounts.has(candidate)) {
      communitiesCount = candidate;
      foundUniqueComm = true;
      break;
    }
  }

  // Once all 26 values in 5..30 are claimed, pick a varied count in 5..30 with a unique (communities, connections) pair
  if (!foundUniqueComm) {
    for (let step = 0; step < 26; step++) {
      const candidate = 5 + ((absHash * 13 + step * 7 + 3) % 26);
      const sig = `${candidate}|${connectionsCount}`;
      if (!usedCountPairs.has(sig)) {
        communitiesCount = candidate;
        break;
      }
    }
  }

  const pair = { communitiesCount, connectionsCount };
  usedConnectionsCounts.add(connectionsCount);
  usedCommunitiesCounts.add(communitiesCount);
  usedCountPairs.add(`${communitiesCount}|${connectionsCount}`);
  assignedCountsByPerson.set(personKey, pair);
  return pair;
}

/**
 * Returns globally unique, deterministic total communities & connections counts for any profile.
 */
export function getUniqueProfileCounts(personName: string): {
  communitiesCount: number;
  connectionsCount: number;
} {
  const key = canonicalizeProfilePersonKey(personName);
  const absHash = stableProfileHash(key);
  return allocateUniqueCounts(key, absHash);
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
      bio: existing.bio,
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
      statusLabel: normalizeStrictStatusLabel(existing.status || allocatedStatus.status),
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

  const distinctBio = allocateUniqueBioForPerson({
    name: authorName,
    absHash,
    preferredBio: mergedContext.bio,
    role: mergedContext.role,
    headline: authorHeadline || rosterMeta?.headline,
    workplace,
  });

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

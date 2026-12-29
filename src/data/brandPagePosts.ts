import { Post } from '../types/social';
import { getBrandPostMedia } from '../utils/hashtagPostMedia';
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
  portraitAntonZeilinger,
  portraitJasonZhao,
  portraitKaelenMiller,
  portraitKenjiTakahashi,
  portraitMalikWashington,
  portraitMateoSilva,
} from './mockData';

interface PageAuthor {
  id: string;
  name: string;
  avatar: string;
  headline: string;
}

interface PagePostSeed {
  author: PageAuthor;
  timestamp: string;
  content: string;
  tags: string[];
  likes: number;
  insightful: number;
  brilliant: number;
  comments: number;
  shares: number;
}

const A: Record<string, PageAuthor> = {
  alexander: {
    id: 'user_alexander',
    name: 'Alexander Patrick',
    avatar: portraitAlexanderPatrick,
    headline: 'Venture Systems Partner · Deep Tech',
  },
  anna: {
    id: 'user_anna',
    name: 'Anna San',
    avatar: portraitAnnaSan,
    headline: 'Product Strategist & Design Systems Lead',
  },
  elena: {
    id: 'user_elena',
    name: 'Dr. Elena Rostova',
    avatar: portraitElenaRostova,
    headline: 'Computational Physicist & Research Lead',
  },
  hiroshi: {
    id: 'user_hiroshi',
    name: 'Dr. Hiroshi Tanaka',
    avatar: portraitHiroshiTanaka,
    headline: 'Principal Systems Architect & Fellow',
  },
  liam: {
    id: 'user_liam',
    name: 'Liam Chen',
    avatar: portraitLiamChen,
    headline: 'Kernel & Distributed Systems Engineer',
  },
  marcus: {
    id: 'user_marcus',
    name: 'Dr. Marcus Vance',
    avatar: portraitMarcusVance,
    headline: 'Applied Scientist & Technical Author',
  },
  priya: {
    id: 'user_priya',
    name: 'Priya Patel',
    avatar: portraitPriyaPatel,
    headline: 'Founder & Robotics Hardware Engineer',
  },
  zoe: {
    id: 'user_zoe',
    name: 'Zoe Kim',
    avatar: portraitZoeKim,
    headline: 'Industrial Designer & Field Researcher',
  },
  tariq: {
    id: 'user_tariq',
    name: 'Tariq Al-Mansoor',
    avatar: portraitTariqAlmansoor,
    headline: 'Cryptography & Security Protocol Lead',
  },
  amara: {
    id: 'user_amara',
    name: 'Amara Okafor',
    avatar: portraitAmaraOkafor,
    headline: 'Climate Grid & Energy Storage Architect',
  },
  george: {
    id: 'user_george',
    name: 'George Allan',
    avatar: portraitGeorgeAllan,
    headline: 'Acoustic Engineer & Spatial Sound Designer',
  },
  classie: {
    id: 'user_classie',
    name: 'Classie Willey',
    avatar: portraitClassieWilley,
    headline: 'Ethics Fellow & Long-Form Essayist',
  },
  mac: {
    id: 'user_mac',
    name: 'Mac Roseville',
    avatar: portraitMacRoseville,
    headline: 'Alpine Conservationist & Trail Cartographer',
  },
  astrid: {
    id: 'user_astrid',
    name: 'Astrid Lindholm',
    avatar: portraitAstridLindholm,
    headline: 'Neurotechnology & Open Science Researcher',
  },
  camille: {
    id: 'user_camille',
    name: 'Camille Laurent',
    avatar: portraitCamilleLaurent,
    headline: 'Culinary Scientist & Roastery Director',
  },
  evelyn: {
    id: 'user_evelyn',
    name: 'Evelyn Foster',
    avatar: portraitEvelynFoster,
    headline: 'Organizational Psychologist & Work Strategist',
  },
  maya: {
    id: 'user_maya',
    name: 'Maya Lin',
    avatar: portraitMayaLin,
    headline: 'Graphics Programmer & Creative Technologist',
  },
  nadia: {
    id: 'user_nadia',
    name: 'Nadia Chernova',
    avatar: portraitNadiaChernova,
    headline: 'Aerospace Guidance & Orbital Mission Engineer',
  },
  kira: {
    id: 'user_kira',
    name: 'Kira Halvorsen',
    avatar: portraitKiraHalvorsen,
    headline: 'Compiler Infrastructure & Silicon Lead',
  },
  anton: {
    id: 'user_anton',
    name: 'Dr. Anton Zeilinger',
    avatar: portraitAntonZeilinger,
    headline: 'Quantum Optics & Photonics Investigator',
  },
  jason: {
    id: 'user_jason',
    name: 'Jason Zhao',
    avatar: portraitJasonZhao,
    headline: 'ML Systems Engineer & Inference Specialist',
  },
  kaelen: {
    id: 'user_kaelen',
    name: 'Kaelen Miller',
    avatar: portraitKaelenMiller,
    headline: 'Outdoor Gear Tester & Backcountry Guide',
  },
  kenji: {
    id: 'user_kenji',
    name: 'Kenji Takahashi',
    avatar: portraitKenjiTakahashi,
    headline: 'Embedded Firmware & Mechatronics Lead',
  },
  malik: {
    id: 'user_malik',
    name: 'Malik Washington',
    avatar: portraitMalikWashington,
    headline: 'Open-Source Maintainer & Policy Advocate',
  },
  mateo: {
    id: 'user_mateo',
    name: 'Mateo Silva',
    avatar: portraitMateoSilva,
    headline: 'Observational Astronomer & Instrument Designer',
  },
};

const BRAND_SEEDS: Record<string, { communityName: string; color: string; posts: PagePostSeed[] }> = {
  a16z: {
    communityName: 'Andreessen Horowitz',
    color: 'indigo',
    posts: [
      {
        author: A.alexander,
        timestamp: '2h ago',
        content:
          'Walked out of this morning’s a16z Infrastructure Summit convinced that power-aware routing is the new database indexing. Teams that co-design scheduler policy with rack telemetry are cutting inference bills by 38% without shrinking model quality.',
        tags: ['a16z', 'AIStartups', 'VentureCapital'],
        likes: 114,
        insightful: 62,
        brilliant: 29,
        comments: 31,
        shares: 19,
      },
      {
        author: A.priya,
        timestamp: '9h ago',
        content:
          'Re-read the latest a16z American Dynamism memo on domestic actuator supply chains. Hardware founders who lock down precision machining partners before Series A are shipping twice as fast as peers stuck waiting on overseas tolerances.',
        tags: ['a16z', 'DeepTech', 'Hardware'],
        likes: 87,
        insightful: 49,
        brilliant: 24,
        comments: 22,
        shares: 14,
      },
      {
        author: A.jason,
        timestamp: '1d ago',
        content:
          'Favorite takeaway from the a16z bio-compute roundtable: wet-lab automation only compounds when experimental metadata is versioned like production code. Clean assay schemas beat brute-force parameter sweeps every time.',
        tags: ['a16z', 'BioTech', 'Startups'],
        likes: 73,
        insightful: 41,
        brilliant: 18,
        comments: 17,
        shares: 11,
      },
    ],
  },
  ycombinator: {
    communityName: 'Y Combinator',
    color: 'violet',
    posts: [
      {
        author: A.anna,
        timestamp: '3h ago',
        content:
          'Twelve minutes of brutally honest office hours saved our team six months of roadmap drift. Our partner asked one question: "Which three users would call you tonight if this disappeared?" We cut four side features that same afternoon.',
        tags: ['YCombinator', 'Startups', 'ProductStrategy'],
        likes: 142,
        insightful: 78,
        brilliant: 36,
        comments: 44,
        shares: 27,
      },
      {
        author: A.liam,
        timestamp: '14h ago',
        content:
          'Demo Day decks have gotten refreshingly short again. The sharpest YC batch teams showed a 40-second live workflow, one retention cohort chart, and zero buzzword filler.',
        tags: ['YCombinator', 'Funding', 'Founders'],
        likes: 96,
        insightful: 51,
        brilliant: 22,
        comments: 28,
        shares: 16,
      },
      {
        author: A.malik,
        timestamp: '2d ago',
        content:
          'Built our first paying customer integration in 48 hours using the classic "do things that don’t scale" playbook—manual CSV imports over a shared Slack channel until we actually understood the edge cases.',
        tags: ['YCombinator', 'IndieHackers', 'Startups'],
        likes: 119,
        insightful: 64,
        brilliant: 31,
        comments: 35,
        shares: 21,
      },
    ],
  },
  stanfordai: {
    communityName: 'Stanford AI Lab',
    color: 'indigo',
    posts: [
      {
        author: A.marcus,
        timestamp: '4h ago',
        content:
          'Just finished replicating the Stanford AI Lab test-time verification ablation on mathematical reasoning benchmarks. Giving a compact 7B verifier extra search budget beat a 10x larger greedy model on multi-step proofs.',
        tags: ['StanfordAI', 'MachineLearning', 'AIResearch'],
        likes: 138,
        insightful: 91,
        brilliant: 47,
        comments: 39,
        shares: 33,
      },
      {
        author: A.priya,
        timestamp: '12h ago',
        content:
          'The bimanual visuomotor policy demos coming out of SAIL this quarter are remarkable—folding deformable cloth with zero motion-capture markers and only wrist-mounted RGB cameras.',
        tags: ['StanfordAI', 'Robotics', 'EmbodiedAI'],
        likes: 105,
        insightful: 58,
        brilliant: 34,
        comments: 26,
        shares: 24,
      },
      {
        author: A.astrid,
        timestamp: '2d ago',
        content:
          'Appreciating how clearly Stanford’s foundation model transparency index separates training data lineage from downstream evaluation claims. Every applied team should borrow their audit checklist.',
        tags: ['StanfordAI', 'AIEthics', 'OpenScience'],
        likes: 84,
        insightful: 52,
        brilliant: 21,
        comments: 19,
        shares: 15,
      },
    ],
  },
  neuralmesh: {
    communityName: 'NeuralMesh',
    color: 'violet',
    posts: [
      {
        author: A.hiroshi,
        timestamp: '1h ago',
        content:
          'Switched our multi-agent planner onto NeuralMesh’s deterministic tool-replay harness today. Reproducing a flaky reasoning chain with bit-exact state snapshots dropped our debugging cycle from hours to minutes.',
        tags: ['NeuralMesh', 'AutonomousAgents', 'DistributedSystems'],
        likes: 92,
        insightful: 57,
        brilliant: 28,
        comments: 24,
        shares: 17,
      },
      {
        author: A.jason,
        timestamp: '8h ago',
        content:
          'Benchmarking peer-to-peer KV-cache sharing across four edge workstations on NeuralMesh. Speculative decoding over 10GbE LAN actually held sub-28ms inter-token latency for our local coding copilot.',
        tags: ['NeuralMesh', 'MachineLearning', 'Systems'],
        likes: 109,
        insightful: 66,
        brilliant: 35,
        comments: 29,
        shares: 22,
      },
      {
        author: A.tariq,
        timestamp: '1d ago',
        content:
          'Implemented signed capability tokens between NeuralMesh worker nodes so specialist sub-agents can query read-only indexes without ever holding database write credentials.',
        tags: ['NeuralMesh', 'Security', 'AIInfrastructure'],
        likes: 76,
        insightful: 48,
        brilliant: 19,
        comments: 16,
        shares: 12,
      },
    ],
  },
  cerebras: {
    communityName: 'Cerebras Systems',
    color: 'indigo',
    posts: [
      {
        author: A.kira,
        timestamp: '5h ago',
        content:
          'Seeing wafer-scale SRAM keep an entire 70B parameter checkpoint resident on-chip completely changes how you think about memory bandwidth walls. Zero off-chip HBM stalls during long-context generation.',
        tags: ['Cerebras', 'Hardware', 'MachineLearning'],
        likes: 127,
        insightful: 74,
        brilliant: 41,
        comments: 33,
        shares: 25,
      },
      {
        author: A.elena,
        timestamp: '16h ago',
        content:
          'Our fluid-dynamics stencil solver ran 40x faster on a single wafer-scale engine than across our previous multi-node InfiniBand cluster—mostly because halo exchange stays entirely on silicon.',
        tags: ['Cerebras', 'HPC', 'Physics'],
        likes: 94,
        insightful: 61,
        brilliant: 32,
        comments: 21,
        shares: 18,
      },
      {
        author: A.jason,
        timestamp: '2d ago',
        content:
          'Sub-second code generation at 2,000+ tokens/sec makes interactive test-driven synthesis feel genuinely different from waiting on a blinking cursor. Latency unlocks entirely new IDE loops.',
        tags: ['Cerebras', 'Inference', 'DeveloperTools'],
        likes: 112,
        insightful: 53,
        brilliant: 26,
        comments: 27,
        shares: 20,
      },
    ],
  },
  nvidia: {
    communityName: 'NVIDIA Compute',
    color: 'indigo',
    posts: [
      {
        author: A.kira,
        timestamp: '2h ago',
        content:
          'Fused our rotary embedding and RMSNorm passes into a single persistent CUDA warp kernel—saved 1.4ms per decoder layer on H100 just by eliminating redundant global memory round-trips.',
        tags: ['CUDA', 'GPU', 'Systems'],
        likes: 131,
        insightful: 84,
        brilliant: 43,
        comments: 37,
        shares: 29,
      },
      {
        author: A.maya,
        timestamp: '11h ago',
        content:
          'Shared-memory bank conflict profiling in Nsight Compute caught a tiny stride-32 padding bug that doubled our ray-marching throughput overnight. Never guess before looking at the roofline chart.',
        tags: ['CUDA', 'Graphics', 'Performance'],
        likes: 98,
        insightful: 63,
        brilliant: 27,
        comments: 24,
        shares: 19,
      },
      {
        author: A.jason,
        timestamp: '1d ago',
        content:
          'Testing FP8 dynamic scaling with Tensor Core MMA instructions on mixed-precision audio transformers. Accuracy stayed within 0.08 WER while batch capacity jumped nearly 1.8x.',
        tags: ['CUDA', 'MachineLearning', 'DeepLearning'],
        likes: 86,
        insightful: 54,
        brilliant: 23,
        comments: 18,
        shares: 15,
      },
    ],
  },
  mlir: {
    communityName: 'MLIR & LLVM',
    color: 'violet',
    posts: [
      {
        author: A.kira,
        timestamp: '3h ago',
        content:
          'Wrote a clean Linalg-to-Vector lowering pass in MLIR that automatically tiles irregular sparse matrix blocks. Having one dialect stack from graph fusion down to AVX-512 intrinsics is a superpower.',
        tags: ['MLIR', 'Compilers', 'Systems'],
        likes: 89,
        insightful: 64,
        brilliant: 31,
        comments: 23,
        shares: 18,
      },
      {
        author: A.liam,
        timestamp: '15h ago',
        content:
          'Tracking down an alias-analysis regression in LLVM 19 reminded me how valuable `llvm-reduce` is. Shrunk a 14,000-line IR reproducer down to 19 crystal-clear lines in under two minutes.',
        tags: ['MLIR', 'LLVM', 'OpenSource'],
        likes: 104,
        insightful: 71,
        brilliant: 29,
        comments: 26,
        shares: 21,
      },
      {
        author: A.hiroshi,
        timestamp: '2d ago',
        content:
          'Custom MLIR dialects for hardware accelerators let verification engineers inspect buffer lifetimes before a single line of RTL is emitted. Compiler design and chip architecture are merging fast.',
        tags: ['MLIR', 'Hardware', 'Architecture'],
        likes: 77,
        insightful: 49,
        brilliant: 24,
        comments: 15,
        shares: 13,
      },
    ],
  },
  riscv: {
    communityName: 'RISC-V International',
    color: 'indigo',
    posts: [
      {
        author: A.kenji,
        timestamp: '4h ago',
        content:
          'Booted mainline Linux on our custom RV64GC + Vector 1.0 FPGA softcore this morning. Vector-length-agnostic loops meant the exact same DSP binary scaled seamlessly from 128-bit to 512-bit lanes.',
        tags: ['RISCV', 'Hardware', 'Embedded'],
        likes: 118,
        insightful: 72,
        brilliant: 38,
        comments: 31,
        shares: 24,
      },
      {
        author: A.hiroshi,
        timestamp: '13h ago',
        content:
          'Open ISA governance matters most when students and small labs can tape out real silicon via SkyWater without signing six-figure proprietary core licensing agreements.',
        tags: ['RISCV', 'OpenHardware', 'Silicon'],
        likes: 95,
        insightful: 58,
        brilliant: 27,
        comments: 22,
        shares: 17,
      },
      {
        author: A.liam,
        timestamp: '2d ago',
        content:
          'Benchmarked the RISC-V bit-manipulation extension (Zbb/Zba) on our Rust packet parser—code size shrank by 11% and branch mispredicts fell noticeably on tight TLV decoding.',
        tags: ['RISCV', 'Rust', 'Systems'],
        likes: 82,
        insightful: 51,
        brilliant: 20,
        comments: 18,
        shares: 14,
      },
    ],
  },
  realworldcrypto: {
    communityName: 'Real-World Crypto',
    color: 'violet',
    posts: [
      {
        author: A.tariq,
        timestamp: '2h ago',
        content:
          'Finished auditing a hybrid X25519 + ML-KEM-768 handshake deployment across mobile clients. Handshake latency rose by just 1.9ms on 4G while giving forward secrecy against harvest-now-decrypt-later adversaries.',
        tags: ['RealWorldCrypto', 'PostQuantum', 'Cryptography'],
        likes: 124,
        insightful: 83,
        brilliant: 44,
        comments: 34,
        shares: 28,
      },
      {
        author: A.liam,
        timestamp: '10h ago',
        content:
          'Constant-time testing with `dudect` caught a compiler-introduced branch inside an elliptic-curve scalar multiplication helper. Never assume `-O3` preserves your constant-time intent without checking disassembly.',
        tags: ['RealWorldCrypto', 'Security', 'Systems'],
        likes: 106,
        insightful: 75,
        brilliant: 36,
        comments: 27,
        shares: 23,
      },
      {
        author: A.malik,
        timestamp: '2d ago',
        content:
          'Passkey recovery flows are finally getting the usability rigor they deserve—threshold social recovery with hardware-bound attestations feels miles ahead of 24-word paper seed phrases.',
        tags: ['RealWorldCrypto', 'Privacy', 'Authentication'],
        likes: 91,
        insightful: 54,
        brilliant: 22,
        comments: 25,
        shares: 16,
      },
    ],
  },
  cronium: {
    communityName: 'Cronium Core',
    color: 'indigo',
    posts: [
      {
        author: A.anna,
        timestamp: '1h ago',
        content:
          'Designing Nest discovery around shared goals and curiosity instead of follower clout completely changes the first-day vibe. New members jump straight into substantive threads instead of lurking for weeks.',
        tags: ['Cronium', 'CommunityDesign', 'Product'],
        likes: 136,
        insightful: 69,
        brilliant: 33,
        comments: 41,
        shares: 26,
      },
      {
        author: A.liam,
        timestamp: '7h ago',
        content:
          'Shipped local-first message hydration for Nest channels so switching between active discussions feels instantaneous even on shaky train Wi-Fi.',
        tags: ['Cronium', 'Engineering', 'Performance'],
        likes: 99,
        insightful: 52,
        brilliant: 25,
        comments: 23,
        shares: 15,
      },
      {
        author: A.zoe,
        timestamp: '1d ago',
        content:
          'Small detail I love in Cronium’s typography pass: softening card contrast and tightening header rhythm makes long-form technical posts way easier to read late at night.',
        tags: ['Cronium', 'DesignSystems', 'UX'],
        likes: 88,
        insightful: 45,
        brilliant: 19,
        comments: 20,
        shares: 13,
      },
    ],
  },
  sep: {
    communityName: 'Stanford Encyclopedia of Philosophy',
    color: 'indigo',
    posts: [
      {
        author: A.classie,
        timestamp: '3h ago',
        content:
          'Spent two quiet hours with the newly revised SEP entry on Epistemic Injustice. The updated bibliography on testimony in clinical and algorithmic settings is an extraordinary bridge between theory and daily life.',
        tags: ['StanfordPhilosophy', 'Epistemology', 'Philosophy'],
        likes: 108,
        insightful: 79,
        brilliant: 38,
        comments: 29,
        shares: 24,
      },
      {
        author: A.marcus,
        timestamp: '14h ago',
        content:
          'Whenever a technical debate turns circular, checking the SEP entry on Scientific Realism or Causation clarifies half the hidden premises within ten minutes. Peer-reviewed open reference works are a public treasure.',
        tags: ['StanfordPhilosophy', 'PhilosophyOfScience', 'CriticalThinking'],
        likes: 93,
        insightful: 64,
        brilliant: 31,
        comments: 21,
        shares: 19,
      },
      {
        author: A.evelyn,
        timestamp: '2d ago',
        content:
          'Assigning the SEP article on Moral Responsibility alongside modern decision-science papers sparked the sharpest seminar discussion we’ve had all semester.',
        tags: ['StanfordPhilosophy', 'Ethics', 'ReadingNotes'],
        likes: 76,
        insightful: 51,
        brilliant: 22,
        comments: 17,
        shares: 14,
      },
    ],
  },
  aeon: {
    communityName: 'Aeon Ideas & Essays',
    color: 'violet',
    posts: [
      {
        author: A.classie,
        timestamp: '4h ago',
        content:
          'Today’s Aeon essay on how mapmakers drew uncharted coastlines in the 16th century hit hard—admitting where knowledge ends used to be considered a mark of intellectual honesty, not weakness.',
        tags: ['AeonEssays', 'HistoryOfIdeas', 'Essays'],
        likes: 121,
        insightful: 82,
        brilliant: 40,
        comments: 34,
        shares: 29,
      },
      {
        author: A.zoe,
        timestamp: '12h ago',
        content:
          'Still thinking about the Aeon piece on boredom as the soil of original thought. Turning off podcasts during my morning walk brought back three notebook ideas I’d been stuck on all month.',
        tags: ['AeonEssays', 'SlowLiving', 'Creativity'],
        likes: 104,
        insightful: 63,
        brilliant: 27,
        comments: 28,
        shares: 22,
      },
      {
        author: A.elena,
        timestamp: '2d ago',
        content:
          'Few publications let scientists write in full historical sweep the way Aeon does. That piece tracing thermodynamic entropy from steam engines to cellular memory is pure gold.',
        tags: ['AeonEssays', 'ScienceWriting', 'Perspective'],
        likes: 89,
        insightful: 59,
        brilliant: 26,
        comments: 18,
        shares: 17,
      },
    ],
  },
  oxfordethics: {
    communityName: 'Oxford Uehiro Institute',
    color: 'indigo',
    posts: [
      {
        author: A.classie,
        timestamp: '5h ago',
        content:
          'Reading the Oxford Uehiro working paper on cognitive enhancement and fair access in education. Their distinction between restorative tools and positional arms races cuts straight through noisy headlines.',
        tags: ['OxfordEthics', 'AppliedEthics', 'Philosophy'],
        likes: 97,
        insightful: 71,
        brilliant: 34,
        comments: 26,
        shares: 21,
      },
      {
        author: A.astrid,
        timestamp: '15h ago',
        content:
          'Bioethics panels at Oxford consistently ask the uncomfortable engineering question: once a neural prosthetic shapes mood or memory, who owns the calibration parameters?',
        tags: ['OxfordEthics', 'Neuroethics', 'Bioethics'],
        likes: 88,
        insightful: 62,
        brilliant: 29,
        comments: 23,
        shares: 18,
      },
      {
        author: A.malik,
        timestamp: '2d ago',
        content:
          'Great seminar recap from Uehiro on intergenerational justice and climate discount rates—small shifts in moral weighting change infrastructure priorities across an entire century.',
        tags: ['OxfordEthics', 'ClimateEthics', 'PublicPolicy'],
        likes: 79,
        insightful: 55,
        brilliant: 24,
        comments: 19,
        shares: 15,
      },
    ],
  },
  alltrails: {
    communityName: 'AllTrails Collective',
    color: 'indigo',
    posts: [
      {
        author: A.mac,
        timestamp: '2h ago',
        content:
          'Uploaded fresh snowline conditions and creek-crossing notes for the North Cascades ridge loop. Early-season trail reports save fellow hikers from packing the wrong traction.',
        tags: ['AllTrailsCollective', 'Hiking', 'TrailReports'],
        likes: 116,
        insightful: 54,
        brilliant: 22,
        comments: 31,
        shares: 20,
      },
      {
        author: A.kaelen,
        timestamp: '9h ago',
        content:
          'Tested offline topo routing on a 19-mile desert canyon traverse with zero cell signal—battery stayed above 72% in airplane mode and every cairn junction matched the contour lines.',
        tags: ['AllTrailsCollective', 'Outdoors', 'Navigation'],
        likes: 94,
        insightful: 46,
        brilliant: 19,
        comments: 24,
        shares: 15,
      },
      {
        author: A.zoe,
        timestamp: '1d ago',
        content:
          'Built a shared weekend list of sunrise overlooks within 90 minutes of transit stops so car-free hikers in our city Nest can join Saturday mornings effortlessly.',
        tags: ['AllTrailsCollective', 'UrbanHiking', 'Nature'],
        likes: 109,
        insightful: 58,
        brilliant: 26,
        comments: 27,
        shares: 23,
      },
    ],
  },
  sierraclub: {
    communityName: 'Sierra Club Outdoors',
    color: 'violet',
    posts: [
      {
        author: A.mac,
        timestamp: '3h ago',
        content:
          'Thirty-four volunteers cleared two miles of invasive Scotch broom along the coastal watershed trail this Saturday. Wild lupine seedlings were already breaking through the restored slope.',
        tags: ['SierraClub', 'Conservation', 'Stewardship'],
        likes: 132,
        insightful: 67,
        brilliant: 30,
        comments: 35,
        shares: 26,
      },
      {
        author: A.amara,
        timestamp: '13h ago',
        content:
          'Attended the local Sierra Club chapter hearing on municipal transit electrification and urban tree canopy targets. Grassroots data sheets genuinely moved two swing votes on the council.',
        tags: ['SierraClub', 'Sustainability', 'PublicLands'],
        likes: 98,
        insightful: 59,
        brilliant: 24,
        comments: 21,
        shares: 18,
      },
      {
        author: A.kaelen,
        timestamp: '2d ago',
        content:
          'Led an introductory backpacking workshop for twelve first-time campers—watching folks pitch their first tarp and spot the Milky Way outside city light pollution never gets old.',
        tags: ['SierraClub', 'Outdoors', 'Backpacking'],
        likes: 114,
        insightful: 51,
        brilliant: 25,
        comments: 29,
        shares: 19,
      },
    ],
  },
  patagonia: {
    communityName: 'Patagonia Field Notes',
    color: 'indigo',
    posts: [
      {
        author: A.kaelen,
        timestamp: '4h ago',
        content:
          'Ten winters on the same hardshell jacket—patched the left cuff at a Worn Wear repair van and reproofed the DWR seam tape. Gear that earns its scuffs beats disposable fast fashion every season.',
        tags: ['PatagoniaFieldNotes', 'RepairCulture', 'Outdoors'],
        likes: 145,
        insightful: 73,
        brilliant: 35,
        comments: 38,
        shares: 31,
      },
      {
        author: A.mac,
        timestamp: '15h ago',
        content:
          'Loved the river-restoration dispatch from the Klamath basin—watching Chinook salmon reclaim tributaries less than a year after dam removal is proof ecosystems know how to heal when given room.',
        tags: ['PatagoniaFieldNotes', 'Rivers', 'Conservation'],
        likes: 128,
        insightful: 81,
        brilliant: 42,
        comments: 30,
        shares: 27,
      },
      {
        author: A.zoe,
        timestamp: '2d ago',
        content:
          'Studying recycled fishnet nylon weaves from Patagonia’s materials lab for our industrial design studio. Tensile performance matched virgin yarn with a fraction of the embodied carbon.',
        tags: ['PatagoniaFieldNotes', 'MaterialDesign', 'Sustainability'],
        likes: 91,
        insightful: 56,
        brilliant: 23,
        comments: 19,
        shares: 16,
      },
    ],
  },
  hbr: {
    communityName: 'Harvard Business Review',
    color: 'indigo',
    posts: [
      {
        author: A.evelyn,
        timestamp: '2h ago',
        content:
          'The new HBR study on "decision latency" nailed something every growing org feels: teams rarely stall from lack of talent—they stall when nobody knows who holds final sign-off on reversible choices.',
        tags: ['HarvardBusinessReview', 'Leadership', 'Management'],
        likes: 119,
        insightful: 77,
        brilliant: 33,
        comments: 32,
        shares: 25,
      },
      {
        author: A.anna,
        timestamp: '11h ago',
        content:
          'Applied the HBR pre-mortem exercise before our Q3 launch: asking everyone to write down why the release failed six months from now surfaced two billing edge cases nobody had voiced in regular standups.',
        tags: ['HarvardBusinessReview', 'Strategy', 'ProductManagement'],
        likes: 103,
        insightful: 68,
        brilliant: 28,
        comments: 24,
        shares: 21,
      },
      {
        author: A.alexander,
        timestamp: '2d ago',
        content:
          'Strong reminder from HBR’s longitudinal board survey: middle managers who spend 20% of their week coaching rather than status-chasing cut team attrition nearly in half.',
        tags: ['HarvardBusinessReview', 'Workplace', 'Culture'],
        likes: 94,
        insightful: 61,
        brilliant: 22,
        comments: 20,
        shares: 17,
      },
    ],
  },
  stripepress: {
    communityName: 'Stripe Press',
    color: 'violet',
    posts: [
      {
        author: A.anna,
        timestamp: '3h ago',
        content:
          'Re-reading *Working in Public* from Stripe Press while rethinking maintainer burnout in our open-source Nest. Nadia Asparouhova’s taxonomy of stadium vs. federation projects aged remarkably well.',
        tags: ['StripePress', 'OpenSource', 'Books'],
        likes: 126,
        insightful: 74,
        brilliant: 37,
        comments: 29,
        shares: 24,
      },
      {
        author: A.hiroshi,
        timestamp: '14h ago',
        content:
          'Finished *Where Is My Flying Car?* and *Scaling People* back-to-back. Stripe Press has quietly built the most cohesive bookshelf on institutional progress and technical execution.',
        tags: ['StripePress', 'ProgressStudies', 'EngineeringLeadership'],
        likes: 101,
        insightful: 59,
        brilliant: 26,
        comments: 23,
        shares: 18,
      },
      {
        author: A.zoe,
        timestamp: '2d ago',
        content:
          'As a print-nerd, the tactile cloth bindings, sewn spines, and typographic grids on Stripe Press editions make physical books feel like heirloom software.',
        tags: ['StripePress', 'Typography', 'BookDesign'],
        likes: 112,
        insightful: 48,
        brilliant: 24,
        comments: 25,
        shares: 16,
      },
    ],
  },
  calmwork: {
    communityName: 'Calm Company Collective',
    color: 'indigo',
    posts: [
      {
        author: A.evelyn,
        timestamp: '3h ago',
        content:
          'We replaced Monday morning status meetings with a 3-bullet written digest posted before 10am. Our engineers reclaimed 4.5 hours of uninterrupted morning focus in week one.',
        tags: ['CalmWork', 'AsyncWork', 'RemoteWork'],
        likes: 137,
        insightful: 84,
        brilliant: 36,
        comments: 39,
        shares: 28,
      },
      {
        author: A.anna,
        timestamp: '12h ago',
        content:
          'Setting explicit response-time norms ("Slack is not an emergency pager; 4-hour replies are completely fine") lowered collective cortisol more than any wellness stipend ever did.',
        tags: ['CalmWork', 'Workplace', 'Focus'],
        likes: 115,
        insightful: 69,
        brilliant: 31,
        comments: 27,
        shares: 22,
      },
      {
        author: A.malik,
        timestamp: '2d ago',
        content:
          'Six-week build cycles followed by a one-week cooldown for bug cleanup and refactoring kept our 9-person product team shipping steadily for three straight years with zero burnout exits.',
        tags: ['CalmWork', 'Culture', 'SustainablePace'],
        likes: 96,
        insightful: 60,
        brilliant: 25,
        comments: 21,
        shares: 17,
      },
    ],
  },
  breakthrough: {
    communityName: 'Breakthrough Energy',
    color: 'indigo',
    posts: [
      {
        author: A.amara,
        timestamp: '2h ago',
        content:
          'Reviewing the latest green-steel pilot metrics from Breakthrough Energy Fellows: hydrogen direct-reduction furnaces hit commercial parity once renewable electrolyzer utilization crossed 65%.',
        tags: ['BreakthroughEnergy', 'CleanTech', 'Decarbonization'],
        likes: 122,
        insightful: 79,
        brilliant: 39,
        comments: 28,
        shares: 24,
      },
      {
        author: A.elena,
        timestamp: '10h ago',
        content:
          'Enhanced geothermal closed-loop wells are finally moving from slide decks to baseload megawatts—24/7 carbon-free heat with a surface footprint smaller than a suburban parking lot.',
        tags: ['BreakthroughEnergy', 'Geothermal', 'CleanEnergy'],
        likes: 108,
        insightful: 66,
        brilliant: 34,
        comments: 24,
        shares: 20,
      },
      {
        author: A.alexander,
        timestamp: '2d ago',
        content:
          'First-of-a-kind climate factories need project-finance debt just as much as venture equity. Seeing catalytic guarantees unlock industrial heat-battery plants is hugely encouraging.',
        tags: ['BreakthroughEnergy', 'ClimateFinance', 'EnergyStorage'],
        likes: 87,
        insightful: 53,
        brilliant: 21,
        comments: 18,
        shares: 14,
      },
    ],
  },
  mitclimate: {
    communityName: 'MIT Climate Portal',
    color: 'violet',
    posts: [
      {
        author: A.amara,
        timestamp: '4h ago',
        content:
          'MIT Climate Portal’s explainer on ocean alkalinity enhancement lays out the monitoring gaps so honestly—measuring carbon drawdown in open currents is harder than the chemistry itself.',
        tags: ['MITClimate', 'ClimateScience', 'CarbonRemoval'],
        likes: 102,
        insightful: 72,
        brilliant: 33,
        comments: 23,
        shares: 19,
      },
      {
        author: A.marcus,
        timestamp: '13h ago',
        content:
          'Shared MIT’s grid-interconnection queue study with our municipal energy working group. Dynamic line rating on existing transmission corridors unlocks 15–25% extra capacity before new towers are built.',
        tags: ['MITClimate', 'GridModernization', 'CleanEnergy'],
        likes: 95,
        insightful: 64,
        brilliant: 28,
        comments: 21,
        shares: 17,
      },
      {
        author: A.mac,
        timestamp: '2d ago',
        content:
          'Appreciating the plain-language breakdown of soil carbon persistence vs. fast-cycling biomass—essential reading before anyone signs off on corporate offset claims.',
        tags: ['MITClimate', 'Sustainability', 'Ecology'],
        likes: 84,
        insightful: 57,
        brilliant: 22,
        comments: 16,
        shares: 15,
      },
    ],
  },
  nrel: {
    communityName: 'NREL Energy Lab',
    color: 'indigo',
    posts: [
      {
        author: A.amara,
        timestamp: '3h ago',
        content:
          'Pulled the updated NREL ATB 2026 cost curves into our microgrid sizing model—4-hour LFP battery packs paired with bifacial solar now undercut peaker gas plants across 80% of our test regions.',
        tags: ['NREL', 'SolarEnergy', 'BatteryStorage'],
        likes: 117,
        insightful: 76,
        brilliant: 35,
        comments: 26,
        shares: 23,
      },
      {
        author: A.elena,
        timestamp: '12h ago',
        content:
          'Perovskite-silicon tandem cells crossing 33% certified efficiency on NREL’s best-research-cell chart—now the entire game is damp-heat encapsulation stability past 20 years.',
        tags: ['NREL', 'Photovoltaics', 'MaterialsScience'],
        likes: 109,
        insightful: 71,
        brilliant: 38,
        comments: 22,
        shares: 20,
      },
      {
        author: A.kenji,
        timestamp: '2d ago',
        content:
          'Simulated grid-forming inverters using NREL’s open-source feeder datasets. Synthetic inertia kept frequency rock-solid through a 35% sudden load step without a single spinning turbine online.',
        tags: ['NREL', 'Microgrid', 'PowerElectronics'],
        likes: 88,
        insightful: 59,
        brilliant: 27,
        comments: 19,
        shares: 15,
      },
    ],
  },
  allenbrain: {
    communityName: 'Allen Brain Institute',
    color: 'indigo',
    posts: [
      {
        author: A.astrid,
        timestamp: '2h ago',
        content:
          'Explored the Allen Brain Cell Atlas spatial transcriptomics release this morning—mapping over 5,000 distinct neuron clusters across whole-brain coordinates with open download scripts is a milestone for neuroscience.',
        tags: ['AllenBrain', 'Neuroscience', 'OpenScience'],
        likes: 129,
        insightful: 88,
        brilliant: 45,
        comments: 31,
        shares: 27,
      },
      {
        author: A.marcus,
        timestamp: '11h ago',
        content:
          'Trained a self-supervised spike-sorting decoder on Allen Neuropixels visual cortex recordings. Cross-session drift alignment improved firing-rate stability by 22% over baseline.',
        tags: ['AllenBrain', 'Neurotech', 'ComputationalNeuro'],
        likes: 94,
        insightful: 65,
        brilliant: 31,
        comments: 20,
        shares: 18,
      },
      {
        author: A.elena,
        timestamp: '2d ago',
        content:
          'Seeing cubic-millimeter electron microscopy connectomes freely browseable in the browser reminds me what open scientific infrastructure looks like at its very best.',
        tags: ['AllenBrain', 'Connectomics', 'Biology'],
        likes: 86,
        insightful: 54,
        brilliant: 26,
        comments: 17,
        shares: 15,
      },
    ],
  },
  broad: {
    communityName: 'Broad Institute',
    color: 'violet',
    posts: [
      {
        author: A.astrid,
        timestamp: '3h ago',
        content:
          'Just wrapped up a journal club on the Broad Institute’s prime-editing delivery vectors. Lipid nanoparticles tuned for extra-hepatic tissues are finally opening the door beyond liver targets.',
        tags: ['BroadInstitute', 'Genomics', 'Biotech'],
        likes: 118,
        insightful: 81,
        brilliant: 40,
        comments: 28,
        shares: 23,
      },
      {
        author: A.jason,
        timestamp: '14h ago',
        content:
          'Running Hail and Terra workflows from Broad on 100k whole-exome cohorts—vectorized variant quality filters turned a three-day cluster bill into a 22-minute notebook run.',
        tags: ['BroadInstitute', 'Bioinformatics', 'DataScience'],
        likes: 91,
        insightful: 60,
        brilliant: 27,
        comments: 19,
        shares: 16,
      },
      {
        author: A.marcus,
        timestamp: '2d ago',
        content:
          'Single-cell perturbation atlases from Broad are giving drug-discovery teams causal readouts instead of correlational gene lists. Huge shift for rare-disease screening.',
        tags: ['BroadInstitute', 'CellBiology', 'OpenScience'],
        likes: 83,
        insightful: 56,
        brilliant: 24,
        comments: 15,
        shares: 13,
      },
    ],
  },
  cern: {
    communityName: 'CERN & Quantum Lab',
    color: 'indigo',
    posts: [
      {
        author: A.anton,
        timestamp: '2h ago',
        content:
          'FPGA Level-1 trigger algorithms at CERN now classify 40 million proton collision events per second in under a microsecond. Real-time hardware ML doesn’t get more unforgiving than that.',
        tags: ['CERN', 'ParticlePhysics', 'FPGA'],
        likes: 141,
        insightful: 93,
        brilliant: 51,
        comments: 36,
        shares: 30,
      },
      {
        author: A.elena,
        timestamp: '12h ago',
        content:
          'Diving into CERN Open Data’s Run-3 Higgs-to-four-lepton datasets with undergrads—watching students reconstruct the 125 GeV invariant-mass peak themselves is unforgettable.',
        tags: ['CERN', 'Physics', 'OpenData'],
        likes: 112,
        insightful: 74,
        brilliant: 35,
        comments: 27,
        shares: 22,
      },
      {
        author: A.hiroshi,
        timestamp: '2d ago',
        content:
          'White Rabbit sub-nanosecond Ethernet synchronization originally built at CERN is now showing up in distributed radio telescopes and quantum repeater testbeds worldwide.',
        tags: ['CERN', 'Quantum', 'Networking'],
        likes: 96,
        insightful: 68,
        brilliant: 32,
        comments: 20,
        shares: 19,
      },
    ],
  },
  aps: {
    communityName: 'American Physical Society',
    color: 'violet',
    posts: [
      {
        author: A.anton,
        timestamp: '4h ago',
        content:
          'Highlights from the APS March Meeting condensed-matter sessions: twisted bilayer graphene devices with ultra-clean hexagonal boron nitride stacks are revealing fractional Chern phases at zero magnetic field.',
        tags: ['APSPhysics', 'CondensedMatter', 'QuantumPhysics'],
        likes: 115,
        insightful: 82,
        brilliant: 44,
        comments: 25,
        shares: 21,
      },
      {
        author: A.elena,
        timestamp: '15h ago',
        content:
          'Love how *Physics Magazine* from APS distills dense PRL papers into crisp visual explainers without watering down the underlying symmetry arguments.',
        tags: ['APSPhysics', 'Physics', 'Research'],
        likes: 89,
        insightful: 58,
        brilliant: 26,
        comments: 18,
        shares: 15,
      },
      {
        author: A.mateo,
        timestamp: '2d ago',
        content:
          'Catching up on the APS Division of Astrophysics white paper on next-generation gravitational-wave interferometers—cryogenic silicon mirrors could push sensitivity an order of magnitude deeper.',
        tags: ['APSPhysics', 'Astrophysics', 'Instrumentation'],
        likes: 97,
        insightful: 64,
        brilliant: 31,
        comments: 21,
        shares: 17,
      },
    ],
  },
  nasa: {
    communityName: 'NASA Jet Propulsion Lab',
    color: 'indigo',
    posts: [
      {
        author: A.nadia,
        timestamp: '2h ago',
        content:
          'Studying JPL’s Deep Space Optical Communications downlink telemetry—beaming laser pulses cleanly across 220 million kilometers changes what planetary science instruments can send home.',
        tags: ['NASAJPL', 'Space', 'OpticalComms'],
        likes: 149,
        insightful: 87,
        brilliant: 49,
        comments: 41,
        shares: 34,
      },
      {
        author: A.kenji,
        timestamp: '11h ago',
        content:
          'JPL’s F Prime open-source flight software framework is still the cleanest example of fault-tolerant embedded C++ architecture I’ve ever read. Static memory allocation everywhere, zero surprises.',
        tags: ['NASAJPL', 'FlightSoftware', 'Embedded'],
        likes: 113,
        insightful: 76,
        brilliant: 37,
        comments: 29,
        shares: 25,
      },
      {
        author: A.priya,
        timestamp: '2d ago',
        content:
          'The Europa Clipper magnetometer boom deployment test footage is mechanical poetry—folding a 28-foot precision mast into a shoebox fairing and trusting it to latch cleanly in Jovian radiation.',
        tags: ['NASAJPL', 'Aerospace', 'Robotics'],
        likes: 124,
        insightful: 69,
        brilliant: 34,
        comments: 26,
        shares: 22,
      },
    ],
  },
  jaxa: {
    communityName: 'JAXA Aerospace',
    color: 'violet',
    posts: [
      {
        author: A.nadia,
        timestamp: '3h ago',
        content:
          'Re-examining JAXA’s SLIM pinpoint lunar landing guidance logs—vision-based crater matching brought touchdown accuracy down to tens of meters instead of multi-kilometer ellipses.',
        tags: ['JAXA', 'Space', 'GuidanceNavigation'],
        likes: 134,
        insightful: 85,
        brilliant: 46,
        comments: 33,
        shares: 28,
      },
      {
        author: A.hiroshi,
        timestamp: '13h ago',
        content:
          'The Hayabusa2 extended mission engineering discipline is extraordinary—repurposing ion thrusters and star trackers years past primary sample return to rendezvous with a tiny fast-rotating asteroid.',
        tags: ['JAXA', 'DeepSpace', 'Aerospace'],
        likes: 107,
        insightful: 67,
        brilliant: 33,
        comments: 22,
        shares: 19,
      },
      {
        author: A.mateo,
        timestamp: '2d ago',
        content:
          'XRISM high-resolution X-ray spectra from JAXA are resolving hot gas velocities inside galaxy clusters for the first time—every emission line looks razor sharp compared to previous CCD detectors.',
        tags: ['JAXA', 'Astronomy', 'Astrophysics'],
        likes: 95,
        insightful: 62,
        brilliant: 29,
        comments: 19,
        shares: 16,
      },
    ],
  },
  eso: {
    communityName: 'European Southern Observatory',
    color: 'indigo',
    posts: [
      {
        author: A.mateo,
        timestamp: '2h ago',
        content:
          'Watched the latest Extremely Large Telescope M1 mirror segment polishing update from ESO—aligning 798 hexagonal glass segments to nanometer tolerances across a 39-meter aperture is breathtaking engineering.',
        tags: ['ESOObservatory', 'Astronomy', 'Optics'],
        likes: 138,
        insightful: 84,
        brilliant: 48,
        comments: 35,
        shares: 29,
      },
      {
        author: A.elena,
        timestamp: '14h ago',
        content:
          'Using GRAVITY interferometer public data from the Very Large Telescope at Paranal to trace stellar orbits whipping around Sagittarius A*—general relativistic precession leaps right off the plot.',
        tags: ['ESOObservatory', 'Astrophysics', 'Space'],
        likes: 104,
        insightful: 71,
        brilliant: 36,
        comments: 24,
        shares: 20,
      },
      {
        author: A.nadia,
        timestamp: '2d ago',
        content:
          'Atacama’s Chajnantor plateau at 5,000 meters stays dry enough for ALMA’s millimeter-wave dishes to map protoplanetary dust rings around newborn stars in stunning clarity.',
        tags: ['ESOObservatory', 'Astrophotography', 'Exoplanets'],
        likes: 118,
        insightful: 65,
        brilliant: 31,
        comments: 27,
        shares: 22,
      },
    ],
  },
  aes: {
    communityName: 'Audio Engineering Society',
    color: 'indigo',
    posts: [
      {
        author: A.george,
        timestamp: '2h ago',
        content:
          'Digging into the new AES convention paper on personalized head-related transfer functions (HRTFs) captured from a 15-second smartphone ear scan—externalization on open-back headphones improved dramatically.',
        tags: ['AudioEngineering', 'SpatialAudio', 'Acoustics'],
        likes: 105,
        insightful: 68,
        brilliant: 33,
        comments: 26,
        shares: 19,
      },
      {
        author: A.kenji,
        timestamp: '12h ago',
        content:
          'Measured our DIY Helmholtz slat resonators in the studio using an AES-standard sweep—tamed a stubborn 68 Hz room mode by 9 dB without deadening the upper mids.',
        tags: ['AudioEngineering', 'StudioAcoustics', 'DSP'],
        likes: 92,
        insightful: 59,
        brilliant: 25,
        comments: 22,
        shares: 16,
      },
      {
        author: A.maya,
        timestamp: '2d ago',
        content:
          'Blind ABX loudness-matched listening tests remain the fastest cure for audiophile mythology. Half a decibel of level mismatch fools almost every human ear.',
        tags: ['AudioEngineering', 'Psychoacoustics', 'SoundDesign'],
        likes: 121,
        insightful: 73,
        brilliant: 31,
        comments: 34,
        shares: 21,
      },
    ],
  },
  ableton: {
    communityName: 'Ableton Sound Lab',
    color: 'violet',
    posts: [
      {
        author: A.george,
        timestamp: '3h ago',
        content:
          'Built a generative polyrhythmic percussion rack in Max for Live driven by Euclidean divisions and gentle velocity drift—feels like a live drummer reacting to the bassline instead of a rigid grid.',
        tags: ['AbletonLab', 'MusicProduction', 'SoundDesign'],
        likes: 119,
        insightful: 64,
        brilliant: 34,
        comments: 31,
        shares: 23,
      },
      {
        author: A.maya,
        timestamp: '11h ago',
        content:
          'Resampling field recordings of rain on a corrugated workshop roof through Granulator III turned into the warmest ambient pad I’ve made all year. Four notes, zero extra synths needed.',
        tags: ['AbletonLab', 'FieldRecording', 'Music'],
        likes: 106,
        insightful: 55,
        brilliant: 28,
        comments: 25,
        shares: 18,
      },
      {
        author: A.zoe,
        timestamp: '2d ago',
        content:
          'My favorite Ableton workflow constraint for beating perfectionism: commit audio stems after 30 minutes and treat the bounced waveform like tape. Finishing tracks doubled immediately.',
        tags: ['AbletonLab', 'CreativeProcess', 'ElectronicMusic'],
        likes: 128,
        insightful: 71,
        brilliant: 29,
        comments: 33,
        shares: 24,
      },
    ],
  },
  siggraph: {
    communityName: 'ACM SIGGRAPH',
    color: 'indigo',
    posts: [
      {
        author: A.maya,
        timestamp: '2h ago',
        content:
          'Implemented the SIGGRAPH 3D Gaussian Splatting antialiasing mip-filter in our WebGPU viewport—flickering on thin architectural railings vanished completely at 60fps on a laptop GPU.',
        tags: ['SIGGRAPH', 'WebGPU', 'ComputerGraphics'],
        likes: 133,
        insightful: 86,
        brilliant: 45,
        comments: 32,
        shares: 27,
      },
      {
        author: A.george,
        timestamp: '13h ago',
        content:
          'Real-time neural acoustic radiance fields from SIGGRAPH are finally unifying visual rendering and sound propagation in one shared scene graph. Game audio is about to level up massively.',
        tags: ['SIGGRAPH', 'Shaders', 'SpatialAudio'],
        likes: 98,
        insightful: 64,
        brilliant: 31,
        comments: 21,
        shares: 18,
      },
      {
        author: A.zoe,
        timestamp: '2d ago',
        content:
          'Nothing beats the SIGGRAPH Production Sessions where VFX leads show the three broken cloth-sim iterations before the final shot worked. Honest craft breakdowns teach ten times more than polish reels.',
        tags: ['SIGGRAPH', 'GenerativeArt', 'VFX'],
        likes: 114,
        insightful: 59,
        brilliant: 27,
        comments: 26,
        shares: 19,
      },
    ],
  },
  dezeen: {
    communityName: 'Dezeen Design & Craft',
    color: 'violet',
    posts: [
      {
        author: A.zoe,
        timestamp: '3h ago',
        content:
          'Featured timber pavilion on Dezeen today uses zero steel fasteners—only CNC-milled interlocking cypress joinery that can be disassembled and relocated cleanly after five years.',
        tags: ['DezeenDesign', 'Architecture', 'TimberCraft'],
        likes: 127,
        insightful: 72,
        brilliant: 38,
        comments: 29,
        shares: 25,
      },
      {
        author: A.anna,
        timestamp: '14h ago',
        content:
          'Loved the industrial design spotlight on modular repairable kitchen appliances—standardized hex screws and labeled wiring diagrams look genuinely handsome when treated as part of the aesthetic.',
        tags: ['DezeenDesign', 'IndustrialDesign', 'ProductDesign'],
        likes: 103,
        insightful: 61,
        brilliant: 26,
        comments: 24,
        shares: 19,
      },
      {
        author: A.camille,
        timestamp: '2d ago',
        content:
          'Adaptive reuse of an old brick flour mill in Lisbon into a daylight-filled neighborhood library and ceramic studio—preserving acoustic warmth while opening up courtyard sightlines.',
        tags: ['DezeenDesign', 'AdaptiveReuse', 'Interiors'],
        likes: 115,
        insightful: 58,
        brilliant: 29,
        comments: 22,
        shares: 20,
      },
    ],
  },
  sca: {
    communityName: 'Specialty Coffee Association',
    color: 'indigo',
    posts: [
      {
        author: A.camille,
        timestamp: '2h ago',
        content:
          'Ran a blind cupping flight using the updated SCA Coffee Value Assessment protocol—separating descriptive sensory notes from affective preference scores made our roastery calibration twice as objective.',
        tags: ['SpecialtyCoffeeAssoc', 'SpecialtyCoffee', 'Cupping'],
        likes: 111,
        insightful: 67,
        brilliant: 31,
        comments: 28,
        shares: 21,
      },
      {
        author: A.zoe,
        timestamp: '10h ago',
        content:
          'Dialed a washed Ethiopian Guji at 93°C with a coarser burr setting and 45-second bloom—extraction yield jumped to 20.4% and the jasmine aromatics opened right up as the cup cooled.',
        tags: ['SpecialtyCoffeeAssoc', 'PourOver', 'ExtractionYield'],
        likes: 98,
        insightful: 52,
        brilliant: 23,
        comments: 26,
        shares: 16,
      },
      {
        author: A.george,
        timestamp: '1d ago',
        content:
          'Water chemistry was the missing 30% of my home espresso game. Remineralizing RO water to 45 ppm magnesium hardness and 20 ppm alkalinity turned bright light roasts syrupy overnight.',
        tags: ['SpecialtyCoffeeAssoc', 'Espresso', 'CoffeeScience'],
        likes: 124,
        insightful: 74,
        brilliant: 32,
        comments: 35,
        shares: 23,
      },
    ],
  },
  slowfood: {
    communityName: 'Artisanal Bake & Ferment Guild',
    color: 'violet',
    posts: [
      {
        author: A.camille,
        timestamp: '3h ago',
        content:
          'Switched to 30% freshly stone-milled Red Fife at 80% hydration with a 16-hour cold retard at 4°C. The crust blistered like mahogany and the crumb tasted subtly of toasted hazelnut.',
        tags: ['FermentationGuild', 'Sourdough', 'Baking'],
        likes: 134,
        insightful: 69,
        brilliant: 33,
        comments: 37,
        shares: 26,
      },
      {
        author: A.mac,
        timestamp: '12h ago',
        content:
          'Six months into aging a small-batch barley koji miso in stoneware—just pulled the first tasting spoon from beneath the cedar weights and the umami depth already rivals store-bought jars.',
        tags: ['FermentationGuild', 'Fermentation', 'Koji'],
        likes: 108,
        insightful: 63,
        brilliant: 29,
        comments: 25,
        shares: 19,
      },
      {
        author: A.evelyn,
        timestamp: '2d ago',
        content:
          'Weekend lacto-fermented Meyer lemons with bay leaf and coriander seed at 3% brine by weight—ten minutes of prep on Sunday gives you bright seasoning for the entire winter.',
        tags: ['FermentationGuild', 'SlowLiving', 'CulinaryCraft'],
        likes: 95,
        insightful: 51,
        brilliant: 21,
        comments: 22,
        shares: 17,
      },
    ],
  },
  linux: {
    communityName: 'Linux Foundation & eBPF',
    color: 'indigo',
    posts: [
      {
        author: A.liam,
        timestamp: '2h ago',
        content:
          'Attached an eBPF CO-RE sockops probe in production to trace tail-latency spikes across gRPC connections—zero application restarts, <0.4% CPU overhead, and we caught a Nagle interaction in ten minutes.',
        tags: ['LinuxFoundation', 'eBPF', 'LinuxKernel'],
        likes: 139,
        insightful: 89,
        brilliant: 44,
        comments: 34,
        shares: 28,
      },
      {
        author: A.malik,
        timestamp: '11h ago',
        content:
          'Testing `io_uring` registered buffers on our log-ingestion daemon cut syscalls per second by 78% and smoothed p99 disk flush latency during peak traffic bursts.',
        tags: ['LinuxFoundation', 'Systems', 'Observability'],
        likes: 107,
        insightful: 71,
        brilliant: 32,
        comments: 25,
        shares: 21,
      },
      {
        author: A.hiroshi,
        timestamp: '2d ago',
        content:
          'Reading LKML patch reviews is still the finest masterclass in disciplined systems engineering—maintainers spot subtle lock-ordering inversions in 15 lines of diff before code ever merges.',
        tags: ['LinuxFoundation', 'OpenSource', 'Kernel'],
        likes: 96,
        insightful: 62,
        brilliant: 27,
        comments: 21,
        shares: 16,
      },
    ],
  },
  rust: {
    communityName: 'Rust Foundation',
    color: 'violet',
    posts: [
      {
        author: A.liam,
        timestamp: '3h ago',
        content:
          'Ported our real-time audio ring buffer from C++ to `#![no_std]` Rust using typestate handles. The borrow checker caught two subtle producer/consumer race conditions at compile time before we ever flashed the MCU.',
        tags: ['RustFoundation', 'Rust', 'Systems'],
        likes: 146,
        insightful: 88,
        brilliant: 43,
        comments: 39,
        shares: 30,
      },
      {
        author: A.kira,
        timestamp: '13h ago',
        content:
          'Cargo’s workspace dependency inheritance plus `cargo-nextest` shaved our CI pipeline from 11 minutes down to 2m 40s. Developer ergonomics in systems programming actually matter.',
        tags: ['RustFoundation', 'DeveloperTools', 'OpenSource'],
        likes: 102,
        insightful: 61,
        brilliant: 25,
        comments: 24,
        shares: 18,
      },
      {
        author: A.tariq,
        timestamp: '2d ago',
        content:
          'Zero-copy deserialization with `zerocopy` and `bytemuck` gave our Rust network parser C-level throughput with strict alignment proofs and zero `unsafe` blocks in application code.',
        tags: ['RustFoundation', 'MemorySafety', 'Performance'],
        likes: 114,
        insightful: 73,
        brilliant: 34,
        comments: 27,
        shares: 22,
      },
    ],
  },
  ieee: {
    communityName: 'IEEE Robotics & Automation',
    color: 'indigo',
    posts: [
      {
        author: A.priya,
        timestamp: '2h ago',
        content:
          'Reproduced the ICRA tactile-skin grasping paper on our 6-DOF benchtop arm today—piezoresistive fingertip arrays let the gripper detect micro-slip on wet glassware 40ms before vision ever noticed.',
        tags: ['IEEERobotics', 'Robotics', 'TactileSensing'],
        likes: 129,
        insightful: 84,
        brilliant: 42,
        comments: 31,
        shares: 26,
      },
      {
        author: A.kenji,
        timestamp: '12h ago',
        content:
          'Switched our quadruped leg actuators to quasi-direct-drive planetary gearboxes with 6:1 reduction—backdrivability absorbed drop-test impacts cleanly without frying a single torque sensor.',
        tags: ['IEEERobotics', 'Mechatronics', 'Hardware'],
        likes: 112,
        insightful: 71,
        brilliant: 36,
        comments: 26,
        shares: 21,
      },
      {
        author: A.nadia,
        timestamp: '2d ago',
        content:
          'Excited by the IEEE RAL benchmark suite for GPS-denied underground SLAM—lidar-inertial odometry holding sub-centimeter drift through dusty tunnels is finally becoming reproducible.',
        tags: ['IEEERobotics', 'SLAM', 'AutonomousSystems'],
        likes: 97,
        insightful: 63,
        brilliant: 29,
        comments: 20,
        shares: 17,
      },
    ],
  },
  eff: {
    communityName: 'Electronic Frontier Foundation',
    color: 'violet',
    posts: [
      {
        author: A.malik,
        timestamp: '2h ago',
        content:
          'EFF’s latest right-to-repair brief breaks down why cryptographic parts-pairing hurts independent technicians and floods landfills with otherwise healthy laptops and medical sensors.',
        tags: ['EFFPrivacy', 'RightToRepair', 'DigitalRights'],
        likes: 141,
        insightful: 86,
        brilliant: 41,
        comments: 38,
        shares: 32,
      },
      {
        author: A.tariq,
        timestamp: '11h ago',
        content:
          'Ran Cover Your Tracks on three default browser profiles this morning—canvas and font-metrics fingerprinting still uniquely identified 2 of 3 browsers until strict randomization was enabled.',
        tags: ['EFFPrivacy', 'Privacy', 'Security'],
        likes: 116,
        insightful: 74,
        brilliant: 33,
        comments: 29,
        shares: 25,
      },
      {
        author: A.classie,
        timestamp: '2d ago',
        content:
          'Interoperability and open protocols are civil-liberties issues, not just software architecture preferences. Users should be able to leave a platform without losing their community.',
        tags: ['EFFPrivacy', 'OpenWeb', 'Policy'],
        likes: 109,
        insightful: 68,
        brilliant: 30,
        comments: 24,
        shares: 21,
      },
    ],
  },
  calmscience: {
    communityName: 'Mindful Focus Lab',
    color: 'indigo',
    posts: [
      {
        author: A.evelyn,
        timestamp: '2h ago',
        content:
          'Ran a 14-day attention-residue experiment with 40 volunteers: checking inbox notifications even once during a 50-minute writing block reduced self-reported flow depth by 34% for the next half hour.',
        tags: ['MindfulFocusLab', 'DeepWork', 'CognitiveScience'],
        likes: 132,
        insightful: 83,
        brilliant: 37,
        comments: 33,
        shares: 27,
      },
      {
        author: A.astrid,
        timestamp: '10h ago',
        content:
          'Two-minute physiological sighs between back-to-back engineering reviews measurably lowered resting heart rate in our wearable cohort—tiny autonomic resets beat pushing through fatigue.',
        tags: ['MindfulFocusLab', 'Focus', 'Neuroscience'],
        likes: 108,
        insightful: 66,
        brilliant: 29,
        comments: 25,
        shares: 20,
      },
      {
        author: A.classie,
        timestamp: '2d ago',
        content:
          'Keeping my phone charging in the hallway overnight gave me back 45 unhurried morning minutes with paper notebooks and tea before a single algorithm competes for my attention.',
        tags: ['MindfulFocusLab', 'SlowLiving', 'DigitalWellbeing'],
        likes: 121,
        insightful: 70,
        brilliant: 31,
        comments: 30,
        shares: 24,
      },
    ],
  },
};

export const BRAND_PAGE_POSTS: Record<string, Post[]> = Object.fromEntries(
  Object.entries(BRAND_SEEDS).map(([brandKey, config]) => [
    brandKey,
    config.posts.map((seed, idx) => {
      const media = getBrandPostMedia(brandKey, idx, `${seed.tags.join(' ')} ${seed.content}`);
      return {
        id: `brand_exclusive_${brandKey}_${idx}`,
        authorId: seed.author.id,
        authorName: seed.author.name,
        authorAvatar: seed.author.avatar,
        authorHeadline: seed.author.headline,
        communityId: brandKey,
        communityName: config.communityName,
        communityColor: config.color,
        timestamp: seed.timestamp,
        content: seed.content,
        tags: seed.tags,
        ...(media ? media : {}),
        reactions: {
          like: seed.likes,
          insightful: seed.insightful,
          brilliant: seed.brilliant,
        },
        userReaction: null,
        totalCommentsCount: seed.comments,
        sharesCount: seed.shares,
        comments: [],
      };
    }),
  ])
);

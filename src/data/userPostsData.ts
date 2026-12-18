import { Post } from '../types/social';
import {
  jenniesPortrait,
  portraitAnnaSan,
  portraitAlexanderPatrick,
  portraitClassieWilley,
  portraitGeorgeAllan,
  portraitMacRoseville,
  portraitHiroshiTanaka,
  portraitElenaRostova,
  portraitMarcusVance,
  portraitPriyaPatel,
  portraitLiamChen,
  portraitAmaraOkafor,
  portraitKenjiTakahashi,
  portraitZoeKim,
  portraitTariqAlmansoor,
  portraitCamilleLaurent,
  portraitMalikWashington,
  portraitAntonZeilinger,
  portraitMayaLin,
  portraitKaelenMiller,
  portraitEvelynFoster,
  portraitAstridLindholm,
  portraitMateoSilva,
  portraitJasonZhao,
  portraitNadiaChernova,
  EXTRA_FEMALE_PORTRAITS,
  EXTRA_MALE_PORTRAITS,
  resolveGenderMatchedAvatar,
} from './mockData';
import { INITIAL_SOCIAL_POSTS } from './mockSocialPosts';
import { COMPREHENSIVE_FRESH_POSTS } from './freshFeedPostsData';
import { DIVERSIFIED_INITIAL_POSTS, REFRESH_BATCH_POSTS } from './diversifiedFeedPosts';
import { getAllReservedCoverUrls } from './mockMemberProfiles';

// ---------------------------------------------------------------------------
// Curated profile-only posts for each individual.
// IMPORTANT:
// 1. Every mediaUrl here is strictly unique across ALL individuals and does NOT
//    overlap with any Feed mediaUrl in INITIAL_SOCIAL_POSTS or COMPREHENSIVE_FRESH_POSTS.
// 2. Each person's actual Feed image/video posts are merged in dynamically by
//    getUserPosts() so their Feed media appears on their profile without duplication.
// 3. Each individual's posts have distinct voices, structures, lengths, and topics.
// ---------------------------------------------------------------------------
export const DEDICATED_USER_POSTS: Record<string, Post[]> = {
  // Jennies Vance — Head of AI Product & Systems Architecture
  user_jennies: [
    {
      id: 'post_jennies_mesh_agents',
      authorId: 'user_jennies',
      authorName: 'Jennies Vance',
      authorAvatar: jenniesPortrait,
      authorHeadline: 'Head of AI Product & Systems Architecture',
      communityId: 'machine-learning',
      communityName: 'Autonomous AI & Distributed Mesh',
      communityColor: 'indigo',
      timestamp: '2h ago',
      content: `Quick update on our private AI teamwork project: devices can now verify updates directly with each other on an everyday laptop in just a few milliseconds—no central server slowdown!

What made the biggest difference:
• Instant privacy checks directly between devices
• Cleaner, lighter syncing that never clogs up
• Fast message grouping across regions

Sharing our full write-up and demo link next week!`,
      tags: ['AutonomousAgents', 'ZKProofs', 'DistributedSystems', 'AIArchitecture'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 184, insightful: 92, brilliant: 76, celebrate: 48 },
      userReaction: 'brilliant',
      totalCommentsCount: 154,
      sharesCount: 38,
      comments: [],
    },
    {
      id: 'post_jennies_formal_audit',
      authorId: 'user_jennies',
      authorName: 'Jennies Vance',
      authorAvatar: jenniesPortrait,
      authorHeadline: 'Head of AI Product & Systems Architecture',
      communityId: 'infosec',
      communityName: 'Cronium Infrastructure Core',
      communityColor: 'emerald',
      timestamp: 'Yesterday',
      content: `Big milestone: our private syncing engine just passed its full independent safety review across 14,000 simulated test devices with zero issues! Keeping people's data safe and reliable always comes first.`,
      tags: ['FormalMethods', 'TLA+', 'SecurityAudit', 'Cryptography'],
      reactions: { like: 142, celebrate: 110, insightful: 65 },
      totalCommentsCount: 138,
      sharesCount: 22,
      comments: [],
    },
    {
      id: 'post_jennies_tamalpais_trail',
      authorId: 'user_jennies',
      authorName: 'Jennies Vance',
      authorAvatar: jenniesPortrait,
      authorHeadline: 'Head of AI Product & Systems Architecture',
      communityId: 'lifestyle',
      communityName: 'Trail Running & Alpine Hiking',
      communityColor: 'cyan',
      timestamp: '5d ago',
      content: `Golden hour trail run along Dipsea to Mount Tamalpais after wrapping a busy product sprint. Ocean fog rolling through the coastal redwoods clears the mind better than anything else.`,
      tags: ['TrailRunning', 'MountTamalpais', 'WorkLifeBalance', 'Outdoors'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 132, like: 88, celebrate: 40 },
      totalCommentsCount: 126,
      sharesCount: 14,
      comments: [],
    },
    {
      id: 'post_jennies_stanford_panel',
      authorId: 'user_jennies',
      authorName: 'Jennies Vance',
      authorAvatar: jenniesPortrait,
      authorHeadline: 'Head of AI Product & Systems Architecture',
      communityId: 'academia',
      communityName: 'Stanford AI Lab Alumni',
      communityColor: 'rose',
      timestamp: '1w ago',
      content: `Speaking at the Stanford AI Lab Alumni gathering tomorrow about building faster, more trustworthy AI tools—and why speed and privacy matter more to everyday people than simply making models bigger.`,
      tags: ['StanfordAI', 'Alumni', 'Keynote', 'AgenticAI'],
      reactions: { like: 98, insightful: 52 },
      totalCommentsCount: 119,
      sharesCount: 18,
      comments: [],
    },
    {
      id: 'post_jennies_silicon_rack_telemetry',
      authorId: 'user_jennies',
      authorName: 'Jennies Vance',
      authorAvatar: jenniesPortrait,
      authorHeadline: 'Head of AI Product & Systems Architecture',
      communityId: 'machine-learning',
      communityName: 'Cronium Infrastructure Core',
      communityColor: 'indigo',
      timestamp: '2w ago',
      content: `Late-night lab session tuning our regional network relays. Making connections stay snappy across 12 cities makes group workspaces feel genuinely instant!`,
      tags: ['Infrastructure', 'LowLatency', 'SystemsEngineering', 'Cronium'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1484950763426-56b5bf172dbb?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 112, insightful: 74, brilliant: 49 },
      totalCommentsCount: 131,
      sharesCount: 21,
      comments: [],
    },
  ],

  // Kenji Takahashi — Aerospace Propulsion & Spacecraft Guidance
  user_kenji: [
    {
      id: 'post_kenji_static_fire_stand',
      authorId: 'user_kenji',
      authorName: 'Kenji Takahashi',
      authorAvatar: portraitKenjiTakahashi,
      authorHeadline: 'Aerospace Propulsion & Spacecraft Guidance Engineer',
      communityId: 'deep-space',
      communityName: 'Spacecraft Systems & Thermal',
      communityColor: 'amber',
      timestamp: '1d ago',
      content: `Today's super-cold fuel tank test went great under simulated sunlight:
- Fuel loss stayed near zero all day long
- Our compact cooling unit used 18% less power than expected
- All 60 layers of insulating blankets held up without a scratch

Next up: firing it up with our lightweight flight fuel lines!`,
      tags: ['Cryogenics', 'ThermalSystems', 'Hydrogen', 'SpaceFlight'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 124, insightful: 79, brilliant: 58 },
      totalCommentsCount: 142,
      sharesCount: 29,
      comments: [],
    },
    {
      id: 'post_kenji_cislunar_trajectory',
      authorId: 'user_kenji',
      authorName: 'Kenji Takahashi',
      authorAvatar: portraitKenjiTakahashi,
      authorHeadline: 'Aerospace Propulsion & Spacecraft Guidance Engineer',
      communityId: 'deep-space',
      communityName: 'Deep Space Navigation & Propulsion',
      communityColor: 'cyan',
      timestamp: '4d ago',
      content: `Tested 12,000 gentle flight paths between Earth and the Moon this morning. Using electric thrusters along natural gravity lanes saves a full third of the fuel needed for the trip!`,
      tags: ['Astrodynamics', 'OrbitalMechanics', 'CisLunar', 'JAXA'],
      reactions: { like: 112, insightful: 84, brilliant: 51 },
      totalCommentsCount: 131,
      sharesCount: 24,
      comments: [],
    },
    {
      id: 'post_kenji_atacama_downlink',
      authorId: 'user_kenji',
      authorName: 'Kenji Takahashi',
      authorAvatar: portraitKenjiTakahashi,
      authorHeadline: 'Aerospace Propulsion & Spacecraft Guidance Engineer',
      communityId: 'deep-space',
      communityName: 'Deep Space Optical Telemetry',
      communityColor: 'violet',
      timestamp: '1w ago',
      content: `Locked onto our deep-space laser signal from the desert observatory in Chile—streaming crystal-clear HD data across millions of kilometers of space!`,
      tags: ['OpticalComms', 'DeepSpace', 'Atacama', 'Photonics'],
      reactions: { celebrate: 135, like: 94, brilliant: 72 },
      totalCommentsCount: 139,
      sharesCount: 31,
      comments: [],
    },
  ],

  // Dr. Marcus Vance / Marcus Thorne — Compiler & Propulsion Systems Architect
  user_marcus: [
    {
      id: 'post_marcus_turbopump_telemetry',
      authorId: 'user_marcus',
      authorName: 'Dr. Marcus Vance',
      authorAvatar: portraitMarcusVance,
      authorHeadline: 'Distributed Systems Fellow • Compiler Architect',
      communityId: 'deep-space',
      communityName: 'Spacecraft Systems Architecture',
      communityColor: 'indigo',
      timestamp: '1d ago',
      content: `Great news from today's rocket pump test: adding small sound-damping chambers quieted down almost all the vibration during our full-power bench run!`,
      tags: ['Propulsion', 'FluidDynamics', 'Acoustics', 'RealTimeSystems'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1457364887197-9150188c107b?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 145, insightful: 88, brilliant: 72 },
      totalCommentsCount: 147,
      sharesCount: 26,
      comments: [],
    },
    {
      id: 'post_marcus_3d_copper_combustion',
      authorId: 'user_marcus',
      authorName: 'Dr. Marcus Vance',
      authorAvatar: portraitMarcusVance,
      authorHeadline: 'Distributed Systems Fellow • Compiler Architect',
      communityId: 'deep-space',
      communityName: 'Additive Manufacturing & Advanced Alloys',
      communityColor: 'amber',
      timestamp: '4d ago',
      content: `Quick tip for anyone building hardware software: adding stricter safety checks before running code caught three sneaky timing bugs before they ever touched our real device!`,
      tags: ['Compilers', 'AffineTypes', 'Avionics', 'Rust'],
      reactions: { like: 122, celebrate: 89, insightful: 56 },
      totalCommentsCount: 128,
      sharesCount: 20,
      comments: [],
    },
    {
      id: 'post_marcus_mesh_telemetry_protocol',
      authorId: 'user_marcus',
      authorName: 'Dr. Marcus Vance',
      authorAvatar: portraitMarcusVance,
      authorHeadline: 'Distributed Systems Fellow • Compiler Architect',
      communityId: 'deep-space',
      communityName: 'Mesh Telemetry & Secure Networks',
      communityColor: 'emerald',
      timestamp: '1w ago',
      content: `Our long-distance wireless link stayed 100% steady across 4,200 kilometers with zero dropped messages during today's antenna handoff test.`,
      tags: ['MeshTelemetry', 'SpaceNetworks', 'P2P', 'Consensus'],
      reactions: { like: 95, brilliant: 64 },
      totalCommentsCount: 118,
      sharesCount: 16,
      comments: [],
    },
  ],

  // Alexander Patrick — Founder & CEO @ NeuralMesh
  user_alexander: [
    {
      id: 'post_alexander_h100_cluster_triton',
      authorId: 'user_alexander',
      authorName: 'Alexander Patrick',
      authorAvatar: portraitAlexanderPatrick,
      authorHeadline: 'Founder & CEO @ NeuralMesh • YC Alum',
      communityId: 'machine-learning',
      communityName: 'GPU Kernel Engineering',
      communityColor: 'cyan',
      timestamp: '2d ago',
      content: `Fresh speed update from our AI training cluster this morning:
→ Running nearly at full capacity even on extra-long conversations
→ More than 2x smoother response times when handling busy workloads
→ Less wasted energy across every server rack

Writing up a plain-English summary of what worked best so other small teams can reuse these lessons.`,
      tags: ['Triton', 'CUDA', 'H100', 'HighPerformanceComputing'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 167, brilliant: 130, insightful: 94 },
      totalCommentsCount: 162,
      sharesCount: 40,
      comments: [],
    },
    {
      id: 'post_alexander_hiring_engineers',
      authorId: 'user_alexander',
      authorName: 'Alexander Patrick',
      authorAvatar: portraitAlexanderPatrick,
      authorHeadline: 'Founder & CEO @ NeuralMesh • YC Alum',
      communityId: 'machine-learning',
      communityName: 'NeuralMesh Careers & Culture',
      communityColor: 'emerald',
      timestamp: '6d ago',
      content: `Growing our founding team in San Francisco & Remote! If you love building fast AI tools or hands-on robotics projects, send me a message—skip the formal cover letter and just share something cool you've built.`,
      tags: ['Hiring', 'Startups', 'SanFrancisco', 'Careers'],
      reactions: { celebrate: 180, like: 110 },
      totalCommentsCount: 148,
      sharesCount: 65,
      comments: [],
    },
  ],

  // Elena Rostova — Neuromorphic Hardware Researcher & Quantum Cryptographer
  user_elena: [
    {
      id: 'post_elena_sourdough_science',
      authorId: 'user_elena',
      authorName: 'Elena Rostova',
      authorAvatar: portraitElenaRostova,
      authorHeadline: 'Neuromorphic Hardware Researcher • Baker & Urban Gardener',
      communityId: 'lifestyle',
      communityName: 'Bio-Fermentation & Culinary Arts',
      communityColor: 'amber',
      timestamp: '2d ago',
      content: `Sunday micro-fermentation log: 82% hydration country loaf with stone-milled spelt and heirloom einkorn. Wild yeast colony dynamics look uncannily like spike-timing dependent plasticity once you chart the pH curve.`,
      tags: ['Sourdough', 'Fermentation', 'Baking', 'WeekendCraft'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 168, like: 92, celebrate: 54 },
      totalCommentsCount: 141,
      sharesCount: 18,
      comments: [],
    },
    {
      id: 'post_elena_kyber_dilithium',
      authorId: 'user_elena',
      authorName: 'Elena Rostova',
      authorAvatar: portraitElenaRostova,
      authorHeadline: 'Neuromorphic Hardware Researcher • Quantum Lab',
      communityId: 'infosec',
      communityName: 'Post-Quantum Lattice Cryptography',
      communityColor: 'violet',
      timestamp: '4d ago',
      content: `Completed 100M differential power-analysis traces on our masked Kyber-1024 implementation inside ARM TrustZone — zero statistically significant side-channel leakage. Constant-time polynomial multiplication held rock solid.`,
      tags: ['PostQuantum', 'Kyber', 'Infosec', 'TrustZone'],
      reactions: { like: 142, insightful: 98, brilliant: 76 },
      totalCommentsCount: 136,
      sharesCount: 25,
      comments: [],
    },
    {
      id: 'post_elena_analog_photonic_interconnect',
      authorId: 'user_elena',
      authorName: 'Elena Rostova',
      authorAvatar: portraitElenaRostova,
      authorHeadline: 'Neuromorphic Hardware Researcher • Quantum Lab',
      communityId: 'machine-learning',
      communityName: 'Photonic & Quantum Interconnects',
      communityColor: 'cyan',
      timestamp: '1w ago',
      content: `Co-packaged silicon photonics bench measurement: 3.2 Tbps bidirectional optical link at 0.8 pJ/bit. Copper trace parasitics are running out of runway for dense analog-digital hybrids.`,
      tags: ['SiliconPhotonics', 'OpticalComputing', 'Interconnects', 'Hardware'],
      reactions: { like: 125, brilliant: 88, insightful: 65 },
      totalCommentsCount: 129,
      sharesCount: 21,
      comments: [],
    },
  ],

  // Anna San — Lead Architect @ Cerebras Systems
  user_anna: [
    {
      id: 'post_anna_mentoring_women_stem',
      authorId: 'user_anna',
      authorName: 'Anna San',
      authorAvatar: portraitAnnaSan,
      authorHeadline: 'Lead Architect @ Cerebras Systems • Wafer-Scale AI',
      communityId: 'lifestyle',
      communityName: 'Diversity in Engineering & STEM',
      communityColor: 'rose',
      timestamp: '2d ago',
      content: `Wrapped our 10-week open-silicon mentorship cohort with 45 brilliant women engineers sending their very first RISC-V cores to tape-out! Watching first-time designers debug timing closure and nail DRC signoff never gets old.`,
      tags: ['WomenInSTEM', 'Mentorship', 'RISCV', 'HardwareDesign'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 195, celebrate: 142, like: 118 },
      totalCommentsCount: 152,
      sharesCount: 38,
      comments: [],
    },
    {
      id: 'post_anna_hardware_workshop',
      authorId: 'user_anna',
      authorName: 'Anna San',
      authorAvatar: portraitAnnaSan,
      authorHeadline: 'Lead Architect @ Cerebras Systems • Wafer-Scale AI',
      communityId: 'machine-learning',
      communityName: 'Hardware Architecture & Thermal Dynamics',
      communityColor: 'cyan',
      timestamp: '5d ago',
      content: `Direct-to-die micro-jet liquid cooling update on our 23kW wafer-scale chassis: junction temps held steady at 58°C across all 850,000 cores under sustained dense GEMM load — zero thermal throttling.`,
      tags: ['ThermalEngineering', 'LiquidCooling', 'WaferScale', 'Hardware'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 154, insightful: 92, brilliant: 78 },
      totalCommentsCount: 149,
      sharesCount: 33,
      comments: [],
    },
    {
      id: 'post_anna_compiler_lowering_mlir',
      authorId: 'user_anna',
      authorName: 'Anna San',
      authorAvatar: portraitAnnaSan,
      authorHeadline: 'Lead Architect @ Cerebras Systems • Wafer-Scale AI',
      communityId: 'machine-learning',
      communityName: 'Compilers & MLIR Ecosystem',
      communityColor: 'violet',
      timestamp: '1w ago',
      content: `Shipped a custom MLIR lowering pass that maps block-sparse attention directly onto 2D systolic tiles. Off-chip DRAM traffic dropped by 94% on long-context inference traces.`,
      tags: ['MLIR', 'LLVM', 'Compilers', 'SparseAttention'],
      reactions: { like: 110, brilliant: 84 },
      totalCommentsCount: 127,
      sharesCount: 18,
      comments: [],
    },
  ],

  // Amara Okafor — Zero-Knowledge Proofs & Distributed Cryptography Lead
  user_amara: [
    {
      id: 'post_amara_paris_crypto_talk',
      authorId: 'user_amara',
      authorName: 'Amara Okafor',
      authorAvatar: portraitAmaraOkafor,
      authorHeadline: 'Zero-Knowledge Proofs & Distributed Cryptography Lead',
      communityId: 'lifestyle',
      communityName: 'Cryptographic Conferences & Travel',
      communityColor: 'amber',
      timestamp: '2d ago',
      content: `Touchdown in Paris for a global privacy meetup! Sharing our faster mobile sign-in tool tomorrow morning — always energized by hallway chats and big ideas with friends from around the world.`,
      tags: ['Paris', 'Privacy', 'Conference', 'Community'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 145, like: 92, celebrate: 61 },
      totalCommentsCount: 138,
      sharesCount: 19,
      comments: [],
    },
    {
      id: 'post_amara_pasta_curves_bench',
      authorId: 'user_amara',
      authorName: 'Amara Okafor',
      authorAvatar: portraitAmaraOkafor,
      authorHeadline: 'Zero-Knowledge Proofs & Distributed Cryptography Lead',
      communityId: 'machine-learning',
      communityName: 'Everyday Online Privacy',
      communityColor: 'indigo',
      timestamp: '5d ago',
      content: `Tested our new privacy check right on a regular laptop today — it verifies accounts in under a second with zero personal info shared. Smooth, quiet privacy tools are finally ready for everyday apps.`,
      tags: ['Privacy', 'OnlineSafety', 'Design', 'EverydayTech'],
      reactions: { like: 138, brilliant: 95, insightful: 68 },
      totalCommentsCount: 134,
      sharesCount: 22,
      comments: [],
    },
  ],

  // Priya Patel — CleanTech Microgrid Specialist
  user_priya: [
    {
      id: 'post_priya_desert_solar_audit',
      authorId: 'user_priya',
      authorName: 'Priya Patel',
      authorAvatar: portraitPriyaPatel,
      authorHeadline: 'CleanTech Microgrid Specialist • Energy Systems',
      communityId: 'lifestyle',
      communityName: 'Solar Field Engineering',
      communityColor: 'amber',
      timestamp: '2d ago',
      content: `Sunny field visit out in the desert: switching to light-colored stone beneath double-sided solar panels boosted extra clean energy by over 23% without changing a single panel!`,
      tags: ['SolarEnergy', 'Desert', 'CleanTech', 'Sustainability'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 115, celebrate: 78, love: 52 },
      totalCommentsCount: 128,
      sharesCount: 17,
      comments: [],
    },
    {
      id: 'post_priya_battery_degradation_models',
      authorId: 'user_priya',
      authorName: 'Priya Patel',
      authorAvatar: portraitPriyaPatel,
      authorHeadline: 'CleanTech Microgrid Specialist • Energy Systems',
      communityId: 'lifestyle',
      communityName: 'Clean Energy & Storage',
      communityColor: 'cyan',
      timestamp: '6d ago',
      content: `Our battery health checker now spots wear months ahead of time — helping neighborhood solar batteries stay reliable and last much longer before needing a tune-up.`,
      tags: ['BatteryStorage', 'CleanEnergy', 'Sustainability', 'Community'],
      reactions: { like: 132, insightful: 88, brilliant: 64 },
      totalCommentsCount: 133,
      sharesCount: 20,
      comments: [],
    },
  ],

  // Liam Chen — Lead Engine Architect • Low-Latency Systems & Specialty Coffee
  user_liam: [
    {
      id: 'post_liam_pour_over_coffee',
      authorId: 'user_liam',
      authorName: 'Liam Chen',
      authorAvatar: portraitLiamChen,
      authorHeadline: 'Lead Engine Architect • Low-Latency Systems & Specialty Coffee',
      communityId: 'lifestyle',
      communityName: 'Specialty Coffee & Extraction Chemistry',
      communityColor: 'amber',
      timestamp: '2d ago',
      content: `Brewed a bright Ethiopian pour-over this morning with fresh filtered water — crisp citrus and floral notes, the coziest way to start a busy day.`,
      tags: ['SpecialtyCoffee', 'MorningRoutine', 'Brewing', 'Craft'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 148, like: 94, celebrate: 62 },
      totalCommentsCount: 144,
      sharesCount: 15,
      comments: [],
    },
    {
      id: 'post_liam_simd_json_parser',
      authorId: 'user_liam',
      authorName: 'Liam Chen',
      authorAvatar: portraitLiamChen,
      authorHeadline: 'Lead Engine Architect • Low-Latency Systems',
      communityId: 'machine-learning',
      communityName: 'Fast & Friendly Software',
      communityColor: 'indigo',
      timestamp: '5d ago',
      content: `Simplified how our app reads live updates today and cut loading delays way down. Keeping things clean and uncluttered almost always beats overcomplicating the design.`,
      tags: ['AppSpeed', 'CleanDesign', 'Software', 'Craft'],
      reactions: { like: 180, brilliant: 145, insightful: 98 },
      totalCommentsCount: 152,
      sharesCount: 41,
      comments: [],
    },
  ],

  // Dr. Hiroshi Tanaka — Principal Quantum Physicist & JAXA Fellow
  user_hiroshi: [
    {
      id: 'post_hiroshi_tokyo_astronomy',
      authorId: 'user_hiroshi',
      authorName: 'Dr. Hiroshi Tanaka',
      authorAvatar: portraitHiroshiTanaka,
      authorHeadline: 'Principal Quantum Physicist & JAXA Fellow',
      communityId: 'lifestyle',
      communityName: 'Astronomy & Astrophotography',
      communityColor: 'violet',
      timestamp: '3d ago',
      content: `Crystal-clear winter skies in Nagano tonight — spent four quiet hours photographing the glowing Orion Nebula. Even after years of stargazing, watching distant star nurseries never loses its magic.`,
      tags: ['Stargazing', 'Nagano', 'Space', 'Astronomy'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 194, like: 112, celebrate: 68 },
      totalCommentsCount: 152,
      sharesCount: 34,
      comments: [],
    },
    {
      id: 'post_hiroshi_quantum_error_correction',
      authorId: 'user_hiroshi',
      authorName: 'Dr. Hiroshi Tanaka',
      authorAvatar: portraitHiroshiTanaka,
      authorHeadline: 'Principal Quantum Physicist & JAXA Fellow',
      communityId: 'machine-learning',
      communityName: 'Everyday Science & Discovery',
      communityColor: 'indigo',
      timestamp: '6d ago',
      content: `Exciting milestone in the lab today: our newest error-checking system kept calculations steadier than ever before across thousands of test runs. Small, steady steps add up to big breakthroughs!`,
      tags: ['Science', 'Breakthrough', 'Physics', 'Discovery'],
      reactions: { like: 188, brilliant: 144, celebrate: 92 },
      totalCommentsCount: 163,
      sharesCount: 48,
      comments: [],
    },
  ],

  // George Allan — Senior Infrastructure Engineer • Alpine Trekker
  user_george: [
    {
      id: 'post_george_dawn_ridge_traverse',
      authorId: 'user_george',
      authorName: 'George Allan',
      authorAvatar: portraitGeorgeAllan,
      authorHeadline: 'Senior Infrastructure Engineer @ TensorCloud • Alpine Trekker',
      communityId: 'lifestyle',
      communityName: 'Alpine Explorers & High-Altitude Trails',
      communityColor: 'emerald',
      timestamp: '3d ago',
      content: `5:10 AM headlamp start up the ridge before the wind picked up! Packing warm layers and checking the forecast early always pays off — calm preparation beats rushing every time.`,
      tags: ['Hiking', 'Mountains', 'Sunrise', 'Outdoors'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 134, like: 96, celebrate: 44 },
      totalCommentsCount: 129,
      sharesCount: 18,
      comments: [],
    },
    {
      id: 'post_george_bgp_anycast_notes',
      authorId: 'user_george',
      authorName: 'George Allan',
      authorAvatar: portraitGeorgeAllan,
      authorHeadline: 'Senior Infrastructure Engineer @ TensorCloud • Alpine Trekker',
      communityId: 'infosec',
      communityName: 'Reliable Web & Cloud',
      communityColor: 'cyan',
      timestamp: '6d ago',
      content: `Sped up how our global servers recover from hiccups — down from almost five seconds to well under a second! Simple, calm backups win every single time.`,
      tags: ['Reliability', 'WebSpeed', 'Cloud', 'Craft'],
      reactions: { like: 118, insightful: 84, brilliant: 49 },
      totalCommentsCount: 122,
      sharesCount: 21,
      comments: [],
    },
  ],

  // Classie Willey — AI Product Lead • Acoustics & Workplace Wellness
  user_classie: [
    {
      id: 'post_classie_acoustic_room_build',
      authorId: 'user_classie',
      authorName: 'Classie Willey',
      authorAvatar: portraitClassieWilley,
      authorHeadline: 'AI Product Lead • Workplace Culture & Wellness Advocate',
      communityId: 'lifestyle',
      communityName: 'Acoustic Design & Human-Centered Teams',
      communityColor: 'rose',
      timestamp: '2d ago',
      content: `Installed custom cedar slat diffusers and broadband traps in our voice-notes studio today. Clean room acoustics cut listener fatigue in half during async product reviews — sound quality is UX.`,
      tags: ['Acoustics', 'AudioDesign', 'AsyncWork', 'ProductCraft'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 142, like: 88, insightful: 53 },
      totalCommentsCount: 134,
      sharesCount: 19,
      comments: [],
    },
    {
      id: 'post_classie_focus_blocks_playbook',
      authorId: 'user_classie',
      authorName: 'Classie Willey',
      authorAvatar: portraitClassieWilley,
      authorHeadline: 'AI Product Lead • Workplace Culture & Wellness Advocate',
      communityId: 'lifestyle',
      communityName: 'Modern Engineering Culture',
      communityColor: 'amber',
      timestamp: '5d ago',
      content: `Three small rituals that saved our distributed product squad 9 hours/week:
1. 60-second voice summaries instead of status standups
2. Protected deep-work Tuesdays & Thursdays
3. Friday 15-minute non-work Show & Tell (last week: pottery, synth patches, and bonsai)`,
      tags: ['RemoteWork', 'ProductLeadership', 'TeamWellness', 'Focus'],
      reactions: { celebrate: 162, love: 108, like: 94 },
      totalCommentsCount: 146,
      sharesCount: 37,
      comments: [],
    },
  ],

  // Mac Roseville — Autonomous Robotics Pilot & Core Systems Engineer
  user_mac: [
    {
      id: 'post_mac_flight_controller_calibration',
      authorId: 'user_mac',
      authorName: 'Mac Roseville',
      authorAvatar: portraitMacRoseville,
      authorHeadline: 'Autonomous Robotics Pilot & Core Systems Engineer',
      communityId: 'machine-learning',
      communityName: 'Autonomous Aerial Robotics',
      communityColor: 'indigo',
      timestamp: '2d ago',
      content: `Finished compass-free optical-flow calibration in a GPS-denied hangar. Onboard IMU + stereo-event fusion held position drift under 3.2 cm over a 12-minute autonomous hover.`,
      tags: ['Drones', 'OpticalFlow', 'Autonomy', 'FlightControl'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 156, brilliant: 94, celebrate: 58 },
      totalCommentsCount: 139,
      sharesCount: 28,
      comments: [],
    },
    {
      id: 'post_mac_carbon_airframe_notes',
      authorId: 'user_mac',
      authorName: 'Mac Roseville',
      authorAvatar: portraitMacRoseville,
      authorHeadline: 'Autonomous Robotics Pilot & Core Systems Engineer',
      communityId: 'machine-learning',
      communityName: 'Field Robotics Hardware',
      communityColor: 'cyan',
      timestamp: '6d ago',
      content: `Shaved 140g off our hexacopter avionics bay by switching to rigid-flex PCBs and titanium standoffs — added 7 full minutes of payload endurance in crosswind gust trials.`,
      tags: ['Airframes', 'EmbeddedSystems', 'Hardware', 'Robotics'],
      reactions: { like: 112, insightful: 67 },
      totalCommentsCount: 121,
      sharesCount: 15,
      comments: [],
    },
  ],

  // Zoe Kim — Engineering Director • Async Ops & Edge Inference
  user_zoe: [
    {
      id: 'post_zoe_incident_review_board',
      authorId: 'user_zoe',
      authorName: 'Zoe Kim',
      authorAvatar: portraitZoeKim,
      authorHeadline: 'Engineering Director • Async Operations & Systems Scalability',
      communityId: 'machine-learning',
      communityName: 'Engineering Leadership & Operations',
      communityColor: 'violet',
      timestamp: '3d ago',
      content: `Switched our quarterly architecture reviews from 40-slide decks to live 2-page RFC docs + 15 minutes of silent reading before discussion. Decision latency dropped by 60% and junior engineers are speaking up twice as often.`,
      tags: ['EngineeringLeadership', 'RFCs', 'SystemsDesign', 'Scale'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1200&auto=format&fit=crop&q=80',
      reactions: { insightful: 138, like: 112, celebrate: 54 },
      totalCommentsCount: 135,
      sharesCount: 31,
      comments: [],
    },
    {
      id: 'post_zoe_int4_quantization_field_test',
      authorId: 'user_zoe',
      authorName: 'Zoe Kim',
      authorAvatar: portraitZoeKim,
      authorHeadline: 'Engineering Director • Async Operations & Systems Scalability',
      communityId: 'machine-learning',
      communityName: 'Edge AI & Model Compression',
      communityColor: 'indigo',
      timestamp: '1w ago',
      content: `Mixed-precision AWQ quantization kept our vision-language model under 4.1 GB VRAM on industrial edge gateways while retaining 99.1% recall on defect inspection frames.`,
      tags: ['EdgeAI', 'Quantization', 'MLOps', 'Inference'],
      reactions: { like: 124, brilliant: 86 },
      totalCommentsCount: 126,
      sharesCount: 22,
      comments: [],
    },
  ],

  // Dr. Tariq Al-Mansoor — Microgrid Control & Geothermal Sensor Architect
  user_tariq: [
    {
      id: 'post_tariq_wind_sensor_mesh',
      authorId: 'user_tariq',
      authorName: 'Dr. Tariq Al-Mansoor',
      authorAvatar: portraitTariqAlmansoor,
      authorHeadline: 'Microgrid Control & Real-Time Sensor Network Architect',
      communityId: 'lifestyle',
      communityName: 'Renewable Telemetry & IoT Grids',
      communityColor: 'emerald',
      timestamp: '3d ago',
      content: `Deployed 64 solar-powered LoRaWAN acoustic nodes across the turbine ridge to detect gearbox bearing wear 3 weeks before vibration thresholds trip. Zero cellular backhaul required.`,
      tags: ['CleanTech', 'LoRaWAN', 'PredictiveMaintenance', 'IoT'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1509391111737-9b07f052f6b6?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 129, insightful: 84, celebrate: 48 },
      totalCommentsCount: 132,
      sharesCount: 24,
      comments: [],
    },
    {
      id: 'post_tariq_fiber_optic_das',
      authorId: 'user_tariq',
      authorName: 'Dr. Tariq Al-Mansoor',
      authorAvatar: portraitTariqAlmansoor,
      authorHeadline: 'Microgrid Control & Real-Time Sensor Network Architect',
      communityId: 'lifestyle',
      communityName: 'Geothermal & Subsurface Sensing',
      communityColor: 'amber',
      timestamp: '1w ago',
      content: `Distributed Acoustic Sensing (DAS) turns ordinary downhole quartz fiber into a 2,000-channel thermometer and seismometer that survives 290°C brine without a single transistor underground.`,
      tags: ['Geothermal', 'FiberOptics', 'Sensors', 'Energy'],
      reactions: { brilliant: 112, like: 94, insightful: 71 },
      totalCommentsCount: 124,
      sharesCount: 19,
      comments: [],
    },
  ],

  // Dr. Camille Laurent — Computational Neuroscientist
  user_camille: [
    {
      id: 'post_camille_spike_sorting_pipeline',
      authorId: 'user_camille',
      authorName: 'Dr. Camille Laurent',
      authorAvatar: portraitCamilleLaurent,
      authorHeadline: 'Computational Neuroscientist & Spike Timing Researcher',
      communityId: 'academia',
      communityName: 'Neuroengineering & Electrophysiology',
      communityColor: 'violet',
      timestamp: '3d ago',
      content: `Open-sourced our GPU-accelerated real-time spike sorting kernel today: processes 3,840 simultaneous neural channels at 30 kHz with <1.8ms end-to-end closed-loop latency.`,
      tags: ['Neuroscience', 'SignalProcessing', 'BCI', 'OpenScience'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 148, like: 112, insightful: 89 },
      totalCommentsCount: 141,
      sharesCount: 33,
      comments: [],
    },
    {
      id: 'post_camille_plasticity_reading_group',
      authorId: 'user_camille',
      authorName: 'Dr. Camille Laurent',
      authorAvatar: portraitCamilleLaurent,
      authorHeadline: 'Computational Neuroscientist & Spike Timing Researcher',
      communityId: 'academia',
      communityName: 'Computational Brain Dynamics',
      communityColor: 'rose',
      timestamp: '1w ago',
      content: `Fascinating seminar question from today's lab group: what happens to continual learning in silicon transformers if we borrow dendritic gating mechanisms from layer-5 pyramidal neurons?`,
      tags: ['NeuroAI', 'ContinualLearning', 'Research', 'Plasticity'],
      reactions: { insightful: 121, like: 88 },
      totalCommentsCount: 129,
      sharesCount: 16,
      comments: [],
    },
  ],

  // David Sterling — Distributed Consensus & Storage Lead
  user_david: [
    {
      id: 'post_david_storage_engine_compaction',
      authorId: 'user_david',
      authorName: 'David Sterling',
      authorAvatar: resolveGenderMatchedAvatar('David Sterling'),
      authorHeadline: 'Principal Storage & Consensus Systems Engineer',
      communityId: 'infosec',
      communityName: 'Database Internals & Storage Engines',
      communityColor: 'indigo',
      timestamp: '3d ago',
      content: `Replaced our leveled LSM compaction scheduler with a write-amplification-aware io_uring pipeline — p99 tail latency during heavy ingest flattened by 4.3x with zero read regression.`,
      tags: ['StorageEngines', 'io_uring', 'Databases', 'Performance'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 136, brilliant: 94, insightful: 72 },
      totalCommentsCount: 131,
      sharesCount: 25,
      comments: [],
    },
    {
      id: 'post_david_jepsen_partition_notes',
      authorId: 'user_david',
      authorName: 'David Sterling',
      authorAvatar: resolveGenderMatchedAvatar('David Sterling'),
      authorHeadline: 'Principal Storage & Consensus Systems Engineer',
      communityId: 'infosec',
      communityName: 'Fault Tolerance & Linearizability',
      communityColor: 'emerald',
      timestamp: '1w ago',
      content: `Reminder from this morning's chaos test: asymmetric network partitions (A talks to B, B talks to C, C drops A) expose ten times more consensus bugs than clean split-brains ever will.`,
      tags: ['Jepsen', 'DistributedSystems', 'Linearizability', 'ChaosTesting'],
      reactions: { insightful: 142, like: 109 },
      totalCommentsCount: 127,
      sharesCount: 29,
      comments: [],
    },
  ],

  // Malik Washington — Principal Cryptographic Protocol Auditor
  user_malik: [
    {
      id: 'post_malik_zk_audit_checklist',
      authorId: 'user_malik',
      authorName: 'Malik Washington',
      authorAvatar: portraitMalikWashington,
      authorHeadline: 'Principal Cryptographic Protocol Auditor & Mesh Security Lead',
      communityId: 'infosec',
      communityName: 'Zero-Knowledge Security & Auditing',
      communityColor: 'indigo',
      timestamp: '5h ago',
      content: `Just wrapped a 3-week adversarial review of a multi-region event-driven ledger. Caught an under-constrained polynomial gadget that would have allowed forged witness transitions under edge-case field wraps. Always fuzz your R1CS constraints!`,
      tags: ['ZKSecurity', 'Cryptography', 'Auditing', 'Infosec'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1526378722484-bd91ca387e72?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 138, like: 114, insightful: 86 },
      totalCommentsCount: 134,
      sharesCount: 27,
      comments: [],
    },
    {
      id: 'post_malik_sub10ms_gateway',
      authorId: 'user_malik',
      authorName: 'Malik Washington',
      authorAvatar: portraitMalikWashington,
      authorHeadline: 'Principal Cryptographic Protocol Auditor & Mesh Security Lead',
      communityId: 'infosec',
      communityName: 'Low-Latency API Gateways',
      communityColor: 'cyan',
      timestamp: '4d ago',
      content: `Stress-testing our sub-10ms mTLS API gateway mesh across 6 global regions — hardware AES-NI + kernel TLS offload handled 420k req/sec per node without breaking a sweat.`,
      tags: ['mTLS', 'APIGateway', 'NetworkSecurity', 'Performance'],
      mediaType: 'video',
      mediaUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&auto=format&fit=crop&q=80',
      videoDuration: '0:54',
      reactions: { like: 121, celebrate: 68, insightful: 54 },
      totalCommentsCount: 122,
      sharesCount: 19,
      comments: [],
    },
    {
      id: 'post_malik_key_rotation_hygiene',
      authorId: 'user_malik',
      authorName: 'Malik Washington',
      authorAvatar: portraitMalikWashington,
      authorHeadline: 'Principal Cryptographic Protocol Auditor & Mesh Security Lead',
      communityId: 'infosec',
      communityName: 'Sovereign Key Management',
      communityColor: 'emerald',
      timestamp: '1w ago',
      content: `If your production key rotation playbook hasn't been executed automatically in the last 30 days, you don't have a rotation strategy — you have an outage waiting for an expiry date.`,
      tags: ['KeyManagement', 'DevSecOps', 'ZeroTrust', 'Reliability'],
      reactions: { insightful: 164, like: 118 },
      totalCommentsCount: 139,
      sharesCount: 41,
      comments: [],
    },
  ],

  // Dr. Anton Zeilinger — Quantum Entanglement & Photonics Advisor
  user_anton: [
    {
      id: 'post_anton_entangled_photons_bench',
      authorId: 'user_anton',
      authorName: 'Dr. Anton Zeilinger',
      authorAvatar: portraitAntonZeilinger,
      authorHeadline: 'Quantum Entanglement & Photonics Advisor',
      communityId: 'academia',
      communityName: 'Quantum Optics & Entanglement',
      communityColor: 'violet',
      timestamp: '1d ago',
      content: `Aligned our new spontaneous parametric down-conversion source this morning — Bell inequality violation reached S = 2.79 over 48 km of deployed metropolitan dark fiber with visibility above 98.4%.`,
      tags: ['QuantumOptics', 'Entanglement', 'Photonics', 'Physics'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 174, like: 142, insightful: 108 },
      totalCommentsCount: 148,
      sharesCount: 44,
      comments: [],
    },
    {
      id: 'post_anton_bell_test_essay',
      authorId: 'user_anton',
      authorName: 'Dr. Anton Zeilinger',
      authorAvatar: portraitAntonZeilinger,
      authorHeadline: 'Quantum Entanglement & Photonics Advisor',
      communityId: 'academia',
      communityName: 'Foundations of Quantum Mechanics',
      communityColor: 'indigo',
      timestamp: '6d ago',
      content: `Whenever students ask whether quantum mechanics is "too counterintuitive," I remind them that intuition is simply what our brains trained on at macroscopic scales. Nature has no obligation to match billiard balls.`,
      tags: ['QuantumPhysics', 'Mentorship', 'Science', 'Academia'],
      reactions: { love: 186, insightful: 132, like: 119 },
      totalCommentsCount: 156,
      sharesCount: 52,
      comments: [],
    },
  ],

  // Maya Lin — Creative Technologist & Real-Time GPU Shaders Lead
  user_maya: [
    {
      id: 'post_maya_raymarched_fluid_shader',
      authorId: 'user_maya',
      authorName: 'Maya Lin',
      authorAvatar: portraitMayaLin,
      authorHeadline: 'Creative Technologist & Real-Time GPU Shaders Lead',
      communityId: 'lifestyle',
      communityName: 'Real-Time Graphics & WebGPU',
      communityColor: 'rose',
      timestamp: '6h ago',
      content: `Built a 120 FPS volumetric caustic solver in WebGPU compute shaders using signed distance fields and temporal reprojection — runs smoothly even on mobile GPUs without blowing the thermal envelope.`,
      tags: ['WebGPU', 'Shaders', 'CreativeCoding', 'Graphics'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 178, brilliant: 112, like: 96 },
      totalCommentsCount: 142,
      sharesCount: 38,
      comments: [],
    },
    {
      id: 'post_maya_light_sculpture_demo',
      authorId: 'user_maya',
      authorName: 'Maya Lin',
      authorAvatar: portraitMayaLin,
      authorHeadline: 'Creative Technologist & Real-Time GPU Shaders Lead',
      communityId: 'lifestyle',
      communityName: 'Interactive Media Installations',
      communityColor: 'amber',
      timestamp: '5d ago',
      content: `Quick rehearsal clip from our audio-reactive laser & projection gallery piece — 64-band FFT driving real-time curl-noise particle ribbons at 4K.`,
      tags: ['GenerativeArt', 'Installation', 'GLSL', 'DesignTech'],
      mediaType: 'video',
      mediaUrl: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=1200&auto=format&fit=crop&q=80',
      videoDuration: '0:36',
      reactions: { love: 164, celebrate: 92, like: 88 },
      totalCommentsCount: 133,
      sharesCount: 29,
      comments: [],
    },
  ],

  // Kaelen Miller — Autonomous Maritime Robotics & Frontier Hardware
  user_kaelen: [
    {
      id: 'post_kaelen_ocean_glider_trial',
      authorId: 'user_kaelen',
      authorName: 'Kaelen Miller',
      authorAvatar: portraitKaelenMiller,
      authorHeadline: 'Founding Partner • Frontier Hardware & Autonomous Maritime',
      communityId: 'deep-space',
      communityName: 'Marine Robotics & Ocean Telemetry',
      communityColor: 'cyan',
      timestamp: '1d ago',
      content: `Sea-trialed our wave-propelled autonomous hydrographic glider 40 nautical miles offshore — 14 days continuous acoustic bathymetry streaming via LEO satellite with zero fossil fuel burned.`,
      tags: ['MaritimeRobotics', 'OceanTech', 'FrontierHardware', 'Autonomy'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1200&auto=format&fit=crop&q=80',
      reactions: { celebrate: 144, like: 116, insightful: 78 },
      totalCommentsCount: 136,
      sharesCount: 24,
      comments: [],
    },
    {
      id: 'post_kaelen_hardtech_diligence',
      authorId: 'user_kaelen',
      authorName: 'Kaelen Miller',
      authorAvatar: portraitKaelenMiller,
      authorHeadline: 'Founding Partner • Frontier Hardware & Autonomous Maritime',
      communityId: 'machine-learning',
      communityName: 'Deep Tech & Frontier Investing',
      communityColor: 'indigo',
      timestamp: '5d ago',
      content: `The best hardware founders we back don't hide their failed prototypes — they bring the charred PCB and cracked gearbox to the first meeting and walk you through the root-cause physics.`,
      tags: ['HardTech', 'Founders', 'Hardware', 'VentureCapital'],
      reactions: { insightful: 158, like: 124, love: 66 },
      totalCommentsCount: 141,
      sharesCount: 35,
      comments: [],
    },
  ],

  // Evelyn Foster — VP of Systems Engineering & MLIR Contributor
  user_evelyn: [
    {
      id: 'post_evelyn_mlir_fusion_pass',
      authorId: 'user_evelyn',
      authorName: 'Evelyn Foster',
      authorAvatar: portraitEvelynFoster,
      authorHeadline: 'VP of Systems Engineering • Sovereign Cloud & MLIR',
      communityId: 'machine-learning',
      communityName: 'Compiler Optimization & MLIR',
      communityColor: 'indigo',
      timestamp: '1d ago',
      content: `Merged our new polyhedral loop-fusion dialect into upstream MLIR this week — eliminated 38% of intermediate tensor materializations on transformer prefill graphs without hurting compile times.`,
      tags: ['MLIR', 'Compilers', 'SystemsEngineering', 'OpenSource'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 152, like: 118, celebrate: 74 },
      totalCommentsCount: 138,
      sharesCount: 29,
      comments: [],
    },
    {
      id: 'post_evelyn_sovereign_cloud_slas',
      authorId: 'user_evelyn',
      authorName: 'Evelyn Foster',
      authorAvatar: portraitEvelynFoster,
      authorHeadline: 'VP of Systems Engineering • Sovereign Cloud & MLIR',
      communityId: 'infosec',
      communityName: 'Sovereign Cloud Architecture',
      communityColor: 'emerald',
      timestamp: '6d ago',
      content: `Confidential VMs + hardware attestation just hit sub-3% overhead on our production inference fleet. Privacy-preserving cloud compute is finally fast enough to be the default, not the premium tier.`,
      tags: ['SovereignCloud', 'ConfidentialCompute', 'Systems', 'Security'],
      reactions: { insightful: 132, like: 97 },
      totalCommentsCount: 125,
      sharesCount: 21,
      comments: [],
    },
  ],

  // Astrid Lindholm — Autonomous Navigation Lead • Micro-LIDAR
  user_astrid: [
    {
      id: 'post_astrid_solid_state_lidar_fog',
      authorId: 'user_astrid',
      authorName: 'Astrid Lindholm',
      authorAvatar: portraitAstridLindholm,
      authorHeadline: 'Autonomous Navigation Lead • Micro-LIDAR Systems',
      communityId: 'machine-learning',
      communityName: 'Perception & Solid-State LIDAR',
      communityColor: 'cyan',
      timestamp: '2d ago',
      content: `Tested our FMCW coherent micro-LIDAR through heavy Nordic coastal fog this morning — instantaneous per-pixel Doppler velocity cuts false-positive backscatter returns by 92% vs. time-of-flight units.`,
      tags: ['LIDAR', 'AutonomousVehicles', 'Photonics', 'Perception'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 144, like: 108, insightful: 76 },
      totalCommentsCount: 132,
      sharesCount: 23,
      comments: [],
    },
    {
      id: 'post_astrid_sensor_calibration_note',
      authorId: 'user_astrid',
      authorName: 'Astrid Lindholm',
      authorAvatar: portraitAstridLindholm,
      authorHeadline: 'Autonomous Navigation Lead • Micro-LIDAR Systems',
      communityId: 'machine-learning',
      communityName: 'Sensor Fusion & Localization',
      communityColor: 'indigo',
      timestamp: '1w ago',
      content: `Online targetless extrinsic calibration between IMU, radar, and LIDAR now converges in 14 seconds of normal driving — no more checkerboards in the depot.`,
      tags: ['SensorFusion', 'SLAM', 'Robotics', 'Calibration'],
      reactions: { like: 115, insightful: 82 },
      totalCommentsCount: 121,
      sharesCount: 17,
      comments: [],
    },
  ],

  // Mateo Silva — Robotics Sim2Real & Tactile Sensing Researcher
  user_mateo: [
    {
      id: 'post_mateo_tactile_dexterous_grasp',
      authorId: 'user_mateo',
      authorName: 'Mateo Silva',
      authorAvatar: portraitMateoSilva,
      authorHeadline: 'Robotics Sim2Real Specialist & Tactile Sensing Researcher',
      communityId: 'machine-learning',
      communityName: 'Dexterous Manipulation & Tactile AI',
      communityColor: 'amber',
      timestamp: '1d ago',
      content: `Zero-shot tactile manipulation win: our visuo-tactile policy threaded an M3 nut onto a bolt blindfolded using only high-resolution gel-elastomer shear maps at 120 Hz.`,
      tags: ['TactileSensing', 'Manipulation', 'Sim2Real', 'Robotics'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?w=1200&auto=format&fit=crop&q=80',
      reactions: { celebrate: 158, brilliant: 119, like: 104 },
      totalCommentsCount: 145,
      sharesCount: 34,
      comments: [],
    },
    {
      id: 'post_mateo_flight_dynamics_sim',
      authorId: 'user_mateo',
      authorName: 'Mateo Silva',
      authorAvatar: portraitMateoSilva,
      authorHeadline: 'Lead Autonomous Flight Systems Engineer',
      communityId: 'deep-space',
      communityName: 'Autonomous Flight & Control',
      communityColor: 'cyan',
      timestamp: '6d ago',
      content: `Differentiable physics engines let us backpropagate directly through contact friction impulses — cutting training wall-clock time for fragile object grasping from 18 hours down to 47 minutes.`,
      tags: ['DifferentiablePhysics', 'Simulation', 'ReinforcementLearning', 'Control'],
      reactions: { insightful: 126, like: 94 },
      totalCommentsCount: 124,
      sharesCount: 18,
      comments: [],
    },
  ],

  // Jason Zhao — Cluster Networking & InfiniBand Architect
  user_jason: [
    {
      id: 'post_jason_infiniband_fabric',
      authorId: 'user_jason',
      authorName: 'Jason Zhao',
      authorAvatar: portraitJasonZhao,
      authorHeadline: 'High-Performance Cluster Networking & InfiniBand Architect',
      communityId: 'machine-learning',
      communityName: 'HPC Fabrics & Optical Interconnects',
      communityColor: 'indigo',
      timestamp: '2d ago',
      content: `Brought up a 2,048-port rail-optimized 800G InfiniBand fabric with adaptive routing enabled — congestion-induced tail stalls during AllReduce dropped by 81% compared to static ECMP.`,
      tags: ['InfiniBand', 'RDMA', 'ClusterNetworking', 'HPC'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 142, like: 118, insightful: 84 },
      totalCommentsCount: 136,
      sharesCount: 28,
      comments: [],
    },
    {
      id: 'post_jason_roce_ecn_tuning',
      authorId: 'user_jason',
      authorName: 'Jason Zhao',
      authorAvatar: portraitJasonZhao,
      authorHeadline: 'High-Performance Cluster Networking & InfiniBand Architect',
      communityId: 'machine-learning',
      communityName: 'Data Center Network Telemetry',
      communityColor: 'cyan',
      timestamp: '1w ago',
      content: `Quick RoCEv2 field note: if your PFC pause frames are firing during steady-state training, your ECN marking threshold is almost certainly set too high. Tune ECN first, treat PFC as an airbag.`,
      tags: ['RoCE', 'Networking', 'GPUClusters', 'Infrastructure'],
      reactions: { insightful: 151, like: 109 },
      totalCommentsCount: 128,
      sharesCount: 33,
      comments: [],
    },
  ],

  // Nadia Chernova — Principal Photonic Computing Scientist
  user_nadia: [
    {
      id: 'post_nadia_photonic_cavity',
      authorId: 'user_nadia',
      authorName: 'Nadia Chernova',
      authorAvatar: portraitNadiaChernova,
      authorHeadline: 'Principal Photonic Computing Scientist',
      communityId: 'academia',
      communityName: 'Photonic Computing & Optical Chips',
      communityColor: 'violet',
      timestamp: '1d ago',
      content: `Measured a 64x64 Mach-Zehnder interferometer mesh performing matrix-vector multiplies purely in the optical domain at 12 GHz modulation bandwidth — sub-nanosecond latency at a fraction of CMOS heat density.`,
      tags: ['PhotonicComputing', 'SiliconPhotonics', 'Optics', 'Hardware'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 162, like: 128, insightful: 94 },
      totalCommentsCount: 144,
      sharesCount: 31,
      comments: [],
    },
    {
      id: 'post_nadia_optical_adc_note',
      authorId: 'user_nadia',
      authorName: 'Nadia Chernova',
      authorAvatar: portraitNadiaChernova,
      authorHeadline: 'Principal Photonic Computing Scientist',
      communityId: 'academia',
      communityName: 'Analog & Optical Accelerators',
      communityColor: 'indigo',
      timestamp: '6d ago',
      content: `The real bottleneck in optical neural accelerators isn't the waveguide lattice anymore — it's the DAC/ADC boundary energy cost. Keeping multi-layer nonlinearities all-optical changes the whole power curve.`,
      tags: ['OpticalAI', 'AnalogComputing', 'Photonics', 'DeepTech'],
      reactions: { insightful: 134, like: 91 },
      totalCommentsCount: 123,
      sharesCount: 19,
      comments: [],
    },
  ],

  // Sofia Mendoza — Principal Computational Biologist • HelixCraft BioLabs
  user_sofia_mendoza: [
    {
      id: 'post_sofia_enzyme_diffusion',
      authorId: 'user_sofia_mendoza',
      authorName: 'Sofia Mendoza',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[0],
      authorHeadline: 'Principal Computational Biologist • HelixCraft BioLabs',
      communityId: 'academia',
      communityName: 'Protein Design & Wet Lab',
      communityColor: 'cyan',
      timestamp: '3h ago',
      content: `Our closed-loop enzyme screening bench just wrapped 96 de novo variants overnight—three candidates held catalytic stability past 62°C with zero aggregation. Watching an automated liquid handler validate a backbone you sketched on Monday never gets old.`,
      tags: ['ProteinDesign', 'RFdiffusion', 'LabAutomation', 'Biotech'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 148, like: 112, celebrate: 64 },
      totalCommentsCount: 92,
      sharesCount: 28,
      comments: [],
    },
    {
      id: 'post_sofia_cold_brew_swirl',
      authorId: 'user_sofia_mendoza',
      authorName: 'Sofia Mendoza',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[0],
      authorHeadline: 'Principal Computational Biologist • HelixCraft BioLabs',
      communityId: 'lifestyle',
      communityName: 'Kitchen Experiments & Coffee',
      communityColor: 'amber',
      timestamp: '2d ago',
      content: `Borrowed a retired lab magnetic stir plate principle for Sunday morning cold brew in Baltimore—gentle continuous swirl dropped extraction time from 14 hours down to 3 hours without any harsh bitterness.`,
      tags: ['ColdBrew', 'WeekendBuild', 'LabToKitchen', 'Coffee'],
      reactions: { love: 119, like: 88, insightful: 41 },
      totalCommentsCount: 74,
      sharesCount: 19,
      comments: [],
    },
    {
      id: 'post_sofia_assay_microscopy',
      authorId: 'user_sofia_mendoza',
      authorName: 'Sofia Mendoza',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[0],
      authorHeadline: 'Principal Computational Biologist • HelixCraft BioLabs',
      communityId: 'academia',
      communityName: 'Computational Biology Circle',
      communityColor: 'emerald',
      timestamp: '6d ago',
      content: `New rule for our metabolic assay pipeline at HelixCraft: every predicted sequence has to pass a quick expression-solubility filter before touching pipette tips. Saved two full weeks of bench time this quarter.`,
      tags: ['Genomics', 'WetLab', 'MetabolicCures', 'OpenScience'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?w=1200&auto=format&fit=crop&q=80',
      reactions: { insightful: 127, like: 94, brilliant: 53 },
      totalCommentsCount: 68,
      sharesCount: 21,
      comments: [],
    },
  ],

  // Devon Brooks — Principal Cryptographer & Formal Verification Lead • ProofMesh Security
  user_devon_brooks: [
    {
      id: 'post_devon_lattice_handshake',
      authorId: 'user_devon_brooks',
      authorName: 'Devon Brooks',
      authorAvatar: EXTRA_MALE_PORTRAITS[0],
      authorHeadline: 'Principal Cryptographer & Formal Verification Lead • ProofMesh Security',
      communityId: 'infosec',
      communityName: 'Post-Quantum & Formal Proofs',
      communityColor: 'emerald',
      timestamp: '4h ago',
      content: `Trimmed our hybrid ML-KEM post-quantum handshake footprint by 19% on embedded ARM chips without sacrificing constant-time guarantees. Machine-checking every state transition in TLA+ caught a subtle replay edge case before a single line hit production.`,
      tags: ['PostQuantum', 'TLAPlus', 'Cryptography', 'RustCrypto'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 162, insightful: 108, like: 95 },
      totalCommentsCount: 84,
      sharesCount: 33,
      comments: [],
    },
    {
      id: 'post_devon_audit_checklist',
      authorId: 'user_devon_brooks',
      authorName: 'Devon Brooks',
      authorAvatar: EXTRA_MALE_PORTRAITS[0],
      authorHeadline: 'Principal Cryptographer & Formal Verification Lead • ProofMesh Security',
      communityId: 'infosec',
      communityName: 'Security Architecture',
      communityColor: 'indigo',
      timestamp: '3d ago',
      content: `Unpopular opinion from years of protocol audits in Pittsburgh: most critical security failures aren't exotic math breaks—they're ambiguous key-rotation states nobody wrote down on a single page.`,
      tags: ['SecurityAudit', 'ProtocolDesign', 'ZeroTrust', 'InfoSec'],
      reactions: { insightful: 154, like: 121, celebrate: 37 },
      totalCommentsCount: 91,
      sharesCount: 42,
      comments: [],
    },
    {
      id: 'post_devon_entropy_rig',
      authorId: 'user_devon_brooks',
      authorName: 'Devon Brooks',
      authorAvatar: EXTRA_MALE_PORTRAITS[0],
      authorHeadline: 'Principal Cryptographer & Formal Verification Lead • ProofMesh Security',
      communityId: 'infosec',
      communityName: 'Applied Cryptography Lab',
      communityColor: 'violet',
      timestamp: '1w ago',
      content: `Set up a fresh hardware key-attestation test rack at ProofMesh today—zero-knowledge device proofs now verify in under 8ms across flaky rural mobile links.`,
      tags: ['ZKProofs', 'HardwareSecurity', 'PrivacyTech', 'ProofMesh'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=1200&auto=format&fit=crop&q=80',
      reactions: { like: 118, brilliant: 79, insightful: 62 },
      totalCommentsCount: 64,
      sharesCount: 18,
      comments: [],
    },
  ],

  // Aisha Al-Haddad — Silicon Photonics Architect • LumenMatrix Compute
  user_aisha_haddad: [
    {
      id: 'post_aisha_optical_wafer',
      authorId: 'user_aisha_haddad',
      authorName: 'Aisha Al-Haddad',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[1],
      authorHeadline: 'Silicon Photonics Architect • LumenMatrix Compute',
      communityId: 'machine-learning',
      communityName: 'Silicon Photonics & Optical AI',
      communityColor: 'indigo',
      timestamp: '5h ago',
      content: `First laser-coupled test off our 1.6 Tbps co-packaged optical interconnect wafer in Cambridge! Moving matrix traffic over silicon waveguides cut thermal load by nearly half compared to copper traces.`,
      tags: ['SiliconPhotonics', 'OpticalAI', 'Semiconductors', 'Hardware'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 173, celebrate: 96, like: 124 },
      totalCommentsCount: 87,
      sharesCount: 35,
      comments: [],
    },
    {
      id: 'post_aisha_prism_clock',
      authorId: 'user_aisha_haddad',
      authorName: 'Aisha Al-Haddad',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[1],
      authorHeadline: 'Silicon Photonics Architect • LumenMatrix Compute',
      communityId: 'lifestyle',
      communityName: 'Optics & Everyday Light',
      communityColor: 'amber',
      timestamp: '3d ago',
      content: `My favorite non-work optics project this month: three small BK7 glass prisms mounted on our living room sill that project a drifting rainbow strip across brass hour pins every sunny afternoon.`,
      tags: ['Optics', 'PrismArt', 'WeekendCraft', 'Light'],
      reactions: { love: 144, like: 103, celebrate: 48 },
      totalCommentsCount: 61,
      sharesCount: 22,
      comments: [],
    },
    {
      id: 'post_aisha_memory_wall',
      authorId: 'user_aisha_haddad',
      authorName: 'Aisha Al-Haddad',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[1],
      authorHeadline: 'Silicon Photonics Architect • LumenMatrix Compute',
      communityId: 'academia',
      communityName: 'Next-Gen Compute Architecture',
      communityColor: 'cyan',
      timestamp: '1w ago',
      content: `Cleanroom alignment check complete for our ring-resonator modulator bank. Once packaging tolerances get below two microns, optical switching starts beating electrical SerDes on every single watt-per-bit chart.`,
      tags: ['ASIC', 'Photonics', 'AIHardware', 'Cambridge'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=80',
      reactions: { insightful: 132, brilliant: 88, like: 97 },
      totalCommentsCount: 73,
      sharesCount: 24,
      comments: [],
    },
  ],

  // Henrik Solberg — Glaciologist & High-Latitude Field Cartographer • Nordic Polar Institute
  user_henrik_solberg: [
    {
      id: 'post_henrik_glacier_radar',
      authorId: 'user_henrik_solberg',
      authorName: 'Henrik Solberg',
      authorAvatar: EXTRA_MALE_PORTRAITS[1],
      authorHeadline: 'Glaciologist & High-Latitude Field Cartographer • Nordic Polar Institute',
      communityId: 'lifestyle',
      communityName: 'Alpine Cartography & Field Notes',
      communityColor: 'cyan',
      timestamp: '6h ago',
      content: `Pulled ground-penetrating radar profiles along three high ridges outside Trondheim before the afternoon squall rolled in. Updated open-access snowpack layers are live for anyone planning a weekend ski tour.`,
      tags: ['Glaciology', 'AvalancheSafety', 'Cartography', 'Alpinism'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 158, like: 126, insightful: 67 },
      totalCommentsCount: 79,
      sharesCount: 31,
      comments: [],
    },
    {
      id: 'post_henrik_fjord_woodmap',
      authorId: 'user_henrik_solberg',
      authorName: 'Henrik Solberg',
      authorAvatar: EXTRA_MALE_PORTRAITS[1],
      authorHeadline: 'Glaciologist & High-Latitude Field Cartographer • Nordic Polar Institute',
      communityId: 'lifestyle',
      communityName: 'Maps & Makers',
      communityColor: 'emerald',
      timestamp: '4d ago',
      content: `Nothing teaches you contour lines faster than cutting 14 birch plywood elevation layers of your home fjord by hand. Every hidden gully shows up immediately when side-lit.`,
      tags: ['Topography', 'Woodworking', 'Maps', 'Norway'],
      reactions: { love: 131, like: 95, celebrate: 42 },
      totalCommentsCount: 58,
      sharesCount: 16,
      comments: [],
    },
    {
      id: 'post_henrik_polar_camp',
      authorId: 'user_henrik_solberg',
      authorName: 'Henrik Solberg',
      authorAvatar: EXTRA_MALE_PORTRAITS[1],
      authorHeadline: 'Glaciologist & High-Latitude Field Cartographer • Nordic Polar Institute',
      communityId: 'deep-space',
      communityName: 'Polar Science & Climate',
      communityColor: 'indigo',
      timestamp: '1w ago',
      content: `Zero wind and -14°C at our meltwater gauge station this morning. Our solar-buffered telemetry node survived six straight weeks of polar twilight without dropping a single packet.`,
      tags: ['PolarFieldwork', 'ClimateScience', 'Backcountry', 'GIS'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 119, love: 112, like: 89 },
      totalCommentsCount: 64,
      sharesCount: 23,
      comments: [],
    },
  ],

  // Meera Subramanian — Director of Solid-State Electrochemistry • NordCell Energy
  user_meera_subramanian: [
    {
      id: 'post_meera_solid_state_cycles',
      authorId: 'user_meera_subramanian',
      authorName: 'Meera Subramanian',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[2],
      authorHeadline: 'Director of Solid-State Electrochemistry • NordCell Energy',
      communityId: 'deep-space',
      communityName: 'Battery Chemistry & Clean Flight',
      communityColor: 'emerald',
      timestamp: '3h ago',
      content: `Our pouch-cell batch #14 just crossed 1,250 fast-charge cycles at 91% capacity retention—zero lithium dendrite formation on post-mortem imaging. Regional electric commuter hops are getting very close to commercial reality.`,
      tags: ['SolidState', 'Batteries', 'CleanEnergy', 'Electrochemistry'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200&auto=format&fit=crop&q=80',
      reactions: { celebrate: 164, brilliant: 112, like: 129 },
      totalCommentsCount: 88,
      sharesCount: 37,
      comments: [],
    },
    {
      id: 'post_meera_cell_safety_note',
      authorId: 'user_meera_subramanian',
      authorName: 'Meera Subramanian',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[2],
      authorHeadline: 'Director of Solid-State Electrochemistry • NordCell Energy',
      communityId: 'academia',
      communityName: 'Materials & Energy Systems',
      communityColor: 'amber',
      timestamp: '3d ago',
      content: `Biggest lesson scaling silicon anodes from coin cells to factory lines in Bengaluru: uniform stack pressure matters just as much as the electrolyte recipe itself.`,
      tags: ['MaterialsScience', 'EnergyStorage', 'Manufacturing', 'CleanTech'],
      reactions: { insightful: 138, like: 101, brilliant: 49 },
      totalCommentsCount: 66,
      sharesCount: 25,
      comments: [],
    },
    {
      id: 'post_meera_solar_microgrid',
      authorId: 'user_meera_subramanian',
      authorName: 'Meera Subramanian',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[2],
      authorHeadline: 'Director of Solid-State Electrochemistry • NordCell Energy',
      communityId: 'deep-space',
      communityName: 'Renewable Hardware Lab',
      communityColor: 'emerald',
      timestamp: '1w ago',
      content: `Paired our second-life test cells with a rooftop solar bench for weekend off-grid cycling—keeping lab test rigs powered by clean midday sun closes the loop nicely.`,
      tags: ['SolarStorage', 'CircularEnergy', 'Sustainability', 'NordCell'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 121, like: 94, celebrate: 53 },
      totalCommentsCount: 59,
      sharesCount: 19,
      comments: [],
    },
  ],

  // Julian Mercer — Spatial Audio Director & C++ DSP Craftsman • ResonanceDSP Studios
  user_julian_mercer: [
    {
      id: 'post_julian_atmos_room',
      authorId: 'user_julian_mercer',
      authorName: 'Julian Mercer',
      authorAvatar: EXTRA_MALE_PORTRAITS[2],
      authorHeadline: 'Spatial Audio Director & C++ DSP Craftsman • ResonanceDSP Studios',
      communityId: 'lifestyle',
      communityName: 'Spatial Audio & DSP Craft',
      communityColor: 'violet',
      timestamp: '2h ago',
      content: `Dialed in our head-tracked 7.1.4 binaural renderer in London today—rebuilding the early-reflection convolution kernel in SIMD C++ dropped CPU load by 38% while keeping room depth crystal clear.`,
      tags: ['AudioDSP', 'DolbyAtmos', 'SpatialAudio', 'Cpp'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 146, brilliant: 94, like: 108 },
      totalCommentsCount: 77,
      sharesCount: 24,
      comments: [],
    },
    {
      id: 'post_julian_mint_tin_synth',
      authorId: 'user_julian_mercer',
      authorName: 'Julian Mercer',
      authorAvatar: EXTRA_MALE_PORTRAITS[2],
      authorHeadline: 'Spatial Audio Director & C++ DSP Craftsman • ResonanceDSP Studios',
      communityId: 'lifestyle',
      communityName: 'Modular & Pocket Synths',
      communityColor: 'indigo',
      timestamp: '4d ago',
      content: `Built a tiny tape-delay drone synth inside a vintage mint tin for train rides—one filter cutoff knob, zero menus, and somehow it sparked two full film cue ideas this week.`,
      tags: ['Synthesizers', 'DIYAudio', 'SoundDesign', 'MusicTech'],
      reactions: { love: 138, like: 97, celebrate: 45 },
      totalCommentsCount: 63,
      sharesCount: 21,
      comments: [],
    },
    {
      id: 'post_julian_analog_filter',
      authorId: 'user_julian_mercer',
      authorName: 'Julian Mercer',
      authorAvatar: EXTRA_MALE_PORTRAITS[2],
      authorHeadline: 'Spatial Audio Director & C++ DSP Craftsman • ResonanceDSP Studios',
      communityId: 'lifestyle',
      communityName: 'Studio Acoustics & Mixing',
      communityColor: 'violet',
      timestamp: '1w ago',
      content: `Benchmarked our zero-delay ladder filter model against a 1978 analog console channel—matching component drift at warm saturation levels is where the real musical character lives.`,
      tags: ['AnalogModeling', 'JUCE', 'Mixing', 'CinemaAudio'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 116, like: 89, love: 58 },
      totalCommentsCount: 54,
      sharesCount: 17,
      comments: [],
    },
  ],

  // Naomi Watanabe — Staff Bipedal Control Engineer • Stride Dynamics Tokyo
  user_naomi_watanabe: [
    {
      id: 'post_naomi_bipedal_gravel',
      authorId: 'user_naomi_watanabe',
      authorName: 'Naomi Watanabe',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[3],
      authorHeadline: 'Staff Bipedal Control Engineer • Stride Dynamics Tokyo',
      communityId: 'machine-learning',
      communityName: 'Humanoid & Legged Robotics',
      communityColor: 'indigo',
      timestamp: '3h ago',
      content: `Fresh outdoor trial in Tokyo: our bipedal prototype walked 400 meters over loose wet river gravel without a single safety-tether catch. Adding ankle-torque compliance in MuJoCo domain randomization made all the difference.`,
      tags: ['HumanoidRobotics', 'WholeBodyMPC', 'Sim2Real', 'MuJoCo'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?w=1200&auto=format&fit=crop&q=80',
      reactions: { celebrate: 171, brilliant: 118, like: 136 },
      totalCommentsCount: 95,
      sharesCount: 39,
      comments: [],
    },
    {
      id: 'post_naomi_control_loop_tip',
      authorId: 'user_naomi_watanabe',
      authorName: 'Naomi Watanabe',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[3],
      authorHeadline: 'Staff Bipedal Control Engineer • Stride Dynamics Tokyo',
      communityId: 'academia',
      communityName: 'Control Theory & Sim2Real',
      communityColor: 'cyan',
      timestamp: '3d ago',
      content: `Hard-earned robotics rule: before blaming your RL reward function, check your IMU mounting bracket and actuator backlash. Nine times out of ten the sim-to-real gap is mechanical.`,
      tags: ['Robotics', 'ControlTheory', 'Hardware', 'Engineering'],
      reactions: { insightful: 149, like: 115, brilliant: 61 },
      totalCommentsCount: 82,
      sharesCount: 29,
      comments: [],
    },
    {
      id: 'post_naomi_actuator_rig',
      authorId: 'user_naomi_watanabe',
      authorName: 'Naomi Watanabe',
      authorAvatar: EXTRA_FEMALE_PORTRAITS[3],
      authorHeadline: 'Staff Bipedal Control Engineer • Stride Dynamics Tokyo',
      communityId: 'machine-learning',
      communityName: 'Mechatronics & Field Trials',
      communityColor: 'indigo',
      timestamp: '1w ago',
      content: `Late-night dynamometer sweep on our new quasi-direct-drive knee actuator—peak recovery torque jumped 22% while shaving 180 grams off the lower leg assembly.`,
      tags: ['Actuators', 'Mechatronics', 'TokyoRobotics', 'StrideDynamics'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1581092162384-8987c1d64718?w=1200&auto=format&fit=crop&q=80',
      reactions: { brilliant: 128, like: 98, celebrate: 46 },
      totalCommentsCount: 71,
      sharesCount: 22,
      comments: [],
    },
  ],

  // Mateo Castellanos — Director of Photography & Color Science Architect • SilverFrame Cinema
  user_mateo_castellanos: [
    {
      id: 'post_mateo_anamorphic_test',
      authorId: 'user_mateo_castellanos',
      authorName: 'Mateo Castellanos',
      authorAvatar: EXTRA_MALE_PORTRAITS[3],
      authorHeadline: 'Director of Photography & Color Science Architect • SilverFrame Cinema',
      communityId: 'lifestyle',
      communityName: 'Cinematography & Color Science',
      communityColor: 'rose',
      timestamp: '4h ago',
      content: `Dusk lens test along the Barcelona waterfront with a rehoused 40mm 2x anamorphic prime—gentle oval bokeh and warm sodium-vapor falloff with zero artificial digital sharpening needed.`,
      tags: ['Cinematography', 'Anamorphic', 'FilmCraft', 'Barcelona'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 162, like: 118, brilliant: 74 },
      totalCommentsCount: 83,
      sharesCount: 27,
      comments: [],
    },
    {
      id: 'post_mateo_aces_lut_note',
      authorId: 'user_mateo_castellanos',
      authorName: 'Mateo Castellanos',
      authorAvatar: EXTRA_MALE_PORTRAITS[3],
      authorHeadline: 'Director of Photography & Color Science Architect • SilverFrame Cinema',
      communityId: 'lifestyle',
      communityName: 'Open Film Color & Finishing',
      communityColor: 'amber',
      timestamp: '3d ago',
      content: `Published our updated open-source ACES 2.0 print-film emulation DCTL today—focusing on clean highlight roll-off on mixed-tungsten skin tones rather than heavy stylized tints.`,
      tags: ['ACESColor', 'ColorGrading', 'OpenSourceFilm', 'PostProduction'],
      reactions: { insightful: 129, like: 96, celebrate: 51 },
      totalCommentsCount: 69,
      sharesCount: 34,
      comments: [],
    },
    {
      id: 'post_mateo_pinhole_darkroom',
      authorId: 'user_mateo_castellanos',
      authorName: 'Mateo Castellanos',
      authorAvatar: EXTRA_MALE_PORTRAITS[3],
      authorHeadline: 'Director of Photography & Color Science Architect • SilverFrame Cinema',
      communityId: 'lifestyle',
      communityName: 'Analog Cameras & Darkroom',
      communityColor: 'rose',
      timestamp: '1w ago',
      content: `Pulled a roll of hand-exposed pinhole beach negatives out of the darkroom tray this morning. Shooting 12-second exposures through a brass aperture resets how you see light on set.`,
      tags: ['AnalogFilm', 'Darkroom', 'PinholeCamera', 'VisualStorytelling'],
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=1200&auto=format&fit=crop&q=80',
      reactions: { love: 147, like: 104, celebrate: 39 },
      totalCommentsCount: 62,
      sharesCount: 18,
      comments: [],
    },
  ],
};

// ---------------------------------------------------------------------------
// Strictly topic-categorized fallback media pools — verified Unsplash photos
// and videos with ZERO random picsum.photos images, ensuring every post's
// visual always directly matches its description and domain.
// ---------------------------------------------------------------------------
type FallbackMediaCategory =
  | 'coding'
  | 'ml_ai'
  | 'cyber_security'
  | 'startups_product'
  | 'physics_quantum'
  | 'hardware'
  | 'whiteboard'
  | 'desk'
  | 'charts'
  | 'space'
  | 'culinary'
  | 'music'
  | 'art_cinema'
  | 'design_craft'
  | 'literature_culture'
  | 'gaming'
  | 'chess'
  | 'greentech'
  | 'biotech'
  | 'travel_outdoor';

interface CategorizedMediaItem {
  url: string;
  mediaType: 'image' | 'video';
  videoDuration?: string;
}

const CATEGORIZED_FALLBACK_MEDIA: Record<FallbackMediaCategory, CategorizedMediaItem[]> = {
  coding: [
    { url: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1537432376769-00f5c2f4c8d2?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1562813733-b31f71025d54?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1534665482403-a909d0d97c67?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1526374870839-e155464bb9b2?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1544256718-3bcf237f3974?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1573495627361-d9b87960b12d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  ml_ai: [
    { url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1527474305487-b87b222841cc?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1624996379697-f01d168b1a52?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1597733336794-12d05021d510?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  cyber_security: [
    { url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  startups_product: [
    { url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  physics_quantum: [
    { url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  hardware: [
    { url: 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=1200&auto=format&fit=crop&q=80', mediaType: 'video', videoDuration: '0:49' },
    { url: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&auto=format&fit=crop&q=80', mediaType: 'video', videoDuration: '0:38' },
    { url: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581090700227-1e37b190418e?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  whiteboard: [
    { url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1560264280-88b68371db39?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  desk: [
    { url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1504384764586-bb4cdc1707b0?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  charts: [
    { url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1527474305487-b87b222841cc?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1597733336794-12d05021d510?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1624996379697-f01d168b1a52?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  space: [
    { url: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1464802686167-b939a6910659?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1462332420958-a05d1e002413?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  culinary: [
    { url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  music: [
    { url: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  art_cinema: [
    { url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&auto=format&fit=crop&q=80', mediaType: 'video', videoDuration: '1:04' },
    { url: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&auto=format&fit=crop&q=80', mediaType: 'video', videoDuration: '0:52' },
    { url: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  design_craft: [
    { url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  literature_culture: [
    { url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  gaming: [
    { url: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=1200&auto=format&fit=crop&q=80', mediaType: 'video', videoDuration: '0:42' },
    { url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  chess: [
    { url: 'https://images.unsplash.com/photo-1586165368502-1bad197a6461?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1560174038-da43ac74f01b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1528819622765-d6bcf132f793?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1580541832626-2a7131ee809f?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1611195974226-a6a9be9dd763?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  greentech: [
    { url: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  biotech: [
    { url: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
  travel_outdoor: [
    { url: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1502791451862-7bd8c1df43a7?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
    { url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&auto=format&fit=crop&q=80', mediaType: 'image' },
  ],
};

// Track used media URLs so profiles prefer fresh, non-overlapping visuals within each matching category
const usedGlobalPostMediaUrls = new Set<string>(getAllReservedCoverUrls());
for (const p of [...INITIAL_SOCIAL_POSTS, ...COMPREHENSIVE_FRESH_POSTS, ...DIVERSIFIED_INITIAL_POSTS, ...REFRESH_BATCH_POSTS]) {
  if (p.mediaUrl) usedGlobalPostMediaUrls.add(p.mediaUrl);
}
for (const list of Object.values(DEDICATED_USER_POSTS)) {
  for (const p of list) {
    if (p.mediaUrl) usedGlobalPostMediaUrls.add(p.mediaUrl);
  }
}

const finalizedPostsByPerson = new Map<string, Post[]>();

export interface UserPostContext {
  bio?: string;
  company?: string;
  location?: string;
  serverName?: string;
  skills?: string[];
}

interface DomainPostBlueprint {
  communityId: string;
  communityName: string;
  communityColor: string;
  timestamps: string[];
  tags: string[];
  hasMedia: boolean;
  mediaCategory: FallbackMediaCategory;
  artifacts: string[];
  actions: string[];
  outcomes: string[];
  closers: string[];
  baseReactions: Post['reactions'];
  commentsCount: number;
  sharesCount: number;
}

const usedPostDescriptions = new Set<string>();

const DOMAIN_BLUEPRINTS: Record<FallbackMediaCategory, DomainPostBlueprint[]> = {
  ml_ai: [
    {
      communityId: 'machine-learning',
      communityName: 'Applied AI & Evaluation',
      communityColor: 'indigo',
      timestamps: ['3h ago', '1d ago', '2d ago'],
      tags: ['MachineLearning', 'Evaluation', 'AIResearch', 'Benchmarks'],
      hasMedia: true,
      mediaCategory: 'ml_ai',
      artifacts: ['synthetic eval suite', 'quantized inference loop', 'retrieval reranker', 'multimodal prompt pipeline', 'fine-tuning checkpoint', 'distilled edge model'],
      actions: ['trimmed noisy edge cases across', 're-calibrated confidence thresholds over', 'pruned redundant attention layers across', 'benchmarked real-world latency across'],
      outcomes: ['cut median latency by {mA}%', 'lifted answer faithfulness by {mA}%', 'reduced GPU memory pressure by {mA}%', 'held accuracy steady while dropping cost {mA}%'],
      closers: ['Small clean datasets still beat throwing more compute at messy labels.', 'Sharing the eval rubric in our Nest later today.', 'Curious what failure slices everyone else tests first.', 'Way calmer debugging once every score is reproducible.'],
      baseReactions: { brilliant: 118, like: 94, insightful: 62 },
      commentsCount: 84,
      sharesCount: 22,
    },
    {
      communityId: 'machine-learning',
      communityName: 'Model Craft & Field Notes',
      communityColor: 'violet',
      timestamps: ['1d ago', '4d ago', '6d ago'],
      tags: ['DeepLearning', 'AISystems', 'Inference', 'OpenNotes'],
      hasMedia: false,
      mediaCategory: 'ml_ai',
      artifacts: ['token streaming router', 'training data curriculum', 'embedding index', 'agent verification harness', 'batching scheduler'],
      actions: ['compared {mB} ablation runs on our', 'audited {mB} failure traces in our', 'walked teammates through {mB} design trade-offs in our', 'simplified {mB} brittle heuristics inside our'],
      outcomes: ['eliminated {mA}% of tail-latency spikes', 'cut hallucinated tool calls by {mA}%', 'boosted throughput by {mA}% on single-node hardware', 'saved {mA} hours of manual review every sprint'],
      closers: ['Simple baselines are undefeated when you measure what users actually feel.', 'Always happy to swap notes with folks building in this space.', 'Write down the negative results too—they age better than hype.', 'Happy to compare numbers if anyone else ran similar sweeps.'],
      baseReactions: { insightful: 109, like: 88, brilliant: 46 },
      commentsCount: 72,
      sharesCount: 19,
    },
    {
      communityId: 'machine-learning',
      communityName: 'AI Builders Sandbox',
      communityColor: 'indigo',
      timestamps: ['3d ago', '1w ago', '2w ago'],
      tags: ['AIBuilders', 'NeuralSystems', 'Experimentation', 'MLOps'],
      hasMedia: true,
      mediaCategory: 'charts',
      artifacts: ['live error-analysis notebook', 'context-compression prototype', 'reward-model calibration chart', 'vision-language alignment run', 'latency telemetry dashboard'],
      actions: ['spent {mB} quiet mornings refining a', 'ran {mB} side-by-side comparisons on a', 'built a lightweight visual debugger for our', 'wrapped {mB} overnight sweeps on a'],
      outcomes: ['spotted a {mA}% drift issue we had missed for weeks', 'shaved {mA}% off cold-start wait times', 'improved calibration error by {mA}%', 'made iteration cycles {mA}% faster for the whole team'],
      closers: ['Seeing distributions plotted side by side beats staring at a single average.', 'Best productivity upgrade we shipped all month.', 'Open to feedback on cleaner ways to visualize multi-turn evals.', 'Clean telemetry turns guesswork into calm engineering.'],
      baseReactions: { celebrate: 96, like: 112, insightful: 57 },
      commentsCount: 79,
      sharesCount: 24,
    },
  ],
  cyber_security: [
    {
      communityId: 'infosec',
      communityName: 'Security & Privacy Engineering',
      communityColor: 'emerald',
      timestamps: ['4h ago', '1d ago', '3d ago'],
      tags: ['CyberSecurity', 'PrivacyTech', 'ZeroTrust', 'AppSec'],
      hasMedia: true,
      mediaCategory: 'cyber_security',
      artifacts: ['key-rotation state machine', 'mutual-TLS gateway', 'zero-knowledge proof verifier', 'hardware enclave attestation flow', 'threat-model review'],
      actions: ['stress-tested {mB} fault scenarios across our', 'audited {mB} privilege boundaries inside our', 'hardened {mB} fallback paths in our', 'walked through {mB} adversarial replays against our'],
      outcomes: ['closed {mA}% of noisy false-positive alerts', 'cut verification overhead by {mA}%', 'trimmed attack surface across {mA} endpoints', 'caught two subtle race conditions before launch'],
      closers: ['Boring, predictable security defaults beat clever workarounds every single time.', 'Documenting failure modes clearly is half the defense.', 'What is the first invariant you check during a protocol review?', 'Glad we tested key expiry on offline devices too.'],
      baseReactions: { brilliant: 114, insightful: 96, like: 88 },
      commentsCount: 78,
      sharesCount: 26,
    },
    {
      communityId: 'infosec',
      communityName: 'Cryptography & Verification',
      communityColor: 'indigo',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Cryptography', 'FormalVerification', 'InfoSec', 'Defense'],
      hasMedia: false,
      mediaCategory: 'cyber_security',
      artifacts: ['post-quantum handshake', 'supply-chain signing pipeline', 'sandbox policy engine', 'memory-safe parser', 'access-control matrix'],
      actions: ['reviewed {mB} independent specs for our', 'refactored {mB} legacy assumptions inside our', 'tested {mB} fuzzing corpora against our', 'trimmed {mB} unnecessary permissions from our'],
      outcomes: ['dropped policy complexity by {mA}%', 'sped up signature checks by {mA}%', 'prevented {mA} classes of misconfiguration', 'made incident triage {mA}% clearer'],
      closers: ['Least privilege works best when developers do not have to fight the tooling.', 'Readable security specs save everyone on call.', 'Always verify assumptions after a dependency upgrade.', 'Sharing our sanitized threat checklist in the Nest.'],
      baseReactions: { insightful: 121, like: 92 },
      commentsCount: 69,
      sharesCount: 21,
    },
    {
      communityId: 'infosec',
      communityName: 'Defense & Resilience Notes',
      communityColor: 'emerald',
      timestamps: ['4d ago', '1w ago', '2w ago'],
      tags: ['Resilience', 'RedTeam', 'Privacy', 'SecurityCraft'],
      hasMedia: true,
      mediaCategory: 'coding',
      artifacts: ['automated fuzzing harness', 'certificate pinning monitor', 'encrypted sync protocol', 'audit-log integrity checker', 'secrets-scanning hook'],
      actions: ['ran {mB} tabletop drills with our', 'deployed {mB} targeted checks in our', 'tuned {mB} anomaly rules for our', 'built a minimal reproduction kit for our'],
      outcomes: ['cut mean-time-to-detect by {mA}%', 'verified {mA}% deterministic recovery under packet loss', 'eliminated credential leaks across staging', 'gave engineers instant pre-commit feedback'],
      closers: ['Good security feels invisible when things go right and crystal clear when they do not.', 'Nothing beats practicing recovery before you actually need it.', 'Curious how other small teams automate continuous audits.', 'Clean logs are a security engineer’s best friend.'],
      baseReactions: { celebrate: 89, like: 104, insightful: 64 },
      commentsCount: 74,
      sharesCount: 20,
    },
  ],
  startups_product: [
    {
      communityId: 'academia',
      communityName: 'Product & Founder Notes',
      communityColor: 'indigo',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['ProductDesign', 'Founders', 'Strategy', 'CustomerDiscovery'],
      hasMedia: true,
      mediaCategory: 'startups_product',
      artifacts: ['onboarding flow redesign', 'customer interview synthesis', 'roadmap prioritization memo', 'pricing clarity experiment', 'weekly team cadence'],
      actions: ['sat down with {mB} real users to test our', 'stripped out {mB} extra clicks from our', 'rebuilt {mB} core assumptions behind our', 'mapped {mB} friction points across our'],
      outcomes: ['lifted first-week activation by {mA}%', 'cut support questions by {mA}%', 'saved the team {mA} hours of recurring status meetings', 'made the core value obvious in under 30 seconds'],
      closers: ['Watching one person hesitate on a live call teaches more than ten internal debates.', 'Simple products are harder to design and far easier to love.', 'What small copy change surprised you most this year?', 'Protecting focus time is still our highest-leverage habit.'],
      baseReactions: { insightful: 126, like: 104, celebrate: 48 },
      commentsCount: 86,
      sharesCount: 29,
    },
    {
      communityId: 'academia',
      communityName: 'Operations & Civic Craft',
      communityColor: 'amber',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Leadership', 'AsyncWork', 'SystemsThinking', 'Growth'],
      hasMedia: false,
      mediaCategory: 'startups_product',
      artifacts: ['written decision log', 'quarterly planning doc', 'community feedback loop', 'launch readiness checklist', 'service-delivery map'],
      actions: ['replaced {mB} recurring syncs with a crisp', 'refined {mB} bottlenecks using a shared', 'tested {mB} lightweight rituals around our', 'reviewed {mB} real-world field stories for our'],
      outcomes: ['shortened decision turnaround by {mA}%', 'raised follow-through across teams by {mA}%', 'cut coordination overhead by {mA}%', 'uncovered three quick wins nobody noticed on spreadsheets'],
      closers: ['Clear writing forces clear thinking before anyone writes a slide deck.', 'Talk to the people closest to the daily friction first.', 'Small, reliable improvements compound faster than dramatic reorgs.', 'Always grateful for teammates who give candid feedback early.'],
      baseReactions: { insightful: 112, like: 95 },
      commentsCount: 71,
      sharesCount: 23,
    },
    {
      communityId: 'academia',
      communityName: 'Strategy & Workshops',
      communityColor: 'violet',
      timestamps: ['4d ago', '1w ago', '2w ago'],
      tags: ['Workshops', 'ProductCraft', 'Collaboration', 'Execution'],
      hasMedia: true,
      mediaCategory: 'whiteboard',
      artifacts: ['journey-mapping session', 'retention cohort breakdown', 'prototype usability sprint', 'partner alignment workshop', 'public-feedback digest'],
      actions: ['facilitated {mB} focused working sessions on our', 'distilled {mB} weeks of field notes into a', 'ran {mB} rapid paper tests during our', 'compared {mB} real community scenarios in our'],
      outcomes: ['aligned every stakeholder in {mA} minutes flat', 'boosted repeat engagement by {mA}%', 'trimmed scope by {mA}% while shipping a sharper release', 'turned vague complaints into three concrete fixes'],
      closers: ['A good whiteboard sketch gets everyone looking at the same problem instead of each other.', 'Shipping smaller slices keeps momentum high and ego low.', 'Happy to share our one-page template if useful.', 'Listening carefully is still the most underrated founder skill.'],
      baseReactions: { celebrate: 98, like: 108, insightful: 61 },
      commentsCount: 77,
      sharesCount: 25,
    },
  ],
  physics_quantum: [
    {
      communityId: 'deep-space',
      communityName: 'Physics & Experimental Notes',
      communityColor: 'cyan',
      timestamps: ['5h ago', '1d ago', '3d ago'],
      tags: ['Physics', 'Quantum', 'Optics', 'ExperimentalScience'],
      hasMedia: true,
      mediaCategory: 'physics_quantum',
      artifacts: ['optical interferometry bench', 'cryogenic coherence sweep', 'atmospheric wave model', 'laser pulse-shaping setup', 'thermal noise calibration'],
      actions: ['aligned {mB} mirror stages on our', 'logged {mB} overnight drift traces across our', 're-modeled {mB} boundary conditions for our', 'ran {mB} cross-checks on our'],
      outcomes: ['extended phase stability by {mA}%', 'dropped background noise floor by {mA}%', 'matched theoretical predictions within {mA} milliseconds of drift', 'sharpened measurement repeatability by {mA}%'],
      closers: ['Nature always rewards patience when you isolate one variable at a time.', 'Clean vibration damping solves half of experimental physics.', 'Love comparing calibration tricks with other lab builders.', 'A quiet lab bench at 7 AM is unbeatable.'],
      baseReactions: { brilliant: 124, like: 96, insightful: 68 },
      commentsCount: 76,
      sharesCount: 24,
    },
    {
      communityId: 'academia',
      communityName: 'Theory & Simulation',
      communityColor: 'indigo',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Science', 'Simulation', 'AppliedPhysics', 'Research'],
      hasMedia: false,
      mediaCategory: 'physics_quantum',
      artifacts: ['numerical solver', 'error-mitigation derivation', 'fluid-dynamics grid', 'spectral analysis script', 'first-principles scaling estimate'],
      actions: ['checked {mB} limiting cases inside our', 'simplified {mB} coupled equations in our', 'reproduced {mB} classic benchmark curves for our', 'trimmed {mB} redundant parameters from our'],
      outcomes: ['cut simulation runtime by {mA}%', 'explained a {mA}% discrepancy from last month’s run', 'kept energy conservation tight over long horizons', 'made the physical intuition immediately obvious'],
      closers: ['Back-of-the-envelope order-of-magnitude checks save days of wasted compute.', 'Always plot the residuals before celebrating a clean fit.', 'Reading a 40-year-old textbook chapter still unlocks fresh insights.', 'Open science gets better every time someone shares raw calibration notes.'],
      baseReactions: { insightful: 108, like: 84, brilliant: 52 },
      commentsCount: 65,
      sharesCount: 18,
    },
    {
      communityId: 'deep-space',
      communityName: 'Optics & Instrumentation',
      communityColor: 'cyan',
      timestamps: ['4d ago', '1w ago', '2w ago'],
      tags: ['Instrumentation', 'Photonics', 'LabNotes', 'Discovery'],
      hasMedia: true,
      mediaCategory: 'hardware',
      artifacts: ['photodiode readout stage', 'precision piezo mount', 'field barometer array', 'waveguide coupler test', 'spectrometer calibration'],
      actions: ['assembled {mB} shielded leads for our', 'calibrated {mB} wavelength channels on our', 'tested {mB} ambient temperature swings across our', 'documented {mB} repeatable alignment steps for our'],
      outcomes: ['improved signal-to-noise by {mA}%', 'cut setup warmup time by {mA}%', 'eliminated stray reflections completely', 'held lock smoothly across the full sweep'],
      closers: ['Good lab notebooks are love letters to your future self.', 'Nothing beats watching a crisp resonance peak appear on the scope.', 'Always label your cables before turning off the bench lights.', 'Grateful for peers who troubleshoot weird noise floors together.'],
      baseReactions: { celebrate: 92, like: 99, brilliant: 58 },
      commentsCount: 70,
      sharesCount: 20,
    },
  ],
  design_craft: [
    {
      communityId: 'lifestyle',
      communityName: 'Studio Craft & Materiality',
      communityColor: 'amber',
      timestamps: ['3h ago', '1d ago', '2d ago'],
      tags: ['Craftsmanship', 'Design', 'Architecture', 'StudioNotes'],
      hasMedia: true,
      mediaCategory: 'design_craft',
      artifacts: ['mortise-and-tenon mock-up', 'daylight louver study', 'glaze shrinkage tile set', 'hand-stitched binding sample', 'brass escapement jig', 'modular spatial plan'],
      actions: ['tested {mB} material prototypes for a', 'refined {mB} subtle proportions across a', 'spent {mB} quiet hours hand-finishing a', 'compared {mB} natural lighting angles on a'],
      outcomes: ['made the piece feel {mA}% lighter visually without losing strength', 'cut material offcuts by {mA}%', 'brought out a much warmer tactile finish', 'solved a tricky joinery tolerance cleanly'],
      closers: ['Good materials tell you when to stop fussing with them.', 'Stepping back ten feet always reveals what squinting up close hides.', 'Slow, deliberate handwork pays back every hour you put in.', 'Sharing the process sketches alongside the finished piece.'],
      baseReactions: { love: 142, like: 108, brilliant: 54 },
      commentsCount: 82,
      sharesCount: 26,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Form, Space & Function',
      communityColor: 'rose',
      timestamps: ['2d ago', '4d ago', '6d ago'],
      tags: ['IndustrialDesign', 'SpatialDesign', 'Handmade', 'Aesthetics'],
      hasMedia: false,
      mediaCategory: 'design_craft',
      artifacts: ['workshop layout', 'scale paper model', 'surface-texture study', 'ergonomic grip prototype', 'adaptive-reuse floorplan'],
      actions: ['iterated through {mB} full-size mock-ups of a', 'reworked {mB} awkward transitions in a', 'cataloged {mB} natural patina samples for a', 'sketched {mB} alternate elevations for a'],
      outcomes: ['freed up {mA}% more usable daylight and breathing room', 'simplified assembly down to half the fasteners', 'made everyday handling noticeably more comfortable', 'kept the silhouette calm and timeless'],
      closers: ['Restraint is almost always the hardest design choice—and the one that ages best.', 'Physical prototypes answer questions no screen render ever catches.', 'What classic everyday object do you think got the proportions 100% right?', 'Keeping a physical swatch drawer still sparks my best ideas.'],
      baseReactions: { insightful: 116, like: 94, love: 52 },
      commentsCount: 68,
      sharesCount: 19,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Makers & Workshops',
      communityColor: 'amber',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['MakerSpace', 'Craft', 'DetailsMatter', 'DesignProcess'],
      hasMedia: true,
      mediaCategory: 'desk',
      artifacts: ['bench tool organization', 'color-and-material board', 'custom fixture template', 'drafting table sketch series', 'lighting diffusion test'],
      actions: ['cleaned up {mB} recurring workflow snags in my', 'documented {mB} joinery and finish notes on my', 'arranged {mB} seasonal samples across my', 'dialed in natural north-light framing around my'],
      outcomes: ['cut setup friction by {mA}% each morning', 'kept color accuracy consistent from sketch to finished piece', 'turned a cluttered corner into a calm making space', 'made client walkthroughs twice as clear'],
      closers: ['Sharp tools and tidy surfaces quietly double your joy in the workshop.', 'Every detail you care about shows up in how a piece feels ten years later.', 'Always love seeing how other makers organize their benches.', 'Making something tangible with your hands resets the whole week.'],
      baseReactions: { love: 134, like: 98, celebrate: 41 },
      commentsCount: 73,
      sharesCount: 22,
    },
  ],
  literature_culture: [
    {
      communityId: 'academia',
      communityName: 'Reading, Archives & Essays',
      communityColor: 'amber',
      timestamps: ['4h ago', '1d ago', '3d ago'],
      tags: ['Literature', 'Writing', 'Archives', 'BookCulture'],
      hasMedia: true,
      mediaCategory: 'literature_culture',
      artifacts: ['annotated reading list', 'archival paper restoration', 'etymology margin notes', 'essay revision draft', 'independent bookshop shelf curation'],
      actions: ['spent {mB} quiet evenings assembling an', 'cross-referenced {mB} primary editions for an', 'trimmed {mB} cluttered paragraphs out of an', 'cataloged {mB} overlooked regional gems for an'],
      outcomes: ['uncovered a thread linking three centuries of travelers', 'made the central argument {mA}% sharper and more conversational', 'sparked the liveliest reader discussion we have had all season', 'saved delicate sewn bindings for another generation of readers'],
      closers: ['A well-placed shelf note still beats any recommendation algorithm.', 'Cutting your favorite overly clever sentence usually makes the whole page sing.', 'What book have you gifted more than three times?', 'Nothing beats pencil notes in the margin of a well-loved paperback.'],
      baseReactions: { love: 136, insightful: 98, like: 92 },
      commentsCount: 81,
      sharesCount: 27,
    },
    {
      communityId: 'academia',
      communityName: 'Words, History & Craft',
      communityColor: 'violet',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Essays', 'History', 'Linguistics', 'SlowReading'],
      hasMedia: false,
      mediaCategory: 'literature_culture',
      artifacts: ['commonplace notebook', 'translation comparison', 'stationery & ink test', 'oral-history transcript', 'quiet reading salon'],
      actions: ['compared {mB} translations side by side in my', 'collected {mB} forgotten trade idioms for my', 'edited {mB} long-form letters in my', 'hosted {mB} readers for an unplugged discussion around my'],
      outcomes: ['noticed how a single verb choice shifts the entire mood', 'kept everyone lingering an hour past closing time', 'turned a tangled outline into a clean three-part story', 'reminded me why slow reading changes how you think'],
      closers: ['Read the paragraph out loud—your ear catches rhythm glitches your eyes skip.', 'Old dictionaries are secret portals into how everyday people used to live.', 'Always collecting recommendations for essays under 3,000 words.', 'Good ink on cotton paper makes even a grocery list feel thoughtful.'],
      baseReactions: { insightful: 118, love: 89, like: 84 },
      commentsCount: 69,
      sharesCount: 21,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Print, Paper & Notebooks',
      communityColor: 'amber',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['Printmaking', 'Books', 'AnalogLiving', 'CuratorNotes'],
      hasMedia: true,
      mediaCategory: 'literature_culture',
      artifacts: ['hand-sewn pocket chapbook', 'fountain-pen nib grind', 'rare-book provenance folder', 'weekend reading table', 'essay research index cards'],
      actions: ['sorted {mB} index cards into a fresh structure for a', 'tested {mB} paper stocks for our next', 'tuned {mB} fine details on a', 'photographed {mB} favorite spreads from our'],
      outcomes: ['turned scattered quotes into a cohesive chapter arc', 'gave the pages a crisp, tactile weight that invites rereading', 'kept screen time near zero all Sunday afternoon', 'helped two new visitors discover an author they now adore'],
      closers: ['Physical index cards let you rearrange ideas with your hands instead of endless scrolling.', 'Bookshelves are quiet maps of the conversations that shaped us.', 'Drop the last essay or novel that genuinely stayed with you.', 'Analog tools slow you down just enough to notice what matters.'],
      baseReactions: { love: 144, like: 102, celebrate: 38 },
      commentsCount: 75,
      sharesCount: 24,
    },
  ],
  space: [
    {
      communityId: 'deep-space',
      communityName: 'Night Sky & Orbital Log',
      communityColor: 'cyan',
      timestamps: ['4h ago', '1d ago', '3d ago'],
      tags: ['Astronomy', 'SpaceTech', 'Observation', 'FieldNotes'],
      hasMedia: true,
      mediaCategory: 'space',
      artifacts: ['deep-sky imaging stack', 'star-tracker mount calibration', 'orbital pass prediction', 'dark-sky brightness survey', 'lunar terminator mosaic'],
      actions: ['aligned {mB} sub-exposures during a clear window for our', 'logged {mB} horizon passes for our', 'refined polar alignment across {mB} test frames on our', 'mapped {mB} quiet ridge sites for our'],
      outcomes: ['pulled out {mA}% finer nebula dust lanes', 'held guiding error tight across the entire meridian flip', 'cut light-pollution glare noticeably', 'captured crisp crater shadow relief right before moonset'],
      closers: ['Standing under a Bortle-2 sky puts every inbox alert in perspective.', 'Patience and cold fingers are half of astrophotography.', 'Always check dew heaters before midnight—learned that the hard way.', 'Sharing the full exposure settings for anyone shooting tonight.'],
      baseReactions: { brilliant: 128, love: 96, like: 94 },
      commentsCount: 84,
      sharesCount: 25,
    },
    {
      communityId: 'deep-space',
      communityName: 'Orbital & Aerospace Notes',
      communityColor: 'indigo',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Aerospace', 'Telemetry', 'SpaceScience', 'Cosmology'],
      hasMedia: false,
      mediaCategory: 'space',
      artifacts: ['thermal-cycle schedule', 'link-budget spreadsheet', 'propulsion valve test', 'satellite pass planner', 'dark-sky advocacy brief'],
      actions: ['reviewed {mB} telemetry windows for our', 'tightened {mB} margin assumptions in our', 'walked local students through {mB} real calculations for our', 'compared {mB} seasonal sky logs in our'],
      outcomes: ['trimmed power draw by {mA}% with zero tracking loss', 'kept downlink margins clean even at low elevation angles', 'sparked twenty great questions from first-time stargazers', 'verified our drift model within a fraction of an arcsecond'],
      closers: ['Shielded warm streetlamps protect both wildlife and the Milky Way.', 'Simple orbital mechanics visualizations make space feel wonderfully tangible.', 'What was the first deep-sky object that made you gasp through an eyepiece?', 'Clear skies to everyone setting up tripods this weekend.'],
      baseReactions: { insightful: 109, like: 88, brilliant: 51 },
      commentsCount: 71,
      sharesCount: 19,
    },
    {
      communityId: 'deep-space',
      communityName: 'Deep Space Dispatch',
      communityColor: 'cyan',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['DeepSpace', 'Astrophotography', 'Optics', 'Stargazing'],
      hasMedia: true,
      mediaCategory: 'space',
      artifacts: ['narrowband color calibration', 'wide-field Milky Way panorama', 'portable refractor rig', 'celestial navigation sight reduction', 'meteor shower count'],
      actions: ['tested {mB} filter combinations on our', 'packed a compact tripod kit for {mB} hours of', 'calibrated {mB} dark frames before starting our', 'compared {mB} atmospheric seeing forecasts for our'],
      outcomes: ['kept star cores natural and crisp edge to edge', 'cut setup time in the dark by {mA}%', 'recorded our cleanest horizon transparency of the season', 'turned a chilly hilltop night into our favorite frame of the year'],
      closers: ['Red headlamps and a thermos of hot tea are non-negotiable field gear.', 'Nothing compares to watching the first raw frame download on a quiet ridge.', 'Always glad to help beginners pick a sturdy mount over an oversized tube.', 'Still amazed at what modest optics can resolve under dark skies.'],
      baseReactions: { love: 139, like: 101, brilliant: 63 },
      commentsCount: 82,
      sharesCount: 28,
    },
  ],
  culinary: [
    {
      communityId: 'lifestyle',
      communityName: 'Kitchen Craft & Flavor Lab',
      communityColor: 'amber',
      timestamps: ['3h ago', '1d ago', '2d ago'],
      tags: ['Culinary', 'RecipeNotes', 'Craft', 'KitchenLab'],
      hasMedia: true,
      mediaCategory: 'culinary',
      artifacts: ['cold-fermented dough batch', 'single-origin roast curve', 'seasonal broth reduction', 'wild-foraged herb oil', 'oolong oxidation lot', 'hand-pulled noodle hydration test'],
      actions: ['dialed in batch #{mB} of our', 'adjusted resting temperature across {mB} trials of our', 'cupped and scored {mB} side-by-side samples of our', 'trimmed prep complexity across {mB} rounds of our'],
      outcomes: ['brought out a noticeably brighter, cleaner finish', 'improved crumb structure and aroma by {mA}%', 'cut kitchen waste by {mA}% without losing depth', 'had everyone at the tasting table asking for seconds'],
      closers: ['Good ingredients and patient resting do 80% of the heavy lifting.', 'Tasting as you go beats following any timer blindly.', 'Always write down room humidity when fermenting—it explains everything.', 'Happy to share the exact ratios if anyone wants to try this weekend.'],
      baseReactions: { love: 141, like: 98, celebrate: 47 },
      commentsCount: 85,
      sharesCount: 24,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Seasonal Tasting Notes',
      communityColor: 'amber',
      timestamps: ['2d ago', '4d ago', '1w ago'],
      tags: ['CookingTips', 'Ingredients', 'Technique', 'FoodCraft'],
      hasMedia: false,
      mediaCategory: 'culinary',
      artifacts: ['prep mise-en-place', 'spice-toasting sequence', 'water-mineral balance', 'starter feeding schedule', 'market sourcing walk'],
      actions: ['refined {mB} tiny habits around our', 'tested {mB} local harvests for our', 'taught {mB} friends the fundamentals of our', 'compared {mB} extraction temperatures in our'],
      outcomes: ['made weeknight cooking {mA}% calmer and faster', 'unlocked sweeter aromatics without adding a pinch of sugar', 'kept texture consistent from the first serving to the last', 'saved {mA} minutes of cleanup every evening'],
      closers: ['Salt early for depth, acid late for brightness—rarely fails.', 'Sharp knives and warm plates are the easiest restaurant upgrades at home.', 'What underrated pantry staple do you reach for almost every day?', 'Early morning market walks are still the best menu inspiration.'],
      baseReactions: { insightful: 97, love: 88, like: 84 },
      commentsCount: 72,
      sharesCount: 18,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Table & Technique',
      communityColor: 'rose',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['FoodCulture', 'TastingMenu', 'Fermentation', 'Community'],
      hasMedia: true,
      mediaCategory: 'culinary',
      artifacts: ['wood-fired hearth bake', 'Sunday neighborhood supper', 'espresso extraction log', 'heritage grain test loaf', 'market tasting platter'],
      actions: ['plated {mB} seasonal courses for a', 'tweaked grind and bloom across {mB} pours in our', 'shared {mB} regional recipes during a', 'documented {mB} temperature stages of our'],
      outcomes: ['proved the simpler garnish beat the fussy version by a mile', 'balanced smoky richness with crisp citrus lift', 'filled the whole dining room with conversation for three hours', 'gave us our cleanest cup profile of the month'],
      closers: ['Food always tastes better when you know the grower’s name.', 'Keep one notebook in the kitchen stained with olive oil and coffee—that is where the real recipes live.', 'Nothing brings a neighborhood together faster than warm bread.', 'Already planning next Sunday’s seasonal test menu.'],
      baseReactions: { love: 152, like: 109, celebrate: 53 },
      commentsCount: 89,
      sharesCount: 26,
    },
  ],
  music: [
    {
      communityId: 'lifestyle',
      communityName: 'Studio Sound & Acoustics',
      communityColor: 'violet',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['MusicProduction', 'StudioSession', 'Acoustics', 'SoundDesign'],
      hasMedia: true,
      mediaCategory: 'music',
      artifacts: ['live room mic array', 'analog synth patch', 'chamber rehearsal recording', 'acoustic brace voicing', 'mastering bus chain'],
      actions: ['captured {mB} unedited takes while dialing in our', 'nudged placement by just a few inches across {mB} tests on our', 'revoiced {mB} resonant frequencies inside our', 'layered {mB} warm acoustic textures over our'],
      outcomes: ['cleared out {mA}% of low-mid muddiness before touching EQ', 'gave the groove way more pocket and breathing room', 'preserved natural dynamic transients without harsh limiting', 'made the room itself sound like an instrument'],
      closers: ['Fix the sound at the source and mixing suddenly feels effortless.', 'Sometimes the bravest production move is muting two busy tracks.', 'Recording live in one room still captures magic plugins cannot fake.', 'Drop your favorite piece of gear that inspires ideas in under two minutes.'],
      baseReactions: { love: 132, like: 96, brilliant: 54 },
      commentsCount: 78,
      sharesCount: 21,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Arrangement & Listening Notes',
      communityColor: 'indigo',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Mixing', 'MusicCraft', 'Audio', 'Practice'],
      hasMedia: false,
      mediaCategory: 'music',
      artifacts: ['tempo map', 'harmonic voicing sketch', 'rehearsal warm-up', 'narrative pacing edit', 'monitor calibration curve'],
      actions: ['spent {mB} focused rehearsals refining our', 'trimmed {mB} extra bars out of our', 'A/B tested {mB} reference rooms against our', 'listened back on small speakers after {mB} passes on our'],
      outcomes: ['made the chorus land {mA}% harder without raising volume', 'helped the ensemble lock phrasing cleanly on the first cue', 'cut ear fatigue during long afternoon sessions', 'kept the storytelling front and center'],
      closers: ['Take a ten-minute walk outside before finalizing any mix—your ears reset instantly.', 'Space between notes is what gives a phrase weight.', 'Playing with musicians better than you is the fastest shortcut to growth.', 'Great acoustics are felt more than noticed.'],
      baseReactions: { insightful: 106, like: 88, love: 49 },
      commentsCount: 66,
      sharesCount: 17,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Instruments & Live Audio',
      communityColor: 'violet',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['LiveAudio', 'Instruments', 'StudioGear', 'Music'],
      hasMedia: true,
      mediaCategory: 'music',
      artifacts: ['stripped-down signal chain', 'late-night quartet jam', 'custom acoustic treatment panel', 'hand-carved spruce soundboard', 'field-recorded ambient bed'],
      actions: ['wired up {mB} minimal pieces of gear for a', 'tuned {mB} room modes before our', 'captured {mB} improvised passages during a', 'tested {mB} microphone capsules on a'],
      outcomes: ['trimmed post-processing time by {mA}%', 'brought out crisp string overtones with zero brittle sheen', 'kept the whole session loose, playful, and alive', 'turned a quiet rehearsal room into a warm recording space'],
      closers: ['Limitations spark better music than infinite plugin menus.', 'Always hit record during soundcheck—half the best takes happen when nobody is overthinking.', 'Grateful for collaborators who listen generously.', 'Acoustic wood and honest room air never go out of style.'],
      baseReactions: { love: 138, like: 94, celebrate: 42 },
      commentsCount: 74,
      sharesCount: 22,
    },
  ],
  art_cinema: [
    {
      communityId: 'lifestyle',
      communityName: 'Visual Craft & Studio Notes',
      communityColor: 'rose',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['VisualStorytelling', 'Photography', 'Cinema', 'StudioCraft'],
      hasMedia: true,
      mediaCategory: 'art_cinema',
      artifacts: ['golden-hour street series', 'soft-key lighting test', 'stop-motion miniature set', 'plein air watercolor study', 'underwater macro dive reel'],
      actions: ['shot {mB} patient frames during our', 're-balanced natural shadow falloff across {mB} setups in our', 'painted {mB} rapid color thumbnails before starting our', 'edited down {mB} raw sequences from our'],
      outcomes: ['lifted visual clarity and mood without heavy post-processing', 'held natural skin tones cleanly across mixed practical lights', 'gave the sequence a much steadier emotional rhythm', 'captured one fleeting gesture that anchors the whole story'],
      closers: ['Waiting ten extra minutes for the light to turn almost always pays off.', 'Leave room in the frame for the viewer’s imagination.', 'One fixed prime lens teaches composition faster than a bag full of zooms.', 'Sharing the uncropped test frame alongside the final cut.'],
      baseReactions: { love: 148, like: 102, brilliant: 59 },
      commentsCount: 84,
      sharesCount: 26,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Creative Process & Critique',
      communityColor: 'amber',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['CreativeProcess', 'ArtDirection', 'Composition', 'VisualArt'],
      hasMedia: false,
      mediaCategory: 'art_cinema',
      artifacts: ['contact sheet edit', 'storyboard pacing pass', 'gallery sequencing wall', 'color-script palette', 'visual research sketchbook'],
      actions: ['pinned {mB} work prints to the wall during our', 'stepped away for 24 hours before revisiting {mB} drafts of our', 'cut {mB} redundant shots from our', 'shared {mB} honest works-in-progress at our'],
      outcomes: ['revealed a cleaner visual arc immediately', 'tightened the edit by {mA}% without losing a single beat', 'made the quiet moments carry twice the tension', 'reminded me how valuable fresh eyes from fellow artists are'],
      closers: ['Editing is half of photography—what you leave out defines the series.', 'Good critique asks what the piece is trying to become, not how someone else would make it.', 'Carry a pocket sketchbook everywhere; memory edits light too quickly.', 'Always inspired by artists who show the messy middle drafts.'],
      baseReactions: { insightful: 102, love: 91, like: 86 },
      commentsCount: 68,
      sharesCount: 18,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Color, Lens & Frame',
      communityColor: 'rose',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['ColorGrading', 'Filmmaking', 'Photography', 'Portfolio'],
      hasMedia: true,
      mediaCategory: 'art_cinema',
      artifacts: ['rainy-dusk lens test', 'natural-light portrait study', 'hand-inked illustration plate', 'documentary sound-and-picture cut', 'practical-lamp interior scene'],
      actions: ['dialed in a restrained palette across {mB} scenes of our', 'tested {mB} vintage glass pairings during our', 'mixed {mB} earth pigments from scratch for our', 'walked {mB} quiet blocks before dawn shooting our'],
      outcomes: ['made every frame feel noticeably more cohesive and tactile', 'kept highlights gentle and filmic straight out of camera', 'turned an overcast afternoon into the richest texture of the week', 'found a calmer visual cadence for the entire project'],
      closers: ['Overcast skies are nature’s largest softbox.', 'When in doubt, turn off one light instead of adding two more.', 'Seeing prints in real ink changes how you judge contrast forever.', 'Grateful for creative communities that care deeply about craft.'],
      baseReactions: { love: 154, like: 108, celebrate: 49 },
      commentsCount: 86,
      sharesCount: 28,
    },
  ],
  gaming: [
    {
      communityId: 'machine-learning',
      communityName: 'Playtest & Game Feel Log',
      communityColor: 'indigo',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['GameDev', 'Playtesting', 'GameFeel', 'Interactive'],
      hasMedia: true,
      mediaCategory: 'gaming',
      artifacts: ['input-buffering combat loop', 'tabletop resource deck', 'custom cel-shading pass', 'co-op boss arena', 'procedural dungeon pacing'],
      actions: ['ran {mB} blind playtests on our', 'tuned {mB} frame-timing curves inside our', 'rebalanced {mB} economy rules across our', 'prototyped {mB} fresh movement mechanics for our'],
      outcomes: ['boosted player flow and responsiveness immediately', 'cut mid-game stalling by {mA}%', 'held rock-solid frame pacing even on modest laptops', 'had playtesters asking for "just one more run" past midnight'],
      closers: ['Watch players’ faces, not just telemetry—confusion shows up in two seconds.', 'A crisp 3-frame anticipation pose sells impact better than extra particles.', 'Paper prototypes save weeks of engine work.', 'Drop your favorite tiny game-feel detail that most players never consciously notice.'],
      baseReactions: { celebrate: 124, like: 102, brilliant: 58 },
      commentsCount: 83,
      sharesCount: 23,
    },
    {
      communityId: 'machine-learning',
      communityName: 'Level & Systems Design',
      communityColor: 'violet',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['LevelDesign', 'GameDesign', 'UX', 'IndieDev'],
      hasMedia: false,
      mediaCategory: 'gaming',
      artifacts: ['opening tutorial courtyard', 'sightline lighting pass', 'turn-order rulebook', 'difficulty-curve telemetry', 'co-op communication pings'],
      actions: ['watched {mB} first-time players navigate our', 'removed {mB} text pop-ups from our', 'simplified {mB} overlapping mechanics in our', 'iterated on {mB} greybox layouts for our'],
      outcomes: ['guided {mA}% of testers naturally using environmental landmarks alone', 'cut onboarding time in half', 'made emergent combos way easier to discover', 'turned the quietest zone into everyone’s favorite moment'],
      closers: ['If a rule takes three paragraphs to explain, the mechanic probably wants to be simpler.', 'Greybox until moving through the space feels fun with zero art.', 'Good audio cues teach timing faster than any HUD arrow.', 'Playtesting with fresh eyes is humbling and priceless.'],
      baseReactions: { insightful: 112, like: 92 },
      commentsCount: 72,
      sharesCount: 19,
    },
    {
      communityId: 'machine-learning',
      communityName: 'Real-Time Worlds & Graphics',
      communityColor: 'indigo',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['Gaming', 'Graphics', 'Shaders', 'Craft'],
      hasMedia: true,
      mediaCategory: 'gaming',
      artifacts: ['camera spring-damping rig', 'stylized water shader', 'spatial audio trigger map', 'local multiplayer lobby', 'physics-sandbox playground'],
      actions: ['profiled {mB} test arenas for our', 'trimmed {mB} draw-call spikes inside our', 'polished {mB} subtle animation blends on our', 'tested {mB} controller layouts for our'],
      outcomes: ['cut visual clutter by {mA}% during fast encounters', 'kept frame times smooth and consistent', 'made couch co-op readable from across the living room', 'sparked three unplanned player strategies we are keeping in'],
      closers: ['Frame-rate stability always beats cranking up one extra reflection toggle.', 'Best feeling in game dev: seeing a player invent a solution you never scripted.', 'Keep playable builds small enough to share every Friday.', 'Always happy to swap playtest builds with fellow indie makers.'],
      baseReactions: { love: 129, like: 98, brilliant: 52 },
      commentsCount: 79,
      sharesCount: 22,
    },
  ],
  chess: [
    {
      communityId: 'academia',
      communityName: 'Endgame Study & Strategy',
      communityColor: 'amber',
      timestamps: ['4h ago', '1d ago', '3d ago'],
      tags: ['Chess', 'Endgames', 'Strategy', 'StudyNotes'],
      hasMedia: true,
      mediaCategory: 'chess',
      artifacts: ['rook-and-pawn endgame set', 'practical time-trouble study', 'pawn-structure breakdown', 'classical game annotation', 'club tournament recap'],
      actions: ['annotated {mB} instructive endgames from our', 'walked students through {mB} quiet king marches in our', 'analyzed {mB} tense practical positions without an engine for our', 'compared {mB} exchange-sacrifice motifs in our'],
      outcomes: ['turned tricky drawn positions into clean technique', 'sharpened candidate-move discipline under clock pressure', 'cut hasty one-move blunders dramatically', 'revealed a hidden defensive resource nobody spotted live'],
      closers: ['Active pieces and an active king solve more endgames than memorizing twenty moves of opening theory.', 'Analyze your own games before turning on the engine bar.', 'Nothing beats the quiet focus of an over-the-board classical game.', 'What endgame study permanently changed how you see the board?'],
      baseReactions: { brilliant: 118, like: 94, insightful: 69 },
      commentsCount: 78,
      sharesCount: 20,
    },
    {
      communityId: 'academia',
      communityName: 'Calculation & Game Theory',
      communityColor: 'violet',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['ChessTactics', 'GameTheory', 'Calculation', 'Practice'],
      hasMedia: false,
      mediaCategory: 'chess',
      artifacts: ['blunder-check routine', 'opening repertoire tree', 'prophylaxis exercise', 'clock-management log', 'post-mortem sparring session'],
      actions: ['reviewed {mB} recent tournament rounds around our', 'drilled {mB} quiet prophylaxis puzzles in our', 'trimmed {mB} low-value sidelines from our', 'practiced {mB} visualization exercises for our'],
      outcomes: ['saved crucial minutes heading into move 30', 'caught opponent counterplay two moves earlier', 'boosted confidence in unbalanced middlegames', 'made training sessions way more focused'],
      closers: ['Always ask "what is my opponent threatening if it were their turn again?" before moving.', 'Understanding one typical middlegame plan beats memorizing ten forced lines.', 'Post-game discussions over coffee are the best part of chess culture.', 'Consistency in small daily studies beats weekend cramming.'],
      baseReactions: { insightful: 102, like: 86 },
      commentsCount: 64,
      sharesCount: 16,
    },
    {
      communityId: 'academia',
      communityName: 'Over-the-Board Reflections',
      communityColor: 'amber',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['ChessClub', 'BoardStrategy', 'Analysis', 'Craft'],
      hasMedia: true,
      mediaCategory: 'chess',
      artifacts: ['wooden-board study evening', 'weekend Swiss event', 'minor-piece imbalance clinic', 'king-safety case study', 'blindfold tactic drill'],
      actions: ['set up {mB} classic positions on a wooden board for a', 'coached {mB} improving club players through a', 'mapped {mB} recurring structural themes during our', 'recorded {mB} honest takeaways from a'],
      outcomes: ['made complex positional ideas click right away', 'helped players spot weak squares almost instinctively', 'kept calculation calm even in sharp tactical storms', 'reminded everyone why slow thinking is a superpower'],
      closers: ['Physical pieces give you spatial intuition a glowing screen never quite replicates.', 'Every painful loss carries a free lesson if you annotate it honestly.', 'Always up for an unrated training game with post-mortem notes.', 'Good strategy is mostly patience paired with timing.'],
      baseReactions: { love: 124, like: 92, brilliant: 48 },
      commentsCount: 73,
      sharesCount: 19,
    },
  ],
  greentech: [
    {
      communityId: 'deep-space',
      communityName: 'Clean Energy & Ecology Log',
      communityColor: 'emerald',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['CleanEnergy', 'Sustainability', 'ClimateTech', 'Ecology'],
      hasMedia: true,
      mediaCategory: 'greentech',
      artifacts: ['community microgrid array', 'urban canopy heat-island survey', 'rooftop greenhouse irrigation loop', 'coral nursery frame', 'agroforestry soil core', 'EV powertrain conversion bench'],
      actions: ['monitored {mB} days of field telemetry across our', 'inspected {mB} thriving pilot plots inside our', 'rebalanced {mB} seasonal schedules for our', 'documented {mB} local biodiversity readings across our'],
      outcomes: ['lifted afternoon clean capture by {mA}%', 'cooled surrounding block temperatures noticeably', 'cut irrigation water demand by {mA}%', 'kept local ecosystems healthier through dry spells'],
      closers: ['Practical local pilots scale faster than grand whitepapers.', 'Designing with local climate rhythms saves energy from day one.', 'Grateful for neighbors who show up on Saturday mornings with gloves and curiosity.', 'Small ecological wins add up fast when communities share what works.'],
      baseReactions: { celebrate: 132, love: 101, insightful: 64 },
      commentsCount: 84,
      sharesCount: 27,
    },
    {
      communityId: 'deep-space',
      communityName: 'Regenerative Systems Notes',
      communityColor: 'emerald',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Renewables', 'GreenTech', 'UrbanNature', 'Impact'],
      hasMedia: false,
      mediaCategory: 'greentech',
      artifacts: ['battery-load forecast', 'heirloom seed catalog', 'pollinator corridor plan', 'circular textile dye bath', 'rainwater catchment calculation'],
      actions: ['compared {mB} seasonal field logs for our', 'simplified {mB} maintenance steps in our', 'shared {mB} open field protocols from our', 'tested {mB} low-energy alternatives inside our'],
      outcomes: ['cut peak grid draw by {mA}%', 'improved germination and resilience across dry weeks', 'made upkeep simple enough for volunteers to run smoothly', 'slashed embodied carbon without raising cost'],
      closers: ['Resilience starts with noticing what already thrives naturally in your region.', 'Measure real-world outcomes, not just nameplate ratings.', 'Always eager to trade notes with folks working on climate adaptation.', 'Long-term stewardship is the quietest and strongest form of innovation.'],
      baseReactions: { insightful: 108, like: 91 },
      commentsCount: 70,
      sharesCount: 22,
    },
    {
      communityId: 'deep-space',
      communityName: 'Field Engineering & Stewardship',
      communityColor: 'emerald',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['ClimateAction', 'FieldWork', 'Biodiversity', 'Solar'],
      hasMedia: true,
      mediaCategory: 'greentech',
      artifacts: ['weatherproof inverter rig', 'native meadow test bed', 'coastal restoration transect', 'compost thermal monitor', 'low-carbon transit study'],
      actions: ['walked {mB} active sites checking our', 'upgraded {mB} weather seals on our', 'logged {mB} species observations around our', 'shared {mB} open-data snapshots from our'],
      outcomes: ['kept output {mA}% steadier through passing clouds', 'brought native pollinators back within a single season', 'extended hardware service life in salty coastal air', 'gave municipal planners clear numbers to act on'],
      closers: ['Repairable, modular hardware is the real foundation of sustainability.', 'Spending half the week outdoors keeps climate work grounded in reality.', 'Drop a local restoration project that gives you genuine hope.', 'Every healthy patch of soil and clean kilowatt counts.'],
      baseReactions: { love: 128, like: 96, celebrate: 48 },
      commentsCount: 77,
      sharesCount: 24,
    },
  ],
  biotech: [
    {
      communityId: 'academia',
      communityName: 'Life Sciences & Lab Notes',
      communityColor: 'cyan',
      timestamps: ['4h ago', '1d ago', '3d ago'],
      tags: ['Biotech', 'LabNotes', 'LifeSciences', 'Research'],
      hasMedia: true,
      mediaCategory: 'biotech',
      artifacts: ['circadian light-exposure cohort', 'assay replicate plate', 'running-stride force profile', 'wildlife acoustic spectrogram', 'open-source prosthetic socket', 'microscopy staining panel'],
      actions: ['completed {mB} controlled replicate runs for our', 'refined {mB} sample-prep protocols across our', 'calibrated {mB} wearable sensors during our', 'reviewed {mB} peer-checked datasets from our'],
      outcomes: ['boosted measurement repeatability by {mA}%', 'cut prep variability without adding expensive reagents', 'revealed a clear recovery pattern we can now test further', 'made everyday comfort and fit noticeably better'],
      closers: ['Clean controls and clear labeling prevent 90% of mysterious lab anomalies.', 'Bridging careful science with human usability is where breakthroughs matter.', 'Always glad to share open protocols with fellow researchers.', 'Patience at the bench pays off when the data comes back clean.'],
      baseReactions: { brilliant: 122, like: 94, insightful: 67 },
      commentsCount: 81,
      sharesCount: 23,
    },
    {
      communityId: 'academia',
      communityName: 'Open Biology & Health',
      communityColor: 'violet',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['OpenScience', 'Biology', 'HealthTech', 'Protocols'],
      hasMedia: false,
      mediaCategory: 'biotech',
      artifacts: ['shared bench checklist', 'sleep-recovery journal', 'bioacoustics classifier', 'biomechanics screening guide', 'field sample archive'],
      actions: ['updated {mB} key steps in our', 'audited {mB} noisy baselines across our', 'walked clinical collaborators through {mB} findings in our', 'trimmed {mB} unnecessary steps out of our'],
      outcomes: ['cut turnaround time by {mA}%', 'eliminated sample mix-ups completely', 'made results far easier for non-specialists to interpret', 'improved adherence across the entire study group'],
      closers: ['Reproducibility starts with writing down the boring temperature and timing details.', 'Good science listens carefully to the people it aims to help.', 'What paper or lab habit improved your daily workflow most this year?', 'Sharing negative controls saves the whole field weeks of guesswork.'],
      baseReactions: { insightful: 104, like: 88 },
      commentsCount: 68,
      sharesCount: 19,
    },
    {
      communityId: 'academia',
      communityName: 'Imaging, Sensing & Diagnostics',
      communityColor: 'cyan',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['Microscopy', 'Diagnostics', 'Science', 'LabCraft'],
      hasMedia: true,
      mediaCategory: 'biotech',
      artifacts: ['high-contrast slide series', 'low-cost diagnostic fixture', 'endurance physiology test', 'acoustic biodiversity log', 'thermal-stability chamber'],
      actions: ['imaged {mB} fresh slides for our', 'ran {mB} cross-validation checks on our', 'tested {mB} field-ready housings for our', 'compared {mB} lighting filters during our'],
      outcomes: ['sharpened structural contrast by {mA}%', 'kept readings steady outside climate-controlled rooms', 'cut analysis time in half', 'opened up a clean next round of field validation'],
      closers: ['Accessible diagnostics only work if they survive real-world conditions.', 'Watching clean biological patterns emerge under the lens never loses its wonder.', 'Grateful for multidisciplinary teams that speak both engineering and biology.', 'Small protocol improvements compound across every experiment.'],
      baseReactions: { love: 126, like: 95, brilliant: 54 },
      commentsCount: 76,
      sharesCount: 22,
    },
  ],
  travel_outdoor: [
    {
      communityId: 'lifestyle',
      communityName: 'Trail & Field Journal',
      communityColor: 'emerald',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['Outdoors', 'TrailNotes', 'Endurance', 'Exploration'],
      hasMedia: true,
      mediaCategory: 'travel_outdoor',
      artifacts: ['alpine ridge traverse', 'coastal dawn swim', 'backcountry snowpack pit', 'gravel-bike route map', 'offshore weather passage', 'hand-cut switchback trail'],
      actions: ['set out before sunrise covering {mB} quiet miles on our', 'mapped {mB} water-and-shelter waypoints along our', 'tested a lighter {mB}-item pack setup during our', 'logged {mB} elevation and weather readings along our'],
      outcomes: ['beat the midday wind and had the entire ridgeline to ourselves', 'trimmed pack weight by {mA}% without giving up warmth', 'found a much safer drainage line for rainy seasons', 'came back tired, muddy, and completely recharged'],
      closers: ['Early starts trade one hour of sleep for the best light of the day.', 'Pack for the weather that might arrive, not the forecast you wish for.', 'Nothing resets perspective faster than moving under your own steam.', 'Happy to share the GPX track and trail conditions in our Nest.'],
      baseReactions: { love: 149, like: 108, celebrate: 51 },
      commentsCount: 86,
      sharesCount: 28,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Slow Travel & Route Craft',
      communityColor: 'amber',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['SlowTravel', 'Routes', 'Adventure', 'Perspective'],
      hasMedia: false,
      mediaCategory: 'travel_outdoor',
      artifacts: ['unplanned afternoon rule', 'shaded-relief map sheet', 'endurance fueling plan', 'cold-water acclimation log', 'seasonal gear repair kit'],
      actions: ['tested {mB} small pacing adjustments across our', 'patched {mB} well-worn layers from our', 'compared {mB} topographic maps before finalizing our', 'recorded {mB} calm recovery notes after our'],
      outcomes: ['kept energy steady right through the final steep climb', 'made the whole journey feel twice as unhurried', 'saved a favorite jacket for another five winters', 'uncovered a quiet local bakery nobody had pinned online'],
      closers: ['Leave one blank day on every itinerary—that is always the day you remember.', 'Steady pacing in the first hour buys joy in the fifth.', 'Repairing trusted gear beats buying shiny replacements every season.', 'Where is the quietest stretch of trail or coast you discovered this year?'],
      baseReactions: { insightful: 104, love: 92, like: 88 },
      commentsCount: 71,
      sharesCount: 20,
    },
    {
      communityId: 'lifestyle',
      communityName: 'Landscapes & Local Guides',
      communityColor: 'emerald',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['Hiking', 'Landscapes', 'FieldGuide', 'Nature'],
      hasMedia: true,
      mediaCategory: 'travel_outdoor',
      artifacts: ['valley overlook sketch', 'dawn harbor crossing', 'high-pass cycling climb', 'winter ski-tour descent', 'forest watershed walk'],
      actions: ['scouted {mB} quiet viewpoints along our', 'shared {mB} seasonal safety notes from our', 'timed {mB} tidal and wind windows for our', 'walked {mB} switchbacks checking trail erosion after our'],
      outcomes: ['caught golden hour breaking cleanly across the ridge', 'kept our whole group comfortable and moving together', 'spotted fresh wildlife tracks along the creek bank', 'proved that slower miles always show you more'],
      closers: ['Leave every trail a little cleaner than you found it.', 'Good company turns even a sideways rainstorm into a story.', 'Maps are still my favorite kind of daydreaming.', 'Already eyeing the next ridgeline once the snow settles.'],
      baseReactions: { love: 156, like: 112, celebrate: 55 },
      commentsCount: 88,
      sharesCount: 29,
    },
  ],
  hardware: [
    {
      communityId: 'machine-learning',
      communityName: 'Hardware & Robotics Bench',
      communityColor: 'indigo',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['Hardware', 'Robotics', 'Prototyping', 'BenchLog'],
      hasMedia: true,
      mediaCategory: 'hardware',
      artifacts: ['sensor-fusion breakout board', 'actuator torque test rig', 'custom CNC linkage', 'thermal-imaging enclosure check', 'FPGA timing prototype'],
      actions: ['ran {mB} cold-start trials on our', 're-routed {mB} noisy ground planes on our', 'machined {mB} lighter brackets for our', 'logged {mB} continuous load cycles across our'],
      outcomes: ['cut signal noise by {mA}%', 'dropped steady-state heat by {mA}%', 'boosted mechanical reliability on rough starts', 'shaved precious grams off the moving assembly'],
      closers: ['Check the physical connectors first—it saves hours of phantom debugging.', 'Clean wiring harnesses make future repairs ten times faster.', 'Nothing beats watching a physical mechanism move smoothly on the first power-up.', 'Sharing the revised schematic notes with the lab group.'],
      baseReactions: { brilliant: 119, like: 98, celebrate: 49 },
      commentsCount: 82,
      sharesCount: 23,
    },
    {
      communityId: 'deep-space',
      communityName: 'Embedded & Mechatronics',
      communityColor: 'cyan',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Embedded', 'Electronics', 'Mechatronics', 'FieldNotes'],
      hasMedia: false,
      mediaCategory: 'hardware',
      artifacts: ['firmware state machine', 'power-rail sequencing chart', 'BOM simplification pass', 'field-service checklist', 'oscilloscope capture review'],
      actions: ['trimmed {mB} redundant parts from our', 'verified {mB} brownout recovery paths in our', 'documented {mB} calibration offsets for our', 'walked teammates through {mB} failure modes on our'],
      outcomes: ['cut board assembly cost by {mA}%', 'eliminated intermittent resets under peak draw', 'sped up bench bring-up by {mA}%', 'made diagnostics readable from a single status LED'],
      closers: ['Test points on every rail cost zero cents and save entire weekends.', 'Simpler assemblies survive the real world far better than clever fragile ones.', 'What is your favorite bench tool under fifty dollars?', 'Good documentation turns a prototype into real hardware.'],
      baseReactions: { insightful: 106, like: 89 },
      commentsCount: 69,
      sharesCount: 18,
    },
    {
      communityId: 'machine-learning',
      communityName: 'Prototypes & Lab Trials',
      communityColor: 'indigo',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['LabNotes', 'HardwareCraft', 'Iteration', 'Engineering'],
      hasMedia: true,
      mediaCategory: 'hardware',
      artifacts: ['revision-3 controller layout', 'closed-loop motion sweep', 'weather-sealed field enclosure', 'benchtop power profiler', 'modular gripper finger set'],
      actions: ['assembled {mB} test units of our', 'stressed {mB} vibration frequencies on our', 'calibrated {mB} force sensors across our', 'tuned {mB} PID gains inside our'],
      outcomes: ['improved repeatability by {mA}%', 'kept response crisp with zero overshoot', 'survived an afternoon of dust and splash testing', 'cut assembly time per unit in half'],
      closers: ['Physical hardware keeps you honest—physics does not care about slide decks.', 'Always order two extra spare connectors before starting a weekend build.', 'Love seeing other builders’ messy workbenches in progress.', 'Version 3 is finally feeling rock solid.'],
      baseReactions: { celebrate: 112, like: 96, brilliant: 54 },
      commentsCount: 77,
      sharesCount: 21,
    },
  ],
  coding: [
    {
      communityId: 'machine-learning',
      communityName: 'Software & Open Source Craft',
      communityColor: 'indigo',
      timestamps: ['3h ago', '1d ago', '3d ago'],
      tags: ['OpenSource', 'SoftwareCraft', 'Systems', 'Engineering'],
      hasMedia: true,
      mediaCategory: 'coding',
      artifacts: ['local-first sync engine', 'CLI developer workflow', 'query-planner refactor', 'browser interactive sandbox', 'zero-dependency parser'],
      actions: ['deleted {mB} layers of indirection from our', 'benchmarked {mB} realistic workloads against our', 'automated {mB} repetitive setup steps inside our', 'simplified {mB} tricky concurrency paths in our'],
      outcomes: ['cut cold-start latency by {mA}%', 'saved roughly {mA} minutes of daily build friction', 'eliminated a whole class of flaky test failures', 'made onboarding new contributors twice as smooth'],
      closers: ['Readable, boring code you can debug at 7 AM beats clever one-liners every time.', 'Deleting code that no longer pulls its weight is the best kind of refactor.', 'Good error messages are a gift to your teammates and your future self.', 'Happy to share the benchmark script if anyone wants to reproduce.'],
      baseReactions: { like: 116, brilliant: 78, insightful: 64 },
      commentsCount: 81,
      sharesCount: 24,
    },
    {
      communityId: 'academia',
      communityName: 'Architecture & Retrospectives',
      communityColor: 'violet',
      timestamps: ['2d ago', '5d ago', '1w ago'],
      tags: ['Architecture', 'Retrospective', 'Reliability', 'DevTools'],
      hasMedia: false,
      mediaCategory: 'coding',
      artifacts: ['post-incident write-up', 'API boundary cleanup', 'observability trace map', 'dependency audit', 'pull-request review guide'],
      actions: ['walked through {mB} honest dead ends in our', 'tightened {mB} public interfaces across our', 'added {mB} crisp smoke tests to our', 'paired with teammates on {mB} stubborn bottlenecks in our'],
      outcomes: ['caught {mA}% of regressions before staging', 'shaved {mA}% off p99 response times', 'trimmed bundle overhead significantly', 'made production behavior easy to reason about'],
      closers: ['Sharing the rough drafts and dead ends sparks way better conversations than polished highlight reels.', 'Measure before optimizing—the real bottleneck is rarely where you guessed.', 'Small, focused PRs get 10x better reviews.', 'Clean defaults are the quiet secret of great developer tools.'],
      baseReactions: { insightful: 121, like: 94, brilliant: 52 },
      commentsCount: 74,
      sharesCount: 22,
    },
    {
      communityId: 'infosec',
      communityName: 'Performance & Tooling',
      communityColor: 'emerald',
      timestamps: ['5d ago', '1w ago', '2w ago'],
      tags: ['Performance', 'Tooling', 'CleanCode', 'Collaboration'],
      hasMedia: true,
      mediaCategory: 'charts',
      artifacts: ['flamegraph profiling session', 'incremental cache layer', 'live parameter visualizer', 'cross-platform build matrix', 'streaming pipeline monitor'],
      actions: ['profiled {mB} real production traces across our', 'replaced {mB} blocking calls inside our', 'built a lightweight inspector for our', 'tuned {mB} memory allocation hotspots in our'],
      outcomes: ['lifted steady throughput by {mA}%', 'cut memory churn in half under peak traffic', 'made tricky state transitions immediately visible', 'kept CI runs crisp and predictable'],
      closers: ['Watching live metrics while tuning turns intuition into certainty.', 'Fast feedback loops make engineering genuinely joyful.', 'Always keep one minimal reproduction handy when chasing subtle bugs.', 'Shipping steady, quiet reliability never goes out of style.'],
      baseReactions: { celebrate: 98, like: 109, insightful: 59 },
      commentsCount: 79,
      sharesCount: 25,
    },
  ],
  whiteboard: [],
  desk: [],
  charts: [],
};

// Reuse startups_product / coding blueprints if whiteboard/desk/charts are ever requested directly
DOMAIN_BLUEPRINTS.whiteboard = DOMAIN_BLUEPRINTS.startups_product;
DOMAIN_BLUEPRINTS.desk = DOMAIN_BLUEPRINTS.design_craft;
DOMAIN_BLUEPRINTS.charts = DOMAIN_BLUEPRINTS.ml_ai;

function detectHeadlineDomain(haystack: string): FallbackMediaCategory {
  const lower = haystack.toLowerCase();
  if (/(chef|culinary|bak(?:er|ing)|coffee|roast|q-grader|espresso|sourdough|pizzaiolo|dough|noodle|tea farmer|forag|food|kitchen|ferment|pastry|restaurant|sommelier)/.test(lower)) return 'culinary';
  if (/(chess|fide|grandmaster|endgame|opening theory|game theory coach)/.test(lower)) return 'chess';
  if (/(music|audio|dsp|mastering|synth|acoustic|composer|sound|guitar|luthier|cellist|choral|conductor|vocal|jazz|bassist|piano|orchestra|dj)/.test(lower)) return 'music';
  if (/(cinema|film|director of photography|cinematog|photo|camera|painter|plein air|illustrator|stop-motion|animator|visual art|darkroom|anamorphic)/.test(lower)) return 'art_cinema';
  if (/(bookseller|literary|linguist|etymolog|archival|conservator|nibmeister|stationery|essayist|writer|author|historian|philosoph|bookbinder|letterpress|analog living)/.test(lower)) return 'literature_culture';
  if (/(architect|furniture|woodwork|potter|ceramic|kiln|horolog|watchmak|glassblow|textile|printmak|lighting design|timber|cabin build|bicycle frame|ergonomic|origami|industrial craft|design system|ui\/ux)/.test(lower)) return 'design_craft';
  if (/(space|orbit|rocket|astro|satellite|lunar|planet|cosmos|telescope|propulsion|dark-sky|celestial)/.test(lower)) return 'space';
  if (/(game dev|gaming|esports|tabletop game|vr|unreal|unity|shader|3d world|level design|graphics programmer)/.test(lower)) return 'gaming';
  if (/(solar|wind|climate|renewable|sustainab|clean energy|microgrid|grid|carbon|green|botan|greenhouse|agroforest|soil|beekeeper|pollinator|forester|heat-island|seed archiv|urban agriculture|coral|ev conversion|electrochem|battery|solid-state)/.test(lower)) return 'greentech';
  if (/(biotech|biolog|genomic|protein|enzyme|neuro|circadian|sleep research|clinical|medical|pharma|wet lab|microscop|bioacoustic|biomechan|sports scien|prosthetic|physiolog)/.test(lower)) return 'biotech';
  if (/(travel|hiking|trail|mountaineer|alpinist|glaciolog|polar|expedition|nomad|outdoor|cartograph|ultramarathon|cyclist|ski guide|snowpack|swimmer|skipper|sailplane|nutritionist)/.test(lower)) return 'travel_outdoor';
  if (/(cyber|security|cryptograph|zero-knowledge|zkp|privacy|infosec|formal verification|post-quantum|red team|threat)/.test(lower)) return 'cyber_security';
  if (/(quantum|physic|photonic|optic|atmospheric|meteorolog|thermo|nuclear|particle)/.test(lower)) return 'physics_quantum';
  if (/(robot|bipedal|humanoid|hardware|silicon|asic|fpga|embedded|drone|sensor|circuit|pcb|mechatron|actuator|chip)/.test(lower)) return 'hardware';
  if (/(machine learning|deep learning|neural|llm|nlp|computer vision|ai research|ai product|mlops|generative ai|data scien|autonomous ai|\bai\b)/.test(lower)) return 'ml_ai';
  if (/(founder|startup|venture|product|coach|transit|mobility|civic|strategy|operations|growth|workplace|design director|community lead)/.test(lower)) return 'startups_product';
  return 'coding';
}

function inferPostMediaCategory(post: Post): FallbackMediaCategory {
  const haystack = `${post.communityName || ''} ${post.content || ''} ${(post.tags || []).join(' ')} ${post.authorHeadline || ''}`;
  return detectHeadlineDomain(haystack);
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  return Math.abs(hash);
}

function normalizePersonName(name?: string): string {
  return (name || '')
    .toLowerCase()
    .replace(/^(dr|prof|chef|grandmaster|mr|ms|mrs)\.?\s+/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Strict canonical full-name lookup (NEVER substring matching like 'anna' in 'hannah'!)
const DEDICATED_CANONICAL_NAME_MAP: Record<string, string> = {
  'jennies vance': 'user_jennies',
  jennies: 'user_jennies',
  'kenji takahashi': 'user_kenji',
  'marcus vance': 'user_marcus',
  'alexander patrick': 'user_alexander',
  'elena rostova': 'user_elena',
  'anna san': 'user_anna',
  'amara okafor': 'user_amara',
  'priya patel': 'user_priya',
  'liam chen': 'user_liam',
  'hiroshi tanaka': 'user_hiroshi',
  'george allan': 'user_george',
  'classie willey': 'user_classie',
  'mac roseville': 'user_mac',
  'zoe kim': 'user_zoe',
  'tariq al mansoor': 'user_tariq',
  'camille laurent': 'user_camille',
  'david sterling': 'user_david',
  'malik washington': 'user_malik',
  'anton zeilinger': 'user_anton',
  'maya lin': 'user_maya',
  'kaelen miller': 'user_kaelen',
  'evelyn foster': 'user_evelyn',
  'astrid lindholm': 'user_astrid',
  'mateo silva': 'user_mateo',
  'jason zhao': 'user_jason',
  'nadia chernova': 'user_nadia',
  'sofia mendoza': 'user_sofia_mendoza',
  'devon brooks': 'user_devon_brooks',
  'aisha al haddad': 'user_aisha_haddad',
  'henrik solberg': 'user_henrik_solberg',
  'meera subramanian': 'user_meera_subramanian',
  'julian mercer': 'user_julian_mercer',
  'naomi watanabe': 'user_naomi_watanabe',
  'mateo castellanos': 'user_mateo_castellanos',
};

function resolveDedicatedKey(userId: string, userName?: string): string | null {
  if (DEDICATED_USER_POSTS[userId]) return userId;

  const normName = normalizePersonName(userName);
  if (normName && DEDICATED_CANONICAL_NAME_MAP[normName]) {
    return DEDICATED_CANONICAL_NAME_MAP[normName];
  }
  return null;
}

function getAllFeedPostsForMatching(): Post[] {
  const combined: Post[] = [];
  const seenIds = new Set<string>();

  for (const p of [...INITIAL_SOCIAL_POSTS, ...COMPREHENSIVE_FRESH_POSTS, ...DIVERSIFIED_INITIAL_POSTS, ...REFRESH_BATCH_POSTS]) {
    if (!seenIds.has(p.id)) {
      seenIds.add(p.id);
      combined.push(p);
    }
  }
  return combined;
}

function getIndividualFeedPosts(
  userId: string,
  userName?: string,
  dedicatedKey?: string | null
): Post[] {
  const normTargetName = normalizePersonName(userName);
  const targetIds = new Set<string>([userId.toLowerCase()]);
  if (dedicatedKey) targetIds.add(dedicatedKey.toLowerCase());

  const feedPool = getAllFeedPostsForMatching();
  const matched: Post[] = [];
  const seenMediaUrls = new Set<string>();
  const seenIds = new Set<string>();

  for (const post of feedPool) {
    const postAuthorId = (post.authorId || '').toLowerCase();
    const postNormName = normalizePersonName(post.authorName);

    const idMatches = targetIds.has(postAuthorId);
    const exactNameMatches = Boolean(normTargetName) && postNormName === normTargetName;

    if (idMatches || exactNameMatches) {
      if (seenIds.has(post.id)) continue;
      if (post.mediaUrl && seenMediaUrls.has(post.mediaUrl)) continue;
      seenIds.add(post.id);
      if (post.mediaUrl) seenMediaUrls.add(post.mediaUrl);
      matched.push(post);
    }
  }

  return matched.sort((a, b) => {
    const aHasMedia = a.mediaUrl ? 1 : 0;
    const bHasMedia = b.mediaUrl ? 1 : 0;
    return bHasMedia - aHasMedia;
  });
}

function claimCategoryMedia(
  category: FallbackMediaCategory,
  seed: number,
  excludeUrls?: Set<string>
): CategorizedMediaItem {
  const pool = CATEGORIZED_FALLBACK_MEDIA[category] || CATEGORIZED_FALLBACK_MEDIA.coding;
  const count = pool.length;
  const start = Math.abs(seed) % count;

  // Pass 1: prefer globally unused media from this exact topic category
  for (let offset = 0; offset < count; offset++) {
    const candidate = pool[(start + offset) % count];
    if (!usedGlobalPostMediaUrls.has(candidate.url) && !excludeUrls?.has(candidate.url)) {
      usedGlobalPostMediaUrls.add(candidate.url);
      return candidate;
    }
  }

  // Pass 2: pick strictly within this exact topic category while avoiding duplicates on the same person
  for (let offset = 0; offset < count; offset++) {
    const candidate = pool[(start + offset) % count];
    if (!excludeUrls?.has(candidate.url)) {
      return candidate;
    }
  }

  return pool[start];
}

function synthesizeUniqueDomainPostContent(
  blueprint: DomainPostBlueprint,
  focusPhrase: string,
  personContext: {
    displayName: string;
    location?: string;
    company?: string;
    skill?: string;
  },
  seed: number,
  idx: number
): string {
  const s1 = hashString(`${personContext.displayName}::${idx}::a::${seed}`);
  const s2 = hashString(`${personContext.displayName}::${idx}::b::${seed}`);
  const s3 = hashString(`${personContext.displayName}::${idx}::c::${seed}`);

  const metricA = 14 + ((s1 + idx * 17) % 44);
  const metricB = 3 + ((s2 + idx * 11) % 14);

  const artifact = blueprint.artifacts[s1 % blueprint.artifacts.length];
  const rawAction = blueprint.actions[s2 % blueprint.actions.length];
  const rawOutcome = blueprint.outcomes[s3 % blueprint.outcomes.length];
  const closer = blueprint.closers[(s1 + s3) % blueprint.closers.length];

  const action = rawAction.replace('{mB}', String(metricB)).replace('{mA}', String(metricA));
  const outcome = rawOutcome.replace('{mA}', String(metricA)).replace('{mB}', String(metricB));

  const cleanCity = personContext.location?.split(',')[0]?.trim();
  const cleanCompany = personContext.company?.split('•')[0]?.trim();
  const cleanSkill = personContext.skill?.trim();

  const contextTag =
    idx === 0 && cleanCity
      ? ` in ${cleanCity}`
      : idx === 1 && cleanCompany && !focusPhrase.toLowerCase().includes(cleanCompany.toLowerCase())
      ? ` at ${cleanCompany}`
      : idx === 2 && cleanSkill && !focusPhrase.toLowerCase().includes(cleanSkill.toLowerCase())
      ? ` with ${cleanSkill}`
      : '';

  const leadIns = [
    `Field update on ${focusPhrase}${contextTag}: ${action} ${artifact} and ${outcome}. ${closer}`,
    `Quick note from this week’s work in ${focusPhrase}${contextTag}—${action} ${artifact}, which ${outcome}. ${closer}`,
    `Wrapped a focused sprint on ${focusPhrase}${contextTag}: ${action} ${artifact} and ${outcome}. ${closer}`,
    `One takeaway from my recent work on ${focusPhrase}${contextTag}: ${action} ${artifact} and ${outcome}. ${closer}`,
    `Good momentum on ${focusPhrase}${contextTag} today—${action} ${artifact} and ${outcome}. ${closer}`,
  ];

  let content = leadIns[(s1 + idx * 2) % leadIns.length];

  // Guarantee strict uniqueness across every generated profile without awkward numeric tags
  if (usedPostDescriptions.has(content.toLowerCase())) {
    const altCloser = blueprint.closers[(s1 + s3 + 1) % blueprint.closers.length];
    const altArtifact = blueprint.artifacts[(s1 + 1) % blueprint.artifacts.length];
    content = `${leadIns[(s2 + idx + 1) % leadIns.length].split('. ')[0]} (pairing ${artifact} with ${altArtifact}). ${altCloser}`;
  }
  usedPostDescriptions.add(content.toLowerCase());
  return content;
}

/**
 * Enforces an exact 2/3 visual-post ratio on any person's posts (e.g. 2/3 for 3 posts,
 * 4/6 for 6 posts) while ensuring every attached image/video directly matches the
 * post's topic and description.
 */
function enforceTwoThirdsVisualPosts(
  posts: Post[],
  seed: number,
  feedPostIds: Set<string>,
  categoryByPostId: Map<string, FallbackMediaCategory>
): Post[] {
  const targetLen = posts.length >= 6 ? 6 : 3;
  const targetVisual = (targetLen * 2) / 3; // 2 for 3 posts, 4 for 6 posts

  const visual = posts.filter((p) => Boolean(p.mediaUrl));
  const textOnly = posts.filter((p) => !p.mediaUrl);

  const selected: Post[] = [];

  for (let i = 0; i < Math.min(visual.length, targetVisual); i++) {
    selected.push({ ...visual[i] });
  }

  const targetText = targetLen - targetVisual;
  for (let i = 0; i < Math.min(textOnly.length, targetText); i++) {
    selected.push({ ...textOnly[i] });
  }

  let extraVisualIdx = Math.min(visual.length, targetVisual);
  let extraTextIdx = Math.min(textOnly.length, targetText);

  while (selected.length < targetLen) {
    if (extraTextIdx < textOnly.length) {
      selected.push({ ...textOnly[extraTextIdx++] });
    } else if (extraVisualIdx < visual.length) {
      const stripped = { ...visual[extraVisualIdx++] };
      if (!feedPostIds.has(stripped.id)) {
        delete stripped.mediaUrl;
        delete stripped.mediaType;
        delete stripped.videoDuration;
      }
      selected.push(stripped);
    } else {
      break;
    }
  }

  let currentVisualCount = selected.filter((p) => Boolean(p.mediaUrl)).length;
  const personUsedUrls = new Set<string>(
    selected.map((p) => p.mediaUrl).filter((u): u is string => Boolean(u))
  );

  // Attach strictly topic-matched media if fewer than targetVisual posts have media
  let claimStep = 0;
  for (let i = 0; i < selected.length && currentVisualCount < targetVisual; i++) {
    if (!selected[i].mediaUrl) {
      const category = categoryByPostId.get(selected[i].id) || inferPostMediaCategory(selected[i]);
      const claimed = claimCategoryMedia(category, seed + claimStep * 17, personUsedUrls);
      claimStep += 1;
      personUsedUrls.add(claimed.url);
      selected[i] = {
        ...selected[i],
        mediaType: claimed.mediaType,
        mediaUrl: claimed.url,
        videoDuration: claimed.videoDuration,
      };
      currentVisualCount += 1;
    }
  }

  // If more than targetVisual posts have media, strip media from excess posts (preferring non-Feed posts)
  for (let i = selected.length - 1; i >= 0 && currentVisualCount > targetVisual; i--) {
    if (selected[i].mediaUrl && !feedPostIds.has(selected[i].id)) {
      const clone = { ...selected[i] };
      delete clone.mediaUrl;
      delete clone.mediaType;
      delete clone.videoDuration;
      selected[i] = clone;
      currentVisualCount -= 1;
    }
  }
  for (let i = selected.length - 1; i >= 0 && currentVisualCount > targetVisual; i--) {
    if (selected[i].mediaUrl) {
      const clone = { ...selected[i] };
      delete clone.mediaUrl;
      delete clone.mediaType;
      delete clone.videoDuration;
      selected[i] = clone;
      currentVisualCount -= 1;
    }
  }

  // Interleave cleanly so every 3-post slice has [visual, text-only, visual]
  const finalVisual = selected.filter((p) => Boolean(p.mediaUrl));
  const finalText = selected.filter((p) => !p.mediaUrl);
  const ordered: Post[] = [];
  let vIdx = 0;
  let tIdx = 0;
  while (ordered.length < selected.length) {
    if (vIdx < finalVisual.length) ordered.push(finalVisual[vIdx++]);
    if (tIdx < finalText.length) ordered.push(finalText[tIdx++]);
    if (vIdx < finalVisual.length) ordered.push(finalVisual[vIdx++]);
  }
  return ordered;
}

/**
 * Returns distinct, non-overlapping, domain-relevant posts for any individual,
 * guaranteeing every attached image/video directly matches its post description.
 */
export function getUserPosts(
  userId: string,
  userName?: string,
  userAvatar?: string,
  userHeadline?: string,
  context?: UserPostContext
): Post[] {
  const trimmedAvatar = (userAvatar || '').trim();
  const resolvedAvatar =
    trimmedAvatar.length > 0
      ? trimmedAvatar
      : resolveGenderMatchedAvatar(userName || '', userAvatar);
  const syncWithAuthor = (posts: Post[]): Post[] => {
    return posts.map((p) => ({
      ...p,
      authorAvatar: resolvedAvatar || p.authorAvatar,
      authorName: userName || p.authorName,
      authorHeadline: userHeadline || p.authorHeadline,
    }));
  };

  const displayName = userName || 'Verified Member';
  const dedicatedKey = resolveDedicatedKey(userId, userName);
  const personKey = dedicatedKey || normalizePersonName(displayName) || userId.toLowerCase();

  const cachedFinalized = finalizedPostsByPerson.get(personKey);
  if (cachedFinalized) {
    return syncWithAuthor(cachedFinalized);
  }

  const feedPosts = getIndividualFeedPosts(userId, userName, dedicatedKey);
  const feedPostIds = new Set<string>(feedPosts.map((p) => p.id));
  const profileOnlyPosts = dedicatedKey ? DEDICATED_USER_POSTS[dedicatedKey] || [] : [];

  const merged: Post[] = [];
  const usedIds = new Set<string>();
  const usedMediaUrls = new Set<string>();
  const categoryByPostId = new Map<string, FallbackMediaCategory>();

  const pushUnique = (post: Post) => {
    if (usedIds.has(post.id)) return;
    if (post.mediaUrl && usedMediaUrls.has(post.mediaUrl)) return;
    usedIds.add(post.id);
    if (post.mediaUrl) usedMediaUrls.add(post.mediaUrl);
    merged.push(post);
  };

  if (feedPosts.length > 0) {
    pushUnique(feedPosts[0]);
  }
  if (profileOnlyPosts.length > 0) {
    pushUnique(profileOnlyPosts[0]);
  }
  for (let i = 1; i < feedPosts.length; i++) {
    pushUnique(feedPosts[i]);
  }
  for (let i = 1; i < profileOnlyPosts.length; i++) {
    pushUnique(profileOnlyPosts[i]);
  }

  const inferredHeadlineFromFeed = feedPosts[0]?.authorHeadline;
  const displayHeadline =
    (userHeadline && userHeadline.trim()) ||
    inferredHeadlineFromFeed ||
    `${displayName}'s Applied Projects`;

  const headlineParts = displayHeadline.split('•').map((s) => s.trim()).filter(Boolean);
  const rawFocus = headlineParts[0] || displayHeadline;
  const focusPhrase = rawFocus.replace(/[.!?:;,\s]+$/, '').trim() || 'applied projects';
  const inferredLocation =
    context?.location || (headlineParts.length > 1 ? headlineParts[headlineParts.length - 1] : undefined);
  const cleanId = userId || `user_${personKey.replace(/\s+/g, '_')}`;
  const seed = hashString(`${personKey}::${focusPhrase}::posts`);

  const needed = Math.max(0, 3 - merged.length);
  const richClassificationHaystack = [
    displayHeadline,
    context?.bio || '',
    context?.company || '',
    context?.serverName || '',
    (context?.skills || []).join(' '),
    feedPosts[0]?.communityName || '',
    (feedPosts[0]?.tags || []).join(' '),
  ].join(' ');

  const detectedDomain = detectHeadlineDomain(richClassificationHaystack);
  const blueprintPool = DOMAIN_BLUEPRINTS[detectedDomain] || DOMAIN_BLUEPRINTS.coding;
  const blueprintCount = blueprintPool.length;

  for (let idx = 0; idx < needed; idx++) {
    const blueprint = blueprintPool[(seed + idx) % blueprintCount];
    const skillForIdx = context?.skills && context.skills.length > 0
      ? context.skills[(seed + idx) % context.skills.length]
      : undefined;

    const content = synthesizeUniqueDomainPostContent(
      blueprint,
      focusPhrase,
      {
        displayName,
        location: inferredLocation,
        company: context?.company,
        skill: skillForIdx,
      },
      seed,
      idx
    );

    const postId = `gen_post_${cleanId}_${idx + 1}`;
    categoryByPostId.set(postId, blueprint.mediaCategory);

    const claimedMedia = blueprint.hasMedia
      ? claimCategoryMedia(blueprint.mediaCategory, seed + idx * 23, usedMediaUrls)
      : null;

    const customSkillTag = skillForIdx
      ? skillForIdx.replace(/[^a-zA-Z0-9]/g, '').slice(0, 22)
      : '';
    const mergedTags = customSkillTag && !blueprint.tags.includes(customSkillTag)
      ? [customSkillTag, ...blueprint.tags.slice(0, 3)]
      : blueprint.tags;

    const post: Post = {
      id: postId,
      authorId: cleanId,
      authorName: displayName,
      authorAvatar: resolvedAvatar,
      authorHeadline: displayHeadline,
      communityId: blueprint.communityId,
      communityName:
        idx === 0 && context?.serverName
          ? context.serverName
          : feedPosts[0]?.communityName && idx === 0
          ? feedPosts[0].communityName
          : blueprint.communityName,
      communityColor: blueprint.communityColor,
      timestamp: blueprint.timestamps[(seed + idx) % blueprint.timestamps.length],
      content,
      tags: mergedTags,
      ...(claimedMedia
        ? {
            mediaType: claimedMedia.mediaType,
            mediaUrl: claimedMedia.url,
            videoDuration: claimedMedia.videoDuration,
          }
        : {}),
      reactions: {
        ...blueprint.baseReactions,
        like: (blueprint.baseReactions.like || 60) + ((seed + idx * 13) % 35),
      },
      totalCommentsCount: blueprint.commentsCount + ((seed + idx * 7) % 29),
      sharesCount: blueprint.sharesCount + ((seed + idx * 3) % 14),
      comments: [],
    };
    pushUnique(post);
  }

  const finalized = enforceTwoThirdsVisualPosts(merged, seed, feedPostIds, categoryByPostId);
  finalizedPostsByPerson.set(personKey, finalized);
  return syncWithAuthor(finalized);
}

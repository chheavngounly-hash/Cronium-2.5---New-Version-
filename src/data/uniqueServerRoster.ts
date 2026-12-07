import { Community, ServerMember } from '../types';
import {
  EXTRA_FEMALE_PORTRAITS,
  EXTRA_MALE_PORTRAITS,
  FEMALE_PORTRAITS,
  MALE_PORTRAITS,
  PersonGender,
  portraitKiraHalvorsen,
  resolveGenderMatchedAvatar,
} from './mockData';

export interface RosterIdentity {
  name: string;
  gender: PersonGender;
  location: string;
  almaMater: string;
  honorific?: string;
}

export interface DomainArchetype {
  role: string;
  company: string;
  headline: string;
  bio: string;
  skills: string[];
  badge: string;
}

export type RosterDomain =
  | 'ml'
  | 'deeplearning'
  | 'space'
  | 'robotics'
  | 'physics'
  | 'gaming'
  | 'travel'
  | 'music'
  | 'art'
  | 'startups'
  | 'greentech'
  | 'cyber'
  | 'chess'
  | 'culinary'
  | 'cinema'
  | 'biotech'
  | 'opensource';

// Core DM users & Jennies Vance — strictly excluded from server rosters so DMs and servers stay fresh & distinct
const RESERVED_CORE_NAMES = new Set<string>([
  'jennies vance',
  'anna san',
  'alexander patrick',
  'classie willey',
  'george allan',
  'mac roseville',
  'marcus vance',
  'priya patel',
  'hiroshi tanaka',
  'elena rostova',
  'liam chen',
  // 8 new dedicated DM contacts added in mockData.ts
  'sofia mendoza',
  'devon brooks',
  'aisha al-haddad',
  'henrik solberg',
  'meera subramanian',
  'julian mercer',
  'naomi watanabe',
  'mateo castellanos',
]);

// Rich culturally diverse name pools (100% unique first+last combinations, explicit gender)
const FEMALE_FIRST_POOL: Array<{ first: string; city: string; alma: string }> = [
  { first: 'Freya', city: 'Stockholm, Sweden', alma: 'KTH Royal Institute Alum' },
  { first: 'Sora', city: 'Tokyo, Japan', alma: 'University of Tokyo Alum' },
  { first: 'Nadia', city: 'Zurich, Switzerland', alma: 'ETH Zürich Alum' },
  { first: 'Camille', city: 'Paris, France', alma: 'École Polytechnique Alum' },
  { first: 'Amara', city: 'London, UK', alma: 'Oxford Computing Alum' },
  { first: 'Linnea', city: 'Oslo, Norway', alma: 'NTNU Trondheim Alum' },
  { first: 'Valeria', city: 'Madrid, Spain', alma: 'UPM Madrid Alum' },
  { first: 'Keiko', city: 'Kyoto, Japan', alma: 'Kyoto University Alum' },
  { first: 'Leila', city: 'Dubai, UAE', alma: 'Cambridge Lab Alum' },
  { first: 'Anika', city: 'Bengaluru, India', alma: 'IISc Bengaluru Alum' },
  { first: 'Simone', city: 'Montreal, Canada', alma: 'Mila / McGill Alum' },
  { first: 'Tessa', city: 'Seattle, WA', alma: 'University of Washington Alum' },
  { first: 'Clara', city: 'Munich, Germany', alma: 'TU Munich Alum' },
  { first: 'Miriam', city: 'Tel Aviv, Israel', alma: 'Technion Alum' },
  { first: 'Yuna', city: 'Seoul, South Korea', alma: 'KAIST Alum' },
  { first: 'Ines', city: 'Lisbon, Portugal', alma: 'IST Lisbon Alum' },
  { first: 'Maren', city: 'Copenhagen, Denmark', alma: 'DTU Copenhagen Alum' },
  { first: 'Sabine', city: 'Berlin, Germany', alma: 'TU Berlin Alum' },
  { first: 'Talia', city: 'New York, NY', alma: 'Columbia Engineering Alum' },
  { first: 'Beatrice', city: 'Milan, Italy', alma: 'Politecnico di Milano Alum' },
  { first: 'Marisol', city: 'Mexico City, Mexico', alma: 'UNAM Sciences Alum' },
  { first: 'Elise', city: 'Lausanne, Switzerland', alma: 'EPFL Lausanne Alum' },
  { first: 'Farah', city: 'Singapore', alma: 'NUS Singapore Alum' },
  { first: 'Giselle', city: 'Toronto, Canada', alma: 'University of Toronto Alum' },
  { first: 'Katja', city: 'Vienna, Austria', alma: 'TU Wien Alum' },
  { first: 'Cora', city: 'Boston, MA', alma: 'MIT CSAIL Alum' },
  { first: 'Lydia', city: 'San Francisco, CA', alma: 'Stanford AI Lab Alum' },
  { first: 'Diana', city: 'Austin, TX', alma: 'UT Austin Systems Alum' },
  { first: 'Carmen', city: 'Barcelona, Spain', alma: 'UPC Barcelona Alum' },
  { first: 'Fatima', city: 'Casablanca, Morocco', alma: 'Sorbonne Sciences Alum' },
  { first: 'Alana', city: 'Melbourne, Australia', alma: 'University of Melbourne Alum' },
  { first: 'Noemi', city: 'Budapest, Hungary', alma: 'BME Budapest Alum' },
  { first: 'Vera', city: 'Amsterdam, Netherlands', alma: 'TU Delft Alum' },
  { first: 'Selena', city: 'Los Angeles, CA', alma: 'Caltech Alum' },
  { first: 'Hannah', city: 'Chicago, IL', alma: 'UChicago CS Alum' },
  { first: 'Rachel', city: 'Cambridge, MA', alma: 'Harvard SEAS Alum' },
  { first: 'Ingrid', city: 'Helsinki, Finland', alma: 'Aalto University Alum' },
  { first: 'Chloe', city: 'Vancouver, Canada', alma: 'UBC Vancouver Alum' },
  { first: 'Zara', city: 'Edinburgh, UK', alma: 'University of Edinburgh Alum' },
  { first: 'Paloma', city: 'Buenos Aires, Argentina', alma: 'UBA Buenos Aires Alum' },
  { first: 'Sienna', city: 'Denver, CO', alma: 'CU Boulder Alum' },
  { first: 'Aurelia', city: 'Geneva, Switzerland', alma: 'CERN Fellowship Alum' },
  { first: 'Kira', city: 'San Diego, CA', alma: 'UC San Diego Alum' },
  { first: 'Daphne', city: 'Athens, Greece', alma: 'NTUA Athens Alum' },
];

const MALE_FIRST_POOL: Array<{ first: string; city: string; alma: string }> = [
  { first: 'Soren', city: 'Copenhagen, Denmark', alma: 'DTU Copenhagen Alum' },
  { first: 'Rohan', city: 'Bengaluru, India', alma: 'IIT Bombay Alum' },
  { first: 'Rafael', city: 'São Paulo, Brazil', alma: 'USP São Paulo Alum' },
  { first: 'Kenji', city: 'Osaka, Japan', alma: 'Osaka University Alum' },
  { first: 'Lukas', city: 'Munich, Germany', alma: 'TU Munich Alum' },
  { first: 'Idris', city: 'Lagos, Nigeria', alma: 'Imperial College Alum' },
  { first: 'Darius', city: 'Chicago, IL', alma: 'Carnegie Mellon Alum' },
  { first: 'Caleb', city: 'San Francisco, CA', alma: 'UC Berkeley EECS Alum' },
  { first: 'Nikhil', city: 'Singapore', alma: 'NTU Singapore Alum' },
  { first: 'Tomas', city: 'Prague, Czechia', alma: 'CTU Prague Alum' },
  { first: 'Jonas', city: 'Zurich, Switzerland', alma: 'ETH Zürich Alum' },
  { first: 'Bram', city: 'Amsterdam, Netherlands', alma: 'TU Delft Alum' },
  { first: 'Kieran', city: 'Dublin, Ireland', alma: 'Trinity College Dublin Alum' },
  { first: 'Haruto', city: 'Tokyo, Japan', alma: 'Tokyo Tech Alum' },
  { first: 'Malik', city: 'Atlanta, GA', alma: 'Georgia Tech Alum' },
  { first: 'Stefan', city: 'Vienna, Austria', alma: 'University of Vienna Alum' },
  { first: 'Olivier', city: 'Lyon, France', alma: 'ENS Paris Alum' },
  { first: 'Gideon', city: 'Tel Aviv, Israel', alma: 'Weizmann Institute Alum' },
  { first: 'Arjun', city: 'Seattle, WA', alma: 'Stanford AI Lab Alum' },
  { first: 'Callum', city: 'Edinburgh, UK', alma: 'University of Edinburgh Alum' },
  { first: 'Viktor', city: 'Helsinki, Finland', alma: 'Aalto University Alum' },
  { first: 'Emilio', city: 'Barcelona, Spain', alma: 'UPC Barcelona Alum' },
  { first: 'Declan', city: 'Boston, MA', alma: 'MIT CSAIL Alum' },
  { first: 'Minjun', city: 'Seoul, South Korea', alma: 'Seoul National Alum' },
  { first: 'Lorenzo', city: 'Rome, Italy', alma: 'Sapienza Rome Alum' },
  { first: 'Zaid', city: 'Amman, Jordan', alma: 'Cornell Tech Alum' },
  { first: 'Owen', city: 'Vancouver, Canada', alma: 'University of Waterloo Alum' },
  { first: 'Toby', city: 'Sydney, Australia', alma: 'UNSW Sydney Alum' },
  { first: 'Elias', city: 'Stockholm, Sweden', alma: 'Uppsala University Alum' },
  { first: 'Hector', city: 'Santiago, Chile', alma: 'PUC Chile Alum' },
  { first: 'Gavin', city: 'Austin, TX', alma: 'Rice University Alum' },
  { first: 'Samir', city: 'Toronto, Canada', alma: 'University of Toronto Alum' },
  { first: 'Anders', city: 'Oslo, Norway', alma: 'University of Oslo Alum' },
  { first: 'Roman', city: 'Warsaw, Poland', alma: 'University of Warsaw Alum' },
  { first: 'Fabian', city: 'Basel, Switzerland', alma: 'EPFL Lausanne Alum' },
  { first: 'Tariq', city: 'Abu Dhabi, UAE', alma: 'Princeton CS Alum' },
  { first: 'Nolan', city: 'New York, NY', alma: 'NYU Courant Alum' },
  { first: 'Cedric', city: 'Brussels, Belgium', alma: 'KU Leuven Alum' },
  { first: 'Riku', city: 'Kyoto, Japan', alma: 'Kyoto University Alum' },
  { first: 'Xavier', city: 'Montreal, Canada', alma: 'McGill University Alum' },
  { first: 'Kofi', city: 'Accra, Ghana', alma: 'Cambridge Lab Alum' },
  { first: 'Sander', city: 'Rotterdam, Netherlands', alma: 'Eindhoven Tech Alum' },
  { first: 'Benoit', city: 'Toulouse, France', alma: 'ISAE-SUPAERO Alum' },
  { first: 'Yusuf', city: 'Istanbul, Turkey', alma: 'Boğaziçi University Alum' },
];

const LAST_NAME_POOL: string[] = [
  'Lindqvist', 'Takahashi', 'Kowalski', 'Fontaine', 'Mensah', 'Bergstrom', 'Delgado', 'Sato',
  'Khoury', 'Deshmukh', 'Bouchard', 'Halvorsen', 'Bauer', 'Avraham', 'Park', 'Ferreira',
  'Norgaard', 'Richter', 'Vargas', 'Conti', 'Ortega', 'Marchand', 'Tan', 'Tremblay',
  'Gruber', 'Whitaker', 'Caldwell', 'Alvarez', 'Haddad', 'Kessler', 'Mori', 'Osei',
  'Sorensen', 'Kulkarni', 'Carvalho', 'Fujimoto', 'Weber', 'Adeyemi', 'Holloway', 'Mercer',
  'Rao', 'Novotny', 'Keller', 'Vermeer', 'Gallagher', 'Watanabe', 'Braxton', 'Hofer',
  'Moreau', 'Shapiro', 'Mehta', 'MacLeod', 'Kuznetsov', 'Navarro', 'OConnor', 'Cho',
  'Bellini', 'Nasser', 'Sinclair', 'Hargreaves', 'Nystrom', 'Fuentes', 'Pritchard', 'Farooq',
  'Dahl', 'Zielinski', 'Ziegler', 'Mansour', 'Thornton', 'DeVries', 'Nakamura', 'Lavoie',
  'Boateng', 'Bakker', 'Chevalier', 'Demir', 'Svensson', 'Chatterjee', 'Morales', 'Ito',
  'Schaefer', 'Al-Rashid', 'Kerr', 'Pellegrini', 'Valdez', 'Dubois', 'Lim', 'Boudreau',
  'Brenner', 'Aldridge', 'Cardenas', 'Aoki', 'Okafor', 'Holm', 'Jansen', 'Reyes',
  'Gauthier', 'Srivastava', 'Mendoza', 'Kobayashi', 'Hartmann', 'Bello', 'Langley', 'Hsu',
];

const DOMAIN_ARCHETYPES: Record<RosterDomain, DomainArchetype[]> = {
  ml: [
    {
      role: 'Staff Reasoning Model Scientist',
      company: 'Veritas Foundation AI',
      headline: 'Test-Time Compute Scaling & Formal Verification Chains',
      bio: 'Architecting structured reasoning verifiers and Monte Carlo tree-search decoders that double mathematical proof accuracy on open-weight models.',
      skills: ['PyTorch', 'Test-Time Compute', 'RLVR', 'Triton', 'Lean 4'],
      badge: 'Reasoning Fellow',
    },
    {
      role: 'Principal Multimodal Researcher',
      company: 'Luminary Vision Labs',
      headline: 'Native Audio-Video Tokenizers & Unified World Models',
      bio: 'Designing joint spatio-temporal encoders capable of real-time 60fps scene understanding on consumer edge GPUs.',
      skills: ['Multimodal AI', 'Diffusion Transformers', 'JAX', 'CUDA', 'Vision-Language'],
      badge: 'Vision Pioneer',
    },
    {
      role: 'Lead Post-Training & Alignment Engineer',
      company: 'Civic Alignment Lab',
      headline: 'Constitutional Preference Optimization & Mechanistic Interpretability',
      bio: 'Building sparse autoencoder circuit probes and verifiable safety guardrails for high-stakes scientific assistants.',
      skills: ['Interpretability', 'DPO', 'Sparse Autoencoders', 'Python', 'Evals'],
      badge: 'Alignment Lead',
    },
    {
      role: 'Edge Quantization Architect',
      company: 'TinyTensor Systems',
      headline: 'Sub-2-Bit Weight Compression & On-Device Speculative Decoding',
      bio: 'Shipping sub-millisecond neural inference runtimes for mobile NPUs and embedded ARM accelerators without perplexity collapse.',
      skills: ['Quantization', 'GGUF', 'WebGPU', 'C++', 'CoreML'],
      badge: 'Edge AI Architect',
    },
    {
      role: 'Synthetic Data & Curriculum Lead',
      company: 'Northstar Research Collective',
      headline: 'Self-Play Knowledge Distillation & Domain-Verified Corpora',
      bio: 'Curating high-signal STEM training pipelines and deduplication filters that cut pretraining token budgets by 40%.',
      skills: ['Data Curation', 'Distillation', 'Ray', 'Spark', 'LLM Scaling'],
      badge: 'Data Systems Fellow',
    },
    {
      role: 'Autonomous Agent Orchestration Lead',
      company: 'MeshMind Technologies',
      headline: 'Multi-Agent Tool Sandboxes & Long-Horizon Memory Graphs',
      bio: 'Engineering deterministic execution loops and episodic vector memory stores for collaborative coding and research agents.',
      skills: ['Agent Systems', 'GraphRAG', 'TypeScript', 'Tool Use', 'Sandboxing'],
      badge: 'Agent Architect',
    },
    {
      role: 'Graph Neural Network Scientist',
      company: 'Polytope AI Institute',
      headline: 'Equivariant Geometric Transformers for Scientific Simulation',
      bio: 'Applying SE(3)-equivariant message passing to accelerate molecular dynamics and materials discovery by four orders of magnitude.',
      skills: ['Geometric DL', 'GNNs', 'PyTorch Geometric', 'SciML', 'CUDA'],
      badge: 'SciML Fellow',
    },
    {
      role: 'Retrieval & Long-Context Architect',
      company: 'HyperIndex AI',
      headline: 'Million-Token Attention Compression & Hybrid Dense-Sparse Search',
      bio: 'Eliminating needle-in-a-haystack degradation across 2M-token codebases with hierarchical KV-cache eviction policies.',
      skills: ['KV Cache', 'Ring Attention', 'Vector Search', 'Rust', 'IR'],
      badge: 'Context Systems Lead',
    },
    {
      role: 'Speech & Conversational AI Lead',
      company: 'VoxNeural Labs',
      headline: 'Full-Duplex Neural Voice Models & Expressive Prosody Control',
      bio: 'Pioneering sub-180ms end-to-end speech-to-speech transformers with zero-shot multilingual accent preservation.',
      skills: ['Speech AI', 'Codec LMs', 'WebRTC', 'DSP', 'PyTorch'],
      badge: 'Voice AI Fellow',
    },
    {
      role: 'Evaluation & Benchmarking Director',
      company: 'OpenBench Consortium',
      headline: 'Contamination-Free Frontier Benchmarks & Adversarial Stress Tests',
      bio: 'Designing dynamic private test suites that measure real-world coding, tool reliability, and calibration under distribution shift.',
      skills: ['Benchmarks', 'Red Teaming', 'Statistics', 'Python', 'CI Evals'],
      badge: 'Eval Laureate',
    },
    {
      role: 'Reinforcement Learning Systems Lead',
      company: 'Horizon Control AI',
      headline: 'Offline-to-Online RL & Asynchronous Actor-Learner Clusters',
      bio: 'Scaling distributed PPO and GRPO training loops across thousands of simulated environments with zero replay bottlenecks.',
      skills: ['Reinforcement Learning', 'GRPO', 'JAX', 'Isaac Gym', 'Distributed RL'],
      badge: 'RL Principal',
    },
    {
      role: 'Diffusion & 3D Generation Researcher',
      company: 'Aether Geometry Labs',
      headline: 'Flow Matching & Gaussian Splatting for Real-Time 3D Assets',
      bio: 'Combining rectified flow models with differentiable rendering to synthesize production-ready relightable 3D scenes in seconds.',
      skills: ['Flow Matching', 'Gaussian Splatting', 'CUDA', 'Three.js', 'PyTorch'],
      badge: '3D GenAI Lead',
    },
    {
      role: 'Federated Privacy ML Engineer',
      company: 'CipherLearn Health',
      headline: 'Differential Privacy & Encrypted Collaborative Model Training',
      bio: 'Enabling hospital networks to co-train diagnostic foundation models while guaranteeing strict cryptographic patient privacy.',
      skills: ['Federated Learning', 'Differential Privacy', 'FHE', 'PyTorch', 'Cryptography'],
      badge: 'Privacy ML Fellow',
    },
    {
      role: 'ML Compiler & Kernel Engineer',
      company: 'GraphForge Compute',
      headline: 'MLIR Graph Lowering & Automated Operator Fusion',
      bio: 'Writing compiler passes that automatically fuse attention, normalization, and activation kernels across diverse GPU backends.',
      skills: ['MLIR', 'LLVM', 'Triton', 'C++', 'Compilers'],
      badge: 'Compiler Architect',
    },
    {
      role: 'Causal Inference & Time-Series Scientist',
      company: 'Chronos Analytics Lab',
      headline: 'Foundation Models for Irregular Multivariate Time Series',
      bio: 'Building zero-shot probabilistic forecasting architectures for grid load, climate telemetry, and supply-chain resilience.',
      skills: ['Time Series', 'Causal Inference', 'Bayesian ML', 'PyTorch', 'JAX'],
      badge: 'Forecasting Lead',
    },
    {
      role: 'Open-Weights Model Steward',
      company: 'Commons AI Collective',
      headline: 'Reproducible Pretraining Recipes & Transparent Model Cards',
      bio: 'Coordinating fully open training runs with public checkpoints, data lineage audits, and community fine-tuning recipes.',
      skills: ['Open Weights', 'Pretraining', 'FSDP', 'HuggingFace', 'Documentation'],
      badge: 'Open AI Steward',
    },
  ],
  deeplearning: [
    {
      role: 'Principal GPU Kernel Architect',
      company: 'HyperCore Silicon',
      headline: 'Hopper/Blackwell Warp-Specialized GEMM & FP8 Tensor Kernels',
      bio: 'Hand-tuning PTX and CUTLASS pipelines to push memory-bound transformer blocks past 92% hardware utilization.',
      skills: ['CUDA', 'PTX', 'CUTLASS', 'FP8', 'Triton'],
      badge: 'Kernel Grandmaster',
    },
    {
      role: 'Exascale Cluster Network Architect',
      company: 'OmniFabric HPC',
      headline: '800G InfiniBand Fat-Tree Fabrics & Custom NCCL Collectives',
      bio: 'Designing non-blocking rail-optimized interconnects that eliminate tail-latency stragglers across 32,000-GPU training jobs.',
      skills: ['InfiniBand', 'NCCL', 'RDMA', 'RoCE v2', 'Network Topology'],
      badge: 'HPC Fabric Lead',
    },
    {
      role: 'Wafer-Scale ASIC Verification Lead',
      company: 'Monolith Compute Labs',
      headline: 'On-Wafer SRAM Coherency & Optical Die-to-Die Interconnects',
      bio: 'Eliminating the HBM memory wall through co-packaged silicon photonics and systolic array dataflow compilers.',
      skills: ['SystemVerilog', 'Silicon Photonics', 'SRAM', 'ASIC', 'Chiplet'],
      badge: 'Silicon Fellow',
    },
    {
      role: 'Inference Engine Core Maintainer',
      company: 'Vortex Serving Labs',
      headline: 'Disaggregated Prefill-Decode & PagedAttention Memory Managers',
      bio: 'Cutting P99 time-to-first-token by 65% under bursty multi-tenant traffic using continuous batching and prefix caching.',
      skills: ['vLLM', 'TensorRT-LLM', 'C++20', 'CUDA Graphs', 'Serving'],
      badge: 'Inference Lead',
    },
    {
      role: 'Liquid-Cooled Datacenter Thermal Lead',
      company: 'CryoRack Systems',
      headline: 'Direct-to-Chip Cold Plates & Two-Phase Immersion Cooling',
      bio: 'Engineering 140kW rack thermal manifolds that hold Blackwell SXM hotspots under 66°C during continuous training burns.',
      skills: ['Thermal CFD', 'Liquid Cooling', 'Power Delivery', 'DCIM', 'Hardware'],
      badge: 'Thermal Systems Lead',
    },
    {
      role: 'Distributed Checkpointing Architect',
      company: 'FluxStorage Compute',
      headline: 'Zero-Stall NVMe-oF Async Checkpoints & Silent Corruption Scrubbers',
      bio: 'Enabling instant 100B-parameter state snapshots with automated bad-node draining and sub-minute fault recovery.',
      skills: ['NVMe-oF', 'Rust', 'Slurm', 'PyTorch Elastic', 'Fault Tolerance'],
      badge: 'Reliability Fellow',
    },
    {
      role: 'Photonic Matrix Processor Scientist',
      company: 'LumenMatrix Chips',
      headline: 'Mach-Zehnder Interferometer Arrays for Sub-Picojoule Inference',
      bio: 'Building integrated photonic accelerators that perform optical matrix multiplication at the speed of light.',
      skills: ['Silicon Photonics', 'Optical Computing', 'Verilog-A', 'CAD', 'Physics'],
      badge: 'Photonics Pioneer',
    },
    {
      role: '3D Parallelism & Megatron Lead',
      company: 'ScaleGrid AI',
      headline: 'Context, Expert & Pipeline Parallel Scheduling for Trillion-Param MoEs',
      bio: 'Balancing token routing across 256-expert Mixture-of-Experts models with overlapped all-to-all communication kernels.',
      skills: ['Megatron-Core', 'MoE Routing', 'FSDP2', 'PyTorch', 'NCCL'],
      badge: 'Scale Systems Lead',
    },
    {
      role: 'Neuromorphic Analog Silicon Lead',
      company: 'SynapseWafer Research',
      headline: 'ReRAM Compute-in-Memory Arrays & Event-Driven Spiking Cores',
      bio: 'Bringing microwatt continuous learning to edge sensors using mixed-signal crossbar memory arrays.',
      skills: ['Compute-in-Memory', 'ReRAM', 'Analog IC', 'SPICE', 'SNN'],
      badge: 'Neuromorphic Lead',
    },
    {
      role: 'RISC-V Vector Accelerator Architect',
      company: 'OpenISA Silicon',
      headline: 'Open-Source Matrix Extensions & Chisel Hardware Generators',
      bio: 'Designing sovereign open-ISA neural accelerators with fully reproducible RTL-to-GDSII silicon tapeouts.',
      skills: ['RISC-V', 'Chisel', 'OpenROAD', 'RTL', 'SIMD'],
      badge: 'Open Silicon Fellow',
    },
    {
      role: 'HBM4 & CXL Memory Architect',
      company: 'TierZero Memory Labs',
      headline: 'CXL 3.1 Pooled KV-Cache Fabrics & High-Bandwidth Stack Packaging',
      bio: 'Expanding effective GPU memory capacity 8x via cache-coherent CXL memory pooling with sub-200ns access latency.',
      skills: ['CXL', 'HBM4', 'CoWoS', 'Memory Controllers', 'FPGA'],
      badge: 'Memory Architect',
    },
    {
      role: 'Slurm & Kubernetes GPU Scheduler Lead',
      company: 'Orchestra HPC',
      headline: 'Topology-Aware Gang Scheduling & Heterogeneous Cluster Packing',
      bio: 'Maximizing fleet utilization across mixed H100, H200, and B200 clusters with automated health-check pre-flights.',
      skills: ['Slurm', 'Kubernetes', 'Go', 'DCGM', 'Prometheus'],
      badge: 'Cluster Lead',
    },
    {
      role: 'Triton & TVM Compiler Maintainer',
      company: 'TensorIR Labs',
      headline: 'Auto-Tuning Block Schedules & Hardware-Agnostic Kernel Synthesis',
      bio: 'Generating near-optimal fused kernels automatically across NVIDIA, AMD ROCm, and custom NPU targets.',
      skills: ['Triton', 'TVM', 'ROCm', 'LLVM', 'C++'],
      badge: 'Compiler Fellow',
    },
    {
      role: 'EDA & AI-Driven Floorplanning Lead',
      company: 'RouteOpt Silicon',
      headline: 'Reinforcement Learning Macro Placement & Timing Closure',
      bio: 'Shrinking 2nm chip tapeout cycles from months to weeks using graph-based congestion and IR-drop predictors.',
      skills: ['EDA', 'Physical Design', 'STA', 'Python', 'RL'],
      badge: 'Tapeout Strategist',
    },
    {
      role: 'Hardware Telemetry & SDC Diagnostics Lead',
      company: 'FleetGuard Compute',
      headline: 'Silent Data Corruption Detection & Predictive ECC Failure Analytics',
      bio: 'Catching subtle voltage-droop arithmetic flips before they poison multi-week foundation model training runs.',
      skills: ['ECC', 'Diagnostics', 'Linux Kernel', 'eBPF', 'HPC'],
      badge: 'Diagnostics Lead',
    },
    {
      role: 'Low-Precision Numerics Researcher',
      company: 'MicroFloat Research',
      headline: 'MXFP4 Block-Scaled Formats & Stochastic Rounding Hardware',
      bio: 'Co-designing IEEE microscaling number formats and training stability recipes for next-generation AI silicon.',
      skills: ['FP4/FP8', 'Numerical Analysis', 'PyTorch', 'Verilog', 'Quantization'],
      badge: 'Numerics Fellow',
    },
  ],
  space: [
    {
      role: 'Principal Astrodynamics Engineer',
      company: 'Cislunar Trajectory Labs',
      headline: 'Low-Energy Ballistic Transfers & Halo Orbit Station-Keeping',
      bio: 'Designing fuel-optimal three-body trajectories for lunar south-pole relay constellations and Lagrange-point observatories.',
      skills: ['Astrodynamics', 'GMAT', 'Three-Body Problem', 'C++', 'SPICE'],
      badge: 'Orbital Fellow',
    },
    {
      role: 'Exoplanet Transit Spectroscopist',
      company: 'DeepField Observatory Group',
      headline: 'JWST NIRSpec Atmospheric Retrieval & Biosignature Modeling',
      bio: 'Extracting water vapor, methane, and CO2 absorption lines from temperate rocky exoplanets orbiting M-dwarf stars.',
      skills: ['Spectroscopy', 'JWST', 'Bayesian Retrieval', 'Astropy', 'Python'],
      badge: 'Astrophysics Fellow',
    },
    {
      role: 'Cryogenic Methalox Propulsion Lead',
      company: 'Aether Launch Systems',
      headline: 'Full-Flow Staged Combustion & Zero-Boil-Off Orbital Depots',
      bio: 'Developing active cryocoolers and regenerative nozzle cooling channels for reusable deep-space transfer stages.',
      skills: ['Propulsion', 'Cryogenics', 'CFD', 'Turbomachinery', 'Thermal'],
      badge: 'Propulsion Lead',
    },
    {
      role: 'Optical Inter-Satellite Link Architect',
      company: 'Helios Space Optics',
      headline: '100 Gbps Free-Space Laser Comms & Precision Pointing Gimbals',
      bio: 'Engineering microradian beam acquisition systems that link lunar orbiters directly to terrestrial optical ground stations.',
      skills: ['Laser Comms', 'Adaptive Optics', 'Control Systems', 'FPGA', 'Photonics'],
      badge: 'Space Optics Lead',
    },
    {
      role: 'Planetary Rover Autonomy Scientist',
      company: 'Meridian Surface Robotics',
      headline: 'Hazard-Aware Visual Odometry & Lava-Tube Cave Mapping',
      bio: 'Enabling autonomous navigation across shadowed lunar craters with radiation-hardened stereo vision processors.',
      skills: ['Visual Odometry', 'Flight Software', 'cFS', 'C', 'Lidar'],
      badge: 'Planetary Autonomy Lead',
    },
    {
      role: 'Deep-Sky Narrowband Astrophotographer',
      company: 'Atacama Dark Sky Collective',
      headline: 'Dual-Rig Sho-Palette Integration & Lucky Imaging Deconvolution',
      bio: 'Operating remote robotic observatories in Chile to capture 120-hour exposures of faint supernova remnants.',
      skills: ['PixInsight', 'Narrowband', 'Collimation', 'Adaptive Guiding', 'Optics'],
      badge: 'Observatory Laureate',
    },
    {
      role: 'Space Weather & Solar Physics Lead',
      company: 'CoronaWatch Institute',
      headline: 'Coronal Mass Ejection Forecasting & Satellite Drag Modeling',
      bio: 'Combining solar magnetograms with neural MHD surrogates to give constellation operators 48-hour geomagnetic storm alerts.',
      skills: ['Heliophysics', 'MHD', 'Space Weather', 'Python', 'Telemetry'],
      badge: 'Solar Physics Fellow',
    },
    {
      role: 'Radiation-Hardened Avionics Architect',
      company: 'RadShield Flight Systems',
      headline: 'Triple-Modular Redundant FPGAs & Single-Event Upset Mitigation',
      bio: 'Qualifying fault-tolerant flight computers for Jovian radiation belts and long-duration deep-space science payloads.',
      skills: ['Rad-Hard FPGA', 'VHDL', 'SpaceWire', 'Fault Tolerance', 'PCB'],
      badge: 'Avionics Architect',
    },
    {
      role: 'Closed-Loop Habitat Bioreactor Lead',
      company: 'Orbital Biosphere Lab',
      headline: 'Algal O2 Regeneration & Hydroponic Mars Greenhouse Telemetry',
      bio: 'Designing self-balancing life support ecosystems capable of recycling 98.5% of water and breathable atmosphere.',
      skills: ['ECLSS', 'Bioreactors', 'Sensors', 'Control Theory', 'Astrobiology'],
      badge: 'Habitat Systems Lead',
    },
    {
      role: 'Electric Hall-Thruster Plasma Physicist',
      company: 'IonDrive Aerospace',
      headline: 'Krypton & Iodine Magnetically Shielded Hall Thrusters',
      bio: 'Extending thruster channel lifetimes past 20,000 hours for multi-ton asteroid rendezvous cargo missions.',
      skills: ['Plasma Physics', 'Hall Thrusters', 'PIC Simulation', 'Vacuum Test', 'MATLAB'],
      badge: 'Plasma Propulsion Fellow',
    },
    {
      role: 'Orbital Debris Remediation Engineer',
      company: 'ClearOrbit Dynamics',
      headline: 'Autonomous Rendezvous Capture & Space Situational Awareness',
      bio: 'Tracking millimeter-scale LEO fragments via multi-static radar and designing de-orbit tugs for defunct satellites.',
      skills: ['SSA', 'Rendezvous GNC', 'Radar Processing', 'Kalman Filters', 'C++'],
      badge: 'Orbital Safety Lead',
    },
    {
      role: 'Lunar Regolith ISRU Metallurgist',
      company: 'Selene Resource Labs',
      headline: 'Molten Regolith Electrolysis & Sintered Lunar Landing Pads',
      bio: 'Extracting breathable oxygen and structural titanium-aluminum alloys directly from simulated Apollo highland soil.',
      skills: ['ISRU', 'Electrochemistry', 'Sintering', 'Materials Science', 'Thermal'],
      badge: 'ISRU Pioneer',
    },
    {
      role: 'Radio Interferometry & Pulsar Scientist',
      company: 'SKA Signal Consortium',
      headline: 'Pulsar Timing Arrays & Nanohertz Gravitational Wave Detection',
      bio: 'Correlating petabytes of radio telescope baseband streams to map supermassive black hole binary backgrounds.',
      skills: ['Radio Astronomy', 'VLBI', 'GPU DSP', 'Pulsars', 'Python'],
      badge: 'Radio Astronomy Fellow',
    },
    {
      role: 'Entry, Descent & Landing GNC Lead',
      company: 'Touchdown Aero Labs',
      headline: 'Supersonic Retropropulsion & Terrain-Relative Precision Landing',
      bio: 'Guiding heavy payloads onto boulder-strewn planetary plains within 15-meter landing ellipses.',
      skills: ['EDL', 'Convex Optimization', 'GNC', 'Aerothermodynamics', 'Simulink'],
      badge: 'EDL Architect',
    },
    {
      role: 'CubeSat Constellation Mission Director',
      company: 'MicroOrbital Collective',
      headline: 'Open-Source Ground Stations & Swarm Formation Flying',
      bio: 'Coordinating 24-satellite university Earth-observation swarms using autonomous differential-drag station keeping.',
      skills: ['CubeSats', 'SDR', 'Mission Ops', 'Formation Flying', 'Embedded C'],
      badge: 'Mission Director',
    },
    {
      role: 'Spacecraft Thermal Control Specialist',
      company: 'CryoOrbit Structures',
      headline: 'Deployable Loop Heat Pipes & Multi-Layer Insulation Design',
      bio: 'Keeping optical telescopes thermally stable within 0.05 Kelvin across extreme eclipse-to-sunlight transitions.',
      skills: ['Thermal Desktop', 'MLI', 'Heat Pipes', 'FEA', 'Cryogenics'],
      badge: 'Thermal Fellow',
    },
  ],
  robotics: [
    {
      role: 'Bipedal Locomotion Control Lead',
      company: 'Stride Dynamics Lab',
      headline: 'Whole-Body Model Predictive Control & Sim2Real RL Gaits',
      bio: 'Teaching full-scale humanoids to recover dynamically from icy slopes, uneven rubble, and unexpected external pushes.',
      skills: ['Whole-Body MPC', 'Isaac Lab', 'C++', 'MuJoCo', 'RL'],
      badge: 'Locomotion Fellow',
    },
    {
      role: 'Dexterous Tactile Manipulation Lead',
      company: 'GripSense Robotics',
      headline: 'Visuotactile Fingertip Skins & Diffusion Policy Fine Manipulation',
      bio: 'Combining high-resolution optical tactile arrays with action-chunking transformers for cable routing and delicate assembly.',
      skills: ['Tactile Sensing', 'Diffusion Policy', 'ROS 2', 'PyTorch', 'Kinematics'],
      badge: 'Manipulation Pioneer',
    },
    {
      role: 'Quasi-Direct Drive Actuator Designer',
      company: 'TorqueCraft Mechatronics',
      headline: 'High-Torque Cycloidal Gearboxes & Field-Oriented Motor Drives',
      bio: 'Designing backdrivable brushless actuators with integrated dual-encoder torque sensing at 4 kHz control loops.',
      skills: ['BLDC', 'FOC', 'SolidWorks', 'CAN-FD', 'Power Electronics'],
      badge: 'Actuator Architect',
    },
    {
      role: 'Visual-Inertial SLAM Architect',
      company: 'NavMesh Autonomy',
      headline: 'Event-Camera Odometry & Semantic 3D Scene Graphs in GPS-Denied Sites',
      bio: 'Delivering centimeter-accurate drift-free mapping inside subterranean tunnels, dense forests, and industrial plants.',
      skills: ['SLAM', 'Factor Graphs', 'GTSAM', 'C++', 'Event Cameras'],
      badge: 'SLAM Principal',
    },
    {
      role: 'Autonomous Drone Swarm Architect',
      company: 'AeroFlock Labs',
      headline: 'Decentralized Collision Avoidance & High-Speed Forest Flight',
      bio: 'Coordinating 30+ agile micro-UAVs for wildfire perimeter mapping using onboard neuromorphic obstacle avoidance.',
      skills: ['PX4', 'Trajectory Opt', 'Swarm Control', 'Embedded Rust', 'Lidar'],
      badge: 'Aerial Robotics Lead',
    },
    {
      role: 'Surgical Micro-Robotics Engineer',
      company: 'Aegis MedRobotics',
      headline: 'Sub-Millimeter Tendon-Driven Continuum Manipulators & Haptics',
      bio: 'Building tremor-canceling teleoperation interfaces with force-reflection feedback for minimally invasive neurosurgery.',
      skills: ['Continuum Robots', 'Haptics', 'Real-Time RTOS', 'IEC 62304', 'C++'],
      badge: 'MedRobotics Fellow',
    },
    {
      role: 'Embodied Vision-Language-Action Lead',
      company: 'Generalist Mind Labs',
      headline: 'Cross-Embodiment Foundation Policies & Zero-Shot Task Transfer',
      bio: 'Training generalist robot control models that generalize across quadrupeds, bimanual arms, and mobile manipulators.',
      skills: ['VLA Models', 'Imitation Learning', 'JAX', 'ROS 2', 'Teleop'],
      badge: 'Embodied AI Lead',
    },
    {
      role: 'Soft Robotics & Pneumatic Systems Lead',
      company: 'FlexMorph BioLabs',
      headline: 'Bio-Inspired Elastomer Grippers & Variable-Stiffness Actuation',
      bio: 'Crafting compliant soft actuators that safely handle fragile agricultural produce and marine specimens.',
      skills: ['Soft Robotics', 'FEA', 'Pneumatics', 'Materials', 'Control'],
      badge: 'Soft Robotics Pioneer',
    },
    {
      role: 'Marine AUV & Underwater Perception Lead',
      company: 'Abyssal Autonomy',
      headline: 'Sonar-Optical Fusion & Deep-Sea Inspection Vehicles',
      bio: 'Deploying tethered-free autonomous submersibles for subsea cable diagnostics and coral reef photogrammetry.',
      skills: ['AUV', 'Acoustic SLAM', 'Hydrodynamics', 'ROS 2', 'C++'],
      badge: 'Marine Autonomy Lead',
    },
    {
      role: 'Real-Time Embedded RTOS Architect',
      company: 'Deterministic Control Co',
      headline: 'Hard-Real-Time EtherCAT Buses & Lock-Free Control Loops',
      bio: 'Guaranteeing sub-20-microsecond jitter across 48-DoF humanoid joint controllers running PREEMPT_RT and Rust.',
      skills: ['EtherCAT', 'PREEMPT_RT', 'Rust', 'STM32', 'FPGA'],
      badge: 'Real-Time Systems Lead',
    },
    {
      role: 'Agricultural Field Robotics Lead',
      company: 'Verdant Harvest Robotics',
      headline: 'Laser Weeding Vision & All-Weather Autonomous Orchards',
      bio: 'Eliminating chemical herbicides through millimeter-precision plant recognition and rugged solar-electric rovers.',
      skills: ['Field Robotics', 'Computer Vision', 'RTK-GPS', 'ROS 2', 'Mechatronics'],
      badge: 'AgTech Robotics Lead',
    },
    {
      role: 'Physics Simulation & Digital Twin Lead',
      company: 'SimVerse Robotics',
      headline: 'Differentiable Contact Physics & Photorealistic Sensor Sim',
      bio: 'Closing the sim-to-real gap with GPU-accelerated soft-contact solvers and domain-randomized lidar/camera shaders.',
      skills: ['MuJoCo', 'Warp', 'USD', 'CUDA', 'Differentiable Physics'],
      badge: 'Sim2Real Architect',
    },
    {
      role: 'Quadruped Field Inspection Lead',
      company: 'TrailBot Industrial',
      headline: 'Autonomous Stair Climbing & Thermal Anomaly Inspection',
      bio: 'Shipping ruggedized four-legged inspection fleets that patrol offshore wind substations and remote bridges.',
      skills: ['Quadrupeds', 'Thermal Vision', 'Nav2', 'State Estimation', 'C++'],
      badge: 'Field Autonomy Lead',
    },
    {
      role: 'LiDAR & Radar Sensor Fusion Architect',
      company: 'Percepta Drive Systems',
      headline: '4D Imaging Radar & Solid-State LiDAR Occupancy Networks',
      bio: 'Maintaining reliable 3D object tracking in heavy snow, dust, and zero-visibility fog environments.',
      skills: ['4D Radar', 'LiDAR', 'Occupancy Nets', 'TensorRT', 'Sensor Calibration'],
      badge: 'Perception Fellow',
    },
    {
      role: 'Human-Robot Safety & ISO Standards Lead',
      company: 'SafeCollab Automation',
      headline: 'Speed-and-Separation Monitoring & Force-Limiting Skins',
      bio: 'Designing certifiable collaborative factory cells where human technicians and industrial arms work shoulder-to-shoulder.',
      skills: ['ISO 10218', 'Safety PLCs', 'Force Control', 'Collision Avoidance', 'Systems'],
      badge: 'Safety Fellow',
    },
    {
      role: 'Open-Source ROS 2 Middleware Maintainer',
      company: 'OpenRobotic Core',
      headline: 'Zero-Copy Shared-Memory DDS & Deterministic Bag Replay',
      bio: 'Maintaining core robotics communication libraries powering thousands of academic labs and autonomous startups.',
      skills: ['ROS 2', 'Zenoh', 'DDS', 'C++20', 'Linux'],
      badge: 'ROS 2 Core Steward',
    },
  ],
  physics: [
    {
      role: 'Topological Quantum Matter Physicist',
      company: 'Alpine CryoQuantum Institute',
      headline: 'Majorana Zero Modes & Braiding Protocols in Epitaxial Nanowires',
      bio: 'Probing non-Abelian anyonic excitations at 12 millikelvin to build intrinsically fault-tolerant quantum memories.',
      skills: ['Condensed Matter', 'Cryogenics', 'Quantum Transport', 'Julia', 'LaTeX'],
      badge: 'Quantum Matter Fellow',
    },
    {
      role: 'Quantum Error Correction Theorist',
      company: 'LatticeCode Research',
      headline: 'qLDPC Codes & Real-Time Neural Syndrome Decoders',
      bio: 'Slashing physical-to-logical qubit overhead 10x through high-rate bivariate bicycle codes and FPGA decoders.',
      skills: ['qLDPC', 'Surface Codes', 'Stim', 'FPGA', 'Quantum Info'],
      badge: 'QEC Laureate',
    },
    {
      role: 'Neutral-Atom Quantum Hardware Lead',
      company: 'OpticalTweezer Labs',
      headline: 'Rydberg Entangling Gates & Dynamic 2D Atom Reconfiguration',
      bio: 'Operating 1,200-qubit strontium optical tweezer arrays with 99.6% two-qubit gate fidelity.',
      skills: ['Cold Atoms', 'Laser Cooling', 'Rydberg Gates', 'Optics', 'Python'],
      badge: 'Atomic Physics Lead',
    },
    {
      role: 'Magnetic Confinement Fusion Physicist',
      company: 'StellarCore Fusion',
      headline: 'Quasi-Symmetric Stellarator Coils & Plasma Disruption Control',
      bio: 'Optimizing 3D high-temperature superconducting magnets to sustain steady-state burning plasmas.',
      skills: ['Stellarators', 'MHD', 'HTS Magnets', 'Plasma Physics', 'Fortran/Julia'],
      badge: 'Fusion Fellow',
    },
    {
      role: 'Tensor Network & DMRG Computational Lead',
      company: 'EntangleSim Collective',
      headline: 'PEPS & Matrix Product States for Strongly Correlated Electrons',
      bio: 'Simulating high-Tc cuprate phase diagrams on GPU clusters with unprecedented bond-dimension precision.',
      skills: ['DMRG', 'Tensor Networks', 'ITensor', 'Julia', 'HPC'],
      badge: 'Many-Body Theorist',
    },
    {
      role: 'Superconducting Dilution Cryogenics Lead',
      company: 'SubKelvin Engineering',
      headline: 'Millikelvin Microwave Packaging & Quasiparticle Trap Design',
      bio: 'Eliminating infrared stray photons and two-level-system defects to push transmon T1 coherence past 1 millisecond.',
      skills: ['Dilution Fridges', 'RF Engineering', 'Cryo-CMOS', 'HFSS', 'Qubits'],
      badge: 'Cryogenics Architect',
    },
    {
      role: 'Quantum Gravity & Holography Theorist',
      company: 'Perimeter Horizon Fellow',
      headline: 'AdS/CFT Entanglement Wedges & Black Hole Information Recovery',
      bio: 'Investigating quantum extremal surfaces and emergent spacetime geometry from boundary CFT operator algebras.',
      skills: ['AdS/CFT', 'QFT', 'Differential Geometry', 'Mathematica', 'Strings'],
      badge: 'Theoretical Fellow',
    },
    {
      role: 'Photonic Quantum Computing Architect',
      company: 'SqueezedLight Systems',
      headline: 'Cluster-State Fusion Networks & Integrated Silicon-Nitride Chips',
      bio: 'Building room-temperature fault-tolerant photonic processors using deterministic single-photon emitters.',
      skills: ['Quantum Optics', 'Integrated Photonics', 'SNSPDs', 'Linear Optics', 'Python'],
      badge: 'Quantum Optics Lead',
    },
    {
      role: 'High-Energy Collider Detector Physicist',
      company: 'Geneva Precision Detectors',
      headline: '4D Picosecond Silicon Tracking & Real-Time Trigger Algorithms',
      bio: 'Reconstructing rare Higgs self-coupling collisions at 40 MHz readout rates using low-latency FPGA neural triggers.',
      skills: ['Particle Physics', 'ROOT', 'HLS4ML', 'Detector R&D', 'C++'],
      badge: 'Collider Fellow',
    },
    {
      role: 'Quantum Chemistry & VQE Scientist',
      company: 'MolecuSpin Labs',
      headline: 'Fault-Tolerant Phase Estimation for Nitrogenase Catalysts',
      bio: 'Designing resource-efficient quantum circuits to model transition-metal catalysis for green ammonia synthesis.',
      skills: ['Quantum Chemistry', 'Qiskit', 'PennyLane', 'DFT', 'Tensor Hypercontraction'],
      badge: 'Quantum Chem Lead',
    },
    {
      role: 'Non-Equilibrium Statistical Physicist',
      company: 'ActiveMatter Dynamics Lab',
      headline: 'Stochastic Thermodynamics & Topological Active Fluids',
      bio: 'Deriving thermodynamic uncertainty relations governing biological molecular motors and chiral metamaterials.',
      skills: ['StatMech', 'Stochastic Calculus', 'Active Matter', 'Julia', 'PDEs'],
      badge: 'StatMech Fellow',
    },
    {
      role: 'Quantum Metrology & Atomic Clock Lead',
      company: 'ChronoLattice Standards',
      headline: 'Optical Lattice Clocks & Entanglement-Enhanced Gravimetry',
      bio: 'Achieving 10^-19 fractional frequency stability to map underground aquifers and test general relativity.',
      skills: ['Optical Clocks', 'Spin Squeezing', 'Laser Locking', 'Metrology', 'Optics'],
      badge: 'Metrology Laureate',
    },
    {
      role: 'Lattice QCD & Exascale Physics Lead',
      company: 'HadronCompute Lab',
      headline: 'Non-Perturbative Strong Force Simulations & Muon g-2 Precision',
      bio: 'Running hybrid Monte Carlo gauge-field ensembles on exascale supercomputers to test Standard Model anomalies.',
      skills: ['Lattice QCD', 'MPI', 'CUDA', 'C++', 'Monte Carlo'],
      badge: 'Computational Fellow',
    },
    {
      role: 'Acoustic & Electromagnetic Metamaterials Lead',
      company: 'WaveBend Research',
      headline: 'Non-Reciprocal Photonic Crystals & Sub-Wavelength Imaging',
      bio: 'Fabricating topological waveguides that route optical and acoustic waves around sharp bends with zero backscatter.',
      skills: ['Metamaterials', 'FDTD', 'COMSOL', 'Nanofabrication', 'Photonics'],
      badge: 'Metamaterials Pioneer',
    },
    {
      role: 'Trapped-Ion Quantum Networking Lead',
      company: 'IonLink Quantum',
      headline: 'Remote Ion-Photon Entanglement & Modular Quantum Repeaters',
      bio: 'Interconnecting separate vacuum-chamber ion traps over telecom fiber at high entanglement generation rates.',
      skills: ['Trapped Ions', 'Quantum Networks', 'Cavity QED', 'Optics', 'Control'],
      badge: 'Quantum Net Lead',
    },
    {
      role: 'Gravitational Wave Interferometry Physicist',
      company: 'CosmicStrain Observatory',
      headline: 'Frequency-Dependent Squeezed Light & Cryogenic Mirror Coatings',
      bio: 'Suppressing quantum shot noise and thermal coating fluctuations for third-generation gravitational wave detectors.',
      skills: ['Interferometry', 'Quantum Noise', 'Seismic Isolation', 'Control', 'Python'],
      badge: 'Interferometry Fellow',
    },
  ],
  gaming: [
    {
      role: 'Principal Rendering Engine Architect',
      company: 'Obsidian Frame Studios',
      headline: 'Hardware Raytraced Global Illumination & Meshlet Virtual Geometry',
      bio: 'Pushing 120 FPS path-traced open worlds in Vulkan and DX12 with zero shader-compilation stutter.',
      skills: ['Vulkan', 'DX12', 'HLSL', 'Ray Tracing', 'C++20'],
      badge: 'Graphics Architect',
    },
    {
      role: 'Competitive Rollback Netcode Architect',
      company: 'ZeroPing Interactive',
      headline: 'Deterministic Lockstep & Sub-Frame Rollback Networking',
      bio: 'Engineering crystal-clear cross-continent competitive multiplayer netcode with server-authoritative lag compensation.',
      skills: ['Rollback Netcode', 'UDP/QUIC', 'Rust', 'C++', 'Determinism'],
      badge: 'Netcode Grandmaster',
    },
    {
      role: 'Procedural World & Biome Tech Artist',
      company: 'TerraSynth Games',
      headline: 'Houdini Hydraulic Erosion & GPU-Driven Foliage Instancing',
      bio: 'Building artist-directable procedural terrain toolchains that populate 64 sq km worlds with bespoke landmarks.',
      skills: ['Houdini', 'Unreal Engine 5', 'PCG', 'GLSL', 'Python'],
      badge: 'Worldgen Artisan',
    },
    {
      role: 'AI Director & NPC Behavior Architect',
      company: 'LivingLore Interactive',
      headline: 'Utility AI, Goal-Oriented Action Planning & Reactive Squad Tactics',
      bio: 'Crafting emergent enemy squads and believable ecosystem simulations that adapt organically to player strategies.',
      skills: ['GOAP', 'Behavior Trees', 'NavMesh', 'C++', 'Game AI'],
      badge: 'Game AI Lead',
    },
    {
      role: 'Esports Biomechanics & Meta Analyst',
      company: 'Vanguard Pro Analytics',
      headline: 'Telemetry Replay Pipelines & Win-Probability Micro Models',
      bio: 'Decoding championship tactical rotations and economy timings from frame-level competitive tournament feeds.',
      skills: ['Esports Analytics', 'Replay Parsing', 'Python', 'Data Viz', 'Tactics'],
      badge: 'Meta Strategist',
    },
    {
      role: 'Spatial XR & Haptic Interaction Lead',
      company: 'TactileRealm XR',
      headline: 'Foveated Eye-Tracked Rendering & Force-Feedback VR Physics',
      bio: 'Building full-body inverse kinematics and realistic two-handed physical interactions for standalone XR headsets.',
      skills: ['OpenXR', 'Physics IK', 'Unity', 'Shaders', 'Haptics'],
      badge: 'XR Systems Lead',
    },
    {
      role: 'Indie Engine & Bevy ECS Maintainer',
      company: 'Featherweight Games',
      headline: 'Archetypal Entity-Component-Systems & WebGPU Browser Builds',
      bio: 'Shipping ultra-crisp 2D/3D stylized indie titles written in pure Rust with instant zero-install browser playtests.',
      skills: ['Rust', 'Bevy', 'ECS', 'WebGPU', 'WGSL'],
      badge: 'ECS Maintainer',
    },
    {
      role: 'Character Animation & Motion Matching Lead',
      company: 'KineticRig Interactive',
      headline: 'Learned Motion Matching & Procedural Ragdoll Blending',
      bio: 'Delivering silky-smooth character responsiveness without sacrificing natural weight, momentum, or foot-planting.',
      skills: ['Motion Matching', 'IK Solvers', 'C++', 'Animation Graphs', 'Mocap'],
      badge: 'Animation Tech Lead',
    },
    {
      role: 'Audio Middleware & Interactive Music Dev',
      company: 'PulseStage Audio',
      headline: 'Wwise Dynamic Stems & Real-Time Acoustic Occlusion Raytracing',
      bio: 'Making combat arenas breathe with geometry-aware reverb propagation and adaptive orchestral combat transitions.',
      skills: ['Wwise', 'FMOD', 'C++', 'Spatial Audio', 'DSP'],
      badge: 'Game Audio Lead',
    },
    {
      role: 'Combat Feel & Gameplay Systems Designer',
      company: 'IronParry Studios',
      headline: 'Frame-Data Tuning, Hitstop Curves & Input Buffering Craft',
      bio: 'Obsessing over the 16-millisecond feel of dodge cancels, parry windows, and camera recoil across action RPGs.',
      skills: ['Combat Design', 'Frame Data', 'Unreal C++', 'Prototyping', 'Balance'],
      badge: 'Gameplay Craft Lead',
    },
    {
      role: 'Anti-Cheat & Competitive Integrity Lead',
      company: 'FairPlay Mesh',
      headline: 'Server-Side Kinematic Validation & Behavioral Anomaly Models',
      bio: 'Protecting ranked ladders from aimbots and packet manipulation without invasive client performance overhead.',
      skills: ['Anti-Cheat', 'Security', 'Telemetry', 'C++', 'ML Detection'],
      badge: 'Integrity Architect',
    },
    {
      role: 'Real-Time Fluid & Destruction Engineer',
      company: 'VortexPhys Interactive',
      headline: 'GPU Position-Based Dynamics & Fracturable Voxel Environments',
      bio: 'Simulating interactive smoke, water splashes, and collapsing masonry at steady 60+ FPS on mid-range GPUs.',
      skills: ['Compute Shaders', 'XPBD', 'Voxels', 'HLSL', 'Physics'],
      badge: 'Physics Tech Lead',
    },
    {
      role: 'Narrative Systems & Branching State Lead',
      company: 'StoryGraph Games',
      headline: 'Reactive World-State Databases & Ink Dialogue Compilers',
      bio: 'Designing choice-and-consequence RPG systems that remember thousands of subtle player decisions cleanly.',
      skills: ['Ink', 'Narrative Systems', 'Lua', 'State Machines', 'Design'],
      badge: 'Narrative Architect',
    },
    {
      role: 'Stylized NPR Shader & Lighting Artist',
      company: 'ChromaBrush Interactive',
      headline: 'Painterly Kuwahara Post-Processing & Hand-Crafted Cel Lighting',
      bio: 'Blending hand-painted gouache aesthetics with dynamic time-of-day volumetric lighting in real-time engines.',
      skills: ['NPR Shaders', 'HLSL', 'Color Theory', 'Blender', 'Lighting'],
      badge: 'Shader Artisan',
    },
    {
      role: 'Handheld & Steam Deck Optimization Lead',
      company: 'PortableFrame Labs',
      headline: 'Low-Wattage Frame Pacing, FSR/XeSS Integration & Memory Budgets',
      bio: 'Tuning AAA engines to run smoothly at 12W TDP with crisp battery-friendly frame pacing and legible handheld UI.',
      skills: ['Profiling', 'RenderDoc', 'Memory Opt', 'Vulkan', 'UI Scaling'],
      badge: 'Perf Specialist',
    },
    {
      role: 'Modding SDK & Scripting Runtime Lead',
      company: 'SandboxCore Interactive',
      headline: 'Sandboxed WebAssembly Mod Runtimes & Hot-Reload Asset Pipelines',
      bio: 'Empowering player communities to ship full total-conversion mods safely across PC and console platforms.',
      skills: ['WASM', 'LuaJIT', 'Asset Pipelines', 'C++', 'Developer Tools'],
      badge: 'Modding Architect',
    },
  ],
  travel: [
    {
      role: 'High-Altitude Alpine Route Cartographer',
      company: 'AlpineTopo Expedition Guild',
      headline: 'Glacier Crevasse Mapping & Off-Trail High-Route GPX Systems',
      bio: 'Authoring open-source topographic route guides across the Dolomites, Wind River Range, and Peruvian Cordillera Blanca.',
      skills: ['GIS Cartography', 'CalTopo', 'Glacier Travel', 'Alpinism', 'GPS'],
      badge: 'Alpine Cartographer',
    },
    {
      role: 'Ultralight Backcountry Gear Engineer',
      company: 'Dyneema Trail Lab',
      headline: 'Sub-3.8kg Four-Season Pack Systems & Wind-Tunnel Tarp Geometry',
      bio: 'Prototyping ultra-durable DCF shelters and condensation-managed quilts tested over 12,000 miles of thru-hiking.',
      skills: ['Ultralight Gear', 'Textiles', 'CAD', 'Thru-Hiking', 'Testing'],
      badge: 'Ultralight Pioneer',
    },
    {
      role: 'Avalanche Forecaster & Snowpack Scientist',
      company: 'Nordic Snow Safety Institute',
      headline: 'Persistent Slab Stratigraphy & Backcountry Risk Decision Tools',
      bio: 'Combining snow-pit crystal profiling with satellite SAR data to keep ski-mountaineering teams safe in winter terrain.',
      skills: ['Avalanche Science', 'Ski Mountaineering', 'Meteorology', 'Rescue', 'GIS'],
      badge: 'Snowpack Fellow',
    },
    {
      role: 'Wilderness Documentary Photographer',
      company: 'Horizon Field Collective',
      headline: 'High-Altitude Dawn Alpenglow & Multi-Day Polar Expeditions',
      bio: 'Capturing conservation stories across Patagonia, Svalbard, and the Karakoram with weather-sealed medium-format rigs.',
      skills: ['Landscape Photo', 'Expedition Logistics', 'Color Science', 'Drones', 'Storytelling'],
      badge: 'Field Photographer',
    },
    {
      role: 'Endurance Fastpacking & Trail Athlete',
      company: 'RidgeLine Endurance',
      headline: 'Supported & Self-Supported FKT Logistics & High-Altitude Nutrition',
      bio: 'Linking iconic mountain traverses like the Tour du Mont Blanc and Wonderland Trail with minimalist fastpacking setups.',
      skills: ['Fastpacking', 'Altitude Physiology', 'Navigation', 'Nutrition', 'Trail Running'],
      badge: 'Ridge Endurance Lead',
    },
    {
      role: 'Bikepacking & Transcontinental Scout',
      company: 'GravelAtlas Collective',
      headline: 'Remote Andean & Silk Road Unpaved Route Scouting',
      bio: 'Mapping multi-week self-supported gravel routes with verified water caches, mountain pass openings, and resupply notes.',
      skills: ['Bikepacking', 'Route Scouting', 'Mechanics', 'GPX', 'Wilderness'],
      badge: 'Overland Scout',
    },
    {
      role: 'Wilderness Medicine & Mountain Rescue Lead',
      company: 'SummitMed Search & Rescue',
      headline: 'High-Altitude Pulmonary Protocols & Remote Satellite Triage',
      bio: 'Training backcountry expedition leaders in hypothermia management, improvised splinting, and technical rope rescue.',
      skills: ['WFR / WEMT', 'High-Altitude Med', 'Rope Rescue', 'Garmin inReach', 'Safety'],
      badge: 'Mountain Med Lead',
    },
    {
      role: 'Conservation Biologist & Trail Steward',
      company: 'Alpine Watershed Trust',
      headline: 'Fragile Tundra Restoration & Leave-No-Trace Wildlife Corridors',
      bio: 'Partnering with hiker networks to log alpine flora shifts and maintain sustainable erosion-resistant switchbacks.',
      skills: ['Alpine Ecology', 'Leave No Trace', 'Trail Building', 'Field Science', 'GIS'],
      badge: 'Stewardship Fellow',
    },
    {
      role: 'Sea Kayaking & Fjord Expedition Guide',
      company: 'TideLine Nordic Expeditions',
      headline: 'Tidal Current Navigation & Arctic Archipelago Crossings',
      bio: 'Leading multi-week coastal paddles through Lofoten, Haida Gwaii, and Chilean fjords with tidal chart precision.',
      skills: ['Sea Kayaking', 'Marine Navigation', 'Tidal Charts', 'Cold Water', 'Camping'],
      badge: 'Coastal Explorer',
    },
    {
      role: 'Desert Canyon & Packrafting Navigator',
      company: 'RedRock Wilderness Lab',
      headline: 'Slot Canyon Technical Rigging & Ultralight River Packrafting',
      bio: 'Combining desert backpacking with packraft river exits across Utah, Arizona, and the Brooks Range.',
      skills: ['Packrafting', 'Canyoneering', 'Swiftwater', 'Desert Water', 'Anchor Rigging'],
      badge: 'Canyon Navigator',
    },
    {
      role: 'Mountain Meteorology & Microclimate Analyst',
      company: 'RidgeCast Weather',
      headline: 'Orographic Storm Forecasting & High-Pass Wind Modeling',
      bio: 'Translating high-resolution atmospheric models into clear summit weather windows for alpine climbers.',
      skills: ['Meteorology', 'WRF Models', 'Barometry', 'Cloud Reading', 'Safety'],
      badge: 'Weather Strategist',
    },
    {
      role: 'Off-Grid Solar & Satellite Comms Specialist',
      company: 'NomadGrid Field Tech',
      headline: 'Ultralight Solar Charging & Low-Power Mesh LoRa Trail Trackers',
      bio: 'Keeping remote research expeditions connected via compact satellite beacons and sub-200g foldable solar arrays.',
      skills: ['LoRa Mesh', 'SatCom', 'Off-Grid Power', 'LiFePO4', 'Telemetry'],
      badge: 'Field Comms Lead',
    },
    {
      role: 'Cultural Heritage & Silk Road Historian',
      company: 'Caravan Routes Archive',
      headline: 'Ancient Mountain Trade Passes & Local Community Homestays',
      bio: 'Documenting centuries-old shepherd trails and supporting community-owned mountain refuges across Central Asia.',
      skills: ['Cultural Trails', 'Ethnography', 'Archival Maps', 'Languages', 'Writing'],
      badge: 'Heritage Explorer',
    },
    {
      role: 'Backcountry Culinary & Dehydration Chef',
      company: 'TrailTable Provisions',
      headline: 'High-Calorie Cold-Soak & Freeze-Dried Alpine Meal Design',
      bio: 'Crafting lightweight 5,000-kcal/day expedition menus using gourmet freeze-dried ingredients and zero stove waste.',
      skills: ['Trail Nutrition', 'Dehydration', 'Stove Efficiency', 'Food Science', 'Logistics'],
      badge: 'Expedition Chef',
    },
    {
      role: 'Volcanic & Geothermal Trek Specialist',
      company: 'Caldera Expeditions',
      headline: 'Icelandic Highlands, Kamchatka & Rift Valley Field Routes',
      bio: 'Guiding geology enthusiasts across active lava fields, glacial rivers, and remote geothermal plateaus.',
      skills: ['Volcanology', 'River Crossings', 'Expedition Safety', 'Geology', 'Mapping'],
      badge: 'Geotrek Lead',
    },
    {
      role: 'Nocturnal Dark-Sky & Aurora Scout',
      company: 'Borealis Trail Network',
      headline: 'Bortle-1 Backcountry Camps & Geomagnetic Substorm Chasing',
      bio: 'Curating pristine dark-sky trekking itineraries timed to lunar cycles and peak auroral oval activity.',
      skills: ['Dark-Sky Sites', 'Aurora Forecasting', 'Night Trekking', 'Astrophoto', 'Camping'],
      badge: 'Dark-Sky Scout',
    },
  ],
  music: [
    {
      role: 'Principal Audio DSP & Plugin Architect',
      company: 'ResonanceDSP Labs',
      headline: 'Zero-Delay Feedback Analog Filters & SIMD C++ Audio Engines',
      bio: 'Modeling vintage ladder filters, bucket-brigade delays, and tape hysteresis at 192 kHz with ultra-low CPU load.',
      skills: ['JUCE', 'C++ DSP', 'ZDF Filters', 'SIMD', 'VST3/CLAP'],
      badge: 'DSP Architect',
    },
    {
      role: 'Eurorack Modular Synth Designer',
      company: 'PatchMatrix Instruments',
      headline: 'West-Coast Wavefolders, Buchla-Inspired Sequencers & Analog VCOs',
      bio: 'Designing boutique hardware synth modules and generative polyrhythmic patch systems for live touring artists.',
      skills: ['Eurorack', 'Analog PCB', 'Wavefolding', 'Modular Patching', 'Hardware'],
      badge: 'Modular Craftsman',
    },
    {
      role: 'Spatial Dolby Atmos & Binaural Mixer',
      company: 'Aether Mastering Studio',
      headline: '7.1.4 Immersive Object Mixing & Head-Tracked Binaural Renders',
      bio: 'Translating intricate acoustic and electronic records into breathtaking three-dimensional soundfields.',
      skills: ['Dolby Atmos', 'Binaural HRTF', 'Mastering', 'Pro Tools', 'Acoustics'],
      badge: 'Mastering Laureate',
    },
    {
      role: 'Film Score & Hybrid Orchestral Composer',
      company: 'Cadenza Scoring House',
      headline: 'Chamber Strings, Prepared Piano & Analog Brass Soundscapes',
      bio: 'Composing emotionally resonant scores blending live 40-piece ensembles with custom granular synth textures.',
      skills: ['Orchestration', 'Cubase', 'Kontakt', 'Scoring', 'Conducting'],
      badge: 'Composer Fellow',
    },
    {
      role: 'Generative Algorithmic Audio Coder',
      company: 'TidalWave LiveCode',
      headline: 'SuperCollider Synthesis, Live-Coded Polyrhythms & WebAudio',
      bio: 'Performing live-coded audiovisual sets where mathematical attractors sculpt evolving timbres in real time.',
      skills: ['SuperCollider', 'Max/MSP', 'WebAudio', 'TidalCycles', 'Rust'],
      badge: 'LiveCode Artist',
    },
    {
      role: 'Field Recording & Foley Texture Artist',
      company: 'SonicAtlas Archive',
      headline: 'Hydrophone, Contact-Mic & Ambisonic Wilderness Capture',
      bio: 'Building ultra-clean 32-bit float acoustic libraries from glacial creaks, urban resonance, and rare instruments.',
      skills: ['Ambisonics', 'Field Recording', 'Foley', 'iZotope RX', 'Sound Design'],
      badge: 'Sonic Archivist',
    },
    {
      role: 'Studio Acoustics & Monitor Calibration Lead',
      company: 'NullMode Acoustics',
      headline: 'Helmholtz Bass Traps, Diffusion Arrays & Room Mode Correction',
      bio: 'Designing reference mastering rooms with flat ±1.5 dB low-end translation down to 24 Hz.',
      skills: ['Room Acoustics', 'REW', 'Diffusers', 'Monitor Tuning', 'Physics'],
      badge: 'Acoustics Fellow',
    },
    {
      role: 'Melodic Techno & Live Hardware Producer',
      company: 'KlangWerk Berlin',
      headline: 'Hardware Sequenced Live Sets & Analog Sub-Bass Translation',
      bio: 'Sculpting hypnotic club arrangements on Elektron boxes, Prophet polysynths, and custom tape saturation chains.',
      skills: ['Ableton Live', 'Hardware Live', 'Sound Design', 'Mixing', 'Analog'],
      badge: 'Live Producer',
    },
    {
      role: 'Neural Audio & Differentiable Synth Scientist',
      company: 'HarmonicTensor Labs',
      headline: 'DDSP Timbre Transfer & Real-Time Neural Amp Modeling',
      bio: 'Bridging classical signal processing with lightweight neural networks for expressive zero-latency instrument plugins.',
      skills: ['DDSP', 'PyTorch Audio', 'C++', 'ONNX Runtime', 'Psychoacoustics'],
      badge: 'Neural Audio Lead',
    },
    {
      role: 'Tube Preamp & Microphone Circuit Artisan',
      company: 'ValveCraft Audio',
      headline: 'Hand-Wound Output Transformers & Large-Diaphragm Condenser Capsules',
      bio: 'Restoring classic studio consoles and building discrete Class-A preamps prized for lush harmonic saturation.',
      skills: ['Tube Circuits', 'Transformers', 'Mic Capsules', 'Soldering', 'Audio Electronics'],
      badge: 'Hardware Artisan',
    },
    {
      role: 'Jazz-Fusion & Polyrhythmic Percussionist',
      company: 'Syncopate Collective',
      headline: 'Odd-Meter Groove Architecture & Hybrid Acoustic-Electronic Kits',
      bio: 'Recording micro-timed drum breaks and acoustic percussion packs for boundary-pushing electronic producers.',
      skills: ['Percussion', 'Polyrhythms', 'Drum Miking', 'Ableton', 'Arrangement'],
      badge: 'Rhythm Architect',
    },
    {
      role: 'Ambient Tape Loop & Microsound Artist',
      company: 'ReelDrift Editions',
      headline: 'Quarter-Inch Reel-to-Reel Loops & Granular Microsound Landscapes',
      bio: 'Crafting meditative long-form sound installations from physically spliced magnetic tape and spring reverbs.',
      skills: ['Tape Loops', 'Granular', 'Reverb Design', 'Installations', 'Modular'],
      badge: 'Soundscape Artist',
    },
    {
      role: 'Vocal Production & Harmony Arranger',
      company: 'VelvetTrack Studios',
      headline: 'Intimate Vocal Chains, Formant Sculpting & Choir Layering',
      bio: 'Elevating indie and electronic vocal performances with transparent optical compression and lush stereo stacks.',
      skills: ['Vocal Tracking', 'Melodyne', 'Compression', 'Harmony', 'Mixing'],
      badge: 'Vocal Producer',
    },
    {
      role: 'Breakbeat & Experimental Rhythm Designer',
      company: 'TransientLab UK',
      headline: 'Micro-Sliced Amen Choreography & Sub-Harmonic Bass Design',
      bio: 'Pushing jungle, IDM, and UK bass sound design with surgical transient shaping and FM reese architecture.',
      skills: ['FM Synthesis', 'Break Chopping', 'Bitwig', 'Transient Shaping', 'Sub-Bass'],
      badge: 'Bass Architect',
    },
    {
      role: 'Interactive Spatial Exhibition Sound Lead',
      company: 'Resonant Spaces Studio',
      headline: 'Multi-Channel 32-Speaker Wave Field Synthesis Installations',
      bio: 'Composing site-specific architectural soundscapes for museums and architectural pavilions worldwide.',
      skills: ['Wave Field Synthesis', 'Max/MSP', 'Dante', 'Spatial Audio', 'OSC'],
      badge: 'Spatial Composer',
    },
    {
      role: 'Vinyl Cutting & Analog Mastering Engineer',
      company: 'GroovePrecision Mastering',
      headline: 'Neumann Lathe Lacquer Cutting & Dynamic Range Preservation',
      bio: 'Optimizing stereo bass coherence and high-frequency sibilance control for audiophile 180g vinyl pressings.',
      skills: ['Vinyl Mastering', 'Lathe Cutting', 'Mid/Side EQ', 'Analog Chain', 'LUFS'],
      badge: 'Vinyl Master',
    },
  ],
  art: [
    {
      role: 'Principal Procedural 3D & Geometry Artist',
      company: 'PrismForm Studio',
      headline: 'Blender Geometry Nodes, Signed Distance Fields & Photoreal Glass',
      bio: 'Crafting surreal architectural sculptures and refractive mineral worlds using purely mathematical node graphs.',
      skills: ['Blender', 'Geometry Nodes', 'Octane', 'Shaders', 'Lighting'],
      badge: '3D Visual Laureate',
    },
    {
      role: 'WebGPU & Creative Coding Technologist',
      company: 'ShaderCanvas Collective',
      headline: 'Real-Time 4D Raymarching, Fluid Sims & Interactive WebGL Art',
      bio: 'Building museum-grade generative installations that run smoothly at 60 FPS directly inside modern browsers.',
      skills: ['WebGPU', 'GLSL', 'Three.js', 'Creative Coding', 'Math Art'],
      badge: 'Creative Tech Lead',
    },
    {
      role: 'Concept Illustrator & Worldbuilding Director',
      company: 'Mythos Visual Lab',
      headline: 'Atmospheric Environmental Painting & Solarpunk Cityscapes',
      bio: 'Designing cohesive visual bibles, lighting keys, and architectural silhouettes for feature animation and sci-fi books.',
      skills: ['Concept Art', 'Procreate', 'Color Keys', 'Architecture', 'Composition'],
      badge: 'Visual Director',
    },
    {
      role: 'Kinetic Typography & Variable Font Designer',
      company: 'GlyphMotion Foundry',
      headline: 'Optical-Size Variable Typefaces & Expressive Editorial Grids',
      bio: 'Drawing multi-script geometric type families and spring-physics kinetic posters for cultural institutions.',
      skills: ['Type Design', 'Glyphs', 'Variable Fonts', 'Editorial', 'Motion'],
      badge: 'Type Fellow',
    },
    {
      role: 'Houdini Vellum & Cloth Simulation Artist',
      company: 'KineticMesh VFX',
      headline: 'Dynamic Silk, Botanical Growth & Micro-Particle Simulations',
      bio: 'Directing tactile digital couture and nature-inspired procedural animations with zero mesh interpenetration.',
      skills: ['Houdini', 'Vellum', 'Redshift', 'VEX', 'Compositing'],
      badge: 'FX Simulation Artist',
    },
    {
      role: 'Spatial Interface & Tactile Design Lead',
      company: 'Aura Interaction Studio',
      headline: 'Micro-Interaction Choreography, Glass Optics & Spatial UI',
      bio: 'Fusing Swiss typographic clarity with responsive spring mechanics for next-generation creative tools.',
      skills: ['Figma', 'Interaction Design', 'Design Systems', 'Prototyping', 'Motion'],
      badge: 'Interaction Fellow',
    },
    {
      role: 'Organic ZBrush Creature & Character Sculptor',
      company: 'FormaSculpt Collective',
      headline: 'Anatomical Micro-Detail, Subsurface Skin & Bioluminescent Forms',
      bio: 'Sculpting expressive 40M-poly collectible figurines and cinematic character maquettes from concept to render.',
      skills: ['ZBrush', 'Substance Painter', 'Mari', 'Anatomy', 'Lookdev'],
      badge: 'Lead Sculptor',
    },
    {
      role: 'Pen-Plotter & Algorithmic Printmaker',
      company: 'VectorInk Atelier',
      headline: 'Flow-Field Generative Drawings & Archival Fountain-Pen Editions',
      bio: 'Translating differential equations into crisp physical ink artworks plotted on heavy cotton rag paper.',
      skills: ['Generative Art', 'Rust/SVG', 'AxiDraw', 'Printmaking', 'Algorithms'],
      badge: 'Plotter Artisan',
    },
    {
      role: 'Real-Time Motion Graphics & Lottie Director',
      company: 'FrameCraft Motion',
      headline: 'Lightweight Vector Choreography & Expressive Brand Systems',
      bio: 'Designing silky 120Hz product animations and sub-10KB interactive vector iconography.',
      skills: ['After Effects', 'Rive', 'Lottie', 'SVG', 'Brand Motion'],
      badge: 'Motion Director',
    },
    {
      role: 'Architectural Visualization & Light Artist',
      company: 'NordicLumens Viz',
      headline: 'Physically Based Daylight Studies & Minimalist Brutalist Interiors',
      bio: 'Translating unbuilt timber-and-concrete architecture into poetic, hyper-real seasonal light narratives.',
      skills: ['Corona Render', 'Cinema 4D', 'Lighting', 'Architecture', 'Color Grading'],
      badge: 'ArchViz Fellow',
    },
    {
      role: 'Pixel Art & Retro Isometric Illustrator',
      company: 'SpriteForge Atelier',
      headline: 'Sub-Pixel Animation Craft & Atmospheric 16-Bit Dioramas',
      bio: 'Hand-pixelling intricate isometric towns and fluid frame-by-frame combat animations with tight palettes.',
      skills: ['Aseprite', 'Pixel Art', 'Palette Design', 'Animation', 'Tilesets'],
      badge: 'Pixel Artisan',
    },
    {
      role: 'Analog-to-Digital Collage & Zine Artist',
      company: 'RisoPulse Press',
      headline: 'Risograph Soy-Ink Overprints & Tactile Editorial Illustration',
      bio: 'Combining physical paper textures, risograph halftones, and digital illustration for independent art monographs.',
      skills: ['Risograph', 'Illustration', 'Print Design', 'Halftones', 'Editorial'],
      badge: 'Print Illustrator',
    },
    {
      role: 'Volumetric Projection Mapping Designer',
      company: 'LuminaStage Studio',
      headline: 'TouchDesigner Live Visuals & Architectural Facade Mapping',
      bio: 'Transforming historic facades and concert stages into audio-reactive light sculptures.',
      skills: ['TouchDesigner', 'GLSL', 'Projection Mapping', 'Notch', 'Lighting'],
      badge: 'Light Sculptor',
    },
    {
      role: 'Procedural Material & Surface Lookdev Lead',
      company: 'TexelCraft Materials',
      headline: 'Photogrammetry Scanning & Physically Accurate PBR Libraries',
      bio: 'Authoring tileable procedural stone, oxidized brass, and woven linen materials in Substance Designer.',
      skills: ['Substance Designer', 'Photogrammetry', 'PBR', 'ACES Color', 'Lookdev'],
      badge: 'Material Artist',
    },
    {
      role: '3D Virtual Production & UE5 Environment Lead',
      company: 'HorizonStage Virtual',
      headline: 'LED Volume Real-Time Backdrops & Dynamic Sky Atmospheres',
      bio: 'Building camera-tracked Unreal Engine 5 environments that shoot seamlessly in-camera for indie cinema.',
      skills: ['Unreal Engine 5', 'ICVFX', 'Lumen', 'Virtual Camera', 'Lighting'],
      badge: 'Virtual Prod Lead',
    },
    {
      role: 'Interactive Data Sculpture & Cartographic Artist',
      company: 'FormData Studio',
      headline: 'Poetic Climate Data Visualizations & Tactile Information Graphics',
      bio: 'Turning ocean currents, migration paths, and urban rhythms into unforgettable visual narratives.',
      skills: ['D3.js', 'WebGL', 'Data Art', 'Information Design', 'Typography'],
      badge: 'Data Artist',
    },
  ],
  startups: [
    {
      role: 'Technical Co-Founder & CEO',
      company: 'LatticeFlow AI',
      headline: 'Developer Workflow Automation & Zero-to-One Seed Scaling',
      bio: 'Scaled an open-core engineering platform from weekend hackathon prototype to 42,000 weekly active developers.',
      skills: ['Zero-to-One', 'Product Strategy', 'DevTools', 'Fundraising', 'TypeScript'],
      badge: 'Founder Fellow',
    },
    {
      role: 'Deep-Tech Venture Partner',
      company: 'Catalyst Frontier Capital',
      headline: 'Pre-Seed Compute, Robotics & Industrial AI Backing',
      bio: 'Former systems founder investing first checks into technical teams solving unglamorous infrastructure bottlenecks.',
      skills: ['Seed Investing', 'GTM Strategy', 'Unit Economics', 'B2B Infra', 'Mentorship'],
      badge: 'Venture Partner',
    },
    {
      role: 'Founding Product & Design Architect',
      company: 'CraftLine Software',
      headline: 'Opinionated Local-First SaaS & High-Velocity Product Craft',
      bio: 'Obsessing over sub-50ms interactions, self-serve onboarding loops, and customer discovery interviews.',
      skills: ['Product Craft', 'Local-First', 'User Research', 'Design Systems', 'Growth'],
      badge: 'Product Architect',
    },
    {
      role: 'Founding CTO & Systems Builder',
      company: 'RelayStack Cloud',
      headline: 'Multi-Region Edge Databases & Zero-Ops Deployment Pipelines',
      bio: 'Building resilient developer infrastructure that handles 200K req/sec with a lean 6-person engineering core.',
      skills: ['Rust', 'Distributed DB', 'Infra', 'Hiring', 'Architecture'],
      badge: 'Founding CTO',
    },
    {
      role: 'PLG & Developer Ecosystem Lead',
      company: 'LaunchMesh Labs',
      headline: 'Open-Source Community Flywheels & Bottom-Up Enterprise Adoption',
      bio: 'Turning passionate open-source contributors and clear technical docs into predictable organic pipeline.',
      skills: ['PLG', 'DevRel', 'Open Source', 'Pricing', 'Analytics'],
      badge: 'Growth Strategist',
    },
    {
      role: 'AI Hardware Startup Founder',
      company: 'PocketSense Devices',
      headline: 'Supply-Chain DFM, Shenzhen Prototyping & Hardware Subscriptions',
      bio: 'Navigating EVT/DVT/PVT milestones to ship ambient edge-AI wearables with 62% gross hardware margins.',
      skills: ['Hardware DFM', 'Supply Chain', 'Firmware', 'Industrial Design', 'Operations'],
      badge: 'Hardware Founder',
    },
    {
      role: 'Serial Hackathon Winner & Rapid Prototyper',
      company: 'SprintZero Foundry',
      headline: '48-Hour Full-Stack MVPs & Live Demo Storytelling',
      bio: 'Winner of 9 international AI hackathons; helping early teams validate risky hypotheses in days rather than quarters.',
      skills: ['Rapid MVP', 'React', 'AI APIs', 'Pitching', 'UX'],
      badge: 'Hackathon Champion',
    },
    {
      role: 'Enterprise Security & SOC2 Readiness Founder',
      company: 'TrustGate Compliance',
      headline: 'Automated Security Questionnaires & Zero-Trust SaaS Readiness',
      bio: 'Helping seed-stage startups close Fortune 500 security reviews in two weeks instead of six months.',
      skills: ['Enterprise Sales', 'SOC2', 'Security', 'B2B SaaS', 'Compliance'],
      badge: 'Enterprise Founder',
    },
    {
      role: 'Fintech Rails & Treasury Infrastructure CEO',
      company: 'ClearLedger Systems',
      headline: 'Instant Cross-Border Settlement & Programmable B2B Billing',
      bio: 'Rebuilding multi-currency invoicing and real-time reconciliation for globally distributed software teams.',
      skills: ['Fintech', 'Payments', 'Ledgers', 'Compliance', 'API Design'],
      badge: 'Fintech Founder',
    },
    {
      role: 'Applied Bio-AI Startup Co-Founder',
      company: 'HelixCraft Therapeutics',
      headline: 'Wet-Lab Closed-Loop Automation & Protein Design Platforms',
      bio: 'Translating computational enzyme design from academic proof-of-concept into industrial biomanufacturing contracts.',
      skills: ['BioTech', 'Lab Automation', 'Partnerships', 'IP Strategy', 'ML'],
      badge: 'Bio-Founder',
    },
    {
      role: 'Bootstrapped Micro-SaaS Creator',
      company: 'QuietProfit Studio',
      headline: 'Calm Profitable Software, High-Margin Niches & Zero-VC Scaling',
      bio: 'Built a portfolio of three profitable developer utilities generating $1.4M ARR with a team of two.',
      skills: ['Bootstrapping', 'SEO', 'Stripe', 'Customer Support', 'Full-Stack'],
      badge: 'Indie Founder',
    },
    {
      role: 'AI Voice & Vertical SaaS Co-Founder',
      company: 'DispatchVox AI',
      headline: 'Real-Time Logistics Dispatch Automation & Field Ops Copilot',
      bio: 'Deploying voice-native workflow agents that automate freight coordination for mid-market fleets.',
      skills: ['Vertical AI', 'Voice Agents', 'Customer Success', 'Sales', 'Operations'],
      badge: 'Vertical AI Lead',
    },
    {
      role: 'Startup Legal & IP Architecture Advisor',
      company: 'FoundersCounsel Guild',
      headline: 'Clean Cap Tables, Open-Source Licensing & Defensive Patents',
      bio: 'Guiding technical founders through formation, SAFE rounds, and international IP protection without legal drag.',
      skills: ['Cap Tables', 'OSS Licensing', 'Patent Strategy', 'Governance', 'M&A'],
      badge: 'Founder Advisor',
    },
    {
      role: 'Global Accelerator Program Director',
      company: 'Orbit Foundry Accelerator',
      headline: 'Demo-Day Pitch Craft & Co-Founder Compatibility Matching',
      bio: 'Coached 140+ technical cohorts through narrative sharpening, early design partners, and seed raises.',
      skills: ['Pitch Decks', 'Cohort Ops', 'Mentorship', 'Storytelling', 'Networking'],
      badge: 'Accelerator Lead',
    },
    {
      role: 'Marketplace Liquidity & Network Effects Lead',
      company: 'GuildMarket Labs',
      headline: 'Cold-Start Supply Seeding & High-Trust Peer Matching',
      bio: 'Architecting curated two-sided talent marketplaces with sub-hour match latency and 94% repeat retention.',
      skills: ['Marketplaces', 'Liquidity', 'Matching Algos', 'Retention', 'SQL'],
      badge: 'Marketplace Architect',
    },
    {
      role: 'Design-Partner & First-10-Customers Strategist',
      company: 'SignalClose Advisory',
      headline: 'Founder-Led Enterprise Discovery & Pilot-to-Annual Conversion',
      bio: 'Helping engineering-heavy founding teams convert free design partnerships into repeatable six-figure contracts.',
      skills: ['Founder Sales', 'Discovery', 'Pricing Tiers', 'Pilots', 'CRM'],
      badge: 'GTM Fellow',
    },
  ],
  greentech: [
    {
      role: 'Solid-State Battery Electrochemist',
      company: 'NordCell Energy Labs',
      headline: 'Sulfide Solid Electrolytes & 500 Wh/kg Silicon-Anode Cells',
      bio: 'Eliminating dendrite formation in next-generation solid-state cells for regional electric aviation and grid storage.',
      skills: ['Electrochemistry', 'Solid-State', 'EIS', 'Materials', 'Cell Testing'],
      badge: 'Battery Pioneer',
    },
    {
      role: 'Virtual Power Plant & Grid AI Architect',
      company: 'GridPulse Renewables',
      headline: 'Distributed Battery Fleet Dispatch & Sub-Second Frequency Regulation',
      bio: 'Aggregating 180,000 residential solar-battery systems into responsive clean peaker plants.',
      skills: ['Grid Ops', 'VPP', 'Optimization', 'IEEE 2030.5', 'Python'],
      badge: 'Grid Architect',
    },
    {
      role: 'Direct Air Capture Process Engineer',
      company: 'AtmosCycle Carbon',
      headline: 'Low-Temperature Solid Sorbents & Waste-Heat Carbon Mineralization',
      bio: 'Cutting thermal energy requirements for modular carbon capture units to under 1.2 MWh per ton of CO2.',
      skills: ['Chemical Eng', 'DAC', 'Thermodynamics', 'Process Sim', 'MRV'],
      badge: 'Carbon Tech Lead',
    },
    {
      role: 'Geothermal Enhanced-Reservoir Engineer',
      company: 'TerraHeat Basalt',
      headline: 'Closed-Loop Deep Drilling & 24/7 Firm Clean Baseload Power',
      bio: 'Unlocking gigawatts of dispatchable zero-carbon geothermal electricity using precision directional drilling.',
      skills: ['Geothermal', 'Reservoir Modeling', 'Fiber Sensing', 'Drilling', 'Thermo'],
      badge: 'Geothermal Fellow',
    },
    {
      role: 'Satellite Forest & Watershed Auditor',
      company: 'CanopyWatch Earth',
      headline: 'SAR Biomass Verification & Biodiversity Acoustic Monitoring',
      bio: 'Delivering transparent, tamper-proof ecological audits for reforestation and mangrove restoration projects.',
      skills: ['Remote Sensing', 'SAR', 'Geospatial AI', 'Ecology', 'MRV'],
      badge: 'Earth Science Lead',
    },
    {
      role: 'Green Hydrogen Electrolyzer Lead',
      company: 'HydroSplit Industrial',
      headline: 'AEM Membrane Stacks & Zero-Carbon Direct-Reduced Steel',
      bio: 'Replacing platinum-group catalysts with earth-abundant alloys to halve green hydrogen production costs.',
      skills: ['Electrolyzers', 'Catalysis', 'Industrial Decarb', 'Membranes', 'CFD'],
      badge: 'Hydrogen Fellow',
    },
    {
      role: 'Regenerative Agrivoltaics Architect',
      company: 'SunHarvest Farms',
      headline: 'Dual-Use Solar Grazing, Soil Carbon & Precision Drip Telemetry',
      bio: 'Designing elevated bifacial solar canopies that reduce crop water evaporation by 30% while powering rural towns.',
      skills: ['Agrivoltaics', 'Soil Science', 'IoT Sensors', 'Hydrology', 'PV Design'],
      badge: 'Agrivoltaics Lead',
    },
    {
      role: 'Circular Urban Materials & Low-Carbon Cement Lead',
      company: 'LithoGreen Structures',
      headline: 'Calcined Clay Geopolymers & Mass-Timber Structural Systems',
      bio: 'Slashing embodied structural concrete emissions by 70% across municipal bridges and net-zero housing.',
      skills: ['Low-Carbon Cement', 'Mass Timber', 'LCA', 'Structural Eng', 'Circularity'],
      badge: 'Materials Fellow',
    },
    {
      role: 'Marine Kelp & Ocean Alkalinity Scientist',
      company: 'BlueCurrent Climate',
      headline: 'Offshore Macroalgae Biorefineries & Ocean pH Sensor Buoys',
      bio: 'Cultivating regenerative kelp farms that absorb excess coastal nitrogen while producing biodegradable bioplastics.',
      skills: ['Oceanography', 'Biopolymers', 'Marine Sensors', 'Ecology', 'MRV'],
      badge: 'Ocean Climate Lead',
    },
    {
      role: 'Climate Resilience & Humanitarian Microgrid Lead',
      company: 'BeaconSolar Relief',
      headline: 'Containerized Solar-Desalination Units for Disaster Response',
      bio: 'Deploying rapid-setup clean power and potable water micro-stations to coastal clinics within 48 hours of storms.',
      skills: ['Microgrids', 'Desalination', 'Field Ops', 'Humanitarian', 'Power Electronics'],
      badge: 'Resilience Fellow',
    },
    {
      role: 'Long-Duration Thermal Energy Storage Lead',
      company: 'EmberBrick Storage',
      headline: '1,500°C Refractory Thermal Batteries for Industrial Process Heat',
      bio: 'Converting cheap midday wind and solar surpluses into round-the-clock clean steam for food and chemical plants.',
      skills: ['Thermal Storage', 'Heat Transfer', 'Refractories', 'Industrial Heat', 'Controls'],
      badge: 'Thermal Storage Lead',
    },
    {
      role: 'Urban Heat-Island & Civic Cooling Planner',
      company: 'CoolCity Lab',
      headline: 'Reflective Cool Pavements, Urban Tree Canopies & District Cooling',
      bio: 'Partnering with city mayors to cut peak summer neighborhood temperatures by 4°C in vulnerable districts.',
      skills: ['Urban Planning', 'Microclimate', 'GIS', 'Civic Policy', 'Thermal Imaging'],
      badge: 'Urban Climate Lead',
    },
    {
      role: 'Climate Finance & Blended Infrastructure Partner',
      company: 'Verdant Catalyst Fund',
      headline: 'First-of-a-Kind Project Finance & Green Municipal Bonds',
      bio: 'Bridging the commercial valley-of-death for proven climate hardware plants across emerging economies.',
      skills: ['Project Finance', 'FOAK Plants', 'ESG', 'Underwriting', 'Policy'],
      badge: 'Climate Finance Lead',
    },
    {
      role: 'Electric Maritime & Foil Ferry Architect',
      company: 'AeroWake Marine',
      headline: 'Hydrofoiling Zero-Emission Commuter Ferries & Megawatt Charging',
      bio: 'Reducing harbor vessel energy drag by 75% using active submerged carbon-fiber hydrofoils.',
      skills: ['Naval Arch', 'Hydrofoils', 'Marine Batteries', 'Control Systems', 'Composites'],
      badge: 'Clean Maritime Lead',
    },
    {
      role: 'Grid-Forming Inverter Firmware Architect',
      company: 'SyncWave Power',
      headline: 'Virtual Synchronous Machines & 100%-Renewable Black-Start Grids',
      bio: 'Writing real-time inverter control firmware that stabilizes islanded grids without spinning fossil turbines.',
      skills: ['Power Electronics', 'Grid-Forming', 'DSP', 'SiC MOSFETs', 'Embedded C'],
      badge: 'Power Firmware Lead',
    },
    {
      role: 'Open Civic Climate Data & Education Director',
      company: 'EarthCommons Initiative',
      headline: 'Open Air-Quality Sensor Networks & Youth Climate Fellowships',
      bio: 'Equipping 600+ community schools with open-hardware environmental telemetry kits and local mentorship.',
      skills: ['Civic Tech', 'Open Hardware', 'Air Quality', 'Education', 'Community'],
      badge: 'Impact Educator',
    },
  ],
  cyber: [
    {
      role: 'Post-Quantum Cryptography Architect',
      company: 'LatticeVault Security',
      headline: 'ML-KEM / ML-DSA Hybrid Handshakes & Constant-Time Rust Crypto',
      bio: 'Migrating high-throughput TLS and messaging stacks to NIST post-quantum primitives with zero timing side channels.',
      skills: ['Post-Quantum', 'Rust', 'Constant-Time', 'TLS 1.3', 'Formal Proofs'],
      badge: 'Crypto Fellow',
    },
    {
      role: 'Zero-Knowledge Protocol Researcher',
      company: 'ProofMesh Labs',
      headline: 'Folding Schemes, Recursive SNARKs & Private Identity Attestations',
      bio: 'Proving complex state transitions in milliseconds on mobile browsers without revealing underlying user data.',
      skills: ['ZK-SNARKs', 'Halo2', 'Circom', 'Rust', 'Cryptography'],
      badge: 'ZK Architect',
    },
    {
      role: 'Hardware Enclave & Silicon Security Lead',
      company: 'RootOfTrust Silicon',
      headline: 'Side-Channel Power Analysis & Confidential Compute Attestation',
      bio: 'Hardening RISC-V secure elements against electromagnetic fault injection and cold-boot memory extraction.',
      skills: ['TEE', 'Side-Channel', 'Hardware Security', 'FPGA', 'Firmware'],
      badge: 'Hardware Sec Lead',
    },
    {
      role: 'Kernel Exploitation & Fuzzing Researcher',
      company: 'SyscallAudit Collective',
      headline: 'Coverage-Guided Kernel Fuzzers & Memory-Safe Driver Rewrites',
      bio: 'Uncovering deep hypervisor and eBPF verifier vulnerabilities before adversaries can weaponize them.',
      skills: ['Fuzzing', 'Linux Kernel', 'eBPF', 'Reverse Eng', 'Rust'],
      badge: 'Kernel Sec Fellow',
    },
    {
      role: 'Formal Verification & TLA+ Specialist',
      company: 'AxiomVerify Systems',
      headline: 'Machine-Checked Consensus Proofs & Smart-Protocol Invariants',
      bio: 'Mathematically proving liveness and safety guarantees for distributed key-management and payment protocols.',
      skills: ['TLA+', 'Coq', 'Lean 4', 'Protocol Design', 'Distributed Sys'],
      badge: 'Verification Laureate',
    },
    {
      role: 'AI Red-Teaming & Adversarial ML Lead',
      company: 'ShieldPrompt Labs',
      headline: 'Prompt-Injection Defenses, Agent Sandboxing & Weight Exfiltration',
      bio: 'Stress-testing enterprise agent deployments against indirect injection and privilege escalation attacks.',
      skills: ['AI Security', 'Red Teaming', 'Sandboxing', 'Python', 'Threat Modeling'],
      badge: 'AI Sec Lead',
    },
    {
      role: 'Supply-Chain & Reproducible Builds Lead',
      company: 'SigStore Provenance Guild',
      headline: 'SLSA Level-4 Build Attestations & Hermetic Dependency Auditing',
      bio: 'Ensuring every production binary is cryptographically traceable to audited, reproducible source commits.',
      skills: ['SLSA', 'Nix', 'Sigstore', 'SBOM', 'Go'],
      badge: 'Supply Chain Lead',
    },
    {
      role: 'End-to-End Encrypted Messaging Architect',
      company: 'CipherRelay Core',
      headline: 'MLS Group Ratcheting & Metadata-Resistant Onion Routing',
      bio: 'Scaling post-compromise forward secrecy cleanly to 5,000-member encrypted community channels.',
      skills: ['MLS', 'Double Ratchet', 'Cryptography', 'Rust', 'Networking'],
      badge: 'E2EE Architect',
    },
    {
      role: 'Cloud-Native Zero-Trust Network Lead',
      company: 'MeshGuard Infra',
      headline: 'SPIFFE/SPIRE Workload Identities & WireGuard Kernel Meshes',
      bio: 'Replacing fragile VPN perimeters with short-lived cryptographic workload certificates across multi-cloud fleets.',
      skills: ['SPIFFE', 'WireGuard', 'eBPF', 'Kubernetes', 'Zero Trust'],
      badge: 'Zero-Trust Lead',
    },
    {
      role: 'Incident Response & Threat Intelligence Lead',
      company: 'SignalWatch CERT',
      headline: 'Memory Forensics, Rapid Containment & Adversary Emulation',
      bio: 'Leading calm, surgical incident investigations and publishing open detection rules for critical zero-days.',
      skills: ['DFIR', 'YARA', 'Memory Forensics', 'Threat Intel', 'Detection'],
      badge: 'DFIR Principal',
    },
    {
      role: 'Browser Engine & WASM Sandbox Auditor',
      company: 'IsolateCore Security',
      headline: 'JIT Compiler Hardening & Site-Isolation Memory Boundaries',
      bio: 'Hunting subtle type-confusion bugs in JavaScript and WebAssembly runtimes to protect billions of endpoints.',
      skills: ['V8/WASM', 'C++', 'Sandboxing', 'Fuzzing', 'Exploit Mitigations'],
      badge: 'Sandbox Auditor',
    },
    {
      role: 'Passkeys & FIDO2 Biometric Standards Lead',
      company: 'AuthKey Alliance',
      headline: 'Phishing-Resistant WebAuthn & Hardware-Backed Device Sync',
      bio: 'Eliminating password reuse across consumer and enterprise platforms through seamless hardware passkeys.',
      skills: ['WebAuthn', 'FIDO2', 'CTAP2', 'OAuth', 'Identity'],
      badge: 'Identity Fellow',
    },
    {
      role: 'OT & Critical Infrastructure Defender',
      company: 'GridShield Industrial',
      headline: 'Substation Protocol Monitoring & Air-Gapped Telemetry Diodes',
      bio: 'Protecting municipal water plants and renewable power grids from nation-state industrial intrusions.',
      skills: ['ICS/SCADA', 'Modbus/DNP3', 'Network Taps', 'Hardening', 'Security'],
      badge: 'Critical Infra Lead',
    },
    {
      role: 'Privacy-Preserving Analytics Engineer',
      company: 'ObliviousData Labs',
      headline: 'Multi-Party Computation & Private Set Intersection at Scale',
      bio: 'Allowing organizations to compute joint fraud intelligence without ever exposing raw customer tables.',
      skills: ['MPC', 'PSI', 'Rust', 'Cryptography', 'Privacy Eng'],
      badge: 'Privacy Architect',
    },
    {
      role: 'Open-Source Security Maintainer',
      company: 'MemorySafe Foundation',
      headline: 'C-to-Rust Memory Safety Migrations & Automated Audit Tooling',
      bio: 'Rewriting legacy network parsers in memory-safe Rust while maintaining drop-in ABI compatibility.',
      skills: ['Rust', 'C ABI', 'Static Analysis', 'Open Source', 'Auditing'],
      badge: 'Memory-Safe Fellow',
    },
    {
      role: 'Satellite & RF Protocol Security Researcher',
      company: 'OrbitSec Labs',
      headline: 'Authenticated Telemetry Uplinks & GNSS Spoofing Defenses',
      bio: 'Auditing commercial satellite ground stations and building multi-constellation anti-jamming receivers.',
      skills: ['SDR', 'RF Security', 'GNSS', 'Crypto', 'Embedded'],
      badge: 'RF Security Lead',
    },
  ],
  chess: [
    {
      role: 'International Grandmaster & Opening Theorist',
      company: 'Nordic Chess Academy',
      headline: 'Sharp Sicilian Najdorf Structures & Deep Correspondence Novelties',
      bio: 'Author of three acclaimed repertoire monographs blending classical positional mastery with modern neural engine prep.',
      skills: ['Opening Theory', 'Endgames', 'Calculation', 'Coaching', 'Analysis'],
      badge: 'Grandmaster',
    },
    {
      role: 'NNUE & Chess Engine Search Architect',
      company: 'Bitboard Labs',
      headline: 'SIMD-Accelerated NNUE Networks & Late Move Reductions',
      bio: 'Optimizing alpha-beta search heuristics and quantized neural evaluation weights for 3600+ Elo open engines.',
      skills: ['C++20', 'NNUE', 'Bitboards', 'SIMD/AVX-512', 'Alpha-Beta'],
      badge: 'Engine Architect',
    },
    {
      role: 'Endgame Tablebase & Study Composer',
      company: 'SevenPiece Collective',
      headline: 'Artistic Zugzwang Studies & Rook-and-Pawn Fortress Mastery',
      bio: 'Composing FIDE-awarded endgame studies that illuminate subtle geometric motifs hidden even from strong masters.',
      skills: ['Endgame Studies', 'Syzygy', 'Fortresses', 'Composition', 'Theory'],
      badge: 'Study Laureate',
    },
    {
      role: 'Human-Like Neural Chess AI Scientist',
      company: 'MaiaPlay Research',
      headline: 'Calibrated Elo-Conditioned Models & Explainable Move Coaching',
      bio: 'Training transformers that predict natural human mistakes and generate plain-language strategic explanations.',
      skills: ['PyTorch', 'Transformers', 'Chess AI', 'Explainability', 'Python'],
      badge: 'Chess AI Fellow',
    },
    {
      role: 'FIDE Senior Arbiter & Tournament Director',
      company: 'Continental Chess Union',
      headline: 'Swiss Pairing Integrity, Fair-Play Screening & Broadcast Ops',
      bio: 'Directing international classical opens with transparent anti-cheating protocols and live DGT board telemetry.',
      skills: ['Swiss Pairings', 'Fair Play', 'DGT Boards', 'FIDE Laws', 'Events'],
      badge: 'Senior Arbiter',
    },
    {
      role: 'Blitz & Bullet Speed-Chess Strategist',
      company: 'Increment Zero Club',
      headline: 'Time-Scramble Intuition, Premove Traps & Practical Psychology',
      bio: 'Coaching competitive players on clock management, practical resilience, and rapid pattern recognition under pressure.',
      skills: ['Blitz Strategy', 'Time Management', 'Tactics', 'Psychology', 'Streams'],
      badge: 'Speed Strategist',
    },
    {
      role: 'Positional Sacrifice & Pawn-Structure Coach',
      company: 'Carlsbad Strategy Lab',
      headline: 'Exchange Sacrifices, Minority Attacks & Prophylactic Thinking',
      bio: 'Helping tournament players break past 2200 Elo through disciplined prophylaxis and annotated master games.',
      skills: ['Prophylaxis', 'Pawn Structures', 'Coaching', 'Annotations', 'Classics'],
      badge: 'Strategy Coach',
    },
    {
      role: 'Chess960 (Freestyle) Specialist',
      company: 'Position960 Guild',
      headline: 'Zero-Memorization Opening Principles & Creative Piece Harmony',
      bio: 'Exploring unorthodox castling geometry and fresh middlegame imbalances across all 960 starting positions.',
      skills: ['Chess960', 'Creativity', 'Middlegames', 'Analysis', 'Tournaments'],
      badge: 'Freestyle Master',
    },
    {
      role: 'Chess Data & Statistical Fair-Play Analyst',
      company: 'Centipawn Metrics',
      headline: 'Bayesian Move-Correlation Models & Accuracy Distribution Curves',
      bio: 'Building open statistical tools that distinguish genuine human brilliance from engine-assisted play.',
      skills: ['Statistics', 'Bayesian Models', 'Python', 'PGN Mining', 'Fair Play'],
      badge: 'Analytics Fellow',
    },
    {
      role: 'Historical Chess Archivist & Writer',
      company: 'Caissa Heritage Press',
      headline: '19th-Century Romantic Games & World Championship Deep Dives',
      bio: 'Digitizing rare tournament bulletins and annotating forgotten positional masterpieces from 1851 to today.',
      skills: ['Chess History', 'Writing', 'Archival Research', 'Annotations', 'PGN'],
      badge: 'Chess Historian',
    },
    {
      role: 'Youth Scholastic Chess Curriculum Lead',
      company: 'Checkmate Futures',
      headline: 'Interactive Tactical Puzzles & Pattern-Recognition Pedagogy',
      bio: 'Bringing structured critical-thinking chess programs to 250+ public schools across three continents.',
      skills: ['Pedagogy', 'Tactics', 'Curriculum', 'Mentorship', 'Community'],
      badge: 'Scholastic Lead',
    },
    {
      role: 'Electronic Smart-Board Hardware Designer',
      company: 'LuminaBoard Craft',
      headline: 'RFID Piece Recognition & Hand-Turned Staunton Walnut Sets',
      bio: 'Merging heirloom woodworking with invisible magnetic sensors for seamless over-the-board online play.',
      skills: ['Woodworking', 'RFID', 'BLE', 'Industrial Design', 'Hardware'],
      badge: 'Board Artisan',
    },
    {
      role: 'Correspondence & Centaur Chess Specialist',
      company: 'DeepTree Correspondence',
      headline: 'Human-Engine Hybrid Verification & 40-Ply Horizon Steering',
      bio: 'Discovering long-term fortress plans and quiet strategic maneuvers that raw brute-force search overlooks.',
      skills: ['Centaur Analysis', 'Cloud Engines', 'Horizon Prep', 'Theory', 'Strategy'],
      badge: 'Centaur Master',
    },
    {
      role: 'Blindfold & Memory Visualization Trainer',
      company: 'MindBoard Institute',
      headline: 'Board-Coordinate Visualization & Multi-Board Calculation Drills',
      bio: 'Teaching visualization frameworks that double calculation depth without visual fatigue in long classical rounds.',
      skills: ['Visualization', 'Blindfold', 'Calculation', 'Cognitive Sci', 'Coaching'],
      badge: 'Visualization Lead',
    },
    {
      role: 'Interactive Web Chess UI & Analysis Builder',
      company: 'OpenBoard Dev',
      headline: 'Zero-Latency Canvas Boards, Opening Explorers & Cloud Eval',
      bio: 'Maintaining open-source browser chess tooling with instant WASM Stockfish integration and clean PGN trees.',
      skills: ['TypeScript', 'WASM', 'Canvas', 'UX', 'Open Source'],
      badge: 'Chess Tech Lead',
    },
    {
      role: 'Endgame Practical Conversion Specialist',
      company: 'Lucena Study Circle',
      headline: 'Opposite-Colored Bishops, Knight-vs-Bishop & Technical Technique',
      bio: 'Turning slight half-pawn advantages into clinical full points through classic technical endgame technique.',
      skills: ['Minor Pieces', 'Technical Play', 'Rook Endings', 'Coaching', 'Drills'],
      badge: 'Endgame Specialist',
    },
  ],
  culinary: [
    {
      role: 'Wild Fermentation & Sourdough Scientist',
      company: 'Levain & Grain Atelier',
      headline: 'Heritage Einkorn Milling, Microbial Ecology & 78% Hydration Crumb',
      bio: 'Researching lactic-to-acetic acid ratios and stone-milled ancient grains for naturally leavened artisan loaves.',
      skills: ['Sourdough', 'Fermentation', 'Grain Milling', 'Microbiology', 'Baking'],
      badge: 'Fermentation Master',
    },
    {
      role: 'Modernist Gastronomy & Flavor Chemist',
      company: 'UmamiLab Culinary',
      headline: 'Koji Enzymatic Aging, Rotary Distillation & Hydrocolloid Textures',
      bio: 'Unlocking clean botanical aromas and plant-based umami depth through controlled temperature and enzyme craft.',
      skills: ['Koji', 'Food Science', 'Sous-Vide', 'Hydrocolloids', 'Flavor'],
      badge: 'Gastronomy Fellow',
    },
    {
      role: 'Kaiseki & Seasonal Knife-Craft Chef',
      company: 'KyoShun Kitchen',
      headline: 'Micro-Seasonal Dashi Extraction & Traditional Japanese Fish Aging',
      bio: 'Celebrating peak-week produce and ikejime dry-aged seafood with restrained, deeply expressive broth craftsmanship.',
      skills: ['Kaiseki', 'Dashi', 'Dry Aging', 'Knife Skills', 'Seasonality'],
      badge: 'Kaiseki Chef',
    },
    {
      role: 'Bean-to-Bar Cacao & Patisserie Artisan',
      company: 'Theobroma Craft Studio',
      headline: 'Single-Origin Cacao Roasting, Conching Curves & Laminated Viennoiserie',
      bio: 'Sourcing directly from smallholder cacao cooperatives to craft crystal-tempered dark chocolate and crisp croissants.',
      skills: ['Cacao Science', 'Lamination', 'Patisserie', 'Tempering', 'Sourcing'],
      badge: 'Patisserie Laureate',
    },
    {
      role: 'Specialty Coffee Roasting & Extraction Scientist',
      company: 'TerroirRoast Lab',
      headline: 'Water Mineral Chemistry, Refractometry & Nordic Light Roasts',
      bio: 'Mapping Maillard development profiles and burr particle distributions for silky, transparent filter and espresso cups.',
      skills: ['Coffee Roasting', 'Water Chemistry', 'Refractometry', 'Cupping', 'Espresso'],
      badge: 'Coffee Scientist',
    },
    {
      role: 'Artisan Cheesemaker & Cave Affineur',
      company: 'AlpineRind Creamery',
      headline: 'Raw-Milk Alpine Tommes & Humidity-Controlled Cave Maturation',
      bio: 'Coaxing complex nutty aromatics from pasture-raised alpine cheeses through natural rind flora stewardship.',
      skills: ['Affinage', 'Dairy Cultures', 'Cheesemaking', 'Sensory', 'Terroir'],
      badge: 'Master Affineur',
    },
    {
      role: 'Live-Fire & Wood-Ember Culinary Director',
      company: 'Hearth & Birch Kitchen',
      headline: 'White-Oak Ember Control, Whole-Vegetable Roasting & Smoke Balance',
      bio: 'Cooking exclusively over seasoned orchard woods to build gentle caramelization without heavy bitterness.',
      skills: ['Live Fire', 'Wood Management', 'Roasting', 'Butchery', 'Seasoning'],
      badge: 'Ember Chef',
    },
    {
      role: 'Botanical Zero-Proof Beverage Alchemist',
      company: 'FloraDistill Cellars',
      headline: 'Tea-Tannin Ferments, Verjus Pairings & Vacuum-Distilled Botanicals',
      bio: 'Crafting complex, wine-worthy non-alcoholic tasting pairings using roasted roots, oolong teas, and wild herbs.',
      skills: ['Zero-Proof', 'Tea Pairing', 'Distillation', 'Ferments', 'Sensory'],
      badge: 'Beverage Alchemist',
    },
    {
      role: 'Heritage Pasta & Regional Grain Specialist',
      company: 'Farina Viva Workshop',
      headline: 'Bronze-Die Extrusion, Hand-Rolled Pici & Heirloom Semolina',
      bio: 'Documenting endangered regional Italian pasta shapes and matching dough hydration to seasonal sauces.',
      skills: ['Hand Pasta', 'Heirloom Wheat', 'Regional Cuisine', 'Sauces', 'Teaching'],
      badge: 'Pasta Artisan',
    },
    {
      role: 'Plant-Forward Nordic Foraging Chef',
      company: 'Boreal Table Lab',
      headline: 'Wild Coastal Herbs, Lacto-Preserved Berries & Root Cellar Menus',
      bio: 'Preserving brief summer harvests into bright winter tasting menus with zero synthetic additives.',
      skills: ['Foraging', 'Lacto-Ferments', 'Plant-Forward', 'Preservation', 'Plating'],
      badge: 'Foraging Chef',
    },
    {
      role: 'Spice Blending & Regional Masala Historian',
      company: 'Saffron & Mortar Studio',
      headline: 'Whole-Spice Tempering, Essential Oil Volatility & Regional Curries',
      bio: 'Tracing heirloom pepper, cardamom, and chili terroirs across South Asia and the Levant.',
      skills: ['Spice Chemistry', 'Tempering', 'Regional Heritage', 'Tasting', 'Writing'],
      badge: 'Spice Historian',
    },
    {
      role: 'Culinary Ceramicist & Tableware Designer',
      company: 'Kiln & Plate Atelier',
      headline: 'Wood-Fired Stoneware Glazes & Ergonomic Tasting-Menu Vessels',
      bio: 'Collaborating with chefs to wheel-throw tactile ceramic plates that retain thermal heat and frame dishes naturally.',
      skills: ['Ceramics', 'Glaze Chemistry', 'Wood Kiln', 'Tableware', 'Design'],
      badge: 'Tableware Artisan',
    },
    {
      role: 'Artisan Gelato & Frozen Texture Technologist',
      company: 'PacoCream Lab',
      headline: 'Ice-Crystal Control, PAC/POD Balancing & Roasted-Nut Gelatos',
      bio: 'Formulating ultra-silky low-sugar gelatos and botanical sorbets using precise freezing-point depression math.',
      skills: ['Gelato Science', 'PAC/POD', 'Emulsions', 'Pastry', 'Flavor'],
      badge: 'Frozen Craft Lead',
    },
    {
      role: 'Miso, Shoyu & Amino-Paste Brewer',
      company: 'CedarBarrel Ferments',
      headline: 'Multi-Year Cedar-Aged Shoyu & Legume-Free Botanical Misos',
      bio: 'Experimenting with chickpea, hazelnut, and rye substrates inoculated with heritage Aspergillus oryzae strains.',
      skills: ['Miso Brewing', 'Shoyu', 'Koji Strains', 'Aging', 'Umami'],
      badge: 'Ferment Brewer',
    },
    {
      role: 'Zero-Waste Kitchen Systems & Composting Lead',
      company: 'ClosedLoop Gastronomy',
      headline: 'Root-to-Stem Garums, Trim Stocks & Sustainable Menu Costing',
      bio: 'Transforming vegetable trimmings and bread surplus into signature sauces that raise flavor and cut waste 80%.',
      skills: ['Zero Waste', 'Garums', 'Menu R&D', 'Sustainability', 'Operations'],
      badge: 'Zero-Waste Lead',
    },
    {
      role: 'Culinary Documentary & Food Stylist',
      company: 'Atelier Crumb Media',
      headline: 'Natural-Light Editorial Food Photography & Recipe Testing',
      bio: 'Capturing honest steam, crumb structure, and artisan hands in motion without artificial studio tricks.',
      skills: ['Food Photography', 'Recipe Testing', 'Lighting', 'Editorial', 'Storytelling'],
      badge: 'Culinary Storyteller',
    },
  ],
  cinema: [
    {
      role: 'Director of Photography & Anamorphic Specialist',
      company: 'SilverFrame Cinema',
      headline: 'Vintage 2x Anamorphic Optics & Naturalistic Motivated Lighting',
      bio: 'Shooting independent features with expressive lens falloff, disciplined shadow density, and fluid handheld movement.',
      skills: ['Cinematography', 'Anamorphic', 'Lighting', 'ARRI', 'Composition'],
      badge: 'Cinematographer',
    },
    {
      role: 'Senior DI Colorist & Film Emulation Scientist',
      company: 'ChromaReel Finishing',
      headline: 'ACES 2.0 Color Pipelines, Photochemical Halation & Custom DCTL',
      bio: 'Building mathematically faithful 35mm film-print emulation LUTs for theatrical festival features.',
      skills: ['DaVinci Resolve', 'ACES', 'DCTL', 'Color Science', 'HDR'],
      badge: 'Color Scientist',
    },
    {
      role: 'Documentary Director & Field Storyteller',
      company: 'Verite Lens Collective',
      headline: 'Intimate Character Portraits & Long-Form Observational Cinema',
      bio: 'Following scientists, craftspeople, and remote communities over multi-year shooting cycles.',
      skills: ['Directing', 'Documentary', 'Interviewing', 'Story Edit', 'Sound'],
      badge: 'Festival Director',
    },
    {
      role: 'Optical Lens Technician & Vintage Rehouser',
      company: 'GlassBench Optics',
      headline: 'MTF Collimation, Custom Cine Rehousing & Coating Restoration',
      bio: 'Restoring 1960s rangefinder and medium-format glass into precision PL-mount cinema primes.',
      skills: ['Lens Optics', 'Collimation', 'CNC Machining', 'Coatings', 'Cinema Gear'],
      badge: 'Optical Artisan',
    },
    {
      role: 'Large-Format & Medium-Format Analog Photographer',
      company: 'Darkroom Silver Studio',
      headline: '4x5 Sheet Film Landscapes & Archival Silver-Gelatin Prints',
      bio: 'Working slowly with tilt-shift view cameras and hand-mixed developers to craft museum-edition monochrome prints.',
      skills: ['4x5 Film', 'Darkroom', 'Zone System', 'Archival Print', 'Portraiture'],
      badge: 'Analog Master',
    },
    {
      role: 'Rhythm & Narrative Feature Film Editor',
      company: 'CutLine Editorial',
      headline: 'Emotional Pacing, Sound-First Cuts & Non-Linear Structure',
      bio: 'Sculpting raw multi-camera dailies into taut, unforgettable dramatic arcs for international festivals.',
      skills: ['Avid / Resolve', 'Narrative Edit', 'Pacing', 'Sound Design', 'Story'],
      badge: 'Lead Editor',
    },
    {
      role: 'Architectural & Street Documentary Photographer',
      company: 'Monochrome City Archive',
      headline: '35mm Geometric Light Shadows & Human-Scale Urbanism',
      bio: 'Capturing fleeting geometric interplay between sunlight, concrete, and pedestrians across 30 global cities.',
      skills: ['Street Photo', 'Rangefinder', 'Monochrome', 'Photobooks', 'Curation'],
      badge: 'Street Essayist',
    },
    {
      role: 'Stop-Motion & Miniature Practical FX Director',
      company: 'FrameByFrame Workshop',
      headline: 'Hand-Crafted Armatures, Practical Cloud Tanks & Tactile Worlds',
      bio: 'Keeping physical cinema magic alive through intricate 1:12 architectural miniatures and Dragonframe animation.',
      skills: ['Stop-Motion', 'Miniatures', 'Dragonframe', 'Lighting', 'Fabrication'],
      badge: 'Practical FX Lead',
    },
    {
      role: 'Steadicam & Gimbal Camera Operator',
      company: 'FluidAxis Motion',
      headline: 'Unbroken 8-Minute One-Take Choreography & Dynamic Framing',
      bio: 'Partnering with directors to choreograph weightless single-shot sequences through tight practical locations.',
      skills: ['Steadicam', 'Camera Blocking', 'Choreography', 'Focus', 'Grip'],
      badge: 'Camera Operator',
    },
    {
      role: 'Production Designer & Practical Set Architect',
      company: 'MiseEnScene Atelier',
      headline: 'Color-Scripted Interior Worlds & Period-Authentic Fabrication',
      bio: 'Designing lived-in film environments where every texture, prop, and wall patina advances character psychology.',
      skills: ['Production Design', 'Set Drafting', 'Color Script', 'Props', 'Art Dept'],
      badge: 'Production Designer',
    },
    {
      role: 'Computational Photography & RAW Pipeline Dev',
      company: 'PhotonRaw Labs',
      headline: 'Demosaicing Algorithms, HDR Tone-Mapping & Sensor Noise Models',
      bio: 'Writing open-source GPU RAW processors that preserve organic highlight roll-off and true shadow color.',
      skills: ['Image Processing', 'OpenCL', 'RAW Pipelines', 'Colorimetry', 'C++'],
      badge: 'Imaging Engineer',
    },
    {
      role: 'Wildlife & Natural History Macro Cinematographer',
      company: 'WildFrame Optics',
      headline: 'High-Speed 1,000fps Macro Lenses & Low-Light Nocturnal Capture',
      bio: 'Revealing unseen insect mechanics and elusive alpine fauna with silent remote camera traps.',
      skills: ['Macro Cine', 'High-Speed', 'Camera Traps', 'Natural History', 'Optics'],
      badge: 'Nature Filmmaker',
    },
    {
      role: 'Dialogue & Re-Recording Cinema Sound Mixer',
      company: 'StageNine Sound',
      headline: 'Theatrical Dynamic Range, ADR Blending & Subterranean Ambience',
      bio: 'Balancing crisp whispers and thunderous theatrical climaxes on calibrated Dolby dubbing stages.',
      skills: ['Re-Recording', 'Pro Tools', 'Dialogue Edit', 'Atmos', 'Foley'],
      badge: 'Cinema Sound Lead',
    },
    {
      role: 'Aerial Cinema & FPV Chase-Drone Pilot',
      company: 'SkyTrack Cine',
      headline: 'Heavy-Lift Cinema Gimbal Sweeps & Stabilized Mountain Tracking',
      bio: 'Capturing sweeping alpine ridgelines and precision automotive tracking shots with custom cinema-payload drones.',
      skills: ['Aerial Cinema', 'FPV Cine', 'Gimbal Tuning', 'Aviation Safety', 'Optics'],
      badge: 'Aerial DP',
    },
    {
      role: 'Indie Photobook Publisher & Exhibition Curator',
      company: 'FolioPress Editions',
      headline: 'Swiss-Bound Sequencing, Paper Stock Tactility & Gallery Lighting',
      bio: 'Collaborating with emerging visual storytellers to sequence and print tactile limited-edition monographs.',
      skills: ['Photobooks', 'Sequencing', 'Prepress', 'Curation', 'Print'],
      badge: 'Photo Curator',
    },
    {
      role: 'Screenwriter & Structural Story Architect',
      company: 'DraftRoom Collective',
      headline: 'Subtext-Rich Dialogue, Ensemble Thrillers & Adaptation Craft',
      bio: 'Developing tightly engineered character-driven scripts and mentoring independent filmmakers through table reads.',
      skills: ['Screenwriting', 'Story Structure', 'Dialogue', 'Adaptation', 'Script Notes'],
      badge: 'Screenwriter',
    },
  ],
  biotech: [
    {
      role: 'De Novo Protein Design Scientist',
      company: 'FoldCraft Bio',
      headline: 'Diffusion-Based Enzyme Engineering & High-Affinity Binder Design',
      bio: 'Generating thermostable therapeutic binders in silico with 40%+ first-pass wet-lab binding success rates.',
      skills: ['Protein Design', 'RFdiffusion', 'AlphaFold', 'PyTorch', 'Biochemistry'],
      badge: 'Protein Architect',
    },
    {
      role: 'CRISPR Base-Editing & Delivery Lead',
      company: 'LocusPrecision Genomics',
      headline: 'Tissue-Specific Lipid Nanoparticles & Off-Target Minimization',
      bio: 'Engineering high-specificity prime editors packaged in extra-hepatic LNP vehicles for rare genetic disorders.',
      skills: ['CRISPR', 'Prime Editing', 'LNPs', 'NGS', 'Molecular Bio'],
      badge: 'Gene Editing Fellow',
    },
    {
      role: 'Single-Cell Spatial Transcriptomics Lead',
      company: 'AtlasCell Diagnostics',
      headline: 'Sub-Cellular RNA Mapping & Tumor Microenvironment Graphs',
      bio: 'Combining multiplex imaging with graph transformers to decode immune cell infiltration inside solid tumors.',
      skills: ['Spatial Omics', 'Single-Cell', 'Scanpy', 'Bioinformatics', 'Imaging'],
      badge: 'Omics Principal',
    },
    {
      role: 'Autonomous Wet-Lab Robotics Architect',
      company: 'CloudPipette Bio',
      headline: 'Closed-Loop Assay Automation & Liquid-Handling Orchestration',
      bio: 'Connecting generative hypothesis models directly to robotic assay decks for 24/7 reproducible experimentation.',
      skills: ['Lab Automation', 'Python', 'Assay Design', 'Scheduling', 'Robotics'],
      badge: 'Bio-Automation Lead',
    },
    {
      role: 'Computational Structural Biologist',
      company: 'CryoMap Institute',
      headline: 'Cryo-EM Density Reconstruction & Conformational Dynamics',
      bio: 'Resolving flexible membrane receptor states at 2.1 Å resolution using neural heterogeneity reconstruction.',
      skills: ['Cryo-EM', 'MD Simulations', 'GROMACS', 'Structural Bio', 'CUDA'],
      badge: 'Structural Fellow',
    },
    {
      role: 'Synthetic Biology & Metabolic Pathway Lead',
      company: 'BioFoundry Fermentation',
      headline: 'Engineered Yeast Cell Factories & Sustainable Rare Molecules',
      bio: 'Reprogramming microbial pathways to brew high-value pharmaceutical precursors without petrochemical feedstocks.',
      skills: ['SynBio', 'Metabolic Eng', 'Bioreactors', 'Strain Design', 'LC-MS'],
      badge: 'SynBio Pioneer',
    },
    {
      role: 'Neuro-Interface & Implantable Biosensor Lead',
      company: 'CorticalFlex Labs',
      headline: 'Ultra-Thin Polyimide Electrode Arrays & Real-Time Spike Decoding',
      bio: 'Building biocompatible flexible micro-arrays that restore fine speech and cursor control for paralysis patients.',
      skills: ['BCI', 'MEMS', 'Neural Decoding', 'Signal Processing', 'Biocompat'],
      badge: 'NeuroTech Fellow',
    },
    {
      role: 'Longevity & Cellular Reprogramming Scientist',
      company: 'EpigenClock Research',
      headline: 'Partial Epigenetic Resetting & Senolytic Biomarker Panels',
      bio: 'Mapping multi-tissue methylation clocks to safely rejuvenate aged stem-cell niches without loss of cell identity.',
      skills: ['Epigenetics', 'Cell Reprogramming', 'Biomarkers', 'RNA-seq', 'Aging Bio'],
      badge: 'Longevity Fellow',
    },
    {
      role: 'Microbiome Therapeutics & Phage Engineer',
      company: 'SymbiontRx Labs',
      headline: 'Engineered Bacteriophages Against Multidrug-Resistant Pathogens',
      bio: 'Designing targeted phage cocktails that clear antibiotic-resistant biofilms while sparing beneficial gut flora.',
      skills: ['Phage Therapy', 'Metagenomics', 'Microbiology', 'CRISPR', 'Clinical'],
      badge: 'Microbiome Lead',
    },
    {
      role: 'Point-of-Care Microfluidic Diagnostics Lead',
      company: 'DropCheck Health',
      headline: 'Paper-Free Lab-on-Chip Cartridges & 10-Minute Molecular PCR',
      bio: 'Bringing hospital-grade infectious disease testing to rural clinics with rugged battery-powered optics.',
      skills: ['Microfluidics', 'LAMP/PCR', 'MEMS', 'Optics', 'Global Health'],
      badge: 'Diagnostics Pioneer',
    },
    {
      role: 'DNA Data Storage & Enzymatic Synthesis Lead',
      company: 'HelixArchive Bio',
      headline: 'Template-Free Oligo Synthesis & Reed-Solomon Molecular Error Codes',
      bio: 'Encoding petabytes of archival cultural heritage into stable room-temperature synthetic DNA molecules.',
      skills: ['DNA Storage', 'Error Coding', 'Nanopore Seq', 'Enzymology', 'Information Theory'],
      badge: 'DNA Storage Lead',
    },
    {
      role: 'Biomanufacturing & Organoid Tissue Engineer',
      company: 'VascuPrint Bio',
      headline: 'Vascularized 3D Bioprinted Liver Organoids for Toxicity Screening',
      bio: 'Replacing flawed animal drug screens with perfused human multi-organ microphysiological chips.',
      skills: ['Organoids', 'Bioprinting', 'Hydrogels', 'Microfluidics', 'Cell Culture'],
      badge: 'Tissue Eng Lead',
    },
    {
      role: 'Clinical Trial Biostatistics & Causal Lead',
      company: 'AdaptiveTrial Analytics',
      headline: 'Bayesian Adaptive Trial Designs & Synthetic Control Arms',
      bio: 'Accelerating safe rare-disease approvals by reducing required control enrollment through rigorous real-world data.',
      skills: ['Biostatistics', 'Bayesian Trials', 'R/Python', 'Causal Inference', 'FDA Reg'],
      badge: 'Biostats Fellow',
    },
    {
      role: 'Antiviral & Pandemic Preparedness Virologist',
      company: 'BroadShield Bio',
      headline: 'Pan-Family Conserved Epitope Mapping & Rapid mRNA Vaccines',
      bio: 'Identifying mutation-resistant viral binding pockets to build broad-spectrum prophylactic candidates.',
      skills: ['Virology', 'Immunology', 'mRNA', 'Cryo-EM', 'Biosecurity'],
      badge: 'Immunology Fellow',
    },
    {
      role: 'Bio-Materials & Mycelium Composites Scientist',
      company: 'MycoStruct Bio',
      headline: 'Engineered Fungal Leather & Self-Healing Bio-Concrete',
      bio: 'Growing fire-retardant acoustic panels and biodegradable packaging from agricultural waste and mycelium.',
      skills: ['Mycelium', 'Biomaterials', 'Material Testing', 'Fermentation', 'Design'],
      badge: 'Biomaterials Lead',
    },
    {
      role: 'Open Bioinformatics Pipeline Maintainer',
      company: 'NextSeq Commons',
      headline: 'Reproducible Nextflow Genomics Workflows & Cloud Variant Calling',
      bio: 'Maintaining open-source population-scale alignment pipelines used by 3,000+ academic sequencing cores.',
      skills: ['Nextflow', 'Rust-Bio', 'WDL', 'Genomics', 'Cloud Compute'],
      badge: 'Bioinformatics Lead',
    },
  ],
  opensource: [
    {
      role: 'Distributed Consensus & Storage Architect',
      company: 'RaftCore Open Systems',
      headline: 'Deterministic Simulation Testing & Jepsen-Hardened Raft Engines',
      bio: 'Building linearly scalable transactional KV stores verified against thousands of injected network partitions.',
      skills: ['Rust', 'Raft/Paxos', 'Simulation Testing', 'io_uring', 'Storage'],
      badge: 'Consensus Fellow',
    },
    {
      role: 'Local-First CRDT & Sync Engine Maintainer',
      company: 'SyncGraph Open Core',
      headline: 'Zero-Latency Collaborative Editing & Offline-First SQLite Sync',
      bio: 'Designing compact state-based CRDTs that merge millions of concurrent edits cleanly across phones and desktops.',
      skills: ['CRDTs', 'SQLite', 'TypeScript', 'WASM', 'Local-First'],
      badge: 'CRDT Maintainer',
    },
    {
      role: 'Linux Kernel & eBPF Networking Maintainer',
      company: 'PacketMesh Collective',
      headline: 'XDP Line-Rate Packet Filtering & Zero-Overhead Observability',
      bio: 'Writing verifier-clean eBPF programs that trace production tail latencies at 100 Gbps with <0.5% CPU impact.',
      skills: ['eBPF', 'XDP', 'Linux Kernel', 'C', 'Rust'],
      badge: 'Kernel Maintainer',
    },
    {
      role: 'P2P Mesh & libp2p Protocol Engineer',
      company: 'SovereignMesh Foundation',
      headline: 'NAT Hole-Punching, QUIC Multiplexing & GossipSub Resilience',
      bio: 'Empowering decentralized messaging and content distribution networks to stay resilient under hostile NATs.',
      skills: ['libp2p', 'QUIC', 'GossipSub', 'Go', 'Rust'],
      badge: 'P2P Architect',
    },
    {
      role: 'Columnar Analytics & Arrow Engine Lead',
      company: 'VectorQuery OSS',
      headline: 'SIMD Vectorized Execution & Zero-Copy Apache Arrow IPC',
      bio: 'Crunching billion-row Parquet tables in milliseconds on a single laptop using cache-conscious columnar kernels.',
      skills: ['Apache Arrow', 'SIMD', 'Rust', 'DuckDB', 'Query Engines'],
      badge: 'Query Engine Lead',
    },
    {
      role: 'WebAssembly Component Model Architect',
      company: 'PolyglotWASM Core',
      headline: 'WIT Interface Types & Sub-Millisecond Edge Plugin Sandboxes',
      bio: 'Enabling safe multi-language server extensions that cold-start in 40 microseconds across cloud and edge nodes.',
      skills: ['WebAssembly', 'WASI', 'Rust', 'Compilers', 'Edge Runtimes'],
      badge: 'WASM Fellow',
    },
    {
      role: 'Async Rust Runtime & I/O Systems Lead',
      company: 'RingAsync Labs',
      headline: 'Thread-Per-Core io_uring Schedulers & Zero-Allocation Parsers',
      bio: 'Eliminating lock contention in high-concurrency network proxies through shared-nothing architectures.',
      skills: ['Rust', 'io_uring', 'Async I/O', 'Lock-Free', 'Perf'],
      badge: 'Rust Systems Lead',
    },
    {
      role: 'Hermetic Build Systems & Nix Ecosystem Lead',
      company: 'ReproBuild Collective',
      headline: 'Content-Addressed Caching & Cross-Platform Dev Environments',
      bio: 'Making "works on my machine" obsolete with bit-for-bit reproducible toolchains for polyglot monorepos.',
      skills: ['Nix', 'Bazel', 'CI/CD', 'Linux', 'Build Systems'],
      badge: 'Build Architect',
    },
    {
      role: 'Open-Source Telemetry & Profiling Maintainer',
      company: 'FlameTrace OSS',
      headline: 'Continuous eBPF CPU/Memory Flamegraphs & OpenTelemetry Collectors',
      bio: 'Helping engineering teams pinpoint elusive production memory regressions in real time without restarts.',
      skills: ['OpenTelemetry', 'Profiling', 'Go', 'Rust', 'Observability'],
      badge: 'Telemetry Steward',
    },
    {
      role: 'Database Query Optimizer & MVCC Architect',
      company: 'BTreeForge Labs',
      headline: 'Cost-Based Join Reordering & Snapshot-Isolated LSM Trees',
      bio: 'Designing hybrid row-columnar storage engines with predictable P99 tail latency under heavy write amplification.',
      skills: ['LSM Trees', 'MVCC', 'SQL Optimizer', 'C++', 'Storage'],
      badge: 'DB Core Architect',
    },
    {
      role: 'Terminal UI & Developer Ergonomics Creator',
      company: 'GlyphShell Open Source',
      headline: 'GPU-Accelerated Terminal Emulators & Keyboard-First Git Clients',
      bio: 'Building blazing-fast 120Hz command-line workspaces loved by 180,000+ daily systems programmers.',
      skills: ['Rust', 'GPU Text', 'CLI UX', 'Git Internals', 'Zig'],
      badge: 'DevTools Creator',
    },
    {
      role: 'Zig & Low-Level Systems Compiler Hacker',
      company: 'BareMetal OSS',
      headline: 'Comptime Metaprogramming, Cross-Compilation & Custom Allocators',
      bio: 'Crafting tiny, dependency-free system daemons and embedded toolchains with explicit memory ownership.',
      skills: ['Zig', 'C', 'Linkers', 'ELF/Mach-O', 'Systems'],
      badge: 'Systems Craftsman',
    },
    {
      role: 'High-Throughput Event Streaming Architect',
      company: 'LogStream Open Core',
      headline: 'Tiered Object-Store Logs & Zero-Copy Consumer Fanout',
      bio: 'Delivering Kafka-compatible event durability directly atop S3-compatible storage at one-fifth the cluster cost.',
      skills: ['Event Streaming', 'S3 Tiering', 'C++', 'Raft', 'Networking'],
      badge: 'Streaming Architect',
    },
    {
      role: 'Open Governance & Maintainer Sustainability Lead',
      company: 'CommonsFund Tech',
      headline: 'RFC Processes, Bus-Factor Resilience & Corporate Sponsorship Models',
      bio: 'Helping critical foundational OSS projects transition smoothly from solo hobbyist repos to funded foundations.',
      skills: ['OSS Governance', 'RFCs', 'Community', 'Licensing', 'Sustainability'],
      badge: 'OSS Steward',
    },
    {
      role: 'Edge Container & MicroVM Isolation Lead',
      company: 'SparkVM Open Systems',
      headline: '5ms Firecracker MicroVM Snapshots & Virtio-FS Sharing',
      bio: 'Powering instant untrusted code execution sandboxes with full hardware virtualization boundaries.',
      skills: ['KVM', 'MicroVMs', 'Virtio', 'Rust', 'Linux'],
      badge: 'Virtualization Lead',
    },
    {
      role: 'Formal API & Wire-Protocol Designer',
      company: 'ProtoClean Labs',
      headline: 'Zero-Copy CapnProto Schemas & Backward-Compatible RPC Evolution',
      bio: 'Designing minimal binary serialization formats that decode gigabytes per second without heap allocations.',
      skills: ['Wire Protocols', 'gRPC', 'Zero-Copy', 'Rust', 'Go'],
      badge: 'Protocol Designer',
    },
  ],
};

// Map known server IDs directly to their cleanest domain so every server gets deeply relevant specialists
const SERVER_ID_DOMAIN_MAP: Record<string, RosterDomain> = {
  comm_ml: 'ml',
  comm_space: 'space',
  comm_changemakers: 'greentech',
  comm_gamers: 'gaming',
  comm_robotics: 'robotics',
  comm_startups: 'startups',
  comm_creatives: 'art',
  comm_music: 'music',
  comm_travel: 'travel',
  comm_physics: 'physics',
  open_server_ai_nexus: 'ml',
  open_server_deep_silicon: 'deeplearning',
  open_server_astronomy_space: 'space',
  open_server_humanoid_robotics: 'robotics',
  open_server_quantum_physics: 'physics',
  open_server_virtual_gamers: 'gaming',
  open_server_alpine_hikers: 'travel',
  open_server_audio_synths: 'music',
  open_server_creative_tech: 'art',
  open_server_open_infra: 'opensource',
  open_server_startup_builders: 'startups',
  comm_deeplearning: 'deeplearning',
  comm_chess: 'chess',
  comm_culinary: 'culinary',
  comm_cinema: 'cinema',
  comm_cyber: 'cyber',
  comm_biotech: 'biotech',
};

export function inferRosterDomain(community: Pick<Community, 'id' | 'name' | 'category' | 'tags' | 'description'>): RosterDomain {
  if (SERVER_ID_DOMAIN_MAP[community.id]) {
    return SERVER_ID_DOMAIN_MAP[community.id];
  }
  const text = `${community.name} ${community.category || ''} ${(community.tags || []).join(' ')} ${community.description || ''}`.toLowerCase();
  if (text.includes('deep learning') || text.includes('silicon') || text.includes('wafer') || text.includes('gpu') || text.includes('cuda') || text.includes('hpc')) return 'deeplearning';
  if (text.includes('chess') || text.includes('grandmaster') || text.includes('fide')) return 'chess';
  if (text.includes('cook') || text.includes('culinary') || text.includes('bake') || text.includes('gastronom') || text.includes('food')) return 'culinary';
  if (text.includes('cinema') || text.includes('film') || text.includes('photo') || text.includes('camera') || text.includes('lens')) return 'cinema';
  if (text.includes('cyber') || text.includes('security') || text.includes('crypto') || text.includes('zero-knowledge') || text.includes('privacy')) return 'cyber';
  if (text.includes('biotech') || text.includes('genomic') || text.includes('bio') || text.includes('crispr') || text.includes('medicine')) return 'biotech';
  if (text.includes('open-source') || text.includes('open infra') || text.includes('distributed systems') || text.includes('rust') || text.includes('p2p')) return 'opensource';
  if (text.includes('robot') || text.includes('bipedal') || text.includes('autonomous') || text.includes('ros2') || text.includes('drone')) return 'robotics';
  if (text.includes('space') || text.includes('astro') || text.includes('orbital') || text.includes('rocket') || text.includes('cosmic') || text.includes('beyond earth')) return 'space';
  if (text.includes('physics') || text.includes('quantum') || text.includes('cryogenic') || text.includes('particle')) return 'physics';
  if (text.includes('game') || text.includes('gaming') || text.includes('esports') || text.includes('shader') || text.includes('unreal')) return 'gaming';
  if (text.includes('music') || text.includes('audio') || text.includes('synth') || text.includes('sound') || text.includes('daw')) return 'music';
  if (text.includes('art') || text.includes('creative') || text.includes('design') || text.includes('canvas') || text.includes('3d')) return 'art';
  if (text.includes('travel') || text.includes('hik') || text.includes('trail') || text.includes('alpine') || text.includes('wilderness')) return 'travel';
  if (text.includes('climate') || text.includes('green') || text.includes('energy') || text.includes('sustain') || text.includes('world changers') || text.includes('impact')) return 'greentech';
  if (text.includes('startup') || text.includes('founder') || text.includes('venture') || text.includes('hackathon') || text.includes('builder')) return 'startups';
  return 'ml';
}

function stableHash(input: string): number {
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

// Pre-build a deterministic, 100%-collision-free bank of 1,400+ distinct full names (half female, half male)
// so every server AND every user's Connections sheet can draw strictly disjoint people forever.
interface GeneratedIdentity extends RosterIdentity {
  canonicalName: string;
}

const IDENTITY_BANK: GeneratedIdentity[] = (() => {
  const bank: GeneratedIdentity[] = [];
  const seen = new Set<string>(RESERVED_CORE_NAMES);
  const totalPairs = Math.min(FEMALE_FIRST_POOL.length, MALE_FIRST_POOL.length); // 44 each

  // Multiple interleaved passes pairing each first name with distinct last names using coprime strides
  const lastLen = LAST_NAME_POOL.length;
  for (let round = 0; round < 18; round++) {
    for (let i = 0; i < totalPairs; i++) {
      // Female entry
      const f = FEMALE_FIRST_POOL[i];
      const fLast = LAST_NAME_POOL[(i * 7 + round * 13 + 3) % lastLen];
      const fFull = `${f.first} ${fLast}`;
      const fCanon = fFull.toLowerCase();
      if (!seen.has(fCanon)) {
        seen.add(fCanon);
        bank.push({
          name: fFull,
          canonicalName: fCanon,
          gender: 'female',
          location: f.city,
          almaMater: f.alma,
        });
      }

      // Male entry
      const m = MALE_FIRST_POOL[i];
      const mLast = LAST_NAME_POOL[(i * 11 + round * 17 + 29) % lastLen];
      const mFull = `${m.first} ${mLast}`;
      const mCanon = mFull.toLowerCase();
      if (!seen.has(mCanon)) {
        seen.add(mCanon);
        bank.push({
          name: mFull,
          canonicalName: mCanon,
          gender: 'male',
          location: m.city,
          almaMater: m.alma,
        });
      }
    }
  }
  return bank;
})();

const MEMBERS_PER_SERVER = 16;

// Global deterministic allocation registries guaranteeing ZERO overlap across servers
const serverMembersCache = new Map<string, ServerMember[]>();
const globallyClaimedNames = new Set<string>(RESERVED_CORE_NAMES);
const rosterMemberByCanonName = new Map<string, ServerMember & { almaMater?: string; badge?: string; domain?: RosterDomain }>();
let serverAllocationCursor = 0;

// Separate cursor starting deep in IDENTITY_BANK (index 600+) for Connections lists so Connections
// people never collide with server rosters AND never overlap between different profiles!
const connectionsByProfileKey = new Map<string, Array<ServerMember & { almaMater: string; badge: string; domain: RosterDomain }>>();
let connectionAllocationCursor = 620;

const JOINED_MONTHS = [
  'Member since Jul 2024',
  'Member since Aug 2024',
  'Member since Sep 2024',
  'Member since Oct 2024',
  'Member since Nov 2024',
  'Member since Dec 2024',
  'Member since Jan 2025',
  'Member since Feb 2025',
  'Member since Mar 2025',
  'Member since Apr 2025',
];

function claimNextIdentity(fromConnectionsPool: boolean): GeneratedIdentity {
  if (fromConnectionsPool) {
    while (connectionAllocationCursor < IDENTITY_BANK.length) {
      const candidate = IDENTITY_BANK[connectionAllocationCursor++];
      if (!globallyClaimedNames.has(candidate.canonicalName)) {
        globallyClaimedNames.add(candidate.canonicalName);
        return candidate;
      }
    }
    // Wrap gracefully if exhausted after hundreds of profiles
    const fallback = IDENTITY_BANK[620 + (connectionAllocationCursor++ % Math.max(1, IDENTITY_BANK.length - 620))];
    return fallback;
  }

  while (serverAllocationCursor < 620 && serverAllocationCursor < IDENTITY_BANK.length) {
    const candidate = IDENTITY_BANK[serverAllocationCursor++];
    if (!globallyClaimedNames.has(candidate.canonicalName)) {
      globallyClaimedNames.add(candidate.canonicalName);
      return candidate;
    }
  }
  // Overflow beyond 620 if user opens >38 servers
  while (serverAllocationCursor < IDENTITY_BANK.length) {
    const candidate = IDENTITY_BANK[serverAllocationCursor++];
    if (!globallyClaimedNames.has(candidate.canonicalName)) {
      globallyClaimedNames.add(candidate.canonicalName);
      return candidate;
    }
  }
  return IDENTITY_BANK[serverAllocationCursor++ % IDENTITY_BANK.length];
}

function buildSafetyNumber(seed: number): string {
  const seg = (mult: number) => String(10000 + ((seed * mult) % 89999));
  return `${seg(3)} - ${seg(7)} - ${seg(11)} - ${seg(13)} - ${seg(17)} - ${seg(19)}`;
}

// Alternate company suffixes so two servers in the same domain (e.g. comm_ml vs open_server_ai_nexus)
// never share identical company names or bios either!
const ALT_LAB_PREFIXES = [
  'Aether', 'Meridian', 'Helios', 'Kestrel', 'Solstice', 'Vanguard', 'Cinder', 'Boreal',
  'Tectonic', 'Calypso', 'Stratos', 'Halcyon', 'Veridian', 'Cobalt', 'Arcadia', 'Polaris',
];

const ALT_LAB_SUFFIXES: Record<RosterDomain, string[]> = {
  ml: ['Intelligence', 'AI Research', 'Neural Systems', 'Foundation Lab'],
  deeplearning: ['Silicon', 'Compute Foundry', 'Tensor Micro', 'HPC Core'],
  space: ['Orbital', 'Aerospace Lab', 'Propulsion Works', 'Astrophysics'],
  robotics: ['Robotics', 'Mechatronics', 'Autonomy Labs', 'Motion Systems'],
  physics: ['Quantum Lab', 'Physics Institute', 'CryoSystems', 'Matter Research'],
  gaming: ['Interactive', 'Engine Works', 'Game Studios', 'Worlds Lab'],
  travel: ['Expeditions', 'Alpine Collective', 'Backcountry Lab', 'Trail Guild'],
  music: ['Acoustics', 'Audio Labs', 'Sound Foundry', 'Synth Atelier'],
  art: ['Visual Studio', 'Atelier', 'Design Foundry', 'Creative Lab'],
  startups: ['Ventures', 'Foundry', 'Labs', 'Systems'],
  greentech: ['Energy', 'Climate Systems', 'Grid Labs', 'CleanTech'],
  cyber: ['Security', 'Trust Labs', 'Cipher Systems', 'Enclave Core'],
  chess: ['Chess Institute', 'Strategy Guild', 'Endgame Lab', 'Tactics Club'],
  culinary: ['Kitchen', 'Gastronomy Lab', 'Atelier', 'Ferments'],
  cinema: ['Pictures', 'Optics Lab', 'Cinema Studio', 'Editorial'],
  biotech: ['BioLabs', 'Genomics', 'Therapeutics', 'BioFoundry'],
  opensource: ['Open Systems', 'Core Collective', 'Protocol Labs', 'Infra Guild'],
};

const domainUsageCount: Partial<Record<RosterDomain, number>> = {};

const ALL_COHORT_FEMALE_PORTRAITS: string[] = Array.from(
  new Set([...EXTRA_FEMALE_PORTRAITS, ...FEMALE_PORTRAITS])
);
const ALL_COHORT_MALE_PORTRAITS: string[] = Array.from(
  new Set([...EXTRA_MALE_PORTRAITS, ...MALE_PORTRAITS])
);

const MONOGRAM_PALETTES: Array<[string, string]> = [
  ['#633BF5', '#8B5CF6'],
  ['#0EA5E9', '#2563EB'],
  ['#10B981', '#059669'],
  ['#F59E0B', '#EA580C'],
  ['#EC4899', '#DB2777'],
  ['#6366F1', '#4338CA'],
  ['#14B8A6', '#0D9488'],
  ['#8B5CF6', '#7C3AED'],
  ['#EF4444', '#DC2626'],
  ['#3B82F6', '#1D4ED8'],
];

function buildUniqueMonogramAvatar(name: string, seed: number): string {
  const cleaned = name
    .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const firstChar = parts[0]?.[0] || 'C';
  const secondChar =
    parts.length > 1 ? parts[parts.length - 1]?.[0] || 'M' : parts[0]?.[1] || 'M';
  const initials = (firstChar + secondChar).toUpperCase();
  const [c1, c2] = MONOGRAM_PALETTES[Math.abs(seed) % MONOGRAM_PALETTES.length];
  const gid = `g_${Math.abs(seed).toString(36)}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="160" height="160" fill="url(#${gid})"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Inter,system-ui,-apple-system,sans-serif" font-size="58" font-weight="700" letter-spacing="1">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function pickDistinctAvatarForCohort(
  name: string,
  gender: PersonGender,
  usedInCohort: Set<string>,
  cohortSeed: number,
  idx: number
): string {
  if (name.trim().toLowerCase().includes('kira halvorsen')) {
    usedInCohort.add(portraitKiraHalvorsen);
    return portraitKiraHalvorsen;
  }
  const pool = gender === 'female' ? ALL_COHORT_FEMALE_PORTRAITS : ALL_COHORT_MALE_PORTRAITS;
  const start = (cohortSeed + idx * 3) % pool.length;
  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[(start + offset) % pool.length];
    if (!usedInCohort.has(candidate)) {
      usedInCohort.add(candidate);
      return candidate;
    }
  }
  // If all gender-matched real portraits are already used in this large cohort,
  // generate a strictly unique editorial monogram avatar so no photo is ever duplicated.
  const monogram = buildUniqueMonogramAvatar(name, cohortSeed + idx * 37);
  usedInCohort.add(monogram);
  return monogram;
}

/**
 * Returns 16 strictly unique, domain-authentic ServerMembers for a given community.
 * Guarantees ZERO user overlap between ANY two distinct servers across the entire platform.
 */
export function getUniqueServerMembers(community: Community): ServerMember[] {
  const cacheKey = community.id || community.name.toLowerCase().trim();
  const cached = serverMembersCache.get(cacheKey);
  if (cached) return cached;

  const domain = inferRosterDomain(community);
  const archetypes = DOMAIN_ARCHETYPES[domain];
  const domainOccurrence = domainUsageCount[domain] || 0;
  domainUsageCount[domain] = domainOccurrence + 1;

  const cohortSeed = stableHash(`${cacheKey}::${domain}::${domainOccurrence}`);
  const usedAvatarsInServer = new Set<string>();
  const members: ServerMember[] = [];

  for (let i = 0; i < MEMBERS_PER_SERVER; i++) {
    const identity = claimNextIdentity(false);
    const archetype = archetypes[(i + domainOccurrence * 5) % archetypes.length];
    const seed = stableHash(`${cacheKey}::${identity.canonicalName}::${i}`);

    // Add academic/domain title subtly to ~25% of senior profiles for realistic variety
    let displayName = identity.name;
    if (
      (domain === 'physics' || domain === 'biotech' || domain === 'space' || domain === 'ml') &&
      i % 4 === 1
    ) {
      displayName = `Dr. ${identity.name}`;
    } else if (domain === 'chess' && i === 0) {
      displayName = `GM ${identity.name}`;
    } else if (domain === 'culinary' && i % 5 === 0) {
      displayName = `Chef ${identity.name}`;
    }

    // Ensure company name is unique when multiple servers share the same domain
    const company =
      domainOccurrence === 0
        ? archetype.company
        : `${ALT_LAB_PREFIXES[(seed + i) % ALT_LAB_PREFIXES.length]} ${
            ALT_LAB_SUFFIXES[domain][(seed + i * 3) % ALT_LAB_SUFFIXES[domain].length]
          }`;

    const slug = identity.canonicalName.replace(/[^a-z0-9]+/g, '-');
    const avatar = pickDistinctAvatarForCohort(
      displayName,
      identity.gender,
      usedAvatarsInServer,
      cohortSeed,
      i
    );

    const status: ServerMember['status'] =
      i < 11 ? 'online' : i < 14 ? 'away' : 'offline';

    const bioSuffix =
      domainOccurrence > 0
        ? ` Active core contributor in ${community.name}, collaborating with specialists across ${identity.location.split(',')[0]}.`
        : '';

    const member: ServerMember = {
      id: `srv_${cacheKey.replace(/[^a-z0-9]/gi, '_')}_m${i + 1}_${slug.slice(0, 12)}`,
      name: displayName,
      avatar,
      status,
      role: archetype.role,
      company,
      headline: archetype.headline,
      bio: `${archetype.bio}${bioSuffix}`,
      location: identity.location,
      linkedinUrl: `linkedin.com/in/${slug}`,
      githubUrl: `github.com/${slug.replace(/-/g, '')}`,
      skills: archetype.skills,
      contributionsCount: 84 + ((seed * 13) % 340),
      joinedDate: JOINED_MONTHS[(seed + i) % JOINED_MONTHS.length],
      safetyNumber: buildSafetyNumber(seed),
      verified: i < 11 || i % 2 === 0,
      openToConnect: i % 4 !== 3,
      sharedInterestsCount: 2 + ((seed + i) % 4),
    };

    members.push(member);
    rosterMemberByCanonName.set(identity.canonicalName, {
      ...member,
      almaMater: identity.almaMater,
      badge: archetype.badge,
      domain,
    });
  }

  serverMembersCache.set(cacheKey, members);
  return members;
}

const ALL_DOMAINS: RosterDomain[] = [
  'ml', 'deeplearning', 'space', 'robotics', 'physics', 'gaming', 'travel',
  'music', 'art', 'startups', 'greentech', 'cyber', 'chess', 'culinary',
  'cinema', 'biotech', 'opensource',
];

/**
 * Generates a strictly unique, non-overlapping list of Connection peers for each profile.
 * Opening Jennies, George, Anna, or any server member displays its own distinct set of connections.
 */
export function getUniqueConnectionsForProfile(
  profileId: string,
  profileName: string,
  count = 12
): Array<ServerMember & { almaMater: string; badge: string; domain: RosterDomain }> {
  const key = `${(profileId || '').trim().toLowerCase()}::${(profileName || '').trim().toLowerCase()}`;
  const cached = connectionsByProfileKey.get(key);
  if (cached) return cached;

  const ownerCanon = (profileName || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');

  const cohortSeed = stableHash(`connections::${key}`);
  const usedAvatars = new Set<string>();
  const peers: Array<ServerMember & { almaMater: string; badge: string; domain: RosterDomain }> = [];

  for (let i = 0; i < count; i++) {
    let identity = claimNextIdentity(true);
    if (identity.canonicalName === ownerCanon) {
      identity = claimNextIdentity(true);
    }

    const domain = ALL_DOMAINS[(cohortSeed + i * 3) % ALL_DOMAINS.length];
    const archetypes = DOMAIN_ARCHETYPES[domain];
    const archetype = archetypes[(cohortSeed + i * 5) % archetypes.length];
    const seed = stableHash(`conn::${key}::${identity.canonicalName}`);

    const displayName =
      (domain === 'physics' || domain === 'biotech' || domain === 'space') && i % 4 === 0
        ? `Dr. ${identity.name}`
        : identity.name;

    const company = `${ALT_LAB_PREFIXES[(seed + i * 2) % ALT_LAB_PREFIXES.length]} ${
      ALT_LAB_SUFFIXES[domain][(seed + i) % ALT_LAB_SUFFIXES[domain].length]
    }`;

    const slug = identity.canonicalName.replace(/[^a-z0-9]+/g, '-');
    const avatar = pickDistinctAvatarForCohort(
      displayName,
      identity.gender,
      usedAvatars,
      cohortSeed + 19,
      i
    );

    const status: ServerMember['status'] =
      i % 4 === 3 ? 'away' : i % 7 === 6 ? 'offline' : 'online';

    const peer: ServerMember & { almaMater: string; badge: string; domain: RosterDomain } = {
      id: `conn_${stableHash(key).toString(36)}_${i + 1}_${slug.slice(0, 10)}`,
      name: displayName,
      avatar,
      status,
      role: archetype.role,
      company,
      headline: `${archetype.role} @ ${company} · ${archetype.headline}`,
      bio: archetype.bio,
      location: identity.location,
      linkedinUrl: `linkedin.com/in/${slug}`,
      githubUrl: `github.com/${slug.replace(/-/g, '')}`,
      skills: archetype.skills,
      contributionsCount: 92 + ((seed * 17) % 310),
      joinedDate: JOINED_MONTHS[(seed + i) % JOINED_MONTHS.length],
      safetyNumber: buildSafetyNumber(seed),
      almaMater: identity.almaMater,
      badge: archetype.badge,
      domain,
    };

    peers.push(peer);
    rosterMemberByCanonName.set(identity.canonicalName, peer);
  }

  connectionsByProfileKey.set(key, peers);
  return peers;
}

export function findRosterMemberByName(
  name: string
): (ServerMember & { almaMater?: string; badge?: string; domain?: RosterDomain }) | undefined {
  const canon = (name || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');
  if (!canon) return undefined;
  return rosterMemberByCanonName.get(canon);
}

const ROLE_VARIATION_PREFIXES = [
  'Senior',
  'Lead',
  'Principal',
  'Staff',
  'Independent',
  'Applied',
  'Associate',
  'Founding',
];

/**
 * Generates a strictly unique, 100% domain-relevant cohort of `count` ServerMembers
 * (supporting 10 to 100+ peers) interleaved across the matched `domains`.
 */
export function generateRelevantDomainMembers(params: {
  domains: RosterDomain[];
  count: number;
  seedKey: string;
}): ServerMember[] {
  const { domains, seedKey } = params;
  const safeDomains: RosterDomain[] = domains.length > 0 ? domains : ['startups'];
  const safeCount = Math.max(1, Math.min(120, Math.round(params.count)));

  const cohortSeed = stableHash(`ai_cohort::${seedKey}`);
  const bankLen = IDENTITY_BANK.length;
  const startIdx = cohortSeed % bankLen;
  const stride = 17; // coprime to bank length for broad geographic & name diversity

  const seenCanon = new Set<string>();
  const usedAvatars = new Set<string>();
  const members: ServerMember[] = [];
  const domainCounts = new Map<RosterDomain, number>();

  for (let step = 0; members.length < safeCount && step < bankLen; step++) {
    const identity = IDENTITY_BANK[(startIdx + step * stride) % bankLen];
    if (seenCanon.has(identity.canonicalName) || RESERVED_CORE_NAMES.has(identity.canonicalName)) {
      continue;
    }
    seenCanon.add(identity.canonicalName);

    const idx = members.length;
    const domain = safeDomains[idx % safeDomains.length];
    const domainIdx = domainCounts.get(domain) || 0;
    domainCounts.set(domain, domainIdx + 1);

    const archetypes = DOMAIN_ARCHETYPES[domain];
    const archetype = archetypes[(domainIdx + (cohortSeed % archetypes.length)) % archetypes.length];
    const pass = Math.floor(domainIdx / archetypes.length);
    const seed = stableHash(`${seedKey}::${identity.canonicalName}::${idx}`);

    let displayName = identity.name;
    if (
      (domain === 'physics' || domain === 'biotech' || domain === 'space' || domain === 'ml') &&
      domainIdx % 5 === 1
    ) {
      displayName = `Dr. ${identity.name}`;
    } else if (domain === 'chess' && domainIdx === 0) {
      displayName = `GM ${identity.name}`;
    } else if (domain === 'culinary' && domainIdx % 5 === 0) {
      displayName = `Chef ${identity.name}`;
    }

    let role = archetype.role;
    if (pass > 0 && !/^(senior|lead|principal|staff|chief|head|vp|director|independent|applied|associate|founding)\b/i.test(role)) {
      const prefix = ROLE_VARIATION_PREFIXES[(seed + pass) % ROLE_VARIATION_PREFIXES.length];
      role = `${prefix} ${role}`;
    }

    const company =
      pass === 0
        ? archetype.company
        : `${ALT_LAB_PREFIXES[(seed + pass * 3) % ALT_LAB_PREFIXES.length]} ${
            ALT_LAB_SUFFIXES[domain][(seed + domainIdx) % ALT_LAB_SUFFIXES[domain].length]
          }`;

    const slug = identity.canonicalName.replace(/[^a-z0-9]+/g, '-');
    const avatar = pickDistinctAvatarForCohort(
      displayName,
      identity.gender,
      usedAvatars,
      cohortSeed + 31,
      idx
    );

    const status: ServerMember['status'] =
      idx % 5 === 4 ? 'away' : idx % 9 === 8 ? 'offline' : 'online';

    const member: ServerMember = {
      id: `ai_m_${cohortSeed.toString(36)}_${idx + 1}_${slug.slice(0, 10)}`,
      name: displayName,
      avatar,
      status,
      role,
      company,
      headline: `${role} · ${company}`,
      bio: archetype.bio,
      location: identity.location,
      linkedinUrl: `linkedin.com/in/${slug}`,
      githubUrl: `github.com/${slug.replace(/-/g, '')}`,
      skills: archetype.skills,
      contributionsCount: 72 + ((seed * 13) % 360),
      joinedDate: JOINED_MONTHS[(seed + idx) % JOINED_MONTHS.length],
      safetyNumber: buildSafetyNumber(seed),
      verified: idx % 3 !== 2,
      openToConnect: idx % 4 !== 3,
      sharedInterestsCount: 2 + ((seed + idx) % 4),
    };

    members.push(member);
    if (!rosterMemberByCanonName.has(identity.canonicalName)) {
      rosterMemberByCanonName.set(identity.canonicalName, {
        ...member,
        almaMater: identity.almaMater,
        badge: archetype.badge,
        domain,
      });
    }
  }

  return members;
}


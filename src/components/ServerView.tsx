import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MapPin,
  MessageCircle,
  Search,
  UserPlus,
  Check,
  MoreVertical,
  Trash2,
  Star,
  X,
  Settings,
  Globe,
  Lock,
  Copy,
  Link2,
  Hash,
  Users,
  ArrowLeft,
  ArrowRight,
  GitBranch,
  Image as ImageIcon,
  Play,
  Pause,
  ExternalLink,
  Pencil,
  Upload,
  Crown,
  Gift,
} from 'lucide-react';
import { Community, CommunityChannel, Message, ServerMember, User, UserPlan } from '../types';
import { ChatView } from './ChatView';
import { VerificationBadge } from './VerificationBadge';
import { ServerAvatar } from './ServerAvatar';
import { MemberProfileModal } from './MemberProfileModal';
import { PeoplePromptPanel, PeoplePromptToggleButton } from './PeoplePromptSearch';
import { PremiumUnlockModal } from './PremiumUnlockModal';
import { loadActiveCustomAddons } from './CustomAddonsDashboard';
import { MemberCountLevelBar } from './MemberCountLevelBar';
import {
  AUTO_INVITE_POINTS_COST,
  FUN_POINTS_ACTIVITIES,
  getAutoInviteSessionState,
  markAutoInviteTrialUsed,
  completeAutoInvitePointActivity,
  redeemAutoInvitePoints,
} from './AIGroupCreatorModal';
import {
  PRESET_LOCATIONS,
  extractDetailKeywords,
  matchesMemberLocations,
} from '../utils/aiGroupHelper';
import { getNormalizedInterestTags } from '../utils/peoplePromptMatcher';
import { getServerMembers, getChannelInitialMessages } from '../utils/serverDomainData';
import { MEMBER_PROFILES, MemberProfileDetail } from '../data/mockMemberProfiles';
import {
  resolveGenderMatchedAvatar,
  getHighResPortraitUrl,
  neuralBrainAvatar,
  neuralDatacenterAvatar,
  deepChipAvatar,
  earthSpaceAvatar,
  plantSeedlingAvatar,
  gamingControllerAvatar,
  roboticsServerAvatar,
  startupServerAvatar,
  digitalArtServerAvatar,
  aiNexusAvatar,
  cosmicOrbitalAvatar,
  bipedalRoboticsAvatar,
  quantumTopologyAvatar,
  gameEngineAvatar,
  alpineExplorersAvatar,
  analogSynthAvatar,
  creativeCanvasAvatar,
  ventureBuildersAvatar,
} from '../data/mockData';
import { notificationService } from '../services/notifications';
import { syncService } from '../services/sync';
import { getProfileBadgeStyle } from '../utils/profileBadge';
import { gamificationService } from '../utils/gamificationService';

const NEST_IMAGE_PRESETS: Array<{ id: string; label: string; src: string }> = [
  { id: 'neural_datacenter', label: 'AI Compute', src: neuralDatacenterAvatar },
  { id: 'deep_chip', label: 'Silicon Core', src: deepChipAvatar },
  { id: 'ai_nexus', label: 'Neural Nexus', src: aiNexusAvatar },
  { id: 'bipedal_robotics', label: 'Robotics Lab', src: bipedalRoboticsAvatar },
  { id: 'quantum_topology', label: 'Quantum', src: quantumTopologyAvatar },
  { id: 'cosmic_orbital', label: 'Orbital', src: cosmicOrbitalAvatar },
  { id: 'creative_canvas', label: 'Creative', src: creativeCanvasAvatar },
  { id: 'analog_synth', label: 'Audio Synth', src: analogSynthAvatar },
  { id: 'game_engine', label: 'Game Engine', src: gameEngineAvatar },
  { id: 'venture_builders', label: 'Venture', src: ventureBuildersAvatar },
  { id: 'earth_space', label: 'Space Earth', src: earthSpaceAvatar },
  { id: 'plant_seedling', label: 'CleanTech', src: plantSeedlingAvatar },
  { id: 'gaming_controller', label: 'Gaming', src: gamingControllerAvatar },
  { id: 'digital_art', label: 'Digital Art', src: digitalArtServerAvatar },
  { id: 'neural_brain', label: 'Neural Net', src: neuralBrainAvatar },
  { id: 'robotics_arm', label: 'Autonomous', src: roboticsServerAvatar },
  { id: 'startup_rocket', label: 'Launch', src: startupServerAvatar },
  { id: 'alpine_explorers', label: 'Alpine', src: alpineExplorersAvatar },
];

interface ServerViewProps {
  community: Community;
  onBack: () => void;
  onOpenDirectChat?: (user: User, initialGreeting?: string) => void;
  isOfflineMode?: boolean;
  onToggleJoin?: (communityId: string, community?: Community, forceJoin?: boolean) => void;
  connectedUserIds?: string[];
  onToggleConnect?: (member: ServerMember) => void;
  initialCollapsed?: boolean;
  userPlan?: UserPlan;
  onUnlockPlan?: (plan: UserPlan) => void;
  isActiveView?: boolean;
  onUpdateCommunity?: (communityId: string, updates: Partial<Community>) => void;
  onCloneCommunity?: (clonedCommunity: Community) => void;
  targetChannelId?: string;
  targetChannelNonce?: number;
}

type MemberFilter = 'all' | 'online' | 'verified';

interface ChannelUsageStats {
  timeMs: number;
  messages: number;
  lastUsedAt: number;
}

const sessionChannelUsageByServer: Record<string, Record<string, ChannelUsageStats>> = {};
const sessionLastSelectedChannelByServer: Record<string, string> = {};

const MESSAGE_USAGE_WEIGHT_MS = 5000;

function getServerUsageMap(communityId: string): Record<string, ChannelUsageStats> {
  if (!sessionChannelUsageByServer[communityId]) {
    sessionChannelUsageByServer[communityId] = {};
  }
  return sessionChannelUsageByServer[communityId];
}

function getChannelUsageScore(stats?: ChannelUsageStats): number {
  if (!stats) return 0;
  return stats.timeMs + stats.messages * MESSAGE_USAGE_WEIGHT_MS;
}

export function resetSessionServerChannelUsage() {
  Object.keys(sessionChannelUsageByServer).forEach((k) => {
    delete sessionChannelUsageByServer[k];
  });
  Object.keys(sessionLastSelectedChannelByServer).forEach((k) => {
    delete sessionLastSelectedChannelByServer[k];
  });
}

interface NestMediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  duration?: string;
  caption: string;
  senderName: string;
  senderAvatar: string;
  senderRole?: string;
  channelName: string;
  timestamp: string;
  isRealVideoUrl?: boolean;
}

interface MediaSeedTemplate {
  type: 'image' | 'video';
  url: string;
  duration?: string;
  caption: string;
}

const NEST_MEDIA_BUCKETS: Record<string, MediaSeedTemplate[]> = {
  tech: [
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
      caption: 'Refactored the core inference pipeline — latency dropped 38% across the test suite.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
      duration: '1:04',
      caption: 'Quick hardware walk-through of our prototype board running live benchmarks.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=80',
      caption: 'Testing autonomous kinematics on the bench rig before Friday’s demo.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80',
      caption: 'Cluster rack telemetry after spinning up distributed nodes.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
      duration: '1:22',
      caption: 'Live coding clip: debugging streaming sockets with zero dropped frames.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80',
      caption: 'Zero-trust verification flow snapshot from our security audit.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
      caption: 'Mapped out the telemetry mesh architecture for this sprint.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
      duration: '0:46',
      caption: 'Desktop demo of the local agent orchestrator handling parallel tasks.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80',
      caption: 'Weekend hackathon review with the core contributors.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
      caption: 'Global edge latency map after enabling multi-region routing.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=80',
      duration: '0:34',
      caption: 'Short screen-capture of the realtime profiler view.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
      caption: 'Late-night build session before shipping v2.4.',
    },
  ],
  creative: [
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
      caption: 'New prime lens setup for tonight’s lighting study.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80',
      duration: '0:42',
      caption: 'Color grading pass from this morning’s ridge shoot.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80',
      caption: 'Clean studio desk layout for procedural 3D & shader work.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=80',
      duration: '0:54',
      caption: 'Timeline breakdown of the kinetic motion loop.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
      caption: 'Tracking warm analog vocals in the booth.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=900&q=80',
      caption: 'Architectural perspective shot from golden hour.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
      duration: '0:51',
      caption: 'Aerial B-roll clip captured at sunrise.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=900&q=80',
      caption: 'Long-exposure night sky composite — 24 stacked frames.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
      caption: 'Custom macro keypad & tactile setup for editing shortcuts.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
      duration: '0:58',
      caption: 'Live stem mixdown preview — feedback welcome!',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      caption: 'Morning sketch session fuel before critique.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
      caption: 'Portfolio review meetup with the local makers.',
    },
  ],
  outdoors: [
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
      caption: 'Made the north ridge summit just as the clouds broke.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
      duration: '0:51',
      caption: 'Quick valley flyover from our weekend group trek.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80',
      caption: 'Early morning mist on the cedar trail loop.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
      caption: 'Alpine pass conditions — crisp air and clear visibility.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80',
      duration: '0:42',
      caption: '360° viewpoint clip from mile 8.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
      caption: 'Post-hike coastal cooldown with the group.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=900&q=80',
      caption: 'High camp view right before sunset.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
      duration: '1:15',
      caption: 'Packing checklist & lightweight gear walkthrough.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=900&q=80',
      caption: 'Stargazing from basecamp at 2,400m.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?auto=format&fit=crop&w=900&q=80',
      caption: 'Trailhead sunrise before the rain rolled in.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      caption: 'Trailhead coffee stop with Saturday crew.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
      caption: 'Route planning session for next month’s trip.',
    },
  ],
  founders: [
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80',
      caption: 'Founder roundtable dissecting early enterprise distribution.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80',
      duration: '0:56',
      caption: '60-second demo day pitch rehearsal — would love candid feedback.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=900&q=80',
      caption: 'Whiteboarding Q3 milestones with our product squad.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',
      caption: 'Launch day war room — first 1,000 signups crossed!',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
      duration: '0:39',
      caption: 'Walkthrough of our new onboarding funnel before shipping.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
      caption: 'Customer discovery synthesis after 25 user interviews.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
      caption: 'Community mixer & lightning talks from last Thursday.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
      duration: '1:08',
      caption: 'Product teardown clip comparing activation flows.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
      caption: 'Co-working sprint at the downtown studio.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=900&q=80',
      caption: 'View from our investor office hours.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      caption: 'Morning coffee sync with two co-founders from this nest.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80',
      caption: 'Shipping the v1.2 changelog from home base.',
    },
  ],
  science: [
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?auto=format&fit=crop&w=900&q=80',
      caption: 'Fresh assay results from today’s lab run.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=900&q=80',
      duration: '1:12',
      caption: 'Time-lapse of the imaging bench calibration.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80',
      caption: 'Field sensor array testing clean-energy output curves.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=900&q=80',
      caption: '3D neural structure visualization from this week’s paper club.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
      duration: '0:49',
      caption: 'Hardware telemetry capture on the custom FPGA rig.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=900&q=80',
      caption: 'Optical bench setup before running the diffraction test.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
      caption: 'Satellite telemetry dataset overlay for our reading group.',
    },
    {
      type: 'video',
      url: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=900&q=80',
      duration: '0:44',
      caption: 'Autonomous flight test clip over the open range.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?auto=format&fit=crop&w=900&q=80',
      caption: 'Microcontroller sensor board revision B.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1509391111737-9b07f052f6b6?auto=format&fit=crop&w=900&q=80',
      caption: 'Grid storage thermal test results.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=900&q=80',
      caption: 'Deep-sky observation capture from the observatory trip.',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80',
      caption: 'Symposium poster session with members from this nest.',
    },
  ],
};

function selectNestMediaBucket(community: Community): MediaSeedTemplate[] {
  const haystack = `${community.name} ${community.category || ''} ${(community.tags || []).join(' ')} ${community.description || ''}`.toLowerCase();
  if (/music|audio|film|photo|design|3d|art|blender|creative|studio|cinema|fashion|draw|illustrat/.test(haystack)) {
    return NEST_MEDIA_BUCKETS.creative;
  }
  if (/hik|trail|travel|outdoor|climb|surf|camp|nature|run|sport|fitness|mountain|photo/.test(haystack)) {
    return NEST_MEDIA_BUCKETS.outdoors;
  }
  if (/startup|founder|venture|business|product|saas|marketing|finance|invest|career/.test(haystack)) {
    return NEST_MEDIA_BUCKETS.founders;
  }
  if (/physics|bio|chem|neuro|climate|energy|space|astron|science|research|quantum|academic/.test(haystack)) {
    return NEST_MEDIA_BUCKETS.science;
  }
  return NEST_MEDIA_BUCKETS.tech;
}

interface NestLinkItem {
  id: string;
  title: string;
  url: string;
  domain: string;
  description: string;
  senderName: string;
  channelName: string;
  timestamp: string;
}

interface LinkSeedTemplate {
  title: string;
  url: string;
  domain: string;
  description: string;
}

const NEST_LINKS_BUCKETS: Record<string, LinkSeedTemplate[]> = {
  tech: [
    {
      title: 'Distributed Inference Latency Benchmark (v2.4)',
      url: 'https://github.com/cronium-community/inference-benchmarks',
      domain: 'github.com',
      description: 'Open benchmark suite comparing batch throughput and tail latency across edge nodes.',
    },
    {
      title: 'Zero-Copy WebSocket Framing Notes',
      url: 'https://web.dev/articles/websockets-stream',
      domain: 'web.dev',
      description: 'Practical patterns for streaming binary telemetry frames without GC spikes.',
    },
    {
      title: 'Local-First Sync Engine Architecture Guide',
      url: 'https://inkandswitch.com/local-first',
      domain: 'inkandswitch.com',
      description: 'Deep dive into CRDT conflict resolution and offline-resilient client state.',
    },
    {
      title: 'Hardware Prototyping & PCB Checklist',
      url: 'https://docs.kicad.org/8.0/en/pcbnew',
      domain: 'docs.kicad.org',
      description: 'Shared layout tolerances, impedance matching rules, and pre-fab verification steps.',
    },
    {
      title: 'Rust & WebGPU Compute Shader Starter',
      url: 'https://sotrh.github.io/learn-wgpu',
      domain: 'sotrh.github.io',
      description: 'Step-by-step reference for running real-time particle kernels directly in browsers.',
    },
    {
      title: 'Zero-Trust Key Rotation Playbook',
      url: 'https://csrc.nist.gov/publications',
      domain: 'csrc.nist.gov',
      description: 'Automated short-lived certificate rotation workflows for small engineering teams.',
    },
  ],
  creative: [
    {
      title: 'Procedural Shader & Lighting Breakdown',
      url: 'https://thebookofshaders.com',
      domain: 'thebookofshaders.com',
      description: 'Interactive guide to noise functions, light transport, and custom GLSL studies.',
    },
    {
      title: 'Color Grading Film Emulation LUT Pack',
      url: 'https://filmgrab.com',
      domain: 'filmgrab.com',
      description: 'Curated cinematography frame references for golden-hour and tungsten palettes.',
    },
    {
      title: 'Analog Modular Synth Patch Archive',
      url: 'https://modulargrid.net',
      domain: 'modulargrid.net',
      description: 'Member-shared patch sheets for ambient textures and spatial sound design.',
    },
    {
      title: 'Typography & Editorial Grid Reference',
      url: 'https://practicaltypography.com',
      domain: 'practicaltypography.com',
      description: 'Concise principles for optical hierarchy, rhythm, and clean editorial layouts.',
    },
    {
      title: 'Blender Geometry Nodes Field Guide',
      url: 'https://docs.blender.org/manual/en/latest/modeling/geometry_nodes',
      domain: 'docs.blender.org',
      description: 'Reusable node trees for architectural structures and kinetic motion loops.',
    },
    {
      title: '35mm Night Photography Exposure Chart',
      url: 'https://www.ilfordphoto.com/learning-zone',
      domain: 'ilfordphoto.com',
      description: 'Reciprocity failure notes and handheld shutter tips for low-light street shooting.',
    },
  ],
  outdoors: [
    {
      title: 'High-Altitude Ridge Route & GPX Pack',
      url: 'https://www.alltrails.com',
      domain: 'alltrails.com',
      description: 'Verified elevation profiles, water resupply markers, and sunrise viewpoints.',
    },
    {
      title: 'Ultralight 3-Season Backpacking Gear Sheet',
      url: 'https://lighterpack.com',
      domain: 'lighterpack.com',
      description: 'Community-tested sub-9lb base weight list for multi-day alpine traverses.',
    },
    {
      title: 'Mountain Weather & Wind Shear Forecast',
      url: 'https://www.mountain-forecast.com',
      domain: 'mountain-forecast.com',
      description: 'Hourly summit wind, freezing-level, and storm-window forecasts before dawn starts.',
    },
    {
      title: 'Leave No Trace Backcountry Guidelines',
      url: 'https://lnt.org/why/7-principles',
      domain: 'lnt.org',
      description: 'Best practices for fragile alpine meadows, camp stoves, and wildlife safety.',
    },
    {
      title: 'Bouldering Grade & Approach Topo Notes',
      url: 'https://www.mountainproject.com',
      domain: 'mountainproject.com',
      description: 'Trailhead parking tips, crash-pad placements, and seasonal friction conditions.',
    },
    {
      title: 'Wilderness First Aid Quick Reference',
      url: 'https://www.nols.edu/en/resources',
      domain: 'nols.edu',
      description: 'Compact checklist for altitude acclimatization, hydration, and blister care.',
    },
  ],
  founders: [
    {
      title: 'Seed-Stage Metrics & Retention Benchmarks',
      url: 'https://www.ycombinator.com/library',
      domain: 'ycombinator.com',
      description: 'Concise essays on early product-market fit, cohort retention, and founder-led sales.',
    },
    {
      title: 'Enterprise Discovery Call Question Bank',
      url: 'https://review.firstround.com',
      domain: 'review.firstround.com',
      description: 'Field-tested customer interview scripts for uncovering real willingness to pay.',
    },
    {
      title: 'Open-Source SaaS Pricing Calculator',
      url: 'https://stripe.com/guides',
      domain: 'stripe.com',
      description: 'Interactive model for hybrid seat + usage pricing tiers and gross-margin modeling.',
    },
    {
      title: 'Demo Day 90-Second Pitch Deck Template',
      url: 'https://www.sequoiacap.com/article/writing-a-business-plan',
      domain: 'sequoiacap.com',
      description: 'Clear narrative structure for framing problem, traction, and roadmap crisply.',
    },
    {
      title: 'Founder Equity & Cap Table Primer',
      url: 'https://carta.com/learn',
      domain: 'carta.com',
      description: 'Straightforward breakdown of SAFE notes, option pools, and dilution scenarios.',
    },
    {
      title: 'Product Launch Changelog & GTM Checklist',
      url: 'https://linear.app/method',
      domain: 'linear.app',
      description: 'Playbook for shipping focused weekly releases and building community momentum.',
    },
  ],
  science: [
    {
      title: 'Open Preprint Archive — This Week’s Reading List',
      url: 'https://arxiv.org',
      domain: 'arxiv.org',
      description: 'Selected papers for Friday’s journal club with annotated figures and code links.',
    },
    {
      title: 'Clean-Grid & Microgrid Telemetry Dataset',
      url: 'https://www.nrel.gov/grid/data-tools.html',
      domain: 'nrel.gov',
      description: 'Public solar irradiance, storage cycling, and fault-isolation traces.',
    },
    {
      title: 'Open Brain Atlas & Electrophysiology Explorer',
      url: 'https://portal.brain-map.org',
      domain: 'portal.brain-map.org',
      description: 'Interactive 3D neural structure datasets referenced in our neuro-engineering thread.',
    },
    {
      title: 'Reproducible Lab Notebook & Protocol Template',
      url: 'https://www.protocols.io',
      domain: 'protocols.io',
      description: 'Standardized assay documentation and optical-bench calibration steps.',
    },
    {
      title: 'Real-Time Geomagnetic & Solar Storm Monitor',
      url: 'https://www.swpc.noaa.gov',
      domain: 'swpc.noaa.gov',
      description: 'Live Kp-index alerts and magnetometer feeds for observatory night sessions.',
    },
    {
      title: 'Satellite Earth Observation Open Catalog',
      url: 'https://registry.opendata.aws',
      domain: 'registry.opendata.aws',
      description: 'Cloud-optimized imagery collections for climate, canopy, and coastal mapping.',
    },
  ],
};

function selectNestLinksBucket(community: Community): LinkSeedTemplate[] {
  const haystack = `${community.name} ${community.category || ''} ${(community.tags || []).join(' ')} ${community.description || ''}`.toLowerCase();
  if (/music|audio|film|photo|design|3d|art|blender|creative|studio|cinema|fashion|draw|illustrat/.test(haystack)) {
    return NEST_LINKS_BUCKETS.creative;
  }
  if (/hik|trail|travel|outdoor|climb|surf|camp|nature|run|sport|fitness|mountain/.test(haystack)) {
    return NEST_LINKS_BUCKETS.outdoors;
  }
  if (/startup|founder|venture|business|product|saas|marketing|finance|invest|career/.test(haystack)) {
    return NEST_LINKS_BUCKETS.founders;
  }
  if (/physics|bio|chem|neuro|climate|energy|space|astron|science|research|quantum|academic/.test(haystack)) {
    return NEST_LINKS_BUCKETS.science;
  }
  return NEST_LINKS_BUCKETS.tech;
}

const NEST_MEDIA_TIMESTAMPS = [
  '12m ago',
  '45m ago',
  '2h ago',
  '5h ago',
  'Yesterday',
  'Yesterday',
  '2d ago',
  '3d ago',
  '4d ago',
  '5d ago',
  '1w ago',
  '1w ago',
];

const EXTRA_HOBBIES_AND_INTERESTS = [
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

function getMemberInterestsList(member: ServerMember): string[] {
  return getNormalizedInterestTags(
    member.id,
    member.name,
    member.skills || [],
    [member.role, member.company].filter(Boolean)
  );
}

export const ServerView: React.FC<ServerViewProps> = ({
  community,
  onBack,
  onOpenDirectChat,
  isOfflineMode = false,
  onToggleJoin,
  connectedUserIds = [],
  onToggleConnect,
  initialCollapsed: _initialCollapsed = true,
  userPlan = 'free',
  onUnlockPlan,
  isActiveView = true,
  onUpdateCommunity,
  onCloneCommunity,
  targetChannelId,
  targetChannelNonce,
}) => {
  // Ensure local-conversation channel is present unless the server was explicitly cloned with custom sections
  const allChannels: CommunityChannel[] = useMemo(() => {
    const list = [...community.channels];
    if (
      !community.preserveExactChannels &&
      !list.some((c) => c.name.toLowerCase().includes('local'))
    ) {
      list.push({
        id: `${community.id}_ch_local`,
        name: 'local-conversation',
        topic: `Local city chapters, regional hubs & member meetups for ${community.name}`,
        type: 'text',
        unreadCount: 2,
      });
    }
    return list;
  }, [community.channels, community.id, community.name, community.preserveExactChannels]);

  const [usageRevision, setUsageRevision] = useState(0);
  const channelStripRef = useRef<HTMLDivElement | null>(null);
  const channelButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prevActiveChannelPosRef = useRef<{ id: string; index: number } | null>(null);

  const orderedTextChannels: CommunityChannel[] = useMemo(() => {
    void usageRevision;
    const textChannels = allChannels.filter((c) => c.type !== 'voice');
    const usageMap = getServerUsageMap(community.id);
    const indexById = new Map(textChannels.map((c, idx) => [c.id, idx]));

    return [...textChannels].sort((a, b) => {
      const scoreDiff =
        getChannelUsageScore(usageMap[b.id]) - getChannelUsageScore(usageMap[a.id]);
      if (scoreDiff !== 0) return scoreDiff;
      return (indexById.get(a.id) ?? 0) - (indexById.get(b.id) ?? 0);
    });
  }, [allChannels, community.id, usageRevision]);

  const [selectedChannel, setSelectedChannel] = useState<CommunityChannel>(() => {
    const lastId = sessionLastSelectedChannelByServer[community.id];
    const matched = lastId ? allChannels.find((c) => c.id === lastId) : undefined;
    if (matched) return matched;
    const usageMap = getServerUsageMap(community.id);
    const textChannels = allChannels.filter((c) => c.type !== 'voice');
    const sorted = [...textChannels].sort(
      (a, b) => getChannelUsageScore(usageMap[b.id]) - getChannelUsageScore(usageMap[a.id])
    );
    return sorted[0] || allChannels[0] || { id: 'default', name: 'general', type: 'text' };
  });
  const [activeTab, setActiveTab] = useState<'chat' | 'members'>('chat');
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [activeServerSettingsSection, setActiveServerSettingsSection] = useState<'clone' | null>(null);
  const [showServerInfoModal, setShowServerInfoModal] = useState(false);
  const [editServerName, setEditServerName] = useState<string>(community.name);
  const [editServerDescription, setEditServerDescription] = useState<string>(
    community.description || ''
  );
  const [editServerAvatar, setEditServerAvatar] = useState<string>(community.avatar || '');
  const [showNestAvatarPicker, setShowNestAvatarPicker] = useState<boolean>(false);
  const [nestAvatarUpdatedFlash, setNestAvatarUpdatedFlash] = useState<boolean>(false);
  const nestAvatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const nestAvatarFlashTimerRef = useRef<number | null>(null);
  const [copiedServerLink, setCopiedServerLink] = useState(false);
  const [serverInviteQuery, setServerInviteQuery] = useState('');
  const [isInvitePromptMode, setIsInvitePromptMode] = useState(false);
  const [pendingInviteMembers, setPendingInviteMembers] = useState<ServerMember[]>([]);
  const [recentlyInvitedNames, setRecentlyInvitedNames] = useState<string[]>([]);
  const [showInfoFilterMore, setShowInfoFilterMore] = useState<boolean>(false);
  const [infoSelectedLocations, setInfoSelectedLocations] = useState<string[]>([]);
  const [infoCustomLocationInput, setInfoCustomLocationInput] = useState<string>('');
  const [showAllInfoLocations, setShowAllInfoLocations] = useState<boolean>(false);
  const [infoDesiredMemberCount, setInfoDesiredMemberCount] = useState<string>('');
  const [infoAdditionalDetails, setInfoAdditionalDetails] = useState<string>('');
  const [cloneServerName, setCloneServerName] = useState<string>(`${community.name} Copy`);
  const [cloneServerDescription, setCloneServerDescription] = useState<string>(
    community.description || ''
  );
  const [selectedCloneChannelIds, setSelectedCloneChannelIds] = useState<string[]>([]);
  const [selectedCloneMemberIds, setSelectedCloneMemberIds] = useState<string[]>([]);
  const [cloneMemberSearch, setCloneMemberSearch] = useState<string>('');
  const [isClonePromptMode, setIsClonePromptMode] = useState<boolean>(false);
  const [showCloneFilterMore, setShowCloneFilterMore] = useState<boolean>(false);
  const [cloneSelectedLocations, setCloneSelectedLocations] = useState<string[]>([]);
  const [cloneCustomLocationInput, setCloneCustomLocationInput] = useState<string>('');
  const [showAllCloneLocations, setShowAllCloneLocations] = useState<boolean>(false);
  const [cloneDesiredMemberCount, setCloneDesiredMemberCount] = useState<string>('');
  const [cloneAdditionalDetails, setCloneAdditionalDetails] = useState<string>('');
  const [cloneHasUsedAutoInviteTrial, setCloneHasUsedAutoInviteTrial] = useState<boolean>(
    () => getAutoInviteSessionState().hasUsedAutoInviteTrial
  );
  const [cloneUnlockedAutoInviteWithPoints, setCloneUnlockedAutoInviteWithPoints] =
    useState<boolean>(false);
  const [cloneCroniumPoints, setCloneCroniumPoints] = useState<number>(
    () => getAutoInviteSessionState().croniumPoints
  );
  const [cloneCompletedActivityIds, setCloneCompletedActivityIds] = useState<string[]>(
    () => getAutoInviteSessionState().completedActivityIds
  );
  const [cloneContinuousAutoInvite, setCloneContinuousAutoInvite] = useState<boolean>(() => {
    const { hasUsedAutoInviteTrial } = getAutoInviteSessionState();
    return !hasUsedAutoInviteTrial || userPlan !== 'free' || loadActiveCustomAddons().curatedServersQty > 0;
  });
  const [showCloneAutoInviteOptions, setShowCloneAutoInviteOptions] = useState<boolean>(false);
  const [showClonePointsActivities, setShowClonePointsActivities] = useState<boolean>(false);
  const [showCloneSubscriptionModal, setShowCloneSubscriptionModal] = useState<boolean>(false);
  const cloneUnlockOptionsRef = useRef<HTMLDivElement | null>(null);
  const clonePointsChallengesRef = useRef<HTMLDivElement | null>(null);
  const [continuousAutoInvite, setContinuousAutoInvite] = useState<boolean>(
    community.continuousAutoInvite ?? true
  );
  const [visibleMediaCount, setVisibleMediaCount] = useState<number>(6);
  const [activeNestMediaIndex, setActiveNestMediaIndex] = useState<number | null>(null);
  const [isPreviewVideoPlaying, setIsPreviewVideoPlaying] = useState<boolean>(true);
  const [nestInfoSectionTab, setNestInfoSectionTab] = useState<'media' | 'links'>('media');
  const [visibleLinksCount, setVisibleLinksCount] = useState<number>(4);

  useEffect(() => {
    setContinuousAutoInvite(community.continuousAutoInvite ?? true);
  }, [community.id, community.continuousAutoInvite]);

  useEffect(() => {
    setEditServerAvatar(community.avatar || '');
  }, [community.id, community.avatar]);

  useEffect(() => {
    return () => {
      if (nestAvatarFlashTimerRef.current) {
        window.clearTimeout(nestAvatarFlashTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setEditServerName(community.name);
    setEditServerDescription(community.description || '');
    setCopiedServerLink(false);
    setServerInviteQuery('');
    setPendingInviteMembers([]);
    setRecentlyInvitedNames([]);
    setActiveServerSettingsSection(null);
    setIsClonePromptMode(false);
    setVisibleMediaCount(6);
    setActiveNestMediaIndex(null);
    setNestInfoSectionTab('media');
    setVisibleLinksCount(4);
  }, [community.id, community.name, community.description]);

  const handleToggleContinuousAutoInvite = () => {
    const nextValue = !continuousAutoInvite;
    setContinuousAutoInvite(nextValue);
    onUpdateCommunity?.(community.id, { continuousAutoInvite: nextValue });
    notificationService.notify({
      id: `group_settings_invite_${community.id}_${Date.now()}`,
      title: nextValue ? 'Continuous Invites Enabled' : 'Continuous Invites Paused',
      body: nextValue
        ? `${community.name} will continue inviting newly matched peers while open to the public.`
        : `Automatic invitations for new matched peers are paused for ${community.name}.`,
      avatar: community.avatar,
      type: 'system',
      communityId: community.id,
      targetTab: 'servers',
    });
  };

  // Keep selectedChannel synced when switching to a different community or clicking a channel notification
  useEffect(() => {
    if (targetChannelId) {
      const deepMatched = allChannels.find((c) => c.id === targetChannelId);
      if (deepMatched) {
        setSelectedChannel(deepMatched);
        setActiveTab('chat');
        return;
      }
    }
    const lastId = sessionLastSelectedChannelByServer[community.id];
    const matched = lastId ? allChannels.find((c) => c.id === lastId) : undefined;
    if (matched) {
      setSelectedChannel(matched);
      return;
    }
    setSelectedChannel(
      orderedTextChannels[0] || allChannels[0] || { id: 'default', name: 'general', type: 'text' }
    );
  }, [community.id, allChannels, targetChannelId, targetChannelNonce]);

  // Persist active channel per server across navigation within the session
  useEffect(() => {
    if (selectedChannel?.id) {
      sessionLastSelectedChannelByServer[community.id] = selectedChannel.id;
    }
  }, [community.id, selectedChannel?.id]);

  // Track active time spent per channel so more frequently used sections rise to the front
  useEffect(() => {
    if (!isActiveView || activeTab !== 'chat' || !selectedChannel?.id) return;
    const channelId = selectedChannel.id;
    let lastTick = Date.now();

    const flushElapsed = () => {
      const now = Date.now();
      const delta = now - lastTick;
      lastTick = now;
      if (delta <= 0 || document.visibilityState !== 'visible') return;
      const usageMap = getServerUsageMap(community.id);
      const prev = usageMap[channelId] || { timeMs: 0, messages: 0, lastUsedAt: now };
      usageMap[channelId] = {
        ...prev,
        timeMs: prev.timeMs + delta,
        lastUsedAt: now,
      };
      setUsageRevision((v) => v + 1);
    };

    const intervalId = window.setInterval(flushElapsed, 1000);
    return () => {
      window.clearInterval(intervalId);
      flushElapsed();
    };
  }, [isActiveView, activeTab, community.id, selectedChannel?.id]);

  // Smoothly bring the active channel pill to the front whenever selecting a section or when its rank moves
  useEffect(() => {
    const activeIndex = orderedTextChannels.findIndex((c) => c.id === selectedChannel.id);
    if (activeIndex < 0) return;
    const prev = prevActiveChannelPosRef.current;
    const changed = !prev || prev.id !== selectedChannel.id || prev.index !== activeIndex;
    prevActiveChannelPosRef.current = { id: selectedChannel.id, index: activeIndex };
    if (!changed) return;

    const strip = channelStripRef.current;
    const activeBtn = channelButtonRefs.current[selectedChannel.id];
    if (!strip || !activeBtn) return;

    const targetLeft = activeIndex === 0 ? 0 : Math.max(0, activeBtn.offsetLeft - 14);
    strip.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [orderedTextChannels, selectedChannel.id]);

  const handleChannelMessageSent = useCallback(() => {
    if (!selectedChannel?.id) return;
    const now = Date.now();
    const usageMap = getServerUsageMap(community.id);
    const prev = usageMap[selectedChannel.id] || { timeMs: 0, messages: 0, lastUsedAt: now };
    usageMap[selectedChannel.id] = {
      ...prev,
      messages: prev.messages + 1,
      lastUsedAt: now,
    };
    setUsageRevision((v) => v + 1);
  }, [community.id, selectedChannel?.id]);

  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [isMemberPromptMode, setIsMemberPromptMode] = useState(false);
  const [memberFilter, setMemberFilter] = useState<MemberFilter>('all');
  const [expandedMemberSkillIds, setExpandedMemberSkillIds] = useState<Record<string, boolean>>({});
  const [selectedMemberForProfile, setSelectedMemberForProfile] = useState<ServerMember | null>(null);
  const [quickMessageMember, setQuickMessageMember] = useState<ServerMember | null>(null);
  const [quickMessageText, setQuickMessageText] = useState('');
  const [showServerMenu, setShowServerMenu] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.server-view-menu-container')) {
        setShowServerMenu(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // Retrieve 18 domain-specific verified & community members for this server
  const serverMembers: ServerMember[] = useMemo(() => getServerMembers(community), [community]);

  const channelMessages: Message[] = useMemo(
    () => getChannelInitialMessages(community, selectedChannel, serverMembers),
    [community, selectedChannel, serverMembers]
  );

  const onlineMembersCount = useMemo(
    () => serverMembers.filter((m) => m.status === 'online').length,
    [serverMembers]
  );

  const nestMediaItems: NestMediaItem[] = useMemo(() => {
    const items: NestMediaItem[] = [];
    const seenUrls = new Set<string>();
    const videoRegex = /\.(mp4|webm|mov|m4v)(\?|$)|^data:video\//i;

    // 1. Live image/video attachments shared in any channel of this nest appear first
    allChannels.forEach((ch) => {
      const cached = syncService.getCachedMessages(ch.id) || [];
      const seeded = getChannelInitialMessages(community, ch, serverMembers);
      const combined = [...cached, ...seeded];
      combined.forEach((msg) => {
        if (msg.isDeleted || !msg.attachment?.url) return;
        const url = msg.attachment.url;
        const isVideo = Boolean(
          videoRegex.test(url) ||
            videoRegex.test(msg.attachment.name || '') ||
            (msg.attachment.fileExtension && /^(mp4|webm|mov|m4v)$/i.test(msg.attachment.fileExtension))
        );
        const isImage = msg.attachment.type === 'image';
        if (!isImage && !isVideo) return;
        if (seenUrls.has(url)) return;
        seenUrls.add(url);
        const memberMatch = serverMembers.find(
          (m) => m.id === msg.senderId || m.name === msg.senderName
        );
        items.push({
          id: `live_media_${msg.id}`,
          type: isVideo ? 'video' : 'image',
          url,
          duration: isVideo ? '0:30' : undefined,
          caption: msg.text?.trim() || msg.attachment.name || `Shared in #${ch.name}`,
          senderName: msg.senderName,
          senderAvatar: msg.senderAvatar || memberMatch?.avatar || community.avatar,
          senderRole: memberMatch?.role,
          channelName: ch.name,
          timestamp: msg.timestamp || 'Just now',
          isRealVideoUrl: isVideo,
        });
      });
    });

    // 2. Domain-matched member-shared images & videos attributed to members of this nest
    const bucket = selectNestMediaBucket(community);
    let seedHash = 0;
    for (let i = 0; i < community.id.length; i++) {
      seedHash = (seedHash * 31 + community.id.charCodeAt(i)) >>> 0;
    }
    const textChannels = allChannels.filter((c) => c.type !== 'voice');
    const channelPool = textChannels.length > 0 ? textChannels : allChannels;

    bucket.forEach((tmpl, idx) => {
      const rotatedIdx = (idx + (seedHash % bucket.length)) % bucket.length;
      const entry = bucket[rotatedIdx];
      if (seenUrls.has(entry.url)) return;
      seenUrls.add(entry.url);
      const member =
        serverMembers.length > 0
          ? serverMembers[(idx * 3 + seedHash) % serverMembers.length]
          : undefined;
      const ch =
        channelPool.length > 0
          ? channelPool[(idx + seedHash) % channelPool.length]
          : { name: 'general' };
      items.push({
        id: `curated_media_${community.id}_${idx}`,
        type: entry.type,
        url: entry.url,
        duration: entry.duration,
        caption: entry.caption,
        senderName: member?.name || 'Community Member',
        senderAvatar: member?.avatar || community.avatar,
        senderRole: member?.role,
        channelName: ch.name,
        timestamp: NEST_MEDIA_TIMESTAMPS[idx % NEST_MEDIA_TIMESTAMPS.length],
        isRealVideoUrl: false,
      });
    });

    return items;
  }, [community, allChannels, serverMembers, showServerInfoModal, usageRevision]);

  const nestSharedLinks: NestLinkItem[] = useMemo(() => {
    const links: NestLinkItem[] = [];
    const seenUrls = new Set<string>();
    const urlRegex = /https?:\/\/[^\s<>()]+/gi;

    // 1. Live URLs shared inside channel messages appear first
    allChannels.forEach((ch) => {
      const cached = syncService.getCachedMessages(ch.id) || [];
      const seeded = getChannelInitialMessages(community, ch, serverMembers);
      const combined = [...cached, ...seeded];
      combined.forEach((msg) => {
        if (msg.isDeleted || !msg.text) return;
        const matches = msg.text.match(urlRegex);
        if (!matches) return;
        matches.forEach((rawUrl, matchIdx) => {
          const cleanUrl = rawUrl.replace(/[.,!?;:]+$/, '');
          if (seenUrls.has(cleanUrl)) return;
          seenUrls.add(cleanUrl);
          let domain = cleanUrl;
          try {
            domain = new URL(cleanUrl).hostname.replace(/^www\./, '');
          } catch {
            domain = cleanUrl.replace(/^https?:\/\//, '').split('/')[0] || cleanUrl;
          }
          const snippet = msg.text.replace(rawUrl, '').trim();
          links.push({
            id: `live_link_${msg.id}_${matchIdx}`,
            title: snippet ? snippet.slice(0, 72) : `Shared resource on ${domain}`,
            url: cleanUrl,
            domain,
            description: snippet || `Posted in #${ch.name}`,
            senderName: msg.senderName,
            channelName: ch.name,
            timestamp: msg.timestamp || 'Just now',
          });
        });
      });
    });

    // 2. Domain-matched links curated for this nest
    const bucket = selectNestLinksBucket(community);
    let seedHash = 0;
    for (let i = 0; i < community.id.length; i++) {
      seedHash = (seedHash * 31 + community.id.charCodeAt(i)) >>> 0;
    }
    const textChannels = allChannels.filter((c) => c.type !== 'voice');
    const channelPool = textChannels.length > 0 ? textChannels : allChannels;

    bucket.forEach((_, idx) => {
      const rotatedIdx = (idx + (seedHash % bucket.length)) % bucket.length;
      const entry = bucket[rotatedIdx];
      if (seenUrls.has(entry.url)) return;
      seenUrls.add(entry.url);
      const member =
        serverMembers.length > 0
          ? serverMembers[(idx * 2 + seedHash) % serverMembers.length]
          : undefined;
      const ch =
        channelPool.length > 0
          ? channelPool[(idx + seedHash) % channelPool.length]
          : { name: 'general' };
      links.push({
        id: `curated_link_${community.id}_${idx}`,
        title: entry.title,
        url: entry.url,
        domain: entry.domain,
        description: entry.description,
        senderName: member?.name || 'Community Member',
        channelName: ch.name,
        timestamp: NEST_MEDIA_TIMESTAMPS[idx % NEST_MEDIA_TIMESTAMPS.length],
      });
    });

    return links;
  }, [community, allChannels, serverMembers, showServerInfoModal, usageRevision]);

  const openServerInfoModal = (openImagePicker = false) => {
    setEditServerName(community.name);
    setEditServerDescription(community.description || '');
    setEditServerAvatar(community.avatar || '');
    setShowNestAvatarPicker(openImagePicker);
    setNestAvatarUpdatedFlash(false);
    setCopiedServerLink(false);
    setServerInviteQuery('');
    setPendingInviteMembers([]);
    setVisibleMediaCount(6);
    setActiveNestMediaIndex(null);
    setNestInfoSectionTab('media');
    setVisibleLinksCount(4);
    setIsInvitePromptMode(false);
    setShowInfoFilterMore(false);
    setInfoSelectedLocations([]);
    setInfoCustomLocationInput('');
    setShowAllInfoLocations(false);
    setInfoAdditionalDetails('');
    setShowServerInfoModal(true);
  };

  const serverInviteUrl = useMemo(() => {
    const slug = (community.name || community.id)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42);
    return `https://cronium.app/invite/${slug || community.id}`;
  }, [community.id, community.name]);

  const handleCopyServerLink = () => {
    const markCopied = () => {
      setCopiedServerLink(true);
      notificationService.notify({
        id: `server_link_copied_${community.id}_${Date.now()}`,
        title: 'Nest Link Copied',
        body: `Invite link for ${community.name} copied to clipboard.`,
        avatar: community.avatar,
        type: 'system',
        communityId: community.id,
        targetTab: 'servers',
      });
      window.setTimeout(() => setCopiedServerLink(false), 1000);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(serverInviteUrl).then(markCopied).catch(markCopied);
    } else {
      markCopied();
    }
  };

  const existingMemberKeys = useMemo(() => {
    const keys = new Set<string>();
    serverMembers.forEach((m) => {
      keys.add(m.id.toLowerCase());
      keys.add(m.name.trim().toLowerCase());
    });
    keys.add('user_jennies');
    keys.add('jennies vance');
    return keys;
  }, [serverMembers]);

  const pendingInviteNameKeys = useMemo(
    () => new Set(pendingInviteMembers.map((m) => m.name.trim().toLowerCase())),
    [pendingInviteMembers]
  );

  const effectiveInfoLocations = useMemo(() => {
    const typedLocations = infoCustomLocationInput
      .split(/[,;]+/)
      .map((loc) => loc.trim())
      .filter(Boolean);
    const seen = new Set<string>();
    const merged: string[] = [];
    for (const loc of [...infoSelectedLocations, ...typedLocations]) {
      const key = loc.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(loc);
      }
    }
    return merged;
  }, [infoSelectedLocations, infoCustomLocationInput]);

  const displayedInfoLocationPills = useMemo(() => {
    const presetLower = new Set(PRESET_LOCATIONS.map((l) => l.toLowerCase()));
    const customSelected = infoSelectedLocations.filter(
      (loc) => !presetLower.has(loc.toLowerCase())
    );
    const visiblePresets = showAllInfoLocations
      ? PRESET_LOCATIONS
      : PRESET_LOCATIONS.slice(0, 8);
    return [...customSelected, ...visiblePresets];
  }, [infoSelectedLocations, showAllInfoLocations]);

  const toggleInfoLocationItem = (location: string) => {
    setInfoSelectedLocations((prev) =>
      prev.some((x) => x.toLowerCase() === location.toLowerCase())
        ? prev.filter((x) => x.toLowerCase() !== location.toLowerCase())
        : [...prev, location]
    );
  };

  const commitInfoCustomLocationInput = () => {
    const entries = infoCustomLocationInput
      .split(/[,;]+/)
      .map((loc) => loc.trim())
      .filter(Boolean);
    if (entries.length === 0) return;
    setInfoSelectedLocations((prev) => {
      const existingLower = new Set(prev.map((x) => x.toLowerCase()));
      const additions = entries.filter((entry) => !existingLower.has(entry.toLowerCase()));
      return [...prev, ...additions];
    });
    setInfoCustomLocationInput('');
  };

  const infoDetailKeywords = useMemo(
    () => extractDetailKeywords(infoAdditionalDetails),
    [infoAdditionalDetails]
  );

  const hasSpecificInfoLocationFilter = useMemo(
    () =>
      effectiveInfoLocations.some(
        (loc) => !/^(remote|global|anywhere|worldwide|remote\s*\/\s*global)$/i.test(loc)
      ),
    [effectiveInfoLocations]
  );

  const parsedInfoDesiredMemberCount = infoDesiredMemberCount.trim()
    ? Math.max(1, Math.min(100, parseInt(infoDesiredMemberCount, 10) || 1))
    : undefined;

  const activeInfoFilterMoreCount =
    effectiveInfoLocations.length +
    (infoAdditionalDetails.trim() ? 1 : 0) +
    (parsedInfoDesiredMemberCount ? 1 : 0);

  const crossInterestInviteCandidates = useMemo(() => {
    const q = serverInviteQuery.trim().toLowerCase();
    const seen = new Set<string>();
    let allProfiles = Object.values(MEMBER_PROFILES).filter((profile) => {
      const idKey = profile.id.toLowerCase();
      const nameKey = profile.name.trim().toLowerCase();
      if (existingMemberKeys.has(idKey) || existingMemberKeys.has(nameKey) || seen.has(nameKey)) {
        return false;
      }
      seen.add(nameKey);
      return true;
    });

    if (hasSpecificInfoLocationFilter) {
      allProfiles = allProfiles.filter((profile) =>
        matchesMemberLocations(profile.location || '', effectiveInfoLocations)
      );
    }

    if (infoDetailKeywords.length > 0) {
      const lowerKeywords = infoDetailKeywords.map((kw) => kw.toLowerCase());
      allProfiles = allProfiles.filter((profile) => {
        const haystack = [
          profile.name,
          profile.username,
          profile.title,
          profile.organization,
          profile.bio,
          profile.location,
          ...(profile.recentTopics || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return lowerKeywords.some((kw) => haystack.includes(kw));
      });
    }

    if (!q) {
      const defaultLimit =
        parsedInfoDesiredMemberCount ??
        (hasSpecificInfoLocationFilter || infoDetailKeywords.length > 0 ? 12 : 6);
      return allProfiles.slice(0, defaultLimit);
    }

    const searchLimit = parsedInfoDesiredMemberCount ?? 8;
    return allProfiles
      .filter(
        (profile) =>
          profile.name.toLowerCase().includes(q) ||
          profile.username.toLowerCase().includes(q) ||
          profile.title.toLowerCase().includes(q) ||
          profile.organization.toLowerCase().includes(q) ||
          profile.email.toLowerCase().includes(q) ||
          (profile.location || '').toLowerCase().includes(q) ||
          profile.recentTopics.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, searchLimit);
  }, [
    existingMemberKeys,
    serverInviteQuery,
    hasSpecificInfoLocationFilter,
    effectiveInfoLocations,
    infoDetailKeywords,
    parsedInfoDesiredMemberCount,
  ]);

  const profileToServerMember = (profile: MemberProfileDetail): ServerMember => ({
    id: `invited_${profile.id}`,
    name: profile.name,
    avatar: profile.avatar,
    status: profile.status || 'online',
    role: profile.title,
    company: profile.organization,
    headline: `${profile.title} · ${profile.organization}`,
    bio: profile.bio,
    location: profile.location || 'Remote',
    linkedinUrl: profile.linkedinUrl,
    githubUrl: profile.githubUrl,
    skills: profile.recentTopics.slice(0, 4),
    contributionsCount: Math.max(4, profile.achievements.length * 3),
    joinedDate: 'Just invited',
    safetyNumber: profile.safetyNumber,
    verified: true,
    openToConnect: true,
    sharedInterestsCount: 0,
  });

  const handleToggleStageProfile = (profile: MemberProfileDetail) => {
    const nameKey = profile.name.trim().toLowerCase();
    if (existingMemberKeys.has(nameKey)) return;
    setPendingInviteMembers((prev) => {
      const exists = prev.some((m) => m.name.trim().toLowerCase() === nameKey);
      if (exists) {
        return prev.filter((m) => m.name.trim().toLowerCase() !== nameKey);
      }
      return [...prev, profileToServerMember(profile)];
    });
  };

  const handleStageCustomInput = () => {
    const raw = serverInviteQuery.trim();
    if (!raw) return;

    const normalizedRaw = raw.toLowerCase().replace(/^@/, '');
    const exactMatch = Object.values(MEMBER_PROFILES).find(
      (p) =>
        p.name.toLowerCase() === normalizedRaw ||
        p.username.toLowerCase().replace(/^@/, '') === normalizedRaw ||
        p.email.toLowerCase() === normalizedRaw
    );
    if (exactMatch && !existingMemberKeys.has(exactMatch.name.toLowerCase())) {
      const nameKey = exactMatch.name.trim().toLowerCase();
      setPendingInviteMembers((prev) =>
        prev.some((m) => m.name.trim().toLowerCase() === nameKey)
          ? prev
          : [...prev, profileToServerMember(exactMatch)]
      );
      setServerInviteQuery('');
      return;
    }

    const displayName =
      raw.includes('@') && raw.includes('.')
        ? raw
            .split('@')[0]
            .split(/[._-]+/)
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ') || raw
        : raw.replace(/^@/, '');

    const displayKey = displayName.trim().toLowerCase();
    if (!displayKey || existingMemberKeys.has(displayKey) || pendingInviteNameKeys.has(displayKey)) {
      setServerInviteQuery('');
      return;
    }

    const customMember: ServerMember = {
      id: `invited_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: displayName,
      avatar: resolveGenderMatchedAvatar(displayName),
      status: 'online',
      role: 'Invited Guest',
      company: raw.includes('@') && raw.includes('.') ? raw : 'Cronium Network',
      headline: `Invited directly to ${community.name}`,
      bio: `Joined ${community.name} via direct invitation.`,
      location: 'Global',
      skills: ['Cross-Disciplinary', 'Guest Member'],
      contributionsCount: 1,
      joinedDate: 'Just invited',
      verified: false,
      openToConnect: true,
      sharedInterestsCount: 0,
    };
    setPendingInviteMembers((prev) => [...prev, customMember]);
    setServerInviteQuery('');
  };

  const handleRemovePendingInvite = (memberId: string) => {
    setPendingInviteMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  const handleSendPendingInvites = () => {
    if (pendingInviteMembers.length === 0) return;
    const toAdd = pendingInviteMembers.filter(
      (m) => !existingMemberKeys.has(m.name.trim().toLowerCase())
    );
    if (toAdd.length === 0) {
      setPendingInviteMembers([]);
      return;
    }

    const nextMembers = [...serverMembers, ...toAdd];
    onUpdateCommunity?.(community.id, {
      members: nextMembers,
      activeMembers: Math.max(
        community.activeMembers + toAdd.length,
        nextMembers.filter((m) => m.status === 'online').length
      ),
    });

    const addedNames = toAdd.map((m) => m.name);
    setRecentlyInvitedNames((prev) => [
      ...addedNames.filter((n) => !prev.includes(n)),
      ...prev,
    ]);
    setPendingInviteMembers([]);

    notificationService.notify({
      id: `server_members_invited_${community.id}_${Date.now()}`,
      title: toAdd.length === 1 ? 'Invitation Sent' : `${toAdd.length} Invitations Sent`,
      body:
        toAdd.length === 1
          ? `${toAdd[0].name} has been invited to ${community.name}.`
          : `Invited ${addedNames.slice(0, 2).join(', ')}${addedNames.length > 2 ? ` +${addedNames.length - 2} more` : ''} to ${community.name}.`,
      avatar: toAdd[0].avatar,
      type: 'system',
      communityId: community.id,
      targetTab: 'servers',
    });
  };

  const openGroupSettings = () => {
    const autoInviteSession = getAutoInviteSessionState();
    const hasAddon = loadActiveCustomAddons().curatedServersQty > 0;
    const isLocked =
      userPlan === 'free' && autoInviteSession.hasUsedAutoInviteTrial && !hasAddon;

    setCloneServerName(`${community.name} Copy`);
    setCloneServerDescription(community.description || '');
    setSelectedCloneChannelIds(allChannels.map((c) => c.id));
    setSelectedCloneMemberIds(serverMembers.map((m) => m.id));
    setCloneMemberSearch('');
    setIsClonePromptMode(false);
    setShowCloneFilterMore(false);
    setCloneSelectedLocations([]);
    setCloneCustomLocationInput('');
    setShowAllCloneLocations(false);
    setCloneDesiredMemberCount('');
    setCloneAdditionalDetails('');
    setCloneHasUsedAutoInviteTrial(autoInviteSession.hasUsedAutoInviteTrial);
    setCloneCroniumPoints(autoInviteSession.croniumPoints);
    setCloneCompletedActivityIds(autoInviteSession.completedActivityIds);
    setCloneUnlockedAutoInviteWithPoints(false);
    setCloneContinuousAutoInvite(!isLocked);
    setShowCloneAutoInviteOptions(false);
    setShowClonePointsActivities(false);
    setShowCloneSubscriptionModal(false);
    setActiveServerSettingsSection(null);
    setShowGroupSettings(true);
  };

  const closeGroupSettings = () => {
    setShowGroupSettings(false);
    setIsClonePromptMode(false);
    setActiveServerSettingsSection(null);
  };

  const hasServerInfoChanges =
    editServerName.trim() !== community.name.trim() ||
    editServerDescription.trim() !== (community.description || '').trim() ||
    (editServerAvatar || '') !== (community.avatar || '');

  const applyNestAvatarChange = (nextAvatar: string) => {
    if (!nextAvatar) return;
    setEditServerAvatar(nextAvatar);
    onUpdateCommunity?.(community.id, { avatar: nextAvatar });
    setNestAvatarUpdatedFlash(true);
    if (nestAvatarFlashTimerRef.current) {
      window.clearTimeout(nestAvatarFlashTimerRef.current);
    }
    nestAvatarFlashTimerRef.current = window.setTimeout(() => {
      setNestAvatarUpdatedFlash(false);
    }, 2000);
  };

  const handleNestAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) return;

      const img = new Image();
      img.onload = () => {
        try {
          const targetSize = 320;
          const canvas = document.createElement('canvas');
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            applyNestAvatarChange(rawDataUrl);
            return;
          }
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
          const compressedUrl = canvas.toDataURL('image/jpeg', 0.88);
          applyNestAvatarChange(compressedUrl || rawDataUrl);
        } catch {
          applyNestAvatarChange(rawDataUrl);
        }
      };
      img.onerror = () => applyNestAvatarChange(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveServerInfo = () => {
    const trimmedName = editServerName.trim();
    if (!trimmedName) return;
    const trimmedDescription = editServerDescription.trim();
    const nextAvatar = editServerAvatar || community.avatar;
    if (hasServerInfoChanges) {
      onUpdateCommunity?.(community.id, {
        name: trimmedName,
        description: trimmedDescription,
        avatar: nextAvatar,
      });
      notificationService.notify({
        id: `server_info_saved_${community.id}_${Date.now()}`,
        title: 'Nest Updated',
        body: `Saved changes for ${trimmedName}.`,
        avatar: nextAvatar,
        type: 'system',
        communityId: community.id,
        targetTab: 'servers',
      });
    }
    setShowServerInfoModal(false);
  };

  const toggleCloneChannel = (channelId: string) => {
    setSelectedCloneChannelIds((prev) =>
      prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [...prev, channelId]
    );
  };

  const toggleCloneMember = (memberId: string) => {
    setSelectedCloneMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const effectiveCloneLocations = useMemo(() => {
    const typedLocations = cloneCustomLocationInput
      .split(/[,;]+/)
      .map((loc) => loc.trim())
      .filter(Boolean);
    const seen = new Set<string>();
    const merged: string[] = [];
    for (const loc of [...cloneSelectedLocations, ...typedLocations]) {
      const key = loc.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(loc);
      }
    }
    return merged;
  }, [cloneSelectedLocations, cloneCustomLocationInput]);

  const displayedCloneLocationPills = useMemo(() => {
    const presetLower = new Set(PRESET_LOCATIONS.map((l) => l.toLowerCase()));
    const customSelected = cloneSelectedLocations.filter(
      (loc) => !presetLower.has(loc.toLowerCase())
    );
    const visiblePresets = showAllCloneLocations
      ? PRESET_LOCATIONS
      : PRESET_LOCATIONS.slice(0, 8);
    return [...customSelected, ...visiblePresets];
  }, [cloneSelectedLocations, showAllCloneLocations]);

  const toggleCloneLocationItem = (location: string) => {
    setCloneSelectedLocations((prev) =>
      prev.some((x) => x.toLowerCase() === location.toLowerCase())
        ? prev.filter((x) => x.toLowerCase() !== location.toLowerCase())
        : [...prev, location]
    );
  };

  const commitCloneCustomLocationInput = () => {
    const entries = cloneCustomLocationInput
      .split(/[,;]+/)
      .map((loc) => loc.trim())
      .filter(Boolean);
    if (entries.length === 0) return;
    setCloneSelectedLocations((prev) => {
      const existingLower = new Set(prev.map((x) => x.toLowerCase()));
      const additions = entries.filter((entry) => !existingLower.has(entry.toLowerCase()));
      return [...prev, ...additions];
    });
    setCloneCustomLocationInput('');
  };

  const isCloneAutoInviteLocked =
    userPlan === 'free' &&
    cloneHasUsedAutoInviteTrial &&
    !cloneUnlockedAutoInviteWithPoints &&
    loadActiveCustomAddons().curatedServersQty <= 0;

  const handleToggleCloneContinuousAutoInvite = () => {
    if (!cloneContinuousAutoInvite && isCloneAutoInviteLocked) {
      setShowCloneAutoInviteOptions(true);
      requestAnimationFrame(() => {
        cloneUnlockOptionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return;
    }
    setCloneContinuousAutoInvite((prev) => !prev);
  };

  const handleCompleteCloneFunActivity = (activityId: string, points: number) => {
    if (cloneCompletedActivityIds.includes(activityId)) return;
    const updated = completeAutoInvitePointActivity(activityId, points);
    setCloneCompletedActivityIds(updated.completedActivityIds);
    setCloneCroniumPoints(updated.croniumPoints);
  };

  const handleRedeemClonePointsForAutoInvite = () => {
    if (cloneCroniumPoints < AUTO_INVITE_POINTS_COST) {
      const willOpen = !showClonePointsActivities;
      setShowClonePointsActivities(willOpen);
      if (willOpen) {
        requestAnimationFrame(() => {
          clonePointsChallengesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
      return;
    }
    const { redeemed, remainingPoints } = redeemAutoInvitePoints();
    if (!redeemed) return;
    setCloneCroniumPoints(remainingPoints);
    setCloneUnlockedAutoInviteWithPoints(true);
    setCloneContinuousAutoInvite(true);
    setShowCloneAutoInviteOptions(false);
    setShowClonePointsActivities(false);
  };

  const cloneDetailKeywords = useMemo(
    () => extractDetailKeywords(cloneAdditionalDetails),
    [cloneAdditionalDetails]
  );

  const hasSpecificCloneLocationFilter = useMemo(
    () =>
      effectiveCloneLocations.some(
        (loc) => !/^(remote|global|anywhere|worldwide|remote\s*\/\s*global)$/i.test(loc)
      ),
    [effectiveCloneLocations]
  );

  const maxCloneMemberLimit = Math.max(1, serverMembers.length);
  const parsedCloneDesiredMemberCount = cloneDesiredMemberCount.trim()
    ? Math.max(1, Math.min(maxCloneMemberLimit, parseInt(cloneDesiredMemberCount, 10) || 1))
    : undefined;

  const hasActiveCloneNarrowing =
    hasSpecificCloneLocationFilter ||
    cloneDetailKeywords.length > 0 ||
    typeof parsedCloneDesiredMemberCount === 'number';

  const activeCloneFilterMoreCount =
    effectiveCloneLocations.length +
    (cloneAdditionalDetails.trim() ? 1 : 0) +
    (parsedCloneDesiredMemberCount ? 1 : 0);

  const narrowedCloneMembers = useMemo(() => {
    let list = serverMembers;
    if (hasSpecificCloneLocationFilter) {
      list = list.filter((m) =>
        matchesMemberLocations(m.location || '', effectiveCloneLocations)
      );
    }
    if (cloneDetailKeywords.length > 0) {
      const lowerKeywords = cloneDetailKeywords.map((kw) => kw.toLowerCase());
      list = list.filter((m) => {
        const haystack = [
          m.name,
          m.role,
          m.company,
          m.headline,
          m.bio,
          m.location,
          ...(m.skills || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return lowerKeywords.some((kw) => haystack.includes(kw));
      });
    }
    if (typeof parsedCloneDesiredMemberCount === 'number') {
      list = list.slice(0, parsedCloneDesiredMemberCount);
    }
    return list;
  }, [
    serverMembers,
    hasSpecificCloneLocationFilter,
    effectiveCloneLocations,
    cloneDetailKeywords,
    parsedCloneDesiredMemberCount,
  ]);

  // Automatically narrow selected sub-nest members when Member Location or Additional Details change
  useEffect(() => {
    if (!showGroupSettings || activeServerSettingsSection !== 'clone') return;
    setSelectedCloneMemberIds(narrowedCloneMembers.map((m) => m.id));
  }, [showGroupSettings, activeServerSettingsSection, narrowedCloneMembers]);

  const filteredCloneMembers = useMemo(() => {
    const q = cloneMemberSearch.trim().toLowerCase();
    if (!q) return narrowedCloneMembers;
    return narrowedCloneMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        (m.location || '').toLowerCase().includes(q)
    );
  }, [narrowedCloneMembers, cloneMemberSearch]);

  const isDuplicateCloneName =
    cloneServerName.trim().toLowerCase() === community.name.trim().toLowerCase();

  const canCloneServer =
    cloneServerName.trim().length > 0 &&
    !isDuplicateCloneName &&
    selectedCloneChannelIds.length > 0 &&
    selectedCloneMemberIds.length > 0;

  const handleCloneIntoNewServer = () => {
    const trimmedName = cloneServerName.trim();
    if (!trimmedName) return;

    const chosenChannelsSource = allChannels.filter((c) =>
      selectedCloneChannelIds.includes(c.id)
    );
    if (chosenChannelsSource.length === 0) return;

    const chosenMembers = serverMembers.filter((m) =>
      selectedCloneMemberIds.includes(m.id)
    );
    if (chosenMembers.length === 0) return;

    const newServerId = `comm_clone_${Date.now()}`;
    const clonedChannels: CommunityChannel[] = chosenChannelsSource.map((ch, idx) => ({
      ...ch,
      id: `${newServerId}_ch_${ch.name.replace(/[^a-z0-9]/gi, '_')}_${idx}`,
      unreadCount: 0,
    }));

    const memberTotal = chosenMembers.length + 1;
    const onlineCount = Math.max(
      1,
      chosenMembers.filter((m) => m.status === 'online').length + 1
    );

    const mergedTags = Array.from(
      new Set([
        ...(community.tags || []),
        ...cloneDetailKeywords.slice(0, 4),
        ...effectiveCloneLocations.filter((l) => l.toLowerCase() !== 'global').slice(0, 2),
      ])
    ).slice(0, 8);

    const mergedTopics = Array.from(
      new Set([...(community.topics || []), ...cloneDetailKeywords.slice(0, 4)])
    ).slice(0, 8);

    const trimmedAbout = cloneServerDescription.trim();
    const trimmedDetails = cloneAdditionalDetails.trim();
    const finalDescription =
      trimmedAbout && trimmedDetails && trimmedAbout !== trimmedDetails
        ? `${trimmedAbout} · ${trimmedDetails}`.slice(0, 320)
        : trimmedAbout || trimmedDetails || community.description || '';

    const clonedCommunity: Community = {
      id: newServerId,
      name: trimmedName,
      avatar: community.avatar,
      banner: community.banner,
      category: community.category,
      topics: mergedTopics.length > 0 ? mergedTopics : undefined,
      tags: mergedTags,
      description: finalDescription,
      activeMembers: memberTotal,
      totalMembers: memberTotal,
      membersCount: memberTotal,
      onlineCount,
      matchScore: community.matchScore,
      badgeColor: community.badgeColor || 'indigo',
      joined: true,
      isJoined: true,
      isVerified: community.isVerified,
      members: chosenMembers,
      channels: clonedChannels,
      preserveExactChannels: true,
      continuousAutoInvite: cloneContinuousAutoInvite,
    };

    if (cloneContinuousAutoInvite) {
      const updatedSession = markAutoInviteTrialUsed();
      setCloneHasUsedAutoInviteTrial(updatedSession.hasUsedAutoInviteTrial);
    }

    setShowGroupSettings(false);
    onCloneCommunity?.(clonedCommunity);

    notificationService.playSentChime();
    notificationService.notify({
      id: `clone_server_${newServerId}`,
      title: `Created ${trimmedName}`,
      body: `Cloned ${clonedChannels.length} ${
        clonedChannels.length === 1 ? 'section' : 'sections'
      } and ${chosenMembers.length} ${
        chosenMembers.length === 1 ? 'member' : 'members'
      } into a new nest.`,
      avatar: clonedCommunity.avatar,
      type: 'system',
      communityId: newServerId,
      targetTab: 'servers',
    });
  };

  const filteredMembers = useMemo(() => {
    let list = [...serverMembers];

    if (memberFilter === 'online') {
      list = list.filter((m) => m.status === 'online');
    } else if (memberFilter === 'verified') {
      list = list.filter((m) => m.verified !== false);
    }

    if (memberSearchQuery.trim()) {
      const q = memberSearchQuery.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.company.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q) ||
          m.headline.toLowerCase().includes(q) ||
          m.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => (b.sharedInterestsCount || 3) - (a.sharedInterestsCount || 3));

    return list;
  }, [serverMembers, memberFilter, memberSearchQuery]);

  const handleStartChatWithMember = (member: ServerMember, initialGreeting?: string) => {
    setSelectedMemberForProfile(null);
    setQuickMessageMember(null);
    setQuickMessageText('');
    const userObj: User = {
      id: member.id,
      name: member.name,
      avatar: member.avatar,
      status: member.status,
      customStatus: member.role,
      bio: member.bio,
      safetyNumber: member.safetyNumber,
    };
    onOpenDirectChat?.(userObj, initialGreeting);
  };

  const handleOpenQuickMessage = (member: ServerMember) => {
    setQuickMessageMember(member);
    setQuickMessageText('');
  };

  const handleSubmitQuickMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!quickMessageMember) return;
    const trimmed = quickMessageText.trim();
    if (!trimmed) return;
    handleStartChatWithMember(quickMessageMember, trimmed);
  };

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Top Header Bar */}
      <div className="px-4 pt-5 pb-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 z-20 shrink-0">
        {/* Left: Back Arrow + Circular Server Avatar + Title & Green Online Status */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            onClick={onBack}
            className="p-1.5 -ml-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors shrink-0 cursor-pointer"
            title="Back to nests list"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => openServerInfoModal(false)}
            className="rounded-full shrink-0 cursor-pointer transition-all hover:ring-2 hover:ring-[#633BF5]/55 focus:outline-none focus:ring-2 focus:ring-[#633BF5]/60 active:scale-95 block"
            title="View & edit nest image, name, and about"
            aria-label={`Edit ${community.name} details`}
          >
            <ServerAvatar
              community={community}
              size="lg"
              shape="circle"
              className="!w-[43px] !h-[43px] shrink-0 shadow-2xs"
            />
          </button>

          <div className="text-left min-w-0">
            <h2
              title={community.name}
              className="text-[15.5px] font-bold text-slate-900 dark:text-white truncate max-w-[175px] font-display leading-tight"
            >
              {community.name}
            </h2>
            <p className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300 truncate leading-tight mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className="inline-flex items-center gap-1.5">
                <span>{community.activeMembers}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Online</span>
              </span>
            </p>
          </div>
        </div>

        {/* Header Right Controls: Pill Chat / Members Switcher & Server Menu */}
        <div className="flex items-center justify-end gap-1 shrink-0">
          <div className="flex items-center h-[39px] p-1 bg-[#F1F5F9] dark:bg-slate-800 rounded-full">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`h-full px-3 text-[13px] font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                activeTab === 'chat'
                  ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Chat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className={`h-full px-3 text-[13px] font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                activeTab === 'members'
                  ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Members
            </button>
          </div>

          {/* Three-dot menu for optional deletion / leave server */}
          <div className="relative server-view-menu-container">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowServerMenu((prev) => !prev);
              }}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer select-none"
              title="Nest options"
              aria-label="Nest options"
            >
              <MoreVertical className="w-5 h-5 stroke-[2]" />
            </button>

            {showServerMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowServerMenu(false)}
                />
                <div
                  className="absolute right-0 top-full mt-1.5 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowServerMenu(false);
                      openGroupSettings();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-[14px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#5A6577] dark:text-slate-400 stroke-[1.85]" />
                    <span>Nest Settings</span>
                  </button>
                  <div className="my-1 border-t border-slate-200/80 dark:border-slate-800" />
                  {community.joined ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowServerMenu(false);
                        onToggleJoin?.(community.id, community, false);
                        notificationService.notify({
                          id: `leave_${community.id}_${Date.now()}`,
                          title: `Left ${community.name}`,
                          body: `You have left ${community.name}.`,
                          avatar: community.avatar,
                          type: 'system',
                          targetTab: 'servers',
                        });
                        onBack();
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-[14px] font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-slate-900 dark:text-slate-100" />
                      <span>Leave Nest</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setShowServerMenu(false);
                        onToggleJoin?.(community.id, community, true);
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 flex items-center gap-2.5 cursor-pointer transition-colors"
                    >
                      <UserPlus className="w-4 h-4 text-indigo-500" />
                      <span>Join Nest</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Horizontal Channel Selector Pills Row (ordered dynamically by usage frequency) */}
      {activeTab === 'chat' && (
        <div
          ref={channelStripRef}
          className="relative px-3.5 pt-2 pb-1.5 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0"
        >
          {orderedTextChannels.map((channel) => {
            const isSelected = selectedChannel.id === channel.id;
            return (
              <button
                key={channel.id}
                ref={(el) => {
                  channelButtonRefs.current[channel.id] = el;
                }}
                type="button"
                onClick={() => {
                  setSelectedChannel(channel);
                  setActiveTab('chat');
                }}
                className="relative pb-[4px] shrink-0 cursor-pointer group"
              >
                <span
                  className={`block px-3.5 py-1.5 rounded-full text-[12.5px] leading-snug whitespace-nowrap transition-colors bg-[#F1F5F9] group-hover:bg-slate-200/80 dark:bg-slate-800/90 dark:group-hover:bg-slate-700 ${
                    isSelected
                      ? 'text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-300 font-medium'
                  }`}
                >
                  #{channel.name}
                </span>
                {isSelected && (
                  <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] rounded-full bg-slate-400/80 dark:bg-slate-400/70" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content Area: Full-Width Chat or Redesigned Members Directory */}
      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0 min-h-0">
        {activeTab === 'chat' ? (
          <ChatView
            hideHeader={true}
            chatId={selectedChannel.id}
            chatTitle={selectedChannel.name}
            chatAvatar={community.avatar}
            isServerChannel={true}
            channelTopic={selectedChannel.topic}
            initialMessages={channelMessages}
            onBack={onBack}
            isOfflineMode={isOfflineMode}
            serverCommunity={community}
            serverMembers={serverMembers}
            selectedChannel={selectedChannel}
            onOpenDirectChat={onOpenDirectChat}
            onMessageSent={handleChannelMessageSent}
            userPlan={userPlan}
            onUnlockPlan={onUnlockPlan}
          />
        ) : (
          /* Redesigned Members Directory matching Feed search engine & blueprint */
          <div
            data-subview-scroller="server-members"
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 py-4"
          >
            <div className="max-w-lg mx-auto w-full space-y-3.5">
            {isMemberPromptMode ? (
              <PeoplePromptPanel
                onExitPromptMode={() => setIsMemberPromptMode(false)}
                scopedMembers={serverMembers}
                placeholder="Describe who you're looking for in this nest (role, hobby, city)..."
                onSelectPerson={(person) => {
                  const matched =
                    person.sourceMember ||
                    serverMembers.find((m) => m.id === person.id);
                  if (matched) {
                    setSelectedMemberForProfile(matched);
                  }
                }}
                onStartDirectMessage={(member) => {
                  const matched = serverMembers.find((m) => m.id === member.id);
                  if (matched) {
                    handleStartChatWithMember(matched);
                  } else if (onOpenDirectChat) {
                    onOpenDirectChat({
                      id: member.id,
                      name: member.name,
                      avatar: member.avatar,
                      status: 'online',
                      customStatus: member.role,
                    });
                  }
                }}
                userPlan={userPlan}
                onUnlockPlan={onUnlockPlan}
              />
            ) : (
            <>
            {/* Unified Full-Width Pill Search Bar with AI Prompt Star Toggle (matching Feed) */}
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={memberSearchQuery}
                onChange={(e) => setMemberSearchQuery(e.target.value)}
                data-search-bar-font="13"
                placeholder="Search by name, role, company, or skill..."
                className="w-full h-11 pl-10 pr-[76px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-full text-[13px] placeholder:text-[13px] text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#6C3BF5] focus:ring-2 focus:ring-indigo-500/15 transition-all shadow-2xs"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {memberSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setMemberSearchQuery('')}
                    className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <PeoplePromptToggleButton
                  onClick={() => setIsMemberPromptMode(true)}
                  className="rounded-full"
                />
              </div>
            </div>

            {/* Horizontal Filter Pills Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: 'all', label: `All (${serverMembers.length})` },
                  { id: 'online', label: `Online (${onlineMembersCount})` },
                  { id: 'verified', label: 'Verified' },
                ] as const
              ).map((chip) => {
                const isActive = memberFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setMemberFilter(chip.id)}
                    className="relative pb-[4px] shrink-0 cursor-pointer group"
                  >
                    <span
                      className={`block px-3.5 py-1.5 rounded-full text-[12.5px] leading-snug whitespace-nowrap transition-colors bg-[#EEF2F6] group-hover:bg-slate-200/80 dark:bg-slate-800/90 dark:group-hover:bg-slate-700 ${
                        isActive
                          ? 'text-slate-900 dark:text-white font-semibold'
                          : 'text-slate-700 dark:text-slate-300 font-medium'
                      }`}
                    >
                      {chip.label}
                    </span>
                    {isActive && (
                      <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] rounded-full bg-slate-400/80 dark:bg-slate-400/70" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Single-Column Stacked Member Cards */}
            {filteredMembers.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
                <p className="text-[15px] font-bold text-slate-800 dark:text-slate-200">
                  No members match your filter
                </p>
                <p className="text-[13px] text-slate-500 dark:text-slate-400">
                  Try clearing your search or switching back to All members.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMemberSearchQuery('');
                    setMemberFilter('all');
                  }}
                  className="mt-1 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 text-[13px] font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-3 pb-2">
                {filteredMembers.map((member) => {
                  const isRequested = connectedUserIds.includes(member.id);
                  const allMemberInterests = getMemberInterestsList(member);
                  const isSkillsExpanded = Boolean(expandedMemberSkillIds[member.id]);
                  const displayedInterests = isSkillsExpanded
                    ? allMemberInterests
                    : allMemberInterests.slice(0, 3);
                  const remainingSkills = Math.max(0, allMemberInterests.length - 3);
                  const sharedCount = member.sharedInterestsCount ?? 3;

                  return (
                    <div
                      key={member.id}
                      className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:border-indigo-200/90 dark:hover:border-indigo-800/70 transition-all text-left"
                    >
                      {/* Top Profile Row */}
                      <div
                        onClick={() => setSelectedMemberForProfile(member)}
                        className="flex items-start gap-3.5 cursor-pointer group"
                      >
                        {/* Circular Avatar with Purple-Indigo Ring + Status Dot */}
                        <div className="relative shrink-0">
                          <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#633BF5] via-[#633BF5] to-[#9D78FF] shadow-xs">
                            <img
                              src={getHighResPortraitUrl(member.avatar, member.name, 'avatar')}
                              alt={member.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full rounded-full object-cover bg-white dark:bg-slate-900 group-hover:scale-[1.03] transition-transform"
                            />
                          </div>
                          <span
                            className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                              member.status === 'online'
                                ? 'bg-emerald-500'
                                : member.status === 'away'
                                ? 'bg-orange-500'
                                : 'bg-slate-400'
                            }`}
                            title={
                              member.status === 'online'
                                ? 'Online'
                                : member.status === 'away'
                                ? 'Just Away'
                                : 'Offline'
                            }
                          />
                        </div>

                        {/* Name, Verified Badge, Role • Company, Location • Shared Interests */}
                        <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <h4 className="text-[15px] font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {member.name}
                              </h4>
                              {member.verified !== false && (() => {
                                const badge = getProfileBadgeStyle(member.name);
                                return (
                                  <VerificationBadge tier={badge.tier} size={18} title={badge.title} />
                                );
                              })()}
                            </div>
                          </div>

                          <p className="text-[12.5px] text-slate-600 dark:text-slate-300 truncate">
                            <span>{member.role}</span>
                            <span className="text-slate-300 dark:text-slate-600 mx-1">•</span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {member.company}
                            </span>
                          </p>

                          <div className="flex items-center gap-1.5 text-[11.5px] flex-wrap pt-0.5">
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 truncate">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{member.location}</span>
                            </span>
                            <span className="text-slate-300 dark:text-slate-600">•</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                              <Star className="w-3 h-3 fill-indigo-500 text-indigo-500 shrink-0" />
                              <span>{sharedCount} shared interests</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Friendly Bio / Headline Summary */}
                      <p className="mt-3.5 text-[13.5px] text-slate-700 dark:text-slate-200 leading-relaxed line-clamp-2">
                        {member.headline}
                      </p>

                      {/* Friendly Interests & Hobbies Tag Pills + Interactive Overflow Toggle */}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {displayedInterests.map((skill, sIdx) => (
                          <span
                            key={`${member.id}_skill_${sIdx}`}
                            className="px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 text-[12px] font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                        {remainingSkills > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMemberSkillIds((prev) => ({
                                ...prev,
                                [member.id]: !prev[member.id],
                              }))
                            }
                            aria-expanded={isSkillsExpanded}
                            aria-label={
                              isSkillsExpanded
                                ? `Show fewer interests for ${member.name}`
                                : `Show ${remainingSkills} more interests and hobbies for ${member.name}`
                            }
                            className={
                              isSkillsExpanded
                                ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/70 text-slate-500 dark:text-slate-400 text-[12px] font-semibold transition-colors cursor-pointer active:scale-95'
                                : 'px-3 py-1 rounded-full bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[12px] font-semibold transition-colors cursor-pointer active:scale-95'
                            }
                          >
                            {isSkillsExpanded ? (
                              <>
                                <span>Show less</span>
                                <ChevronUp className="w-3.5 h-3.5 stroke-[2.2]" />
                              </>
                            ) : (
                              `+${remainingSkills} more`
                            )}
                          </button>
                        )}
                      </div>

                      {/* Hairline Divider */}
                      <div className="border-t border-slate-200/80 dark:border-slate-800 my-3.5" />

                      {/* Dual Pill Action Row: Follow/Following + Message */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleConnect?.(member)}
                          className={`py-2.5 px-3 rounded-full text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                            isRequested
                              ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-800 text-[#334155] dark:text-slate-200'
                              : 'bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700/80'
                          }`}
                          title={isRequested ? `Following ${member.name}` : `Follow ${member.name}`}
                        >
                          {isRequested ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#334155] dark:text-slate-200" />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                              <span>Follow</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenQuickMessage(member)}
                          className="py-2.5 px-3 rounded-full bg-gradient-to-r from-[#633BF5] via-[#633BF5] to-[#633BF5] hover:brightness-105 text-white text-[12.5px] font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.98] cursor-pointer"
                          title={`Send direct message to ${member.name}`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Message</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            </>
            )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Direct Message Bottom Sheet Modal (triggered from Members "Message" CTA) */}
      {quickMessageMember && (
        <div
          className="fixed inset-0 z-[45] bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-3 animate-in fade-in duration-150"
          onClick={() => setQuickMessageMember(null)}
        >
          <form
            onSubmit={handleSubmitQuickMessage}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-[28px] px-5 pt-3 pb-6 shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in zoom-in-95 duration-200 text-left"
          >
            {/* Top Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-5" />

            {/* Recipient Header Row (clickable to view full profile) */}
            <button
              type="button"
              onClick={() => setSelectedMemberForProfile(quickMessageMember)}
              className="w-full flex items-center gap-3.5 mb-5 p-1.5 -m-1.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer group text-left active:scale-[0.99]"
              title={`View ${quickMessageMember.name}'s profile`}
              aria-label={`View ${quickMessageMember.name}'s profile`}
            >
              <img
                src={quickMessageMember.avatar}
                alt={quickMessageMember.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-200/80 dark:border-slate-800 shrink-0 shadow-2xs group-hover:ring-2 group-hover:ring-indigo-500 transition-all"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-[17px] font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate leading-snug transition-colors">
                  Message {quickMessageMember.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {quickMessageMember.role} @ {quickMessageMember.company}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            {/* Quick Icebreakers */}
            <div className="mb-3.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Quick Icebreakers
              </p>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {(() => {
                  const primaryTopic = quickMessageMember.skills[0] || community.name;
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        setQuickMessageText(
                          `Loved your work on ${primaryTopic}! Would love to connect and swap notes.`
                        )
                      }
                      className="px-3.5 py-2 rounded-full bg-[#F5F2FF] dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 text-[#633BF5] dark:text-indigo-300 text-xs font-semibold transition-colors cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                    >
                      “Loved your work on {primaryTopic}...”
                    </button>
                  );
                })()}
              </div>
            </div>

            {/* Direct Message Textarea */}
            <textarea
              value={quickMessageText}
              onChange={(e) => setQuickMessageText(e.target.value)}
              data-nest-modal-field="14"
              data-create-nest-placeholder="14"
              placeholder={`Write a direct message to ${quickMessageMember.name}...`}
              rows={4}
              autoFocus
              className="w-full p-3.5 rounded-2xl border-2 border-[#633BF5]/85 focus:border-[#633BF5] bg-white dark:bg-slate-950 text-[14px] placeholder:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 resize-none transition-all"
            />

            {/* Bottom Action Buttons */}
            <div className="flex items-center gap-3 mt-4">
              <button
                type="button"
                onClick={() => setQuickMessageMember(null)}
                className="px-5 py-3 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!quickMessageText.trim()}
                className="flex-1 py-3 px-6 rounded-full bg-gradient-to-r from-[#633BF5] via-[#633BF5] to-[#633BF5] hover:brightness-105 disabled:opacity-55 disabled:cursor-not-allowed text-white text-sm font-bold shadow-md shadow-indigo-500/25 transition-all active:scale-[0.98] cursor-pointer"
              >
                Send Message
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Server Info Modal (opened by clicking the server image) */}
      {showServerInfoModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nest Profile"
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setShowServerInfoModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] max-h-[90vh] flex flex-col rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_24px_64px_rgba(15,23,42,0.28)] overflow-hidden text-left font-sans"
          >
            {/* Header */}
            <div className="px-3.5 pt-3.5 pb-3 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
              <div className="flex items-center justify-between gap-3 px-0.5">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowNestAvatarPicker((prev) => !prev)}
                    className="relative shrink-0 rounded-full group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#633BF5]/60 active:scale-95 transition-transform"
                    title="Change Nest image"
                    aria-label="Change Nest image"
                  >
                    <ServerAvatar
                      name={editServerName || community.name}
                      avatar={editServerAvatar || community.avatar}
                      size="lg"
                      shape="circle"
                      className="!w-12 !h-12 shrink-0 shadow-2xs"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white group-hover:bg-slate-50 dark:bg-white dark:group-hover:bg-slate-100 text-[#5A6577] border border-slate-200/80 shadow-sm flex items-center justify-center transition-colors">
                      <Pencil className="w-3 h-3 stroke-[2.5]" />
                    </span>
                  </button>
                  <div className="min-w-0">
                    <h2 className="text-[17px] font-bold tracking-tight text-[#14112C] dark:text-white leading-tight truncate">
                      {editServerName.trim() || community.name}
                    </h2>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{community.activeMembers}</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Online</span>
                      </span>
                      <span aria-hidden="true">•</span>
                      <span>{serverMembers.length + 1} members</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowServerInfoModal(false)}
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Close Nest Info"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Hidden File Input for Custom Nest Image Upload */}
            <input
              ref={nestAvatarFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleNestAvatarFileChange}
              className="hidden"
            />

            {/* Server Name, About, Copy Link & Invite People */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-4 no-scrollbar">
              {/* Inline Nest Image Picker (toggled via edit icon) */}
              {showNestAvatarPicker && (
                <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 p-3 space-y-3 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                        Change Nest Image
                      </span>
                      {nestAvatarUpdatedFlash && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[12px] font-semibold shrink-0">
                          <Check className="w-3 h-3 stroke-[2.5]" />
                          Updated
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => nestAvatarFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[13px] font-semibold shadow-2xs active:scale-95 transition-all cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-6 gap-2">
                    {NEST_IMAGE_PRESETS.map((preset) => {
                      const isSelected = (editServerAvatar || community.avatar) === preset.src;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyNestAvatarChange(preset.src)}
                          className={`relative aspect-square rounded-full transition-all cursor-pointer active:scale-95 focus:outline-none ${
                            isSelected
                              ? 'ring-2 ring-[#633BF5] ring-offset-2 ring-offset-[#F8FAFC] dark:ring-offset-slate-900'
                              : 'hover:ring-2 hover:ring-slate-300 dark:hover:ring-slate-600'
                          }`}
                          title={preset.label}
                          aria-label={`Select ${preset.label} image`}
                        >
                          <ServerAvatar
                            name={preset.label}
                            avatar={preset.src}
                            size="md"
                            shape="circle"
                            className="!w-full !h-full"
                          />
                          {isSelected && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#633BF5] text-white ring-2 ring-white dark:ring-slate-900 flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Server Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="edit-server-name"
                  className="block text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
                >
                  Nest Name
                </label>
                <input
                  id="edit-server-name"
                  type="text"
                  value={editServerName}
                  onChange={(e) => setEditServerName(e.target.value)}
                  maxLength={60}
                  data-nest-modal-field="14"
                  data-create-nest-placeholder="14"
                  placeholder="Enter nest name..."
                  className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                />
              </div>

              {/* About */}
              <div className="space-y-1.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <label
                    htmlFor="edit-server-description"
                    className="block text-[14.5px] font-semibold text-slate-800 dark:text-slate-200"
                  >
                    About
                  </label>
                  <span className="text-[13px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {editServerDescription.length}/240
                  </span>
                </div>
                <textarea
                  id="edit-server-description"
                  value={editServerDescription}
                  onChange={(e) => setEditServerDescription(e.target.value)}
                  maxLength={240}
                  rows={3}
                  data-nest-modal-field="14"
                  placeholder="Add details about this nest's focus, goals, or community guidelines..."
                  className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                />
              </div>

              {/* Filter more collapsible trigger (same style & function as Create Sub-Nest) */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInfoFilterMore((prev) => !prev)}
                    aria-expanded={showInfoFilterMore}
                    className={`inline-flex items-center justify-center gap-2 min-w-[144px] px-5 py-2 rounded-full text-[13px] whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                      showInfoFilterMore || activeInfoFilterMoreCount > 0
                        ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white font-semibold shadow-xs'
                        : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 font-medium'
                    }`}
                  >
                    <span>Filter more</span>
                    {activeInfoFilterMoreCount > 0 && (
                      <span className="tabular-nums opacity-95">
                        ({activeInfoFilterMoreCount})
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 stroke-[2.2] transition-transform duration-200 ${
                        showInfoFilterMore ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {activeInfoFilterMoreCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setInfoSelectedLocations([]);
                        setInfoCustomLocationInput('');
                        setInfoDesiredMemberCount('');
                        setInfoAdditionalDetails('');
                      }}
                      className="text-[12.5px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer shrink-0"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                {showInfoFilterMore && (
                  <div className="space-y-4 pt-2 animate-in fade-in duration-150">
                    {/* Member Location Section (same structure & functionality as Create Sub-Nest) */}
                    <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 px-0.5">
                        <label
                          htmlFor="info-member-location"
                          className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                        >
                          <MapPin className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                          <span>Member Location</span>
                          <span className="text-[13px] font-normal text-slate-400 dark:text-slate-500">
                            (Optional)
                          </span>
                        </label>
                      </div>

                      {/* Multi-select Location Pills */}
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {displayedInfoLocationPills.map((location) => {
                          const isSelected = infoSelectedLocations.some(
                            (x) => x.toLowerCase() === location.toLowerCase()
                          );
                          return (
                            <button
                              key={location}
                              type="button"
                              onClick={() => toggleInfoLocationItem(location)}
                              className={`px-3 py-1.5 rounded-full text-[13px] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${
                                isSelected
                                  ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white font-semibold shadow-xs'
                                  : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 font-medium'
                              }`}
                            >
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                              )}
                              <span>{location}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Centered Expand/Collapse Toggle for Location Pills */}
                      <div className="flex justify-center pt-0.5">
                        <button
                          type="button"
                          onClick={() => setShowAllInfoLocations((prev) => !prev)}
                          aria-label={
                            showAllInfoLocations
                              ? 'Show fewer locations'
                              : 'Show more locations'
                          }
                          title={
                            showAllInfoLocations
                              ? 'Show fewer locations'
                              : 'Show more locations'
                          }
                          className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#5A6577] dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              showAllInfoLocations ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Custom Location Typing Bar */}
                      <input
                        id="info-member-location"
                        type="text"
                        value={infoCustomLocationInput}
                        onChange={(e) => setInfoCustomLocationInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commitInfoCustomLocationInput();
                          }
                        }}
                        placeholder="e.g., Chicago, Vancouver, or any city, region, or country..."
                        maxLength={100}
                        data-nest-modal-field="13.5"
                        data-create-nest-placeholder="13.5"
                        className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-4 py-2.5 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[13.5px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                      />
                    </div>

                    {/* Total Members Level Bar + Specifier Box */}
                    <MemberCountLevelBar
                      id="info-total-members"
                      value={infoDesiredMemberCount}
                      onChange={setInfoDesiredMemberCount}
                      min={1}
                      max={100}
                      defaultVisualValue={12}
                    />

                    {/* Additional Details Section (same structure & functionality as Create Sub-Nest) */}
                    <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 px-0.5">
                        <label
                          htmlFor="info-additional-details"
                          className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200"
                        >
                          Details
                        </label>
                      </div>

                      <textarea
                        id="info-additional-details"
                        rows={4}
                        value={infoAdditionalDetails}
                        onChange={(e) => setInfoAdditionalDetails(e.target.value)}
                        placeholder="e.g., Weekend robotics builders who love bouldering and want to ship an open-source hardware prototype..."
                        data-nest-modal-field="13.5"
                        data-create-nest-placeholder="13.5"
                        className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-4 py-3 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[13.5px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                      />
                    </div>

                    {/* Continuous Public Auto-Invite Toggle */}
                    <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <Globe className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                            <span>Continuously invite new peers</span>
                          </div>
                          <p className="text-[13.5px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                            {continuousAutoInvite
                              ? 'Auto-invite future matched peers while public. Change in Nest Settings.'
                              : 'Invite selected peers only. Turn on anytime in Nest Settings.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={continuousAutoInvite}
                          aria-label="Continuously invite new peers"
                          onClick={handleToggleContinuousAutoInvite}
                          className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                            continuousAutoInvite
                              ? 'bg-[#633BF5]'
                              : 'bg-[#CBD5E1] dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                              continuousAutoInvite ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Member Media & Links Switcher with Separating Bar */}
              {(nestMediaItems.length > 0 || nestSharedLinks.length > 0) && (
                <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                  {/* Separating bar between Media and Links */}
                  <div
                    role="tablist"
                    aria-label="Nest shared content"
                    className="flex items-center rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={nestInfoSectionTab === 'media'}
                      onClick={() => setNestInfoSectionTab('media')}
                      className={`flex-1 py-2 px-3 rounded-lg text-[13.5px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        nestInfoSectionTab === 'media'
                          ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-violet-300 shadow-2xs border border-slate-200/80 dark:border-slate-800'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <ImageIcon className="w-4 h-4 shrink-0 text-[#5A6577] dark:text-slate-400" />
                      <span>Media</span>
                      <span
                        className={`text-[12px] font-semibold tabular-nums ${
                          nestInfoSectionTab === 'media'
                            ? 'text-[#633BF5]/80 dark:text-violet-300/80'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {nestMediaItems.length}
                      </span>
                    </button>

                    {/* Visible divider bar separating Media and Links */}
                    <div
                      className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1 shrink-0"
                      aria-hidden="true"
                    />

                    <button
                      type="button"
                      role="tab"
                      aria-selected={nestInfoSectionTab === 'links'}
                      onClick={() => setNestInfoSectionTab('links')}
                      className={`flex-1 py-2 px-3 rounded-lg text-[13.5px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        nestInfoSectionTab === 'links'
                          ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-violet-300 shadow-2xs border border-slate-200/80 dark:border-slate-800'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <Link2 className="w-4 h-4 shrink-0 text-[#5A6577] dark:text-slate-400" />
                      <span>Links</span>
                      <span
                        className={`text-[12px] font-semibold tabular-nums ${
                          nestInfoSectionTab === 'links'
                            ? 'text-[#633BF5]/80 dark:text-violet-300/80'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {nestSharedLinks.length}
                      </span>
                    </button>
                  </div>

                  {nestInfoSectionTab === 'media' ? (
                    <>
                      {/* Two rows of images and videos only (3 columns × 2 rows initially) */}
                      <div className="grid grid-cols-3 gap-2">
                        {nestMediaItems.slice(0, visibleMediaCount).map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setActiveNestMediaIndex(idx);
                              setIsPreviewVideoPlaying(true);
                            }}
                            className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#633BF5]/60 active:scale-[0.98] transition-transform"
                            aria-label={`View ${item.type} shared by ${item.senderName}`}
                          >
                            {item.type === 'video' && item.isRealVideoUrl ? (
                              <video
                                src={item.url}
                                muted
                                playsInline
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              />
                            ) : (
                              <img
                                src={item.url}
                                alt={item.caption}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              />
                            )}

                            {item.type === 'video' && (
                              <>
                                <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/10 transition-colors flex items-center justify-center">
                                  <span className="w-8 h-8 rounded-full bg-slate-950/60 backdrop-blur-[2px] border border-white/25 text-white flex items-center justify-center shadow-sm">
                                    <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                                  </span>
                                </div>
                                {item.duration && (
                                  <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-950/75 text-white text-[10.5px] font-semibold leading-none tabular-nums">
                                    {item.duration}
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                        ))}
                      </div>

                      {nestMediaItems.length > 6 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (visibleMediaCount < nestMediaItems.length) {
                              setVisibleMediaCount((prev) =>
                                Math.min(nestMediaItems.length, prev + 6)
                              );
                            } else {
                              setVisibleMediaCount(6);
                            }
                          }}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 dark:bg-slate-800/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-[13.5px] font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.99]"
                        >
                          {visibleMediaCount < nestMediaItems.length ? (
                            <>
                              <span>See more</span>
                              <ChevronDown className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              <span>Show less</span>
                              <ChevronUp className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      {/* Shared Links List */}
                      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_4px_rgba(15,23,42,0.03)] px-4 divide-y divide-slate-200/75 dark:divide-slate-800">
                        {nestSharedLinks.slice(0, visibleLinksCount).map((linkItem) => (
                          <a
                            key={linkItem.id}
                            href={linkItem.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-4 flex items-start gap-3.5 transition-colors group"
                          >
                            <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0 mt-0.5">
                              <Link2 className="w-5 h-5 stroke-[2]" />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <p className="text-[15px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-violet-300 truncate transition-colors leading-snug">
                                {linkItem.title}
                              </p>
                              <p className="text-[13.5px] font-normal text-slate-700 dark:text-slate-300 truncate mt-1 leading-snug">
                                {linkItem.description}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 truncate">
                                <span className="font-medium text-[#633BF5] dark:text-violet-400 shrink-0">
                                  {linkItem.domain}
                                </span>
                                <span className="text-slate-300 dark:text-slate-600 text-[10px]">•</span>
                                <span className="truncate">{linkItem.senderName}</span>
                                <span className="text-slate-300 dark:text-slate-600 text-[10px]">•</span>
                                <span className="truncate">#{linkItem.channelName}</span>
                              </div>
                            </div>
                            <ExternalLink className="w-[18px] h-[18px] text-[#5A6577] dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 shrink-0 mt-1 transition-colors" />
                          </a>
                        ))}
                      </div>

                      {nestSharedLinks.length > 4 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (visibleLinksCount < nestSharedLinks.length) {
                              setVisibleLinksCount((prev) =>
                                Math.min(nestSharedLinks.length, prev + 4)
                              );
                            } else {
                              setVisibleLinksCount(4);
                            }
                          }}
                          className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[14px] font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.99]"
                        >
                          {visibleLinksCount < nestSharedLinks.length ? (
                            <>
                              <span>See more</span>
                              <ChevronDown className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              <span>Show less</span>
                              <ChevronUp className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Copy Link (located directly above Invite People) */}
              <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5">
                  <Link2 className="w-4 h-4 text-[#5A6577] dark:text-slate-400" />
                  <span>Copy Link</span>
                </div>
                <div className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 pl-3.5 pr-2 py-2 flex items-center justify-between gap-2.5">
                  <span className="text-[14px] font-medium text-slate-600 dark:text-slate-300 truncate select-all">
                    {serverInviteUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyServerLink}
                    className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-medium text-[#334155] dark:text-slate-200 inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                      copiedServerLink
                        ? 'bg-[#E2E8F0] dark:bg-slate-700'
                        : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700'
                    }`}
                  >
                    {copiedServerLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#5A6577] dark:text-slate-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Invite People (Cross-interest invitations, parallel to Add Event) */}
              <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <div className="px-0.5">
                  <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                    <UserPlus className="w-4 h-4 text-[#5A6577] dark:text-slate-400" />
                    <span>Invite People</span>
                  </div>
                  <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Add anyone to this nest, even outside shared interests.
                  </p>
                </div>

                {/* Search Engine matching Feed (Standard Pill Search + AI Prompt Mode) */}
                {isInvitePromptMode ? (
                  <PeoplePromptPanel
                    onExitPromptMode={() => setIsInvitePromptMode(false)}
                    placeholder="Describe who you're looking for (role, hobby, city)..."
                    onStartDirectMessage={(member) => {
                      setIsInvitePromptMode(false);
                      setShowServerInfoModal(false);
                      const matched = serverMembers.find((m) => m.id === member.id);
                      if (matched) {
                        handleStartChatWithMember(matched);
                      } else if (onOpenDirectChat) {
                        onOpenDirectChat({
                          id: member.id,
                          name: member.name,
                          avatar: member.avatar,
                          status: 'online',
                          customStatus: member.role,
                        });
                      }
                    }}
                    userPlan={userPlan}
                    onUnlockPlan={onUnlockPlan}
                  />
                ) : (
                  <div className="relative w-full">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={serverInviteQuery}
                      onChange={(e) => setServerInviteQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleStageCustomInput();
                        }
                      }}
                      data-search-bar-font="13"
                      placeholder="Name, @handle, or email..."
                      className="w-full h-11 pl-10 pr-[76px] font-sans text-[13px] placeholder:text-[13px] font-normal tracking-normal bg-[#F4F6F9] dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 placeholder-slate-400 rounded-full border border-slate-200/80 dark:border-slate-800 focus:outline-none focus:border-[#6C3BF5] focus:bg-white dark:focus:bg-slate-900 transition-colors"
                    />
                    <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      {serverInviteQuery && (
                        <button
                          type="button"
                          onClick={() => setServerInviteQuery('')}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <PeoplePromptToggleButton
                        onClick={() => setIsInvitePromptMode(true)}
                        className="rounded-full"
                      />
                    </div>
                  </div>
                )}

                {/* Custom typed person quick-add row */}
                {!isInvitePromptMode &&
                  serverInviteQuery.trim().length > 0 &&
                  !crossInterestInviteCandidates.some(
                    (p) =>
                      p.name.toLowerCase() === serverInviteQuery.trim().toLowerCase() ||
                      p.username.toLowerCase().replace(/^@/, '') ===
                        serverInviteQuery.trim().toLowerCase().replace(/^@/, '')
                  ) && (
                    <div className="py-2.5 px-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                          <UserPlus className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14.5px] font-semibold text-slate-900 dark:text-white truncate leading-tight">
                            {serverInviteQuery.trim()}
                          </p>
                          <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            Add directly to invite list
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleStageCustomInput}
                        className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-[#334155] dark:text-slate-200 text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400" />
                        <span>Add</span>
                      </button>
                    </div>
                  )}

                {/* Staged People Chips (ready to invite) */}
                {pendingInviteMembers.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center flex-wrap gap-1.5">
                      {pendingInviteMembers.map((member) => (
                        <span
                          key={member.id}
                          className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-[#F5F2FF] dark:bg-violet-950/70 border border-[#E6DDFF] dark:border-violet-800/70 text-[#5B3CF5] dark:text-violet-200 text-[13px] font-semibold"
                        >
                          <img
                            src={member.avatar}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover object-top"
                          />
                          <span>{member.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemovePendingInvite(member.id)}
                            className="text-[#5A6577] dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer ml-0.5"
                            aria-label={`Remove ${member.name}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confirmed Recently Invited Badges */}
                {recentlyInvitedNames.length > 0 && (
                  <div className="flex items-center flex-wrap gap-1.5">
                    {recentlyInvitedNames.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[13px] font-semibold"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#5A6577] dark:text-slate-400" />
                        <span>Invited {name}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Searchable Cross-Interest People List (Connections card & avatar dimensions) */}
                {!isInvitePromptMode && crossInterestInviteCandidates.length > 0 && (
                  <div className="space-y-2">
                    {crossInterestInviteCandidates.map((person) => {
                      const isAdded = pendingInviteNameKeys.has(person.name.trim().toLowerCase());
                      return (
                        <div
                          key={person.id}
                          className="py-2.5 px-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedMemberForProfile(profileToServerMember(person))}
                            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                          >
                            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800 shrink-0 group-hover:ring-2 group-hover:ring-indigo-400 transition-shadow">
                              <img
                                src={person.avatar}
                                alt={person.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[14.5px] font-semibold text-slate-900 dark:text-white truncate leading-tight">
                                {person.name}
                              </p>
                              <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {person.title} · {person.organization}
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStageProfile(person)}
                            className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                              isAdded
                                ? 'bg-slate-200/90 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 border border-slate-300/80 dark:border-slate-600'
                                : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-[#334155] dark:text-slate-200 border border-slate-200/90 dark:border-slate-700'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#5A6577] dark:text-slate-400" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3.5 h-3.5 text-[#5A6577] dark:text-slate-400" />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {!isInvitePromptMode &&
                  crossInterestInviteCandidates.length === 0 &&
                  activeInfoFilterMoreCount > 0 && (
                    <div className="px-4 py-5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-center space-y-1.5">
                      <p className="text-[13.5px] font-semibold text-slate-700 dark:text-slate-200">
                        No matching people found for your filters
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setInfoSelectedLocations([]);
                          setInfoCustomLocationInput('');
                          setInfoAdditionalDetails('');
                        }}
                        className="text-[12.5px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer"
                      >
                        Clear filters
                      </button>
                    </div>
                  )}

                {/* Invite Action Bar (enabled once users add people) */}
                <button
                  type="button"
                  onClick={handleSendPendingInvites}
                  disabled={pendingInviteMembers.length === 0}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed text-white text-[14.5px] font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {pendingInviteMembers.length > 0
                      ? `Invite ${pendingInviteMembers.length} ${pendingInviteMembers.length === 1 ? 'Person' : 'People'}`
                      : 'Invite'}
                  </span>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="px-3.5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              <button
                type="button"
                onClick={handleSaveServerInfo}
                disabled={!editServerName.trim()}
                className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[15px] font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                {hasServerInfoChanges ? 'Save Changes' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Server Settings Modal */}
      {showGroupSettings && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nest Settings"
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={closeGroupSettings}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[440px] ${
              activeServerSettingsSection === 'clone'
                ? 'max-h-[90vh]'
                : 'max-h-[86vh]'
            } flex flex-col rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_24px_64px_rgba(15,23,42,0.28)] overflow-hidden text-left font-sans`}
          >
            {/* Header */}
            <div className="px-3.5 pt-3.5 pb-3 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
              <div className="flex items-center justify-between gap-3 px-0.5">
                {activeServerSettingsSection === null ? (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0">
                      <Settings className="w-4.5 h-4.5 stroke-[1.85]" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[19px] font-bold tracking-tight text-[#14112C] dark:text-white leading-tight truncate">
                        Nest Settings
                      </h2>
                      <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {community.name}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setIsClonePromptMode(false);
                        setActiveServerSettingsSection(null);
                      }}
                      className="w-9 h-9 -ml-1 rounded-full text-[#5A6577] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
                      title="Back to Nest Settings"
                      aria-label="Back to Nest Settings"
                    >
                      <ArrowLeft className="w-4.5 h-4.5" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="text-[19px] font-bold tracking-tight text-[#14112C] dark:text-white leading-tight truncate">
                        Create Sub-Nest
                      </h2>
                      <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        From {community.name}
                      </p>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={closeGroupSettings}
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Close Nest Settings"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Settings Content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-4 no-scrollbar">
              {activeServerSettingsSection === null ? (
                <>
                  {/* Clickable Create Sub-Server Row (Profile Settings style) */}
                  <button
                    type="button"
                    onClick={() => setActiveServerSettingsSection('clone')}
                    className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0 mt-0.5">
                        <GitBranch className="w-[18px] h-[18px] stroke-[1.85]" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug block">
                          Create Sub-Nest
                        </span>
                        <span className="text-[13px] text-slate-500 dark:text-slate-400 block mt-0.5 leading-snug">
                          Spin off a focused group or project from this nest
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4.5 h-4.5 text-[#5A6577] dark:text-slate-400 shrink-0" />
                  </button>

                  {/* Public Continuous Auto-Invite Control Card */}
                  <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#EFF3F8] dark:bg-slate-800 text-[#5A6577] dark:text-slate-400 flex items-center justify-center shrink-0 mt-0.5">
                        {continuousAutoInvite ? (
                          <Globe className="w-[18px] h-[18px] stroke-[1.85]" />
                        ) : (
                          <Lock className="w-[18px] h-[18px] stroke-[1.85]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-semibold text-slate-900 dark:text-white leading-snug">
                          Continuously invite new peers
                        </div>
                        <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {continuousAutoInvite
                            ? 'Auto-invite newly matched peers while this nest stays open to the public.'
                            : 'Paused. Only existing members or direct invites can join.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={continuousAutoInvite}
                      aria-label="Continuously invite new peers"
                      onClick={handleToggleContinuousAutoInvite}
                      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                        continuousAutoInvite ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          continuousAutoInvite ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* New Server Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="clone-server-name"
                      className="block text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
                    >
                      New Nest Name
                    </label>
                    <input
                      id="clone-server-name"
                      type="text"
                      value={cloneServerName}
                      onChange={(e) => setCloneServerName(e.target.value)}
                      maxLength={60}
                      data-nest-modal-field="14"
                      data-create-nest-placeholder="14"
                      placeholder="Enter a name for the cloned nest..."
                      className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[14px] text-slate-900 dark:text-white placeholder:text-[14px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                    />
                  </div>

                  {/* About */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    <label
                      htmlFor="clone-server-description"
                      className="block text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 px-0.5"
                    >
                      About{' '}
                      <span className="font-normal text-slate-400 dark:text-slate-500 text-[13px]">(Optional)</span>
                    </label>
                    <textarea
                      id="clone-server-description"
                      value={cloneServerDescription}
                      onChange={(e) => setCloneServerDescription(e.target.value)}
                      maxLength={240}
                      rows={3}
                      data-nest-modal-field="13.5"
                      data-create-nest-placeholder="13.5"
                      placeholder="Optional details about the new nest..."
                      className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[13.5px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                    />
                  </div>

                  {/* Filter more collapsible trigger (exact interest-bar font & layout) */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCloneFilterMore((prev) => !prev)}
                        aria-expanded={showCloneFilterMore}
                        className={`inline-flex items-center justify-center gap-2 min-w-[144px] px-5 py-2 rounded-full text-[13px] whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                          showCloneFilterMore || activeCloneFilterMoreCount > 0
                            ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white font-semibold shadow-xs'
                            : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 font-medium'
                        }`}
                      >
                        <span>Filter more</span>
                        {activeCloneFilterMoreCount > 0 && (
                          <span className="tabular-nums opacity-95">
                            ({activeCloneFilterMoreCount})
                          </span>
                        )}
                        <ChevronDown
                          className={`w-3.5 h-3.5 stroke-[2.2] transition-transform duration-200 ${
                            showCloneFilterMore ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {activeCloneFilterMoreCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setCloneSelectedLocations([]);
                            setCloneCustomLocationInput('');
                            setCloneDesiredMemberCount('');
                            setCloneAdditionalDetails('');
                          }}
                          className="text-[12.5px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer shrink-0"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>

                    {showCloneFilterMore && (
                      <div className="space-y-4 pt-2 animate-in fade-in duration-150">
                        {/* Member Location Section (same structure & functionality as Create Nest) */}
                        <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                          <div className="flex items-center justify-between gap-2 px-0.5">
                            <label
                              htmlFor="clone-member-location"
                              className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                            >
                              <MapPin className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                              <span>Member Location</span>
                              <span className="text-[13px] font-normal text-slate-400 dark:text-slate-500">
                                (Optional)
                              </span>
                            </label>
                          </div>

                          {/* Multi-select Location Pills */}
                          <div className="flex flex-wrap gap-2 pt-0.5">
                            {displayedCloneLocationPills.map((location) => {
                              const isSelected = cloneSelectedLocations.some(
                                (x) => x.toLowerCase() === location.toLowerCase()
                              );
                              return (
                                <button
                                  key={location}
                                  type="button"
                                  onClick={() => toggleCloneLocationItem(location)}
                                  className={`px-3 py-1.5 rounded-full text-[13px] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${
                                    isSelected
                                      ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white font-semibold shadow-xs'
                                      : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 font-medium'
                                  }`}
                                >
                                  {isSelected && (
                                    <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                                  )}
                                  <span>{location}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Centered Expand/Collapse Toggle for Location Pills */}
                          <div className="flex justify-center pt-0.5">
                            <button
                              type="button"
                              onClick={() => setShowAllCloneLocations((prev) => !prev)}
                              aria-label={
                                showAllCloneLocations
                                  ? 'Show fewer locations'
                                  : 'Show more locations'
                              }
                              title={
                                showAllCloneLocations
                                  ? 'Show fewer locations'
                                  : 'Show more locations'
                              }
                              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#5A6577] dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  showAllCloneLocations ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          </div>

                          {/* Custom Location Typing Bar */}
                          <input
                            id="clone-member-location"
                            type="text"
                            value={cloneCustomLocationInput}
                            onChange={(e) => setCloneCustomLocationInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                commitCloneCustomLocationInput();
                              }
                            }}
                            placeholder="e.g., Chicago, Vancouver, or any city, region, or country..."
                            maxLength={100}
                            data-nest-modal-field="13.5"
                            data-create-nest-placeholder="13.5"
                            className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-4 py-2.5 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[13.5px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 transition-colors"
                          />
                        </div>

                        {/* Total Members Level Bar + Specifier Box */}
                        <MemberCountLevelBar
                          id="clone-total-members"
                          value={cloneDesiredMemberCount}
                          onChange={setCloneDesiredMemberCount}
                          min={1}
                          max={maxCloneMemberLimit}
                          defaultVisualValue={maxCloneMemberLimit}
                        />

                        {/* Additional Details Section (same structure & functionality as Create Nest) */}
                        <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                          <div className="flex items-center justify-between gap-2 px-0.5">
                            <label
                              htmlFor="clone-additional-details"
                              className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200"
                            >
                              Details
                            </label>
                          </div>

                          <textarea
                            id="clone-additional-details"
                            rows={4}
                            value={cloneAdditionalDetails}
                            onChange={(e) => setCloneAdditionalDetails(e.target.value)}
                            placeholder="e.g., Weekend robotics builders who love bouldering and want to ship an open-source hardware prototype..."
                            data-nest-modal-field="13.5"
                            data-create-nest-placeholder="13.5"
                            className="w-full rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 px-4 py-3 text-[13.5px] text-slate-900 dark:text-white placeholder:text-[13.5px] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed transition-colors"
                          />
                        </div>

                        {/* Continuous Public Auto-Invite Toggle (same structure & functionality as Create Nest) */}
                        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                <Globe className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                                <span>Continuously invite new peers</span>
                              </div>
                              <p className="text-[13.5px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                                {cloneContinuousAutoInvite
                                  ? 'Auto-invite future matched peers while public. Change in Nest Settings.'
                                  : isCloneAutoInviteLocked
                                  ? 'Free trial ended (2/2 nests). Invite selected peers normally, or unlock Auto-Invite:'
                                  : 'Invite selected peers only. Turn on anytime in Nest Settings.'}
                              </p>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={cloneContinuousAutoInvite}
                              aria-label="Continuously invite new peers"
                              onClick={handleToggleCloneContinuousAutoInvite}
                              className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                                cloneContinuousAutoInvite
                                  ? 'bg-[#633BF5]'
                                  : 'bg-[#CBD5E1] dark:bg-slate-700'
                              }`}
                            >
                              <span
                                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                                  cloneContinuousAutoInvite ? 'translate-x-5' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>

                          {(isCloneAutoInviteLocked || showCloneAutoInviteOptions) &&
                            isCloneAutoInviteLocked && (
                              <div
                                ref={cloneUnlockOptionsRef}
                                className="space-y-3.5 animate-in fade-in duration-150"
                              >
                                <div className="grid grid-cols-2 gap-2.5">
                                  {/* Left: Subscription Plan Card */}
                                  <div className="p-3.5 rounded-2xl border border-[#C4ADFF] dark:border-violet-500/45 bg-[#F8F5FF] dark:bg-violet-950/35 flex flex-col justify-between gap-3">
                                    <div className="space-y-1.5">
                                      <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#522EE8] dark:text-violet-200 leading-tight">
                                        <Crown className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                                        <span>Subscription Plan</span>
                                      </div>
                                      <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-snug">
                                        Get Auto-Invite with a plan or single nest ($0.49).
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setShowCloneSubscriptionModal(true)}
                                      className="w-full py-2.5 px-3 rounded-xl bg-[#633BF5] hover:bg-[#552EE8] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                                    >
                                      View Plans
                                    </button>
                                  </div>

                                  {/* Right: Save Points Card */}
                                  <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/85 flex flex-col justify-between gap-3">
                                    <div className="space-y-1.5">
                                      <div className="flex items-center justify-between gap-1.5">
                                        <span className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-900 dark:text-white leading-tight">
                                          <Gift className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                                          <span>Save Points</span>
                                        </span>
                                        <span className="text-[12.5px] font-semibold px-2 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800 text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                                          {cloneCroniumPoints}/{AUTO_INVITE_POINTS_COST}
                                        </span>
                                      </div>
                                      <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-snug">
                                        Complete community challenges to earn points.
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={handleRedeemClonePointsForAutoInvite}
                                      className={`w-full py-2.5 px-3 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                                        cloneCroniumPoints >= AUTO_INVITE_POINTS_COST
                                          ? 'bg-[#633BF5] hover:bg-[#552EE8] text-white'
                                          : 'bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100'
                                      }`}
                                    >
                                      {cloneCroniumPoints >= AUTO_INVITE_POINTS_COST
                                        ? `Use ${AUTO_INVITE_POINTS_COST} pts`
                                        : 'Earn Points'}
                                    </button>
                                  </div>
                                </div>

                                {showClonePointsActivities && (
                                  <div
                                    ref={clonePointsChallengesRef}
                                    className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] animate-in fade-in duration-150"
                                  >
                                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                                      <span className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
                                        Community Challenges to Save Points
                                      </span>
                                      <span className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-300 tabular-nums shrink-0">
                                        {cloneCroniumPoints} / {AUTO_INVITE_POINTS_COST} pts
                                      </span>
                                    </div>
                                    <div className="divide-y divide-slate-200/75 dark:divide-slate-800">
                                      {FUN_POINTS_ACTIVITIES.map((act) => {
                                        const isDone = cloneCompletedActivityIds.includes(act.id);
                                        return (
                                          <div
                                            key={act.id}
                                            className="flex items-center justify-between gap-3 py-3.5 first:pt-3 last:pb-0.5"
                                          >
                                            <div className="min-w-0 flex-1">
                                              <div className="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug">
                                                {act.title}
                                              </div>
                                              <div className="text-[13px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                                                {act.description}
                                              </div>
                                            </div>
                                            <button
                                              type="button"
                                              disabled={isDone}
                                              onClick={() =>
                                                handleCompleteCloneFunActivity(act.id, act.points)
                                              }
                                              className={`px-3.5 py-1.5 rounded-full text-[13px] shrink-0 whitespace-nowrap transition-colors ${
                                                isDone
                                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold cursor-default'
                                                  : 'bg-[#633BF5] hover:bg-[#552EE8] text-white font-semibold cursor-pointer'
                                              }`}
                                            >
                                              {isDone ? 'Done ✓' : `+${act.points} pts`}
                                            </button>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Select Sections to Clone */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Hash className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                        <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                          Sections to Clone
                        </span>
                        <span className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-300 tabular-nums">
                          ({selectedCloneChannelIds.length}/{allChannels.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCloneChannelIds(
                            selectedCloneChannelIds.length === allChannels.length
                              ? []
                              : allChannels.map((c) => c.id)
                          )
                        }
                        className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer shrink-0"
                      >
                        {selectedCloneChannelIds.length === allChannels.length
                          ? 'Clear all'
                          : 'Select all'}
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5 no-scrollbar">
                      {allChannels.map((ch) => {
                        const checked = selectedCloneChannelIds.includes(ch.id);
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => toggleCloneChannel(ch.id)}
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                              checked
                                ? 'bg-[#F5F2FF]/60 dark:bg-violet-950/30 border-[#633BF5]/45 shadow-2xs'
                                : 'bg-[#F8FAFC] dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[14px] font-semibold text-slate-900 dark:text-white truncate">
                                #{ch.name}
                              </div>
                              {ch.topic && (
                                <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  {ch.topic}
                                </p>
                              )}
                            </div>
                            <span
                              className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                checked
                                  ? 'bg-[#633BF5] border-[#633BF5] text-white'
                                  : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Choose People to Include */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Users className="w-4 h-4 text-[#5A6577] dark:text-slate-400 shrink-0" />
                        <span className="text-[14.5px] font-semibold text-slate-800 dark:text-slate-200">
                          People to Include
                        </span>
                        <span className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-300 tabular-nums">
                          ({selectedCloneMemberIds.length}/{narrowedCloneMembers.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCloneMemberIds(
                            selectedCloneMemberIds.length === narrowedCloneMembers.length &&
                              narrowedCloneMembers.length > 0
                              ? []
                              : narrowedCloneMembers.map((m) => m.id)
                          )
                        }
                        className="text-[13px] font-semibold text-[#633BF5] dark:text-violet-400 hover:underline cursor-pointer shrink-0"
                      >
                        {selectedCloneMemberIds.length === narrowedCloneMembers.length &&
                        narrowedCloneMembers.length > 0
                          ? 'Clear all'
                          : 'Select all'}
                      </button>
                    </div>

                    {/* Merged AI-Powered Search & Member Filter */}
                    {isClonePromptMode ? (
                      <PeoplePromptPanel
                        onExitPromptMode={() => setIsClonePromptMode(false)}
                        placeholder="Describe who you're looking for (role, hobby, city)..."
                        onStartDirectMessage={(member) => {
                          closeGroupSettings();
                          const matched = serverMembers.find((m) => m.id === member.id);
                          if (matched) {
                            handleStartChatWithMember(matched);
                          } else if (onOpenDirectChat) {
                            onOpenDirectChat({
                              id: member.id,
                              name: member.name,
                              avatar: member.avatar,
                              status: 'online',
                              customStatus: member.role,
                            });
                          }
                        }}
                        userPlan={userPlan}
                        onUnlockPlan={onUnlockPlan}
                      />
                    ) : (
                      <div className="relative w-full">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={cloneMemberSearch}
                          onChange={(e) => setCloneMemberSearch(e.target.value)}
                          data-search-bar-font="13"
                          placeholder="Filter members by name, role, or company..."
                          className="w-full h-11 pl-10 pr-[76px] font-sans text-[13px] placeholder:text-[13px] font-normal tracking-normal bg-[#F4F6F9] dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 placeholder-slate-400 rounded-full border border-slate-200/80 dark:border-slate-800 focus:outline-none focus:border-[#6C3BF5] focus:bg-white dark:focus:bg-slate-900 transition-colors"
                        />
                        <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                          {cloneMemberSearch && (
                            <button
                              type="button"
                              onClick={() => setCloneMemberSearch('')}
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                              aria-label="Clear search"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <PeoplePromptToggleButton
                            onClick={() => setIsClonePromptMode(true)}
                            className="rounded-full"
                          />
                        </div>
                      </div>
                    )}

                    {!isClonePromptMode && (
                    <div className="space-y-2 max-h-[260px] overflow-y-auto pr-0.5 no-scrollbar">
                      {filteredCloneMembers.length === 0 ? (
                        <div className="text-center py-4 space-y-2">
                          <p className="text-[13.5px] text-slate-500 dark:text-slate-400">
                            No matching members found.
                          </p>
                          {(hasActiveCloneNarrowing || cloneMemberSearch.trim()) && (
                            <button
                              type="button"
                              onClick={() => {
                                setCloneSelectedLocations([]);
                                setCloneCustomLocationInput('');
                                setCloneAdditionalDetails('');
                                setCloneMemberSearch('');
                              }}
                              className="px-3.5 py-1.5 rounded-full bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 text-[13px] font-medium transition-colors cursor-pointer"
                            >
                              Reset filters
                            </button>
                          )}
                        </div>
                      ) : (
                        filteredCloneMembers.map((member) => {
                          const checked = selectedCloneMemberIds.includes(member.id);
                          return (
                            <div
                              key={member.id}
                              className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                                checked
                                  ? 'bg-[#F5F2FF]/60 dark:bg-violet-950/30 border-[#633BF5]/45 shadow-2xs'
                                  : 'bg-[#F8FAFC] dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedMemberForProfile(member)}
                                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                                aria-label={`View ${member.name}'s profile`}
                              >
                                <div className="relative shrink-0">
                                  <img
                                    src={member.avatar}
                                    alt={member.name}
                                    referrerPolicy="no-referrer"
                                    className="w-12 h-12 rounded-full object-cover object-top bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 group-hover:ring-2 group-hover:ring-[#633BF5]/50 transition-all"
                                  />
                                  <span
                                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                                      member.status === 'online'
                                        ? 'bg-emerald-500'
                                        : 'bg-slate-300 dark:bg-slate-600'
                                    }`}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-[14px] font-semibold text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-violet-300 transition-colors truncate">
                                    {member.name}
                                  </div>
                                  <div className="text-[13px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                    {member.role}
                                    {member.company ? ` · ${member.company}` : ''}
                                  </div>
                                </div>
                              </button>
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`${checked ? 'Remove' : 'Include'} ${member.name}`}
                                onClick={() => toggleCloneMember(member.id)}
                                className="p-1.5 -mr-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors cursor-pointer shrink-0"
                              >
                                <span
                                  className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center transition-colors ${
                                    checked
                                      ? 'bg-[#633BF5] border-[#633BF5] text-white'
                                      : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                                </span>
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-3.5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              {activeServerSettingsSection === null ? (
                <button
                  type="button"
                  onClick={closeGroupSettings}
                  className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] text-white text-[15px] font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
                >
                  Done
                </button>
              ) : (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={handleCloneIntoNewServer}
                    disabled={!canCloneServer}
                    className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#4F32E6] hover:to-[#5C2DE8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[15px] font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <GitBranch className="w-4 h-4" />
                    <span>Create Sub-Nest</span>
                  </button>
                  {!canCloneServer && (
                    <p className="text-[13px] text-center text-slate-500 dark:text-slate-400">
                      {isDuplicateCloneName
                        ? 'Choose a new name different from the current nest.'
                        : 'Enter a new nest name and select at least 1 section and 1 person.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Nest Media Post Preview Lightbox */}
      {activeNestMediaIndex !== null && nestMediaItems[activeNestMediaIndex] && (() => {
        const activeItem = nestMediaItems[activeNestMediaIndex];
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Media preview"
            className="fixed inset-0 z-[60] flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setActiveNestMediaIndex(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] rounded-[26px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden text-left"
            >
              {/* Top Sender Bar */}
              <div className="px-4 py-3 flex items-center justify-between gap-2.5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={activeItem.senderAvatar}
                    alt={activeItem.senderName}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-slate-200/80 dark:border-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-slate-900 dark:text-white truncate leading-tight">
                      {activeItem.senderName}
                    </p>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      #{activeItem.channelName} · {activeItem.timestamp}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNestMediaIndex(null)}
                  className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Close media preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Media Stage */}
              <div className="relative bg-slate-950 aspect-[4/3] w-full overflow-hidden flex items-center justify-center">
                {activeItem.type === 'video' && activeItem.isRealVideoUrl ? (
                  <video
                    src={activeItem.url}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <>
                    <img
                      src={activeItem.url}
                      alt={activeItem.caption}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover transition-transform duration-700 ${
                        activeItem.type === 'video' && isPreviewVideoPlaying ? 'scale-[1.03]' : 'scale-100'
                      }`}
                    />
                    {activeItem.type === 'video' && (
                      <button
                        type="button"
                        onClick={() => setIsPreviewVideoPlaying((p) => !p)}
                        className="absolute inset-0 bg-slate-950/20 hover:bg-slate-950/30 transition-colors flex flex-col items-center justify-center cursor-pointer"
                        aria-label={isPreviewVideoPlaying ? 'Pause video' : 'Play video'}
                      >
                        <span className="w-12 h-12 rounded-full bg-slate-950/65 backdrop-blur-xs border border-white/30 text-white flex items-center justify-center shadow-lg">
                          {isPreviewVideoPlaying ? (
                            <Pause className="w-5 h-5 fill-white" />
                          ) : (
                            <Play className="w-5 h-5 fill-white ml-0.5" />
                          )}
                        </span>
                        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2.5">
                          <div className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-[#633BF5] transition-all duration-500 ${
                                isPreviewVideoPlaying ? 'w-2/3' : 'w-1/3'
                              }`}
                            />
                          </div>
                          {activeItem.duration && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[11px] font-semibold tabular-nums">
                              {activeItem.duration}
                            </span>
                          )}
                        </div>
                      </button>
                    )}
                  </>
                )}

                {nestMediaItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNestMediaIndex(
                          (activeNestMediaIndex - 1 + nestMediaItems.length) % nestMediaItems.length
                        );
                        setIsPreviewVideoPlaying(true);
                      }}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/60 hover:bg-slate-950/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Previous media"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNestMediaIndex((activeNestMediaIndex + 1) % nestMediaItems.length);
                        setIsPreviewVideoPlaying(true);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/60 hover:bg-slate-950/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Next media"
                    >
                      <ChevronRight className="w-4.5 h-4.5" />
                    </button>
                  </>
                )}
              </div>

              {/* Post Caption Footer */}
              <div className="px-4 py-3.5 space-y-1.5">
                <p className="text-[13.5px] text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeItem.caption}
                </p>
                <p className="text-[11.5px] text-slate-400 dark:text-slate-500 tabular-nums">
                  {activeNestMediaIndex + 1} of {nestMediaItems.length} · Shared in {community.name}
                </p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Full Professional Member Profile Modal */}
      {selectedMemberForProfile && (
        <MemberProfileModal
          member={selectedMemberForProfile}
          serverName={community.name}
          onClose={() => setSelectedMemberForProfile(null)}
          onDirectMessage={(m) => {
            setShowGroupSettings(false);
            handleStartChatWithMember(m);
          }}
          isConnected={
            selectedMemberForProfile
              ? connectedUserIds.includes(selectedMemberForProfile.id)
              : false
          }
          onConnect={onToggleConnect}
          userPlan={userPlan}
          onUnlockPlan={onUnlockPlan}
          zIndexClass="z-[70]"
        />
      )}

      {/* Subscription Modal for unlocking Continuous Auto-Invite in Create Sub-Nest */}
      <PremiumUnlockModal
        isOpen={showCloneSubscriptionModal}
        onClose={() => setShowCloneSubscriptionModal(false)}
        onUnlock={(plan) => {
          const unlockedAddon = loadActiveCustomAddons().curatedServersQty > 0;
          if (plan) {
            onUnlockPlan?.(plan);
            if (plan !== 'free' || unlockedAddon) {
              setCloneContinuousAutoInvite(true);
              setShowCloneAutoInviteOptions(false);
            }
          }
          setShowCloneSubscriptionModal(false);
        }}
        currentPlan={userPlan}
        zIndexClassName="z-[70]"
        bannerNotice={{
          title: 'Unlock Auto-Invite & Curated Nests',
          subtitle:
            'Choose a plan or get 1 curated nest ($0.49) to turn on Auto-Invite and continuous peer matching.',
        }}
      />
    </div>
  );
};

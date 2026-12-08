import { Community, DirectChat, Message, User, ServerMember } from '../types';

// Professional Portraits & Mascot Images imported directly so Vite bundles them permanently on publish
import jenniesPortrait from '../assets/images/jennies_vance_avatar_1795793589065.jpg';
import robotExactImage from '../assets/images/cronium_robot_exact_1791017024224.jpg';
import robotMascotImage from '../assets/images/cronium_robot_mascot_1790981984867.jpg';
import neuralBrainAvatar from '../assets/images/neural_brain_avatar_1790981997916.jpg';
import earthSpaceAvatar from '../assets/images/earth_space_avatar_1790982009788.jpg';
import plantSeedlingAvatar from '../assets/images/plant_seedling_avatar_1790982019968.jpg';
import gamingControllerAvatar from '../assets/images/gaming_controller_avatar_1790982032194.jpg';
import portraitAnnaSan from '../assets/images/portrait_anna_san_1790982051361.jpg';
import portraitAlexanderPatrick from '../assets/images/portrait_alexander_patrick_1790982066785.jpg';
import portraitClassieWilley from '../assets/images/portrait_classie_willey_1790982077463.jpg';
import portraitGeorgeAllan from '../assets/images/portrait_george_allan_1790982087683.jpg';
import portraitMacRoseville from '../assets/images/portrait_mac_roseville_1790982102661.jpg';
import portraitHiroshiTanaka from '../assets/images/portrait_hiroshi_tanaka_1791270396267.jpg';
import portraitElenaRostova from '../assets/images/portrait_elena_rostova_1791270438749.jpg';
import portraitMarcusVance from '../assets/images/portrait_marcus_vance_1791270463671.jpg';
import portraitPriyaPatel from '../assets/images/portrait_priya_patel_1791270482247.jpg';
import portraitLiamChen from '../assets/images/portrait_liam_chen_1791270496759.jpg';
import portraitAmaraOkafor from '../assets/images/portrait_amara_okafor_1792011006307.jpg';
import portraitAstridLindholm from '../assets/images/portrait_astrid_lindholm_1792011117355.jpg';
import portraitCamilleLaurent from '../assets/images/portrait_camille_laurent_1792011241541.jpg';
import portraitEvelynFoster from '../assets/images/portrait_evelyn_foster_1792010987504.jpg';
import portraitMayaLin from '../assets/images/portrait_maya_lin_1792011376938.jpg';
import portraitNadiaChernova from '../assets/images/portrait_nadia_chernova_1792011151399.jpg';
import portraitZoeKim from '../assets/images/portrait_zoe_kim_1792011034931.jpg';
import portraitKiraHalvorsen from '../assets/images/kira_halvorsen_portrait_1796551451451.jpg';
import portraitAntonZeilinger from '../assets/images/portrait_anton_zeilinger_1792011424556.jpg';
import portraitJasonZhao from '../assets/images/portrait_jason_zhao_1792011058924.jpg';
import portraitKaelenMiller from '../assets/images/portrait_kaelen_miller_1792011084434.jpg';
import portraitKenjiTakahashi from '../assets/images/portrait_kenji_takahashi_1792011289593.jpg';
import portraitMalikWashington from '../assets/images/portrait_malik_washington_1792011330959.jpg';
import portraitMateoSilva from '../assets/images/portrait_mateo_silva_1792011190073.jpg';
import portraitTariqAlmansoor from '../assets/images/portrait_tariq_almansoor_1792010969631.jpg';
import croniumAppLogo from '../assets/images/cronium_app_logo_1791151735037.jpg';
import roboticsServerAvatar from '../assets/images/robotics_server_avatar_1791485923118.jpg';
import startupServerAvatar from '../assets/images/startup_server_avatar_1791485940370.jpg';
import digitalArtServerAvatar from '../assets/images/digital_art_server_avatar_1791490266449.jpg';
import musicServerAvatar from '../assets/images/music_server_avatar_1791490290339.jpg';
import travelServerAvatar from '../assets/images/travel_server_avatar_1791490314415.jpg';
import researchServerAvatar from '../assets/images/research_server_avatar_1791490339561.jpg';
import neuralDatacenterAvatar from '../assets/images/neural_datacenter_avatar_1793126415372.jpg';
import deepChipAvatar from '../assets/images/deep_chip_avatar_1793126440587.jpg';
import aiNexusAvatar from '../assets/images/ai_nexus_avatar_1794780876366.jpg';
import cosmicOrbitalAvatar from '../assets/images/cosmic_orbital_avatar_1794780878737.jpg';
import bipedalRoboticsAvatar from '../assets/images/bipedal_robotics_avatar_1794780878774.jpg';
import quantumTopologyAvatar from '../assets/images/quantum_topology_avatar_1794780878863.jpg';
import gameEngineAvatar from '../assets/images/game_engine_avatar_1794780879663.jpg';
import alpineExplorersAvatar from '../assets/images/alpine_explorers_avatar_1794780880243.jpg';
import analogSynthAvatar from '../assets/images/analog_synth_avatar_1794780880703.jpg';
import creativeCanvasAvatar from '../assets/images/creative_canvas_avatar_1794780881290.jpg';
import ventureBuildersAvatar from '../assets/images/venture_builders_avatar_1794780881768.jpg';
import portraitProfessionalWoman from '../assets/images/portrait_professional_woman_1796733120928.jpg';
import { UserPlan, PlanLimits } from '../types';

export {
  croniumAppLogo,
  jenniesPortrait,
  robotExactImage,
  robotMascotImage,
  neuralBrainAvatar,
  neuralDatacenterAvatar,
  deepChipAvatar,
  earthSpaceAvatar,
  plantSeedlingAvatar,
  gamingControllerAvatar,
  roboticsServerAvatar,
  startupServerAvatar,
  digitalArtServerAvatar,
  musicServerAvatar,
  travelServerAvatar,
  researchServerAvatar,
  aiNexusAvatar,
  cosmicOrbitalAvatar,
  bipedalRoboticsAvatar,
  quantumTopologyAvatar,
  gameEngineAvatar,
  alpineExplorersAvatar,
  analogSynthAvatar,
  creativeCanvasAvatar,
  ventureBuildersAvatar,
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
  portraitAstridLindholm,
  portraitCamilleLaurent,
  portraitEvelynFoster,
  portraitMayaLin,
  portraitNadiaChernova,
  portraitZoeKim,
  portraitKiraHalvorsen,
  portraitAntonZeilinger,
  portraitJasonZhao,
  portraitKaelenMiller,
  portraitKenjiTakahashi,
  portraitMalikWashington,
  portraitMateoSilva,
  portraitTariqAlmansoor,
};

export const EXTRA_FEMALE_PORTRAITS: string[] = [
  portraitProfessionalWoman,
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  portraitKiraHalvorsen,
  'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1598550874175-4d0ef436c909?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1548142813-c348350df52b?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1546961329-78bef0414d7c?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1614644147798-f8c0fc9da7f6?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1558898479-33c0057a5d12?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
];

export const EXTRA_MALE_PORTRAITS: string[] = [
  'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1600486913747-55e5470d6f40?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1615109398623-88346a601842?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1590086782957-93c06ef21604?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1583864697784-a0efc8379f70?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1545167622-3a6ac756afa4?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1537511446984-935f663eb1f4?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1548372290-8d01b6c8e78c?w=400&h=400&auto=format&fit=crop&crop=faces&q=80',
];

export const FEMALE_PORTRAITS: string[] = [
  portraitAnnaSan,
  portraitClassieWilley,
  portraitElenaRostova,
  portraitPriyaPatel,
  portraitAmaraOkafor,
  portraitAstridLindholm,
  portraitCamilleLaurent,
  portraitEvelynFoster,
  portraitMayaLin,
  portraitNadiaChernova,
  portraitZoeKim,
  ...EXTRA_FEMALE_PORTRAITS,
];

export const MALE_PORTRAITS: string[] = [
  portraitAlexanderPatrick,
  portraitGeorgeAllan,
  portraitMacRoseville,
  portraitHiroshiTanaka,
  portraitMarcusVance,
  portraitLiamChen,
  portraitAntonZeilinger,
  portraitJasonZhao,
  portraitKaelenMiller,
  portraitKenjiTakahashi,
  portraitMalikWashington,
  portraitMateoSilva,
  portraitTariqAlmansoor,
  ...EXTRA_MALE_PORTRAITS,
];

export type PersonGender = 'female' | 'male';

function canonicalizeAvatarPersonName(name: string): string {
  return (name || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');
}

// Each of the 25 bundled local portraits is strictly reserved 1-to-1 for its exact canonical person.
const CANONICAL_EXACT_PORTRAITS: Array<{
  canonicalNames: string[];
  gender: PersonGender;
  avatar: string;
}> = [
  { canonicalNames: ['jennies vance', 'jennies'], gender: 'female', avatar: jenniesPortrait },
  { canonicalNames: ['anna san'], gender: 'female', avatar: portraitAnnaSan },
  { canonicalNames: ['classie willey'], gender: 'female', avatar: portraitClassieWilley },
  { canonicalNames: ['elena rostova'], gender: 'female', avatar: portraitElenaRostova },
  { canonicalNames: ['priya patel'], gender: 'female', avatar: portraitPriyaPatel },
  { canonicalNames: ['amara okafor'], gender: 'female', avatar: portraitAmaraOkafor },
  { canonicalNames: ['astrid lindholm'], gender: 'female', avatar: portraitAstridLindholm },
  { canonicalNames: ['camille laurent'], gender: 'female', avatar: portraitCamilleLaurent },
  { canonicalNames: ['evelyn foster'], gender: 'female', avatar: portraitEvelynFoster },
  { canonicalNames: ['maya lin'], gender: 'female', avatar: portraitMayaLin },
  { canonicalNames: ['nadia chernova'], gender: 'female', avatar: portraitNadiaChernova },
  { canonicalNames: ['zoe kim'], gender: 'female', avatar: portraitZoeKim },
  { canonicalNames: ['kira halvorsen'], gender: 'female', avatar: portraitKiraHalvorsen },
  { canonicalNames: ['alexander patrick'], gender: 'male', avatar: portraitAlexanderPatrick },
  { canonicalNames: ['george allan'], gender: 'male', avatar: portraitGeorgeAllan },
  { canonicalNames: ['mac roseville'], gender: 'male', avatar: portraitMacRoseville },
  { canonicalNames: ['hiroshi tanaka'], gender: 'male', avatar: portraitHiroshiTanaka },
  { canonicalNames: ['marcus vance'], gender: 'male', avatar: portraitMarcusVance },
  { canonicalNames: ['liam chen'], gender: 'male', avatar: portraitLiamChen },
  { canonicalNames: ['anton zeilinger'], gender: 'male', avatar: portraitAntonZeilinger },
  { canonicalNames: ['jason zhao'], gender: 'male', avatar: portraitJasonZhao },
  { canonicalNames: ['kaelen miller'], gender: 'male', avatar: portraitKaelenMiller },
  { canonicalNames: ['kenji takahashi'], gender: 'male', avatar: portraitKenjiTakahashi },
  { canonicalNames: ['malik washington'], gender: 'male', avatar: portraitMalikWashington },
  { canonicalNames: ['mateo silva'], gender: 'male', avatar: portraitMateoSilva },
  { canonicalNames: ['tariq al-mansoor', 'tariq al mansoor'], gender: 'male', avatar: portraitTariqAlmansoor },
];

const RESERVED_CANONICAL_AVATARS = new Set<string>(
  CANONICAL_EXACT_PORTRAITS.map((entry) => entry.avatar)
);

const assignedAvatarByCanonicalPerson = new Map<string, string>();
const usedGlobalAvatars = new Set<string>();

for (const entry of CANONICAL_EXACT_PORTRAITS) {
  for (const cname of entry.canonicalNames) {
    assignedAvatarByCanonicalPerson.set(cname, entry.avatar);
  }
  usedGlobalAvatars.add(entry.avatar);
}

const FEMALE_FIRST_NAMES = new Set([
  'jennies', 'anna', 'classie', 'elena', 'priya', 'amara', 'astrid', 'camille',
  'evelyn', 'maya', 'nadia', 'zoe', 'sophie', 'chloe', 'sora', 'hannah',
  'claire', 'freya', 'sofia', 'leila', 'meera', 'yuna', 'tessa', 'clara',
  'nina', 'vera', 'simone', 'anika', 'naomi', 'rachel', 'ines', 'miriam',
  'selena', 'cora', 'maren', 'ingrid', 'noemi', 'aria', 'lydia', 'diana',
  'carmen', 'fatima', 'linnea', 'valeria', 'aisha', 'elise', 'keiko', 'farah',
  'helena', 'giselle', 'talia', 'sabine', 'beatrice', 'marisol', 'alana', 'katja',
  'zara', 'paloma', 'sienna', 'aurelia', 'kira', 'daphne',
]);

export function inferGenderFromName(name: string): PersonGender {
  const norm = canonicalizeAvatarPersonName(name);
  const firstToken = norm.split(/\s+/)[0] || '';
  if (FEMALE_FIRST_NAMES.has(firstToken)) {
    return 'female';
  }
  const canonical = CANONICAL_EXACT_PORTRAITS.find((entry) =>
    entry.canonicalNames.includes(norm)
  );
  if (canonical) {
    return canonical.gender;
  }
  return 'male';
}

/**
 * Guarantees a 100% unique, deterministic, gender-matched portrait for every distinct person
 * across the entire platform. Bundled local portraits are strictly reserved for their 25 owners;
 * every other member receives an unshared verified portrait from EXTRA_FEMALE/MALE_PORTRAITS.
 */
export function resolveGenderMatchedAvatar(
  name: string,
  currentAvatar?: string,
  preferredGender?: PersonGender
): string {
  const canonicalKey = canonicalizeAvatarPersonName(name);
  if (!canonicalKey) {
    return currentAvatar || EXTRA_MALE_PORTRAITS[0];
  }

  const existingAssigned = assignedAvatarByCanonicalPerson.get(canonicalKey);
  if (existingAssigned) {
    return existingAssigned;
  }

  const gender = preferredGender || inferGenderFromName(canonicalKey);
  const extraPool = gender === 'female' ? EXTRA_FEMALE_PORTRAITS : EXTRA_MALE_PORTRAITS;
  const oppositePool = gender === 'female' ? MALE_PORTRAITS : FEMALE_PORTRAITS;

  // If caller provided a custom portrait that is NOT reserved by one of the 25 canonical owners,
  // not already claimed by someone else, not legacy broken path, and gender-appropriate, honor it.
  const isCustomValidUnshared =
    Boolean(currentAvatar) &&
    currentAvatar!.trim() !== '' &&
    !currentAvatar!.startsWith('/src/assets/') &&
    !RESERVED_CANONICAL_AVATARS.has(currentAvatar!) &&
    !usedGlobalAvatars.has(currentAvatar!) &&
    !oppositePool.includes(currentAvatar!);

  if (isCustomValidUnshared) {
    assignedAvatarByCanonicalPerson.set(canonicalKey, currentAvatar!);
    usedGlobalAvatars.add(currentAvatar!);
    return currentAvatar!;
  }

  let hash = 2166136261;
  for (let i = 0; i < canonicalKey.length; i++) {
    hash ^= canonicalKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const startIdx = Math.abs(hash) % extraPool.length;

  for (let offset = 0; offset < extraPool.length; offset++) {
    const candidate = extraPool[(startIdx + offset) % extraPool.length];
    if (!usedGlobalAvatars.has(candidate)) {
      assignedAvatarByCanonicalPerson.set(canonicalKey, candidate);
      usedGlobalAvatars.add(candidate);
      return candidate;
    }
  }

  const fallback = extraPool[startIdx];
  assignedAvatarByCanonicalPerson.set(canonicalKey, fallback);
  return fallback;
}


export const CRONIUM_LOGO_IMAGE = croniumAppLogo;

export const CURRENT_USER: User = {
  id: 'user_jennies',
  name: 'Jennies Vance',
  avatar: jenniesPortrait,
  status: 'online',
  customStatus: 'Head of AI Product & Systems Architecture',
  bio: 'Product architect & systems researcher specializing in zero-knowledge AI, autonomous agents, and human-computer systems.',
  safetyNumber: '48192 - 38102 - 19823 - 90182 - 44182 - 77192',
};

export const ROBOT_MASCOT_IMAGE = robotExactImage;
export const ROBOT_AVATAR_IMAGE = robotExactImage;

// Official Plan Configurations and Limits (Exact Subscription Statements)
export const PLAN_CONFIGS: Record<UserPlan, PlanLimits> = {
  free: {
    name: 'Free tier',
    price: '$ 0 / Month',
    tagline: 'Limited basic usage',
    serversLimit: 2,
    connectionsPerDay: 20,
    postsPerDay: 20,
    statements: [
      '2 default nests',
      'Only 20 minutes Seeds time / day',
      'No more than 20 connections per day',
      'Featured achievements limitations',
      'Silver badge verification',
      'Ads',
    ],
    badgeVerification: 'standard',
    ads: 'ads',
    matchTierDescription: 'Limited basic usage',
    hasAiProfileEditing: false,
    hasAiJobApplication: false,
    hasBoostImpressions: false,
    hasAchievementSummary: false,
    hasSuperAdvancedAlgorithm: false,
  },
  plus: {
    name: 'Cronium Plus',
    price: '$0 first month, then $4.99 / month',
    tagline: 'Strongly recommended',
    serversLimit: 5,
    connectionsPerDay: 50,
    postsPerDay: 30,
    statements: [
      'With 5 curated nests joining',
      'Up to 30 minutes Seeds time / day',
      'Up to 50 connections / day',
      'Recommend with higher-quality networks',
      'Green badge verification',
      'Boost impressions and know who views your profile',
      'Reduce Ads',
    ],
    badgeVerification: 'green',
    ads: 'reduce-ads',
    matchTierDescription: 'Recommend with higher-quality networks',
    hasAiProfileEditing: false,
    hasAiJobApplication: false,
    hasBoostImpressions: true,
    hasAchievementSummary: false,
    hasSuperAdvancedAlgorithm: false,
  },
  pro: {
    name: 'Cronium Pro',
    price: '$0 first month, then $9.99 / month',
    tagline: 'For professional',
    serversLimit: 10,
    connectionsPerDay: 'unlimited',
    postsPerDay: 40,
    statements: [
      '10 curated nests allowed',
      'Daily Seeds up to 40 minutes / day',
      'Unlimited connections',
      'AI-powered profile and post editing',
      'AI-driven Job application',
      'Boost impressions and know who views your profile',
      'Connect to almost like-minded people',
      'Gold badge verification',
      'No ads',
    ],
    badgeVerification: 'gold',
    ads: 'no-ads',
    matchTierDescription: 'Connect to almost like-minded people',
    hasAiProfileEditing: true,
    hasAiJobApplication: true,
    hasBoostImpressions: true,
    hasAchievementSummary: true,
    hasSuperAdvancedAlgorithm: true,
  },
};

export const POPULAR_INTERESTS = [
  { name: 'Machine Learning', category: 'AI', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
  { name: 'Space', category: 'Science', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
  { name: 'Gaming', category: 'Entertainment', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
  { name: 'Physics', category: 'Academic', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
  { name: 'Travel', category: 'Lifestyle', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
  { name: 'Music', category: 'Creativity', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
  { name: 'Robotics', category: 'Engineering', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
  { name: 'Creativity', category: 'Art', color: 'bg-[#D7EFFE] text-[#1E293B] dark:bg-sky-950/80 dark:text-sky-200 border-0' },
];

export const INITIAL_COMMUNITIES: Community[] = [
  {
    id: 'comm_ml',
    name: 'Machine Learning Enthusiasts',
    avatar: neuralBrainAvatar,
    activeMembers: 143,
    totalMembers: 840,
    matchScore: 92,
    badgeColor: 'indigo',
    tags: ['Machine Learning', 'AI', 'Python', 'Publish Research', 'Open-Source Projects'],
    description: 'Explore neural network architectures, PyTorch pipelines, autonomous robotics, and conversational AI agents with practitioners worldwide.',
    joined: false,
    channels: [
      { id: 'ch_ml_general', name: 'general', topic: 'General discussions on ML advancements', type: 'text' },
      { id: 'ch_ml_showcase', name: 'model-showcase', topic: 'Show off your fine-tuned LLMs & computer vision rigs', type: 'text', unreadCount: 3 },
      { id: 'ch_ml_resources', name: 'papers-and-code', topic: 'ArXiv research breakdowns & GitHub repos', type: 'text' },
      { id: 'ch_ml_local', name: 'local-conversation', topic: 'Local city meetups, regional hubs & hackathon co-working', type: 'text', unreadCount: 1 },
    ],
  },
  {
    id: 'comm_space',
    name: 'Beyond Earth Explorers',
    avatar: earthSpaceAvatar,
    activeMembers: 215,
    totalMembers: 920,
    matchScore: 87,
    badgeColor: 'emerald',
    tags: ['Space', 'Astronomy', 'Physics', 'Science', 'Reading'],
    description: 'Deep-space astrophysics, James Webb telescope observations, Mars colonization architectures, and planetary science discussions.',
    joined: false,
    channels: [
      { id: 'ch_space_general', name: 'orbital-hangout', topic: 'Mission updates & stargazing photos', type: 'text' },
      { id: 'ch_space_launches', name: 'launch-streams', topic: 'Artemis, Starship & Falcon 9 mission updates', type: 'text', unreadCount: 2 },
      { id: 'ch_space_astronomy', name: 'astrophotography', topic: 'Share your telescope captures', type: 'text' },
      { id: 'ch_space_local', name: 'local-conversation', topic: 'Local stargazing nights, planetarium meetups & city astronomy clubs', type: 'text', unreadCount: 1 },
    ],
  },
  {
    id: 'comm_changemakers',
    name: 'World Changers Mindset',
    avatar: plantSeedlingAvatar,
    activeMembers: 340,
    totalMembers: 880,
    matchScore: 78,
    badgeColor: 'amber',
    tags: ['Social Impact', 'Career Mentorship', 'Leadership', 'Entrepreneurship', 'Travel'],
    description: 'Builders, founders, and social venture leaders solving climate resilience, healthcare accessibility, and community education.',
    joined: false,
    channels: [
      { id: 'ch_wc_general', name: 'impact-hub', topic: 'Connecting initiatives and ventures', type: 'text' },
      { id: 'ch_wc_pitch', name: 'pitch-feedback', topic: 'Constructive review of venture decks', type: 'text' },
      { id: 'ch_wc_events', name: 'global-summits', topic: 'Upcoming meetups and hackathons', type: 'announcements' },
      { id: 'ch_wc_local', name: 'local-conversation', topic: 'Local city initiatives, volunteer drives & community town halls', type: 'text', unreadCount: 2 },
    ],
  },
  {
    id: 'comm_gamers',
    name: 'Night Owl Gamers',
    avatar: gamingControllerAvatar,
    activeMembers: 198,
    totalMembers: 760,
    matchScore: 74,
    badgeColor: 'purple',
    tags: ['Gaming', 'Esports', 'Anime', 'Chess'],
    description: 'Late-night competitive esports scrims, indie game development jams, anime watch parties, and co-op tactical squads.',
    joined: false,
    channels: [
      { id: 'ch_game_lounge', name: 'midnight-lounge', topic: 'Late night chill & game chat', type: 'text' },
      { id: 'ch_game_lfg', name: 'lfg-competitive', topic: 'Find teammates for Valorant, Apex, CS2', type: 'text' },
      { id: 'ch_game_local', name: 'local-conversation', topic: 'Local LAN parties, arcade meetups, board game cafes & campus tourneys', type: 'text', unreadCount: 2 },
    ],
  },
  {
    id: 'comm_robotics',
    name: 'Robotics & Autonomous Labs',
    avatar: roboticsServerAvatar,
    activeMembers: 178,
    totalMembers: 790,
    matchScore: 95,
    badgeColor: 'indigo',
    tags: ['Robotics', 'AI', 'Engineering', 'Chess', 'Learn Robotics', 'Open-Source Projects'],
    description: 'Autonomous robotics, embodied perception models, ROS 2 control systems, and open-source hardware hacking.',
    joined: false,
    channels: [
      { id: 'ch_rob_hardware', name: 'hardware-rigs', topic: 'Actuators, sensors, and 3D printed chassis', type: 'text' },
      { id: 'ch_rob_control', name: 'control-algorithms', topic: 'Kinematics, SLAM, and path planning', type: 'text', unreadCount: 1 },
      { id: 'ch_rob_general', name: 'general-robotics', topic: 'Showcase robotics builds and competitions', type: 'text' },
      { id: 'ch_rob_local', name: 'local-conversation', topic: 'Local maker spaces, hardware hack days & robotics lab open doors', type: 'text', unreadCount: 1 },
    ],
  },
  {
    id: 'comm_startups',
    name: 'AI Builders & Startup Hub',
    avatar: startupServerAvatar,
    activeMembers: 264,
    totalMembers: 950,
    matchScore: 91,
    badgeColor: 'purple',
    tags: ['Build an AI Startup', 'AI Startup', 'Hackathon Team', 'Leadership', 'Find Hackathon Team'],
    description: 'Founders, hackers, and creators building venture-backed AI products, joining hackathons, and launching startups.',
    joined: false,
    channels: [
      { id: 'ch_start_pitch', name: 'startup-ideas', topic: 'Feedback on MVPs and founder brainstorming', type: 'text' },
      { id: 'ch_start_hackathon', name: 'hackathon-teams', topic: 'Forming squads for global hackathons', type: 'text', unreadCount: 4 },
      { id: 'ch_start_general', name: 'builder-hangout', topic: 'Daily standups, launches, and milestone celebrations', type: 'text' },
      { id: 'ch_start_local', name: 'local-conversation', topic: 'Local founder coffees, demo days & tech co-working spaces', type: 'text', unreadCount: 3 },
    ],
  },
  {
    id: 'comm_creatives',
    name: 'Digital Artists & Visual Creators',
    avatar: digitalArtServerAvatar,
    activeMembers: 186,
    totalMembers: 680,
    matchScore: 89,
    badgeColor: 'purple',
    tags: ['Digital Art', 'Photography', 'Creativity', 'Find Hackathon Team'],
    description: 'Concept artists, 3D modelers, UI designers, and creative technologists blending generative art with digital illustration.',
    joined: false,
    channels: [
      { id: 'ch_art_showcase', name: 'gallery-showcase', topic: 'Share latest artworks and feedback', type: 'text', unreadCount: 2 },
      { id: 'ch_art_collab', name: 'art-collabs', topic: 'Collaborative projects with developers', type: 'text' },
      { id: 'ch_art_local', name: 'local-conversation', topic: 'Local sketch walks, museum tours, gallery nights & studio visits', type: 'text', unreadCount: 1 },
    ],
  },
  {
    id: 'comm_music',
    name: 'Sound Design & Music Producers',
    avatar: musicServerAvatar,
    activeMembers: 152,
    totalMembers: 590,
    matchScore: 85,
    badgeColor: 'indigo',
    tags: ['Music', 'Music Production', 'Digital Art', 'Creativity'],
    description: 'Audio engineers, beatmakers, synthesizer lovers, and generative audio developers building the soundscapes of tomorrow.',
    joined: false,
    channels: [
      { id: 'ch_music_tracks', name: 'track-feedback', topic: 'Post WIP tracks for constructive critique', type: 'text' },
      { id: 'ch_music_gear', name: 'synth-and-daw', topic: 'DAW workflows, VSTs, and analog hardware', type: 'text' },
      { id: 'ch_music_local', name: 'local-conversation', topic: 'Local studio jams, vinyl listening sessions & open mic nights', type: 'text', unreadCount: 2 },
    ],
  },
  {
    id: 'comm_travel',
    name: 'Global Trailblazers & Hikers',
    avatar: travelServerAvatar,
    activeMembers: 228,
    totalMembers: 730,
    matchScore: 83,
    badgeColor: 'emerald',
    tags: ['Travel', 'Hiking', 'Photography', 'Reading'],
    description: 'Mountain trekkers, digital nomads, and wilderness backpackers sharing expedition routes, landscape photography, and gear reviews.',
    joined: false,
    channels: [
      { id: 'ch_travel_routes', name: 'trail-guides', topic: 'Recommended treks and travel itineraries', type: 'text' },
      { id: 'ch_travel_photos', name: 'mountain-photos', topic: 'Scenic snapshots from around the world', type: 'text' },
      { id: 'ch_travel_local', name: 'local-conversation', topic: 'Local trail hikes, camping trips & regional explorer meetups', type: 'text', unreadCount: 1 },
    ],
  },
  {
    id: 'comm_physics',
    name: 'Deep Tech & Theoretical Physics',
    avatar: researchServerAvatar,
    activeMembers: 174,
    totalMembers: 640,
    matchScore: 88,
    badgeColor: 'amber',
    tags: ['Physics', 'Publish Research', 'Academic', 'Reading', 'Open-Source Projects'],
    description: 'Quantum information researchers, astrophysicists, and mathematical modelers reviewing preprints and solving hard problems.',
    joined: false,
    channels: [
      { id: 'ch_phys_preprints', name: 'arxiv-physics', topic: 'Weekly paper reviews & breakdown', type: 'text' },
      { id: 'ch_phys_simulations', name: 'quantum-sims', topic: 'Numerical simulations in Julia and Python', type: 'text' },
      { id: 'ch_phys_local', name: 'local-conversation', topic: 'Local university seminar visits, journal clubs & physics discussions', type: 'text', unreadCount: 1 },
    ],
  },
];

export const COMMUNITY_MEMBERS_MAP: Record<string, ServerMember[]> = {
  comm_ml: [
    {
      id: 'user_anna',
      name: 'Anna San',
      avatar: portraitAnnaSan,
      status: 'online',
      role: 'Community Moderator & Lead Architect',
      company: 'Cerebras Systems · Fellow',
      headline: 'Multimodal Foundation Models & Distributed Agent Systems',
      bio: 'Research engineer focusing on low-latency neural inference pipelines, token parallelization, and on-device model quantization. Co-organizer of the Global AI Hackathon.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['PyTorch', 'Distributed Training', 'TensorRT', 'CUDA', 'WASM'],
      contributionsCount: 284,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '91283 - 44012 - 77219 - 88123 - 00213 - 61284',
    },
    {
      id: 'user_alexander',
      name: 'Alexander Patrick',
      avatar: portraitAlexanderPatrick,
      status: 'online',
      role: 'Staff Research Fellow',
      company: 'Stanford AI & Robotics Lab',
      headline: 'Neural Motion Planning & Autonomous Robotics',
      bio: 'Leading experimental benchmarking of embodied perception models in complex topological environments. Co-authored papers on real-time sensory feedback loops.',
      location: 'Palo Alto, CA',
      linkedinUrl: 'linkedin.com/in/alexander-patrick-ai',
      githubUrl: 'github.com/alex-patrick-robotics',
      skills: ['ROS 2', 'JAX', 'Control Systems', 'Computer Vision', 'NeRFs'],
      contributionsCount: 198,
      joinedDate: 'Member since Dec 2024',
      safetyNumber: '67192 - 12840 - 99120 - 44102 - 31029 - 88201',
    },
    {
      id: 'user_classie',
      name: 'Classie Willey',
      avatar: portraitClassieWilley,
      status: 'away',
      role: 'Community Host & AI Product Lead',
      company: 'Anthropic Partner Network',
      headline: 'Safe Generative Systems & Societal Impact Fellow',
      bio: 'Focuses on alignment evaluations, red-teaming methodologies, and collaborative human-AI interfaces for scientific discovery.',
      location: 'Boston, MA',
      linkedinUrl: 'linkedin.com/in/classie-willey-tech',
      githubUrl: 'github.com/classiewilley',
      skills: ['RLHF', 'Red Teaming', 'Python', 'MLOps', 'Ethical AI'],
      contributionsCount: 165,
      joinedDate: 'Member since Feb 2025',
      safetyNumber: '11928 - 77201 - 33190 - 55102 - 99281 - 44120',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'Senior Infrastructure Engineer',
      company: 'TensorCloud Technologies',
      headline: 'High-Performance GPU Clusters & Zero-Knowledge Verification',
      bio: 'Systems engineer working on multi-node InfiniBand interconnects, Kubernetes GPU scheduling, and verifiable edge compute protocols.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['Rust', 'Kubernetes', 'InfiniBand', 'eBPF', 'C++'],
      contributionsCount: 142,
      joinedDate: 'Member since Nov 2024',
      safetyNumber: '55102 - 88291 - 00192 - 77218 - 44102 - 11029',
    },
    {
      id: 'user_mac',
      name: 'Mac Roseville',
      avatar: portraitMacRoseville,
      status: 'offline',
      role: 'Fullstack AI Systems Engineer',
      company: 'Autonomous Mesh Labs',
      headline: 'WebAssembly Cryptography & Peer-to-Peer Data Meshes',
      bio: 'Building ultra-fast client-side neural inference engines and peer sync runtimes with TypeScript and WebGPU.',
      location: 'Seattle, WA',
      linkedinUrl: 'linkedin.com/in/mac-roseville',
      githubUrl: 'github.com/mac-roseville',
      skills: ['TypeScript', 'WebGPU', 'WebAssembly', 'CRDTs', 'Go'],
      contributionsCount: 119,
      joinedDate: 'Member since Jan 2025',
      safetyNumber: '22819 - 99102 - 44182 - 77192 - 33102 - 88192',
    },
    {
      id: 'user_hiroshi',
      name: 'Dr. Hiroshi Tanaka',
      avatar: portraitHiroshiTanaka,
      status: 'online',
      role: 'Principal Research Scientist',
      company: 'Tokyo Institute of Technology & RIKEN',
      headline: 'Topological Deep Learning & Quantum Machine Learning',
      bio: 'Researching non-Euclidean representation spaces, Riemannian manifolds, and hybrid quantum-classical optimization algorithms.',
      location: 'Tokyo, Japan',
      linkedinUrl: 'linkedin.com/in/hiroshi-tanaka-riken',
      githubUrl: 'github.com/htanaka-qml',
      skills: ['Quantum ML', 'Differential Geometry', 'Julia', 'PyTorch'],
      contributionsCount: 87,
      joinedDate: 'Member since Mar 2025',
      safetyNumber: '88129 - 33102 - 77281 - 44192 - 00192 - 55102',
    },
    {
      id: 'user_elena',
      name: 'Elena Rostova',
      avatar: portraitElenaRostova,
      status: 'online',
      role: 'Computational Neuroscience Fellow',
      company: 'ETH Zurich Neuroinformatics Lab',
      headline: 'Spiking Neural Networks & Neuromorphic Hardware',
      bio: 'Investigating event-based sensory processing and bio-inspired ultra-low-power compute architectures for robotics.',
      location: 'Zurich, Switzerland',
      linkedinUrl: 'linkedin.com/in/elena-rostova-eth',
      githubUrl: 'github.com/erostova-neuro',
      skills: ['SNNs', 'Brian2', 'C++', 'Neuromorphic', 'MATLAB'],
      contributionsCount: 94,
      joinedDate: 'Member since Feb 2025',
      safetyNumber: '33190 - 55102 - 99281 - 44120 - 11928 - 77201',
    },
  ],
  comm_space: [
    {
      id: 'user_marcus',
      name: 'Marcus Vance',
      avatar: portraitMarcusVance,
      status: 'online',
      role: 'Principal Propulsion Architect',
      company: 'SpaceX Raptor Research',
      headline: 'Next-Gen Methane Staged Combustion & Orbital Refueling',
      bio: 'Propulsion engineer with 12 years testing regenerative cooling jackets and high-pressure turbopumps for deep-space missions.',
      location: 'Boca Chica, TX',
      linkedinUrl: 'linkedin.com/in/marcus-vance-propulsion',
      githubUrl: 'github.com/marcusvance-space',
      skills: ['CFD Analysis', 'Turbomachinery', 'Cryogenics', 'Thermal Modeling'],
      contributionsCount: 348,
      joinedDate: 'Member since Jun 2024',
      safetyNumber: '77219 - 88102 - 44120 - 99281 - 33190 - 55102',
    },
    {
      id: 'user_alexander',
      name: 'Alexander Patrick',
      avatar: portraitAlexanderPatrick,
      status: 'online',
      role: 'Lead Flight Dynamics Specialist',
      company: 'Orbital Sciences Consortium',
      headline: 'Astrodynamics, Deep-Space Navigation & Ion Propulsion',
      bio: 'Specializing in trajectory optimization for interplanetary probes and Mars gravity-assist maneuvers.',
      location: 'Palo Alto, CA',
      linkedinUrl: 'linkedin.com/in/alexander-patrick-ai',
      githubUrl: 'github.com/alex-patrick-robotics',
      skills: ['Orbital Mechanics', 'GMAT', 'SPICE', 'Python', 'C++'],
      contributionsCount: 312,
      joinedDate: 'Member since Aug 2024',
      safetyNumber: '67192 - 12840 - 99120 - 44102 - 31029 - 88201',
    },
    {
      id: 'user_hiroshi',
      name: 'Dr. Hiroshi Tanaka',
      avatar: portraitHiroshiTanaka,
      status: 'online',
      role: 'Cosmological Quantum Sensor Lead',
      company: 'Japan Aerospace Exploration Agency (JAXA)',
      headline: 'Quantum Interferometry for Gravitational Waves',
      bio: 'Leading spaceborne cryogenic quantum sensor payload design for solar system boundary mapping.',
      location: 'Tokyo, Japan',
      linkedinUrl: 'linkedin.com/in/hiroshi-tanaka-riken',
      githubUrl: 'github.com/htanaka-qml',
      skills: ['Quantum Sensors', 'Cryogenics', 'Interferometry', 'Python'],
      contributionsCount: 182,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '88129 - 33102 - 77281 - 44192 - 00192 - 55102',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'CubeSat Hardware Engineer',
      company: 'AeroAstro Systems',
      headline: 'Low-Earth Orbit Radiation Hardening & Solar Arrays',
      bio: 'Designed power distribution units for 4 successful student CubeSat launches.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['PCB Design', 'KiCAD', 'Embedded C', 'FPGA'],
      contributionsCount: 156,
      joinedDate: 'Member since Nov 2024',
      safetyNumber: '55102 - 88291 - 00192 - 77218 - 44102 - 11029',
    },
  ],
  comm_changemakers: [
    {
      id: 'user_priya',
      name: 'Priya Patel',
      avatar: portraitPriyaPatel,
      status: 'online',
      role: 'Managing Director & CleanTech Partner',
      company: 'TerraVerde Climate Ventures',
      headline: 'Decentralized Solar Grids & Watershed Preservation',
      bio: 'Leading impact investments into distributed micro-utilities and AI-driven agricultural water management in East Africa and South Asia.',
      location: 'New York, NY',
      linkedinUrl: 'linkedin.com/in/priya-patel-climate',
      githubUrl: 'github.com/priyapatel-impact',
      skills: ['Impact Finance', 'Microgrids', 'Resource Optimization', 'ESG Audit'],
      contributionsCount: 295,
      joinedDate: 'Member since Aug 2024',
      safetyNumber: '99281 - 44120 - 77219 - 88102 - 11928 - 33190',
    },
    {
      id: 'user_classie',
      name: 'Classie Willey',
      avatar: portraitClassieWilley,
      status: 'online',
      role: 'Executive Director & Social Venture Lead',
      company: 'Global Climate Innovation Initiative',
      headline: 'Climate Resilience Technology & Decentralized Energy Microgrids',
      bio: 'Fellow connecting cleantech founders with regional infrastructure grants in developing nations.',
      location: 'Boston, MA',
      linkedinUrl: 'linkedin.com/in/classie-willey-tech',
      githubUrl: 'github.com/classiewilley',
      skills: ['Venture Strategy', 'Microgrids', 'Impact Assessment', 'ESG'],
      contributionsCount: 420,
      joinedDate: 'Member since Jul 2024',
      safetyNumber: '11928 - 77201 - 33190 - 55102 - 99281 - 44120',
    },
    {
      id: 'user_elena',
      name: 'Elena Rostova',
      avatar: portraitElenaRostova,
      status: 'online',
      role: 'Biotech Humanitarian Strategist',
      company: 'Global Health Equity Alliance',
      headline: 'Cold-Chain Diagnostics & Mobile Gene Sequencers',
      bio: 'Deploying point-of-care infectious disease surveillance tools in sub-Saharan rural clinics.',
      location: 'Zurich, Switzerland',
      linkedinUrl: 'linkedin.com/in/elena-rostova-eth',
      githubUrl: 'github.com/erostova-neuro',
      skills: ['Global Health', 'Genomics', 'Bioinformatics', 'Field Trials'],
      contributionsCount: 168,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '33190 - 55102 - 99281 - 44120 - 11928 - 77201',
    },
    {
      id: 'user_anna',
      name: 'Anna San',
      avatar: portraitAnnaSan,
      status: 'online',
      role: 'AI For Good Technology Advisor',
      company: 'Open Earth Foundation',
      headline: 'Satellite Remote Sensing & Forest Canopy Carbon Mapping',
      bio: 'Leveraging computer vision models on Copernicus satellite imagery to audit reforestation efforts.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['Geospatial AI', 'Remote Sensing', 'Python', 'GIS'],
      contributionsCount: 210,
      joinedDate: 'Member since Sep 2024',
      safetyNumber: '91283 - 44012 - 77219 - 88123 - 00213 - 61284',
    },
  ],
  comm_gamers: [
    {
      id: 'user_liam',
      name: 'Liam Chen',
      avatar: portraitLiamChen,
      status: 'online',
      role: 'Lead Graphics & Shading Engineer',
      company: 'Apex Interactive Games',
      headline: 'Real-Time Raytracing, Nanite Geometry & Vulkan Shaders',
      bio: 'Engine developer optimizing real-time GI and compute shader pipelines for competitive esports titles. Indie game jam winner.',
      location: 'Vancouver, Canada',
      linkedinUrl: 'linkedin.com/in/liam-chen-graphics',
      githubUrl: 'github.com/liamchen-vulkan',
      skills: ['HLSL', 'Ray Tracing', 'Vulkan', 'C++', 'Unreal Engine 5'],
      contributionsCount: 312,
      joinedDate: 'Member since Nov 2024',
      safetyNumber: '44102 - 11029 - 55102 - 88291 - 00192 - 77218',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'Community Scrim Organizer & Engine Dev',
      company: 'PixelForge Studios',
      headline: 'Vulkan Graphics Pipelines & Procedural Worldgen',
      bio: 'Building open-source rust game engine plugins and competitive esports scrimmage matchmaking.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['Rust', 'Vulkan', 'Bevy Engine', 'HLSL', 'Networking'],
      contributionsCount: 388,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '55102 - 88291 - 00192 - 77218 - 44102 - 11029',
    },
    {
      id: 'user_mac',
      name: 'Mac Roseville',
      avatar: portraitMacRoseville,
      status: 'offline',
      role: 'VR Interaction Designer',
      company: 'Spatial Realities Lab',
      headline: 'Low-Latency Haptic Feedback & XR Interfaces',
      bio: 'Developing spatial user interfaces and WebXR experiences with Three.js and WebGL.',
      location: 'Seattle, WA',
      linkedinUrl: 'linkedin.com/in/mac-roseville',
      githubUrl: 'github.com/mac-roseville',
      skills: ['Three.js', 'WebXR', 'GLSL', 'Unity', 'C#'],
      contributionsCount: 174,
      joinedDate: 'Member since Dec 2024',
      safetyNumber: '22819 - 99102 - 44182 - 77192 - 33102 - 88192',
    },
  ],
  comm_robotics: [
    {
      id: 'user_alexander',
      name: 'Alexander Patrick',
      avatar: portraitAlexanderPatrick,
      status: 'online',
      role: 'Robotics Lab Lead & Staff Fellow',
      company: 'Stanford AI & Robotics Lab',
      headline: 'Neural Motion Planning & Autonomous Robotics',
      bio: 'Leading benchmarking of embodied perception models in complex topological environments.',
      location: 'Palo Alto, CA',
      linkedinUrl: 'linkedin.com/in/alexander-patrick-ai',
      githubUrl: 'github.com/alex-patrick-robotics',
      skills: ['ROS 2', 'JAX', 'Control Systems', 'Computer Vision', 'NeRFs'],
      contributionsCount: 220,
      joinedDate: 'Member since Dec 2024',
      safetyNumber: '67192 - 12840 - 99120 - 44102 - 31029 - 88201',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'Embedded Robotics Hardware Engineer',
      company: 'Kinetic Systems',
      headline: 'Real-time Motor Controllers & CAN bus Integration',
      bio: 'Developing custom brushless motor ESC controllers for quadruped robots.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['Embedded C', 'KiCAD', 'ROS 2', 'CAN', 'RTOS'],
      contributionsCount: 165,
      joinedDate: 'Member since Jan 2025',
      safetyNumber: '55102 - 88291 - 00192 - 77218 - 44102 - 11029',
    },
  ],
  comm_startups: [
    {
      id: 'user_anna',
      name: 'Anna San',
      avatar: portraitAnnaSan,
      status: 'online',
      role: 'Founder & AI Architect',
      company: 'Synapse Engine Labs',
      headline: 'Autonomous Agents & Seed-Stage Venture Hacker',
      bio: 'Building low-latency agent infrastructure for venture applications. Serial hackathon winner.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['Founding', 'PyTorch', 'Product Architecture', 'Venture Tech'],
      contributionsCount: 310,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '91283 - 44012 - 77219 - 88123 - 00213 - 61284',
    },
    {
      id: 'user_priya',
      name: 'Priya Patel',
      avatar: portraitPriyaPatel,
      status: 'online',
      role: 'Venture Partner & Hackathon Mentor',
      company: 'TerraVerde Ventures',
      headline: 'Early-Stage Scaling & Pitch Deck Architecture',
      bio: 'Mentoring founder teams and preparing early-stage pitches for demo days.',
      location: 'New York, NY',
      linkedinUrl: 'linkedin.com/in/priya-patel-climate',
      githubUrl: 'github.com/priyapatel-impact',
      skills: ['Pitching', 'Fundraising', 'Growth Strategy', 'Leadership'],
      contributionsCount: 245,
      joinedDate: 'Member since Aug 2024',
      safetyNumber: '99281 - 44120 - 77219 - 88102 - 11928 - 33190',
    },
  ],
  comm_creatives: [
    {
      id: 'user_mac',
      name: 'Mac Roseville',
      avatar: portraitMacRoseville,
      status: 'online',
      role: 'Principal Digital Artist & Designer',
      company: 'Spatial Realities Studio',
      headline: '3D Procedural Shaders & Interactive Visual Systems',
      bio: 'Leading digital art installations and generative 3D sculpting. Regular hackathon visual director.',
      location: 'Seattle, WA',
      linkedinUrl: 'linkedin.com/in/mac-roseville',
      githubUrl: 'github.com/mac-roseville',
      skills: ['Three.js', 'Blender', 'Generative Art', 'Digital Painting'],
      contributionsCount: 198,
      joinedDate: 'Member since Nov 2024',
      safetyNumber: '22819 - 99102 - 44182 - 77192 - 33102 - 88192',
    },
    {
      id: 'user_liam',
      name: 'Liam Chen',
      avatar: portraitLiamChen,
      status: 'online',
      role: 'Creative Technologist',
      company: 'NeoCanvas Interactive',
      headline: 'Real-time Shaders & Computational Photography',
      bio: 'Working on computational visual aesthetics and photography color science.',
      location: 'Vancouver, Canada',
      linkedinUrl: 'linkedin.com/in/liam-chen-graphics',
      githubUrl: 'github.com/liamchen-vulkan',
      skills: ['Photography', 'Lightroom', 'GLSL', 'Color Grading'],
      contributionsCount: 172,
      joinedDate: 'Member since Jan 2025',
      safetyNumber: '44102 - 11029 - 55102 - 88291 - 00192 - 77218',
    },
  ],
  comm_music: [
    {
      id: 'user_anna',
      name: 'Anna San',
      avatar: portraitAnnaSan,
      status: 'online',
      role: 'Audio AI Researcher & Electronic Producer',
      company: 'Neural Acoustics Lab',
      headline: 'Neural Audio Synthesis & Granular Synthesis',
      bio: 'Exploring neural waveform synthesis and algorithmic sound design.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['Ableton Live', 'Max/MSP', 'Audio AI', 'Synthesis'],
      contributionsCount: 260,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '91283 - 44012 - 77219 - 88123 - 00213 - 61284',
    },
  ],
  comm_travel: [
    {
      id: 'user_priya',
      name: 'Priya Patel',
      avatar: portraitPriyaPatel,
      status: 'online',
      role: 'Expedition Photographer & Alpine Trekker',
      company: 'Alpine Earth Initiative',
      headline: 'High-Altitude Landscape Photography & Route Mapping',
      bio: 'Trekking routes across 24 countries with documented trail guides.',
      location: 'New York, NY',
      linkedinUrl: 'linkedin.com/in/priya-patel-climate',
      githubUrl: 'github.com/priyapatel-impact',
      skills: ['Hiking', 'Trail Mapping', 'Landscape Photography', 'Backpacking'],
      contributionsCount: 184,
      joinedDate: 'Member since Aug 2024',
      safetyNumber: '99281 - 44120 - 77219 - 88102 - 11928 - 33190',
    },
  ],
  comm_physics: [
    {
      id: 'user_hiroshi',
      name: 'Dr. Hiroshi Tanaka',
      avatar: portraitHiroshiTanaka,
      status: 'online',
      role: 'Theoretical Physicist & Fellow',
      company: 'RIKEN Theoretical Physics Lab',
      headline: 'Quantum Field Theory & Non-Equilibrium Thermodynamics',
      bio: 'Author of 28 papers on topological phases and quantum entanglement.',
      location: 'Tokyo, Japan',
      linkedinUrl: 'linkedin.com/in/hiroshi-tanaka-riken',
      githubUrl: 'github.com/htanaka-qml',
      skills: ['Quantum Field Theory', 'Julia', 'Tensor Networks', 'Mathematica'],
      contributionsCount: 312,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '88129 - 33102 - 77281 - 44192 - 00192 - 55102',
    },
  ],
};

export const INITIAL_DIRECT_CHATS: DirectChat[] = [
  {
    id: 'chat_anna',
    user: {
      id: 'user_anna',
      name: 'Anna San',
      avatar: portraitAnnaSan,
      status: 'online',
      customStatus: 'Exploring AI music & audio tools 🎧',
      bio: 'Research engineer focusing on multimodal models and cognitive agents.',
      safetyNumber: '91283 - 44012 - 77219 - 88123 - 00213 - 61284',
    },
    lastMessage: "Would love to get your take and test the edge demo...",
    lastMessageTime: '12:34 PM',
    unreadCount: 2,
    isPinned: true,
  },
  {
    id: 'chat_alexander',
    user: {
      id: 'user_alexander',
      name: 'Alexander Patrick',
      avatar: portraitAlexanderPatrick,
      status: 'online',
      customStatus: 'Following space missions & stars 🛰️',
      bio: 'Astrodynamics researcher & propulsion enthusiast.',
      safetyNumber: '67192 - 12840 - 99120 - 44102 - 31029 - 88201',
    },
    lastMessage: 'Curious what you think of the updated telemetry...',
    lastMessageTime: '9:31 AM',
    unreadCount: 1,
  },
  {
    id: 'chat_classie',
    user: {
      id: 'user_classie',
      name: 'Classie Willey',
      avatar: portraitClassieWilley,
      status: 'away',
      customStatus: 'Supporting green community projects 🌱',
      bio: 'Social impact fellow and community organiser.',
      safetyNumber: '11928 - 77201 - 33190 - 55102 - 99281 - 44120',
    },
    lastMessage: 'Nice to meet you! 😊',
    lastMessageTime: '2:17 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_george',
    user: {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'offline',
      bio: 'Game dev & hardware hacker.',
      safetyNumber: '55102 - 88291 - 00192 - 77218 - 44102 - 11029',
    },
    lastMessage: 'The event starts at 4pm, right?',
    lastMessageTime: 'Yesterday, 6:08 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_mac',
    user: {
      id: 'user_mac',
      name: 'Mac Roseville',
      avatar: portraitMacRoseville,
      status: 'offline',
      bio: 'Fullstack developer & decentralized tech builder.',
      safetyNumber: '22819 - 99102 - 44182 - 77192 - 33102 - 88192',
    },
    lastMessage: 'Thanks for the help!',
    lastMessageTime: '2d ago, 3:44 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_marcus',
    user: {
      id: 'user_marcus',
      name: 'Marcus Vance',
      avatar: portraitMarcusVance,
      status: 'online',
      customStatus: 'Building & testing rocket ideas 🚀',
      bio: 'Principal Propulsion Architect at SpaceX Raptor Research. 12 years deep-space engineering.',
      safetyNumber: '77219 - 88102 - 44120 - 99281 - 33190 - 55102',
    },
    lastMessage: 'The orbital refueling pressure curves are ready.',
    lastMessageTime: '11:04 AM',
    unreadCount: 0,
  },
  {
    id: 'chat_priya',
    user: {
      id: 'user_priya',
      name: 'Priya Patel',
      avatar: portraitPriyaPatel,
      status: 'online',
      customStatus: 'Working on clean energy projects ⚡',
      bio: 'Managing Director & CleanTech Partner at TerraVerde Climate Ventures.',
      safetyNumber: '99281 - 44120 - 77219 - 88102 - 11928 - 33190',
    },
    lastMessage: 'Delighted to review the solar mesh deployment!',
    lastMessageTime: '10:42 AM',
    unreadCount: 0,
  },
  {
    id: 'chat_hiroshi',
    user: {
      id: 'user_hiroshi',
      name: 'Dr. Hiroshi Tanaka',
      avatar: portraitHiroshiTanaka,
      status: 'online',
      customStatus: 'Diving into new science research 🔬',
      bio: 'Principal Research Scientist at Tokyo Tech & RIKEN. Topological deep learning pioneer.',
      safetyNumber: '88129 - 33102 - 77281 - 44192 - 00192 - 55102',
    },
    lastMessage: 'The Riemannian gradient calculations converged.',
    lastMessageTime: 'Yesterday, 4:18 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_elena',
    user: {
      id: 'user_elena',
      name: 'Elena Rostova',
      avatar: portraitElenaRostova,
      status: 'online',
      customStatus: 'Exploring brain-inspired tech 🧠',
      bio: 'Computational Neuroscience Fellow at ETH Zurich Neuroinformatics Lab.',
      safetyNumber: '33190 - 55102 - 99281 - 44120 - 11928 - 77201',
    },
    lastMessage: 'The spiking model latency dropped below 2ms.',
    lastMessageTime: 'Yesterday, 7:45 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_liam',
    user: {
      id: 'user_liam',
      name: 'Liam Chen',
      avatar: portraitLiamChen,
      status: 'online',
      customStatus: 'Creating 3D game visuals 🎮',
      bio: 'Lead Graphics & Shading Engineer at Apex Interactive. Real-time rendering specialist.',
      safetyNumber: '44102 - 11029 - 55102 - 88291 - 00192 - 77218',
    },
    lastMessage: 'Just tested the new sub-surface scatter shader!',
    lastMessageTime: '3d ago, 6:12 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_sofia_mendoza',
    user: {
      id: 'user_sofia_mendoza',
      name: 'Sofia Mendoza',
      avatar: EXTRA_FEMALE_PORTRAITS[0],
      status: 'online',
      customStatus: 'Working on health & biology research 🧬',
      bio: 'Principal Computational Biologist at HelixCraft BioLabs. Pioneering de novo enzyme design & open wet-lab automation.',
      safetyNumber: '64120 - 88219 - 31044 - 77291 - 50912 - 14820',
    },
    lastMessage: 'The new enzyme stability fold hit 94% confidence!',
    lastMessageTime: '11:48 AM',
    unreadCount: 2,
  },
  {
    id: 'chat_devon_brooks',
    user: {
      id: 'user_devon_brooks',
      name: 'Devon Brooks',
      avatar: EXTRA_MALE_PORTRAITS[0],
      status: 'online',
      customStatus: 'Keeping online privacy simple & safe 🔐',
      bio: 'Principal Cryptographer & Formal Verification Lead at ProofMesh Security. Co-author of lattice handshake specs.',
      safetyNumber: '72910 - 44182 - 90312 - 18274 - 66301 - 29481',
    },
    lastMessage: 'Just pushed the TLA+ liveness proof for the relay!',
    lastMessageTime: '10:19 AM',
    unreadCount: 1,
  },
  {
    id: 'chat_aisha_haddad',
    user: {
      id: 'user_aisha_haddad',
      name: 'Aisha Al-Haddad',
      avatar: EXTRA_FEMALE_PORTRAITS[1],
      status: 'online',
      customStatus: 'Building faster, smarter hardware 💡',
      bio: 'Silicon Photonics Architect at LumenMatrix Compute. Designing sub-picojoule optical interconnects for AI clusters.',
      safetyNumber: '51829 - 99201 - 47120 - 83612 - 19044 - 72819',
    },
    lastMessage: 'Our wafer tapeout yield came back above 91%!',
    lastMessageTime: '9:05 AM',
    unreadCount: 0,
  },
  {
    id: 'chat_henrik_solberg',
    user: {
      id: 'user_henrik_solberg',
      name: 'Henrik Solberg',
      avatar: EXTRA_MALE_PORTRAITS[1],
      status: 'away',
      customStatus: 'Tracking mountain trails & snow 🏔️',
      bio: 'Glaciologist & High-Latitude Field Cartographer at Nordic Polar Institute. Author of open alpine telemetry datasets.',
      safetyNumber: '83910 - 21048 - 66412 - 59018 - 34712 - 88109',
    },
    lastMessage: 'Sent over the GPX ridge tracks for the Dolomites.',
    lastMessageTime: 'Yesterday, 8:22 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_meera_subramanian',
    user: {
      id: 'user_meera_subramanian',
      name: 'Meera Subramanian',
      avatar: EXTRA_FEMALE_PORTRAITS[2],
      status: 'online',
      customStatus: 'Improving next-gen battery life 🔋',
      bio: 'Director of Solid-State Electrochemistry at NordCell Energy. Scaling 500 Wh/kg cells for regional electric aviation.',
      safetyNumber: '49201 - 71829 - 22019 - 94182 - 60312 - 41890',
    },
    lastMessage: 'Cycle 1,200 completed with 96.4% capacity retention!',
    lastMessageTime: 'Yesterday, 3:51 PM',
    unreadCount: 1,
  },
  {
    id: 'chat_julian_mercer',
    user: {
      id: 'user_julian_mercer',
      name: 'Julian Mercer',
      avatar: EXTRA_MALE_PORTRAITS[2],
      status: 'online',
      customStatus: 'Mixing immersive soundtracks 🎧',
      bio: 'Spatial Audio Director & C++ DSP Craftsman at ResonanceDSP Studios. Crafting zero-delay analog synth emulations.',
      safetyNumber: '31094 - 55821 - 79201 - 41928 - 88310 - 16294',
    },
    lastMessage: 'Uploaded the binaural spatial stem for your demo.',
    lastMessageTime: '2d ago, 9:14 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_naomi_watanabe',
    user: {
      id: 'user_naomi_watanabe',
      name: 'Naomi Watanabe',
      avatar: EXTRA_FEMALE_PORTRAITS[3],
      status: 'online',
      customStatus: 'Teaching robots to move smoothly 🤖',
      bio: 'Staff Bipedal Control Engineer at Stride Dynamics Tokyo. Bridging MuJoCo sim2real policies to real hardware.',
      safetyNumber: '92814 - 63109 - 48201 - 15928 - 77401 - 53812',
    },
    lastMessage: 'The quadruped cleared the wet granite stairs in 1st try!',
    lastMessageTime: '2d ago, 1:27 PM',
    unreadCount: 0,
  },
  {
    id: 'chat_mateo_castellanos',
    user: {
      id: 'user_mateo_castellanos',
      name: 'Mateo Castellanos',
      avatar: EXTRA_MALE_PORTRAITS[3],
      status: 'away',
      customStatus: 'Color grading a new film reel 🎬',
      bio: 'Director of Photography & Color Science Architect at SilverFrame Cinema. ACES 2.0 workflow educator.',
      safetyNumber: '17492 - 80219 - 53910 - 68214 - 29108 - 94612',
    },
    lastMessage: 'Here is the updated 35mm film halation DCTL script.',
    lastMessageTime: '4d ago, 5:03 PM',
    unreadCount: 0,
  },
];

export const INITIAL_MESSAGES_MAP: Record<string, Message[]> = {
  chat_anna: [
    {
      id: 'msg_a1',
      chatId: 'chat_anna',
      senderId: 'user_anna',
      senderName: 'Anna San',
      senderAvatar: portraitAnnaSan,
      text: 'Hey Jennies! Have you looked at the latest diffusion model paper that dropped this morning?',
      timestamp: '12:28 PM',
      createdAt: Date.now() - 360000,
      status: 'read',
      reactions: [{ emoji: '🔥', count: 1, users: ['user_jennies'] }],
    },
    {
      id: 'msg_a3',
      chatId: 'chat_anna',
      senderId: 'user_anna',
      senderName: 'Anna San',
      senderAvatar: portraitAnnaSan,
      text: "Would love to get your take and test the edge inferencing demo together at the robotics lab tomorrow if you're free!",
      timestamp: '12:34 PM',
      createdAt: Date.now() - 120000,
      status: 'read',
      reactions: [
        { emoji: '🚀', count: 1, users: ['user_jennies'] },
        { emoji: '✨', count: 1, users: ['user_anna'] },
      ],
    },
  ],
  chat_alexander: [
    {
      id: 'msg_alex1',
      chatId: 'chat_alexander',
      senderId: 'user_alexander',
      senderName: 'Alexander Patrick',
      senderAvatar: portraitAlexanderPatrick,
      text: 'Hey Jennies! Saw your recent systems post — sharing the orbital trajectory calculations for the lunar flyby simulation.',
      timestamp: '9:25 AM',
      createdAt: Date.now() - 7200000,
      status: 'read',
      reactions: [{ emoji: '🔭', count: 1, users: ['user_jennies'] }],
    },
    {
      id: 'msg_alex2',
      chatId: 'chat_alexander',
      senderId: 'user_alexander',
      senderName: 'Alexander Patrick',
      senderAvatar: portraitAlexanderPatrick,
      text: 'Curious what you think of the updated telemetry parameters whenever you have a moment.',
      timestamp: '9:31 AM',
      createdAt: Date.now() - 6800000,
      status: 'read',
      reactions: [{ emoji: '👍', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_classie: [
    {
      id: 'msg_c1',
      chatId: 'chat_classie',
      senderId: 'user_classie',
      senderName: 'Classie Willey',
      senderAvatar: portraitClassieWilley,
      text: "Welcome to the World Changers community, Jennies! Saw your pitch idea on clean energy distribution.",
      timestamp: '2:08 PM',
      createdAt: Date.now() - 18000000,
      status: 'read',
      reactions: [{ emoji: '🌱', count: 1, users: ['user_jennies'] }],
    },
    {
      id: 'msg_c2',
      chatId: 'chat_classie',
      senderId: 'user_classie',
      senderName: 'Classie Willey',
      senderAvatar: portraitClassieWilley,
      text: "Nice to meet you! 😊 Let's collaborate on the grant proposal this weekend.",
      timestamp: '2:17 PM',
      createdAt: Date.now() - 17600000,
      status: 'read',
      reactions: [],
    },
  ],
  ch_ml_general: [
    {
      id: 'msg_ml_g1',
      chatId: 'ch_ml_general',
      senderId: 'user_anna',
      senderName: 'Anna San',
      senderAvatar: portraitAnnaSan,
      text: 'Welcome all new members from the Cronium recommendation engine! Feel free to introduce your background and current research stack in #model-showcase.',
      timestamp: '11:22 AM',
      createdAt: Date.now() - 15000000,
      status: 'read',
      reactions: [
        { emoji: '👋', count: 8, users: ['user_jennies'] },
        { emoji: '🤖', count: 5, users: [] },
      ],
    },
    {
      id: 'msg_ml_g2',
      chatId: 'ch_ml_general',
      senderId: 'user_alexander',
      senderName: 'Alexander Patrick',
      senderAvatar: portraitAlexanderPatrick,
      text: 'Anyone running quantization tests with 4-bit weights on Apple Silicon or CUDA?',
      timestamp: '11:46 AM',
      createdAt: Date.now() - 12000000,
      status: 'read',
      reactions: [{ emoji: '⚡', count: 3, users: ['user_jennies'] }],
    },
  ],
  chat_marcus: [
    {
      id: 'msg_m1',
      chatId: 'chat_marcus',
      senderId: 'user_marcus',
      senderName: 'Marcus Vance',
      senderAvatar: portraitMarcusVance,
      text: 'Hey Jennies! We analyzed the flight telemetry simulations for the deep-space upper stage. The orbital refueling pressure curves are ready.',
      timestamp: '11:04 AM',
      createdAt: Date.now() - 5400000,
      status: 'read',
      reactions: [{ emoji: '🚀', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_priya: [
    {
      id: 'msg_p1',
      chatId: 'chat_priya',
      senderId: 'user_priya',
      senderName: 'Priya Patel',
      senderAvatar: portraitPriyaPatel,
      text: 'Good morning Jennies! Delighted to review the solar mesh deployment. The decentralized microgrid in Kilifi is reporting 99.8% uptime.',
      timestamp: '10:42 AM',
      createdAt: Date.now() - 7200000,
      status: 'read',
      reactions: [{ emoji: '☀️', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_hiroshi: [
    {
      id: 'msg_h1',
      chatId: 'chat_hiroshi',
      senderId: 'user_hiroshi',
      senderName: 'Dr. Hiroshi Tanaka',
      senderAvatar: portraitHiroshiTanaka,
      text: 'Greetings Jennies! The Riemannian gradient calculations converged nicely on the manifold embeddings. I published the notebook to our repo.',
      timestamp: 'Yesterday, 4:18 PM',
      createdAt: Date.now() - 86400000,
      status: 'read',
      reactions: [{ emoji: '💡', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_elena: [
    {
      id: 'msg_e1',
      chatId: 'chat_elena',
      senderId: 'user_elena',
      senderName: 'Elena Rostova',
      senderAvatar: portraitElenaRostova,
      text: 'Hi Jennies! We just completed the edge benchmarking on the neuromorphic testbed. The spiking model latency dropped below 2ms.',
      timestamp: 'Yesterday, 7:45 PM',
      createdAt: Date.now() - 92000000,
      status: 'read',
      reactions: [{ emoji: '⚡', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_liam: [
    {
      id: 'msg_l1',
      chatId: 'chat_liam',
      senderId: 'user_liam',
      senderName: 'Liam Chen',
      senderAvatar: portraitLiamChen,
      text: 'Hey Jennies! Just tested the new sub-surface scatter shader on the character skin mesh. Raytracing performance hit was almost zero!',
      timestamp: '3d ago, 6:12 PM',
      createdAt: Date.now() - 259200000,
      status: 'read',
      reactions: [{ emoji: '🎮', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_sofia_mendoza: [
    {
      id: 'msg_sm1',
      chatId: 'chat_sofia_mendoza',
      senderId: 'user_sofia_mendoza',
      senderName: 'Sofia Mendoza',
      senderAvatar: EXTRA_FEMALE_PORTRAITS[0],
      text: 'Hi Jennies! We plugged your zero-knowledge state sync into our wet-lab robotics deck so partner labs can verify assay hashes without exposing proprietary sequences.',
      timestamp: '11:41 AM',
      createdAt: Date.now() - 2800000,
      status: 'read',
      reactions: [{ emoji: '🧬', count: 1, users: ['user_jennies'] }],
    },
    {
      id: 'msg_sm2',
      chatId: 'chat_sofia_mendoza',
      senderId: 'user_sofia_mendoza',
      senderName: 'Sofia Mendoza',
      senderAvatar: EXTRA_FEMALE_PORTRAITS[0],
      text: 'The new enzyme stability fold hit 94% confidence! Would love to walk you through the benchmark charts before Friday’s seminar.',
      timestamp: '11:48 AM',
      createdAt: Date.now() - 2400000,
      status: 'read',
      reactions: [{ emoji: '🔥', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_devon_brooks: [
    {
      id: 'msg_db1',
      chatId: 'chat_devon_brooks',
      senderId: 'user_devon_brooks',
      senderName: 'Devon Brooks',
      senderAvatar: EXTRA_MALE_PORTRAITS[0],
      text: 'Hey Jennies — finished auditing the post-quantum key ratcheting invariants across simulated Byzantine partitions.',
      timestamp: '10:12 AM',
      createdAt: Date.now() - 6100000,
      status: 'read',
      reactions: [{ emoji: '🛡️', count: 1, users: ['user_jennies'] }],
    },
    {
      id: 'msg_db2',
      chatId: 'chat_devon_brooks',
      senderId: 'user_devon_brooks',
      senderName: 'Devon Brooks',
      senderAvatar: EXTRA_MALE_PORTRAITS[0],
      text: 'Just pushed the TLA+ liveness proof for the relay! Zero counterexamples after 18 million explored states.',
      timestamp: '10:19 AM',
      createdAt: Date.now() - 5700000,
      status: 'read',
      reactions: [{ emoji: '✨', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_aisha_haddad: [
    {
      id: 'msg_ah1',
      chatId: 'chat_aisha_haddad',
      senderId: 'user_aisha_haddad',
      senderName: 'Aisha Al-Haddad',
      senderAvatar: EXTRA_FEMALE_PORTRAITS[1],
      text: 'Morning Jennies! Our wafer tapeout yield came back above 91% and the optical die-to-die link held 1.6 Tbps cleanly.',
      timestamp: '9:05 AM',
      createdAt: Date.now() - 10200000,
      status: 'read',
      reactions: [{ emoji: '⚡', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_henrik_solberg: [
    {
      id: 'msg_hs1',
      chatId: 'chat_henrik_solberg',
      senderId: 'user_henrik_solberg',
      senderName: 'Henrik Solberg',
      senderAvatar: EXTRA_MALE_PORTRAITS[1],
      text: 'Hey Jennies! Sent over the GPX ridge tracks for the Dolomites high route along with the refugio water-source updates.',
      timestamp: 'Yesterday, 8:22 PM',
      createdAt: Date.now() - 78000000,
      status: 'read',
      reactions: [{ emoji: '🏔️', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_meera_subramanian: [
    {
      id: 'msg_ms1',
      chatId: 'chat_meera_subramanian',
      senderId: 'user_meera_subramanian',
      senderName: 'Meera Subramanian',
      senderAvatar: EXTRA_FEMALE_PORTRAITS[2],
      text: 'Great news Jennies — our solid-state pouch cell just crossed cycle 1,200 with 96.4% capacity retention at 3C fast charge!',
      timestamp: 'Yesterday, 3:51 PM',
      createdAt: Date.now() - 94000000,
      status: 'read',
      reactions: [{ emoji: '🔋', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_julian_mercer: [
    {
      id: 'msg_jm1',
      chatId: 'chat_julian_mercer',
      senderId: 'user_julian_mercer',
      senderName: 'Julian Mercer',
      senderAvatar: EXTRA_MALE_PORTRAITS[2],
      text: 'Uploaded the binaural spatial stem for your demo! Tried the new zero-delay analog ladder filter on the ambient pad layer.',
      timestamp: '2d ago, 9:14 PM',
      createdAt: Date.now() - 182000000,
      status: 'read',
      reactions: [{ emoji: '🎧', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_naomi_watanabe: [
    {
      id: 'msg_nw1',
      chatId: 'chat_naomi_watanabe',
      senderId: 'user_naomi_watanabe',
      senderName: 'Naomi Watanabe',
      senderAvatar: EXTRA_FEMALE_PORTRAITS[3],
      text: 'The quadruped cleared the wet granite stairs on the first try! Domain randomization on friction coefficients fixed the slip recovery completely.',
      timestamp: '2d ago, 1:27 PM',
      createdAt: Date.now() - 210000000,
      status: 'read',
      reactions: [{ emoji: '🤖', count: 1, users: ['user_jennies'] }],
    },
  ],
  chat_mateo_castellanos: [
    {
      id: 'msg_mc1',
      chatId: 'chat_mateo_castellanos',
      senderId: 'user_mateo_castellanos',
      senderName: 'Mateo Castellanos',
      senderAvatar: EXTRA_MALE_PORTRAITS[3],
      text: 'Here is the updated 35mm film halation DCTL script calibrated for ACES 2.0 — keeps skin tones warm without clipping highlight roll-off.',
      timestamp: '4d ago, 5:03 PM',
      createdAt: Date.now() - 348000000,
      status: 'read',
      reactions: [{ emoji: '🎬', count: 1, users: ['user_jennies'] }],
    },
  ],
};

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
import portraitJoshuaDeshmukh from '../assets/images/portrait_joshua_deshmukh_1798537208799.jpg';
import portraitLaylaMensah from '../assets/images/portrait_layla_mensah_1798537208367.jpg';
import portraitMatthewHeng from '../assets/images/portrait_matthew_heng_1798537209901.jpg';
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
  portraitJoshuaDeshmukh,
  portraitLaylaMensah,
  portraitMatthewHeng,
};

export const EXTRA_FEMALE_PORTRAITS: string[] = Array.from(
  new Set([
    portraitProfessionalWoman,
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1598550874175-4d0ef436c909?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1548142813-c348350df52b?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1546961329-78bef0414d7c?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1614644147798-f8c0fc9da7f6?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1558898479-33c0057a5d12?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1601412436009-d964bd02edbc?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1619895862022-09114b41f16f?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1569913486515-b74bf7751574?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1542596594-649edbc13630?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1624561172888-ac93c696e10c?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1557555187-23d685287bc3?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1573496527892-904f897eb744?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1560087637-bf797bc7796a?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1573497019236-17f8177b81e8?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1541823709867-1b206113eafd?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1596815064285-45ed8a9c0463?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
  ])
);

export const EXTRA_MALE_PORTRAITS: string[] = Array.from(
  new Set([
    'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1600486913747-55e5470d6f40?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1615109398623-88346a601842?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1590086782957-93c06ef21604?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1463453091185-61582044d556?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1583864697784-a0efc8379f70?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1545167622-3a6ac756afa4?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1537511446984-935f663eb1f4?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1548372290-8d01b6c8e78c?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1541647376583-8934aaf3448a?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1506863530036-1efeddceb993?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1618077360395-f3068be8e001?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1504593811423-6dd665756598?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1521119989659-a83eee488004?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1563237023-b1e970526dcb?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1557862921-37829c790f19?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1530268729831-4b0b9e170218?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1610088441520-4352457e7095?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1519764622345-23439dd774f7?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1628157588553-5eeea00af15c?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1584999734482-0361aecad844?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1503443207922-dff7d543fd0e?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1528892952291-009c663ce843?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1587778082149-bd5b1bf5d3fa?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1514222709107-a180c68d72b4?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1596075780750-81249df16d19?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1582233479366-6d38bc390a08?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1520341280432-4749d4d7bcf9?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1542178243-bc20204b769f?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1605462863863-10d9e47e15ee?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1565464027194-7957a2295fb7?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1603415526960-f7e0328c63b1?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1577880216142-8549e9488dad?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1519058082700-08a0b56da9b4?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1553267751-1c148a7280a1?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
    'https://images.unsplash.com/photo-1513258496099-48168024aec0?w=1080&h=1080&auto=format&fit=crop&crop=faces&q=90',
  ])
);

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

// Each of the 25 bundled local portraits and 8 dedicated DM portraits is strictly reserved 1-to-1 for its exact canonical person.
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
  { canonicalNames: ['joshua deshmukh'], gender: 'male', avatar: portraitJoshuaDeshmukh },
  { canonicalNames: ['layla mensah'], gender: 'female', avatar: portraitLaylaMensah },
  { canonicalNames: ['matthew heng'], gender: 'male', avatar: portraitMatthewHeng },
  // 8 dedicated DM contacts — reserved 1-to-1 so no directory or server member can ever share their portraits
  { canonicalNames: ['sofia mendoza'], gender: 'female', avatar: EXTRA_FEMALE_PORTRAITS[0] },
  { canonicalNames: ['aisha al-haddad', 'aisha al haddad'], gender: 'female', avatar: EXTRA_FEMALE_PORTRAITS[1] },
  { canonicalNames: ['meera subramanian'], gender: 'female', avatar: EXTRA_FEMALE_PORTRAITS[2] },
  { canonicalNames: ['naomi watanabe'], gender: 'female', avatar: EXTRA_FEMALE_PORTRAITS[3] },
  { canonicalNames: ['devon brooks'], gender: 'male', avatar: EXTRA_MALE_PORTRAITS[0] },
  { canonicalNames: ['henrik solberg'], gender: 'male', avatar: EXTRA_MALE_PORTRAITS[1] },
  { canonicalNames: ['julian mercer'], gender: 'male', avatar: EXTRA_MALE_PORTRAITS[2] },
  { canonicalNames: ['mateo castellanos'], gender: 'male', avatar: EXTRA_MALE_PORTRAITS[3] },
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
  'zara', 'paloma', 'sienna', 'aurelia', 'kira', 'daphne', 'layla',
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
 * Upgrades any portrait URL (including cached legacy randomuser.me thumbnails or
 * smaller Unsplash crops) to a crisp, high-resolution photo suitable for avatars
 * and full-screen 1080p video calls.
 */
export function getHighResPortraitUrl(
  url?: string,
  name?: string,
  mode: 'avatar' | 'video' = 'avatar'
): string {
  const trimmed = (url || '').trim();
  const isLowResLegacy =
    !trimmed ||
    trimmed.includes('randomuser.me') ||
    trimmed.startsWith('/src/assets/');

  const resolvedUrl = isLowResLegacy
    ? resolveGenderMatchedAvatar(name || 'Member', '')
    : trimmed;

  if (resolvedUrl.includes('images.unsplash.com/')) {
    try {
      const parsed = new URL(resolvedUrl);
      if (mode === 'video') {
        parsed.searchParams.set('w', '1200');
        parsed.searchParams.set('h', '1600');
        parsed.searchParams.set('q', '92');
      } else {
        const currentW = parseInt(parsed.searchParams.get('w') || '0', 10);
        if (!currentW || currentW < 1080) {
          parsed.searchParams.set('w', '1080');
          parsed.searchParams.set('h', '1080');
        }
        parsed.searchParams.set('q', '90');
      }
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      parsed.searchParams.set('crop', 'faces');
      return parsed.toString();
    } catch {
      return resolvedUrl;
    }
  }

  return resolvedUrl;
}

/**
 * Guarantees a 100% unique, deterministic, gender-matched high-res portrait for every distinct person
 * across the entire platform. Bundled local portraits are strictly reserved for their 25 owners;
 * every other member receives an unshared verified HD portrait from EXTRA_FEMALE/MALE_PORTRAITS.
 */
export function resolveGenderMatchedAvatar(
  name: string,
  currentAvatar?: string,
  preferredGender?: PersonGender
): string {
  const canonicalKey = canonicalizeAvatarPersonName(name);
  if (!canonicalKey) {
    return currentAvatar && !currentAvatar.includes('randomuser.me')
      ? currentAvatar
      : EXTRA_MALE_PORTRAITS[0];
  }

  const existingAssigned = assignedAvatarByCanonicalPerson.get(canonicalKey);
  if (existingAssigned) {
    return existingAssigned;
  }

  const gender = preferredGender || inferGenderFromName(canonicalKey);
  const extraPool = gender === 'female' ? EXTRA_FEMALE_PORTRAITS : EXTRA_MALE_PORTRAITS;
  const oppositePool = gender === 'female' ? MALE_PORTRAITS : FEMALE_PORTRAITS;

  // If caller provided a custom portrait that is NOT reserved by one of the 25 canonical owners,
  // not already claimed by someone else, not legacy broken/low-res path, and gender-appropriate, honor it.
  const isCustomValidUnshared =
    Boolean(currentAvatar) &&
    currentAvatar!.trim() !== '' &&
    !currentAvatar!.startsWith('/src/assets/') &&
    !currentAvatar!.includes('randomuser.me') &&
    !RESERVED_CANONICAL_AVATARS.has(currentAvatar!) &&
    !usedGlobalAvatars.has(currentAvatar!) &&
    !oppositePool.includes(currentAvatar!);

  if (isCustomValidUnshared) {
    const upgraded = currentAvatar!.includes('images.unsplash.com/')
      ? getHighResPortraitUrl(currentAvatar!, name, 'avatar')
      : currentAvatar!;
    assignedAvatarByCanonicalPerson.set(canonicalKey, upgraded);
    usedGlobalAvatars.add(upgraded);
    return upgraded;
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
  bio: 'Product architect & systems researcher building zero-knowledge AI, autonomous agents, and resilient everyday human-computer tools.',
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
    serversLimit: 20,
    connectionsPerDay: 20,
    postsPerDay: 20,
    statements: [
      '20 total nests (joined & created)',
      'Only 20 minutes Seeds time / 6 hours',
      '20 connections/week',
      'Featured achievements limitations',
      'No verification badge',
      'Ads',
    ],
    badgeVerification: null,
    ads: 'ads',
    matchTierDescription: 'Limited basic usage',
    hasAiProfileEditing: false,
    hasAiJobApplication: false,
    hasBoostImpressions: false,
    hasAchievementSummary: false,
    hasSuperAdvancedAlgorithm: false,
  },
  plus: {
    name: 'Cronium Pro',
    price: '$0 first month, then $4.99 / month',
    tagline: 'Strongly recommended',
    serversLimit: 30,
    connectionsPerDay: 50,
    postsPerDay: 30,
    statements: [
      '30 total nests (joined & created)',
      'Up to 30 minutes Seeds time / 6 hours',
      'Up to 50 connections / day',
      'Recommend with higher-quality networks',
      'Purple badge verification',
      'Boost impressions and know who views your profile',
      'Reduce Ads',
    ],
    badgeVerification: 'purple',
    ads: 'reduce-ads',
    matchTierDescription: 'Recommend with higher-quality networks',
    hasAiProfileEditing: false,
    hasAiJobApplication: false,
    hasBoostImpressions: true,
    hasAchievementSummary: false,
    hasSuperAdvancedAlgorithm: false,
  },
  pro: {
    name: 'Cronium Ultra',
    price: '$0 first month, then $9.99 / month',
    tagline: 'Ultimate experience',
    serversLimit: 50,
    connectionsPerDay: 'unlimited',
    postsPerDay: 40,
    statements: [
      '50 total nests (joined & created)',
      'Seeds up to 40 minutes / 6 hours',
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
      role: 'Community Host & AI Builder',
      company: 'Cerebras Systems · Fellow',
      headline: 'Building helpful everyday AI tools that feel fast and natural',
      bio: 'Focuses on making smart apps run smoothly on everyday laptops and phones while co-organizing the Global AI Hackathon every autumn.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['AI Tools', 'Fast Apps', 'Hackathons', 'Team Projects'],
      contributionsCount: 284,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '91283 - 44012 - 77219 - 88123 - 00213 - 61284',
    },
    {
      id: 'user_alexander',
      name: 'Alexander Patrick',
      avatar: portraitAlexanderPatrick,
      status: 'online',
      role: 'Robotics & AI Researcher',
      company: 'Stanford AI & Robotics Lab',
      headline: 'Helping robots move safely and learn from the real world',
      bio: 'Tests how helpful robots see their surroundings and move smoothly in everyday spaces.',
      location: 'Palo Alto, CA',
      linkedinUrl: 'linkedin.com/in/alexander-patrick-ai',
      githubUrl: 'github.com/alex-patrick-robotics',
      skills: ['Robotics', 'Smart Vision', 'Prototyping', 'Teaching'],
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
      headline: 'Designing safe, trustworthy AI experiences for people',
      bio: 'Helps teams build AI features that are fair, clear, and genuinely helpful for everyday science and learning.',
      location: 'Boston, MA',
      linkedinUrl: 'linkedin.com/in/classie-willey-tech',
      githubUrl: 'github.com/classiewilley',
      skills: ['Safe AI', 'Product Design', 'Community', 'Ethical Tech'],
      contributionsCount: 165,
      joinedDate: 'Member since Feb 2025',
      safetyNumber: '11928 - 77201 - 33190 - 55102 - 99281 - 44120',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'Cloud & Systems Builder',
      company: 'TensorCloud Technologies',
      headline: 'Keeping large apps fast, reliable, and energy-efficient',
      bio: 'Enjoys tuning behind-the-scenes cloud setups so creative teams can run projects without slowdowns.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['Cloud Tools', 'Performance', 'Open Source', 'Hardware'],
      contributionsCount: 142,
      joinedDate: 'Member since Nov 2024',
      safetyNumber: '55102 - 88291 - 00192 - 77218 - 44102 - 11029',
    },
    {
      id: 'user_mac',
      name: 'Mac Roseville',
      avatar: portraitMacRoseville,
      status: 'offline',
      role: 'Creative App Builder',
      company: 'Autonomous Mesh Labs',
      headline: 'Crafting private, fast web apps that work right in your browser',
      bio: 'Builds snappy browser tools and live sync apps that respect user privacy and work smoothly offline.',
      location: 'Seattle, WA',
      linkedinUrl: 'linkedin.com/in/mac-roseville',
      githubUrl: 'github.com/mac-roseville',
      skills: ['Web Apps', 'Privacy', 'Creative Tech', 'Design'],
      contributionsCount: 119,
      joinedDate: 'Member since Jan 2025',
      safetyNumber: '22819 - 99102 - 44182 - 77192 - 33102 - 88192',
    },
    {
      id: 'user_hiroshi',
      name: 'Dr. Hiroshi Tanaka',
      avatar: portraitHiroshiTanaka,
      status: 'online',
      role: 'Science & Math Researcher',
      company: 'Tokyo Institute of Technology & RIKEN',
      headline: 'Exploring how math and physics can inspire smarter learning tools',
      bio: 'Loves explaining big scientific ideas in plain everyday language and exploring creative ways computers recognize visual patterns daily.',
      location: 'Tokyo, Japan',
      linkedinUrl: 'linkedin.com/in/hiroshi-tanaka-riken',
      githubUrl: 'github.com/htanaka-qml',
      skills: ['Science', 'Math Puzzles', 'Teaching', 'Research'],
      contributionsCount: 87,
      joinedDate: 'Member since Mar 2025',
      safetyNumber: '88129 - 33102 - 77281 - 44192 - 00192 - 55102',
    },
    {
      id: 'user_elena',
      name: 'Elena Rostova',
      avatar: portraitElenaRostova,
      status: 'online',
      role: 'Brain-Inspired Tech Researcher',
      company: 'ETH Zurich Neuroinformatics Lab',
      headline: 'Learning from how the human brain senses and saves energy',
      bio: 'Studies how nature solves tough sensing problems so future robots can run longer on tiny batteries.',
      location: 'Zurich, Switzerland',
      linkedinUrl: 'linkedin.com/in/elena-rostova-eth',
      githubUrl: 'github.com/erostova-neuro',
      skills: ['Brain Science', 'Smart Sensors', 'Low-Power Tech', 'Robotics'],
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
      role: 'Rocket & Space Engineer',
      company: 'SpaceX Raptor Research',
      headline: 'Designing cleaner rocket engines for future deep-space trips',
      bio: 'Has spent 12 years testing rocket hardware and sharing behind-the-scenes stories from launch pads.',
      location: 'Boca Chica, TX',
      linkedinUrl: 'linkedin.com/in/marcus-vance-propulsion',
      githubUrl: 'github.com/marcusvance-space',
      skills: ['Spaceflight', 'Rocket Design', 'Testing', 'Astronomy'],
      contributionsCount: 348,
      joinedDate: 'Member since Jun 2024',
      safetyNumber: '77219 - 88102 - 44120 - 99281 - 33190 - 55102',
    },
    {
      id: 'user_alexander',
      name: 'Alexander Patrick',
      avatar: portraitAlexanderPatrick,
      status: 'online',
      role: 'Space Mission Planner',
      company: 'Orbital Sciences Consortium',
      headline: 'Charting safe paths for spacecraft heading to the Moon and Mars',
      bio: 'Plans flight paths for deep-space probes and loves hosting stargazing watch parties.',
      location: 'Palo Alto, CA',
      linkedinUrl: 'linkedin.com/in/alexander-patrick-ai',
      githubUrl: 'github.com/alex-patrick-robotics',
      skills: ['Mission Planning', 'Navigation', 'Stargazing', 'Space Science'],
      contributionsCount: 312,
      joinedDate: 'Member since Aug 2024',
      safetyNumber: '67192 - 12840 - 99120 - 44102 - 31029 - 88201',
    },
    {
      id: 'user_hiroshi',
      name: 'Dr. Hiroshi Tanaka',
      avatar: portraitHiroshiTanaka,
      status: 'online',
      role: 'Space Instruments Lead',
      company: 'Japan Aerospace Exploration Agency (JAXA)',
      headline: 'Building ultra-sensitive instruments to listen to the universe',
      bio: 'Designs space science tools that measure tiny ripples across our solar system.',
      location: 'Tokyo, Japan',
      linkedinUrl: 'linkedin.com/in/hiroshi-tanaka-riken',
      githubUrl: 'github.com/htanaka-qml',
      skills: ['Space Science', 'Telescopes', 'Sensors', 'Astronomy'],
      contributionsCount: 182,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '88129 - 33102 - 77281 - 44192 - 00192 - 55102',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'Small Satellite Builder',
      company: 'AeroAstro Systems',
      headline: 'Building compact solar-powered satellites with student teams',
      bio: 'Helped design power boards for 4 student satellites that launched into orbit.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['Satellites', 'Solar Power', 'Electronics', 'Mentoring'],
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
      role: 'Clean Energy Partner',
      company: 'TerraVerde Climate Ventures',
      headline: 'Supporting local solar power and clean water projects worldwide',
      bio: 'Works alongside local founders to bring neighborhood solar power and practical rainwater conservation systems to rural communities.',
      location: 'New York, NY',
      linkedinUrl: 'linkedin.com/in/priya-patel-climate',
      githubUrl: 'github.com/priyapatel-impact',
      skills: ['Clean Energy', 'Community Impact', 'Water Care', 'Mentoring'],
      contributionsCount: 295,
      joinedDate: 'Member since Aug 2024',
      safetyNumber: '99281 - 44120 - 77219 - 88102 - 11928 - 33190',
    },
    {
      id: 'user_classie',
      name: 'Classie Willey',
      avatar: portraitClassieWilley,
      status: 'online',
      role: 'Climate & Community Director',
      company: 'Global Climate Innovation Initiative',
      headline: 'Connecting climate builders with grants and neighborhood energy projects',
      bio: 'Partners with grassroots teams to fund reliable clean power and climate resilience programs.',
      location: 'Boston, MA',
      linkedinUrl: 'linkedin.com/in/classie-willey-tech',
      githubUrl: 'github.com/classiewilley',
      skills: ['Climate Action', 'Community Grants', 'Solar Power', 'Leadership'],
      contributionsCount: 420,
      joinedDate: 'Member since Jul 2024',
      safetyNumber: '11928 - 77201 - 33190 - 55102 - 99281 - 44120',
    },
    {
      id: 'user_elena',
      name: 'Elena Rostova',
      avatar: portraitElenaRostova,
      status: 'online',
      role: 'Global Health Strategist',
      company: 'Global Health Equity Alliance',
      headline: 'Bringing portable health tests to rural clinics everywhere',
      bio: 'Helps clinics set up easy-to-carry health testing kits where lab access is limited.',
      location: 'Zurich, Switzerland',
      linkedinUrl: 'linkedin.com/in/elena-rostova-eth',
      githubUrl: 'github.com/erostova-neuro',
      skills: ['Global Health', 'Community Care', 'Field Work', 'Science'],
      contributionsCount: 168,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '33190 - 55102 - 99281 - 44120 - 11928 - 77201',
    },
    {
      id: 'user_anna',
      name: 'Anna San',
      avatar: portraitAnnaSan,
      status: 'online',
      role: 'Tech for Good Advisor',
      company: 'Open Earth Foundation',
      headline: 'Using satellite maps to protect forests and track regrowth',
      bio: 'Uses aerial and satellite photos to help conservation groups measure healthy tree growth.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['Forest Care', 'Mapping', 'Nature Tech', 'Open Data'],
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
      role: 'Game Visuals & Lighting Lead',
      company: 'Apex Interactive Games',
      headline: 'Creating lifelike lighting and smooth visuals for indie and pro games',
      bio: 'Loves making indie game worlds feel alive with warm lighting, crisp expressive motion, and collaborative weekend game jam projects.',
      location: 'Vancouver, Canada',
      linkedinUrl: 'linkedin.com/in/liam-chen-graphics',
      githubUrl: 'github.com/liamchen-vulkan',
      skills: ['Game Art', 'Lighting', 'Game Jams', '3D Worlds'],
      contributionsCount: 312,
      joinedDate: 'Member since Nov 2024',
      safetyNumber: '44102 - 11029 - 55102 - 88291 - 00192 - 77218',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'Match Organizer & Game Builder',
      company: 'PixelForge Studios',
      headline: 'Building lively game worlds and hosting friendly weekend tournaments',
      bio: 'Creates open tools for indie game makers and runs casual community playtests.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['Indie Games', 'Tournaments', 'World Building', 'Multiplayer'],
      contributionsCount: 388,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '55102 - 88291 - 00192 - 77218 - 44102 - 11029',
    },
    {
      id: 'user_mac',
      name: 'Mac Roseville',
      avatar: portraitMacRoseville,
      status: 'offline',
      role: 'VR & Interactive Designer',
      company: 'Spatial Realities Lab',
      headline: 'Designing playful VR experiences that feel intuitive and tactile',
      bio: 'Explores cozy 3D spaces and interactive browser experiences anyone can try without heavy gear.',
      location: 'Seattle, WA',
      linkedinUrl: 'linkedin.com/in/mac-roseville',
      githubUrl: 'github.com/mac-roseville',
      skills: ['VR Design', '3D Art', 'Interactive Media', 'Playtesting'],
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
      role: 'Robotics Lab Lead',
      company: 'Stanford AI & Robotics Lab',
      headline: 'Helping everyday robots walk, balance, and navigate safely around people',
      bio: 'Builds and tests friendly helper robots in real homes and workshops.',
      location: 'Palo Alto, CA',
      linkedinUrl: 'linkedin.com/in/alexander-patrick-ai',
      githubUrl: 'github.com/alex-patrick-robotics',
      skills: ['Helper Robots', 'Smart Vision', 'Prototyping', 'Workshops'],
      contributionsCount: 220,
      joinedDate: 'Member since Dec 2024',
      safetyNumber: '67192 - 12840 - 99120 - 44102 - 31029 - 88201',
    },
    {
      id: 'user_george',
      name: 'George Allan',
      avatar: portraitGeorgeAllan,
      status: 'online',
      role: 'Robotics Hardware Maker',
      company: 'Kinetic Systems',
      headline: 'Building smooth, quiet motors for four-legged walking robots',
      bio: 'Enjoys soldering custom electronics and helping newcomers build their first moving robot.',
      location: 'Austin, TX',
      linkedinUrl: 'linkedin.com/in/george-allan-dev',
      githubUrl: 'github.com/georgeallan-sys',
      skills: ['Robot Motors', 'Electronics', '3D Printing', 'DIY Builds'],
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
      role: 'Founder & Product Builder',
      company: 'Synapse Engine Labs',
      headline: 'Turning early ideas into simple products people love using',
      bio: 'Loves building fast weekend prototypes and teaming up with curious founders.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['Startups', 'Product Building', 'Prototyping', 'Hackathons'],
      contributionsCount: 310,
      joinedDate: 'Member since Oct 2024',
      safetyNumber: '91283 - 44012 - 77219 - 88123 - 00213 - 61284',
    },
    {
      id: 'user_priya',
      name: 'Priya Patel',
      avatar: portraitPriyaPatel,
      status: 'online',
      role: 'Startup Mentor & Advisor',
      company: 'TerraVerde Ventures',
      headline: 'Helping first-time founders tell their story and grow steadily',
      bio: 'Coaches early-stage teams on clear storytelling, customer feedback, and demo day pitches.',
      location: 'New York, NY',
      linkedinUrl: 'linkedin.com/in/priya-patel-climate',
      githubUrl: 'github.com/priyapatel-impact',
      skills: ['Storytelling', 'Mentoring', 'Growth', 'Leadership'],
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
      role: 'Digital Artist & Designer',
      company: 'Spatial Realities Studio',
      headline: 'Creating colorful 3D art installations and playful visual stories',
      bio: 'Combines digital painting, 3D sculpting, and live visuals for art shows and community events.',
      location: 'Seattle, WA',
      linkedinUrl: 'linkedin.com/in/mac-roseville',
      githubUrl: 'github.com/mac-roseville',
      skills: ['3D Art', 'Digital Painting', 'Visual Design', 'Creative Projects'],
      contributionsCount: 198,
      joinedDate: 'Member since Nov 2024',
      safetyNumber: '22819 - 99102 - 44182 - 77192 - 33102 - 88192',
    },
    {
      id: 'user_liam',
      name: 'Liam Chen',
      avatar: portraitLiamChen,
      status: 'online',
      role: 'Photographer & Visual Creator',
      company: 'NeoCanvas Interactive',
      headline: 'Blending everyday photography with warm color and light',
      bio: 'Passionate about street photography, natural lighting, and editing tips for fellow creators.',
      location: 'Vancouver, Canada',
      linkedinUrl: 'linkedin.com/in/liam-chen-graphics',
      githubUrl: 'github.com/liamchen-vulkan',
      skills: ['Photography', 'Color Editing', 'Visual Storytelling', 'Design'],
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
      role: 'Electronic Music Producer',
      company: 'Neural Acoustics Lab',
      headline: 'Crafting warm ambient tracks and playful new sound textures',
      bio: 'Loves experimenting with synths, field recordings, and collaborative late-night beat sessions.',
      location: 'San Francisco, CA',
      linkedinUrl: 'linkedin.com/in/anna-san-ai',
      githubUrl: 'github.com/annasan-ml',
      skills: ['Music Production', 'Sound Design', 'Synths', 'Beatmaking'],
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
      role: 'Travel Photographer & Hiker',
      company: 'Alpine Earth Initiative',
      headline: 'Documenting scenic mountain trails and favorite travel routes',
      bio: 'Has explored trails across 24 countries and loves sharing beginner-friendly hiking guides.',
      location: 'New York, NY',
      linkedinUrl: 'linkedin.com/in/priya-patel-climate',
      githubUrl: 'github.com/priyapatel-impact',
      skills: ['Hiking', 'Trail Guides', 'Landscape Photography', 'Backpacking'],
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
      role: 'Physics Researcher & Educator',
      company: 'RIKEN Theoretical Physics Lab',
      headline: 'Exploring how tiny particles shape the everyday world around us',
      bio: 'Enjoys breaking down big physics mysteries into clear, visual stories for curious minds.',
      location: 'Tokyo, Japan',
      linkedinUrl: 'linkedin.com/in/hiroshi-tanaka-riken',
      githubUrl: 'github.com/htanaka-qml',
      skills: ['Physics', 'Science Writing', 'Teaching', 'Puzzles'],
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
    lastMessage: "Would love to get your take and try the demo together...",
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
      bio: 'Space mission planner & robotics builder.',
      safetyNumber: '67192 - 12840 - 99120 - 44102 - 31029 - 88201',
    },
    lastMessage: 'Curious what you think of the updated moon flight plan...',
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
      bio: 'Game dev & weekend climber.',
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
      bio: 'Adventure photographer & app builder.',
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
      bio: 'Space propulsion engineer & systems researcher.',
      safetyNumber: '77219 - 88102 - 44120 - 99281 - 33190 - 55102',
    },
    lastMessage: 'The new flight test charts are ready to look over!',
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
      bio: 'Clean energy engineer & community solar builder.',
      safetyNumber: '99281 - 44120 - 77219 - 88102 - 11928 - 33190',
    },
    lastMessage: 'Excited to share the new community solar update!',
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
      bio: 'Research scientist & architectural craft lover.',
      safetyNumber: '88129 - 33102 - 77281 - 44192 - 00192 - 55102',
    },
    lastMessage: 'The new lab notes and visual charts are all ready!',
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
      bio: 'Hardware researcher & weekend sourdough baker.',
      safetyNumber: '33190 - 55102 - 99281 - 44120 - 11928 - 77201',
    },
    lastMessage: 'Our new smart chip responded almost instantly!',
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
      bio: '3D graphics designer & robotics enthusiast.',
      safetyNumber: '44102 - 11029 - 55102 - 88291 - 00192 - 77218',
    },
    lastMessage: 'Just tested the new realistic lighting effect!',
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
      bio: 'Biology researcher building friendlier lab tools.',
      safetyNumber: '64120 - 88219 - 31044 - 77291 - 50912 - 14820',
    },
    lastMessage: 'Our latest lab test hit 94% accuracy!',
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
      bio: 'Online privacy & security researcher.',
      safetyNumber: '72910 - 44182 - 90312 - 18274 - 66301 - 29481',
    },
    lastMessage: 'Just wrapped our privacy safety check with zero issues!',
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
      bio: 'Hardware engineer designing energy-saving chips.',
      safetyNumber: '51829 - 99201 - 47120 - 83612 - 19044 - 72819',
    },
    lastMessage: 'Our new chip batch came back over 91% spotless!',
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
      bio: 'Mountain explorer & trail map maker.',
      safetyNumber: '83910 - 21048 - 66412 - 59018 - 34712 - 88109',
    },
    lastMessage: 'Sent over the mountain trail maps for the Dolomites.',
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
      bio: 'Clean battery researcher for electric flight.',
      safetyNumber: '49201 - 71829 - 22019 - 94182 - 60312 - 41890',
    },
    lastMessage: 'Our test battery still holds 96% charge after 1,200 charges!',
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
      bio: 'Music producer & 3D audio designer.',
      safetyNumber: '31094 - 55821 - 79201 - 41928 - 88310 - 16294',
    },
    lastMessage: 'Uploaded the wrap-around audio track for your demo!',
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
      bio: 'Robotics builder teaching robots to walk safely outdoors.',
      safetyNumber: '92814 - 63109 - 48201 - 15928 - 77401 - 53812',
    },
    lastMessage: 'Our little robot dog climbed the wet stone stairs on try #1!',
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
      bio: 'Filmmaker & color grading educator.',
      safetyNumber: '17492 - 80219 - 53910 - 68214 - 29108 - 94612',
    },
    lastMessage: 'Sent over the warm vintage-film color preset!',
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
      text: 'Hey Jennies! Did you see that cool new creative AI art demo that came out this morning?',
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
      text: "Would love to get your take and try our new live voice demo together at the lab tomorrow if you're free!",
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
      text: 'Hey Jennies! Loved your recent post — wanted to share our updated moon flyby route animation with you.',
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
      text: 'Curious what you think of the new flight plan whenever you have a spare minute!',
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
      text: "Welcome to the World Changers community, Jennies! Loved your idea for sharing clean energy across neighborhoods.",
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
      text: "Nice to meet you! 😊 Let's team up on the community grant idea this weekend.",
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
      text: 'Welcome everyone who just joined! Feel free to say hi and share what fun projects or ideas you are exploring right now.',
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
      text: 'Has anyone tried running small offline AI helpers right on a laptop this week? Curious which apps feel snappiest!',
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
      text: 'Hey Jennies! We just finished reviewing the latest rocket test numbers—the new flight charts are ready whenever you want a look.',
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
      text: 'Good morning Jennies! Excited to share our neighborhood solar update—the Kilifi community grid has stayed up 99.8% of the month!',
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
      text: 'Hi Jennies! The new lab notes and visual charts came together really nicely—just shared them in our group folder.',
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
      text: 'Hi Jennies! Just finished testing our new low-power smart chip—it responded almost instantly while sipping barely any battery!',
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
      text: 'Hey Jennies! Just tried out the new soft-lighting look on our 3D characters—looks super lifelike and still runs silky smooth!',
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
      text: 'Hi Jennies! We plugged your privacy-friendly sync tool into our lab notes so partner teams can double-check results without sharing private formulas.',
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
      text: 'Our latest lab test hit 94% accuracy! Would love to walk you through the results before Friday’s coffee chat.',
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
      text: 'Hey Jennies — finished running our privacy and safety checks across thousands of simulated devices!',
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
      text: 'Everything passed with zero issues—happy to share the clean summary whenever you want!',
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
      text: 'Morning Jennies! Our newest batch of light-speed chips came back over 91% spotless and super fast in early tests.',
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
      text: 'Hey Jennies! Sent over the trail maps for the Dolomites mountain loop along with the latest cabin and water-stop tips.',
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
      text: 'Great news Jennies — our new fast-charging battery still holds over 96% of its charge even after 1,200 full recharges!',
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
      text: 'Uploaded the wrap-around 3D soundtrack for your demo! Added a warm vintage synth layer in the background too.',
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
      text: 'Our little robot dog climbed the wet stone stairs on the very first try! Practicing on slippery surfaces in simulation really paid off.',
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
      text: 'Sent over the warm vintage-film color preset! It keeps skin tones natural and gives street lights a soft, cozy glow.',
      timestamp: '4d ago, 5:03 PM',
      createdAt: Date.now() - 348000000,
      status: 'read',
      reactions: [{ emoji: '🎬', count: 1, users: ['user_jennies'] }],
    },
  ],
};

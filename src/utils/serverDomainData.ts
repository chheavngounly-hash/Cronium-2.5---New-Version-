import { Community, CommunityChannel, Message, ServerMember, User } from '../types';
import {
  CURRENT_USER,
  COMMUNITY_MEMBERS_MAP,
} from '../data/mockData';
import {
  getUniqueServerMembers,
  findRosterMemberByName,
} from '../data/uniqueServerRoster';
import { buildDomainChannelMessages } from './serverChannelDialogue';

/**
 * Generates an exact, consistent, strictly non-overlapping roster of 16 unique
 * professional members for ANY community server. No member overlaps between any
 * two servers, and every member in Chat matches the server's Members tab.
 */
export function getServerMembers(community: Community): ServerMember[] {
  if (Array.isArray(community.members) && community.members.length > 0) {
    const customMembers = community.members.filter(
      (m): m is ServerMember => Boolean(m && typeof m === 'object' && typeof m.id === 'string' && typeof m.name === 'string')
    );
    if (customMembers.length > 0) {
      return customMembers;
    }
  }
  return getUniqueServerMembers(community);
}

let cachedKnownMembersByCanon: Map<string, ServerMember> | null = null;

function canonicalizeKnownMemberName(name: string): string {
  return (name || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/\s+/g, ' ');
}

function getKnownMembersRegistry(): Map<string, ServerMember> {
  if (cachedKnownMembersByCanon) return cachedKnownMembersByCanon;
  const registry = new Map<string, ServerMember>();

  // 1. Seed from all predefined community member directories
  Object.values(COMMUNITY_MEMBERS_MAP).forEach((list) => {
    list.forEach((m) => {
      const key = canonicalizeKnownMemberName(m.name);
      if (key && !registry.has(key)) {
        registry.set(key, m);
      }
    });
  });

  // 2. Seed from every domain template branch in getServerMembers
  const domainProbes = [
    { id: 'probe_chess', name: 'Chess Strategy', category: 'Chess' },
    { id: 'probe_culinary', name: 'Culinary Gastronomy', category: 'Cooking' },
    { id: 'probe_cinema', name: 'Cinema Film', category: 'Film' },
    { id: 'probe_space', name: 'Space Orbital Astronomy', category: 'Space' },
    { id: 'probe_music', name: 'Music Audio Synth', category: 'Music' },
    { id: 'probe_gaming', name: 'Gaming Esports', category: 'Gaming' },
    { id: 'probe_sec', name: 'Cyber Security Cryptography', category: 'Security' },
    { id: 'probe_ai', name: 'AI Systems Research', category: 'AI' },
  ];

  domainProbes.forEach((probe) => {
    const members = getServerMembers({
      id: probe.id,
      name: probe.name,
      category: probe.category,
      description: probe.name,
      activeMembers: 12,
      totalMembers: 18,
      joined: false,
      avatar: '',
      tags: [probe.category],
      channels: [],
    });
    members.forEach((m) => {
      const key = canonicalizeKnownMemberName(m.name);
      if (key && !registry.has(key)) {
        registry.set(key, m);
      }
    });
  });

  cachedKnownMembersByCanon = registry;
  return registry;
}

export function findKnownServerMemberByName(name: string): ServerMember | undefined {
  const fromUniqueRoster = findRosterMemberByName(name);
  if (fromUniqueRoster) return fromUniqueRoster;
  const key = canonicalizeKnownMemberName(name);
  if (!key) return undefined;
  return getKnownMembersRegistry().get(key);
}

/**
 * Returns deeply authentic, section-specific initial conversations for ANY channel in a community.
 * Shows unique responses accordingly in different sections (#general, #showcase, #resources, etc.)
 */
export function getChannelInitialMessages(
  community: Community,
  channel: CommunityChannel,
  members: ServerMember[]
): Message[] {
  return buildDomainChannelMessages(community, channel, members);
}

/**
 * Generates unique contextual responses from a server member when a user posts in a channel.
 * Takes into account the server topic, the channel name, and the user's message.
 */
const sessionSentRepliesByChat: Record<string, Set<string>> = {};
const sessionLastResponderByChat: Record<string, string> = {};
const sessionReplyTurnByChat: Record<string, number> = {};

const CONTEXT_STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'have', 'from', 'your', 'just',
  'about', 'into', 'here', 'there', 'what', 'when', 'where', 'which', 'would',
  'could', 'should', 'they', 'them', 'their', 'been', 'being', 'more', 'some',
  'very', 'really', 'also', 'like', 'know', 'think', 'want', 'need', 'make',
  'made', 'does', 'doing', 'done', 'good', 'great', 'nice', 'cool', 'guys',
  'everyone', 'anyone', 'someone', 'hello', 'hey', 'excited', 'join', 'happy',
  'chat', 'tell', 'sounds', 'right', 'now', 'working', 'building', 'share',
  'shared', 'voice', 'note', 'message', 'jennies', 'please', 'thanks', 'thank',
  'you', 'are', 'was', 'were', 'will', 'can', 'how', 'why', 'who', 'our', 'out',
  'all', 'any', 'but', 'not', 'too', 'yes', 'yeah', 'yep', 'okay', 'sure',
]);

function hashText(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Extracts a clean, natural topic snippet from the user's message so replies
 * directly reflect the user's specific context.
 */
export function extractContextTopic(userMessage: string): string | null {
  const cleaned = userMessage
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[^\p{L}\p{N}\s#+-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  const words = cleaned.split(' ');
  const meaningful: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const raw = words[i];
    const lower = raw.toLowerCase().replace(/^#/, '');
    if (lower.length < 3 || CONTEXT_STOPWORDS.has(lower)) continue;
    meaningful.push(raw);
    if (meaningful.length >= 3) break;
  }

  if (meaningful.length === 0) return null;
  const phrase = meaningful.join(' ');
  return phrase.length > 34 ? `${phrase.slice(0, 34).trim()}…` : phrase;
}

/**
 * Picks a unique reply from candidates for a given conversation key so
 * consecutive or differently-contextualized messages never get duplicate replies.
 */
export function pickUniqueReply(
  chatKey: string,
  userMessage: string,
  candidates: string[],
  fallbackBuilder: (turn: number) => string
): string {
  if (!sessionSentRepliesByChat[chatKey]) {
    sessionSentRepliesByChat[chatKey] = new Set<string>();
  }
  const used = sessionSentRepliesByChat[chatKey];
  const turn = (sessionReplyTurnByChat[chatKey] || 0) + 1;
  sessionReplyTurnByChat[chatKey] = turn;

  const deduped = candidates.filter((c) => c && c.trim().length > 0);
  if (deduped.length > 0) {
    const startIdx = (hashText(`${userMessage.trim().toLowerCase()}::${turn}`) + turn) % deduped.length;
    for (let offset = 0; offset < deduped.length; offset++) {
      const candidate = deduped[(startIdx + offset) % deduped.length];
      if (!used.has(candidate)) {
        used.add(candidate);
        return candidate;
      }
    }
  }

  let synthesized = fallbackBuilder(turn);
  let suffix = 2;
  while (used.has(synthesized) && suffix < 10) {
    synthesized = `${fallbackBuilder(turn + suffix)}`;
    suffix++;
  }
  used.add(synthesized);
  return synthesized;
}

export function getChannelDynamicResponse(
  community: Community,
  channel: CommunityChannel,
  userMessage: string,
  members: ServerMember[]
): { responder: ServerMember; text: string } {
  const chatKey = `channel::${community.id}::${channel.id}`;
  const pool = members;
  const lastResponderId = sessionLastResponderByChat[chatKey];
  const eligibleMembers =
    pool.length > 1 ? pool.filter((m) => m.id !== lastResponderId) : pool;
  const pickIdx =
    (hashText(`${userMessage}::${sessionReplyTurnByChat[chatKey] || 0}`) +
      (sessionReplyTurnByChat[chatKey] || 0)) %
    Math.max(1, eligibleMembers.length);
  const responder = eligibleMembers[pickIdx] || members[0];
  sessionLastResponderByChat[chatKey] = responder.id;

  const commName = community.name;
  const channelLabel = channel.name.replace(/^#/, '');
  const topicClean = (channel.topic || commName).trim();
  const shortChannelTopic =
    topicClean.length > 48 ? `${topicClean.slice(0, 48).trim()}…` : topicClean;
  const msgLower = userMessage.toLowerCase().trim();
  const extractedTopic = extractContextTopic(userMessage);
  const responderRole = responder.role || 'member';
  const responderSkill = responder.skills?.[0] || commName;

  // 1. Voice Note Context
  const voiceMatch = userMessage.match(/(\d+)\s*s/i);
  if (
    msgLower.includes('voice note') ||
    msgLower.includes('voice snippet') ||
    msgLower.includes('🎙️')
  ) {
    const secs = voiceMatch ? `${voiceMatch[1]}s` : 'quick';
    const voiceCandidates = [
      `Just listened to your ${secs} voice note, Jennies! Super clear breakdown—that aligns closely with what I've been seeing in ${responderSkill}.`,
      `Appreciate the ${secs} audio update in #${channelLabel}, Jennies! Hearing the reasoning out loud makes the next step much clearer.`,
      `Played your voice note twice, Jennies—sharp point on ${shortChannelTopic}. Want to spin up a thread here to compare notes?`,
      `Loud and clear on your ${secs} voice clip, Jennies! From my work as ${responderRole}, that's exactly the angle worth testing next.`,
      `Thanks for dropping that audio note in #${channelLabel}, Jennies! Way easier to follow nuance by voice—curious how you plan to test it.`,
    ];
    return {
      responder,
      text: pickUniqueReply(
        chatKey,
        userMessage,
        voiceCandidates,
        (t) =>
          `Just caught your audio note #${t} in #${channelLabel}, Jennies! Really helpful context for our ${commName} thread.`
      ),
    };
  }

  // 2. Attachment / Image / Code / File Context
  if (
    msgLower.startsWith('[image:') ||
    msgLower.startsWith('[code:') ||
    msgLower.startsWith('[file:') ||
    msgLower.includes('[attachment:')
  ) {
    const attachmentName =
      userMessage.match(/:\s*([^\]]+)\]/)?.[1]?.trim() || 'your attachment';
    const attachmentCandidates = msgLower.startsWith('[code:')
      ? [
          `Just reviewed ${attachmentName}, Jennies—clean structure! Are you benchmarking this against your ${commName} baseline yet?`,
          `Nice code drop (${attachmentName}), Jennies! That logic handles edge cases really cleanly for #${channelLabel}.`,
          `Thanks for posting ${attachmentName}, Jennies! I'll run a quick sanity check on my side and share any optimizations I spot.`,
        ]
      : msgLower.startsWith('[image:')
      ? [
          `Awesome visual in ${attachmentName}, Jennies! Seeing it laid out makes the whole ${commName} flow click immediately.`,
          `Really clear capture (${attachmentName}), Jennies! That's a great reference point for everyone following #${channelLabel}.`,
          `Love what you shared in ${attachmentName}, Jennies! What stood out most to you when putting that together?`,
        ]
      : [
          `Grabbed ${attachmentName}, Jennies! Going through the details now—really useful reference for #${channelLabel}.`,
          `Thanks for uploading ${attachmentName} to ${commName}, Jennies! Bookmarking this for our next deep dive.`,
          `Appreciate you sharing ${attachmentName}, Jennies! I'll cross-check it with my ${responderSkill} notes today.`,
        ];
    return {
      responder,
      text: pickUniqueReply(
        chatKey,
        userMessage,
        attachmentCandidates,
        (t) =>
          `Thanks for sharing ${attachmentName} (#${t}), Jennies! Super helpful addition to #${channelLabel}.`
      ),
    };
  }

  // 3. Greeting / New-join Icebreaker Context
  const isGreeting =
    /\b(hi|hey|hello|howdy|greetings|good morning|good afternoon|good evening|excited to join)\b/i.test(
      msgLower
    ) && msgLower.length < 95;
  if (isGreeting) {
    const greetingCandidates = [
      `Hey Jennies, glad you're in #${channelLabel}! Jump right in—what part of ${commName} are you most curious about this week?`,
      `Welcome aboard, Jennies! I'm focusing on ${responderSkill} here in ${commName}. What brought you into #${channelLabel} today?`,
      `Great to see you here, Jennies! #${channelLabel} has been lively lately—feel free to drop whatever you're exploring.`,
      `Hi Jennies! Always awesome having a fresh perspective in ${commName}. Are you here to brainstorm, ship, or swap notes?`,
    ];
    return {
      responder,
      text: pickUniqueReply(
        chatKey,
        userMessage,
        greetingCandidates,
        (t) =>
          `Good to see you in #${channelLabel}, Jennies (check-in #${t})! What's top of mind for you in ${commName} today?`
      ),
    };
  }

  // 4. Collaboration / Building / Working-on Context
  if (
    /\b(working on|building|collaborat|project|prototype|shipping|swap ideas|launch|experiment)\b/i.test(
      msgLower
    )
  ) {
    const focusLabel = extractedTopic || responderSkill;
    const collabCandidates = [
      `Right now I'm iterating on ${responderSkill} for a ${commName} side project—would love to hear what you're building around ${focusLabel}, Jennies!`,
      `Count me in on collaborating, Jennies! In #${channelLabel} we've been pairing on ${shortChannelTopic}, and an extra set of eyes is always welcome.`,
      `I just wrapped an early milestone on ${responderSkill} this morning! What's the trickiest bottleneck you're tackling in your project right now, Jennies?`,
      `Love that energy, Jennies! If you're experimenting with ${focusLabel}, I can share a quick benchmark checklist we've been using in ${commName}.`,
    ];
    return {
      responder,
      text: pickUniqueReply(
        chatKey,
        userMessage,
        collabCandidates,
        (t) =>
          `Always up to collaborate on ${focusLabel} (thread #${t}), Jennies! Drop a quick outline here in #${channelLabel} anytime.`
      ),
    };
  }

  // 5. Resources / Tips / Advice / Questions Context
  if (
    msgLower.includes('?') ||
    /\b(resource|tip|tips|recommend|advice|how do|how to|why|anyone|thoughts|opinion|best way|help)\b/i.test(
      msgLower
    )
  ) {
    const subject = extractedTopic || shortChannelTopic;
    const questionCandidates = [
      `Great question on ${subject}, Jennies! The biggest win for me has been starting small, measuring one variable at a time, and iterating fast.`,
      `On ${subject}, I'd look closely at practical trade-offs first—here in ${commName}, keeping workflows simple usually beats over-engineering.`,
      `Good one to bring up in #${channelLabel}, Jennies! For ${subject}, my go-to approach as ${responderRole} is validating assumptions with a minimal test case.`,
      `I actually ran into ${subject} last week! Happy to share the breakdown that worked for our team—are you optimizing for speed or reliability?`,
      `Solid question, Jennies! Around ${subject}, most folks in ${commName} start with a repeatable baseline before tuning the finer details.`,
    ];
    return {
      responder,
      text: pickUniqueReply(
        chatKey,
        userMessage,
        questionCandidates,
        (t) =>
          `Thoughtful question about ${subject} (#${t}), Jennies! What constraints are you working under right now?`
      ),
    };
  }

  // 6. Specific Custom Topic / Statement Context
  if (extractedTopic) {
    const topicCandidates = [
      `Interesting take on ${extractedTopic}, Jennies! That connects directly to what we've been testing in ${responderSkill} this week.`,
      `Really glad you brought up ${extractedTopic} in #${channelLabel}, Jennies—have you noticed any unexpected edge cases with it yet?`,
      `Spot-on point about ${extractedTopic}, Jennies! In ${commName}, dialing that in early tends to save a ton of rework later.`,
      `That's a fresh angle on ${extractedTopic}, Jennies. From my side as ${responderRole}, combining that with peer review works wonders.`,
      `Makes total sense on ${extractedTopic}, Jennies! I'd love to see how that evolves once you run another iteration.`,
      `Strong observation on ${extractedTopic}, Jennies—definitely worth keeping on our radar here in #${channelLabel}.`,
    ];
    return {
      responder,
      text: pickUniqueReply(
        chatKey,
        userMessage,
        topicCandidates,
        (t) =>
          `Appreciate the perspective on ${extractedTopic} (note #${t}), Jennies! Curious where you're taking it next in ${commName}.`
      ),
    };
  }

  // 7. Short / Conversational / Emoji / Fallback Context
  const shortCandidates = [
    `Totally with you on that, Jennies! Anything specific in #${channelLabel} you want to unpack next?`,
    `Appreciate you chiming in, Jennies—always keeps the ${commName} discussion moving forward.`,
    `Good call, Jennies! Let us know if you want to dive deeper into ${shortChannelTopic} here.`,
    `Love that momentum in #${channelLabel}, Jennies! Feel free to drop any follow-up thoughts anytime.`,
  ];
  return {
    responder,
    text: pickUniqueReply(
      chatKey,
      userMessage,
      shortCandidates,
      (t) =>
        `Noted, Jennies (#${t})! Always good having your input here in #${channelLabel}.`
    ),
  };
}

/**
 * Intelligent, context-aware, non-repeating persona response for ANY member in direct messages.
 */
export function getMemberDirectMessageResponse(
  member: User | ServerMember,
  userMessage: string
): string {
  const chatKey = `dm::${member.id || member.name.toLowerCase()}`;
  const name = member.name.toLowerCase();
  const msgLower = userMessage.toLowerCase().trim();
  const extractedTopic = extractContextTopic(userMessage);
  const roleText =
    'role' in member
      ? member.role
      : member.customStatus || 'our shared focus areas';

  // Voice Note Context in DM
  const voiceMatch = userMessage.match(/(\d+)\s*s/i);
  if (
    msgLower.includes('voice note') ||
    msgLower.includes('voice snippet') ||
    msgLower.includes('🎙️')
  ) {
    const secs = voiceMatch ? `${voiceMatch[1]}s` : 'quick';
    const dmVoiceCandidates = [
      `Just listened to your ${secs} voice note, Jennies—audio came through crisp and clear! That plan makes a lot of sense.`,
      `Thanks for the ${secs} voice clip, Jennies! Hearing your tone helps a ton—let's map out the next step together.`,
      `Played your voice message right away, Jennies! Really like your direction there—I'll pull together my notes on ${roleText} and follow up.`,
      `Got your ${secs} audio note, Jennies! Super clear summary—want me to send over a few quick ideas from my side?`,
    ];
    return pickUniqueReply(
      chatKey,
      userMessage,
      dmVoiceCandidates,
      (t) =>
        `Listened to voice note #${t}, Jennies! Crystal clear—happy to keep riffing on this.`
    );
  }

  // Attachment Context in DM
  if (
    msgLower.startsWith('[image:') ||
    msgLower.startsWith('[code:') ||
    msgLower.startsWith('[file:') ||
    msgLower.includes('[attachment:')
  ) {
    const attachmentName =
      userMessage.match(/:\s*([^\]]+)\]/)?.[1]?.trim() || 'that attachment';
    const dmAttachCandidates = [
      `Just opened ${attachmentName}, Jennies—super clear! Give me a moment to look closely and I'll share detailed feedback.`,
      `Thanks for sending over ${attachmentName}, Jennies! Looks really solid at first glance—what part would you like me to focus on?`,
      `Received ${attachmentName}, Jennies! I'll compare it against my ${roleText} setup and send back my takeaways.`,
    ];
    return pickUniqueReply(
      chatKey,
      userMessage,
      dmAttachCandidates,
      (t) => `Got ${attachmentName} (#${t}), Jennies! Reviewing it now.`
    );
  }

  // Greeting / Icebreaker Context
  if (
    /\b(hi|hey|hello|greetings|great to connect|nice to meet|happy to chat)\b/i.test(
      msgLower
    ) &&
    msgLower.length < 80
  ) {
    const greetingPool = name.includes('magnus')
      ? [
          `Greetings Jennies! Great connecting—are you studying sharp tactical lines or exploring engine prep lately?`,
          `Hey Jennies! Always fun meeting fellow players here. What time control do you enjoy most?`,
        ]
      : name.includes('sophie')
      ? [
          `Bonjour Jennies! Lovely connecting with you—have you been trying any new seasonal recipes this week?`,
          `Hi Jennies! So nice to chat directly. What dishes or techniques have been inspiring you lately?`,
        ]
      : [
          `Hey Jennies! Really glad we connected directly. What have you been focused on most this week?`,
          `Hi Jennies! Great hearing from you—I've been deep into ${roleText} lately. How are things going on your end?`,
          `Hello Jennies! Happy to chat anytime. Anything interesting you're exploring right now?`,
        ];
    return pickUniqueReply(
      chatKey,
      userMessage,
      greetingPool,
      (t) => `Hey again Jennies (#${t})! Always good catching up directly.`
    );
  }

  // Question / Tell-me-more Context
  if (
    msgLower.includes('?') ||
    /\b(tell me more|how|why|what|thoughts|opinion|recommend|advice)\b/i.test(
      msgLower
    )
  ) {
    const subject = extractedTopic || roleText;
    const questionPool = [
      `Good question on ${subject}, Jennies! On my side, keeping the workflow lean and testing small changes early has paid off the most.`,
      `Happy to dive into ${subject}, Jennies—the biggest lesson I've learned in ${roleText} is validating the core constraint before scaling up.`,
      `I've been thinking a lot about ${subject} too, Jennies! Are you weighing a couple of specific options right now?`,
      `Great thing to ask about ${subject}, Jennies. I'd start with a clean prototype and benchmark the key metric first—want to compare approaches?`,
    ];
    return pickUniqueReply(
      chatKey,
      userMessage,
      questionPool,
      (t) =>
        `Great question around ${subject} (#${t}), Jennies! What outcome are you aiming for?`
    );
  }

  // Agreement / Short positive follow-up
  if (
    /\b(sounds good|makes sense|agreed|awesome|great|thanks|thank you|cool|perfect|got it)\b/i.test(
      msgLower
    ) &&
    msgLower.length < 55
  ) {
    const ackPool = [
      `Awesome—let's keep the momentum going, Jennies! Ping me whenever you want to review the next piece.`,
      `Glad we're aligned, Jennies! I'll circle back once I wrap up my next milestone in ${roleText}.`,
      `Sounds like a plan, Jennies! Really enjoying swapping ideas with you here.`,
    ];
    return pickUniqueReply(
      chatKey,
      userMessage,
      ackPool,
      (t) => `Perfect, Jennies (#${t})! Talk soon whenever you're ready.`
    );
  }

  // Custom Topic Context
  if (extractedTopic) {
    const topicPool = [
      `Love that angle on ${extractedTopic}, Jennies! It ties in really well with what I've been seeing in ${roleText}.`,
      `That's a sharp point about ${extractedTopic}, Jennies—have you already tested how it holds up in practice?`,
      `Really interesting thought on ${extractedTopic}, Jennies. Let's definitely dig into that further—what sparked the idea?`,
      `Appreciate you sharing that on ${extractedTopic}, Jennies! I hadn't looked at it from that exact direction yet.`,
      `Solid insight on ${extractedTopic}, Jennies—I'll keep that in mind for my own ${roleText} work this week.`,
    ];
    return pickUniqueReply(
      chatKey,
      userMessage,
      topicPool,
      (t) =>
        `Thanks for bringing up ${extractedTopic} (#${t}), Jennies! Curious what you want to explore next.`
    );
  }

  const fallbackPool = [
    `Thanks for the note, Jennies! I'm focused on ${roleText} today—what's next on your radar?`,
    `Great hearing from you, Jennies! Your perspective is always crisp—let's keep the thread going.`,
    `Got your message, Jennies! I'll take a closer look and share my thoughts shortly.`,
  ];
  return pickUniqueReply(
    chatKey,
    userMessage,
    fallbackPool,
    (t) => `Received (#${t}), Jennies! Let me know what you'd like to tackle next.`
  );
}

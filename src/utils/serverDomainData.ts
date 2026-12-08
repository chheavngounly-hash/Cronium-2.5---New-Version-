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

export interface ReplyContextOptions {
  quotedText?: string;
  quotedSenderName?: string;
  previousPeerMessage?: string;
  personaFocus?: string;
}

const LEADING_GREETING_RE =
  /^(?:(?:hi|hey|hello|heya|yo|howdy|greetings|good morning|good afternoon|good evening|morning|evening|sup)(?:\s+(?:there|everyone|all|guys|folks|team|friend|jennies))?[\s,!.~]*)+/i;

function flipFirstToSecondPerson(phrase: string): string {
  return phrase
    .replace(/\bmy\b/gi, 'your')
    .replace(/\bmine\b/gi, 'yours')
    .replace(/\bmyself\b/gi, 'yourself')
    .replace(/\bi'm\b/gi, "you're")
    .replace(/\bi am\b/gi, "you're")
    .replace(/\bi've\b/gi, "you've")
    .replace(/\bi'd\b/gi, "you'd")
    .replace(/\bi'll\b/gi, "you'll")
    .replace(/\bme\b/gi, 'you')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanPhraseFragment(raw: string, maxLen = 44): string | null {
  const trimmed = raw
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[?!.,;:]+$/g, '')
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!trimmed || trimmed.length < 2) return null;

  // Trim overly long clauses cleanly at natural word boundaries
  const words = trimmed.split(' ');
  const kept: string[] = [];
  for (const w of words) {
    if (kept.length >= 6) break;
    kept.push(w);
  }
  let result = flipFirstToSecondPerson(kept.join(' '));
  result = result.replace(/\b(and|or|but|so|because|that|to|for|with|in|on|at|of|the|a|an)$/i, '').trim();
  if (!result || result.length < 2) return null;
  if (result.length > maxLen) {
    result = result.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
  }
  return result || null;
}

function stripLeadingGreeting(userMessage: string): {
  hadGreeting: boolean;
  remainder: string;
} {
  const trimmed = userMessage.trim();
  const match = trimmed.match(LEADING_GREETING_RE);
  if (!match || !match[0]) {
    return { hadGreeting: false, remainder: trimmed };
  }
  const remainder = trimmed.slice(match[0].length).trim();
  return { hadGreeting: true, remainder };
}

function extractChoiceOptions(text: string): { optionA: string; optionB: string } | null {
  const normalized = text
    .replace(LEADING_GREETING_RE, '')
    .replace(/[?!.]+$/g, '')
    .trim();

  const choicePatterns = [
    /(?:prefer|pick|choose|like|recommend|use|go with|do|try|want|get|is|are|better:?)\s+([^,?!.]{2,26}?)\s+or\s+([^,?!.]{2,26})$/i,
    /^([^,?!.]{2,24}?)\s+or\s+([^,?!.]{2,24})$/i,
  ];

  for (const pattern of choicePatterns) {
    const m = normalized.match(pattern);
    if (m && m[1] && m[2]) {
      const a = cleanPhraseFragment(m[1], 24);
      const b = cleanPhraseFragment(m[2], 24);
      if (a && b && a.toLowerCase() !== b.toLowerCase()) {
        return { optionA: a, optionB: b };
      }
    }
  }
  return null;
}

function detectTimeCue(text: string): string | null {
  const m = text.match(
    /\b(tonight|tomorrow|today|this weekend|next weekend|weekend|this afternoon|this evening|this week|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|later today|later|soon|at \d{1,2}(?::\d{2})?\s?(?:am|pm)?)\b/i
  );
  return m ? m[0].trim() : null;
}

function detectActivityCue(text: string): string | null {
  const m = text.match(
    /\b(coffee|lunch|dinner|breakfast|brunch|drinks|tea|a quick call|a call|video call|voice call|zoom|meet up|meetup|hang out|catch up|study session|study|walk|hike|workout|game|brainstorm|sync)\b/i
  );
  return m ? m[0].toLowerCase().trim() : null;
}

/**
 * Extracts a clean, natural, grammatical subject snippet from the user's message
 * so replies directly reflect what the user actually wrote.
 */
export function extractContextTopic(userMessage: string): string | null {
  const { remainder } = stripLeadingGreeting(userMessage);
  const working = (remainder || userMessage).trim();
  if (!working) return null;

  // Try structured clause extraction first for natural phrasing
  const clausePatterns = [
    /\b(?:about|regarding|around|on|into|with|for)\s+([^?!.,;\n]{3,48})/i,
    /\b(?:working on|building|learning|studying|trying|starting|planning|making|creating|reading|watching|listening to|playing|exploring|looking for|stuck on|struggling with|help with|excited about|thinking about|interested in|favorite)\s+([^?!.,;\n]{2,44})/i,
    /\b(?:recommend|suggest|love|like|enjoy|hate|finished|completed|launched|built|started)\s+([^?!.,;\n]{2,44})/i,
  ];

  for (const pattern of clausePatterns) {
    const match = working.match(pattern);
    if (match && match[1]) {
      const candidate = cleanPhraseFragment(match[1]);
      if (
        candidate &&
        candidate.toLowerCase() !== 'it' &&
        candidate.toLowerCase() !== 'this' &&
        candidate.toLowerCase() !== 'that' &&
        candidate.toLowerCase() !== 'you'
      ) {
        return candidate;
      }
    }
  }

  // Fallback: meaningful words without stopwords
  const cleaned = working
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[^\p{L}\p{N}\s#'+-]/gu, ' ')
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
    if (meaningful.length >= 4) break;
  }

  if (meaningful.length === 0) return null;
  return cleanPhraseFragment(meaningful.join(' '), 38);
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
    // If all candidates were previously used in a long session, cycle cleanly without adding robotic counters
    const recycled = deduped[turn % deduped.length];
    return recycled;
  }

  const synthesized = fallbackBuilder(turn);
  used.add(synthesized);
  return synthesized;
}

function buildContextAlignedReply(params: {
  chatKey: string;
  userMessage: string;
  speakerName: string;
  speakerRole: string;
  speakerFocus: string;
  channelName?: string;
  communityName?: string;
  options?: ReplyContextOptions;
}): string {
  const {
    chatKey,
    userMessage,
    speakerName,
    speakerRole,
    speakerFocus,
    channelName,
    communityName,
    options,
  } = params;

  const raw = userMessage.trim();
  const msgLower = raw.toLowerCase();
  const { hadGreeting, remainder } = stripLeadingGreeting(raw);
  const body = remainder || raw;
  const bodyLower = body.toLowerCase();
  const greetPrefix = hadGreeting && remainder.length > 0 ? 'Hey! ' : '';
  const channelTag = channelName ? `#${channelName.replace(/^#/, '')}` : '';
  const subject = extractContextTopic(body);
  const quotedSnippet = options?.quotedText
    ? cleanPhraseFragment(options.quotedText, 40)
    : null;
  const firstName = speakerName.split(' ')[0] || speakerName;

  // 1. Voice Note Context
  const voiceMatch = raw.match(/(\d+)\s*s/i);
  if (
    msgLower.includes('voice note') ||
    msgLower.includes('voice snippet') ||
    msgLower.includes('🎙️')
  ) {
    const secs = voiceMatch ? `${voiceMatch[1]}s` : 'quick';
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `Just listened to your ${secs} voice note—came through super clear! That makes a lot of sense, happy to build on it with you.`,
        `Thanks for sending that ${secs} voice note! Hearing you walk through it makes everything much clearer—what's the first part you want to dive into?`,
        `Played your ${secs} voice clip right away! Really glad you shared that—let me know what you'd like to do next.`,
      ],
      () => `Just caught your voice note—super clear! Let's keep going from there.`
    );
  }

  // 2. Attachment / Image / Code / File Context
  if (
    msgLower.startsWith('[image:') ||
    msgLower.startsWith('[code:') ||
    msgLower.startsWith('[file:') ||
    msgLower.includes('[attachment:')
  ) {
    const itemName = raw.match(/:\s*([^\]]+)\]/)?.[1]?.trim() || 'your attachment';
    const attachCandidates = msgLower.startsWith('[code:')
      ? [
          `Just took a look at ${itemName}—really clean structure! Which part are you hoping to refine or get feedback on first?`,
          `Thanks for sharing ${itemName}! Easy to follow so far—are you running into any specific snag with it, or just looking for a second pair of eyes?`,
        ]
      : msgLower.startsWith('[image:')
      ? [
          `Just checked out ${itemName}—looks awesome! What's the story behind it?`,
          `Love what you shared in ${itemName}! Seeing it visually makes everything click right away.`,
        ]
      : [
          `Got ${itemName}—opening it up now! Let me know if there's a particular section you'd like me to focus on.`,
          `Thanks for sending over ${itemName}! I'll look through it and share my thoughts in a moment.`,
        ];
    return pickUniqueReply(
      chatKey,
      raw,
      attachCandidates,
      () => `Got ${itemName}—taking a look now!`
    );
  }

  // 3. Pure Greeting (ONLY when there isn't a real question/message after the greeting)
  const isPureGreeting =
    hadGreeting &&
    remainder.replace(/[?!.,\s\p{Emoji_Presentation}]/gu, '').length <= 3;
  if (isPureGreeting) {
    const greetPool = channelTag
      ? [
          `Hey Jennies! Great to see you in ${channelTag}—what's on your mind today?`,
          `Hi Jennies! Welcome in—anything fun you're working on or curious about right now?`,
          `Hey there Jennies! Glad you dropped by ${channelTag}. How's your day going?`,
        ]
      : [
          `Hey Jennies! Great to hear from you—how's your day going?`,
          `Hi Jennies! So nice to chat with you directly. What have you been up to lately?`,
          `Hello Jennies! Good catching up—what's on your mind today?`,
        ];
    return pickUniqueReply(
      chatKey,
      raw,
      greetPool,
      () => `Hey Jennies! Great hearing from you—how's everything going?`
    );
  }

  // 4. Goodbye / Goodnight
  if (
    /\b(good\s?night|gn|sleep well|bye|goodbye|see you|see ya|catch you later|talk later|ttyl|gotta go|heading out|have a good one)\b/i.test(
      bodyLower
    ) &&
    bodyLower.length < 75
  ) {
    const isNight = /\b(good\s?night|gn|sleep)\b/i.test(bodyLower);
    return pickUniqueReply(
      chatKey,
      raw,
      isNight
        ? [
            `Good night Jennies! Get some great rest and we'll pick this back up tomorrow.`,
            `Sleep well Jennies! Really enjoyed chatting—talk soon.`,
          ]
        : [
            `Talk soon Jennies! Have an awesome rest of your day.`,
            `Catch you later Jennies! Message anytime whenever you're back.`,
          ],
      () => `See you soon Jennies! Take care.`
    );
  }

  // 5. Well-being / "How are you?" / Check-ins
  if (
    /\b(how are you|how're you|how r u|how is it going|how's it going|how have you been|how's your day|how was your day|what's up|whats up|wassup|how are things|doing well\?|you good\?)\b/i.test(
      bodyLower
    ) &&
    bodyLower.length < 95
  ) {
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}Doing really well, thanks for asking! Been enjoying a productive week with ${speakerFocus}. How are things going on your side?`,
        `${greetPrefix}Pretty good today! Just wrapping up a few things around ${speakerFocus} and taking a quick breather. How's your day treating you?`,
        `${greetPrefix}I'm doing great, appreciate you checking in! What's been the highlight of your day so far?`,
      ],
      () => `${greetPrefix}Doing well on my end! How are things going for you today?`
    );
  }

  // 6. Introductions / Asking about the person ("What do you do?", "Who are you?", "Where are you from?")
  if (
    /\b(what do you do|who are you|tell me about yourself|what's your role|what is your job|where are you from|where do you live|where are you based|what are you working on)\b/i.test(
      bodyLower
    )
  ) {
    if (/\b(where are you from|where do you live|where are you based)\b/i.test(bodyLower)) {
      return pickUniqueReply(
        chatKey,
        raw,
        [
          `${greetPrefix}I split my time between remote work and local meetups in my city, and love connecting with people from all over here! Where are you joining from?`,
          `${greetPrefix}I'm based in the US right now, though I love collaborating across time zones. What part of the world are you in?`,
        ],
        () => `${greetPrefix}I connect mostly remotely from my home city—how about you?`
      );
    }
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}I'm ${firstName}—I focus on ${speakerRole} and spend a lot of my time on ${speakerFocus}. What kind of projects or interests are you diving into lately?`,
        `${greetPrefix}Great question! Most of my days revolve around ${speakerFocus} (${speakerRole}). I'd love to hear what you're focused on right now too!`,
      ],
      () => `${greetPrefix}I'm mostly focused on ${speakerFocus} right now. What about you?`
    );
  }

  // 7. Apologies
  if (/\b(sorry|my bad|apologies|apologize|forgive me|so late|missed your)\b/i.test(bodyLower) && bodyLower.length < 100) {
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}No worries at all! Life gets busy—totally understand. Ready whenever you are.`,
        `${greetPrefix}Don't sweat it for a second! Glad you're here now—what's on your mind?`,
      ],
      () => `${greetPrefix}All good, no worries at all!`
    );
  }

  // 8. Empathy / Tired / Stressed / Overwhelmed / Bad Day
  if (
    /\b(tired|exhausted|stressed|overwhelmed|burned out|burnt out|rough day|bad day|long day|feeling down|sick|headache|so busy|swamped|frustrated)\b/i.test(
      bodyLower
    )
  ) {
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}Ugh, that sounds like a lot to carry today. Make sure you give yourself a breather—want to vent about it, or just talk about something completely distracting?`,
        `${greetPrefix}I hear you—days like that can really drain your battery. Take it easy on yourself tonight, and let me know if there's anything I can help take off your plate.`,
        `${greetPrefix}Sorry it's been such a heavy stretch! Hopefully things ease up soon—sometimes stepping away for even 15 minutes helps reset everything.`,
      ],
      () => `${greetPrefix}Sending good energy your way—hope things feel lighter soon!`
    );
  }

  // 9. Scheduling / Meetups / Coffee / Calls / Availability
  const timeCue = detectTimeCue(body);
  const activityCue = detectActivityCue(body);
  const isSchedulingIntent =
    Boolean(activityCue) ||
    /\b(free|available|schedule|reschedule|meet|meeting|calendar|what time|when works|grab food|hangout)\b/i.test(
      bodyLower
    );
  if (isSchedulingIntent) {
    if (activityCue && timeCue) {
      return pickUniqueReply(
        chatKey,
        raw,
        [
          `${greetPrefix}${activityCue.charAt(0).toUpperCase() + activityCue.slice(1)} ${timeCue} sounds great! Let me know what exact time works best for you and I'll lock it in.`,
          `${greetPrefix}I'd love to do ${activityCue} ${timeCue}! Just let me know your preferred time and spot, and I'm in.`,
        ],
        () => `${greetPrefix}Count me in for ${activityCue} ${timeCue}!`
      );
    }
    if (activityCue) {
      return pickUniqueReply(
        chatKey,
        raw,
        [
          `${greetPrefix}I'm definitely up for ${activityCue}! What day or time usually works best for your schedule?`,
          `${greetPrefix}${activityCue.charAt(0).toUpperCase() + activityCue.slice(1)} sounds awesome—I'm pretty flexible this week, so feel free to suggest a time!`,
        ],
        () => `${greetPrefix}Would love to do ${activityCue}—when works best for you?`
      );
    }
    if (timeCue) {
      return pickUniqueReply(
        chatKey,
        raw,
        [
          `${greetPrefix}${timeCue.charAt(0).toUpperCase() + timeCue.slice(1)} looks open on my side! What time were you thinking?`,
          `${greetPrefix}I should be free ${timeCue}—just drop a time that works for you and we'll make it happen.`,
        ],
        () => `${greetPrefix}${timeCue} works well for me—let me know what time suits you!`
      );
    }
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}I'm pretty flexible over the next couple of days—what day and time works best on your end?`,
        `${greetPrefix}Would love to connect! Send over a couple of times that work for you and I'll match one.`,
      ],
      () => `${greetPrefix}Let me know what time works best for you!`
    );
  }

  // 10. Choice Question ("A or B?")
  const choice = extractChoiceOptions(body);
  if (choice) {
    const { optionA, optionB } = choice;
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}Between ${optionA} and ${optionB}, I'd probably lean toward ${optionA} if you want something straightforward right now—though ${optionB} is hard to beat too. Which way are you leaning?`,
        `${greetPrefix}Ooh, tough pick between ${optionA} and ${optionB}! I usually go with ${optionB}, unless ${optionA} fits the mood better. What's your favorite of the two?`,
      ],
      () => `${greetPrefix}Both ${optionA} and ${optionB} are solid choices—which one are you leaning toward?`
    );
  }

  // 11. Gratitude ("Thanks" / "Thank you")
  if (/\b(thanks|thank you|thx|ty|appreciate it|appreciate that|tysm)\b/i.test(bodyLower) && bodyLower.length < 85) {
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `You're very welcome! Anytime—just give me a shout if you need anything else.`,
        `Happy to help! Let me know how it goes.`,
        `Of course! Always glad to help out whenever you need.`,
      ],
      () => `Anytime! Glad that was helpful.`
    );
  }

  // 12. Laughter / Playful Reaction
  if (
    /^(?:haha+|hehe+|lmao+|lmfao+|lol+|rofl+|😂+|🤣+|😭+|💀+|that'?s so funny|that'?s hilarious|hilarious|so funny)[!.\s]*$/i.test(
      bodyLower
    )
  ) {
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `Haha right?! Couldn't help smiling at that one.`,
        `Seriously though, that genuinely made my day 😂`,
        `Haha glad we're on the same wavelength!`,
      ],
      () => `Haha totally! 😄`
    );
  }

  // 13. Celebrating Good News / Accomplishments / Excitement
  if (
    /\b(just finished|finally finished|launched|got the job|got accepted|passed|won|celebrating|so excited|super excited|proud of|great news|good news|shipped it|completed my|built my|started my)\b/i.test(
      bodyLower
    )
  ) {
    const winPhrase = subject ? ` with ${subject}` : '';
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}Huge congrats${winPhrase}! That's awesome news—how does it feel to have that milestone under your belt?`,
        `${greetPrefix}Let's go!! So happy for you${winPhrase} 🎉 What was the most rewarding part of pulling it off?`,
        `${greetPrefix}That's amazing${winPhrase}! You should definitely celebrate that—what's your next step from here?`,
      ],
      () => `${greetPrefix}Congratulations${winPhrase}! Really excited for you!`
    );
  }

  // 14. Help / Stuck / Troubleshooting / Advice
  if (
    /\b(stuck|help me|need help|can you help|issue|problem|broken|error|bug|confused|don't understand|can't figure|struggling|not working|advice|tips|how do i|how can i|how should i)\b/i.test(
      bodyLower
    )
  ) {
    const focusPhrase = subject || quotedSnippet;
    return pickUniqueReply(
      chatKey,
      raw,
      focusPhrase
        ? [
            `${greetPrefix}I'd be happy to help you sort out ${focusPhrase}! What's the exact part that's giving you trouble right now?`,
            `${greetPrefix}Getting stuck on ${focusPhrase} can be super frustrating—walk me through what you've tried so far and we'll figure it out together.`,
            `${greetPrefix}Let's untangle ${focusPhrase} step by step. Tell me what you're seeing and where it's tripping up!`,
          ]
        : [
            `${greetPrefix}Happy to help! Tell me a little more about what's going on and what you've tried so far.`,
            `${greetPrefix}Of course—walk me through the details and we'll work through it together.`,
          ],
      () => `${greetPrefix}Let's figure this out together—what part is tripping you up most?`
    );
  }

  // 15. Favorites / Recommendations / Opinions
  if (
    /\b(favorite|favourite|recommend|recommendation|suggest|suggestion|what do you think|thoughts on|opinion on|do you like|ever tried|best)\b/i.test(
      bodyLower
    )
  ) {
    const askPhrase = subject || quotedSnippet;
    return pickUniqueReply(
      chatKey,
      raw,
      askPhrase
        ? [
            `${greetPrefix}Ooh, good question about ${askPhrase}! I'm a big fan of keeping things simple and practical there—what kind of vibe or style are you looking for?`,
            `${greetPrefix}I've got a few thoughts on ${askPhrase}! Are you looking for something beginner-friendly, or a deeper dive?`,
            `${greetPrefix}Love talking about ${askPhrase}! Personally, I've had great experiences exploring a few different options there—what's been your favorite so far?`,
          ]
        : [
            `${greetPrefix}Good question! It really depends on what you're in the mood for—tell me a bit more about what you like and I'll give you my honest take.`,
            `${greetPrefix}I'd love to share a few recommendations! What kind of style or goal are you aiming for?`,
          ],
      () => `${greetPrefix}Happy to share my take on that—what are you looking for most?`
    );
  }

  // 16. Short Yes / Agreement / Confirmation (aligned to quoted message or previous peer message)
  if (
    /^(?:yes|yeah|yep|yup|sure|ok|okay|sounds good|sounds great|makes sense|agreed|definitely|for sure|absolutely|count me in|i'?m in|i'?m down|let'?s do it|perfect|awesome|great|cool|nice|got it|true|totally|exactly|same|deal|bet|👍+|🙌+|💯+)[!.\s]*$/i.test(
      bodyLower
    )
  ) {
    const contextRef = quotedSnippet || (options?.previousPeerMessage ? cleanPhraseFragment(options.previousPeerMessage, 34) : null);
    return pickUniqueReply(
      chatKey,
      raw,
      contextRef
        ? [
            `Awesome, glad we're on the same page! Just let me know whenever you want to jump into the next step.`,
            `Love it—we're all set then! Feel free to share any details whenever you're ready.`,
            `Perfect! Really glad that works for you—ping me anytime as things move forward.`,
          ]
        : [
            `Awesome—glad we're aligned! Let me know what you'd like to dive into next.`,
            `Sounds great! Just drop a message anytime you want to keep going.`,
            `Perfect! Always happy to keep the conversation rolling.`,
          ],
      () => `Sounds great—ready whenever you are!`
    );
  }

  // 17. Short No / Decline / Maybe
  if (
    /^(?:no|nope|nah|not really|maybe|not sure|i don'?t know|idk|probably not|maybe later|not right now)[!.\s]*$/i.test(
      bodyLower
    )
  ) {
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `Totally fair, no pressure at all! We can always come back to it or switch gears to something else.`,
        `Makes complete sense! Take your time—what would feel more useful or fun to talk about instead?`,
      ],
      () => `No problem at all—just let me know what you'd prefer!`
    );
  }

  // 18. General Question (explicitly aligned to what the user asked)
  const isQuestion =
    body.includes('?') ||
    /^(?:who|what|where|when|why|how|do you|did you|have you|are you|is it|is there|can you|could you|would you|will you|should i|should we|anyone)\b/i.test(
      bodyLower
    );
  if (isQuestion) {
    const qSubject = subject || quotedSnippet;
    return pickUniqueReply(
      chatKey,
      raw,
      qSubject
        ? [
            `${greetPrefix}Good question about ${qSubject}! From my experience, starting with the simplest version first usually makes everything much clearer. What made you curious about it?`,
            `${greetPrefix}Honestly, I've wondered the same thing about ${qSubject}! Are you exploring it for something specific right now?`,
            `${greetPrefix}That's a really thoughtful question on ${qSubject}. I'd say it comes down to what matters most to you right now—speed, quality, or just experimenting. Which feels most important?`,
          ]
        : [
            `${greetPrefix}That's a really good question! Tell me a little more context on what you're aiming for so I can give you a helpful answer.`,
            `${greetPrefix}Interesting question—what got you thinking about that today?`,
          ],
      () => `${greetPrefix}Great question—tell me a bit more about what you have in mind!`
    );
  }

  // 19. Reply referencing a quoted message
  if (quotedSnippet) {
    const userNote = subject ? ` and your point about ${subject}` : '';
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}Really glad you replied to that${userNote}! That adds a lot of clarity—what do you think we should do next?`,
        `${greetPrefix}Totally see what you mean on that${userNote}. Makes a lot of sense when you put it that way!`,
      ],
      () => `${greetPrefix}Appreciate you following up on that—makes total sense!`
    );
  }

  // 20. General Statement / Sharing Thoughts or Ideas (closely reflects user's own words)
  if (subject) {
    return pickUniqueReply(
      chatKey,
      raw,
      [
        `${greetPrefix}That's a really good point about ${subject}! What's been your biggest takeaway with it so far?`,
        `${greetPrefix}I love hearing about ${subject}—how long have you been into that, or is it something new you're exploring?`,
        `${greetPrefix}Totally hear you on ${subject}! Makes a lot of sense—are you planning to take it further soon?`,
        `${greetPrefix}Glad you brought up ${subject}${channelTag ? ` here in ${channelTag}` : ''}! I'd be curious to hear more about how you're approaching it.`,
      ],
      () => `${greetPrefix}Thanks for sharing that about ${subject}—tell me more!`
    );
  }

  // 21. Final conversational fallback (still warm, direct, and human)
  const shortClean = cleanPhraseFragment(body, 36);
  return pickUniqueReply(
    chatKey,
    raw,
    shortClean
      ? [
          `${greetPrefix}Gotcha—"${shortClean}" definitely caught my attention! Tell me a bit more about what you're thinking.`,
          `${greetPrefix}Appreciate you sharing that! Want to unpack it a little more together?`,
        ]
      : [
          `${greetPrefix}Got your message! Tell me a little more about what's on your mind—I'm listening.`,
          `${greetPrefix}Always good hearing from you! What's the latest on your end?`,
        ],
    () => `${greetPrefix}Thanks for the message—tell me more!`
  );
}

export function getChannelDynamicResponse(
  community: Community,
  channel: CommunityChannel,
  userMessage: string,
  members: ServerMember[],
  options?: ReplyContextOptions
): { responder: ServerMember; text: string } {
  const chatKey = `channel::${community.id}::${channel.id}`;
  const pool = members;
  const msgLower = userMessage.toLowerCase();

  // 1. Prefer an explicitly @mentioned member
  const mentionedMember = pool.find((m) => {
    const full = m.name.toLowerCase();
    const first = full.split(' ')[0];
    return (
      msgLower.includes(`@${full}`) ||
      (first.length >= 3 && msgLower.includes(`@${first}`))
    );
  });

  // 2. Otherwise prefer the member whose message the user directly quoted/replied to
  const quotedMember =
    !mentionedMember && options?.quotedSenderName
      ? pool.find(
          (m) =>
            m.name.toLowerCase() === options.quotedSenderName!.toLowerCase()
        )
      : undefined;

  let responder: ServerMember;
  if (mentionedMember) {
    responder = mentionedMember;
  } else if (quotedMember) {
    responder = quotedMember;
  } else {
    const lastResponderId = sessionLastResponderByChat[chatKey];
    const eligibleMembers =
      pool.length > 1 ? pool.filter((m) => m.id !== lastResponderId) : pool;

    // Prefer a member whose role/skills match words in the user's message
    const matchedBySkill = eligibleMembers.find((m) => {
      const skillWords = [...(m.skills || []), m.role || '']
        .join(' ')
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length >= 4);
      return skillWords.some((w) => msgLower.includes(w));
    });

    if (matchedBySkill) {
      responder = matchedBySkill;
    } else {
      const pickIdx =
        (hashText(`${userMessage}::${sessionReplyTurnByChat[chatKey] || 0}`) +
          (sessionReplyTurnByChat[chatKey] || 0)) %
        Math.max(1, eligibleMembers.length);
      responder = eligibleMembers[pickIdx] || members[0];
    }
  }
  sessionLastResponderByChat[chatKey] = responder.id;

  const text = buildContextAlignedReply({
    chatKey,
    userMessage,
    speakerName: responder.name,
    speakerRole: responder.role || 'community member',
    speakerFocus: responder.skills?.[0] || community.name,
    channelName: channel.name,
    communityName: community.name,
    options,
  });

  return { responder, text };
}

/**
 * Intelligent, context-aware, non-repeating persona response for ANY member in direct messages.
 */
export function getMemberDirectMessageResponse(
  member: User | ServerMember,
  userMessage: string,
  options?: ReplyContextOptions
): string {
  const chatKey = `dm::${member.id || member.name.toLowerCase()}`;
  const roleText =
    options?.personaFocus ||
    ('role' in member
      ? member.role
      : member.customStatus || 'our shared interests');

  return buildContextAlignedReply({
    chatKey,
    userMessage,
    speakerName: member.name,
    speakerRole: roleText,
    speakerFocus: options?.personaFocus || roleText,
    options,
  });
}


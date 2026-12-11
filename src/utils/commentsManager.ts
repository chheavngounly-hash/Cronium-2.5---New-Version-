import { Post, PostComment, PostCommentReply } from '../types/social';
import {
  jenniesPortrait,
  portraitAnnaSan,
  portraitAlexanderPatrick,
  portraitGeorgeAllan,
  portraitClassieWilley,
  portraitLiamChen,
  portraitHiroshiTanaka,
  portraitElenaRostova,
  portraitMarcusVance,
  portraitMacRoseville,
  portraitPriyaPatel,
  portraitZoeKim,
  portraitTariqAlmansoor,
  portraitAmaraOkafor,
  portraitMateoSilva,
  portraitJasonZhao,
  portraitAstridLindholm,
  portraitKenjiTakahashi,
  portraitCamilleLaurent,
  portraitMalikWashington,
  portraitAntonZeilinger,
  portraitMayaLin,
  portraitKaelenMiller,
  portraitEvelynFoster,
} from '../data/mockData';

// High-fidelity pool of realistic peer contributors with valid portraits
export interface CommenterProfile {
  id: string;
  name: string;
  avatar: string;
  headline: string;
}

export const COMMENTER_POOL: CommenterProfile[] = [
  {
    id: 'user_hiroshi',
    name: 'Dr. Hiroshi Tanaka',
    avatar: portraitHiroshiTanaka,
    headline: 'Science Educator & Space Researcher',
  },
  {
    id: 'user_elena',
    name: 'Elena Rostova',
    avatar: portraitElenaRostova,
    headline: 'Hardware Designer & Everyday Tech Builder',
  },
  {
    id: 'user_anna',
    name: 'Anna San',
    avatar: portraitAnnaSan,
    headline: 'Product Builder & Community Host',
  },
  {
    id: 'user_alexander',
    name: 'Alexander Patrick',
    avatar: portraitAlexanderPatrick,
    headline: 'Robotics Maker & Workshop Mentor',
  },
  {
    id: 'user_marcus',
    name: 'Dr. Marcus Vance',
    avatar: portraitMarcusVance,
    headline: 'Software Builder & Tech Writer',
  },
  {
    id: 'user_liam',
    name: 'Liam Chen',
    avatar: portraitLiamChen,
    headline: 'Robotics & Space Builder @ OrbitLab',
  },
  {
    id: 'user_priya',
    name: 'Priya Patel',
    avatar: portraitPriyaPatel,
    headline: 'Clean Energy & Sustainability Lead',
  },
  {
    id: 'user_george',
    name: 'George Allan',
    avatar: portraitGeorgeAllan,
    headline: 'Cloud Builder & Weekend Hiker',
  },
  {
    id: 'user_classie',
    name: 'Classie Willey',
    avatar: portraitClassieWilley,
    headline: 'Product Lead • Team Culture & Wellness',
  },
  {
    id: 'user_mac',
    name: 'Mac Roseville',
    avatar: portraitMacRoseville,
    headline: 'Outdoor Photographer & Drone Hobbyist',
  },
  {
    id: 'user_jennies',
    name: 'Jennies Vance',
    avatar: jenniesPortrait,
    headline: 'Product Leader & Creative Technologist',
  },
  {
    id: 'user_zoe',
    name: 'Zoe Kim',
    avatar: portraitZoeKim,
    headline: 'Team Lead • Remote Culture & Coffee Fan',
  },
  {
    id: 'user_tariq',
    name: 'Dr. Tariq Al-Mansoor',
    avatar: portraitTariqAlmansoor,
    headline: 'Clean Energy & Earth Science Lead',
  },
  {
    id: 'user_amara',
    name: 'Amara Okafor',
    avatar: portraitAmaraOkafor,
    headline: 'Privacy Advocate & Mobile App Builder',
  },
  {
    id: 'user_mateo',
    name: 'Mateo Silva',
    avatar: portraitMateoSilva,
    headline: 'Helper Robots & Smart Design Maker',
  },
  {
    id: 'user_jason',
    name: 'Jason Zhao',
    avatar: portraitJasonZhao,
    headline: 'Fast Apps & Home Lab Enthusiast',
  },
  {
    id: 'user_astrid',
    name: 'Astrid Lindholm',
    avatar: portraitAstridLindholm,
    headline: 'Smart Mapping & Outdoor Tech Lead',
  },
  {
    id: 'user_kenji',
    name: 'Kenji Takahashi',
    avatar: portraitKenjiTakahashi,
    headline: 'Space Missions & Astronomy Enthusiast',
  },
  {
    id: 'user_camille',
    name: 'Camille Laurent',
    avatar: portraitCamilleLaurent,
    headline: 'Brain Science & Learning Researcher',
  },
  {
    id: 'user_malik',
    name: 'Malik Washington',
    avatar: portraitMalikWashington,
    headline: 'Online Safety & Digital Privacy Advisor',
  },
  {
    id: 'user_anton',
    name: 'Anton Zeilinger',
    avatar: portraitAntonZeilinger,
    headline: 'Physics Teacher & Science Storyteller',
  },
  {
    id: 'user_maya',
    name: 'Maya Lin',
    avatar: portraitMayaLin,
    headline: 'Visual Artist & Interactive Designer',
  },
  {
    id: 'user_kaelen',
    name: 'Kaelen Miller',
    avatar: portraitKaelenMiller,
    headline: 'Ocean Explorer & Marine Tech Maker',
  },
  {
    id: 'user_evelyn',
    name: 'Evelyn Foster',
    avatar: portraitEvelynFoster,
    headline: 'Developer Tools & Open-Source Mentor',
  },
];

// Topic-specific knowledge banks for warm, friendly, everyday-readable comments and replies
// Every comment and reply is strictly 1 to 3 sentences long
interface TopicContentBank {
  comments: string[];
  replies: string[];
}

const TOPIC_BANKS: Record<string, TopicContentBank> = {
  ml: {
    comments: [
      'Making smart tools run this smoothly without waiting around is huge! How did your team keep everything running cool during long tests?',
      'Tried out a similar lightweight setup on our side last week and everything felt noticeably snappier right away. Awesome progress!',
      'Does it stay just as fast when lots of people are using it at the same time? That is always where our team hits a slowdown.',
      'Love how clean and simple you made this look. Really appreciate you sharing the real results openly with everyone here.',
      'We tried building something like this last month and got stuck with slow loading times. How did you keep everything feeling instant?',
      'Thoughtful, practical work like this is what makes everyday AI tools actually pleasant to use. Huge congrats to the whole team!',
      'Did you notice any difference in accuracy when making the app smaller and lighter? Curious how you balanced speed and quality.',
      'Keeping everything closer together instead of waiting on slow connections makes total sense. Can’t wait to see what you share next!',
      'Would love to see a short behind-the-scenes walkthrough of how you put this together. Our study group would learn so much from it.',
      'Such a clear, friendly write-up—even folks outside this field can follow why this matters. Bookmarking this to share with friends!',
      'Are you planning to share a starter demo people can try on their own laptops? Our campus club would love to play around with it.',
      'We tested a similar idea in our weekend hackathon and couldn’t get it nearly this smooth. Seriously impressive polish!',
      'Cutting out the extra clutter makes such a night-and-day difference. Everything feels twice as responsive when you keep things simple.',
      'What happens if someone loses internet partway through—does it pick right back up smoothly without losing progress?',
      'Feels like a real step toward fast, helpful tools anyone can run on everyday devices. Excited to follow your journey!',
    ],
    replies: [
      'Thank you! We added smart little pauses and automatic checks so nothing overheats even during busy runs.',
      'So glad it sped things up for your team too—keeping things lightweight really pays off!',
      'Yes, it stays super smooth even during peak hours because each part handles its own share of the work.',
      'We let slower tasks hand off extra work to teammates automatically, which got rid of almost all the waiting.',
      'Quality stayed practically identical while cutting the size nearly in half—definitely worth trying out!',
      'Putting together a simple step-by-step guide and demo link to share with everyone here next week!',
      'It saves your progress quietly in the background, so if anything drops it picks right back up without a hiccup.',
    ],
  },
  outdoors: {
    comments: [
      'Nothing clears your head like crisp mountain air! Mt. Langley is easily one of California’s prettiest trails.',
      'Packing smart backups and keeping an eye on the weather is great advice both on the trail and in everyday life. Stay safe out there!',
      'How were the streams along the route? Planning to hike this exact stretch with a couple friends in two weeks.',
      'Those clouds floating below the ridge look unreal! Did you camp overnight by the lake or do it all in one big day?',
      'Good trail planning really teaches you to stay calm and enjoy the journey even when plans change.',
      'We really need to organize a community weekend hike next month! Who else is ready to lace up their hiking shoes?',
      'Was there still much snow left near the top of the pass, or were regular trail shoes enough?',
      'Spending time outdoors always helps me come back feeling calmer and way more creative during the week.',
      'How light did you keep your backpack for the climb? Traveling light makes those steep uphill stretches so much more fun.',
      'That mountain ridge view is pure magic. Stepping away from screens for a weekend resets everything.',
      'Sleeping up in the mountains always gives the best rest. Hope you caught a bright starry sky at night!',
      'Those switchbacks are steep, but the views along the way make every single step worth it!',
      'Bringing a spare water filter saved our group on a trip last summer too. A little prep goes a long way.',
      'Always love seeing your trail photos! It’s such a good reminder to get outside and recharge.',
      'What a gorgeous view of the mountains—you just inspired me to plan a day hike this weekend!',
    ],
    replies: [
      'Plenty of fresh running water near both lakes! Super easy to refill along the way.',
      'We camped by the lake the first night to get used to the altitude, then caught sunrise from the ridge. Highly recommend!',
      'Almost completely clear trail—just two tiny patches of snow that were easy to walk right around.',
      'Kept my whole pack right around 11 pounds! Every little bit saved makes the uphill feel effortless.',
      'Count me in for a community hike! Early morning start with coffee at the trailhead sounds perfect.',
      'Totally agree—staying calm and taking one step at a time on the trail carries over into everything else.',
      'The night sky was unbelievable! You could see the Milky Way stretching right across the ridge.',
    ],
  },
  robotics: {
    comments: [
      'Seeing it keep its balance on loose gravel without tripping is wild! How does it sense when a stone shifts underneath?',
      'The movement looks surprisingly natural and smooth—almost like watching a person catch their step on a rocky path!',
      'It stays so steady even right as the foot lands. Really cool seeing how much smoother helper robots are getting.',
      'Gravel and uneven ground are usually super tricky! Did you test it on lots of different bumpy surfaces first?',
      'Such awesome progress! Love watching real hands-on builds work this well outside a clean lab floor.',
      'The quick reaction time is amazing to watch. Definitely planning to stop by Saturday’s meetup to see it in person!',
      'How long did it take from your first rough sketch to getting it walking smoothly like this? Huge respect for the patience.',
      'The way it catches itself when one foot slips on loose rocks is seriously impressive. Barely even wobbles!',
      'Clips like this make building real-world gadgets look so fun and rewarding. Big congrats to the whole team!',
      'Does it get warm after walking around for 20 minutes straight, or does it stay pretty cool?',
      'Feeling the ground directly instead of just relying on cameras makes so much sense—that’s how humans keep balance too!',
      'Love how softly the feet land without clunking loudly. Did you add rubber pads to cushion the steps?',
      'Would love to hear how you taught it to handle bumpy trails without seeing the ground ahead. Super inspiring project!',
      'What a fun demo to watch! Everyday helper robots are getting way more graceful than I ever expected.',
      'Can’t wait to see the full walkthrough at this weekend’s community meetup. Amazing work!',
    ],
    replies: [
      'We built soft pressure pads right into the soles so it feels every little shift the instant it touches the ground!',
      'Yep! We practiced on virtual hills, slopes, and slippery surfaces first, which made real gravel way easier.',
      'It handles the bumps smoothly and stays surprisingly cool even after a long walk around the yard.',
      'We split the work between a tiny fast board for quick foot reactions and a main brain for planning the next step.',
      'Yes! As soon as it feels a tiny slip, the ankles gently adjust in a split second to keep it upright.',
      'We added sturdy cushioned pads underneath so they absorb bumps and are super easy to swap out when worn.',
      'Hope to see you at Saturday’s meetup! We’ll have it walking live across a mini gravel course for everyone to watch.',
    ],
  },
  culture: {
    comments: [
      'Short voice updates completely cured our team’s video-call fatigue. Easily the best change we’ve made all year!',
      'Protecting quiet focus blocks on Thursdays helped everyone finish their work with way less stress. Healthy habits really matter.',
      'Weekly Show & Tell builds real warmth and friendship that quick work messages just can’t match. Love this idea!',
      'Keeping voice notes under a minute is genius—everyone gets straight to the point without rambling. Going to suggest this to our team!',
      'Seeing everyone happy and sticking around says it all. People do their best work when they feel trusted.',
      'We started doing "No-Meeting Wednesdays" and everyone immediately felt calmer and more creative. Focus time is gold.',
      'Do you also add written captions to the voice notes for teammates in other time zones? That made a huge difference for our group.',
      'How did you convince everyone to try cutting daily meetings? Getting started is always the trickiest part!',
      'Show & Tell where teammates share homemade sourdough, woodworking, or music is pure joy. Makes remote work feel human again.',
      'Short written or voice check-ins help everyone clearly share where they need a hand instead of rushing through a call.',
      'Getting more done while spending less time in meetings proves that busy calendars don’t equal great work. Thanks for sharing!',
      'Hearing a friendly voice note feels so much warmer than reading plain text messages all day. Real human connection matters.',
      'We tried this on our team too and everyone wrapped up their afternoons feeling way less drained.',
      'Such a refreshing, people-first playbook! Kind and trusting team culture always wins in the long run.',
      'Love seeing more leaders talk about this—giving people breathing room brings out their best ideas.',
    ],
    replies: [
      'Yes! Every voice note gets automatic written captions right away so teammates can listen or read whenever it fits their day.',
      'We tried it as a quick two-week experiment first—everyone loved having their mornings back so much we kept it for good!',
      'Hearing someone’s actual tone and smile in a voice note removes so much accidental misreading from text chats.',
      'Show & Tell has uncovered so many fun hidden talents on our team—from violin players to weekend bakers!',
      'Giving people quiet, uninterrupted time to think is honestly one of the nicest gifts any team can offer.',
      'Everyone finished projects faster simply because they weren’t constantly getting pulled away every half hour.',
      'Trusting teammates to manage their own rhythm is really the whole secret to a happy remote team.',
    ],
  },
  physics: {
    comments: [
      'Keeping such a delicate experiment steady for that long is seriously impressive! How do you block out tiny vibrations and stray heat?',
      'The copper shielding looks like a work of art—equal parts craftsmanship and science. Huge milestone for your team!',
      'Does everyday background radiation ever cause tiny glitches during a test? Always fascinated by how labs handle that.',
      'This kind of steady reliability brings big science breakthroughs so much closer to everyday life. Big congrats!',
      'It’s amazing how much careful handiwork goes into keeping things colder than deep space. Love seeing behind the scenes!',
    ],
    replies: [
      'We layered special heat-blocking shields and copper filters inside to keep things calm and super cold!',
      'A thick protective lining catches almost all the stray energy before it can disturb the test.',
      'The readings stayed rock-steady the entire run, which gives us plenty of room for the next round of experiments.',
      'Thank you! We’re sharing a simple visual guide soon so anyone curious can explore how it works.',
    ],
  },
  cleantech: {
    comments: [
      'Switching smoothly to backup power without even flickering the lights at home is amazing! Clean energy at its best.',
      'Letting neighborhood batteries talk to each other even when cell towers go down during storms is such a smart safety touch.',
      'How well do these home batteries hold up after years of daily charging and recharging?',
      'Neighbors sharing clean local solar power feels like the future we’ve all been hoping for. Really inspiring results!',
      'Listening underground with a simple glass thread instead of fragile electronics is pure cleverness. Love seeing nature-friendly ideas like this!',
    ],
    replies: [
      'Fast smart switches catch any power dip in a blink so appliances never even notice the change!',
      'With gentle everyday charging habits, the batteries still hold over 98% of their original capacity after years of testing.',
      'The local radio link stayed connected across the whole neighborhood for the entire six-hour test!',
      'Thank you! Local neighborhood power makes communities so much safer and greener during rough weather.',
    ],
  },
  crypto: {
    comments: [
      'Confirming things privately right on your phone in a blink—without handing over personal details—is how privacy should always work!',
      'Love how lightweight this is! Most privacy tools drain battery or slow older phones down, so keeping it lean is huge.',
      'Does it work smoothly right inside everyday phone browsers without needing a fancy new device?',
      'Making strong privacy effortless and invisible for normal people is the real win here. Fantastic work!',
    ],
    replies: [
      'Yes! It rolls everything into one tiny summary step by step so your phone barely feels it running.',
      'It works smoothly on older phone browsers too, adding only a tiny fraction of a second!',
      'Keeping it fast and simple means any app can add private checks without making users wait. Excited to see what people build!',
    ],
  },
  aerospace: {
    comments: [
      'Running a space engine cleanly for 500 straight hours is wild! So cool seeing how far electric space travel has come.',
      'How did you keep the engine parts from wearing down over weeks of non-stop testing in the vacuum chamber?',
      'Sipping tiny amounts of fuel to travel across the solar system still blows my mind. Huge congrats to your team!',
      'Letting the spacecraft steer itself smoothly on long trips takes so much stress off mission control. Awesome milestone!',
    ],
    replies: [
      'Once it warmed up during the first half day, the temperature stayed super steady for the rest of the run!',
      'Gentle magnetic fields keep the hot glow safely away from the walls, so there was almost zero wear at the end.',
      'Thank you! Using electric propulsion lets small missions carry way more science gear much farther into space.',
    ],
  },
  general: {
    comments: [
      'Really thoughtful post and explained so clearly! Bookmarking this to share with a few friends tomorrow morning.',
      'Love this perspective! It’s always refreshing to see real-world results instead of just buzzwords.',
      'Appreciate how openly you broke down what worked and what was tricky along the way. Super helpful read!',
      'Inspiring work! It’s rare to see this much care and craft explained in such an approachable way.',
      'Our group ran into the exact same snag last month—your approach looks way simpler and cleaner.',
      'What was the biggest surprise once real people started trying it out? Would love to hear what you learned!',
      'Clear, practical, and easy to follow from start to finish. More posts like this, please!',
      'Thank you for sharing your notes so openly—this community always makes learning new things feel welcoming.',
      'Awesome milestone! Really looking forward to seeing where you take this next.',
      'You can tell how much thought went into every little detail here. Well done!',
    ],
    replies: [
      'Thank you! Sharing openly makes it so much more fun to learn and build together.',
      'The biggest surprise was how quickly people found creative ways to use it we hadn’t even pictured!',
      'Really glad the notes were helpful—always happy to swap tips with anyone trying something similar.',
      'Appreciate the kind words! We’ll share another quick update next week once we wrap up the next step.',
    ],
  },
};

/**
 * Ensures a post's reactions count is strictly less than its comments count.
 * "If the number of likes or other emojis in the post surpasses the number of comments, make it less"
 */
export function sanitizePostReactionsAndComments(post: Post): Post {
  let totalComments = post.totalCommentsCount || (post.comments ? post.comments.length : 160);
  if (totalComments < 100) totalComments = 135;
  if (totalComments > 300) totalComments = 285;

  const reactions = { ...(post.reactions || {}) };
  const currentTotalReactions = Object.values(reactions).reduce((sum, val) => sum + (val || 0), 0);

  if (currentTotalReactions >= totalComments) {
    const targetTotal = Math.max(10, Math.floor(totalComments * 0.65));
    const factor = targetTotal / (currentTotalReactions || 1);
    const adjustedReactions: Record<string, number> = {};
    for (const [key, count] of Object.entries(reactions)) {
      adjustedReactions[key] = Math.max(1, Math.floor(count * factor));
    }
    return {
      ...post,
      totalCommentsCount: totalComments,
      reactions: adjustedReactions,
    };
  }

  return {
    ...post,
    totalCommentsCount: totalComments,
  };
}

/**
 * Returns the single active emoji selected by the current user on a comment or reply.
 */
export function getUserActiveReactionEmoji(
  item: { userReactionEmoji?: string | null; userReactions?: string[] }
): string | null {
  if (typeof item.userReactionEmoji === 'string' && item.userReactionEmoji.length > 0) {
    return item.userReactionEmoji;
  }
  if (item.userReactionEmoji === null) {
    return null;
  }
  if (Array.isArray(item.userReactions) && item.userReactions.length > 0) {
    return item.userReactions[0];
  }
  return null;
}

/**
 * Enforces strictly 1 emoji reaction per user on a comment or reply.
 * Clicking the same emoji toggles it off; clicking a different emoji switches to it.
 */
function applySingleEmojiReaction<
  T extends {
    reactions?: Record<string, number>;
    userReactionEmoji?: string | null;
    userReactions?: string[];
    hasLiked?: boolean;
    likes: number;
  }
>(item: T, emoji: string): T {
  const currentReactions: Record<string, number> = { ...(item.reactions || {}) };
  const prevEmoji = getUserActiveReactionEmoji(item);

  // Clean up any legacy multi-emoji entries if present
  if (Array.isArray(item.userReactions) && item.userReactions.length > 1) {
    for (let i = 1; i < item.userReactions.length; i++) {
      const extra = item.userReactions[i];
      if (extra && currentReactions[extra]) {
        const dec = Math.max(0, currentReactions[extra] - 1);
        if (dec === 0) delete currentReactions[extra];
        else currentReactions[extra] = dec;
      }
    }
  }

  if (prevEmoji === emoji) {
    // Toggle off the active emoji
    const nextCount = Math.max(0, (currentReactions[emoji] || 1) - 1);
    if (nextCount === 0) {
      delete currentReactions[emoji];
    } else {
      currentReactions[emoji] = nextCount;
    }
    const totalReactions = Object.values(currentReactions).reduce((a, b) => a + b, 0);
    return {
      ...item,
      reactions: currentReactions,
      userReactionEmoji: null,
      userReactions: [],
      hasLiked: false,
      likes: totalReactions,
    };
  }

  // Remove previous emoji reaction if switching to a new one
  if (prevEmoji) {
    const prevCount = Math.max(0, (currentReactions[prevEmoji] || 1) - 1);
    if (prevCount === 0) {
      delete currentReactions[prevEmoji];
    } else {
      currentReactions[prevEmoji] = prevCount;
    }
  }

  // Add the new single emoji reaction
  currentReactions[emoji] = (currentReactions[emoji] || 0) + 1;
  const totalReactions = Object.values(currentReactions).reduce((a, b) => a + b, 0);

  return {
    ...item,
    reactions: currentReactions,
    userReactionEmoji: emoji,
    userReactions: [emoji],
    hasLiked: true,
    likes: totalReactions,
  };
}

/**
 * Generates or retrieves the complete, exact list of comments and replies
 * such that (top-level comments + all nested replies) === post.totalCommentsCount.
 *
 * Preserves hydrated comments (including user emoji reactions and newly added comments/replies).
 */
export function getPostFullComments(post: Post): PostComment[] {
  const sanitizedPost = sanitizePostReactionsAndComments(post);

  // If this post's full comments have already been hydrated (e.g. after a reaction or reply),
  // return them directly so all user interactions persist reliably.
  if (
    Array.isArray(post.comments) &&
    (post._commentsHydrated === true ||
      (post.comments.length > 0 &&
        post.comments.some((c) => c.id.startsWith(`comm_${sanitizedPost.id}_`))))
  ) {
    return post.comments;
  }

  const targetTotal = sanitizedPost.totalCommentsCount || 160;

  // Determine topic bank
  const contentLower = (sanitizedPost.content + ' ' + (sanitizedPost.tags || []).join(' ')).toLowerCase();
  let bank = TOPIC_BANKS.general;
  if (contentLower.includes('wafer') || contentLower.includes('diffusion') || contentLower.includes('core') || contentLower.includes('compiler') || contentLower.includes('formal')) {
    bank = TOPIC_BANKS.ml;
  } else if (contentLower.includes('qubit') || contentLower.includes('quantum') || contentLower.includes('coherence') || contentLower.includes('dilution') || contentLower.includes('millikelvin')) {
    bank = TOPIC_BANKS.physics;
  } else if (contentLower.includes('microgrid') || contentLower.includes('geothermal') || contentLower.includes('energy') || contentLower.includes('cleantech') || contentLower.includes('solar')) {
    bank = TOPIC_BANKS.cleantech;
  } else if (contentLower.includes('snark') || contentLower.includes('cryptography') || contentLower.includes('zero-knowledge') || contentLower.includes('zkproof')) {
    bank = TOPIC_BANKS.crypto;
  } else if (contentLower.includes('plasma') || contentLower.includes('thruster') || contentLower.includes('propulsion') || contentLower.includes('spacecraft')) {
    bank = TOPIC_BANKS.aerospace;
  } else if (contentLower.includes('mountain') || contentLower.includes('hike') || contentLower.includes('trail') || contentLower.includes('sierra')) {
    bank = TOPIC_BANKS.outdoors;
  } else if (contentLower.includes('robot') || contentLower.includes('balance') || contentLower.includes('actuator') || contentLower.includes('drone') || contentLower.includes('neuropixels') || contentLower.includes('neuromorphic')) {
    bank = TOPIC_BANKS.robotics;
  } else if (contentLower.includes('remote') || contentLower.includes('wellness') || contentLower.includes('standup') || contentLower.includes('culture') || contentLower.includes('migration')) {
    bank = TOPIC_BANKS.culture;
  }

  const resultComments: PostComment[] = [];
  let currentCount = 0;

  // Preserve any user-authored or friendly post-specific seed comments already on the post
  if (Array.isArray(post.comments) && post.comments.length > 0) {
    for (const uc of post.comments) {
      const preservedReplies: PostCommentReply[] = (uc.replies || []).map((rep) => ({
        ...rep,
        reactions: rep.reactions || { '👍': Math.max(2, rep.likes || 3) },
        userReactionEmoji: getUserActiveReactionEmoji(rep),
        userReactions: getUserActiveReactionEmoji(rep) ? [getUserActiveReactionEmoji(rep)!] : [],
      }));
      resultComments.push({
        ...uc,
        reactions: uc.reactions || { '👍': Math.max(3, uc.likes || 5), '❤️': 2 },
        userReactionEmoji: getUserActiveReactionEmoji(uc),
        userReactions: getUserActiveReactionEmoji(uc) ? [getUserActiveReactionEmoji(uc)!] : [],
        replies: preservedReplies,
      });
      currentCount += 1 + preservedReplies.length;
    }
  }

  let commentIndex = 0;
  const timeOffsets = ['12m ago', '25m ago', '48m ago', '1h ago', '2h ago', '3h ago', '5h ago', '7h ago', '10h ago', '14h ago', '1d ago', '2d ago'];

  // Creator profile for active engagement
  const creatorProfile: CommenterProfile = {
    id: sanitizedPost.authorId,
    name: sanitizedPost.authorName,
    avatar: sanitizedPost.authorAvatar,
    headline: sanitizedPost.authorHeadline,
  };

  while (currentCount < targetTotal) {
    const remaining = targetTotal - currentCount;
    // Don't make the top-level commenter the creator (creators engage in replies)
    const commenter = COMMENTER_POOL[commentIndex % COMMENTER_POOL.length];
    const commentText = bank.comments[commentIndex % bank.comments.length];
    const timestamp = timeOffsets[commentIndex % timeOffsets.length];
    const commentId = `comm_${sanitizedPost.id}_${commentIndex + 1}`;

    // Decide whether this comment has replies
    // "The number of Replies to a comment should range from 2 to 6"
    let replyCount = 0;
    if (remaining > 2) {
      // Must range from 2 to 6
      const maxPossible = Math.min(6, remaining - 1);
      // Give the first two comments replies so they can be visible by default
      const shouldHaveReplies = commentIndex < 2 || commentIndex % 3 !== 0;
      if (shouldHaveReplies && maxPossible >= 2) {
        replyCount = Math.min(maxPossible, (commentIndex % 5) + 2); // strictly 2, 3, 4, 5, or 6
      }
    }

    const replies: PostCommentReply[] = [];
    for (let r = 0; r < replyCount; r++) {
      // "creators should engage with people's comments"
      // Make creator reply on the 1st reply of every other comment with replies, including the first comment!
      const isCreatorReplying = (r === 0 && commentIndex % 2 === 0);
      const replier = isCreatorReplying
        ? creatorProfile
        : COMMENTER_POOL[(commentIndex * 3 + r + 1) % COMMENTER_POOL.length];

      const replyText = bank.replies[(commentIndex + r) % bank.replies.length];
      const replyId = `rep_${commentId}_${r + 1}`;

      // Various emoji reactions instead of only "Like"
      const replyReactions: Record<string, number> = {
        '👍': (r + 1) * 3 + (commentIndex % 4),
        '❤️': ((r + commentIndex) % 3) + 1,
      };
      if ((r + commentIndex) % 2 === 0) {
        replyReactions['💡'] = (commentIndex % 3) + 1;
      }
      if (isCreatorReplying) {
        replyReactions['🔥'] = 4;
      }

      replies.push({
        id: replyId,
        commentId,
        authorId: replier.id,
        authorName: replier.name,
        authorAvatar: replier.avatar,
        authorHeadline: replier.headline,
        text: replyText,
        timestamp: `${(r + 1) * 7}m ago`,
        likes: Object.values(replyReactions).reduce((a, b) => a + b, 0),
        hasLiked: false,
        replyToAuthorName: commenter.name,
        reactions: replyReactions,
        userReactionEmoji: null,
        userReactions: [],
      });
    }

    // Diverse emoji reactions on top-level comment
    const commentReactions: Record<string, number> = {
      '👍': (commentIndex % 5) * 3 + 8,
      '💡': (commentIndex % 4) * 2 + 3,
      '❤️': (commentIndex % 3) * 2 + 2,
    };
    if (commentIndex % 2 === 0) commentReactions['🔥'] = (commentIndex % 4) + 3;
    if (commentIndex % 3 === 0) commentReactions['👏'] = (commentIndex % 3) + 4;
    if (commentIndex % 4 === 0) commentReactions['🚀'] = 5;

    const newComment: PostComment = {
      id: commentId,
      authorId: commenter.id,
      authorName: commenter.name,
      authorAvatar: commenter.avatar,
      authorHeadline: commenter.headline,
      text: commentText,
      timestamp,
      likes: Object.values(commentReactions).reduce((a, b) => a + b, 0),
      hasLiked: false,
      reactions: commentReactions,
      userReactionEmoji: null,
      userReactions: [],
      replies,
    };

    resultComments.push(newComment);
    currentCount += 1 + replyCount;
    commentIndex++;
  }

  return resultComments;
}

/**
 * Hydrates a post's comments (if not already hydrated) and toggles a single emoji reaction on a top-level comment.
 */
export function toggleCommentReactionInPost(
  post: Post,
  commentId: string,
  emoji: string
): Post {
  const hydrated = getPostFullComments(post);
  const updatedComments = hydrated.map((comment) =>
    comment.id === commentId ? applySingleEmojiReaction(comment, emoji) : comment
  );
  return {
    ...post,
    comments: updatedComments,
    _commentsHydrated: true,
  };
}

/**
 * Hydrates a post's comments (if not already hydrated) and toggles a single emoji reaction on a nested reply.
 */
export function toggleReplyReactionInPost(
  post: Post,
  commentId: string,
  replyId: string,
  emoji: string
): Post {
  const hydrated = getPostFullComments(post);
  const updatedComments = hydrated.map((comment) => {
    if (comment.id !== commentId) return comment;
    return {
      ...comment,
      replies: (comment.replies || []).map((reply) =>
        reply.id === replyId ? applySingleEmojiReaction(reply, emoji) : reply
      ),
    };
  });
  return {
    ...post,
    comments: updatedComments,
    _commentsHydrated: true,
  };
}

/**
 * Hydrates a post's comments (if not already hydrated) and appends a new top-level comment or nested reply.
 */
export function addCommentOrReplyInPost(
  post: Post,
  author: { id: string; name: string; avatar: string; headline: string },
  text: string,
  replyToCommentId?: string,
  replyToAuthorName?: string
): Post {
  const hydrated = getPostFullComments(post);
  const currentTotal = hydrated.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);

  if (replyToCommentId) {
    const newReply: PostCommentReply = {
      id: `reply_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      commentId: replyToCommentId,
      authorId: author.id,
      authorName: author.name,
      authorAvatar: author.avatar,
      authorHeadline: author.headline,
      text: text.trim(),
      timestamp: 'Just now',
      likes: 0,
      hasLiked: false,
      reactions: {},
      userReactionEmoji: null,
      userReactions: [],
      replyToAuthorName,
    };

    const updatedComments = hydrated.map((c) => {
      if (c.id !== replyToCommentId) return c;
      return {
        ...c,
        replies: [...(c.replies || []), newReply],
      };
    });

    return {
      ...post,
      comments: updatedComments,
      totalCommentsCount: currentTotal + 1,
      _commentsHydrated: true,
    };
  }

  const newComment: PostComment = {
    id: `comment_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    authorId: author.id,
    authorName: author.name,
    authorAvatar: author.avatar,
    authorHeadline: author.headline,
    text: text.trim(),
    timestamp: 'Just now',
    likes: 0,
    hasLiked: false,
    reactions: {},
    userReactionEmoji: null,
    userReactions: [],
    replies: [],
  };

  return {
    ...post,
    comments: [newComment, ...hydrated],
    totalCommentsCount: currentTotal + 1,
    _commentsHydrated: true,
  };
}

/**
 * Hydrates a post's comments (if not already hydrated) and deletes a top-level comment (along with its replies).
 */
export function deleteCommentInPost(post: Post, commentId: string): Post {
  const hydrated = getPostFullComments(post);
  const updatedComments = hydrated.filter((c) => c.id !== commentId);
  const nextTotal = updatedComments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);

  return {
    ...post,
    comments: updatedComments,
    totalCommentsCount: nextTotal,
    _commentsHydrated: true,
  };
}

/**
 * Hydrates a post's comments (if not already hydrated) and deletes a nested reply inside a comment.
 */
export function deleteReplyInPost(post: Post, commentId: string, replyId: string): Post {
  const hydrated = getPostFullComments(post);
  const updatedComments = hydrated.map((c) => {
    if (c.id !== commentId) return c;
    return {
      ...c,
      replies: (c.replies || []).filter((r) => r.id !== replyId),
    };
  });
  const nextTotal = updatedComments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);

  return {
    ...post,
    comments: updatedComments,
    totalCommentsCount: nextTotal,
    _commentsHydrated: true,
  };
}


import { Post } from '../types/social';

export type TopicMediaDomain =
  | 'ai_compute'
  | 'hardware_robotics'
  | 'space_astro'
  | 'climate_energy'
  | 'biotech_neuro'
  | 'audio_music'
  | 'design_art'
  | 'outdoors_nature'
  | 'coffee_food'
  | 'startups_work'
  | 'security_systems'
  | 'philosophy_focus';

interface MediaAsset {
  url: string;
  preferVideo?: boolean;
  duration?: string;
}

const Q = '?w=1200&auto=format&fit=crop&q=80';

export const HASHTAG_TOPIC_MEDIA: Record<TopicMediaDomain, MediaAsset[]> = {
  ai_compute: [
    { url: `https://images.unsplash.com/photo-1558494949-ef010cbdcc31${Q}`, preferVideo: true, duration: '1:08' },
    { url: `https://images.unsplash.com/photo-1677442136019-21780ecad995${Q}` },
    { url: `https://images.unsplash.com/photo-1620712943543-bcc4688e7485${Q}`, preferVideo: true, duration: '0:52' },
    { url: `https://images.unsplash.com/photo-1518770660439-4636190af475${Q}` },
    { url: `https://images.unsplash.com/photo-1550751827-4bd374c3f58b${Q}`, preferVideo: true, duration: '1:19' },
    { url: `https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5${Q}` },
    { url: `https://images.unsplash.com/photo-1597852074816-d933c7d2b988${Q}`, preferVideo: true, duration: '0:46' },
    { url: `https://images.unsplash.com/photo-1544197150-b99a580bb7a8${Q}` },
  ],
  hardware_robotics: [
    { url: `https://images.unsplash.com/photo-1485827404703-89b55fcc595e${Q}`, preferVideo: true, duration: '1:14' },
    { url: `https://images.unsplash.com/photo-1581092160607-ee22621dd758${Q}` },
    { url: `https://images.unsplash.com/photo-1581091226825-a6a2a5aee158${Q}`, preferVideo: true, duration: '0:49' },
    { url: `https://images.unsplash.com/photo-1558346490-a72e53ae2d4f${Q}` },
    { url: `https://images.unsplash.com/photo-1517077304055-6e89abbf09b0${Q}` },
    { url: `https://images.unsplash.com/photo-1563770660941-20978e870e26${Q}`, preferVideo: true, duration: '1:02' },
  ],
  space_astro: [
    { url: `https://images.unsplash.com/photo-1446776811953-b23d57bd21aa${Q}`, preferVideo: true, duration: '1:16' },
    { url: `https://images.unsplash.com/photo-1451187580459-43490279c0fa${Q}` },
    { url: `https://images.unsplash.com/photo-1462331940025-496dfbfc7564${Q}` },
    { url: `https://images.unsplash.com/photo-1614728894747-a83421e2b9c9${Q}`, preferVideo: true, duration: '0:54' },
    { url: `https://images.unsplash.com/photo-1419242902214-272b3f66ee7a${Q}` },
    { url: `https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45${Q}` },
  ],
  climate_energy: [
    { url: `https://images.unsplash.com/photo-1509391366360-2e959784a276${Q}` },
    { url: `https://images.unsplash.com/photo-1473341304170-971dccb5ac1e${Q}`, preferVideo: true, duration: '1:04' },
    { url: `https://images.unsplash.com/photo-1508514177221-188b1cf16e9d${Q}` },
    { url: `https://images.unsplash.com/photo-1466611653911-95081537e5b7${Q}`, preferVideo: true, duration: '0:47' },
    { url: `https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9${Q}` },
    { url: `https://images.unsplash.com/photo-1532601224476-15c79f2f7a51${Q}` },
  ],
  biotech_neuro: [
    { url: `https://images.unsplash.com/photo-1532094349884-543bc11b234d${Q}`, preferVideo: true, duration: '0:58' },
    { url: `https://images.unsplash.com/photo-1559757175-5700dde675bc${Q}` },
    { url: `https://images.unsplash.com/photo-1579154204601-01588f351e67${Q}` },
    { url: `https://images.unsplash.com/photo-1532187863486-abf9dbad1b69${Q}`, preferVideo: true, duration: '1:11' },
    { url: `https://images.unsplash.com/photo-1582719471384-894fbb16e074${Q}` },
    { url: `https://images.unsplash.com/photo-1507413245164-6160d8298b31${Q}` },
  ],
  audio_music: [
    { url: `https://images.unsplash.com/photo-1598488035139-bdbb2231ce04${Q}`, preferVideo: true, duration: '1:22' },
    { url: `https://images.unsplash.com/photo-1511379938547-c1f69419868d${Q}` },
    { url: `https://images.unsplash.com/photo-1514525253161-7a46d19cd819${Q}`, preferVideo: true, duration: '0:55' },
    { url: `https://images.unsplash.com/photo-1470225620780-dba8ba36b745${Q}` },
    { url: `https://images.unsplash.com/photo-1507838153414-b4b713384a76${Q}` },
    { url: `https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4${Q}` },
  ],
  design_art: [
    { url: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe${Q}`, preferVideo: true, duration: '0:44' },
    { url: `https://images.unsplash.com/photo-1513364776144-60967b0f800f${Q}` },
    { url: `https://images.unsplash.com/photo-1513519245088-0e12902e5a38${Q}` },
    { url: `https://images.unsplash.com/photo-1558655146-9f40138edfeb${Q}`, preferVideo: true, duration: '1:06' },
    { url: `https://images.unsplash.com/photo-1545235617-9465d2a55698${Q}` },
    { url: `https://images.unsplash.com/photo-1509198397868-475647b2a1e5${Q}` },
  ],
  outdoors_nature: [
    { url: `https://images.unsplash.com/photo-1551632811-561732d1e306${Q}`, preferVideo: true, duration: '0:51' },
    { url: `https://images.unsplash.com/photo-1464822759023-fed622ff2c3b${Q}` },
    { url: `https://images.unsplash.com/photo-1501785888041-af3ef285b470${Q}` },
    { url: `https://images.unsplash.com/photo-1448375240586-882707db888b${Q}`, preferVideo: true, duration: '1:18' },
    { url: `https://images.unsplash.com/photo-1504280390367-361c6d9f38f4${Q}` },
    { url: `https://images.unsplash.com/photo-1472214103451-9374bd1c798e${Q}` },
  ],
  coffee_food: [
    { url: `https://images.unsplash.com/photo-1544787219-7f47ccb76574${Q}` },
    { url: `https://images.unsplash.com/photo-1495474472287-4d71bcdd2085${Q}`, preferVideo: true, duration: '0:48' },
    { url: `https://images.unsplash.com/photo-1504674900247-0877df9cc836${Q}` },
    { url: `https://images.unsplash.com/photo-1509440159596-0249088772ff${Q}`, preferVideo: true, duration: '1:03' },
    { url: `https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd${Q}` },
    { url: `https://images.unsplash.com/photo-1466637574441-749b8f19452f${Q}` },
  ],
  startups_work: [
    { url: `https://images.unsplash.com/photo-1522071820081-009f0129c71c${Q}` },
    { url: `https://images.unsplash.com/photo-1517245386807-bb43f82c33c4${Q}`, preferVideo: true, duration: '1:12' },
    { url: `https://images.unsplash.com/photo-1531482615713-2afd69097998${Q}` },
    { url: `https://images.unsplash.com/photo-1504384308090-c894fdcc538d${Q}`, preferVideo: true, duration: '0:57' },
    { url: `https://images.unsplash.com/photo-1515187029135-18ee286d815b${Q}` },
    { url: `https://images.unsplash.com/photo-1556761175-5973dc0f32e7${Q}` },
  ],
  security_systems: [
    { url: `https://images.unsplash.com/photo-1555066931-4365d14bab8c${Q}` },
    { url: `https://images.unsplash.com/photo-1504639725590-34d0984388bd${Q}`, preferVideo: true, duration: '1:05' },
    { url: `https://images.unsplash.com/photo-1563013544-824ae1b704d3${Q}` },
    { url: `https://images.unsplash.com/photo-1629654297299-c8506221ca97${Q}`, preferVideo: true, duration: '0:42' },
    { url: `https://images.unsplash.com/photo-1516116216624-53e697fedbea${Q}` },
    { url: `https://images.unsplash.com/photo-1551288049-bebda4e38f71${Q}` },
  ],
  philosophy_focus: [
    { url: `https://images.unsplash.com/photo-1507842217343-583bb7270b66${Q}` },
    { url: `https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8${Q}`, preferVideo: true, duration: '0:53' },
    { url: `https://images.unsplash.com/photo-1506126613408-eca07ce68773${Q}` },
    { url: `https://images.unsplash.com/photo-1499750310107-5fef28a66643${Q}` },
    { url: `https://images.unsplash.com/photo-1519681393784-d120267933ba${Q}`, preferVideo: true, duration: '1:15' },
    { url: `https://images.unsplash.com/photo-1434030216411-0b793f4b4173${Q}` },
  ],
};

const ALL_DOMAINS = Object.keys(HASHTAG_TOPIC_MEDIA) as TopicMediaDomain[];

export const BRAND_KEY_TO_DOMAIN: Record<string, TopicMediaDomain> = {
  a16z: 'startups_work',
  ycombinator: 'startups_work',
  hbr: 'startups_work',
  stripepress: 'startups_work',
  stanfordai: 'ai_compute',
  neuralmesh: 'ai_compute',
  cerebras: 'ai_compute',
  nvidia: 'ai_compute',
  mlir: 'ai_compute',
  riscv: 'hardware_robotics',
  ieee: 'hardware_robotics',
  realworldcrypto: 'security_systems',
  cronium: 'security_systems',
  linux: 'security_systems',
  rust: 'security_systems',
  eff: 'security_systems',
  sep: 'philosophy_focus',
  aeon: 'philosophy_focus',
  oxfordethics: 'philosophy_focus',
  calmwork: 'philosophy_focus',
  calmscience: 'philosophy_focus',
  alltrails: 'outdoors_nature',
  sierraclub: 'outdoors_nature',
  patagonia: 'outdoors_nature',
  breakthrough: 'climate_energy',
  mitclimate: 'climate_energy',
  nrel: 'climate_energy',
  allenbrain: 'biotech_neuro',
  broad: 'biotech_neuro',
  cern: 'biotech_neuro',
  aps: 'biotech_neuro',
  nasa: 'space_astro',
  jaxa: 'space_astro',
  eso: 'space_astro',
  aes: 'audio_music',
  ableton: 'audio_music',
  siggraph: 'design_art',
  dezeen: 'design_art',
  sca: 'coffee_food',
  slowfood: 'coffee_food',
};

const VIDEO_DURATIONS = ['0:42', '0:49', '0:56', '1:04', '1:12', '1:19', '1:27'];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function detectTopicMediaDomain(input: string): TopicMediaDomain {
  const text = input.toLowerCase();
  if (/(space|nasa|jaxa|eso|orbit|rocket|astro|cosmos|mars|telescope|lunar|star|planet)/.test(text)) {
    return 'space_astro';
  }
  if (/(robot|actuator|drone|hardware|riscv|mechatron|sensor|embedded|firmware|pcb|ieee|chip|silicon)/.test(text)) {
    return 'hardware_robotics';
  }
  if (/(climate|solar|wind|grid|battery|energy|carbon|clean|geothermal|nrel|sustain|green|ev)/.test(text)) {
    return 'climate_energy';
  }
  if (/(bio|neuro|genom|brain|protein|health|clinic|cell|cern|quantum|physics|lab|pharma|med)/.test(text)) {
    return 'biotech_neuro';
  }
  if (/(audio|music|synth|ableton|sound|acoustic|studio|jazz|concert|vinyl|podcast|aes)/.test(text)) {
    return 'audio_music';
  }
  if (/(design|art|3d|shader|graphics|siggraph|dezeen|archit|ui|ux|typo|photo|cinema|film|visual|creative)/.test(text)) {
    return 'design_art';
  }
  if (/(trail|hik|mountain|alpine|outdoor|forest|camp|patagonia|sierra|nature|travel|ocean|climb|bike|run)/.test(text)) {
    return 'outdoors_nature';
  }
  if (/(coffee|roast|espresso|food|cook|bake|culinary|ferment|tea|sourdough|sca|kitchen|chef|recipe)/.test(text)) {
    return 'coffee_food';
  }
  if (/(crypto|security|privacy|zk|zero|rust|linux|kernel|open.?source|eff|protocol|mesh|cipher|code|dev|compiler|systems)/.test(text)) {
    return 'security_systems';
  }
  if (/(mindful|focus|calm|ethic|philosoph|book|read|essay|slow|wellbeing|habit|journal|sleep|mental|aeon|sep)/.test(text)) {
    return 'philosophy_focus';
  }
  if (/(startup|founder|venture|yc|a16z|product|career|team|work|remote|leader|business|hbr|stripe|growth|pitch)/.test(text)) {
    return 'startups_work';
  }
  if (/(ai|ml|llm|gpu|nvidia|cerebras|neural|agent|inference|model|compute|deep|data|mlir)/.test(text)) {
    return 'ai_compute';
  }
  return ALL_DOMAINS[hashString(text || 'cronium') % ALL_DOMAINS.length];
}

export function getBrandPostMedia(
  brandKey: string,
  postIndex: number,
  seedText: string
): { mediaType: 'image' | 'video'; mediaUrl: string; videoDuration?: string } | null {
  const brandHash = hashString(brandKey);
  // Keep ~80% of brand page posts with rich images/videos:
  // Half of brand pages have 3/3 posts with media, half have 2/3 posts with media.
  const omitIndex = brandHash % 2 === 0 ? -1 : (brandHash % 3);
  if (postIndex === omitIndex) return null;

  const domain = BRAND_KEY_TO_DOMAIN[brandKey] || detectTopicMediaDomain(`${brandKey} ${seedText}`);
  const pool = HASHTAG_TOPIC_MEDIA[domain];
  const asset = pool[(brandHash + postIndex) % pool.length];

  // Roughly 1 in 3 attached posts is a playable video, the rest are crisp images
  const isVideo = postIndex === (brandHash % 2 === 0 ? 1 : (omitIndex + 1) % 3) && (brandHash + postIndex) % 3 !== 2
    ? true
    : Boolean(asset.preferVideo && postIndex === 1);

  return {
    mediaType: isVideo ? 'video' : 'image',
    mediaUrl: asset.url,
    ...(isVideo ? { videoDuration: asset.duration || VIDEO_DURATIONS[(brandHash + postIndex) % VIDEO_DURATIONS.length] } : {}),
  };
}

export function enrichHashtagPagePostsMedia(posts: Post[], rawTag: string): Post[] {
  if (posts.length === 0) return posts;

  const tagHash = hashString(rawTag.toLowerCase());
  const usedUrls = new Set<string>(
    posts.map((p) => p.mediaUrl).filter((u): u is string => Boolean(u))
  );

  // Target ~80% media coverage across posts on every hashtag page
  const targetWithMedia = Math.max(
    posts.length >= 2 ? Math.ceil(posts.length * 0.8) : posts.length,
    Math.min(posts.length, 2)
  );
  let currentWithMedia = posts.filter((p) => Boolean(p.mediaUrl)).length;
  let currentVideos = posts.filter((p) => p.mediaType === 'video' && Boolean(p.mediaUrl)).length;

  return posts.map((post, idx) => {
    if (post.mediaUrl) return post;

    // Never alter live user-authored posts
    const isUserCreated =
      post.id.startsWith('post_user_') ||
      post.id.startsWith('post_repost_') ||
      post.authorId === 'current_user';
    if (isUserCreated) return post;

    if (currentWithMedia >= targetWithMedia) return post;

    // Leave at most ~1 out of every 5 posts text-only when we have 4+ posts and already met target
    const contextText = `${rawTag} ${post.communityName || ''} ${(post.tags || []).join(' ')} ${post.content || ''}`;
    const primaryDomain = detectTopicMediaDomain(contextText);
    const fallbackDomain = ALL_DOMAINS[(tagHash + idx + 3) % ALL_DOMAINS.length];
    const candidatePool = [
      ...HASHTAG_TOPIC_MEDIA[primaryDomain],
      ...HASHTAG_TOPIC_MEDIA[fallbackDomain],
    ];

    const startOffset = (tagHash + idx * 3) % candidatePool.length;
    let chosen: MediaAsset | null = null;
    for (let step = 0; step < candidatePool.length; step += 1) {
      const candidate = candidatePool[(startOffset + step) % candidatePool.length];
      if (!usedUrls.has(candidate.url)) {
        chosen = candidate;
        break;
      }
    }
    if (!chosen) {
      chosen = candidatePool[startOffset];
    }

    usedUrls.add(chosen.url);
    currentWithMedia += 1;

    // Mix videos (~30%) and images (~70%) across attached hashtag posts
    const shouldBeVideo =
      (currentVideos === 0 && (idx === 1 || idx === posts.length - 1)) ||
      (chosen.preferVideo && (tagHash + idx) % 3 === 0);

    if (shouldBeVideo) {
      currentVideos += 1;
      return {
        ...post,
        mediaType: 'video',
        mediaUrl: chosen.url,
        videoDuration: chosen.duration || VIDEO_DURATIONS[(tagHash + idx) % VIDEO_DURATIONS.length],
      };
    }

    return {
      ...post,
      mediaType: 'image',
      mediaUrl: chosen.url,
    };
  });
}

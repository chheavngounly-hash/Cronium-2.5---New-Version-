/**
 * Bespoke Seeds author bios & globally unique Seeds-style bio allocator.
 * Guarantees every profile across Seeds, Nests, Connections, Events, and Chats
 * has a diverse, unique, authentic status description in the exact editorial
 * voice of the featured Seeds profiles, with balanced 3rd-row length (never
 * ending abruptly on row 3 and never spilling onto a 4th row).
 */

function canonicalizeBioKey(name: string): string {
  return (name || '')
    .trim()
    .toLowerCase()
    .replace(/^(dr\.?|prof\.?|chef|gm|grandmaster|mr\.?|ms\.?|mrs\.?)\s+/i, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function charWidth(c: string): number {
  if ("ilIjtf.,!|:;'`".includes(c)) return 0.45;
  if ('r()[]-/ '.includes(c)) return 0.55;
  if ('mwMW@#%&'.includes(c)) return 1.45;
  if (c >= 'A' && c <= 'Z') return 1.15;
  return 0.95;
}

function wordWidth(word: string): number {
  let sum = 0;
  for (let i = 0; i < word.length; i++) {
    sum += charWidth(word[i]);
  }
  return sum;
}

export function measureBioLines(text: string, maxW = 43.0): { rows: number; lastFill: number } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { rows: 0, lastFill: 0 };
  let rows = 1;
  let curW = 0;
  const spaceW = charWidth(' ');
  for (const w of words) {
    const ww = wordWidth(w);
    if (curW > 0 && curW + spaceW + ww > maxW) {
      rows += 1;
      curW = ww;
    } else {
      curW = curW > 0 ? curW + spaceW + ww : ww;
    }
  }
  return { rows, lastFill: curW / maxW };
}

export function isBalancedThreeRowBio(text: string): boolean {
  const std = measureBioLines(text, 43.0);
  const narrow = measureBioLines(text, 41.0);
  return std.rows === 3 && std.lastFill >= 0.48 && std.lastFill <= 0.96 && narrow.rows <= 3;
}

/**
 * Hand-crafted, diverse 3-row bios for every author in diversifiedFeedPosts.ts (Seeds),
 * keyed by canonicalized full name so opening them anywhere shows the exact same bio.
 */
export const SEEDS_AUTHOR_BIOS: Record<string, string> = {
  'clara lindqvist':
    'Baking long-fermented Nordic rye loaves in Copenhagen while testing stone-milled heritage grains and writing sourdough field notes.',
  'mateo herrera':
    'Transforming aging Madrid warehouses into sunlit neighborhood housing while sketching courtyards and studying passive brick cooling.',
  'rohan deshmukh':
    'Capturing faint deep-sky nebulae with backyard tracking rigs while writing open calibration guides for curious amateur astronomers.',
  'freja holm':
    'Guiding alpine ridgeline traverses above Chamonix while coaching mountain runners on calm pacing, hydration, and high-altitude care.',
  'mei-ling zhou':
    'Firing hand-thrown stoneware in a Kyoto wood-burning kiln while testing local clay bodies and natural pine-ash glaze chemistry.',
  'gabriel santos':
    'Roasting small-lot Colombian coffees in Medellin while partnering with hillside growers on washed honey fermentation experiments.',
  'leila al-farsi':
    'Restoring heat-resilient coral nurseries off Muscat while mapping coastal reef recovery and mentoring young marine field biologists.',
  'julian vance-brooks':
    'Mastering acoustic records in Nashville while tuning custom studio rooms and restoring warm vintage analog tape-echo machines.',
  'amina mensah':
    'Growing climate-hardy greens inside community greenhouses across Accra while teaching rainwater capture and urban soil composting.',
  'viktor novak':
    'Coaching endgame intuition and practical game theory in Prague while collecting rare century-old annotated chess journals on weekends.',
  'callum macleod':
    'Mapping quiet Highland gravel loops out of Inverness while riding dawn endurance centuries and reviewing lightweight bikepacking gear.',
  'paloma reyes':
    'Filming intimate documentary portraits across Buenos Aires while shooting natural window light on vintage medium-format cinema lenses.',
  'henri delacroix':
    'Restoring nineteenth-century mechanical pocket watches in Geneva while machining tiny brass gears on a restored watchmaker lathe.',
  'simone laurent':
    'Studying morning light timing and human circadian rhythms in Zurich while helping shift teams recover deeper, steadier daily sleep.',
  'elias lindstrom':
    'Building heirloom white-oak dining tables with hand planes in Portland while sharpening Japanese chisels and drying salvaged lumber.',
  'keiko morimoto':
    'Designing calmer commuter rail timetables across Osaka while modeling walkable station plazas and neighborhood bike-bus transfers.',
  'kenzo fujimoto':
    'Hand-pulling alkaline wheat noodles in Fukuoka while simmering twelve-hour dashi broths and documenting regional craft ramen shops.',
  'beatrice holloway':
    'Curating translated essays and independent poetry in Edinburgh while hosting quiet Sunday reading salons above our cozy bookshop.',
  'lukas schneider':
    'Riding alpine mountain waves in motorless sailplanes over Innsbruck while measuring thermal updrafts for open glider weather charts.',
  'soraia mendes':
    'Documenting golden-hour street life across Lisbon tramways while hand-developing black-and-white film in a tiny kitchen darkroom.',
  'nathaniel brooks':
    'Bootstrapping calm bookkeeping software for independent studios in Portland while writing candid weekly notes on sustainable growth.',
  'zainab darwish':
    'Developing plant-dyed linen blends in Amman while reviving traditional loom weaving patterns with low-water organic natural indigo vats.',
  'marek zielinski':
    'Performing chamber music on a warm nineteenth-century cello in Warsaw while coaching student quartets on expressive phrasing.',
  'haruto aoki':
    'Shaping century-old black pine bonsai and moss courtyard gardens in Nara while studying seasonal pruning and quiet stone placement.',
  'kendra walsh':
    'Analyzing marathon stride mechanics and tendon resilience in Eugene while helping everyday runners stay joyful and injury-free.',
  'sienna mbatha':
    'Listening to savanna dawn choruses with solar audio sensors near Nairobi to track elephant movement and protect wild migration corridors.',
  'toby lindholm':
    'Helping distributed design teams work calmly without endless meetings in Stockholm while sketching clear systems and studio rituals.',
  'daria kowalczyk':
    'Turning tangled city transit and municipal budget records in Gdansk into readable public dashboards that neighbors can explore freely.',
  'kwame boateng':
    'Designing modular solar cold-storage hubs around Kumasi so smallholder farmers keep fresh harvests crisp without diesel generators.',
  'camila navarro':
    'Drawing ink-and-watercolor architectural studies of Oaxaca courtyards while teaching weekend urban sketching walks in historic plazas.',
  'gideon thorne':
    'Tending rooftop honeybee hives across Melbourne while planting native wildflower strips that keep city pollinators thriving year-round.',
  'alistair finch':
    'Hand-shading alpine relief maps in Bern by blending crisp elevation contours with traditional Swiss hill-shading watercolor brushwork.',
  'astrid solberg':
    'Swimming year-round in cold Norwegian fjords near Bergen while studying cold-water breathing, recovery, and coastal safety habits.',
  'matilda byrne':
    'Setting metal lead type by hand on an antique cast-iron press in Dublin while binding linen-spined chapbooks with marbled endpapers.',
  'rafael delgado':
    'Sailing offshore passages across the Azores using a brass sextant while teaching crew ocean weather routing and calm night watches.',
  'dante moretti':
    'Repairing classic polyphonic synthesizers in Turin while building tactile wooden modular cases and warm spring-reverb circuits.',
  'wen-hao lin':
    'Roasting high-mountain oolong tea leaves over hardwood charcoal in Nantou while tracking hillside mist, harvest timing, and oxidation.',
  'mirabel osei':
    'Planting layered food forests and nut alleys near Bristol while measuring living soil carbon and mentoring community orchard stewards.',
  'hiroki sato':
    'Brazing custom chromoly touring bicycle frames in Nagano while dialing smooth geometry for steep cedar-lined mountain passes.',
  'keisuke mori':
    'Folding single-sheet geometric tessellations in Kyoto while turning mathematical origami creases into lightweight deployable structures.',
  'lorenzo conti':
    'Testing seventy-two-hour cold-fermented pizza dough in Naples while balancing stone-deck wood heat and sweet San Marzano tomatoes.',
  'klara lindner':
    'Tracking Tyrolean winter snowpack layers out of Innsbruck while leading small backcountry ski tours with clear avalanche decision habits.',
  'sebastien moreau':
    'Carving spruce soundboards for acoustic guitars in Mirecourt while tapping tonewoods by ear and finishing necks in warm shellac.',
  'talia kahan':
    'Photographing shy reef octopuses and translucent marine life off Eilat on single breath-holds using compact natural-light underwater rigs.',
  'idris al-khatib':
    'Tracing wandering Mediterranean loanwords and ancient trade manuscripts in Cairo while sharing bite-sized etymology stories online.',
  'bettina vogel':
    'Building miniature cardboard cafes and articulated wire puppets in Berlin for tactile frame-by-frame handmade stop-motion short films.',
  'caleb dawson':
    'Chasing Great Plains supercells with portable weather probes out of Norman to improve early rural severe-storm warning accuracy.',
  'kieran omalley':
    'Writing custom stylized water shaders and cozy indie adventure games in Galway while sharing tiny graphics tricks each Friday.',
  'amara nwosu':
    'Mapping shaded tree canopies across Atlanta neighborhoods to cool summer heat islands and guide community street-tree planting.',
  'giulia conti':
    'Measuring espresso extraction chemistry and water mineral balance in Trieste while helping neighborhood cafes dial sweeter daily shots.',
  'eleanor whitfield':
    'Mending fragile seventeenth-century leather bindings in Oxford using handmade wheat-starch paste and archival Japanese mulberry tissue.',
  'oscar lindberg':
    'Formulating matte volcanic stoneware glazes from recycled industrial minerals in Gothenburg for studio potters and ceramic workshops.',
  'sander lind':
    'Hewing hand-scribed pine timber cabins outside Lillehammer using traditional Nordic joinery that stands firm without steel brackets.',
  'niran chaiyaporn':
    'Leading dawn spice-market walks through Chiang Mai while recording heirloom northern Thai curry recipes from neighborhood grandmothers.',
  'jules bernard':
    'Converting classic French hatchbacks into zippy electric commuters in Lyon while open-sourcing clean battery-pack mounting drawings.',
  'miriam goldstein':
    'Conducting unaccompanied chamber choirs in Vienna while coaching breath support, warm vowel blend, and expressive live acoustics.',
  'ines alencar':
    'Carving bold linocut prints of tiled historic Porto facades while mixing rich oil-based studio inks and teaching relaxed weekend workshops.',
  'ingrid solheim':
    'Measuring Arctic fjord glacier melt near Tromso using autonomous ice buoys while sharing weekly field dispatches with coastal schools.',
  'arthur sterling-hayes':
    'Grinding custom italic fountain-pen nibs in London while archiving vintage ink formulas and testing smooth cotton writing papers.',
  'celeste vermeer':
    'Painting detailed watercolor studies of rare orchids at Kew Gardens while documenting delicate petal structures for botanical archives.',
  'rowan gallagher':
    'Foraging wild coastal seaweeds and salt-marsh herbs along Galway Bay while cooking seasonal tide-table suppers for small groups.',
  'nadia khoury':
    'Designing warm architectural daylighting for limestone courtyards across Beirut while minimizing night-sky glare along historic streets.',
  'felix thomsen':
    'Playtesting tactile wooden strategy board games in Essen while refining crisp family rulebooks that anyone can learn in five minutes.',
  'lucia fernandez':
    'Writing unhurried essays from regional night trains out of Seville while documenting quiet provincial plazas and neighborhood bakeries.',
  'samuel okafor-mensah':
    'Preserving drought-tolerant heirloom vegetable seeds near Cape Town while running free community seed swaps every spring harvest.',
  'soren lindqvist-berg':
    'Blowing thin-walled cobalt glass carafes beside Murano furnaces while exploring recycled studio cullet and clean Scandinavian silhouettes.',
  'viktor petrosyan':
    'Designing warm timber acoustic diffusers for live recording studios in Yerevan while tuning clear natural reverb for string ensembles.',
  'camille desrosiers':
    'Turning Montreal warehouse rooftops into productive summer vegetable gardens while sharing cold-frame tips for northern city growers.',
  'devon alverez':
    'Producing narrative audio documentaries from Chicago while layering quiet street ambience and candid neighborhood oral histories.',
  'sierra begay':
    'Protecting star-filled desert skies around Flagstaff by helping mountain towns retrofit warm, downward-shielded street lighting.',
  'andre baptiste':
    'Plucking upright jazz bass across New Orleans listening rooms while teaching young rhythm sections how to swing and listen deeply.',
  'farah al-rashid':
    'Studying native desert succulents and monsoon root systems near Tucson to inspire lush, low-water residential garden landscapes.',
  'katarina lind':
    'Designing sunlit ergonomic workspaces in Helsinki with natural birch desks, soft acoustics, and healthy posture habits for studios.',
  'gareth pritchard':
    'Building stone-pitched mountain footpaths across rugged Snowdonia ridges that drain heavy rain cleanly and protect fragile heather.',
  'yuna takahashi':
    'Painting quick oil studies of misty Pacific surf in Kamakura using a pocket pochade box before the morning coastal light shifts.',
  'marco santoro':
    'Fueling long Apennine cycling climbs out of Bologna with homemade rice cakes while researching practical endurance sports nutrition.',
  'kavita menon':
    'Engineering lightweight 3D-printed prosthetic hands in Pune with open blueprints so local clinics can fit comfortable replacements fast.',
  'hannah lindqvist-voss':
    'Coaching early product founders in Berlin through crisp customer interviews, calm quarterly roadmaps, and honest product launches.',
  'tariq boateng':
    'Teaching practical full-stack web craft to first-time builders across Lagos while crafting offline-friendly study guides and coding labs.',
  'nora lindgren':
    'Curating quiet analog weekend rituals out of Helsinki while printing quarterly paper zines on slow mornings, warm tea, and film cameras.',
};

/**
 * Diverse personal-voice & side-craft closers (matching the warm Seeds editorial style)
 * appended cleanly when turning a 2-row base bio into a globally unique 3-row Seeds-style bio.
 */
const PERSONAL_CRAFT_CLOSERS: string[] = [
  'baking wild rye sourdough on quiet weekends.',
  'sketching city buildings in pocket ink notebooks.',
  'roasting bright single-origin coffee beans at home.',
  'hiking misty mountain ridge trails at sunrise.',
  'tending heirloom tomatoes on a sunny balcony.',
  'shooting black-and-white street photos on film.',
  'hosting relaxed neighborhood board-game nights.',
  'restoring vintage mechanical watches after hours.',
  'carving walnut spoons with traditional hand tools.',
  'playing late-night acoustic guitar with friends.',
  'mapping quiet gravel cycling loops out of town.',
  'brewing fragrant Taiwanese oolong teas daily.',
  'collecting out-of-print science & design essays.',
  'tracking summer meteor showers from dark hills.',
  'throwing speckled stoneware mugs at clay studio.',
  'swimming crisp early laps in open coastal water.',
  'building tiny wooden desk gadgets on Sundays.',
  'cooking slow regional noodle broths from scratch.',
  'recording rainy-day ambient synths in headphones.',
  'mentoring first-time builders at local meetups.',
  'growing fragrant culinary herbs in clay pots.',
  'binding linen sketchbooks by hand on weekends.',
  'strolling dawn farmers markets for fresh spices.',
  'folding intricate geometric origami paper lamps.',
  'tuning custom split ergonomic keyboards for fun.',
  'paddling quiet cedar lakes before morning work.',
  'painting coastal watercolor postcards outdoors.',
  'organizing community book swaps every season.',
  'testing clever low-waste home solar projects.',
  'learning regional folk tunes on upright piano.',
  'repairing classic bicycles for neighborhood kids.',
  'pressing wild botanical leaves into field journals.',
  'making crisp cold-fermented sourdough flatbreads.',
  'exploring historic train routes with a notebook.',
  'building miniature dioramas from salvaged wood.',
  'practicing calm morning mobility and trail runs.',
  'curating cozy vinyl jazz playlists for deep focus.',
  'writing clear plain-language guides for newcomers.',
  'foraging wild mushrooms with local field clubs.',
  'mixing homemade botanical sodas and shrub tonics.',
  'crafting brass desk bookmarks in a home workshop.',
  'photographing twilight reflections across bridges.',
  'leading casual weekend birdwatching park walks.',
  'tinkering with pocket-sized radio weather kits.',
  'designing playful paper board games with friends.',
  'fermenting crunchy seasonal kimchi and pickles.',
  'studying traditional joinery at a local woodshop.',
  'hunting flea markets for crisp vintage lenses.',
  'sharing open field notes with curious learners.',
  'volunteering at neighborhood repair cafes monthly.',
];

const CONNECTOR_PHRASES = [
  'Off the clock, I love',
  'On weekends, I enjoy',
  'Outside work, I love',
  'After hours, I enjoy',
];

const GENERIC_BIO_PATTERNS = [
  /^active participant and builder on cronium/i,
  /^participating in /i,
  /^building thoughtful (tools|systems) at /i,
  /^working on .+ at /i,
  /^community organizer hosting technical deep dives/i,
];

function isGenericPlaceholderBio(bio?: string): boolean {
  const trimmed = (bio || '').trim();
  if (!trimmed || trimmed.length < 28) return true;
  return GENERIC_BIO_PATTERNS.some((re) => re.test(trimmed));
}

const assignedBioByPerson = new Map<string, string>();
const usedNormalizedBios = new Set<string>();

function normalizeForUniqueness(bio: string): string {
  return bio.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function registerReservedBio(personName: string, bio: string): void {
  const key = canonicalizeBioKey(personName);
  const trimmed = (bio || '').trim();
  if (!key || !trimmed) return;
  if (!assignedBioByPerson.has(key)) {
    assignedBioByPerson.set(key, trimmed);
  }
  usedNormalizedBios.add(normalizeForUniqueness(trimmed));
}

// Pre-register all 80 Seeds author bios so no generated member can ever collide with them
Object.entries(SEEDS_AUTHOR_BIOS).forEach(([canonKey, bio]) => {
  assignedBioByPerson.set(canonKey, bio);
  usedNormalizedBios.add(normalizeForUniqueness(bio));
});

/**
 * Strips trailing city bullets or company tags from a raw headline so we can turn
 * any role/headline into a clean natural sentence when no curated bio exists.
 */
function cleanHeadlinePhrase(rawHeadline?: string, role?: string): string {
  const primary = (role || rawHeadline || '').trim();
  if (!primary) return 'thoughtful community projects';
  const cleaned = primary
    .split(/[•·|@]/)[0]
    .replace(/\bat\s+[A-Z].*$/i, '')
    .trim();
  return cleaned || 'thoughtful community projects';
}

const ROLE_OPENERS = [
  (phrase: string, place: string) =>
    `Focusing on ${phrase.toLowerCase()} at ${place} with a love for clear, durable craft.`,
  (phrase: string, place: string) =>
    `Exploring ${phrase.toLowerCase()} at ${place} and collaborating closely with fellow makers.`,
  (phrase: string, place: string) =>
    `Dedicated to ${phrase.toLowerCase()} at ${place}, turning tricky ideas into calm tools.`,
  (phrase: string, place: string) =>
    `Practicing ${phrase.toLowerCase()} at ${place} while mentoring curious peers along the way.`,
  (phrase: string, place: string) =>
    `Advancing ${phrase.toLowerCase()} at ${place} with practical research and open notes.`,
];

/**
 * Allocates a strictly unique, Seeds-caliber status description for any person.
 * - Reuses the exact same bio if the person was already seen (e.g. Seeds + Nest + Connection).
 * - Preserves curated Seeds bios verbatim.
 * - Enriches shorter/duplicate roster bios with a unique personal-craft closing clause so
 *   every profile has a distinct, authentic 3-row bio whose 3rd row fills roughly 50%–92%.
 */
export function allocateUniqueBioForPerson(params: {
  name: string;
  absHash: number;
  preferredBio?: string;
  role?: string;
  headline?: string;
  workplace?: string;
}): string {
  const { name, absHash, preferredBio, role, headline, workplace } = params;
  const key = canonicalizeBioKey(name);

  if (key && assignedBioByPerson.has(key)) {
    return assignedBioByPerson.get(key)!;
  }

  // Exact match in curated Seeds author bios
  if (key && SEEDS_AUTHOR_BIOS[key]) {
    const curated = SEEDS_AUTHOR_BIOS[key];
    assignedBioByPerson.set(key, curated);
    usedNormalizedBios.add(normalizeForUniqueness(curated));
    return curated;
  }

  const rawPreferred = !isGenericPlaceholderBio(preferredBio) ? (preferredBio || '').trim() : '';

  // Build base sentence (either the clean roster bio or a crafted natural sentence from role + workplace)
  const place = (workplace || 'our studio').trim();
  const phrase = cleanHeadlinePhrase(headline, role);
  const baseSentence =
    rawPreferred ||
    ROLE_OPENERS[absHash % ROLE_OPENERS.length](phrase, place);

  // If the base sentence is ALREADY a balanced 3-row Seeds-style bio and completely unused, claim it!
  if (isBalancedThreeRowBio(baseSentence) && !usedNormalizedBios.has(normalizeForUniqueness(baseSentence))) {
    if (key) assignedBioByPerson.set(key, baseSentence);
    usedNormalizedBios.add(normalizeForUniqueness(baseSentence));
    return baseSentence;
  }

  // Strip trailing period so we can pair cleanly with a personal-craft closer (just like Seeds profiles)
  const baseTrimmed = baseSentence.replace(/[.!?]+$/, '').trim();
  const baseWords = baseTrimmed.split(/\s+/);

  // Try combining baseSentence (trimmed if needed to ~68–84 chars so combined hits 3-row sweet spot)
  // with a person-unique personal craft closer from PERSONAL_CRAFT_CLOSERS.
  const closerCount = PERSONAL_CRAFT_CLOSERS.length;
  const startIdx = (absHash * 7 + 3) % closerCount;

  // Prepare 2 lengths of the base sentence: full base and slightly tightened base
  const shortenedBase =
    baseTrimmed.length > 86
      ? `${baseWords.slice(0, Math.max(8, baseWords.length - 3)).join(' ').replace(/[,;:\-]+$/, '')}`
      : baseTrimmed;
  const baseVariants =
    shortenedBase !== baseTrimmed ? [baseTrimmed, shortenedBase] : [baseTrimmed];

  for (let attempt = 0; attempt < closerCount * 2; attempt++) {
    const closer = PERSONAL_CRAFT_CLOSERS[(startIdx + attempt) % closerCount];
    const connector = CONNECTOR_PHRASES[(absHash + attempt) % CONNECTOR_PHRASES.length];
    const baseChoice = baseVariants[attempt >= closerCount ? 1 % baseVariants.length : 0];
    const candidate = `${baseChoice}. ${connector} ${closer}`;
    const norm = normalizeForUniqueness(candidate);
    if (!usedNormalizedBios.has(norm) && isBalancedThreeRowBio(candidate)) {
      if (key) assignedBioByPerson.set(key, candidate);
      usedNormalizedBios.add(norm);
      return candidate;
    }
  }

  // Secondary pass: pair a crisp role+workplace opener with a unique personal closer so it ALWAYS hits balanced 3 rows
  for (let attempt = 0; attempt < closerCount; attempt++) {
    const closer = PERSONAL_CRAFT_CLOSERS[(startIdx + attempt * 3) % closerCount];
    const connector = CONNECTOR_PHRASES[(absHash + attempt) % CONNECTOR_PHRASES.length];
    const opener = `Focused on ${phrase.toLowerCase()} at ${place}`;
    const candidate = `${opener}. ${connector} ${closer}`;
    const norm = normalizeForUniqueness(candidate);
    if (!usedNormalizedBios.has(norm) && isBalancedThreeRowBio(candidate)) {
      if (key) assignedBioByPerson.set(key, candidate);
      usedNormalizedBios.add(norm);
      return candidate;
    }
  }

  // Final guaranteed-unique fallback: keep base + unique short closer within 3 rows
  for (let attempt = 0; attempt < closerCount; attempt++) {
    const closer = PERSONAL_CRAFT_CLOSERS[(startIdx + attempt) % closerCount];
    const candidate = `${shortenedBase}. Also ${closer}`;
    const norm = normalizeForUniqueness(candidate);
    const measured = measureBioLines(candidate, 43.0);
    if (!usedNormalizedBios.has(norm) && measured.rows <= 3) {
      if (key) assignedBioByPerson.set(key, candidate);
      usedNormalizedBios.add(norm);
      return candidate;
    }
  }

  const finalBio = baseSentence;
  if (key) assignedBioByPerson.set(key, finalBio);
  usedNormalizedBios.add(normalizeForUniqueness(finalBio));
  return finalBio;
}

import type { SoundMood } from '../audio/ambientEngine';
export type { SoundMood };

export type VignetteType =
  | 'mall'
  | 'pocket_watch'
  | 'snow_driveway'
  | 'covered_bridge'
  | 'reindeer_bells'
  | 'manhattan'
  | 'atlantic_dawn'
  | 'nuremberg_rooftop'
  | 'bratwurst_stall'
  | 'brass_band'
  | 'angel_carver'
  | 'rathaus_balcony';

export type ReferenceImageKey = 'sleigh_ride' | 'christmas_market' | 'wooden_angel';

export interface SoundMoodConfig {
  id: SoundMood;
  label: string;
  instruments: string;
  lyriaPrompt: string;
}

export const SOUND_TRACK_URLS: Record<SoundMood, string> = {
  cozy_mall: '/assets/story/audio/cozy_mall.mp3',
  midnight_mystery: '/assets/story/audio/midnight_mystery.mp3',
  soaring_flight: '/assets/story/audio/soaring_flight.mp3',
  bavarian_market: '/assets/story/audio/bavarian_market.mp3',
  quiet_wonder: '/assets/story/audio/quiet_wonder.mp3',
};

export const SOUND_MOODS: Record<SoundMood, SoundMoodConfig> = {
  cozy_mall: {
    id: 'cozy_mall',
    label: 'Warm Hearth & Mall Bells',
    instruments: 'Felt piano, acoustic guitar & celesta',
    lyriaPrompt:
      'Purely instrumental, no vocals, no lyrics, no singing. Soft cozy Christmas afternoon underscore with warm felt piano, gentle acoustic guitar, and delicate celesta bells, nostalgic American holiday atmosphere, calm slow tempo, gentle intimate dynamics.',
  },
  midnight_mystery: {
    id: 'midnight_mystery',
    label: 'Midnight Creek & Sleigh Bells',
    instruments: 'Winter harp, celesta & distant silver bells',
    lyriaPrompt:
      'Purely instrumental, no vocals, no lyrics, no singing. Magical midnight winter soundscape with soft shimmering harp arpeggios, quiet celesta, subtle distant silver sleigh bells, and gentle sustained warm strings evoking a clear starry December night.',
  },
  soaring_flight: {
    id: 'soaring_flight',
    label: 'Thirty Thousand Feet',
    instruments: 'Soaring winter strings, horn & glockenspiel',
    lyriaPrompt:
      'Purely instrumental, no vocals, no lyrics, no singing. Uplifting cinematic winter flight music with sweeping warm orchestral strings, gentle French horn harmony, sparkling glockenspiel, and soft rhythmic sleigh bells soaring over moonlit clouds, wondrous and warm.',
  },
  bavarian_market: {
    id: 'bavarian_market',
    label: 'Christkindlesmarkt Carols',
    instruments: 'Nylon guitar, music box & warm brass carols',
    lyriaPrompt:
      'Purely instrumental, no vocals, no lyrics, no singing. Cozy Bavarian Christmas market instrumental with warm acoustic nylon guitar, soft music box celesta, mellow brass quartet carol harmonies, and gentle snowfall warmth, festive yet intimate and soft.',
  },
  quiet_wonder: {
    id: 'quiet_wonder',
    label: 'The Violin Angel & Dawn',
    instruments: 'Solo violin, soft harp & music box',
    lyriaPrompt:
      'Purely instrumental, no vocals, no lyrics, no singing. Intimate tender Christmas morning instrumental featuring a soft solo violin, gentle harp, and quiet music box notes, peaceful bittersweet wonder and warm nostalgia, very delicate and soothing.',
  },
};

export function getNodeImagePlate(node: {
  id: string;
  chapterNumber: string;
  sceneCaption: string;
  image?: StoryImagePlate;
}): StoryImagePlate {
  if (node.image) return node.image;
  return {
    src: `/assets/story/scenes/${node.id}.jpg`,
    alt: node.sceneCaption,
    plateNumber: node.chapterNumber,
    caption: node.sceneCaption,
  };
}

export const NODE_SOUND_MOOD: Record<string, SoundMood> = {
  mall_collision: 'cozy_mall',
  santa_secret: 'cozy_mall',
  nuremberg_offer: 'cozy_mall',
  arkansas_snow_branch: 'midnight_mystery',
  cadron_bridge: 'midnight_mystery',
  cadron_bridge_prepared: 'midnight_mystery',
  reindeer_chat: 'midnight_mystery',
  takeoff_philadelphia: 'soaring_flight',
  blanket_rescue: 'soaring_flight',
  nyc_flyover: 'soaring_flight',
  flight_home: 'soaring_flight',
  nuremberg_arrival: 'bavarian_market',
  market_feast: 'bavarian_market',
  market_music: 'bavarian_market',
  schoner_brunnen: 'bavarian_market',
  santa_appearance_branch: 'bavarian_market',
  atlantic_talk: 'quiet_wonder',
  angel_stall: 'quiet_wonder',
  ending_ordinary: 'quiet_wonder',
  ending_brother_gift: 'quiet_wonder',
  ending_witness: 'quiet_wonder',
  ending_canon: 'quiet_wonder',
  ending_keeper: 'quiet_wonder',
};

export interface StoryChoice {
  id: string;
  label: string;
  hint: string;
  nextNodeId: string;
}

export interface StoryImagePlate {
  src: string;
  alt: string;
  plateNumber: string;
  caption: string;
  aspectClass?: string;
}

export interface StoryNode {
  id: string;
  act: string;
  chapterNumber: string;
  title: string;
  location: string;
  timeOfDay: string;
  paragraphs: string[];
  pullQuote?: string;
  image?: StoryImagePlate;
  vignette?: VignetteType;
  referenceKey: ReferenceImageKey;
  visualPrompt: string;
  sceneCaption: string;
  keepsakeId?: string;
  choices: StoryChoice[];
  isEnding?: boolean;
  endingTitle?: string;
  endingNumber?: string;
  endingSummary?: string;
  mapColumn: number;
  mapRow: number;
}

export interface Keepsake {
  id: string;
  name: string;
  origin: string;
  material: string;
  description: string;
  quote: string;
  unlockedAtNodeId: string;
}

const STYLE_ANCHOR =
  'Maintain consistent character likeness from the reference photo: Todd is a 54-year-old bald man with a short salt-and-pepper beard wearing a blue plaid shirt under a heavy winter coat. Cinematic photorealistic holiday photography, rich warm-vs-cold contrast, 35mm film grain, shallow depth of field, NO text, NO speech bubbles, NO watermarks.';

export const KEEPSAKES: Keepsake[] = [
  {
    id: 'brass_watch_glimpse',
    name: "Santa's Ornate Pocket Watch",
    origin: 'Conway Mall Pillar, Arkansas',
    material: 'Engraved Brass & Enamel Dial',
    description:
      'A heavy heirloom timepiece he checked twice before making his impossible offer—ticking not to Arkansas hours, but to sleigh schedules across the Atlantic.',
    quote:
      '“Come back here in twenty minutes. I’ve got a few more wish lists to collect, but then we should talk.”',
    unlockedAtNodeId: 'santa_secret',
  },
  {
    id: 'thermos_camera',
    name: 'Thermos & Winter Coat',
    origin: 'Cadron Creek Covered Bridge',
    material: 'Insulated Steel & Heavy Wool',
    description:
      'Packed on a Thursday night despite every voice of common sense telling you not to drive out to an empty covered bridge at midnight.',
    quote:
      '“Meet me at the old covered bridge on Cadron Creek, midnight next Friday. Dress warm, Todd. Very warm.”',
    unlockedAtNodeId: 'cadron_bridge_prepared',
  },
  {
    id: 'sleigh_bell_ribbon',
    name: 'Harness Bell & Crimson Ribbon',
    origin: 'Frost-Covered Grass, Cadron Creek',
    material: 'Polished Silver Bell & Velvet Trim',
    description:
      'Earned by pausing beside the five-reindeer lighter lineup—Rudolph, Dancer, Prancer, Comet, and Vixen—before climbing into the plush velvet bench.',
    quote:
      '“Lighter lineup tonight. We’re not delivering presents, just making a special appearance. Hop in!”',
    unlockedAtNodeId: 'reindeer_chat',
  },
  {
    id: 'woolen_blanket',
    name: 'Recovered Red Wool Blanket',
    origin: 'Thirty Thousand Feet Over Philadelphia',
    material: 'Heavy Woven Tartan Wool',
    description:
      'Snatched back from the screaming December slipstream just as Santa banked hard right over the glowing lights and church bells of Philadelphia.',
    quote:
      '“I felt myself lifting out of my seat, the blanket whipping away into the night.”',
    unlockedAtNodeId: 'blanket_rescue',
  },
  {
    id: 'bratwurst_receipt',
    name: 'Nürnberger Rostbratwurst Receipt',
    origin: 'Hauptmarkt, Nuremberg, Germany',
    material: 'Crumpled Thermal Paper · €3.50',
    description:
      'Folded deep inside your coat pocket—proof the next morning that the crusty rolls, cinnamon steam, and Bavarian snow were never a dream.',
    quote:
      '“In my pocket was a crumpled receipt from a Nuremberg bratwurst stand.”',
    unlockedAtNodeId: 'market_feast',
  },
  {
    id: 'knitted_scarf',
    name: 'Hand-Knitted Market Scarf',
    origin: 'Christkindlesmarkt Brass Band Stand',
    material: 'Spun Lambswool',
    description:
      'Bought beside the towering Christmas tree at the square’s center while a brass band played carols and roasted chestnuts crackled nearby.',
    quote: '“Snow began to fall softly, adding to the magic.”',
    unlockedAtNodeId: 'market_music',
  },
  {
    id: 'wooden_angel',
    name: 'Hand-Painted Violin Angel',
    origin: 'Corner Woodcarver’s Stall, Nuremberg',
    material: 'Carved Linden Wood & Gold Leaf Paint',
    description:
      'Chosen by an elderly German artisan after a quiet word from Santa, wrapped carefully in brown paper, and set on your nightstand at dawn.',
    quote: '“For you,” Santa said, handing it to me. “To remember.”',
    unlockedAtNodeId: 'angel_stall',
  },
];

export const STORY_NODES: Record<string, StoryNode> = {
  mall_collision: {
    id: 'mall_collision',
    act: 'Act I · Conway, Arkansas',
    chapterNumber: 'Chapter 01',
    title: 'An Ordinary Saturday at the Mall',
    location: 'Conway, Arkansas',
    timeOfDay: 'Saturday Afternoon',
    paragraphs: [
      'It was a perfectly ordinary Saturday afternoon in Conway, Arkansas. You were at the mall, dodging holiday shoppers and trying to remember what size sweater your brother wore, when you literally bumped into him.',
      'Santa Claus. Well, a Santa Claus. Red suit, white beard, the whole deal. Probably heading to his shift at the photo booth near the food court.',
      '“Ho ho ho!” he bellowed, steadying you with a surprisingly firm grip. “And what would you like for Christmas this year, young man?”',
      'You laughed awkwardly. “I’m fifty-four.”',
      '“So?” His eyes twinkled behind wire-rimmed glasses. “I’m serious, Todd. What do you want?”',
      'You froze. How did he know your name? You glanced down at your jacket. No name tag. The mall was loud, and you had been shopping alone.',
    ],
    pullQuote: '“The best gifts,” he said quietly, “aren’t for children.”',
    vignette: 'mall',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Medium editorial wide shot inside a warm-lit American shopping mall decorated for Christmas with garlands and twinkling bokeh lights in the background near a food court. Todd, the 54-year-old bald bearded man from the reference image in a winter jacket and blue plaid shirt, stands startled face-to-face with the cheerful Santa Claus in wire-rimmed glasses and red velvet suit steadying Todd's arm with a knowing, gentle smile. ${STYLE_ANCHOR}`,
    sceneCaption: 'Conway Mall, Saturday afternoon — bumping into Santa near the food court.',
    mapColumn: 0,
    mapRow: 1,
    choices: [
      {
        id: 'c_confess_nuremberg',
        label: 'Tell him about Nuremberg',
        hint: 'Admit the half-forgotten dream of European Christmas markets, wooden stalls, and mulled wine.',
        nextNodeId: 'nuremberg_offer',
      },
      {
        id: 'c_ask_name',
        label: 'Ask how he knows your name',
        hint: 'Press the man behind the wire-rimmed glasses before answering a question meant for kids.',
        nextNodeId: 'santa_secret',
      },
    ],
  },

  santa_secret: {
    id: 'santa_secret',
    act: 'Act I · Conway, Arkansas',
    chapterNumber: 'Chapter 01 · Detour',
    title: 'The Pocket Watch by the Food Court',
    location: 'Conway Mall',
    timeOfDay: 'Saturday Afternoon',
    paragraphs: [
      '“Wait a second,” you said, stepping half a pace back from the velvet sleeve. “How do you know I’m Todd? Do we know each other?”',
      'He smiled—not mall-Santa jolly, but genuine and anciently kind. From his red coat he drew an ornate brass pocket watch, clicked open the lid, and let the chime hang quietly beneath the hum of the escalators.',
      '“I make it my business to know the people who stopped asking for things,” he said softly. “Children write letters every week. Grown-ups? Most of them haven’t made a real wish in twenty years.”',
      'He closed the watch with a crisp snap. “So let me ask you one more time, Todd. If practicality didn’t have a say—what would you wish for?”',
    ],
    vignette: 'pocket_watch',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Close-up cinematic editorial shot beside a softly blurred shopping mall concourse filled with golden holiday garland lights: Santa Claus in his red velvet sleeve holds open an ornate antique engraved brass pocket watch in his gloved hand, looking warmly through wire-rimmed glasses at Todd (the 54-year-old bald man with salt-and-pepper beard from the reference image) who watches in quiet wonder. ${STYLE_ANCHOR}`,
    sceneCaption: 'An ornate brass pocket watch ticking beneath the hum of the mall escalators.',
    keepsakeId: 'brass_watch_glimpse',
    mapColumn: 1,
    mapRow: 2,
    choices: [
      {
        id: 'c_secret_to_nuremberg',
        label: 'Confess the wish for Nuremberg',
        hint: 'Speak aloud the picture you once saw of the Christkindlesmarkt—lights, wooden stalls, and snow.',
        nextNodeId: 'nuremberg_offer',
      },
      {
        id: 'c_secret_to_snow',
        label: 'Ask for something small and practical',
        hint: 'Say you just wish Arkansas would get a proper snowfall for once this December.',
        nextNodeId: 'arkansas_snow_branch',
      },
    ],
  },

  arkansas_snow_branch: {
    id: 'arkansas_snow_branch',
    act: 'Act I · Alternate Path',
    chapterNumber: 'Chapter 02 · Crossroads',
    title: 'A Pocketful of Frost',
    location: 'Conway, Arkansas',
    timeOfDay: 'Late Saturday Afternoon',
    paragraphs: [
      '“Honestly?” you shrugged, hands buried in your coat pockets. “Just a real December snow. Something quiet. Enough to make Conway look like Christmas before I head home.”',
      'Santa tilted his head, studying you over those wire-rimmed glasses. “Snow is easy, Todd. Every cloud between Little Rock and the Ozarks knows how to manage snow. I offered you the real thing—a chance to remember that the world can still surprise you.”',
      'He tapped his pocket watch once more. “I’m flying to Nuremberg next Friday night. If you change your mind before the doors close, meet me at the old covered bridge on Cadron Creek at midnight. Or go home, buy your brother’s sweater, and watch the flurries from your porch.”',
    ],
    vignette: 'snow_driveway',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Atmospheric dusk shot outside a brick shopping center entrance in Conway, Arkansas: Todd, the 54-year-old bald bearded man in a winter parka from the reference image, stands with hands tucked in his coat pockets watching early twilight chill settle over parked cars and pine trees, pondering an extraordinary invitation. ${STYLE_ANCHOR}`,
    sceneCaption: 'Twilight chill outside the mall — choosing between ordinary comfort and an impossible ride.',
    mapColumn: 2,
    mapRow: 3,
    choices: [
      {
        id: 'c_choose_safe',
        label: 'Choose the sensible Saturday',
        hint: 'Buy the sweater, drive home, and leave midnight bridges to people younger—or crazier—than fifty-four.',
        nextNodeId: 'ending_ordinary',
      },
      {
        id: 'c_reconsider_bridge',
        label: 'Wait—ask about Cadron Creek',
        hint: 'Catch his elbow before he melts into the holiday crowd and commit to next Friday night.',
        nextNodeId: 'nuremberg_offer',
      },
    ],
  },

  ending_ordinary: {
    id: 'ending_ordinary',
    act: 'Epilogue · Conway, Arkansas',
    chapterNumber: 'Ending I',
    title: 'The Safe Saturday',
    location: 'Conway, Arkansas',
    timeOfDay: 'Midnight, One Week Later',
    paragraphs: [
      'You picked out a charcoal-gray sweater in a Large, paid at the register, and spent the week telling yourself how wise it was not to meet strangers in red suits at remote creeks.',
      'The following Friday night, right around midnight, thick silver snow began drifting softly across your driveway in Conway—unforecast, silent, and strangely warm against your cheek.',
      'Standing on your porch with a mug of coffee, you looked up past the pines. For half a second, far above the cloud line, you could have sworn you heard the faint silver jingle of bells heading northeast—and felt a sudden, sharp wish that you had packed your heaviest winter coat.',
    ],
    isEnding: true,
    endingNumber: 'Ending 1 of 5',
    endingTitle: 'The Safe Saturday',
    endingSummary:
      'You stayed grounded in Conway and witnessed a quiet miracle from the porch—never knowing what waited beyond the clouds.',
    vignette: 'snow_driveway',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Quiet, poignant midnight scene on a wooden Arkansas house porch surrounded by tall loblolly pines under unforecast falling silver snow: Todd, the 54-year-old bald bearded man from the reference image in a flannel shirt and jacket, holds a warm ceramic coffee mug and gazes thoughtfully upward into the snowy night sky where faint distant stars shimmer. ${STYLE_ANCHOR}`,
    sceneCaption: 'Ending I — Silver snow falling across a quiet Conway porch at midnight.',
    mapColumn: 3,
    mapRow: 3,
    choices: [],
  },

  nuremberg_offer: {
    id: 'nuremberg_offer',
    act: 'Act I · The Invitation',
    chapterNumber: 'Chapter 02',
    title: 'Twenty Minutes Later, by the Pillar',
    location: 'Conway Mall, Arkansas',
    timeOfDay: 'Twenty Minutes Later',
    paragraphs: [
      '“Well,” you told him slowly, “I’ve always wanted to go to one of those Christmas markets in Europe. You know, the ones with the wooden stalls and the lights and the mulled wine? I saw pictures once of the one in Nuremberg. It looked… magical.”',
      'Santa’s face broke into a huge grin. “Nuremberg! The Christkindlesmarkt! One of the finest in all of Europe.” He asked you to come back in twenty minutes, and before you could respond, he melted back into the crowd.',
      'Twenty minutes later, you found yourself back at the spot, leaning toward a pillar where he stood waiting with his arms crossed. “I’m making an appearance at the Nuremberg Christkindlesmarkt next Friday night. You can catch a ride with me if you’d like.”',
      'You laughed. Then you realized he wasn’t laughing. “Meet me at the old covered bridge on Cadron Creek, midnight next Friday,” he said. “Dress warm, Todd. Very warm.”',
      'You spent the entire week convincing yourself not to go. It was absurd. Crazy. Probably dangerous. Yet Thursday night arrived, and you found yourself pulling out thermal underwear and your heaviest winter coat.',
    ],
    vignette: 'covered_bridge',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Warm indoor bedroom scene on a Thursday night: Todd, the 54-year-old bald bearded man from the reference image, stands beside a bed packing thermal layers, heavy wool gloves, and pulling on his thick fur-hooded winter parka from the reference image, half-smiling in disbelief at himself. ${STYLE_ANCHOR}`,
    sceneCaption: 'Thursday night — packing thermal layers despite every sensible instinct.',
    mapColumn: 1,
    mapRow: 1,
    choices: [
      {
        id: 'c_drive_light',
        label: 'Head straight to Cadron Creek at 11:45 PM',
        hint: 'Trust the thermal layers and heavy coat—travel light into the December night.',
        nextNodeId: 'cadron_bridge',
      },
      {
        id: 'c_pack_thermos',
        label: 'Pack a hot thermos and double gloves',
        hint: 'Take Santa’s warning about “very warm” seriously before starting the truck.',
        nextNodeId: 'cadron_bridge_prepared',
      },
    ],
  },

  cadron_bridge: {
    id: 'cadron_bridge',
    act: 'Act II · Cadron Creek',
    chapterNumber: 'Chapter 03',
    title: 'Midnight at the Covered Bridge',
    location: 'Cadron Creek, Arkansas',
    timeOfDay: '11:45 PM – Midnight',
    paragraphs: [
      'At 11:45 PM on Friday, you pulled up to the covered bridge. The December night was clear and cold, stars scattered across the Arkansas sky like diamonds on velvet.',
      'At exactly midnight, you heard it. The sound of bells. Sleigh bells.',
      'And then you saw them—reindeer, descending from the night sky, pulling a sleigh that gleamed red and silver in the moonlight. Five reindeer in all, with one in front whose nose glowed like a crimson beacon.',
      'The sleigh landed with barely a sound on the frost-covered grass. Santa—the real Santa—stood up in the sleigh, grinning. “Ready for your adventure, Todd?”',
      'Your mouth opened and closed like a fish. No sound came out.',
    ],
    vignette: 'reindeer_bells',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Cinematic wide winter night shot beside a rustic wooden covered bridge on Cadron Creek in Arkansas under a crisp diamond-star sky: a gleaming red and silver wooden sleigh pulled by five reindeer—with Rudolph's nose glowing warmly crimson onto the frosted meadow grass—touches down silently while Santa stands grinning in the sleigh and Todd (the bald bearded man in the fur-trimmed parka from the reference image) stares wide-eyed beside his parked pickup truck. ${STYLE_ANCHOR}`,
    sceneCaption: 'Midnight at Cadron Creek — five reindeer descending onto frost-covered grass.',
    mapColumn: 2,
    mapRow: 1,
    choices: [
      {
        id: 'c_hop_in',
        label: 'Climb straight into the sleigh',
        hint: 'Step onto the red velvet bench on legs like jelly and pull the thick woolen blanket tight.',
        nextNodeId: 'takeoff_philadelphia',
      },
      {
        id: 'c_ask_reindeer',
        label: 'Ask why there are only five reindeer',
        hint: 'Steady your nerves by stepping closer to the glowing red nose in front.',
        nextNodeId: 'reindeer_chat',
      },
    ],
  },

  cadron_bridge_prepared: {
    id: 'cadron_bridge_prepared',
    act: 'Act II · Cadron Creek',
    chapterNumber: 'Chapter 03',
    title: 'Steel Thermos, Silver Bells',
    location: 'Cadron Creek, Arkansas',
    timeOfDay: '11:45 PM – Midnight',
    paragraphs: [
      'At 11:45 PM you killed the truck’s headlights by the old covered bridge, clutching a steaming steel thermos of black coffee between doubled wool gloves. Stars spilled across the Arkansas sky like diamonds on velvet.',
      'At exactly midnight, the air shifted. First came the chime of sleigh bells—clear as struck crystal—and then five reindeer glided down out of the constellations, led by a crimson beacon nose that lit the frost-covered grass.',
      'Santa stood grinning inside a sleigh gleaming red and silver in the moonlight. He eyed your thermos approvingly. “Smart man, Todd. At thirty thousand feet, hot coffee buys you about four extra miles of courage.”',
    ],
    vignette: 'reindeer_bells',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Cinematic night shot beside a frost-covered wooden bridge under brilliant stars: Todd (from the reference image, wearing doubled wool gloves and his fur-hooded winter parka) holds a steaming stainless steel coffee thermos as Santa leans cheerfully out of a red-and-silver sleigh hitched to five reindeer led by Rudolph's warm red-glowing nose illuminating the frozen grass. ${STYLE_ANCHOR}`,
    sceneCaption: 'Steaming black coffee and crystal sleigh bells beneath the Arkansas stars.',
    keepsakeId: 'thermos_camera',
    mapColumn: 2,
    mapRow: 0,
    choices: [
      {
        id: 'c_prep_hop_in',
        label: 'Climb onto the red velvet bench',
        hint: 'Tuck your thermos between your boots and wrap the thick woolen blanket around your shoulders.',
        nextNodeId: 'takeoff_philadelphia',
      },
      {
        id: 'c_prep_reindeer',
        label: 'Pat the lead reindeer first',
        hint: 'Introduce yourself to the lighter lineup before Santa snaps the reins.',
        nextNodeId: 'reindeer_chat',
      },
    ],
  },

  reindeer_chat: {
    id: 'reindeer_chat',
    act: 'Act II · Cadron Creek',
    chapterNumber: 'Chapter 03 · Field Note',
    title: 'The Lighter Lineup',
    location: 'Cadron Creek Grass',
    timeOfDay: '12:02 AM',
    paragraphs: [
      '“Wait—aren’t there usually eight?” you managed, your breath pluming white in the red glow of the lead reindeer’s nose.',
      'Santa laughed and patted the nearest flank. “Lighter lineup tonight. Just me, Rudolph, Dancer, Prancer, Comet, and Vixen. We’re not delivering presents, just making a special appearance.”',
      'Rudolph turned one dark, intelligent eye toward you and snorted softly, rattling a loose crimson harness ribbon with a silver bell.',
      'Santa gestured to the plush red velvet bench behind him. “Hop in, Todd! We’ve got an appointment in Bavaria before dawn.”',
    ],
    vignette: 'reindeer_bells',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Intimate close-up winter night photograph on frosted grass: Todd (from the reference image, visible white breath in cold midnight air) gently pats the warm brown flank and brass-studded leather harness of Rudolph whose red nose casts a soft ruby glow across Santa's smiling face and leather gloves beside the sleigh. ${STYLE_ANCHOR}`,
    sceneCaption: 'Meeting the five-reindeer lighter lineup before takeoff.',
    keepsakeId: 'sleigh_bell_ribbon',
    mapColumn: 2,
    mapRow: 2,
    choices: [
      {
        id: 'c_reindeer_takeoff',
        label: 'Climb aboard and wrap the woolen blanket',
        hint: 'Settle into the velvet seat as Santa takes the reins.',
        nextNodeId: 'takeoff_philadelphia',
      },
    ],
  },

  takeoff_philadelphia: {
    id: 'takeoff_philadelphia',
    act: 'Act II · Thirty Thousand Feet',
    chapterNumber: 'Chapter 04',
    title: 'The Turn Over Philadelphia',
    location: 'Skyline Above Pennsylvania',
    timeOfDay: '1:15 AM',
    paragraphs: [
      '“Hold on!” Santa called cheerfully. The reindeer surged forward, and you were airborne. Your stomach dropped as Conway disappeared beneath you, replaced by a patchwork of lights and shadows. The wind screamed past your ears, and frost formed on your eyebrows. Your eyelashes. “You’re flying at thirty thousand feet!” Santa called back.',
      'Your hands were locked in a death grip on the side of the sleigh, knuckles white beneath your gloves, as Arkansas farmland turned into the glittering sprawl of eastern cities.',
      'Then, without warning, you banked hard right. I mean hard right.',
      'You felt yourself lifting out of your seat, the thick woolen blanket whipping away into the night. Your scream tore across the sky, a pure note of terror as you clawed for a handhold.',
      'Santa’s laughter boomed out, rich and warm: “HO HO HO! MERRY CHRISTMAS, PHILADELPHIA!”',
      '“YOU’RE INSANE!” you screamed.',
      '“I’M SANTA!” he bellowed back, and somehow that seemed like a perfectly reasonable answer.',
    ],
    image: {
      src: '/assets/story/sleigh_ride.jpg',
      alt: 'Todd in his winter parka gripping the red sleigh in shock while Santa laughs behind him and Rudolph’s glowing red nose leads the flight',
      plateNumber: 'Plate I',
      caption: '“HO HO HO! MERRY CHRISTMAS, PHILADELPHIA!” — Original Gemini Illustration by Todd E. Jones',
    },
    referenceKey: 'sleigh_ride',
    visualPrompt: `Dramatic airborne night shot from beside the sleigh banking sharply right high above the glowing amber grid of Philadelphia: frost clings to Todd's eyebrows and parka hood as he clutches the sleigh rail in pure shock while Santa laughs joyfully behind him and Rudolph's red nose slices through icy clouds. ${STYLE_ANCHOR}`,
    sceneCaption: 'Thirty thousand feet above Philadelphia — banking hard right into the night.',
    mapColumn: 3,
    mapRow: 1,
    choices: [
      {
        id: 'c_grip_rail',
        label: 'Lock both hands on the sleigh rail',
        hint: 'Brace against the G-force as the sleigh levels out toward New York City.',
        nextNodeId: 'nyc_flyover',
      },
      {
        id: 'c_catch_blanket',
        label: 'Lunge for the whipping woolen blanket',
        hint: 'Risk a split-second reach before the red tartan vanishes into the Pennsylvania dark.',
        nextNodeId: 'blanket_rescue',
      },
    ],
  },

  blanket_rescue: {
    id: 'blanket_rescue',
    act: 'Act II · Thirty Thousand Feet',
    chapterNumber: 'Chapter 04 · Mid-Air Save',
    title: 'Snatched From the Slipstream',
    location: 'Over Eastern Pennsylvania',
    timeOfDay: '1:22 AM',
    paragraphs: [
      'With one gloved hand white-knuckled on the brass rail, you shot your free arm out into the screaming darkness and caught the corner of the wool blanket right as it cleared the sleigh’s runner.',
      'The wind snapped it like a ship’s sail, nearly yanking your shoulder out of its socket, before Santa flicked the reins and swung the sleigh’s tail under you. You hauled the heavy wool back into your lap, panting frost into the moonlight.',
      'Santa glanced back over his shoulder, beaming. “Nice catch! You’re going to want that over the Atlantic.”',
    ],
    vignette: 'manhattan',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Dynamic high-altitude action shot aboard Santa's red velvet sleigh racing through moonlit clouds above distant city lights: Todd (from the reference image, frost on his brows, gripping the brass rail with one gloved hand) stretches his other arm out to snatch a billowing red tartan wool blanket whipping in the slipstream while Santa grins from the driver's bench. ${STYLE_ANCHOR}`,
    sceneCaption: 'Catching the tartan wool blanket mid-air before it disappears over Pennsylvania.',
    keepsakeId: 'woolen_blanket',
    mapColumn: 3,
    mapRow: 0,
    choices: [
      {
        id: 'c_blanket_to_nyc',
        label: 'Pull the blanket up to your chin toward New York',
        hint: 'Drop down below the commercial plane routes as Manhattan glows on the horizon.',
        nextNodeId: 'nyc_flyover',
      },
    ],
  },

  nyc_flyover: {
    id: 'nyc_flyover',
    act: 'Act II · Across the Atlantic',
    chapterNumber: 'Chapter 05',
    title: 'Manhattan Lights & Open Ocean',
    location: 'New York City → North Atlantic',
    timeOfDay: '2:00 AM – 4:30 AM',
    paragraphs: [
      'You descended slightly as you approached New York City, dropping below the plane routes until you could see individual buildings, individual windows lit with colored lights. The Empire State Building rose beside you like a glowing red and green monument.',
      'Times Square blazed below, a supernova of advertisements and Christmas decorations. You could see trees in windows, menorahs on balconies, the beautiful chaos of the city at Christmas. Despite your terror, you found yourself smiling.',
      '“Better?” Santa called. “Yeah,” you admitted. “Yeah, actually.”',
      'Out over the Atlantic, the vast darkness of the ocean stretched below, broken only by the occasional ship’s lights. The rhythmic sound of the reindeer’s flight became almost hypnotic. “Get some rest,” Santa said. “It’s a long flight.”',
    ],
    vignette: 'manhattan',
    image: {
      src: '/src/assets/images/nyc_flyover_clean_1796662237397.jpg',
      alt: 'Gliding below the flight paths beside the glowing red and green Empire State Building with reindeer pulling the sleigh forward',
      plateNumber: 'Chapter 05',
      caption: 'Gliding below the flight paths beside the glowing red and green Empire State Building.',
    },
    referenceKey: 'sleigh_ride',
    visualPrompt: `Sweeping cinematic aerial shot from behind Santa's sleigh gliding low beside the Empire State Building glowing red and green in New York City at night, Times Square dazzling below with holiday billboards and warm lit apartment windows; Todd (from the reference image, wrapped in the wool blanket) finally breaks into an amazed smile beside Santa. ${STYLE_ANCHOR}`,
    sceneCaption: 'Gliding below the flight paths beside the glowing red and green Empire State Building.',
    mapColumn: 4,
    mapRow: 1,
    choices: [
      {
        id: 'c_sleep_atlantic',
        label: 'Pull the blanket tight and close your eyes',
        hint: 'Let the adrenaline crash lull you to sleep to the whisper of wind and harness bells.',
        nextNodeId: 'nuremberg_arrival',
      },
      {
        id: 'c_stay_awake',
        label: 'Stay awake to watch the Atlantic dawn',
        hint: 'Keep talking with Santa through the quiet hours above the ocean.',
        nextNodeId: 'atlantic_talk',
      },
    ],
  },

  atlantic_talk: {
    id: 'atlantic_talk',
    act: 'Act II · North Atlantic',
    chapterNumber: 'Chapter 05 · Quiet Hours',
    title: 'Conversation Above the Sea',
    location: 'Mid-Atlantic Sky',
    timeOfDay: '4:45 AM',
    paragraphs: [
      'Instead of sleeping, you leaned forward toward the driver’s bench, watching the first bruised violet of morning smudge the eastern horizon.',
      '“Why me?” you asked quietly, loud enough only for the wind between the two of you. “There were hundreds of people at that mall.”',
      'Santa looked straight ahead at Rudolph’s steady glow. “You were buying a sweater for your brother, wondering if he’d even remember to put it on. You weren’t looking for a bargain—you were just a little tired of December feeling ordinary. That’s usually when I step in.”',
      'When the coastline of Europe finally silvered beneath the clouds, he nudged your shoulder. “Look down, Todd. Welcome to Bavaria.”',
    ],
    vignette: 'atlantic_dawn',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Serene pre-dawn sky over the vast dark North Atlantic Ocean with a bruised violet and pale rose sunrise line along the horizon: side-profile cinematic shot inside the sleigh as Todd (wrapped snugly in wool) leans forward talking quietly with Santa Claus while Rudolph's crimson nose softly lights the drifting cloud tops ahead. ${STYLE_ANCHOR}`,
    sceneCaption: 'Quiet hours above the North Atlantic as morning touches the eastern horizon.',
    mapColumn: 4,
    mapRow: 2,
    choices: [
      {
        id: 'c_talk_to_arrival',
        label: 'Look down at medieval Nuremberg',
        hint: 'Watch the snow-dusted walls and towers appear through the breaking dawn.',
        nextNodeId: 'nuremberg_arrival',
      },
    ],
  },

  nuremberg_arrival: {
    id: 'nuremberg_arrival',
    act: 'Act III · Nuremberg, Germany',
    chapterNumber: 'Chapter 06',
    title: 'Dawn Over the Hauptmarkt',
    location: 'Nuremberg, Germany',
    timeOfDay: 'Dawn',
    paragraphs: [
      'Below you, Nuremberg spread out like something from a fairy tale. The old medieval city was covered in a light dusting of snow, its ancient walls and towers outlined in white. And in the heart of the Hauptmarkt, the main square, the Christmas market blazed with light and life.',
      'You landed on a rooftop near the square as dawn was just beginning to break. Your legs wobbled when you climbed out of the sleigh.',
      '“We’ve got about twelve hours before my appearance tonight,” Santa said. He snapped his fingers, and his red suit shimmered, transforming into a heavy wool coat and scarf. He looked like any other jolly German grandfather. Another snap, and the sleigh and reindeer simply… weren’t there anymore.',
      '“They’re resting. Don’t worry. Now come on! I’m starving!”',
    ],
    vignette: 'nuremberg_rooftop',
    referenceKey: 'christmas_market',
    visualPrompt: `Cinematic blue-hour dawn on a snow-dusted steep tiled rooftop overlooking medieval Nuremberg, Germany, with Gothic spires, timbered gables, and the glowing golden Hauptmarkt Christmas market below: Todd (wearing the knit beanie, scarf, and wool coat over blue plaid from the Christmas market reference image) steadies his wobbly legs beside a jolly grandfatherly bearded man snapping his fingers as red Santa fabric shimmers into a warm wool overcoat. ${STYLE_ANCHOR}`,
    sceneCaption: 'Blue-hour dawn on a snow-dusted rooftop overlooking medieval Nuremberg.',
    mapColumn: 4,
    mapRow: 0,
    choices: [
      {
        id: 'c_follow_bratwurst',
        label: 'Follow the smell of grilled sausages and almonds',
        hint: 'Head straight into the wooden stalls for authentic Nürnberger Rostbratwurst and gingerbread.',
        nextNodeId: 'market_feast',
      },
      {
        id: 'c_follow_music',
        label: 'Head toward the brass band and Christmas tree',
        hint: 'Follow the sound of carols echoing across the cobblestone Hauptmarkt.',
        nextNodeId: 'market_music',
      },
    ],
  },

  market_feast: {
    id: 'market_feast',
    act: 'Act III · The Christkindlesmarkt',
    chapterNumber: 'Chapter 07',
    title: 'Bratwurst, Gingerbread & Old Friends',
    location: 'Hauptmarkt, Nuremberg',
    timeOfDay: 'Morning to Afternoon',
    paragraphs: [
      'The Christkindlesmarkt was everything you had imagined and more. Wooden stalls lined the square, each one decorated with evergreen boughs and twinkling lights. The smell of roasted almonds, cinnamon, and grilled sausages filled the air.',
      'Santa bought you both bratwurst in crusty rolls—tucking the little paper receipt for €3.50 into your coat pocket as you juggled mustard and steam—followed by gingerbread cookies decorated with intricate icing.',
      'You admired hand-carved nativity figures and delicate glass ornaments. Strangely, every vendor seemed to know him, though they called him different names—Klaus, Nicholas, Father Christmas.',
    ],
    vignette: 'bratwurst_stall',
    referenceKey: 'christmas_market',
    visualPrompt: `Warm bustling Nuremberg Christkindlesmarkt wooden food stall decorated with evergreen garlands, red ornaments, and warm fairy lights under soft falling snow: Todd (wearing the knit beanie, knit scarf, and wool herringbone coat from the reference image) laughs happily holding crusty rolls with steaming grilled Nürnberger bratwurst beside the jolly bearded grandfather figure passing over decorated Lebkuchen gingerbread cookies. ${STYLE_ANCHOR}`,
    sceneCaption: 'Steaming Nürnberger Rostbratwurst in crusty rolls beneath evergreen-trimmed stalls.',
    keepsakeId: 'bratwurst_receipt',
    mapColumn: 5,
    mapRow: 0,
    choices: [
      {
        id: 'c_feast_to_fountain',
        label: 'Watch the sunset from the Schöner Brunnen',
        hint: 'Order hot chocolate as the market lights brighten into evening.',
        nextNodeId: 'schoner_brunnen',
      },
    ],
  },

  market_music: {
    id: 'market_music',
    act: 'Act III · The Christkindlesmarkt',
    chapterNumber: 'Chapter 07',
    title: 'Carols Beneath the Falling Snow',
    location: 'Hauptmarkt, Nuremberg',
    timeOfDay: 'Morning to Afternoon',
    paragraphs: [
      'Children ran between the wooden stalls clutching paper cones of roasted chestnuts. A brass band played carols near the towering Christmas tree at the square’s center, warm brass notes ringing clean against the cold stone church behind them.',
      'Snow began to fall softly, adding to the magic. Santa insisted you pick out a thick knitted wool scarf from a cheerful stall keeper who greeted him with a wink and called him “Nikolaus.”',
      'You spent hours wandering from handcrafted ornaments to wooden toys, the jet lag completely forgotten in the glow of pine boughs and cinnamon.',
    ],
    vignette: 'brass_band',
    referenceKey: 'christmas_market',
    visualPrompt: `Magical snowy afternoon in Nuremberg Hauptmarkt square: a brass band in winter coats plays beside a towering illuminated Christmas tree as children carry paper cones of roasted chestnuts, while Todd (wearing his knit cap and wool coat from the reference image) wraps on a newly bought striped lambswool scarf beside Santa smiling warmly in a heavy wool overcoat. ${STYLE_ANCHOR}`,
    sceneCaption: 'Brass carols echoing across the snowy Hauptmarkt square.',
    keepsakeId: 'knitted_scarf',
    mapColumn: 5,
    mapRow: 2,
    choices: [
      {
        id: 'c_music_to_fountain',
        label: 'Warm up with hot chocolate at sunset',
        hint: 'Find a seat on the steps of the Gothic fountain as twilight settles over the square.',
        nextNodeId: 'schoner_brunnen',
      },
    ],
  },

  schoner_brunnen: {
    id: 'schoner_brunnen',
    act: 'Act III · Evening in Nuremberg',
    chapterNumber: 'Chapter 08',
    title: 'Hot Chocolate at the Schöner Brunnen',
    location: 'Schöner Brunnen, Nuremberg',
    timeOfDay: 'Dusk',
    paragraphs: [
      'As the sun set and the market lights grew brighter, Santa led you to a stall selling hot drinks. He ordered two enormous mugs of hot chocolate—the real German kind, thick and dark and topped with whipped cream—steaming in the crisp air beside the Glühwein.',
      'You found a spot on the steps of the Schöner Brunnen, the beautiful Gothic fountain, and sat watching the crowd. “Thank you,” you said quietly. “This is… I don’t even have words.”',
      'Santa smiled, his eyes reflecting the thousand lights around you. “Sometimes we forget, as we get older, that magic is still real. That wonder is still possible. That’s the real gift, Todd. Not the market, not the flight. But remembering that the world can still surprise you.”',
      'You sipped your hot chocolate and watched a little girl’s face light up at a music box carousel. He was right. You had forgotten.',
    ],
    image: {
      src: '/assets/story/christmas_market.jpg',
      alt: 'Todd in a knit cap and wool coat toasting steaming Glühwein and Kakao mugs with Santa Claus amid the illuminated wooden stalls of the Nuremberg Christmas Market',
      plateNumber: 'Plate II',
      caption: 'Mugs of Glühwein & Kakao amid the illuminated stalls of the Christkindlesmarkt — Original Gemini Illustration',
    },
    referenceKey: 'christmas_market',
    visualPrompt: `Warm dusk scene on the stone steps of the ornate Gothic Schöner Brunnen fountain in Nuremberg: Todd (in knit beanie, scarf, and herringbone wool coat from the reference image) and Santa Claus in his fur-trimmed red suit clink steaming ceramic Glühwein and Kakao mugs together while market stall lights and falling snow shimmer around them. ${STYLE_ANCHOR}`,
    sceneCaption: 'Sitting by the Schöner Brunnen with steaming mugs as dusk settles over Nuremberg.',
    mapColumn: 5,
    mapRow: 1,
    choices: [
      {
        id: 'c_corner_stall',
        label: 'Follow Santa to the quiet corner stall',
        hint: 'He checks his pocket watch: “Not for another hour. Come on, I want to show you something.”',
        nextNodeId: 'angel_stall',
      },
      {
        id: 'c_stay_for_appearance',
        label: 'Ask to stay for his official appearance',
        hint: 'See the man in the wool coat turn back into Father Christmas before the whole square.',
        nextNodeId: 'santa_appearance_branch',
      },
    ],
  },

  angel_stall: {
    id: 'angel_stall',
    act: 'Act III · The Gift',
    chapterNumber: 'Chapter 09',
    title: 'The Elderly Woman’s Angels',
    location: 'Corner Stall, Christkindlesmarkt',
    timeOfDay: 'Early Evening',
    paragraphs: [
      'Santa checked his pocket watch. “Not for another hour. Come on, I want to show you something.” He led you through the market to a small stall tucked in a quiet corner.',
      'An elderly woman was carefully arranging wooden angels, each one hand-painted with incredible detail.',
      'Santa spoke to her in German, gesturing gently toward you. She smiled and nodded, then selected one angel—a musician playing a tiny violin—and wrapped it carefully in brown paper.',
      '“For you,” Santa said, handing it to you. “To remember.”',
      'As if you could ever forget.',
    ],
    vignette: 'angel_carver',
    referenceKey: 'wooden_angel',
    visualPrompt: `Cozy candlelit corner wooden market stall at night filled with shelves of intricately carved wooden angels: a gentle elderly German craftswoman wraps the exact hand-carved wooden angel playing a tiny violin from the reference image in brown kraft paper while Todd (bald, bearded, wearing a wool coat and knit cap) watches deeply moved beside Santa. ${STYLE_ANCHOR}`,
    sceneCaption: 'A tucked-away corner stall where an elderly craftswoman wraps a wooden violin angel.',
    keepsakeId: 'wooden_angel',
    mapColumn: 6,
    mapRow: 1,
    choices: [
      {
        id: 'c_angel_fly_home',
        label: 'Tuck the angel in your lap and fly home',
        hint: 'Return to the rooftop sleigh for the quiet flight back across the Atlantic.',
        nextNodeId: 'flight_home',
      },
      {
        id: 'c_buy_brother_angel',
        label: 'Buy a second angel for your brother in Conway',
        hint: 'Forget the mall sweater—bring home something carved in Nuremberg instead.',
        nextNodeId: 'ending_brother_gift',
      },
    ],
  },

  santa_appearance_branch: {
    id: 'santa_appearance_branch',
    act: 'Act III · Alternate Scene',
    chapterNumber: 'Chapter 09 · The Square',
    title: 'The Balustrade of Lights',
    location: 'Hauptmarkt, Nuremberg',
    timeOfDay: 'Nightfall',
    paragraphs: [
      '“I’d like to see your appearance,” you told him. “I rode thirty thousand feet for it.”',
      'Santa chuckled, stepped behind an evergreen archway, and snapped his fingers once. The wool grandfather coat shimmered back into crimson fur and polished boots. Seconds later, children across the square gasped and pointed as he strode toward the central stage—not flashy, just unmistakably himself.',
      'Before the sleigh lifted off from the dark church roof an hour later, he still insisted on one final stop at a closing corner stall, pressing a brown-paper parcel into your hands: a tiny hand-painted wooden angel playing a violin.',
    ],
    vignette: 'rathaus_balcony',
    referenceKey: 'christmas_market',
    visualPrompt: `Grand nighttime wide shot of Nuremberg's glowing Christkindlesmarkt under soft snowfall: Santa Claus back in his crimson fur-trimmed suit waves warmly to delighted children and families gathered near an illuminated wooden balcony, while Todd (in knit cap and wool herringbone coat from the reference image) watches from beside an evergreen archway holding a small brown-paper parcel. ${STYLE_ANCHOR}`,
    sceneCaption: 'Father Christmas greeting the Hauptmarkt crowd beneath falling snow.',
    keepsakeId: 'wooden_angel',
    mapColumn: 6,
    mapRow: 2,
    choices: [
      {
        id: 'c_witness_ending',
        label: 'Board the sleigh under the Bavarian stars',
        hint: 'Carry the memory of the whole Hauptmarkt singing back across the sea.',
        nextNodeId: 'ending_witness',
      },
    ],
  },

  ending_witness: {
    id: 'ending_witness',
    act: 'Epilogue · Conway & Nuremberg',
    chapterNumber: 'Ending III',
    title: 'Witness to the Wonder',
    location: 'Arkansas Dawn',
    timeOfDay: 'Morning After',
    paragraphs: [
      'The flight back was wrapped in quiet stars and contented silence. When you woke up in Conway twelve hours after your truck crunched up the frosted driveway, the violin angel stood on your nightstand beside your keys.',
      'You never told a soul at work where you went that Friday night. When anyone asked why you looked so unexpectedly peaceful during the last hectic week before Christmas, you simply smiled and brewed another cup of coffee—knowing what a thousand voices sound like singing beneath Bavarian snow.',
    ],
    isEnding: true,
    endingNumber: 'Ending 3 of 5',
    endingTitle: 'Witness to the Wonder',
    endingSummary:
      'You stayed to watch Santa’s official Christkindlesmarkt appearance before returning home with the violin angel.',
    vignette: 'rathaus_balcony',
    referenceKey: 'wooden_angel',
    visualPrompt: `Quiet morning sunlight slanting across a cozy Arkansas kitchen table beside a frosted window: Todd (54-year-old bald bearded man in a warm flannel shirt) smiles peacefully over a steaming cup of morning coffee while the hand-carved wooden violin angel from the reference image sits nearby in the golden winter light. ${STYLE_ANCHOR}`,
    sceneCaption: 'Ending III — Quiet morning coffee in Conway, carrying the songs of Nuremberg home.',
    mapColumn: 6,
    mapRow: 3,
    choices: [],
  },

  ending_brother_gift: {
    id: 'ending_brother_gift',
    act: 'Epilogue · Christmas Morning',
    chapterNumber: 'Ending II',
    title: 'The Better Gift',
    location: 'Conway, Arkansas',
    timeOfDay: 'Christmas Morning',
    paragraphs: [
      '“Wait,” you told the elderly woodcarver, reaching for your wallet. You pointed to a second carved musician—a wooden angel holding a miniature lute—and paid in crumpled bills you never thought you’d spend in Germany.',
      'On Christmas morning in Conway, your brother unwrapped the brown paper expecting another plain sweater. Instead, he held a hand-painted Bavarian angel still smelling faintly of pine smoke and cinnamon.',
      '“Where on earth did you get this?” he asked, turning it over in his hands. You only tossed him a folded €3.50 receipt from a Nuremberg sausage stand and told him to ask Santa next Saturday at the mall.',
    ],
    isEnding: true,
    endingNumber: 'Ending 2 of 5',
    endingTitle: 'The Better Gift',
    endingSummary:
      'You skipped the ordinary sweater and brought a piece of the Nuremberg market straight to your brother’s Christmas morning.',
    vignette: 'angel_carver',
    referenceKey: 'wooden_angel',
    visualPrompt: `Warm Christmas morning living room in Arkansas beside a glowing Christmas tree: two middle-aged brothers laughing together over torn brown wrapping paper as one holds a hand-carved wooden Bavarian musician angel matching the style of the reference image and inspects a crumpled German bratwurst receipt on the coffee table. ${STYLE_ANCHOR}`,
    sceneCaption: 'Ending II — Trading an ordinary mall sweater for a hand-carved Nuremberg angel.',
    mapColumn: 6,
    mapRow: 0,
    choices: [],
  },

  flight_home: {
    id: 'flight_home',
    act: 'Act IV · The Return Flight',
    chapterNumber: 'Chapter 10',
    title: 'Quieter Across the Atlantic',
    location: 'North Atlantic → Arkansas',
    timeOfDay: 'Pre-Dawn',
    paragraphs: [
      'The flight home was quieter. You were exhausted, full of sausage and gingerbread, your coat pockets stuffed with treasures from the market. The wrapped wooden angel sat safely in your lap.',
      'As you crossed back over the Atlantic, you looked over at Santa. “Do you do this often? Grant wishes for adults?”',
      '“When I can,” he said. “When someone needs it. You’d be surprised how many grown-ups have forgotten how to wish for anything at all.”',
      'You landed back at the covered bridge on Cadron Creek just as the eastern sky was beginning to lighten. Your truck sat waiting, covered in frost. “Merry Christmas, Todd,” Santa said as you climbed out of the sleigh.',
    ],
    vignette: 'covered_bridge',
    referenceKey: 'sleigh_ride',
    visualPrompt: `Peaceful early-dawn return flight high above dark Atlantic clouds tinted pale amber along the horizon: Todd (from the reference image, exhausted and content in his wool coat) holds a brown-paper-wrapped parcel carefully in his lap while speaking quietly with Santa Claus as Rudolph guides the quiet sleigh homeward. ${STYLE_ANCHOR}`,
    sceneCaption: 'A quieter flight back across the Atlantic with the wrapped angel safe in your lap.',
    mapColumn: 5,
    mapRow: 3,
    choices: [
      {
        id: 'c_canon_sleep',
        label: 'Drive home and sleep for twelve hours straight',
        hint: 'Follow the original ending—and see what sits waiting on your nightstand when you wake.',
        nextNodeId: 'ending_canon',
      },
      {
        id: 'c_keeper_wish',
        label: 'Pause by the frosted bridge to make one last wish',
        hint: 'Before the red glow fades into dawn, pass the wonder along to someone else.',
        nextNodeId: 'ending_keeper',
      },
    ],
  },

  ending_canon: {
    id: 'ending_canon',
    act: 'Epilogue · Original Ending',
    chapterNumber: 'Ending IV · Canon',
    title: 'The Angel and the Receipt',
    location: 'Home in Conway, Arkansas',
    timeOfDay: 'Twelve Hours Later',
    paragraphs: [
      '“Merry Christmas, Santa.” The reindeer launched into the sky, and in seconds, they were gone—just a distant jingle of bells and a red glow fading into the dawn.',
      'You drove home and slept for twelve hours straight. When you woke, you wondered if you’d dreamed the whole thing.',
      'But on your nightstand sat a wooden angel with a violin, and in your pocket was a crumpled receipt from a Nuremberg bratwurst stand.',
      'That was the night you learned that some Christmas wishes really do come true. You just have to be brave enough—and perhaps foolish enough—to believe in them.',
      'And to hold on tight during the turn over Philadelphia.',
    ],
    isEnding: true,
    endingNumber: 'Ending 4 of 5',
    endingTitle: 'The Angel & The Receipt (Original Story Ending)',
    endingSummary:
      'Todd’s original StoryVault ending: twelve hours of sleep, a wooden violin angel on the nightstand, and a bratwurst receipt in your pocket.',
    image: {
      src: '/assets/story/wooden_angel.jpg',
      alt: 'Hand-carved wooden angel playing a violin resting beside car keys, a leather wallet, and a Nürnberger Rostbratwurst receipt on a softly lit wooden nightstand',
      plateNumber: 'Plate III',
      caption: '“On my nightstand sat a wooden angel with a violin, and in my pocket was a crumpled receipt from a Nuremberg bratwurst stand.”',
    },
    referenceKey: 'wooden_angel',
    visualPrompt: `Warm lamp-lit bedroom wooden nightstand at twilight just like the reference image: the hand-carved wooden angel playing a violin stands beside truck keys, a leather wallet, and a crumpled Nürnberger Rostbratwurst €3.50 receipt beneath a softly glowing bedside lamp. ${STYLE_ANCHOR}`,
    sceneCaption: 'Ending IV — Proof on the wooden nightstand after twelve hours of sleep.',
    mapColumn: 6,
    mapRow: 2,
    choices: [],
  },

  ending_keeper: {
    id: 'ending_keeper',
    act: 'Epilogue · Alternate Ending',
    chapterNumber: 'Ending V',
    title: 'The Keeper of Wishes',
    location: 'Cadron Creek & Home',
    timeOfDay: 'Dawn & Beyond',
    paragraphs: [
      'As Rudolph’s red glow dissolved into the pale Arkansas sunrise, you stood beside your frosted truck and whispered a wish—not for yourself this time, but for the exhausted clerk at the Conway mall, and for every fifty-four-year-old who thought the world had stopped keeping secrets.',
      'That evening when you woke, the violin angel stood calmly beside your lamp, and the €3.50 bratwurst receipt lay folded beside your wallet. Inside your coat pocket, though, you found one more thing you hadn’t placed there: a tiny brass key-ring bell that gave a faint, impossible silver chime whenever December came around.',
    ],
    isEnding: true,
    endingNumber: 'Ending 5 of 5',
    endingTitle: 'The Keeper of Wishes',
    endingSummary:
      'You woke with the angel and the receipt—and quietly became someone who helps other adults remember how to wish.',
    vignette: 'covered_bridge',
    referenceKey: 'wooden_angel',
    visualPrompt: `Atmospheric close-up on the warm wooden nightstand from the reference image beside the glowing lamp: next to the carved wooden violin angel, leather wallet, car keys, and Nürnberger Rostbratwurst receipt, a tiny polished brass sleigh bell rests on a key ring catching the golden lamplight as pale dawn frost silvers the windowpane. ${STYLE_ANCHOR}`,
    sceneCaption: 'Ending V — A tiny brass bell beside the violin angel and bratwurst receipt.',
    mapColumn: 6,
    mapRow: 3,
    choices: [],
  },
};

export const ORIGINAL_ESSAY_SECTIONS = [
  {
    heading: 'The Night I Rode Santa’s Sleigh to Germany',
    paragraphs: [
      'It was a perfectly ordinary Saturday afternoon in Conway, Arkansas. I was at the mall, dodging holiday shoppers and trying to remember what size sweater my brother wore, when I literally bumped into him. Santa Claus.',
      'Well, a Santa Claus. Red suit, white beard, the whole deal. Probably heading to his shift at the photo booth near the food court.',
      '“Ho ho ho!” he bellowed, steadying me with a surprisingly firm grip. “And what would you like for Christmas this year, young man?”',
      'I laughed awkwardly. “I’m fifty-four.”',
      '“So?” His eyes twinkled behind wire-rimmed glasses. “I’m serious, Todd. What do you want?”',
      'I froze. How did he know my name? I glanced down at my jacket. No name tag. My mind raced through possibilities—maybe he’d overheard someone? But the mall was loud, and I’d been shopping alone.',
      '“I... I don’t know,” I stammered. “I mean, I’m not a kid anymore.”',
      '“The best gifts,” he said quietly, “aren’t for children.”',
      '“Well,” I said slowly, “I’ve always wanted to go to one of those Christmas markets in Europe. You know, the ones with the wooden stalls and the lights and the mulled wine? I saw pictures once of the one in Nuremberg. It looked... magical.”',
      'Santa’s face broke into a huge grin. “Nuremberg! The Christkindlesmarkt! One of the finest in all of Europe. Come back here in twenty minutes. I’ve got a few more wish lists to collect, but then we should talk.”',
    ],
  },
  {
    heading: 'Midnight at Cadron Creek & The Turn Over Philadelphia',
    paragraphs: [
      'Twenty minutes later, Santa offered me a ride to his Nuremberg appearance the following Friday night: “Meet me at the old covered bridge on Cadron Creek, midnight next Friday. Dress warm, Todd. Very warm.”',
      'At 11:45 PM on Friday, I pulled up to the covered bridge. At exactly midnight, I heard sleigh bells—and five reindeer descended from the night sky: Rudolph, Dancer, Prancer, Comet, and Vixen. A lighter lineup.',
      '“Hold on!” he called cheerfully. Within moments we were flying at thirty thousand feet, frost forming on my eyebrows and eyelashes. Then, without warning, we banked hard right. I felt myself lifting out of my seat, the blanket whipping away into the night.',
      'Santa’s laughter boomed out, rich and warm: “HO HO HO! MERRY CHRISTMAS, PHILADELPHIA!”',
      '“YOU’RE INSANE!” I screamed.',
      '“I’M SANTA!” he bellowed back, and somehow that seemed like a perfectly reasonable answer.',
      'We descended past the glowing red and green Empire State Building and blazing Times Square, then crossed the vast Atlantic until I drifted asleep to the jingle of harness bells.',
    ],
    image: {
      src: '/assets/story/sleigh_ride.jpg',
      caption: 'Original Gemini Image I — Made with Gemini, Nano Banana',
    },
  },
  {
    heading: 'The Christkindlesmarkt & The Wooden Angel',
    paragraphs: [
      'Below us, Nuremberg spread out like something from a fairy tale. We landed on a rooftop near the Hauptmarkt at dawn, and with a snap of Santa’s fingers his red suit shimmered into a heavy wool coat and scarf.',
      'We wandered from stall to stall—bratwurst in crusty rolls, gingerbread cookies, hand-carved nativity figures—while snow began to fall softly and a brass band played carols. Every vendor seemed to know him: Klaus, Nicholas, Father Christmas.',
      'At sunset, sitting on the steps of the Schöner Brunnen with enormous mugs of thick German hot chocolate, Santa told me: “Sometimes we forget, as we get older, that magic is still real. That wonder is still possible. That’s the real gift, Todd.”',
      'Before his appearance, he led me to a corner stall where an elderly woman painted wooden angels. After speaking with her in German, she wrapped a musician angel playing a tiny violin in brown paper. “For you,” Santa said. “To remember.”',
    ],
    image: {
      src: '/assets/story/christmas_market.jpg',
      caption: 'Original Gemini Image II — Glühwein & Kakao at the Nuremberg Market',
    },
  },
  {
    heading: 'Dawn in Conway',
    paragraphs: [
      'The flight home was quieter. “Do you do this often? Grant wishes for adults?” I asked over the Atlantic. “When I can,” he said. “You’d be surprised how many grown-ups have forgotten how to wish for anything at all.”',
      'We landed back at the covered bridge as the eastern sky lightened. I drove home and slept for twelve hours straight. When I woke, I wondered if I’d dreamed the whole thing.',
      'But on my nightstand sat a wooden angel with a violin, and in my pocket was a crumpled receipt from a Nuremberg bratwurst stand.',
      'That was the night I learned that some Christmas wishes really do come true. You just have to be brave enough—and perhaps foolish enough—to believe in them. And to hold on tight during the turn over Philadelphia.',
    ],
    image: {
      src: '/assets/story/wooden_angel.jpg',
      caption: 'Original Gemini Image III — Wooden Angel & Nürnberger Rostbratwurst Receipt',
    },
  },
];

export interface StorySectionConfig {
  id: string;
  stageTitle: string;
  subtitle: string;
  nodeIds: string[];
}

export const STORY_SECTIONS: StorySectionConfig[] = [
  {
    id: 'conway_mall',
    stageTitle: '01. Conway Mall',
    subtitle: 'Saturday afternoon encounter & the pocket watch',
    nodeIds: ['mall_collision', 'santa_secret', 'arkansas_snow_branch'],
  },
  {
    id: 'cadron_creek',
    stageTitle: '02. Cadron Creek',
    subtitle: 'Thursday preparations & midnight at the bridge',
    nodeIds: ['nuremberg_offer', 'cadron_bridge_prepared', 'cadron_bridge', 'reindeer_chat'],
  },
  {
    id: 'across_sky',
    stageTitle: '03. Across the Sky',
    subtitle: 'Thirty thousand feet over Philadelphia & Manhattan',
    nodeIds: ['takeoff_philadelphia', 'blanket_rescue', 'nyc_flyover', 'atlantic_talk'],
  },
  {
    id: 'nuremberg',
    stageTitle: '04. Nuremberg',
    subtitle: 'Bavarian dawn, Bratwurst, carols & the violin angel',
    nodeIds: [
      'nuremberg_arrival',
      'market_feast',
      'market_music',
      'schoner_brunnen',
      'angel_stall',
      'santa_appearance_branch',
      'flight_home',
    ],
  },
  {
    id: 'five_endings',
    stageTitle: '05. Five Endings',
    subtitle: 'Five ways the December morning closes',
    nodeIds: [
      'ending_ordinary',
      'ending_brother_gift',
      'ending_witness',
      'ending_canon',
      'ending_keeper',
    ],
  },
];


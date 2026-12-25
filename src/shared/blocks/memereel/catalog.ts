import { z } from 'zod';

import type { TemplateDef } from '@/shared/blocks/reference-studio/templates';

export const categories = [
  'pets',
  'cinematic',
  'comedy',
  'style',
  'dance',
  'holiday',
] as const;
type Category = (typeof categories)[number];

// Upload-order rule: entries are appended here in the order they ship, so the
// last entry is the newest upload. The template library lists newest first by
// reversing this array; never reorder existing entries, only append.
const templates = [
  {
    id: 'never-let-her-pay',
    category: 'comedy',
    duration: 11,
    aspectRatio: '9:16',
    prompt:
      'Cast the uploaded subject as a date who will never let their partner pay. Follow them through a cozy restaurant as they rush to intercept the bill in increasingly dramatic ways.',
  },
  {
    id: 'ba-ba-ba-dance',
    category: 'dance',
    duration: 30,
    aspectRatio: '9:16',
    prompt:
      'Recreate the viral Ba Ba Ba dance with the uploaded subject in a modern library. Match the bouncy footwork, finger points and arm swings of the reference in a single handheld shot.',
  },
  {
    id: 'aura-farming',
    category: 'dance',
    duration: 10,
    aspectRatio: '9:16',
    prompt:
      'Place the uploaded subject on the bow of a racing dragon boat. They dance calmly with smooth arm waves while the rowers paddle behind them on bright open water.',
  },
  {
    id: 'gta-6-jet-ski-dog',
    category: 'pets',
    duration: 8,
    aspectRatio: '9:16',
    prompt:
      'Render the uploaded subject in a GTA 6 game-art style, riding a jet ski along a sunny Miami coastline with a dog in goggles on board. Spray and skyline glide past.',
  },
  {
    id: 'santa-nice-list',
    category: 'holiday',
    duration: 9,
    aspectRatio: '9:16',
    prompt:
      'Show Santa Claus holding a glowing snow globe in a festive room. Zoom into the globe to reveal the uploaded subject inside, smiling as the snow swirls around them.',
  },
  {
    id: 'flower-bouquet-with-face',
    category: 'comedy',
    duration: 15,
    aspectRatio: '9:16',
    prompt:
      "Make a wrapped flower bouquet where each blossom is the uploaded subject's face. The faces turn, blink and smile at the camera against a soft pink backdrop.",
  },
  {
    id: 'grandpa-handles-dinner',
    category: 'comedy',
    duration: 10,
    aspectRatio: '9:16',
    prompt:
      'Cast the uploaded subject as a buff grandpa in a modern kitchen who proudly handles dinner by slapping a giant whole fish onto the counter. Keep the caption-style POV framing.',
  },
  {
    id: 'first-time-fancy-cafe',
    category: 'comedy',
    duration: 15,
    aspectRatio: '9:16',
    prompt:
      'Put the uploaded subject in a minimalist concrete cafe, awkwardly perched on a tiny wall seat with a coffee while a stylish guest sits nearby. Keep the deadpan POV humor.',
  },
  {
    id: 'hotel-lobby',
    category: 'style',
    duration: 10,
    aspectRatio: '16:9',
    prompt:
      'Put the uploaded subject in a black leather outfit with sunglasses on a bold orange set with a hanging studio microphone. They trade lines with a partner in a stylish duet.',
  },
  {
    id: '365-elevator-trend',
    category: 'cinematic',
    duration: 14,
    aspectRatio: '16:9',
    prompt:
      'Place the uploaded subject in a dim steel elevator beside another passenger. Recreate the 365 elevator trend with subtle glances and a then-vs-now reveal under cool fluorescent light.',
  },
  {
    id: 'twilight-baseball-scene',
    category: 'cinematic',
    duration: 15,
    aspectRatio: '16:9',
    prompt:
      'Put the uploaded subject in vintage baseball gear on a misty field at dusk under a blue-green film grade. Recreate the playful swagger of the famous twilight baseball scene.',
  },
  {
    id: 'sasha-la-catrina',
    category: 'style',
    duration: 10,
    aspectRatio: '9:16',
    prompt:
      'Show the uploaded subject covering their face in front of a marigold altar. They lower their hands to reveal full Catrina sugar-skull makeup, a top hat and a bow tie.',
  },
  {
    id: 'dance-with-santa',
    category: 'holiday',
    duration: 15,
    aspectRatio: '9:16',
    prompt:
      'Place the uploaded subject in an elegant outfit next to Santa Claus in front of a decorated Christmas tree. They dance a playful routine together on a red carpet.',
  },
  {
    id: 'bicep-heart',
    category: 'comedy',
    duration: 7,
    aspectRatio: '9:16',
    prompt:
      'Show the uploaded subject against a clean grey studio wall. They flex one bicep, then the other, and bring both arms together overhead into a heart shape.',
  },
  {
    id: 'gta-6-style',
    category: 'cinematic',
    duration: 12,
    aspectRatio: '9:16',
    prompt:
      'Render the uploaded subject in a GTA 6 trailer art style. Cut between a convertible at sunset, a speedboat through the swamp and a rooftop with a helicopter overhead.',
  },
  {
    id: 'hand-of-god',
    category: 'cinematic',
    duration: 10,
    aspectRatio: '9:16',
    prompt:
      'Place the uploaded subject on a seaside path. Giant golden hands descend from glowing clouds, transform their outfit into a flowing white gown and lift them into the air.',
  },
  {
    id: 'tiktok-dance',
    category: 'dance',
    duration: 11,
    aspectRatio: '9:16',
    prompt:
      'Put the uploaded subject in a pastel suit in a mirrored dance studio. They perform the trending TikTok dance routine with sharp, playful moves.',
  },
  {
    id: 'vossi-bop-dance',
    category: 'dance',
    duration: 9,
    aspectRatio: '9:16',
    prompt:
      'Show the uploaded subject in a white shirt and striped tie on a city bridge at golden hour. They do the Vossi Bop dance with loose shoulders and a confident grin.',
  },
  {
    id: 'pimpwalk-entrance',
    category: 'comedy',
    duration: 15,
    aspectRatio: '9:16',
    // The rooftop sample is 15 seconds; the dialog offers exactly that length.
    fixedDuration: true,
    prompt:
      'Use the reference video for the person\'s motion, the camera, the rooftop layout, the crowd atmosphere and the audio, and keep all of that unchanged. Only replace the person in the reference video with the person in the reference photo: replace the lead who walks out of the door with the person in reference photo 1, in every shot the lead appears. If a photo slot is empty, keep the original face from the reference video. The friends clapping on both sides keep their original faces. The lead keeps the exact facial features, hairstyle and clothing from the photo, and wears the clothes from their own photo. Keep the red card and black phone from the reference. Everything else stays unchanged.',
  },
  {
    id: 'wassup-in-a-minute',
    category: 'style',
    duration: 7,
    aspectRatio: '9:16',
    prompt:
      'Transform the uploaded subject into a stylish anime character in a puffer jacket on a clean white background. They bob to the beat while fanning a stack of cash.',
  },
  {
    id: 'alors-on-danse',
    category: 'dance',
    duration: 30,
    aspectRatio: '16:9',
    prompt:
      'Cast the uploaded subject in a bright white studio next to a laptop and keyboard. When the beat drops they jump into the Alors On Danse groove with the people around them.',
  },
  {
    id: 'bby-wow-dance',
    category: 'dance',
    duration: 7,
    aspectRatio: '9:16',
    prompt:
      'Put the uploaded subject on a crowded party dance floor under pink and magenta lights. They perform the bby wow dance moves straight to camera as guests dance behind them.',
  },
  {
    id: 'bulin-47',
    category: 'dance',
    duration: 15,
    aspectRatio: '9:16',
    prompt:
      'Place the uploaded subject in a packed nightclub under deep red lights. Phones are up as they hype the crowd and dance to the Bulin 47 beat in a handheld shot.',
  },
  {
    id: 'burning-bridges',
    category: 'comedy',
    duration: 8,
    aspectRatio: '16:9',
    prompt:
      'Cast the uploaded subject as the boss leading an office party sing-along in a hotel ballroom. Coworkers in suits clap and sway around them as they raise a mug and toast.',
  },
  {
    id: 'charlie-brown-christmas',
    category: 'holiday',
    duration: 8,
    aspectRatio: '9:16',
    prompt:
      'Start with a selfie of the uploaded subject, then transform them into a classic hand-drawn holiday cartoon standing on a red doghouse roof in a snowy winter scene.',
  },
  {
    id: 'gangstas-paradise',
    category: 'cinematic',
    duration: 30,
    aspectRatio: '16:9',
    prompt:
      'Cast the uploaded subject in a long black cloak singing into a microphone in a dark gothic castle hall. A choir of hooded figures stands behind them in cold blue light.',
  },
  {
    id: 'give-it-all',
    category: 'cinematic',
    duration: 15,
    aspectRatio: '9:16',
    prompt:
      'Put the uploaded subject at a vintage microphone outside a neon-lit theater at night. They sing with full emotion while a crowd gathers and cheers around them.',
  },
  {
    id: 'gta-5-goodbye',
    category: 'cinematic',
    duration: 31,
    aspectRatio: '9:16',
    prompt:
      'Render the uploaded subject in GTA 5 game-cinematic style. Open on a phone in hand, then cut to a golden-hour farewell with friends on a palm-lined Los Santos street.',
  },
  {
    id: 'hit-the-road-dude',
    category: 'comedy',
    duration: 12,
    aspectRatio: '9:16',
    prompt:
      'Cast the uploaded subject leaning out of a white pickup truck window. They react with exaggerated outrage and shout the hit the road line straight at the camera.',
  },
  {
    id: 'huss-huss-huss',
    category: 'dance',
    duration: 18,
    aspectRatio: '9:16',
    prompt:
      'Show the uploaded subject in a cozy living room dancing beside a friend. They jump high, spin and clap in sync with the Huss Huss Huss routine.',
  },
  {
    id: 'nostalgia',
    category: 'comedy',
    duration: 9,
    aspectRatio: '9:16',
    prompt:
      'Cast the uploaded subject as the lead of a retro chocolate bar TV commercial. They bite into the bar with exaggerated delight as playful ad graphics pop on screen.',
  },
  {
    id: 'ozil-goal',
    category: 'cinematic',
    duration: 14,
    aspectRatio: '9:16',
    prompt:
      'Put the uploaded subject in a football kit on a floodlit pitch. They dribble past a diving goalkeeper and calmly roll the ball into the net in a single tracking shot.',
  },
  {
    id: 'pedra-do-sal',
    category: 'dance',
    duration: 15,
    aspectRatio: '9:16',
    prompt:
      'Place the uploaded subject in the middle of a packed night street party in Rio under bright lights. They dance and wave to the camera as the crowd moves around them.',
  },
  {
    id: 'tiny-desk-outstanding',
    category: 'comedy',
    duration: 15,
    aspectRatio: '1:1',
    prompt:
      'Cast the uploaded subject in sunglasses and a beanie at a cluttered Tiny Desk office set. They lean in to the camera with a delighted, knowing reaction.',
  },
  {
    id: 'window-peeper',
    category: 'comedy',
    duration: 15,
    aspectRatio: '9:16',
    prompt:
      'Frame the uploaded subject through a restaurant window at night, eating alone. They slowly notice the camera watching, freeze, then react to being caught.',
  },
  {
    id: 'shake-it-off-dance',
    category: 'dance',
    duration: 13,
    aspectRatio: '9:16',
    prompt:
      'Place the uploaded subject in the front position of a trio dance inside a grand marble metro station, with two friends one step behind on each side. The camera glides back from a close-up, then all three pump their fists, hop and strut in sync for the rest of the routine while commuters walk past.',
  },
  {
    id: 'he-wanna-pay-full-price',
    category: 'comedy',
    duration: 15,
    aspectRatio: '16:9',
    prompt:
      'Two salesmen in matching royal-blue polo shirts celebrate in a bright phone store because a customer just agreed to pay full price. They seize each other\'s hands, drop into a squat and dance while chanting the chorus, ending on a triumphant pose in front of the phone-wall display.',
  },
  {
    id: 'to-me-my-x-men',
    category: 'cinematic',
    duration: 15,
    aspectRatio: '16:9',
    prompt:
      'A person lifts two fingers to their temple and makes the call while smoke drifts behind them. The camera whips through the haze and one teammate after another turns and runs into formation, each holding their pose for about a second, ending on the assembled team. Keep the trailer battle setting and the original sound.',
  },
  {
    id: 'wow-you-can-really-dance',
    category: 'dance',
    duration: 22,
    aspectRatio: '16:9',
    // The duet choreography tracks the song beat-for-beat — the dialog offers
    // exactly 22s and nothing else.
    fixedDuration: true,
    prompt:
      'Recreate the Coincidance duet under a night overpass: the first singer looks up in disbelief and sings "wow, you can really dance" to the second, who sings the line back with a shrug. The two then meet in the middle, trade the moves side by side and dance in step while a third person with a briefcase dances behind them. Keep the night scene, the cuts, the split screen and the original song.',
  },
  {
    id: 'elf-on-the-shelf',
    category: 'holiday',
    duration: 14,
    aspectRatio: '9:16',
    // The scout elf's flight, shoulder hug and head pose are timed to the
    // trend audio — the dialog offers exactly 14s and nothing else.
    fixedDuration: true,
    prompt:
      'Keep the photo as the first frame exactly as it is: the scout elf doll, the sleeping child, the couch, the blankets and the phone camera angle all stay unchanged. Then the elf comes alive: soft purple and gold sparkles swirl around it while it blinks and looks around, it flies up and lands gently on the sleeping child\'s shoulder and hugs them, then climbs up and lies on top of their head, smiles at the camera and flashes a peace sign, before settling back into place. The child stays fast asleep the whole time — eyes closed, slow breathing, no movement. Only the elf moves. Real vertical 9:16 phone video look, fixed camera, no cuts, no text, no watermark.',
  },
  {
    id: 'chicken-banana',
    category: 'pets',
    duration: 16,
    aspectRatio: '9:16',
    // The bounce, the paws-over-the-head and the side steps land on the
    // Chicken Banana beat — the dialog offers exactly 16s and nothing else.
    fixedDuration: true,
    prompt:
      'Replace both dancers in the reference video with the pets from the two photos: photo 1 becomes the dancer on the left in the brown roast-chicken costume with the drumstick ears and the red snowflake scarf, photo 2 becomes the dancer on the right in the yellow banana costume with the Santa hat. Keep each pet\'s species, breed, face shape, eyes, ears, muzzle, fur colors, fur length and markings, standing upright on its hind legs with the natural body volume of that animal — never flattened, squashed or stretched. The costumes stay exactly as in the reference. Keep the Christmas living room, the tree, the wreath, the presents, the wooden floor, the bounces, the paws over the head and the side steps on the beat, the motion and the camera exactly as in the reference. No text, no logos, no watermark.',
  },
  {
    id: 'the-box',
    category: 'cinematic',
    duration: 14,
    aspectRatio: '16:9',
    // The parking-lot dance, the fireball and the podium line are cut to the
    // song — the dialog offers exactly 14s and nothing else.
    fixedDuration: true,
    prompt:
      'Replace the lead in the reference video with the subject of the photo, which can be a person, a pet, a toy, a character or an object. Recreate the reference shot for shot: the same night parking lot, the same yellow sports car flipping in the fireball, the same camera moves, cuts, timing, dance moves, hand moves and mouth moves. The only change is the lead, in every shot. A person keeps the exact face from the photo — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair and any beard or glasses — and wears the clothes from the photo, plain dark trousers and sneakers if the photo shows only the upper body. An animal keeps its species, breed, face, ears, fur colors and markings, stands upright on its hind legs and rests its front paws on the podium. Anything else keeps its own shape, colors and material, with a mouth that opens to rap. Keep the press room generic: a plain wooden podium with no seal, no emblem and no badge, and a plain blue curtain with no words or letters. Only replace the lead; keep everything else the same. No dialogue, no text, no captions, no logos, no flags, no watermark.',
  },
  {
    id: 'santa-gift',
    category: 'holiday',
    duration: 10,
    aspectRatio: '9:16',
    // The crane lowers the gift on the reel's own timing and Santa's wave
    // lands with the sound — the dialog offers exactly 10s and nothing else.
    fixedDuration: true,
    prompt:
      'Recreate the reference video shot for shot: a photorealistic phone clip at night in deep snow, a cozy house with warm string lights along the roof edges, a big yellow mobile crane, the same camera, the same push-in, framing, timing and moves. The only change is the gift: the black SUV that hangs from the crane in the reference is now the subject of the photo. The gift is the subject of the photo, whatever it is, copied exactly so its owner knows it at once — a car keeps its make, model, color and wheels; an object keeps its shape and material; an animal keeps its species and markings and rides in a soft padded red harness, calm and safe. Take only the subject from the photo, never its background. Keep the red straps, the giant red bow, the brick chimney, the snow, Santa waving it down and the sound exactly as in the reference. No text, no logos, no watermark.',
  },
  {
    id: 'gta-6-intro',
    category: 'cinematic',
    duration: 11,
    aspectRatio: '16:9',
    // The band slide-in, the title-card wipe and the cover tiles are cut to
    // the trend audio — the dialog offers exactly 11s and nothing else.
    fixedDuration: true,
    prompt:
      'Recreate the reference video shot for shot: a fan-made opening title sequence styled after a Vice City crime game, wide 16:9, about 11 seconds. A tilted sunset band in pink and orange with palm tree silhouettes slides across a deep purple frame, and cut-out portraits with thin white edges slide in from the sides and stack along the band while the camera slowly pushes in: the subject of photo 1 takes the first and largest position, then photo 2, photo 3, photo 4 and photo 5 take the following positions in upload order. Each portrait keeps the exact face, hairstyle, skin tone, glasses and clothing from its photo so the person is recognisable at once. At about six seconds the band wipes into the bold pink-and-orange game title card, a second band slides in carrying the next portrait, and the clip ends on a row of square cover tiles that reuse the portraits as game-cover art. Keep the sunset palette, the purple border, the white cut-out edges, the timing and the original sound exactly as in the reference. No watermark, no other text.',
  },
  {
    id: 'waterfall-bob-haircut',
    category: 'style',
    duration: 5,
    aspectRatio: '9:16',
    prompt:
      'Replace the person in the café selfie with the person in the uploaded portrait. Start with their original hair. As they smile and turn slightly, shorten the hair smoothly into a waterfall bob just above the shoulders, with soft S-shaped bends and full ends. Keep their face, hair color, the window light and the camera angle steady. Follow the reference timing in one vertical shot. No text or cuts.',
  },
  {
    id: 'headbop-ai',
    category: 'comedy',
    duration: 5,
    // The duo sample is 1000×800 (5:4); 'auto' keeps the output on the
    // reference video's own frame instead of forcing 16:9 or 1:1.
    aspectRatio: 'auto',
    // The two heads land their nods on the phonk beat — the dialog offers
    // exactly 5s and nothing else.
    fixedDuration: true,
    prompt:
      'Recreate the reference video shot for shot: two cut-out head-and-shoulder portraits with thin white sticker edges bob their heads side to side on every beat of an upbeat track, over a mint-to-purple pastel gradient with floating music notes, sparkles, stars and a row of pastel equalizer bars along the bottom. The subject of photo 1 takes the left head, the subject of photo 2 takes the right head. Each head keeps the exact face, hairstyle, skin tone, glasses and any accessories from its photo so the person is recognisable at once; keep the white sticker outline, the gentle head-bob motion, the floating notes, the equalizer bars and the original sound exactly as in the reference. No text, no watermark.',
  },
  {
    id: 'love-actually-dance',
    category: 'dance',
    duration: 30,
    // The remake sample is a vertical 9:16 phone frame; 'auto' keeps the
    // output on the reference video's own frame instead of forcing 16:9.
    aspectRatio: 'auto',
    // The dance follows the reference's shot sequence and its sound. The
    // dialog offers 30s (full remake) and a temporary 5s quick option.
    fixedDuration: true,
    durationOptions: [5, 30],
    prompt:
      'Recreate the reference video shot for shot: a cinematic remake of the famous prime-minister dance in a grand period house — the same suite, the same wrought-iron staircase, the dark-teal corridor, the white room and the mural-wall close-up, with the same shot order, cuts, timing, camera angles, light and moves. The only change: the dark-haired man in the white shirt and black trousers who dances through every shot is now the subject of photo 1. Photo 1 is the only reference for the dancer; the reference video is only for the moves, the camera, the cuts, the house and the light. Copy the exact face from photo 1 — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair color and hairstyle, and any beard, moustache or glasses — and keep the gender and build. The dancer wears the white long-sleeved dress shirt and black trousers from the reference, never the clothes from the photo. No beard or stubble unless the photo shows it. The same real person in every frame, also from behind and in every spin. Never morph, never drift back to the original dancer\'s face. Keep the original party audio. No text, no watermark.',
  },
  {
    id: 'olivia-la-flaca-2',
    category: 'comedy',
    duration: 30,
    // The parody sample is 900×720 (5:4); 'auto' keeps the output on the
    // reference video's own frame instead of forcing 16:9 or 1:1.
    aspectRatio: 'auto',
    // The singalong rides the song's own party audio — the dialog offers
    // exactly 30s and nothing else.
    fixedDuration: true,
    prompt:
      'Recreate the reference video shot for shot: a handheld one-take party singalong in a white room with square ceiling lights, where a crew of friends in party outfits and chunky chains lift red plastic cups and sing along to the song. The subjects of photos 1-6 take the places of the six party guests in the order they appear: photo 1 is the lead singer in the light-blue suit and plaid cap, photo 2 the man in the white blazer and bucket hat, photo 3 the man in the grey vest and fedora, photo 4 the friend in the colorblock cap and puffer vest, photo 5 the young friend in the blue blazer and black tee, photo 6 the second young friend seen in a close-up grin. Every face keeps the exact features from its photo — face shape, eyes, eyebrows, nose, lips, skin tone, age, hair, beard, moustache and glasses — so each person is recognisable at once, and keeps the outfit, chain and place from the reference video. The camera swings, gestures, red cups, timing and the original party audio stay exactly as in the reference. Never morph or drift back to the original faces. No text, no watermark.',
  },
  {
    id: 'we-dont-dance',
    category: 'comedy',
    duration: 14,
    // The yard sample is a wide 16:9 drill clip; keep the output on that frame.
    aspectRatio: '16:9',
    // The remake follows the 14-second yard sample and its song — the dialog
    // offers exactly 14s and nothing else.
    fixedDuration: true,
    prompt:
      'Recreate the reference video shot for shot: a wide 16:9 UK drill clip in a sunny container yard. The lead in the checked shirt and bow tie raps into the lens, a friend stands at his shoulder, the crew lines up on both sides, blue cartoon smoke fills the frame, and the clip ends on a solo waist-up shot against a metal wall. The only change: that lead is now the subject of photo 1. Photo 1 is the only reference for the lead; the reference video is only for the moves, mouth shapes, camera, cuts, yard and light. Copy the exact face from photo 1 — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair and any beard or glasses — and keep the gender and build. The lead keeps the checked shirt and bow tie from the reference. The friend and the crew stay as filmed. The same person in every shot, including the solo ending. Never morph back to the original lead. Keep the original song. No text, no watermark.',
  },
  {
    id: 'what-makes-you-beautiful',
    category: 'comedy',
    duration: 30,
    // The car sample is 1500×720 (25:12); 'auto' keeps the output on the
    // reference video's own frame instead of forcing 16:9.
    aspectRatio: 'auto',
    // The remake follows the 30-second highway sample and its song — the
    // dialog offers exactly 30s and nothing else.
    fixedDuration: true,
    prompt:
      'Recreate the reference video shot for shot: a wide car-karaoke clip on a sunny highway, filmed from inside the cabin. Five singers stay in their seats: the front passenger on the left, the driver on the right, and three in the back — left, middle and right. The only change: those five faces are now the subjects of photos 1 to 5, in that seat order. Photo 1 is the front passenger, photo 2 the driver, photo 3 the back-left singer, photo 4 the back-middle singer, photo 5 the back-right singer. Each photo is the only reference for that seat; the reference video is only for the moves, mouth shapes, camera, cuts, car and light. Copy the exact face from each photo — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair and any beard or glasses — and keep the costume, seat and place from the reference. Never mix the five faces, never drift back to the original singers. Keep the original song. No text, no watermark.',
  },
] as const satisfies readonly {
  id: string;
  category: Category;
  duration: number;
  aspectRatio: '9:16' | '16:9' | '1:1' | 'auto';
  fixedDuration?: boolean;
  durationOptions?: readonly number[];
  prompt: string;
}[];

export type TemplateId = (typeof templates)[number]['id'];
const templateSlug = (id: TemplateId) => `${id}-ai-template`;
export const templateSlugs = templates.map(({ id }) => templateSlug(id));

export function templatePath(id: TemplateId) {
  return `/templates/${templateSlug(id)}`;
}

export const homeCreatePath = templatePath('to-me-my-x-men');

const trendDetails = z.object({
  platform: z.string().trim().min(1),
  source: z.url({ protocol: /^https$/ }),
  views: z.number().int().nonnegative().optional(),
  addedAt: z.iso.date(),
  checkedAt: z.iso.date().optional(),
  videoPublishedAt: z.iso.date().optional(),
});

type TrendDetails = z.infer<typeof trendDetails>;

export interface CatalogTemplate {
  id: TemplateId;
  category: Category;
  name: string;
  description: string;
  /** Small WebP cover (short side 480px) for cards and thumbnails. */
  poster: string;
  /** Larger WebP cover (short side 720px) shown while a video loads. */
  posterLarge: string;
  video: string;
  heroVideo: string;
  duration?: number;
  trend?: TrendDetails;
  generator: TemplateDef;
}

export const catalogFamilies = Object.fromEntries(
  templates.map(({ id }) => [id.replaceAll('-', '_'), id])
);

export const HOME_EDITORIAL_SETTING = 'home_editorial_templates';
export const HOME_HERO_SETTING = 'home_hero_templates';

export function parseTemplateIds(value?: string): TemplateId[] {
  try {
    const ids: unknown = JSON.parse(value || '[]');
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids)].filter((id): id is TemplateId =>
      templates.some((template) => template.id === id)
    );
  } catch {
    return [];
  }
}

// Native dimensions of the bundled original previews are no longer a
// whitelist: every catalog template is eligible for the homepage carousel,
// so a newly added series page shows up in the admin options automatically.
export function parseHeroTemplateIds(value?: string): TemplateId[] {
  const ids = parseTemplateIds(value);
  return ids.length === 3 ? ids : [];
}

// Editor's picks are the same list everywhere: only the templates curated in
// the admin (home_editorial_templates), ordered by upload time, newest first.
// No template is pinned permanently. Every surface (home row, trends page)
// must resolve through this helper so the curated selection stays consistent.
export function resolveEditorialPicks(
  catalog: CatalogTemplate[],
  editorialSetting?: string
): CatalogTemplate[] {
  const curated = parseTemplateIds(editorialSetting)
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  return curated.sort(
    (a, b) => demoHistory.indexOf(b.id) - demoHistory.indexOf(a.id)
  );
}

// Photo counts and slot names match the corresponding ViralReel template
// pages. Multi-video samples can still override the count from admin
// (viral_family_video_slots_N_<family>). Templates omitted here take 1 photo.
const photoUploads: Record<
  string,
  {
    slots: 1 | 2 | 3 | 4 | 5 | 6 | 7;
    labels: readonly string[];
  }
> = {
  'never-let-her-pay': {
    slots: 2,
    labels: [
      'theDinerStar',
      'theWaiter',
    ],
  },
  'ba-ba-ba-dance': {
    slots: 2,
    labels: [
      'leftDancer',
      'rightDancer',
    ],
  },
  'first-time-fancy-cafe': {
    slots: 2,
    labels: [
      'leftRoleMan',
      'rightRoleWoman',
    ],
  },
  'hotel-lobby': {
    slots: 2,
    labels: [
      'performer1',
      'performer2',
    ],
  },
  '365-elevator-trend': {
    slots: 2,
    labels: [
      'elevatorSinger',
      'walkInGuest',
    ],
  },
  'pimpwalk-entrance': {
    slots: 1,
    labels: [
      'whoWalksIn',
    ],
  },
  'alors-on-danse': {
    slots: 2,
    labels: [
      'keyboardPlayer',
      'dancePartner',
    ],
  },
  'gangstas-paradise': {
    slots: 2,
    labels: [
      'rapperPhoto',
      'singerPhoto',
    ],
  },
  'huss-huss-huss': {
    slots: 2,
    labels: [
      'leftDancerPhoto',
      'rightDancerPhoto',
    ],
  },
  'tiny-desk-outstanding': {
    slots: 3,
    labels: [
      'centerLead',
      'leftRole',
      'rightRole',
    ],
  },
  'shake-it-off-dance': {
    slots: 3,
    labels: [
      'frontDancer',
      'backLeftDancer',
      'backRightDancer',
    ],
  },
  'he-wanna-pay-full-price': {
    slots: 2,
    labels: [
      'salesman1',
      'salesman2',
    ],
  },
  'to-me-my-x-men': {
    slots: 7,
    labels: [
      'makesTheCall',
      'firstToArrive',
      'secondIn',
      'thirdIn',
      'fourthIn',
      'fifthIn',
      'lastOneIn',
    ],
  },
  'wow-you-can-really-dance': {
    slots: 3,
    labels: [
      'singer1SingsFirst',
      'singer2SingsBack',
      'briefcaseDancer',
    ],
  },
  'elf-on-the-shelf': {
    slots: 1,
    labels: [
      'sleepingChildWithTheirElf',
    ],
  },
  'chicken-banana': {
    slots: 2,
    labels: [
      'pet1WearsTheChickenCostume',
      'pet2WearsTheBananaCostume',
    ],
  },
  'the-box': {
    slots: 1,
    labels: ['theLeadFaceVisible'],
  },
  'santa-gift': {
    slots: 1,
    labels: ['yourGiftTheWholeCarOr'],
  },
  'gta-6-intro': {
    slots: 5,
    labels: [
      'theLeadOpensTheSunsetBand',
      'secondSlideIn',
      'thirdSlideIn',
      'fourthSlideIn',
      'titleCardGuestCoverTiles',
    ],
  },
  'waterfall-bob-haircut': {
    slots: 1,
    labels: ['onePortraitWithHairAndShoulders'],
  },
  'headbop-ai': {
    slots: 2,
    labels: [
      'head1BopsOnTheLeft',
      'head2BopsOnTheRight',
    ],
  },
  'love-actually-dance': {
    slots: 1,
    labels: [
      'loveActuallyDancer',
    ],
  },
  'olivia-la-flaca-2': {
    slots: 6,
    labels: [
      'oliviaLeadSingerBlueSuit',
      'oliviaWhiteBlazerBucketHat',
      'oliviaGreyVestFedora',
      'oliviaColorblockCapFriend',
      'oliviaBlueBlazerYoungFriend',
      'oliviaCloseUpYoungFriend',
    ],
  },
  'we-dont-dance': {
    slots: 1,
    labels: [
      'weDontDanceLead',
    ],
  },
  'what-makes-you-beautiful': {
    slots: 5,
    labels: [
      'wmybFrontPassenger',
      'wmybDriver',
      'wmybBackLeft',
      'wmybBackMiddle',
      'wmybBackRight',
    ],
  },
  'wassup-in-a-minute': {
    slots: 4,
    labels: [
      'character1',
      'character2',
      'character3',
      'character4',
    ],
  },
};

type Translator = (key: string) => string;

export function getMemeCatalog({
  configs,
  appUrl,
  t,
  studio,
}: {
  configs: Record<string, string>;
  appUrl: string;
  t: Translator;
  studio: Translator;
}): CatalogTemplate[] {
  let trends: Record<string, unknown> = {};
  try {
    const raw = JSON.parse(configs.meme_trend_metadata || '{}');
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) trends = raw;
  } catch {
    // A malformed optional editorial setting leaves the demo catalog usable.
  }

  // `as const` keeps most entries without fixedDuration, so the union type
  // omits the key — collect it from the rest spread instead of destructuring.
  return templates.map(({ id, category, prompt, duration, aspectRatio, ...rest }) => {
    const fixedDuration = (rest as { fixedDuration?: boolean }).fixedDuration;
    const durationOptions = (rest as { durationOptions?: readonly number[] })
      .durationOptions;
    const family = id.replaceAll('-', '_');
    const base = `/media/templates/${id}`;
    const poster = `${base}.webp`;
    const posterLarge = `${base}-large.webp`;
    const sampleVideo = `${base}.mp4`;
    // The bundled sample stays the ONLY display video (cards, detail pages,
    // generator preview). The admin reference video
    // (viral_family_reference_video_<family>) is read directly by the
    // generator as the model's motion input — it must never replace what
    // visitors see.
    const video = sampleVideo;
    const referenceVideo = appUrl.startsWith('https://')
      ? new URL(sampleVideo, appUrl).href
      : undefined;
    const name = t(`items.${id}.name`);
    const photos = photoUploads[id];
    const entry = trendDetails.safeParse(trends[id]);

    return {
      id,
      category,
      name,
      description: t(`items.${id}.description`),
      poster,
      posterLarge,
      video,
      heroVideo: sampleVideo,
      duration,
      trend: entry.success ? entry.data : undefined,
      generator: {
        id,
        family,
        name,
        colors: ['#191820', '#22212A'],
        prompt,
        poster: posterLarge,
        previewVideo: video,
        referenceVideo,
        aspectRatio,
        preferredDuration: duration,
        fixedDuration,
        durationOptions,
        slots: photos?.slots ?? 1,
        uploadLabels: photos?.labels.map((key) => studio(key)),
      },
    };
  });
}

export const featuredTemplateIds = [
  '365-elevator-trend',
  'twilight-baseball-scene',
  'gangstas-paradise',
] as const satisfies readonly TemplateId[];

export const featuredTemplatePoster = `/media/templates/${featuredTemplateIds[0]}-large.webp`;

// Default "popular" order until real view counts are recorded: catalog order.
const demoHistory: TemplateId[] = templates.map(({ id }) => id);

export function rankTemplates(
  catalog: CatalogTemplate[],
  order: 'latest' | 'popular'
) {
  return [...catalog].sort((a, b) => {
    if (order === 'latest') {
      // Newest uploads first. The catalog array is append-only in upload
      // order, so reversing the position is the upload date.
      return demoHistory.indexOf(b.id) - demoHistory.indexOf(a.id);
    }
    const difference = (b.trend?.views ?? -1) - (a.trend?.views ?? -1);
    return difference || demoHistory.indexOf(a.id) - demoHistory.indexOf(b.id);
  });
}

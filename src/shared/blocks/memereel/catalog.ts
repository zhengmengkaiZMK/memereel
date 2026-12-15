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
    duration: 11,
    aspectRatio: '9:16',
    prompt:
      'Cast the uploaded subject making a slow, swaggering pimpwalk entrance through a backstage door while a friend bows dramatically to welcome them.',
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
] as const satisfies readonly {
  id: string;
  category: Category;
  duration: number;
  aspectRatio: '9:16' | '16:9' | '1:1' | 'auto';
  fixedDuration?: boolean;
  prompt: string;
}[];

export type TemplateId = (typeof templates)[number]['id'];
const templateSlug = (id: TemplateId) => `${id}-ai-template`;
export const templateSlugs = templates.map(({ id }) => templateSlug(id));

export function templatePath(id: TemplateId) {
  return `/templates/${templateSlug(id)}`;
}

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
  name: readonly [string, string];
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
    labels: readonly (readonly [string, string])[];
  }
> = {
  'never-let-her-pay': {
    slots: 2,
    labels: [
      ['The diner (star)', '买单的主角'],
      ['The waiter', '餐厅服务员'],
    ],
  },
  'ba-ba-ba-dance': {
    slots: 2,
    labels: [
      ['Left Dancer', '左舞者'],
      ['Right Dancer', '右舞者'],
    ],
  },
  'first-time-fancy-cafe': {
    slots: 2,
    labels: [
      ['Left role (Man)', '左边角色（男士）'],
      ['Right role (Woman)', '右边角色（女士）'],
    ],
  },
  'hotel-lobby': {
    slots: 2,
    labels: [
      ['Performer 1', '主角 A'],
      ['Performer 2', '主角 B'],
    ],
  },
  '365-elevator-trend': {
    slots: 2,
    labels: [
      ['Elevator singer', '电梯里唱歌的人'],
      ['Walk-in guest', '走进去的人'],
    ],
  },
  'pimpwalk-entrance': {
    slots: 2,
    labels: [
      ['Who walks in', '进门的人'],
      ['Who holds the door', '拉门的人'],
    ],
  },
  'alors-on-danse': {
    slots: 2,
    labels: [
      ['Keyboard Player', '弹键盘的人'],
      ['Dance Partner', '伴舞的人'],
    ],
  },
  'gangstas-paradise': {
    slots: 2,
    labels: [
      ['Rapper photo', '说唱者照片'],
      ['Singer photo', '演唱者照片'],
    ],
  },
  'huss-huss-huss': {
    slots: 2,
    labels: [
      ['Left dancer photo', '左边舞者照片'],
      ['Right dancer photo', '右边舞者照片'],
    ],
  },
  'tiny-desk-outstanding': {
    slots: 3,
    labels: [
      ['Center Lead', '中间主角'],
      ['Left Role', '左边角色'],
      ['Right Role', '右边角色'],
    ],
  },
  'shake-it-off-dance': {
    slots: 3,
    labels: [
      ['Front dancer', '前排主角'],
      ['Back left dancer', '后排左侧舞者'],
      ['Back right dancer', '后排右侧舞者'],
    ],
  },
  'he-wanna-pay-full-price': {
    slots: 2,
    labels: [
      ['Salesman 1', '销售员 1'],
      ['Salesman 2', '销售员 2'],
    ],
  },
  'to-me-my-x-men': {
    slots: 7,
    labels: [
      ['Makes the call', '发号者'],
      ['First to arrive', '第一个到场'],
      ['Second in', '第二个到场'],
      ['Third in', '第三个到场'],
      ['Fourth in', '第四个到场'],
      ['Fifth in', '第五个到场'],
      ['Last one in', '压轴到场'],
    ],
  },
  'wow-you-can-really-dance': {
    slots: 3,
    labels: [
      ['Singer 1 (sings first)', '第一演唱者（先唱）'],
      ['Singer 2 (sings back)', '第二演唱者（接唱）'],
      ['Briefcase dancer', '公文包舞者'],
    ],
  },
  'elf-on-the-shelf': {
    slots: 1,
    labels: [
      ['Sleeping child with their elf', '熟睡的孩子和 shelf 小精灵'],
    ],
  },
  'chicken-banana': {
    slots: 2,
    labels: [
      ['Pet 1 — wears the chicken costume', '宠物 1——穿鸡装'],
      ['Pet 2 — wears the banana costume', '宠物 2——穿香蕉装'],
    ],
  },
  'the-box': {
    slots: 1,
    labels: [['The lead — face visible', '主角——脸部清晰']],
  },
  'santa-gift': {
    slots: 1,
    labels: [['Your gift — the whole car or object in view', '你的礼物——整车或整件物品入镜']],
  },
  'gta-6-intro': {
    slots: 5,
    labels: [
      ['The lead — opens the sunset band', '主角——开场日落色带'],
      ['Second slide-in', '第二个滑入'],
      ['Third slide-in', '第三个滑入'],
      ['Fourth slide-in', '第四个滑入'],
      ['Title-card guest & cover tiles', '标题卡嘉宾与封面瓷砖'],
    ],
  },
  'waterfall-bob-haircut': {
    slots: 1,
    labels: [['One portrait with hair and shoulders visible', '一张露出头发和双肩的单人照']],
  },
  'headbop-ai': {
    slots: 2,
    labels: [
      ['Head 1 — bops on the left', '头像 1——在左边点头'],
      ['Head 2 — bops on the right', '头像 2——在右边点头'],
    ],
  },
  'wassup-in-a-minute': {
    slots: 4,
    labels: [
      ['Character 1', '角色 1'],
      ['Character 2', '角色 2'],
      ['Character 3', '角色 3'],
      ['Character 4', '角色 4'],
    ],
  },
};

type Translator = (key: string) => string;

export function getMemeCatalog({
  configs,
  appUrl,
  en,
  zh,
  locale,
}: {
  configs: Record<string, string>;
  appUrl: string;
  en: Translator;
  zh: Translator;
  locale: string;
}): CatalogTemplate[] {
  let trends: Record<string, unknown> = {};
  try {
    const raw = JSON.parse(configs.meme_trend_metadata || '{}');
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) trends = raw;
  } catch {
    // A malformed optional editorial setting leaves the demo catalog usable.
  }

  const t = locale === 'zh' ? zh : en;
  // `as const` keeps most entries without fixedDuration, so the union type
  // omits the key — collect it from the rest spread instead of destructuring.
  return templates.map(({ id, category, prompt, duration, aspectRatio, ...rest }) => {
    const fixedDuration = (rest as { fixedDuration?: boolean }).fixedDuration;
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
    const name = [en(`items.${id}.name`), zh(`items.${id}.name`)] as const;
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
        slots: photos?.slots ?? 1,
        uploadLabels: photos?.labels,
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

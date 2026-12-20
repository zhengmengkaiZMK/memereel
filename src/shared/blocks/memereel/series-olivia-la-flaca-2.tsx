import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the Olivia La Flaca 2 keyword. The
// generator-first screen matches the other series pages, but everything
// after it is arranged differently from Headbop or X-Men: a slot-by-slot
// cast board (original frame -> who it becomes) replaces the simple photo
// pair, the troubleshooting answers live in their own section before the
// FAQ, and the trend story carries the song-release timeline. Six photos,
// thirty seconds, one handheld party take.

const BASE = '/media/templates/olivia-la-flaca-2';
const SAMPLE_VIDEO = '/media/templates/olivia-la-flaca-2.mp4';
const SAMPLE_POSTER = '/media/templates/olivia-la-flaca-2-large.webp';

type CastFrame = {
  src: string;
  slot: number;
  alt: readonly [string, string];
  role: readonly [string, string];
  photo: readonly [string, string];
};

// Frames taken from the sample clip. Each one shows the party guest whose
// face the matching photo slot replaces, so the board doubles as the
// "which original becomes which effect" reference.
const CAST_FRAMES: readonly CastFrame[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    slot: 1,
    alt: [
      'Frame from the Olivia La Flaca 2 sample video: the lead singer in the light-blue suit and plaid cap sings close to the camera',
      'Olivia La Flaca 2 示例视频截帧：浅蓝西装、格纹帽的主唱贴近镜头唱歌',
    ],
    role: [
      'Slot 1 · the lead singer in the light-blue suit and plaid cap',
      '槽位 1 · 浅蓝西装、格纹帽的主唱',
    ],
    photo: [
      'Photo 1 becomes this singer — the camera stays on him longer than anyone else',
      '照片 1 顶替这位主唱——镜头在他身上停留得最久',
    ],
  },
  {
    src: `${BASE}/showcase-photo-2.jpg`,
    slot: 2,
    alt: [
      'Frame from the Olivia La Flaca 2 sample video: the man in the white blazer, teal shirt and denim bucket hat laughs with a shell-bead chain on his chest',
      'Olivia La Flaca 2 示例视频截帧：白西装、湖绿衬衫、牛仔桶帽的男士戴着贝壳串珠链大笑',
    ],
    role: [
      'Slot 2 · the party guest in the white blazer and bucket hat',
      '槽位 2 · 白西装、桶帽的派对客人',
    ],
    photo: [
      'Photo 2 takes his place — the loudest laugh in the room',
      '照片 2 顶替他的位置——全场笑得最响的那位',
    ],
  },
  {
    src: `${BASE}/showcase-photo-3.jpg`,
    slot: 3,
    alt: [
      'Frame from the Olivia La Flaca 2 sample video: the man in the grey vest, white shirt and fedora balances a red cup on his hat',
      'Olivia La Flaca 2 示例视频截帧：灰背心、白衬衫、礼帽的男士头顶红色纸杯',
    ],
    role: [
      'Slot 3 · the party guest in the grey vest and fedora',
      '槽位 3 · 灰背心、礼帽的派对客人',
    ],
    photo: [
      'Photo 3 replaces him — the deadpan one with the cup balanced on the hat',
      '照片 3 顶替他——头顶纸杯、面无表情的那位',
    ],
  },
  {
    src: `${BASE}/showcase-photo-4.jpg`,
    slot: 4,
    alt: [
      'Frame from the Olivia La Flaca 2 sample video: the friend in the colorblock cap and puffer vest sings in the middle of the crew',
      'Olivia La Flaca 2 示例视频截帧：彩块帽、羽绒背心的朋友在人群中唱和',
    ],
    role: [
      'Slot 4 · the friend in the colorblock cap and puffer vest',
      '槽位 4 · 彩块帽、羽绒背心的朋友',
    ],
    photo: [
      'Photo 4 takes his spot — always lifting the red cup on the chorus',
      '照片 4 顶替他的位置——副歌永远举着红杯',
    ],
  },
  {
    src: `${BASE}/showcase-photo-5.jpg`,
    slot: 5,
    alt: [
      'Frame from the Olivia La Flaca 2 sample video: the young friend in the blue blazer and black tee grins over the lead singer’s shoulder',
      'Olivia La Flaca 2 示例视频截帧：蓝西装、黑T恤的年轻好友在主唱肩后咧嘴笑',
    ],
    role: [
      'Slot 5 · the young friend in the blue blazer and black tee',
      '槽位 5 · 蓝西装、黑T恤的年轻好友',
    ],
    photo: [
      'Photo 5 replaces him — the grin over the singer’s shoulder',
      '照片 5 顶替他——主唱肩后的那张笑脸',
    ],
  },
  {
    src: `${BASE}/showcase-photo-6.jpg`,
    slot: 6,
    alt: [
      'Frame from the Olivia La Flaca 2 sample video: the second young friend grins in close-up, the colorblock cap visible behind him',
      'Olivia La Flaca 2 示例视频截帧：另一位年轻好友的特写笑容，身后是彩块帽',
    ],
    role: [
      'Slot 6 · the second young friend — the close-up grin',
      '槽位 6 · 另一位年轻好友——特写里的笑容',
    ],
    photo: [
      'Photo 6 takes his place — the close-up grin beside the colorblock cap',
      '照片 6 顶替他的位置——彩块帽旁边的那张特写笑脸',
    ],
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2026-09-24',
    en: '“Olivia La Flaka” by Natanael Cano with Tito Double P, Victor Mendivil and Ovi drops and debuts at No. 5 on Spotify’s Top Global Songs — the song the sequel builds on.',
    zh: 'Natanael Cano 携手 Tito Double P、Victor Mendivil 和 Ovi 的《Olivia La Flaka》上线，空降 Spotify 全球歌曲榜第五——这就是续作的基础。',
  },
  {
    date: '2026-12-12',
    en: 'Fan accounts post the handheld preview clip from the party in the white room: a young man sings while his friends lift red cups. @damianexd_’s repost passes 252,700 views and its sound becomes the trend’s sound.',
    zh: '粉丝账号发出白色房间里那场派对的手持预览片段：年轻人对镜头唱歌，朋友们举着红杯。@damianexd_ 的转发播放量超过 25.27 万，这段音频成为趋势的标配声音。',
  },
  {
    date: '2026-12-15',
    en: '@novafilmsai posts the AI parody “La vecindad se puso tumbada”: El Chavo del 8-style characters, in suits and big chains, sing in the same party room. It reaches 208,758 views and 13,698 shares within three days and turns the clip into an AI trend.',
    zh: '@novafilmsai 发布 AI 恶搞《La vecindad se puso tumbada》：El Chavo del 8 风格的角色们穿着西装、戴着粗链子，在同一个派对房间里唱歌。三天内播放量冲到 20.88 万、转发 1.37 万，这段素材就此变成 AI 趋势。',
  },
  {
    date: '2026-12-17',
    en: '“DMX (Olivia La Flaka Pt. 2)” officially releases with its video, and Spanish-language CapCut tutorials for the trend start spreading the same day — @mia.kate.page’s how-to hits 134,000 views within a day.',
    zh: '《DMX（Olivia La Flaka Pt. 2）》正式发行并放出官方视频，同一天西语 CapCut 教程开始扩散——@mia.kate.page 的教程一天内播放 13.4 万。',
  },
  {
    date: '2026-12-18',
    en: '#olivialaflaca2 counts 996 TikTok videos and 15.3 million views and grows by about 295 videos a day; #olivialaflaka2 holds 981 videos and 14.2 million views. Most posts come from Spanish-speaking fans of regional Mexican music in the US.',
    zh: '#olivialaflaca2 已有 996 条 TikTok 视频、1530 万播放，每天还在新增约 295 条；#olivialaflaka2 有 981 条视频、1420 万播放。发帖主力是美国说西班牙语的墨西哥地区音乐乐迷。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  castHeading: string;
  castIntro: string;
  beatsHeading: string;
  beatsIntro: string;
  beats: readonly { t: string; p: string }[];
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  storyHeading: string;
  whatTitle: string;
  whatBody: string;
  whyTitle: string;
  whyBody: string;
  timelineTitle: string;
  promptTitle: string;
  promptIntro: string;
  promptBody: string;
  fixHeading: string;
  fixIntro: string;
  fixes: readonly { q: string; a: string }[];
  photoTitle: string;
  photoIntro: string;
  photoTips: readonly { h: string; p: string }[];
  scenesTitle: string;
  scenesIntro: string;
  scenes: readonly { h: string; p: string }[];
  latestTitle: string;
  latestBody: string;
  creditsTitle: string;
  creditsBody: string;
  faqTitle: string;
  faq: readonly { q: string; a: string }[];
  next: string;
};

const RECOMMENDED_PROMPT_EN =
  'Recreate the reference video shot for shot: a handheld one-take party singalong in a white room with square ceiling lights, where a crew of friends in party outfits and chunky chains lift red plastic cups and sing along. The subjects of photos 1-6 take the places of the six party guests in order — photo 1 the lead singer in the light-blue suit and plaid cap, photo 2 the man in the white blazer and bucket hat, photo 3 the man in the grey vest and fedora, photo 4 the friend in the colorblock cap and puffer vest, photo 5 the young friend in the blue blazer and black tee, photo 6 the second young friend seen in a close-up grin. Every face keeps the exact features from its photo and keeps the outfit, chain and place from the reference. Camera swings, gestures, red cups, timing and the original party audio stay exactly as in the reference. Never morph or drift back to the original faces. No text, no watermark.';

const RECOMMENDED_PROMPT_ZH =
  '逐镜复刻参考视频：白色房间、方形顶灯，手持一镜到底的派对合唱，一群穿派对装、戴粗金链的朋友举着红色纸杯跟着唱。照片 1-6 的主角按顺序顶替六位派对客人——照片 1 是浅蓝西装、格纹帽的主唱，照片 2 是白西装、桶帽的男士，照片 3 是灰背心、礼帽的男士，照片 4 是彩块帽、羽绒背心的朋友，照片 5 是蓝西装、黑T恤的年轻好友，照片 6 是特写笑容里的另一位年轻好友。每张脸保留照片里的完整特征，并保留参考视频里的服装、链子和站位。镜头摆动、手势、红杯、节奏和派对原声与参考视频完全一致。脸部永不变形、永不退回原片面孔。不加文字、无水印。';

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'The example video above is the AI parody that turned the Olivia La Flaca 2 party clip into a trend: an El Chavo del 8-style crew, in suits and chunky chains, sings the preview of “DMX (Olivia La Flaka Pt. 2)” in a white room with red cups. Six faces carry the whole clip — the lead singer in the light-blue suit, the man in the white blazer, the grey vest and fedora, the colorblock cap, the young friend in the blue blazer and the second young friend in the close-up. That is exactly what the six photo slots replace. Your audio, your camera swings and every cup stay as they are; only the cast changes.',
    showcaseHeading: 'The party clip, decoded in one screen',
    showcaseIntro:
      'Nothing about this trend is abstract. Below, each frame from the sample video is paired with the photo slot that replaces that face. Upload six clear portraits in order and the generator puts your crew in the exact spots shown here — same outfits, same chains, same red cups, same thirty-second handheld take.',
    castHeading: 'Which original becomes which effect',
    castIntro:
      'Each frame below is taken straight from the sample video. The label above every frame names the party guest you are replacing; the line under it says what your photo does in that slot.',
    beatsHeading: 'Thirty seconds, shot by shot',
    beatsIntro:
      'The whole clip is one handheld take with no cuts. Knowing what the camera does when makes it easier to check your result — and easier to caption it.',
    beats: [
      {
        t: '0–3s',
        p: 'The lead singer in the light-blue suit and plaid cap opens the song close to the camera while the crew settles in behind him. Your photo 1 does most of its work here.',
      },
      {
        t: '3–7s',
        p: 'The camera swings to the man in the white blazer and bucket hat, who laughs mid-line with the shell-bead chain on his chest — photo 2’s moment.',
      },
      {
        t: '7–12s',
        p: 'Hands, watches and red cups fill the frame as the whole room sings the hook. Photos 4 and 6 lift their cups on the beat.',
      },
      {
        t: '12–18s',
        p: 'The crew lines up singing — the grey vest and fedora on the left, the colorblock cap on the right, the lead singer back in the middle. The camera is closest to the faces here, so identity fidelity matters most in this stretch.',
      },
      {
        t: '18–24s',
        p: 'The lead singer dances through the room between takes, then the grey vest and fedora deadpans at the lens with a red cup balanced on the hat — photo 3’s signature move.',
      },
      {
        t: '24–30s',
        p: 'Back to the lead singer for the final lines, the young friend in the blue blazer grinning behind him, and the clip closes on the laugh that made the trend.',
      },
    ],
    tutorialHeading: 'How to make an Olivia La Flaca 2 video',
    tutorial: [
      {
        h: 'Collect six portraits',
        p: 'One person per photo, face clearly visible, front-on and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. Pets and cartoon characters work too — one subject per slot.',
      },
      {
        h: 'Match faces to slots',
        p: 'Photo 1 becomes the lead singer the camera follows, photo 2 the laughing man in the white blazer, photo 3 the deadpan fedora, photo 4 the colorblock cap, photo 5 the young friend in the blue blazer, photo 6 the second young friend’s close-up grin. Put your most confident face in slot 1 — the camera stays on him longest.',
      },
      {
        h: 'Generate and check every face',
        p: 'Click Generate Video and wait a few minutes. Because the camera swings across six faces in thirty seconds, check each one against its photo during the middle stretch (12–18s), where the camera is closest. Swap any photo and rerun if needed — failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Why the Olivia La Flaca 2 trend took over',
    whatTitle: 'What the trend is',
    whatBody:
      'Olivia La Flaca 2 is the fan name for the wave of AI edits built on the preview clip of “DMX (Olivia La Flaka Pt. 2)” — the sequel to Natanael Cano’s “Olivia La Flaka”. In the original clip, a young man sings to the camera at a party in a white room while his friends lift red cups. The AI versions keep the party, the song and the camera exactly as filmed and replace the singer with someone else: El Chavo del 8-style characters, a friend, a pet or you. The parody crew in suits and chunky chains — the version this page uses as its sample — is the edit that started it.',
    whyTitle: 'Why it exploded',
    whyBody:
      'Three things stacked at once. First, the song: a sequel to a track that debuted at No. 5 on Spotify’s global chart, teased five days early by a party clip that already sounded like a meme. Second, the parody: @novafilmsai’s El Chavo del 8 version arrived two days after the clip and gave everyone a cast anyone recognized instantly — which made the format feel like a costume party waiting for guests. Third, the effort ratio: six photos in, a finished thirty-second singalong out, with the audio already on it. For regional-Mexican music fans the joke writes itself; for everyone else it is simply the easiest way to star in a party you were never at.',
    timelineTitle: 'The timeline, from party to parody to trend',
    promptTitle: 'The recommended Olivia La Flaca 2 prompt',
    promptIntro:
      'The generator fills in a working prompt for you, and the admin-configured template prompt stays fully editable before you submit. If you write your own — here or on any other tool — this is the wording that keeps all six faces locked:',
    promptBody: RECOMMENDED_PROMPT_EN,
    fixHeading: 'What goes wrong, and how to fix it',
    fixIntro:
      'Six faces in thirty seconds is more identity work than most trends ask for. These are the failures that come up most, and the fix for each:',
    fixes: [
      {
        q: 'A face drifts back to the original crew member',
        a: 'It happens when the camera swings away and back. Use the sharpest available photo for that slot — front-facing, eyes open, no filters — and rerun. The middle stretch (12–18s) is where drift shows first, so check there.',
      },
      {
        q: 'The outfit changes or the chain disappears',
        a: 'The outfits, chains and props belong to the reference video and the prompt pins them in place. If a rerun still swaps clothing, regenerate — every run is a new take, and most runs pin the outfit correctly.',
      },
      {
        q: 'The mouth does not match the words',
        a: 'Mouth movement follows the original singer while the party audio plays over it, so it is close but not exact lip sync. Rerun for a new take if a specific line bothers you.',
      },
      {
        q: 'A photo is refused or a face comes out blurry',
        a: 'Photos with sunglasses that hide the eyes, heavy beauty filters, or a second person in frame are the usual cause. Reshoot or crop to one clear subject and upload again. Failed renders are refunded automatically.',
      },
    ],
    photoTitle: 'Best photos for the Olivia La Flaca 2 video',
    photoIntro:
      'The video keeps your real face inside the party scene, so the photo decides everything. Four rules cover most of it:',
    photoTips: [
      {
        h: 'Face the camera, eyes visible',
        p: 'The handheld camera swings across every guest, and faces turn briefly away — a front-on photo gives the model the full reference it needs to recover the face when the camera comes back.',
      },
      {
        h: 'Waist-up or full body, well lit',
        p: 'The guests are seen from the waist or knees up, so a photo that shows your build helps the body and outfit land naturally. Bright, even light keeps skin tone consistent through every swing.',
      },
      {
        h: 'One subject per slot',
        p: 'Six slots means six separate photos. Crop group shots down to the one person you want in that place; two faces in one photo blend into a stranger.',
      },
      {
        h: 'No sunglasses or hats covering the face',
        p: 'The cast already wears hats and shades — your photo does not need them. A bare, well-lit face reads far better than a filtered one, and glasses only show if your photo has them.',
      },
    ],
    scenesTitle: 'Where the Olivia La Flaca 2 video lands best',
    scenesIntro:
      'Any six people work, but these casts keep performing in feeds:',
    scenes: [
      {
        h: 'The full friend group',
        p: 'The format was designed for it: six profile photos, one song, the whole crew singing in a room none of you were ever in. The group-chat caption names who sang hardest.',
      },
      {
        h: 'Family reunions',
        p: 'Cousins, uncles, the family group chat — putting your relatives in suits and chains at a party is the joke that crosses generations and languages.',
      },
      {
        h: 'Pets and characters',
        p: 'A dog or a cartoon character takes any slot and stands at the party as itself. One sharp photo of one subject is all the slot needs.',
      },
      {
        h: 'Streamers and fandoms',
        p: 'Cast your whole community — mods, regulars, the Discord roster — in one clip. Billing everyone equally is exactly the joke.',
      },
    ],
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of December 18, 2026, #olivialaflaca2 holds 996 TikTok videos and 15.3 million views and grows by roughly 295 videos a day, with #olivialaflaka2 — the alternate spelling — right behind at 981 videos and 14.2 million views. The official song is out since December 17 and the CapCut tutorial wave is still climbing, but most of the growth is AI face-swap versions of the party clip. You will also see it called Olivia La Flaka 2, the DMX Olivia La Flaka Pt. 2 trend, La Vecindad tumbada or the Mexican party AI trend. No AI post had passed one million views yet at the time of writing, which is exactly the window where joining a trend is still cheap.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'Generating an Olivia La Flaca 2 video is billed per second of output at the rate of the model you pick, so a thirty-second take at 1080p costs more than the same clip at 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    faqTitle: 'Olivia La Flaca 2 FAQ',
    faq: [
      {
        q: 'What is the Olivia La Flaca 2 trend?',
        a: 'It is a wave of AI edits of the preview clip of “DMX (Olivia La Flaka Pt. 2)”, a song by Natanael Cano with Tito Double P, Victor Mendivil and Ovi. In the clip, a young man sings to the camera at a party in a white room while his friends lift red cups. The AI versions keep the party and the song and put someone else in his place — the El Chavo del 8-style parody crew, a friend, a pet or you. Olivia La Flaka 2 is the same trend spelled the other way.',
      },
      {
        q: 'Where did the Olivia La Flaca 2 AI trend come from?',
        a: 'From a handheld preview clip that fan accounts posted on TikTok on December 12, 2026 — @damianexd_’s repost passed 252,700 views. On December 15, @novafilmsai’s El Chavo del 8 parody made it an AI trend, and on December 17 the song’s official release plus CapCut tutorials pushed the face swap to a wider audience. Most posts come from Spanish-speaking fans of regional Mexican music in the US.',
      },
      {
        q: 'Who sings Olivia La Flaca 2?',
        a: '“DMX (Olivia La Flaka Pt. 2)” is by Natanael Cano with Tito Double P, Victor Mendivil and Ovi — the sequel to “Olivia La Flaka” from September 2026. The trend itself runs on the party preview clip, not the official video.',
      },
      {
        q: 'How do I make an Olivia La Flaca 2 AI video?',
        a: 'Upload six clear, front-facing portraits to the generator on this page, matched to the six party guests, and press Generate. The AI remakes the whole clip with your faces in place, keeps the camera swings and the original party audio, and hands you a thirty-second MP4. No editing app, no prompt writing needed.',
      },
      {
        q: 'How many photos does the generator need?',
        a: 'Six, one per party guest. Photo 1 becomes the lead singer, photo 2 the man in the white blazer, photo 3 the grey vest and fedora, photo 4 the colorblock cap, photo 5 the young friend in the blue blazer, photo 6 the second young friend. Fewer people? A pet or a cartoon character can fill any slot.',
      },
      {
        q: 'Is this a face swap or a full remake?',
        a: 'More than a face swap: the AI remakes the whole clip with your faces, hair and expressions in the guests’ places, while the white room, the outfits, the red cups, the camera swings and the singalong stay exactly as in the clip.',
      },
      {
        q: 'Can I use a pet or a cartoon character?',
        a: 'Yes. A dog, a cat or a cartoon character in your photo stands in its slot at the party as itself — same place, same outfit, its own face. Use a sharp photo of one subject.',
      },
      {
        q: 'How long is the video and what format is it?',
        a: 'Thirty seconds — the full length of the reference take — as a 5:4 MP4 matching the original clip’s frame, with the original party audio on it. It plays on TikTok, Reels and Shorts, and there is no watermark.',
      },
      {
        q: 'Why did one of my six faces come out wrong?',
        a: 'Check the middle stretch of the video first (12–18s), where the camera is closest. If a face drifted, re-upload a sharper, better-lit, front-facing photo for that slot and rerun. If the outfit or chain changed, simply regenerate — every run is a new take. Failed renders are refunded automatically.',
      },
      {
        q: 'How long does it take and how much does it cost?',
        a: 'Generation takes a few minutes. Cost is billed per second of output at the selected model’s rate — a thirty-second clip is the longest format on the site, and the generator shows the exact quote for your settings before you submit.',
      },
      {
        q: 'Is the video real?',
        a: 'No. The crew is put into the party clip by AI from six still photos, and nobody filmed you. Keep the platform’s AI label on when you post it.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to bring the whole crew?',
  },
  zh: {
    showNotes:
      '上面这条示例就是把 Olivia La Flaca 2 派对片段带成趋势的那条 AI 恶搞：El Chavo del 8 风格的角色团，穿着西装、戴着粗链子，在白色房间里唱《DMX（Olivia La Flaka Pt. 2）》的预览片段，桌上是红色纸杯。整条视频由六张脸撑起——浅蓝西装的主唱、白西装男、灰背心礼帽男、彩块帽男、蓝西装年轻好友和特写里的另一位年轻好友。这正是六个照片槽位要顶替的人。你的音频、镜头摆动和每一只杯子都保持原样，换的只有阵容。',
    showcaseHeading: '一条屏幕看懂这条派对片段',
    showcaseIntro:
      '这个趋势没有任何抽象的东西。下面把示例视频里的每一帧和顶替这张脸的照片槽位一一配对。按顺序上传六张清晰人像，生成器会把你的团队放进图中完全相同的位置——同样的服装、同样的链子、同样的红杯、同样的三十秒手持长镜。',
    castHeading: '哪张原图变成哪个效果',
    castIntro:
      '下面每一帧都直接取自示例视频。帧上方的标签写明你要顶替的派对客人，下方一行说明你的照片在这个槽位里做什么。',
    beatsHeading: '三十秒，逐镜拆解',
    beatsIntro:
      '整条视频是一镜到底的手持长镜。搞清镜头每一秒在做什么，你检查自己的成片会更轻松——配文案也一样。',
    beats: [
      {
        t: '0–3 秒',
        p: '浅蓝西装、格纹帽的主唱贴近镜头开唱，身后团队就位。你的照片 1 主要在这里发挥作用。',
      },
      {
        t: '3–7 秒',
        p: '镜头甩到白西装、桶帽的男士，他唱到一半大笑，胸前是贝壳串珠链——照片 2 的高光时刻。',
      },
      {
        t: '7–12 秒',
        p: '手臂、金表和红色纸杯填满画面，全场合唱副歌。照片 4 和照片 6 在节拍上举杯。',
      },
      {
        t: '12–18 秒',
        p: '团队站成一排合唱——左边灰背心礼帽男，右边彩块帽男，主唱回到中间。这一段镜头离脸最近，人脸还原在这里最关键。',
      },
      {
        t: '18–24 秒',
        p: '镜头跟着主唱在间隙跳舞，然后灰背心礼帽男头顶红杯面无表情地盯着镜头——照片 3 的招牌动作。',
      },
      {
        t: '24–30 秒',
        p: '镜头回到主唱唱最后几句，蓝西装年轻好友在他身后咧嘴笑，视频在让这个趋势爆火的那个笑声上收尾。',
      },
    ],
    tutorialHeading: '如何制作 Olivia La Flaca 2 视频',
    tutorial: [
      {
        h: '收集六张人像',
        p: '每张一个人、正对镜头、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。宠物和卡通角色也可以——每个槽位一个主体。',
      },
      {
        h: '把脸对到槽位',
        p: '照片 1 变成镜头跟随的主唱，照片 2 是白西装大笑男，照片 3 是面无表情的礼帽男，照片 4 是彩块帽男，照片 5 是蓝西装年轻好友，照片 6 是另一位年轻好友的特写笑容。把最有表现力的脸放进槽位 1——镜头在他身上停留最久。',
      },
      {
        h: '生成并检查每一张脸',
        p: '点击生成视频，等待几分钟。三十秒内镜头要扫过六张脸，重点检查中段（12–18 秒）——那里镜头离脸最近，逐一对脸是否和照片一致。不满意就换照片重新生成——失败的单子会自动退积分。',
      },
    ],
    storyHeading: 'Olivia La Flaca 2 为什么全网爆火',
    whatTitle: '这个趋势是什么',
    whatBody:
      'Olivia La Flaca 2 是粉丝对《DMX（Olivia La Flaka Pt. 2）》预览片段 AI 演绎浪潮的叫法——这首歌是 Natanael Cano《Olivia La Flaka》的续作。原片里，一个年轻人在白色房间的派对上对镜头唱歌，朋友们举着红杯。AI 版本保留派对、歌曲和镜头的原样，只把歌手换成别人：El Chavo del 8 风格的角色、朋友、宠物或者你。穿西装戴粗链子的恶搞团队——也就是本页示例用的版本——就是点燃这一切的那条剪辑。',
    whyTitle: '它为什么爆火',
    whyBody:
      '三件事同时叠加。第一是歌：Spotify 全球榜空降第五的曲目的续作，提前五天被一条派对片段预热，而那条片段本身就梗味十足。第二是恶搞：@novafilmsai 的 El Chavo del 8 版在片段发出两天后上线，给了所有人一套一眼就能认出的角色阵容——让这个格式变成了一场等着宾客入场的化妆派对。第三是性价比：六张照片进去，三十秒成品合唱出来，音轨直接自带。对墨西哥地区音乐乐迷来说笑点不用教；对其他人来说，这是以最低成本主演一场你根本没去过的派对的方式。',
    timelineTitle: '从派对到恶搞到趋势的时间线',
    promptTitle: 'Olivia La Flaca 2 推荐提示词',
    promptIntro:
      '生成器会自动填入一条可用的提示词，后台配置的模板提示词在提交前也可以自由编辑。如果你想自己写——在本站或其他工具里——下面这条措辞能把六张脸都锁得最稳：',
    promptBody: RECOMMENDED_PROMPT_ZH,
    fixHeading: '常见问题与处理方法',
    fixIntro:
      '三十秒六张脸，比大多数趋势对人脸还原的要求都高。以下是最高频的几种翻车和对应的处理：',
    fixes: [
      {
        q: '某张脸漂移回了原片角色',
        a: '通常发生在镜头甩开又甩回来的瞬间。给那个槽位换上最清晰的照片——正脸、双眼睁开、无滤镜——重新生成。中段（12–18 秒）是漂移最先暴露的地方，优先检查那里。',
      },
      {
        q: '服装变了、链子不见了',
        a: '服装、链子和道具属于参考视频，提示词已经把它们固定住。如果重新生成后还是会换装，再跑一次——每次生成都是新的一条，大多数情况服装都会固定正确。',
      },
      {
        q: '嘴型和歌词对不上',
        a: '嘴型跟随原片歌手，派对音频叠加在上面，所以接近但不是精确对口型。在意某一句的话重新生成一条即可。',
      },
      {
        q: '照片被拒绝或脸是糊的',
        a: '常见原因是墨镜遮眼、重美颜滤镜，或照片里有第二个人。重拍或裁剪出单一清晰主体再上传。失败的单子自动退积分。',
      },
    ],
    photoTitle: 'Olivia La Flaca 2 效果的最佳照片',
    photoIntro:
      '视频会把你的真实脸放进派对场景，所以照片决定一切。四条规则覆盖大多数情况：',
    photoTips: [
      {
        h: '正对镜头、双眼可见',
        p: '手持镜头会扫过每一位客人，脸会短暂转开——正脸照给模型完整的参考，让它在镜头转回来时把脸找回来。',
      },
      {
        h: '半身或全身、光线均匀',
        p: '画面里的客人从腰部或膝盖以上入镜，能看出身材的照片会让身体和服装落地更自然。明亮均匀的光线让肤色在每次镜头摆动中保持一致。',
      },
      {
        h: '一个槽位一个人',
        p: '六个槽位就是六张独立照片。合照请裁出你要放进那个位置的人；一张照片里两张脸会融成一个陌生人。',
      },
      {
        h: '别戴墨镜和挡脸的帽子',
        p: '角色阵容本来就戴帽子和墨镜——你的照片不需要。干净明亮的脸远比滤镜脸好用，眼镜只在你照片里有的时候才会出现。',
      },
    ],
    scenesTitle: 'Olivia La Flaca 2 视频最适合这些场景',
    scenesIntro: '任意六个人都行，但这些阵容在信息流里最能打：',
    scenes: [
      {
        h: '完整的朋友团',
        p: '这个格式就是为此设计的：六张头像照、一首歌、你们一伙人在一个谁都没去过的房间里合唱。群聊文案来点名谁唱得最卖力。',
      },
      {
        h: '家庭聚会',
        p: '表兄弟、叔叔伯伯、家庭群——把亲戚们放进西装金链派对，这个梗跨代际也跨语言。',
      },
      {
        h: '宠物和角色',
        p: '狗或卡通角色可以占据任意槽位，以自己的样子站在派对里。每个槽位只需要一张清晰的单主体照片。',
      },
      {
        h: '主播和饭圈',
        p: '把整个社区 cast 进一条视频——管理、常客、Discord 名单。给每个人同样的署名，这正是笑点。',
      },
    ],
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月 18 日，#olivialaflaca2 已有 996 条 TikTok 视频、1530 万播放，每天新增约 295 条；另一种拼法 #olivialaflaka2 紧随其后，981 条视频、1420 万播放。官方歌曲 12 月 17 日已发行，CapCut 教程潮还在爬升，但大部分增长来自派对片段的 AI 换脸版。它也被叫作 Olivia La Flaka 2、DMX Olivia La Flaka Pt. 2 trend、La Vecindad tumbada 或墨西哥派对 AI trend。写作本文时还没有任何 AI 版帖子破 100 万播放——这正是入场成本最低的窗口期。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 Olivia La Flaca 2 视频按输出秒数和所选模型的费率计费，同样的三十秒 1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    faqTitle: 'Olivia La Flaca 2 常见问题',
    faq: [
      {
        q: 'Olivia La Flaca 2 趋势是什么？',
        a: '它是对《DMX（Olivia La Flaka Pt. 2）》预览片段的 AI 演绎浪潮，这首歌由 Natanael Cano 携手 Tito Double P、Victor Mendivil 和 Ovi 推出。片段里，一个年轻人在白色房间的派对上对镜头唱歌，朋友们举着红杯。AI 版本保留派对和歌曲，把歌手换成别人——El Chavo del 8 风格的恶搞团队、朋友、宠物或者你。Olivia La Flaka 2 是同一趋势的另一种拼法。',
      },
      {
        q: 'Olivia La Flaca 2 AI 趋势从哪来的？',
        a: '来自 2026 年 12 月 12 日粉丝账号发到 TikTok 的手持预览片段——@damianexd_ 的转发播放量超过 25.27 万。12 月 15 日，@novafilmsai 的 El Chavo del 8 恶搞把它带成 AI 趋势；12 月 17 日歌曲正式发行加上 CapCut 教程扩散，把换脸推向更大受众。发帖主力是美国说西班牙语的墨西哥地区音乐乐迷。',
      },
      {
        q: 'Olivia La Flaca 2 是谁唱的？',
        a: '《DMX（Olivia La Flaka Pt. 2）》由 Natanael Cano 携手 Tito Double P、Victor Mendivil 和 Ovi 推出——是 2026 年 9 月《Olivia La Flaka》的续作。趋势本身用的是派对预览片段，不是官方视频。',
      },
      {
        q: '怎么制作 Olivia La Flaca 2 AI 视频？',
        a: '在本页生成器按六位派对客人上传六张清晰的正脸人像，点击生成。AI 会用你的脸重制整条片段，保留镜头摆动和派对原声，交付一条三十秒 MP4。不需要剪辑 App、也不用写提示词。',
      },
      {
        q: '生成器需要几张照片？',
        a: '六张，每位客人一张。照片 1 变成主唱，照片 2 是白西装男，照片 3 是灰背心礼帽男，照片 4 是彩块帽男，照片 5 是蓝西装年轻好友，照片 6 是特写里的另一位年轻好友。人不够？宠物或卡通角色可以填任意槽位。',
      },
      {
        q: '这是换脸还是完整重制？',
        a: '不止换脸：AI 用你的脸、发型和表情重制整条片段，而白色房间、服装、红杯、镜头摆动和合唱都与原片完全一致。',
      },
      {
        q: '可以用宠物或卡通角色吗？',
        a: '可以。你照片里的狗、猫或卡通角色会以自己的样子站在派对里它的槽位上——同样的位置、同样的服装、自己的脸。用一张清晰的单主体照片。',
      },
      {
        q: '视频多长、什么格式？',
        a: '三十秒——参考长镜的完整长度——输出与原片画幅一致的 5:4 MP4，自带派对原声。可直接发 TikTok、Reels 和 Shorts，无水印。',
      },
      {
        q: '六张脸里有一张不对怎么办？',
        a: '优先检查中段（12–18 秒），那里镜头离脸最近。脸漂移了就给那个槽位换一张更清晰、光线更好、正对镜头的照片重新生成；服装或链子变了就直接再跑一次——每次生成都是新的一条。失败的单子自动退积分。',
      },
      {
        q: '要多久、要多少积分？',
        a: '生成需要几分钟。费用按输出秒数和所选模型的费率计费——三十秒是本站最长的规格，提交前生成器会显示所选参数的准确报价。',
      },
      {
        q: '视频是真实拍的吗？',
        a: '不是。团队是用六张静态照片由 AI 放进派对片段的，没有人真的拍过你。发布时保留平台的 AI 标识。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好带全团出场了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function OliviaLaFlaca2Series({
  locale,
  template,
  headline,
  summary,
}: Readonly<{
  locale: string;
  template: CatalogTemplate;
  headline: string;
  summary: string;
}>) {
  const { localize, label, site } = await getSeriesText(locale);
  const zh = locale === 'zh';
  const t = <K extends SeriesCopyKeys>(key: K): SeriesCopy[K] =>
    zh ? copy.zh[key] : localize(copy.en[key]);
  const name = template.name;
  const url = localizedSiteUrl(templatePath(template.id), locale);

  const faqSchema = {
    '@type': 'FAQPage',
    inLanguage: locale,
    '@id': `${url}#faq`,
    mainEntity: t('faq').map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  const videoSchema = {
    '@type': 'VideoObject',
    '@id': `${url}#samples`,
    name: headline,
    description: `${name} · ${t('showcaseIntro').slice(0, 160)}`,
    thumbnailUrl: new URL(SAMPLE_POSTER, envConfigs.app_url).href,
    contentUrl: new URL(SAMPLE_VIDEO, envConfigs.app_url).href,
    duration: 'PT30S',
    uploadDate: '2026-12-15T00:00:00Z',
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [faqSchema, videoSchema],
  };

  return (
    <main className="meme-series">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />

      <section className="meme-wrap" aria-labelledby="generator-heading">
        <header className="meme-detail-heading">
          <h1 id="generator-heading">{headline}</h1>
          <p>{summary}</p>
        </header>
        <TemplateStudio template={template.generator} />
      </section>

      <article className="meme-wrap meme-series-body">
        <nav className="meme-detail-crumbs" aria-label={name}>
          <Link href="/templates">{site('templates')}</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{name}</span>
        </nav>

        <section
          className="meme-series-section"
          aria-labelledby="series-showcase"
        >
          <h2 id="series-showcase">{t('showcaseHeading')}</h2>
          <p>{t('showcaseIntro')}</p>
          <figure className="meme-series-result-square">
            <div className="meme-sample-media">
              <LazyVideo
                src={SAMPLE_VIDEO}
                poster={SAMPLE_POSTER}
                sound
              />
            </div>
            <figcaption>
              {zh
                ? 'Olivia La Flaca 2 示例：El Chavo del 8 风格角色团的派对合唱'
                : localize('The Olivia La Flaca 2 sample: the El Chavo del 8-style crew singing at the party')}
            </figcaption>
          </figure>
          <h3>{t('castHeading')}</h3>
          <p>{t('castIntro')}</p>
          <ul className="meme-series-cast">
            {CAST_FRAMES.map((frame) => (
              <li key={frame.src} className="meme-series-photo">
                <img
                  src={frame.src}
                  alt={label(frame.alt)}
                  width={900}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
                <span>{label(frame.role)}</span>
                <small>{label(frame.photo)}</small>
              </li>
            ))}
          </ul>
          <p className="meme-series-note">{t('showNotes')}</p>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-beats"
        >
          <h2 id="series-beats">{t('beatsHeading')}</h2>
          <p>{t('beatsIntro')}</p>
          <div className="meme-series-meaning">
            {t('beats').map(({ t: time, p }) => (
              <div key={time}>
                <h3>{time}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-tutorial"
        >
          <h2 id="series-tutorial">{t('tutorialHeading')}</h2>
          <ol className="meme-detail-steps" role="list">
            {t('tutorial').map((step) => (
              <li key={step.h}>
                <h3>{step.h}</h3>
                <p>{step.p}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="meme-series-section" aria-labelledby="series-story">
          <h2 id="series-story">{t('storyHeading')}</h2>
          <h3>{t('whatTitle')}</h3>
          <p>{t('whatBody')}</p>
          <h3>{t('whyTitle')}</h3>
          <p>{t('whyBody')}</p>
          <h3>{t('timelineTitle')}</h3>
          <ol className="meme-series-timeline" role="list">
            {TIMELINE.map((item) => (
              <li key={item.date}>
                <time dateTime={item.date}>{item.date}</time>
                <span>{label([item.en, item.zh])}</span>
              </li>
            ))}
          </ol>
          <h3>{t('promptTitle')}</h3>
          <p>{t('promptIntro')}</p>
          <pre className="meme-series-prompt">{t('promptBody')}</pre>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-fix"
        >
          <h2 id="series-fix">{t('fixHeading')}</h2>
          <p>{t('fixIntro')}</p>
          <div className="meme-series-clarify">
            {t('fixes').map(({ q, a }) => (
              <div key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="meme-series-section" aria-labelledby="series-photo">
          <h2 id="series-photo">{t('photoTitle')}</h2>
          <p>{t('photoIntro')}</p>
          <div className="meme-series-meaning">
            {t('photoTips').map(({ h, p }) => (
              <div key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
          <h3>{t('scenesTitle')}</h3>
          <p>{t('scenesIntro')}</p>
          <div className="meme-series-meaning">
            {t('scenes').map(({ h, p }) => (
              <div key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
          <h3>{t('latestTitle')}</h3>
          <p>{t('latestBody')}</p>
          <h3>{t('creditsTitle')}</h3>
          <p>
            {t('creditsBody')}{' '}
            <Link className="meme-text-link" href="/pricing#credits">
              {site('pricing')} <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </p>
        </section>

        <section className="meme-series-section" aria-labelledby="series-faq">
          <h2 id="series-faq">{t('faqTitle')}</h2>
          <div className="meme-detail-faq">
            {t('faq').map(({ q, a }) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={17} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="meme-detail-action">
          <p>{t('next')}</p>
          <a className="meme-button" href="#generator">
            <ImagePlus size={16} aria-hidden="true" /> {name}
          </a>
        </div>
      </article>
    </main>
  );
}

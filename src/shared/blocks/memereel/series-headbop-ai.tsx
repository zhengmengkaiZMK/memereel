import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the Headbop AI keyword. It shares the
// generator-first screen with the other series pages but rearranges what
// follows — a second-by-second read of the clip replaces the anatomy grid, a
// three-trend comparison replaces the two-row clarify block, and a copyable
// recommended prompt plus photo-tips and scene lists give search engines and
// AI assistants a page shape that no other series page on the site uses.

const BASE = '/media/templates/headbop-ai';

type DuoPhoto = {
  src: string;
  alt: readonly [string, string];
  label: readonly [string, string];
};

const DUO_PHOTOS: readonly DuoPhoto[] = [
  {
    src: `${BASE}/upload-photo-1.jpg`,
    alt: [
      'Lead example photo: a young woman with space buns wearing pink over-ear headphones, laughing at the camera',
      '主角示例照片：扎丸子头、戴粉色头戴式耳机的年轻女生，对着镜头大笑',
    ],
    label: ['Photo 1 · bops on the left', '照片 1 · 左边点头'],
  },
  {
    src: `${BASE}/upload-photo-2.jpg`,
    alt: [
      'Second example photo: a young man with curly hair wearing purple over-ear headphones, grinning',
      '第二张示例照片：卷发、戴紫色头戴式耳机的年轻男生，咧嘴笑',
    ],
    label: ['Photo 2 · bops on the right', '照片 2 · 右边点头'],
  },
];

const RESULT_FRAMES: readonly { src: string; alt: readonly [string, string] }[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    alt: [
      'Frame from the Headbop AI sample video: both cut-out heads upright before the first nod',
      'Headbop AI 示例视频截帧：两个抠图头像在第一次点头前摆正',
    ],
  },
  {
    src: `${BASE}/showcase-photo-2.jpg`,
    alt: [
      'Frame from the Headbop AI sample video: both heads mid-bob as the beat lands',
      'Headbop AI 示例视频截帧：节拍落下时两个头像正在点头',
    ],
  },
  {
    src: `${BASE}/showcase-photo-3.jpg`,
    alt: [
      'Frame from the Headbop AI sample video: the heads tilt while the music notes drift past',
      'Headbop AI 示例视频截帧：头像侧倾，音符从旁边飘过',
    ],
  },
  {
    src: `${BASE}/showcase-photo-4.jpg`,
    alt: [
      'Frame from the Headbop AI sample video: both faces back upright between beats',
      'Headbop AI 示例视频截帧：两拍之间头像回正',
    ],
  },
  {
    src: `${BASE}/showcase-photo-5.jpg`,
    alt: [
      'Frame from the Headbop AI sample video: the closing nod with the equalizer bars bouncing',
      'Headbop AI 示例视频截帧：收尾点头，均衡器条跟着弹跳',
    ],
  },
];

const SAMPLE_CLIPS: readonly { slug: string; name: readonly [string, string]; note: readonly [string, string] }[] = [
  {
    slug: 'headbop-ai-row-1',
    name: ['Heads in a row · the guys', '排排点头 · 男生版'],
    note: ['Three heads, black stage, one by one', '三个头像、黑色舞台、轮流点头'],
  },
  {
    slug: 'headbop-ai-row-2',
    name: ['Heads in a row · mixed crew', '排排点头 · 混搭三人'],
    note: ['Three heads, black stage, all together', '三个头像、黑色舞台、一起点头'],
  },
  {
    slug: 'headbop-ai-trio-body',
    name: ['With body · spotlight trio', '带身体 · 聚光灯三人'],
    note: ['Full bodies on a lit stage', '聚光灯舞台上的完整人像'],
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2022',
    en: 'Hand-made headbop animations of anime, football and game characters start appearing on TikTok under #headbopanimation — editors cut the head out, place the pivot at the neck and keyframe every nod by hand.',
    zh: 'TikTok 上开始出现手工制作的 headbop 动画，主角是动漫、足球和游戏角色，话题是 #headbopanimation——作者手动抠头、把轴心钉在脖子上、每一拍打关键帧。',
  },
  {
    date: '2026-09-28',
    en: 'A row of fighter jets from one aircraft family, smallest to biggest, bops to a new fast phonk sound and starts the current wave. The post has since passed 2 million views.',
    zh: '一排同系列的战斗机从小到大排开，跟着一段新的快速 phonk 一起点头，带起了这一波。这条视频的播放量已超过 200 万。',
  },
  {
    date: '2026-10-03',
    en: 'F1 cars line up on the same sound for close to a million views, and game squads follow.',
    zh: 'F1 赛车用同一段声音排成一排，播放量接近 100 万，游戏小队随后跟上。',
  },
  {
    date: '2026-10-10',
    en: 'Four meme cats take over the row in an editing-app template — the version people copy most. Its launch post has 1.6 million views and the template more than 430,000 uses.',
    zh: '四只梗猫占领这一排的剪辑 App 模板——成为被模仿最多的版本。模板首发视频 160 万播放，模板本身被使用超过 43 万次。',
  },
  {
    date: '2026-12-11',
    en: 'Google’s AI Mode turns the headbop into a new spin-off: users discover it answers “make a vector animation … headbop” with a working interactive cartoon. The first posts reach 495,000 and 336,300 views the same evening.',
    zh: 'Google 的 AI Mode 把 headbop 玩出新花样：用户发现只要说「做一个 vector animation……headbop」，它就会给出能动的矢量动画。当晚最先发的两条帖子分别拿到 49.5 万和 33.63 万播放。',
  },
  {
    date: '2026-12-12',
    en: 'The prompt gets shared in captions, and a two-character vector headbop becomes the first post past 1 million views — 1.23 million views and 115,100 likes by the next day.',
    zh: '提示词开始出现在帖子文案里，一条双角色向量 headbop 成为首个破 100 万播放的帖子——第二天冲到 123 万播放、11.51 万点赞。',
  },
  {
    date: '2026-12-13',
    en: '#googleheadbop counts 235 videos and 1.03 million views, and the trend’s main sound sits in more than 2,200 videos.',
    zh: '#googleheadbop 已有 235 条视频、103 万播放，趋势的主音效进入了超过 2,200 条视频。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  beatsHeading: string;
  beatsIntro: string;
  beats: readonly { t: string; p: string }[];
  clarifyHeading: string;
  clarifyIntro: string;
  clarify: readonly { q: string; a: string }[];
  listHeading: string;
  listIntro: string;
  listNote: string;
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
  'Recreate the reference video shot for shot: two cut-out head-and-shoulder portraits with thin white sticker edges bob their heads side to side on every beat, over a mint-to-purple pastel gradient with floating music notes, sparkles and pastel equalizer bars. Photo 1 takes the left head, photo 2 the right head. Keep each face, hairstyle and accessory exactly as in its photo, keep the white sticker outline, the bob timing and the original sound. No text, no watermark.';

const RECOMMENDED_PROMPT_ZH =
  '逐镜复刻参考视频：两个带细白边的抠图头肩像在每一拍上左右点头，背景是薄荷绿到紫色的粉彩渐变，漂浮着音符、星光和粉彩均衡器条。照片 1 在左、照片 2 在右。每张脸、发型和配饰与照片完全一致，保留白边贴纸描边、点头节奏和原声音效。不加文字、无水印。';

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'The example video above is the Headbop AI duo edit: photo 1 — the young woman with the space buns — becomes the left head wearing pink headphones, and photo 2 — the young man with the curls — becomes the right head wearing purple. Both heads keep the white sticker outline and nod on every beat while the music notes drift past and the pastel equalizer bars bounce along the bottom. That is the whole trick: the effect does not redraw anyone, it cuts the head out of the photo you upload and bops it. Two photos, two heads, five seconds — and the three row clips below show what the same effect looks like with a whole lineup on a black stage.',
    showcaseHeading: 'Two photos in, one bopping duo out',
    showcaseIntro:
      'The Headbop AI video above was built from exactly the two portraits shown here. Photo 1 becomes the head on the left, photo 2 the head on the right — the generator keeps each face, hairstyle and accessory and adds the headphones, the sticker edge and the beat. Upload your own two photos in the generator and your duo gets the same treatment in five seconds.',
    beatsHeading: 'The clip, second by second',
    beatsIntro:
      'Five seconds is all the duo cut needs. Knowing what happens when makes it easier to check your own result — and easier to caption it.',
    beats: [
      {
        t: '0.0–1.0s',
        p: 'Both heads appear upright inside their white sticker outlines, the gradient sky, the music notes and the equalizer bars already in place. The first nod lands on the opening kick.',
      },
      {
        t: '1.0–2.5s',
        p: 'The heads settle into the bop: a short dip down, a soft tilt to the side, a small bounce back up. The notes and sparkles start drifting across the frame.',
      },
      {
        t: '2.5–4.0s',
        p: 'The bop continues unchanged — that repetition is the joke. Each nod lands exactly on the beat while the equalizer bars bounce along the bottom edge.',
      },
      {
        t: '4.0–5.0s',
        p: 'One last nod and the loop closes cleanly, so the clip restarts without a visible cut when it loops on TikTok, Reels or Shorts.',
      },
    ],
    clarifyHeading: 'Three trends share one word — do not mix them up',
    clarifyIntro:
      '“Headbop” means different edits to different people, and search results mix all of them. Here is the one-screen version of which is which.',
    clarify: [
      {
        q: 'The headbop edit (this page)',
        a: 'Cut-out heads with white sticker edges that nod to a phonk beat — a duo over a pastel gradient here, or a row of heads small to big on a black stage. Your photos stay real photos; nothing is redrawn. The row version has run on TikTok since 2022 and took off with the fighter jets on September 28, 2026.',
      },
      {
        q: 'The Google headbop (vector animation)',
        a: 'A December 11, 2026 spin-off: people ask Google’s AI Mode for “a vector animation … headbop”, screen-record the flat cartoon it draws and post it to a slowed phonk song. One drawn character instead of real photos, glowing rings instead of a pastel sky.',
      },
      {
        q: 'The head bop dance',
        a: 'A full-body dance trend where a real person nods, tilts and points on the beat. No cut-outs at all — if your result shows shoulders and arms moving, you made the dance, not the headbop edit.',
      },
    ],
    listHeading: 'Headbop AI video templates',
    listIntro:
      'Three more takes of the same effect are hosted here: two classic rows of cut-out heads on a black stage — one nodding one by one, one all together — and a with-body version that stands the whole crew on a spotlight stage. Every clip keeps the beat and the sticker treatment; only the cast changes. Watch any template, then generate your own duo from two photos in the generator above.',
    listNote:
      'These clips are trend-reference renditions produced for this page, not licensed site footage and not affiliated with or endorsed by TikTok or any record label. The headbop format itself runs on user-uploaded photos.',
    tutorialHeading: 'How to make a Headbop AI video',
    tutorial: [
      {
        h: 'Prepare two portraits',
        p: 'One person per photo, face clearly visible, front-on and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. Clean outlines against a simple background keep the white sticker edge neat — pets, babies and cartoon characters work too.',
      },
      {
        h: 'Order your duo',
        p: 'Photo 1 becomes the head on the left, photo 2 the head on the right. The generator keeps each face, hairstyle and accessory from its photo and adds the headphones and the sticker edge, so upload them in the order you want them to appear.',
      },
      {
        h: 'Generate and check the nods',
        p: 'Click Generate Video and wait a few minutes. Check that both faces still match their photos, that each nod lands on the beat, and that the sticker outlines stay clean. Swap a photo and rerun if needed — failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Why the Headbop AI trend took over',
    whatTitle: 'What the trend is',
    whatBody:
      'The headbop edit is a short looping clip where cut-out heads nod to a heavy phonk beat while nothing else moves. The classic version lines up three or four heads on a black stage from smallest to biggest, each taking a turn; the duo version on this page puts two headphone-wearing heads over a pastel equalizer. Editors used to build it by hand in Alight Motion or CapCut — cut out every head, set the neck pivot, keyframe each nod — and AI generators now do the whole edit from plain photos.',
    whyTitle: 'Why it exploded',
    whyBody:
      'The meme is a nodding family portrait: things from one “family” line up small to big and bob together, so viewers recognize the set — fighter jets, F1 cars, meme cats, your friend group, your pets. Hand-made versions existed since 2022, but the September 28, 2026 fighter-jet row gave the wave its sound, the October 10 four-cat template made it a fill-in-the-blanks grid anyone could use, and by December the Google vector-animation spin-off pushed headbop searches to a whole new audience. Because nothing is redrawn, the result always looks like the people you uploaded — which is exactly why everyone posts one.',
    timelineTitle: 'The timeline, from keyframes to AI',
    promptTitle: 'The recommended Headbop AI prompt',
    promptIntro:
      'The generator fills in a working prompt for you, and the admin-configured template prompt stays fully editable before you submit. If you write your own — here or on any other tool — this is the wording that produces the cleanest duo:',
    promptBody: RECOMMENDED_PROMPT_EN,
    photoTitle: 'Best photos for the Headbop AI effect',
    photoIntro:
      'The effect keeps your real face, so the photo decides everything. Four rules cover most of it:',
    photoTips: [
      {
        h: 'Face the camera',
        p: 'Front-on photos with both eyes visible bop best. A side profile turns into an odd shape once the head starts nodding.',
      },
      {
        h: 'Head and shoulders, well lit',
        p: 'The clip shows heads only, so a close head-and-shoulders crop gives the sticker edge more detail to work with. Bright, even light keeps skin tone consistent through every nod.',
      },
      {
        h: 'One subject per photo',
        p: 'Crop group shots down to the one person you want in that slot. Two faces in one photo can blend into one strange head.',
      },
      {
        h: 'Simple backgrounds cut cleanest',
        p: 'The sticker outline traces your head’s edge, so a plain wall beats a busy street. Leave a little space around the hair and ears — anything touching the crop edge gets flattened.',
      },
    ],
    scenesTitle: 'Where the Headbop AI video lands best',
    scenesIntro:
      'Any two people work, but these are the pairings that keep performing in feeds:',
    scenes: [
      {
        h: 'Best friends and couples',
        p: 'Two profile photos, one beat, an instant inside joke for the group chat — the caption names who nods harder.',
      },
      {
        h: 'Pets',
        p: 'A cat and a dog in headphones bopping together is the most-shared variant after the meme cats. Catch them sitting still for a sharp photo.',
      },
      {
        h: 'Coworkers and classmates',
        p: 'Monday you and Friday you, the intern and the boss — duo headbops are the lowest-effort team meme there is.',
      },
      {
        h: 'Streamers and fandoms',
        p: 'Two characters, two avatars, two idols — the format bills everyone equally, which is exactly the joke.',
      },
    ],
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of mid-December 2026 the headbop runs on two engines at once. The classic photo row keeps spreading through editing-app templates — the four-cat version alone passed 430,000 uses — while the Google vector-animation spin-off that started on December 11, 2026 pulled the word “headbop” into a completely new audience: #googleheadbop counted 235 videos and 1.03 million views within two days, and the trend’s main sound sat in more than 2,200 videos. You will also see it called head bop AI, headbop animation, head bop edit or, for the spin-off, google vector animation. Because it is a photo effect, not licensed footage, anyone with two clear photos can join.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'Generating a Headbop AI video is billed per second of output at the rate of the model you pick, so a five-second duo at 1080p costs more than the same clip at 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    faqTitle: 'Headbop AI FAQ',
    faq: [
      {
        q: 'What is the Headbop AI trend?',
        a: 'It is a short looping video effect where cut-out photos of heads nod to a phonk beat. The classic edit lines up three or four heads on a black stage, smallest to biggest; the duo version on this page bobs two headphone-wearing heads over a pastel equalizer. It grew out of hand-made Alight Motion edits from 2022 and became a mainstream TikTok wave in late 2026.',
      },
      {
        q: 'How do I make a Headbop AI video?',
        a: 'Upload two clear, front-facing portraits to the generator on this page and press Generate. The effect cuts each head out, adds the white sticker edge and the headphones, and bobs them on the beat for five seconds. No editing app, no keyframes, no prompt writing needed.',
      },
      {
        q: 'How many photos does the Headbop AI generator need?',
        a: 'Two. Photo 1 becomes the head on the left and photo 2 the head on the right. Each photo should show one person or pet, facing the camera, with the head and shoulders in frame.',
      },
      {
        q: 'What song do Headbop AI videos use?',
        a: 'Most headbop edits run on phonk — heavy 808 kicks with a cowbell melody at roughly 120–140 BPM. The duo sample keeps its own upbeat track with the sound already on it, so your export is ready to post without adding music.',
      },
      {
        q: 'Is Headbop AI the same as the Google headbop?',
        a: 'No. The Google headbop is a December 2026 trend where Google’s AI Mode draws a flat vector cartoon that bops its head, and users screen-record it. The headbop edit on this page keeps your real photo unredrawn and animates the cut-out head instead. Same word, different effect.',
      },
      {
        q: 'Can I use my dog, cat or a cartoon character?',
        a: 'Yes. Pets are the most-shared version of the row format, and a photo of a sitting cat or dog works in either slot of the duo. Cartoon and game characters work too — use images you have the right to share.',
      },
      {
        q: 'Why did my Headbop AI video come out with a weird face or a messy outline?',
        a: 'Three fixes cover most cases. If the face drifted, re-upload a sharper, better-lit photo where the person faces the camera. If the sticker edge looks ragged, use a photo with a simple background and some space around the hair. If the bop misses the beat, regenerate — the timing is redrawn each run.',
      },
      {
        q: 'How long does a Headbop AI video take and how much does it cost?',
        a: 'The duo cut is exactly five seconds. Generation takes a few minutes, and the cost is billed per second of output at the selected model’s rate — the generator shows the exact quote for your settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'Can I make a headbop without uploading photos of real people?',
        a: 'Yes. Pets, cartoon characters, drawings and memes all work — the effect only needs a clear head to cut out. Only share images you have the rights to, and do not use photos of people who have not agreed to appear.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to bop?',
  },
  zh: {
    showNotes:
      '上面这条示例就是 Headbop AI 的双人版：照片 1——扎丸子头的年轻女生——变成左边戴粉色耳机的头像，照片 2——卷发年轻男生——变成右边戴紫色耳机的头像。两个头像保留白边贴纸描边，在每一拍上点头，音符从旁边飘过，底部粉彩均衡器条跟着弹跳。窍门就在这里：这个效果不会重画任何人，它只是从你上传的照片里抠出头、让它跟着节拍点头。两张照片、两个头像、五秒钟——下面三条模板则展示了同一效果在黑色舞台上排成一整排的样子。',
    showcaseHeading: '两张照片进去，一对点头搭档出来',
    showcaseIntro:
      '上面的 Headbop AI 视频就是用这里展示的两张人像做出来的。照片 1 变成左边的头像，照片 2 变成右边的头像——生成器保留每张脸、发型和配饰，再补上耳机、贴纸描边和节拍。在生成器里上传你自己的两张照片，五秒钟就能得到同样的效果。',
    beatsHeading: '这条视频，一秒一秒看',
    beatsIntro:
      '双人版只需要五秒。搞清每一秒发生什么，你检查自己的成片会更轻松——配文案也一样。',
    beats: [
      {
        t: '0.0–1.0 秒',
        p: '两个头像在白边贴纸框里摆正出现，渐变天空、音符和均衡器条都已就位。第一个点头落在开场的鼓点上。',
      },
      {
        t: '1.0–2.5 秒',
        p: '两个头像进入点头节奏：短促下压、轻轻侧倾、小幅回弹。音符和星光开始飘过画面。',
      },
      {
        t: '2.5–4.0 秒',
        p: '点头动作保持不变——这种重复正是笑点所在。每一次点头都精准落在节拍上，均衡器条在底边跟着弹跳。',
      },
      {
        t: '4.0–5.0 秒',
        p: '最后一次点头，循环干净收尾——发到 TikTok、Reels 或 Shorts 上循环播放时看不出切点。',
      },
    ],
    clarifyHeading: '三个趋势共用一个词——别搞混了',
    clarifyIntro:
      '不同的人说「headbop」指的是不同剪辑，搜索结果也把它们混在一起。这一节一次讲清。',
    clarify: [
      {
        q: 'Headbop 剪辑（本页）',
        a: '带白边贴纸描边的抠图头像跟着 phonk 节拍点头——本页是粉彩渐变上的双人版，经典版是黑色舞台上一排从小到大的头像。你的照片保持真实照片，不会被重画。排排版本从 2022 年就在 TikTok 上流传，2026 年 9 月 28 日的战斗机版带起了这一波。',
      },
      {
        q: 'Google headbop（向量动画）',
        a: '2026 年 12 月 11 日出现的衍生玩法：让 Google 的 AI Mode「做一个 vector animation……headbop」，然后录屏它画出的扁平卡通，配慢速 phonk 发布。它是一个被画出来的角色，不是真实照片；背景是发光圆环而不是粉彩天空。',
      },
      {
        q: 'Head bop 舞蹈',
        a: '真人全身舞趋势：真人在节拍上点头、侧倾、指镜头。完全没有抠图——如果你的成品有肩膀和手臂在动，那是舞蹈，不是 headbop 剪辑。',
      },
    ],
    listHeading: 'Headbop AI 视频模板',
    listIntro:
      '本站还收录了同一效果的三个版本：两条经典的黑底排排点头——一条轮流点头、一条一起点头——以及一条带身体的聚光灯三人版。每条视频都保留节拍和贴纸描边，变的只是阵容。先看模板，再到上方生成器用两张照片生成你们的双人版。',
    listNote:
      '这些片段是为本页制作的效果演示，不是本站授权素材，与 TikTok 或任何唱片公司无关联也未被其认可。headbop 格式本身使用的是用户上传的照片。',
    tutorialHeading: '如何制作 Headbop AI 视频',
    tutorial: [
      {
        h: '准备两张人像',
        p: '每张一个人、正对镜头、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。纯色背景、轮廓干净的单人照，白边贴纸描得最整齐——宠物、宝宝和卡通角色也可以。',
      },
      {
        h: '给二人组排顺序',
        p: '照片 1 变成左边的头像，照片 2 变成右边的头像。生成器保留每张照片里的脸、发型和配饰，再补上耳机和贴纸描边，所以按你想要的出场顺序上传。',
      },
      {
        h: '生成并检查点头',
        p: '点击生成视频，等待几分钟。重点检查三件事：两张脸都和照片对得上、每次点头都落在节拍上、贴纸描边干净利落。不满意就换张照片重新生成——失败的单子会自动退积分。',
      },
    ],
    storyHeading: 'Headbop AI 为什么全网爆火',
    whatTitle: '这个趋势是什么',
    whatBody:
      'Headbop 剪辑是一条短循环视频：抠出来的头像跟着重拍 phonk 点头，其他一切都不动。经典版把三四个头像在黑色舞台上从小到大排开、轮流点头；本页的双人版让两个戴耳机的头像在粉彩均衡器上点头。过去大家要在 Alight Motion 或 CapCut 里手动做——抠每个头、把轴心钉在脖子上、每一拍打关键帧——现在 AI 生成器用普通照片就能完成整条剪辑。',
    whyTitle: '它为什么爆火',
    whyBody:
      '这个梗的本质是「会点头的全家福」：同一家族的东西从小到大站成一排、一起点头，观众一眼认出这套阵容——战斗机、F1 赛车、梗猫、你的朋友团、你的宠物。手工版从 2022 年就存在，但 2026 年 9 月 28 日的战斗机排给这一波配上了声音，10 月 10 日的四猫模板让它变成了谁都能往里填图的格子，到 12 月 Google 向量动画衍生玩法又把「headbop」搜索推向了全新的受众。因为照片不会被重画，成品永远像你上传的人——这正是人人都发一条的原因。',
    timelineTitle: '从关键帧到 AI 的时间线',
    promptTitle: 'Headbop AI 推荐提示词',
    promptIntro:
      '生成器会自动填入一条可用的提示词，后台配置的模板提示词在提交前也可以自由编辑。如果你想自己写——在本站或其他工具里——下面这条措辞做出来的双人版最干净：',
    promptBody: RECOMMENDED_PROMPT_ZH,
    photoTitle: 'Headbop AI 效果的最佳照片',
    photoIntro:
      '这个效果保留你的真实脸，所以照片决定一切。四条规则覆盖大多数情况：',
    photoTips: [
      {
        h: '正对镜头',
        p: '双眼可见的正脸照点头效果最好。侧脸照在头像开始点头后会变成奇怪的形状。',
      },
      {
        h: '头肩入镜、光线均匀',
        p: '视频里只显示头像，所以贴近头肩的构图能让白边描得更细。明亮均匀的光线让肤色在每次点头时保持一致。',
      },
      {
        h: '一张照片一个人',
        p: '合照请裁出你要放进那个槽位的那个人。一张照片里有两张脸可能会融成一个奇怪的头。',
      },
      {
        h: '背景越简单，描边越干净',
        p: '贴纸描边沿着头的轮廓走，纯色墙面胜过热闹街头。头发和耳朵周围留一点空隙——贴到裁剪边缘的部分会被压平。',
      },
    ],
    scenesTitle: 'Headbop AI 视频最适合这些场景',
    scenesIntro: '任意两个人都行，但这些组合在信息流里最能打：',
    scenes: [
      {
        h: '闺蜜和情侣',
        p: '两张头像照、一个节拍，群聊里的即时梗——文案来点名谁点得更起劲。',
      },
      {
        h: '宠物',
        p: '一只猫和一只狗戴着耳机一起点头，是梗猫之后传播最广的版本。拍照时让它们安静坐着。',
      },
      {
        h: '同事和同学',
        p: '周一的你和周五的你、实习生和老板——双人 headbop 是成本最低的团队梗。',
      },
      {
        h: '主播和饭圈',
        p: '两个角色、两个虚拟形象、两个偶像——这个格式给每个人同样的署名，而这正是笑点。',
      },
    ],
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月中旬，headbop 靠两条引擎同时扩散。经典照片排通过剪辑 App 模板持续传播——仅四猫版本的模板使用量就超过 43 万次；而 2026 年 12 月 11 日起步的 Google 向量动画衍生玩法把「headbop」这个词带进了全新的受众圈：#googleheadbop 两天内就有 235 条视频、103 万播放，趋势主音效进入了超过 2,200 条视频。它也被叫作 head bop AI、headbop animation、head bop edit，衍生玩法则叫 google vector animation。因为它是照片效果而不是授权素材，任何有两张清晰照片的人都能参与。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 Headbop AI 视频按输出秒数和所选模型的费率计费，同样的五秒 1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    faqTitle: 'Headbop AI 常见问题',
    faq: [
      {
        q: 'Headbop AI 趋势是什么？',
        a: '它是一种短循环视频效果：抠出来的照片头像跟着 phonk 节拍点头。经典版把三四个头像在黑色舞台上从小到大排开；本页的双人版让两个戴耳机的头像在粉彩均衡器上点头。它源自 2022 年起的手工 Alight Motion 剪辑，在 2026 年底成为 TikTok 的主流玩法。',
      },
      {
        q: '怎么制作 Headbop AI 视频？',
        a: '在本页生成器上传两张清晰的正脸人像，点击生成。效果会自动抠出每个头像、加上白边贴纸和耳机，让它们跟着节拍点头五秒。不需要剪辑 App、不需要关键帧、也不用写提示词。',
      },
      {
        q: 'Headbop AI 生成器需要几张照片？',
        a: '两张。照片 1 变成左边的头像，照片 2 变成右边的头像。每张照片应只有一个人或一只宠物，正对镜头，头肩入镜。',
      },
      {
        q: 'Headbop AI 视频用什么歌？',
        a: '大多数 headbop 剪辑用 phonk——重 808 底鼓加牛铃旋律，速度约 120–140 BPM。双人示例自带轻快的音轨且音效已在片内，导出后直接可发，不用另外配乐。',
      },
      {
        q: 'Headbop AI 和 Google headbop 是一回事吗？',
        a: '不是。Google headbop 是 2026 年 12 月的趋势：Google 的 AI Mode 画出一个会点头的扁平向量卡通，用户录屏发布。本页的 headbop 剪辑保留你的真实照片不重画，只让抠图头像动起来。同一个词，不同的效果。',
      },
      {
        q: '可以用我的狗、猫或卡通角色吗？',
        a: '可以。宠物是排排版本里传播最广的主角，坐姿清晰猫狗照放进双人版任何槽位都行。卡通和游戏角色也可以——只使用你有权分享的图片。',
      },
      {
        q: '生成的视频脸变形了、白边乱了怎么办？',
        a: '三种情况分别处理：脸漂移了，换一张更清晰、光线更好、正对镜头的照片重新上传；白边毛糙，换一张背景简单、头发周围留有空隙的照片；点头没踩上节拍，重新生成即可——每次生成的节奏都会重画。',
      },
      {
        q: '生成要多久、要多少积分？',
        a: '双人版固定五秒。生成需要几分钟，费用按输出秒数和所选模型的费率计费——提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '不上传真人照片可以做 headbop 吗？',
        a: '可以。宠物、卡通角色、手绘和梗图都行——效果只需要一个清晰的头用来抠图。只分享你有权使用的图片，未经本人同意不要使用他人照片。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好点头了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function HeadbopAiSeries({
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
  const base = new URL(`${BASE}/`, envConfigs.app_url).href;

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
    '@type': 'ItemList',
    '@id': `${url}#samples`,
    name: t('listHeading'),
    itemListElement: SAMPLE_CLIPS.map((clip, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'VideoObject',
        name: label(clip.name),
        description: `${name} · ${label(clip.name)} · ${label(clip.note)}`,
        thumbnailUrl: `${base}${clip.slug}-poster.jpg`,
        contentUrl: `${base}${clip.slug}.mp4`,
        duration: 'PT10S',
        uploadDate: '2026-12-15T00:00:00Z',
      },
    })),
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
          <ul className="meme-series-cast">
            {DUO_PHOTOS.map((photo) => (
              <li key={photo.src} className="meme-series-photo">
                <img
                  src={photo.src}
                  alt={label(photo.alt)}
                  width={450}
                  height={550}
                  loading="lazy"
                  decoding="async"
                />
                <span>{label(photo.label)}</span>
              </li>
            ))}
          </ul>
          <figure className="meme-series-result-square">
            <div className="meme-sample-media">
              <LazyVideo
                src="/media/templates/headbop-ai.mp4"
                poster={`${BASE}/headbop-ai-duo-poster.jpg`}
                sound
              />
            </div>
            <figcaption>{zh ? '用这两张照片生成的 Headbop AI 效果' : localize('The Headbop AI result built from these two portraits')}</figcaption>
          </figure>
          <ul className="meme-series-frames">
            {RESULT_FRAMES.map((frame) => (
              <li key={frame.src} className="meme-series-photo">
                <img
                  src={frame.src}
                  alt={label(frame.alt)}
                  width={1000}
                  height={800}
                  loading="lazy"
                  decoding="async"
                />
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
          aria-labelledby="series-clarify"
        >
          <h2 id="series-clarify">{t('clarifyHeading')}</h2>
          <p>{t('clarifyIntro')}</p>
          <div className="meme-series-clarify">
            {t('clarify').map(({ q, a }) => (
              <div key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-list"
        >
          <h2 id="series-list">{t('listHeading')}</h2>
          <p>{t('listIntro')}</p>
          <ul className="meme-series-list">
            {SAMPLE_CLIPS.map((clip) => (
              <li key={clip.slug} className="meme-series-clip">
                <div className="meme-sample-media">
                  <LazyVideo
                    src={`${BASE}/${clip.slug}.mp4`}
                    poster={`${BASE}/${clip.slug}-poster.jpg`}
                    quality="card"
                    sound
                  />
                  <span className="meme-template-duration">0:10</span>
                </div>
                <b>{label(clip.name)}</b>
                <span>{label(clip.note)}</span>
              </li>
            ))}
          </ul>
          <p className="meme-series-note">{t('listNote')}</p>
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
          <h3>{t('photoTitle')}</h3>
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

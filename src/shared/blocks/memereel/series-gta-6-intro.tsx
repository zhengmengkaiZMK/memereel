import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the GTA 6 Intro keyword.
// Unlike the To Me, My X-Men page it is modelled on: the cast showcase comes
// straight after the generator, an anatomy section breaks the intro into its
// four building blocks, a unique clarification section separates the intro
// trend from the GTA 6 loading-screen trend, and the clip list hosts the
// six takes in a landscape grid — so search engines read a distinct page
// rather than a templated copy.

const BASE = '/media/templates/gta-6-intro';

type CastPhoto = {
  src: string;
  alt: readonly [string, string];
  label: readonly [string, string];
};

const CAST_PHOTOS: readonly CastPhoto[] = [
  {
    src: `${BASE}/upload-photo-1.jpg`,
    alt: [
      'Lead example photo: a young man in a tan cap and fleece hoodie in front of the sunset band',
      '主角示例照片：反戴卡其棒球帽、穿摇粒绒外套的年轻人，背后是日落色带',
    ],
    label: ['Photo 1 · opens the band', '照片 1 · 开场色带'],
  },
  {
    src: `${BASE}/upload-photo-2.jpg`,
    alt: [
      'Crew example photo: a young man in a black durag and glasses showing off chain pendants',
      '班底示例照片：戴黑色头巾和眼镜、亮出项链吊坠的年轻人',
    ],
    label: ['Photo 2 · second slide-in', '照片 2 · 第二个滑入'],
  },
  {
    src: `${BASE}/upload-photo-3.jpg`,
    alt: [
      'Crew example photo: a young man with mirrored sunglasses at the left edge of the band',
      '班底示例照片：站在色带左端、戴反光墨镜的年轻人',
    ],
    label: ['Photo 3 · third slide-in', '照片 3 · 第三个滑入'],
  },
  {
    src: `${BASE}/upload-photo-4.jpg`,
    alt: [
      'Crew example photo: a young man in a grey hoodie throwing a hand sign',
      '班底示例照片：穿灰色卫衣比手势的年轻人',
    ],
    label: ['Photo 4 · fourth slide-in', '照片 4 · 第四个滑入'],
  },
  {
    src: `${BASE}/upload-photo-5.jpg`,
    alt: [
      'Crew example photo: a young man in a black suit and glasses who closes the intro and fills a cover tile',
      '班底示例照片：穿黑西装戴眼镜、收尾并登上封面瓷砖的年轻人',
    ],
    label: ['Photo 5 · title card & cover tiles', '照片 5 · 标题卡与封面瓷砖'],
  },
];

const SHOWCASE_FRAMES: readonly { src: string; alt: readonly [string, string] }[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    alt: [
      'Frame from the example video: the first cut-out portrait resting on the sunset band',
      '示例视频截帧：第一个抠图人像落在日落色带上',
    ],
  },
  {
    src: `${BASE}/showcase-photo-2.jpg`,
    alt: [
      'Frame from the example video: two portraits stacked along the band',
      '示例视频截帧：两个人像沿色带排开',
    ],
  },
  {
    src: `${BASE}/showcase-photo-3.jpg`,
    alt: [
      'Frame from the example video: the band filled with the whole cast as the camera pushes in',
      '示例视频截帧：色带站满全员，镜头推近',
    ],
  },
  {
    src: `${BASE}/showcase-photo-4.jpg`,
    alt: [
      'Frame from the example video: the bold game title card wipe',
      '示例视频截帧：粗体游戏标题卡擦除切换',
    ],
  },
  {
    src: `${BASE}/showcase-photo-5.jpg`,
    alt: [
      'Frame from the example video: the closing cover tiles reused as game-cover art',
      '示例视频截帧：结尾复用人像的封面瓷砖',
    ],
  },
];

type SampleClip = {
  slug: string;
  name: readonly [string, string];
  views: string;
  source?: string;
};

const SAMPLE_CLIPS: readonly SampleClip[] = [
  {
    slug: 'gta-6-intro-original',
    name: ['The original intro', '原版开场'],
    views: '199K',
    source: 'https://www.tiktok.com/@zunscapcut',
  },
  {
    slug: 'gta-6-intro-newjeans',
    name: ['NewJeans as the Vice City crew', 'NewJeans 版 Vice City 班底'],
    views: '4.1M',
    source: 'https://www.tiktok.com/@basuriada',
  },
  {
    slug: 'gta-6-intro-avengers',
    name: ['Avengers as GTA 6', '复仇者联盟版 GTA 6'],
    views: '1.6M · 638K likes',
    source: 'https://www.tiktok.com/@maga4aedits',
  },
  {
    slug: 'gta-6-intro-ariana',
    name: ['The eras of Ariana Grande', 'Ariana Grande 的各个时期'],
    views: '1.6M',
  },
  {
    slug: 'gta-6-intro-stranger-things',
    name: ['Stranger Things, Vice City cut', '怪奇物语 · Vice City 剪辑版'],
    views: '1.2M',
  },
  {
    slug: 'gta-6-intro-blackpink',
    name: ['BLACKPINK, four leads', 'BLACKPINK 四主角'],
    views: '1.1M',
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2026-09-01',
    en: 'Creator @zunscapcut posts the “GTA 6 Intro Game Trend” CapCut template with its own sound — the birth of the format.',
    zh: '创作者 @zunscapcut 发布「GTA 6 Intro Game Trend」CapCut 模板和专属音效——这个格式就此诞生。',
  },
  {
    date: '2026-09-25',
    en: 'Pets take it mainstream: a cat edit passes 1.5 million plays, a white dog follows with 1.7 million the next day, and “Grand Theft Pug” is born.',
    zh: '宠物版把趋势带上主流：小猫剪辑破 150 万播放，第二天白狗版 170 万，「Grand Theft Pug」就此诞生。',
  },
  {
    date: '2026-11-18',
    en: 'GTA VI launch week. Friends, K-pop groups and pet squads post new intros daily as everyone wants in on the release.',
    zh: 'GTA VI 发售周。朋友团、K-pop 组合和宠物班底每天出新开场——谁都想沾发售的热度。',
  },
  {
    date: '2026-11-20',
    en: 'A NewJeans edit hits 4.1 million plays, the biggest video on the sound.',
    zh: 'NewJeans 版冲到 410 万播放，成为这条音效下播放量最高的视频。',
  },
  {
    date: '2026-11-22',
    en: '“Avengers as GTA 6” becomes the most-liked take with 638 thousand likes.',
    zh: '「Avengers as GTA 6」以 63.8 万赞成为点赞最高的版本。',
  },
  {
    date: '2026-11-24',
    en: 'The CapCut template passes 1.5 million total uses — about 17,800 new videos a day.',
    zh: 'CapCut 模板总使用量突破 150 万次——平均每天新增约 17,800 条视频。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  showcaseFigure: readonly string[];
  anatomyHeading: string;
  anatomyIntro: string;
  anatomy: readonly { h: string; p: string }[];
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
  latestTitle: string;
  latestBody: string;
  creditsTitle: string;
  creditsBody: string;
  faqTitle: string;
  faq: readonly { q: string; a: string }[];
  next: string;
};

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'The example video below is the Avengers cast living inside the GTA 6 opening: Iron Man takes the lead slot on the sunset band, Black Widow, Captain America and the Scarlet Witch slide in one by one during the push-in, and Loki rides the title-card band and lands on a cover tile. The five photos above are exactly those five heroes, one per photo, matched to one slot each. That is the whole trick of the trend — any cast, game-cover billing — and it works the same way for your people: upload one person per photo, facing the camera, clean outline, no other people in frame. Leave any slot empty and the original character keeps that spot.',
    showcaseHeading: 'The Avengers, re-shot as the GTA 6 crew',
    showcaseIntro:
      'The example video underneath drops the Avengers into the fan-made GTA 6 opening — Iron Man, Black Widow, Captain America, the Scarlet Witch and Loki take the five slots as white-edged cut-outs over the sunset band. The generator below rebuilds the same format around your people: it takes up to five clear portraits, one per slot, so your crew gets the same cover billing the heroes get here.',
    showcaseFigure: [
      'The example result built from these portraits — the Avengers edit',
      '用这组照片生成的示例效果——复仇者联盟版',
    ],
    anatomyHeading: 'What the intro is made of',
    anatomyIntro:
      'The whole format runs on four building blocks. Knowing what each one does makes your casting — and your caption — funnier.',
    anatomy: [
      {
        h: 'The sunset band',
        p: 'A tilted strip of pink-and-orange Vice City sky with palm silhouettes slides across a deep purple frame. It is the stage every character stands on.',
      },
      {
        h: 'The cut-out cast',
        p: 'Portraits with thin white edges slide in from the sides and stack along the band, biggest first. Your photo order decides who arrives when.',
      },
      {
        h: 'The title card',
        p: 'At about six seconds the band wipes into a bold pink-and-orange game logo. A second band then carries one more character in.',
      },
      {
        h: 'The cover tiles',
        p: 'The clip ends on a row of square tiles that reuse the portraits as game-cover art — the part people screenshot for their caption.',
      },
    ],
    clarifyHeading: 'Intro or loading screen? Know the difference',
    clarifyIntro:
      'Two different GTA 6 photo trends are circulating at the same time. They get mixed up constantly, so here is the one-screen version.',
    clarify: [
      {
        q: 'The GTA 6 intro trend (this page)',
        a: 'Widescreen 16:9, eleven seconds. Your photos stay as cut-out portraits that slide into the sunset band, followed by a title card and cover tiles. It holds a whole cast — up to five people, pets or objects on this page.',
      },
      {
        q: 'The GTA 6 loading screen trend (a different trend)',
        a: 'Vertical, one photo. AI redraws your picture as a hand-painted loading screen with the game’s UI frame. No band, no cast, no eleven-second cut — if your result is a single still image, you made a loading screen, not an intro.',
      },
    ],
    listHeading: 'GTA 6 Intro video templates',
    listIntro:
      'Six takes on the trend are hosted here: the original @zunscapcut format that started it, the NewJeans edit that topped the sound, the most-liked “Avengers as GTA 6”, Ariana Grande’s eras, a Stranger Things cut and BLACKPINK’s four leads. Every clip keeps the band, the timing and the original sound — only the cast changes. Watch any template, then generate your own version from your photos in the generator above.',
    listNote:
      'View counts are the TikTok plays reported when these clips were added. The clips are trend references, not licensed site footage, and are not affiliated with or endorsed by Rockstar Games.',
    tutorialHeading: 'How to make a GTA 6 Intro video',
    tutorial: [
      {
        h: 'Prepare up to five portraits',
        p: 'One person per photo, face clearly visible, front-on and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. Clean outlines against a simple background cut best — pets and objects work too.',
      },
      {
        h: 'Order the crew',
        p: 'Photo one opens the band and gets the most screen time — put the lead there; the one who is “always late” goes last. Photos two to five slide in during the push-in, and photo five also lands on the title-card band and a cover tile.',
      },
      {
        h: 'Generate and check the roll call',
        p: 'Click Generate Video and wait a few minutes. Check that every cut-out keeps the face from its photo, the title card lands at about six seconds, and the cover tiles reuse the whole cast. Swap a photo and rerun if needed — failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Why the GTA 6 Intro trend took over the internet',
    whatTitle: 'What the trend is',
    whatBody:
      'The GTA 6 Intro trend is an eleven-second TikTok edit that mimics the opening of the game: a Vice City sunset band, cut-out portraits sliding in like heroes getting cover billing, a bold title card, and square cover tiles at the end. Creators cast their K-pop groups, their friends, their pets — even a Red Bull can — and the format never changes, so the joke lands the second you recognise the cast.',
    whyTitle: 'Why it exploded',
    whyBody:
      'The format rode GTA VI’s launch week, when everyone wanted a piece of the release. Casting is the joke: a game intro promises a crew of stars, so “who would you put in yours” is a question every fandom already has an answer to. The CapCut template made the first wave easy, the fixed eleven-second cut and shared sound made thousands of versions feel like one giant inside joke, and pets turned it into a format anyone with a phone could join. By November 24 the template had passed 1.5 million uses.',
    timelineTitle: 'The timeline, from template to peak',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of late November 2026 the trend is at its peak: the template gains roughly 17,800 uses a day, about 122,000 videos run on the original sound, and new casts — school classes, offices, football squads, more pets — still post daily. You will also see it called gta 6 intro game trend, gta 6 intro trend capcut or #gta6intro. Because it is a fan-made format, no gameplay is involved and you do not need to own the game to make one.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'Generating a GTA 6 Intro video is billed per second of output at the rate of the model you pick, so an eleven-second clip at 1080p costs more than the same clip at 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    faqTitle: 'GTA 6 Intro FAQ',
    faq: [
      {
        q: 'What is the GTA 6 Intro trend?',
        a: 'It is a fan-made, eleven-second TikTok format styled like the opening of GTA VI: a Vice City sunset band, cut-out portraits that slide in as the cast, a bold title card at about six seconds and square cover tiles at the end. It started as a CapCut template by @zunscapcut on September 1, 2026 and grew into one of the biggest trends around the game’s launch.',
      },
      {
        q: 'Is this the real GTA 6 opening?',
        a: 'No. The trend uses GTA VI’s marketing art style — the Vice City sunset palette — but contains no gameplay and no Rockstar footage. It is a fan format, which is exactly why anyone can cast their own crew without owning the game.',
      },
      {
        q: 'How many photos does the generator need?',
        a: 'Up to five. Photo one takes the lead position on the band and gets the most screen time; photos two to five slide in during the camera push-in, and photo five also joins the title-card band and a cover tile. Every slot is optional — an empty slot keeps the character who is already in the clip.',
      },
      {
        q: 'Do I need CapCut?',
        a: 'No. The original wave was made by cutting photos by hand in the CapCut template, but this generator does the whole edit with AI: pick the clip, upload your photos, and the band, the title card, the cover tiles and the sound are assembled for you in one eleven-second cut with no watermark.',
      },
      {
        q: 'Can I use my dog, cat or other pets?',
        a: 'Yes — pets made the trend mainstream. The cat edit that started the pet wave passed 1.5 million plays, and the white dog “Grand Theft Pug” followed with 1.7 million. Pets or objects work in any slot.',
      },
      {
        q: 'What song does the GTA 6 Intro trend use?',
        a: 'The original sound posted with @zunscapcut’s template — on TikTok it shows as “original sound - zunscapcut”. Searches for “gta 6 intro song” usually refer to music inside the actual game, which is a different thing.',
      },
      {
        q: 'Is this the same as the GTA 6 loading screen trend?',
        a: 'No. The loading screen trend is vertical and redraws one photo as a hand-painted loading screen with the game’s UI. The intro trend keeps your photos as cut-out portraits, runs widescreen at eleven seconds, and holds a whole cast. Both are GTA 6 photo trends, but they make completely different videos.',
      },
      {
        q: 'How many credits does a GTA 6 Intro video cost?',
        a: 'The cost is billed per second of output at the selected model’s rate, so the full eleven seconds at 1080p costs more than at 720p. The generator shows the exact quote for your chosen settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'My cast came out in the wrong order or a face drifted. How do I fix it?',
        a: 'Three fixes cover most cases. If the slide-in order is wrong, re-upload the photos in the order you want them to appear — lead first. If a face drifts or the cut-out edge looks messy, use a higher-contrast photo with an even light and a simple background, one person per frame. If it keeps failing, switch to another available model in the generator.',
      },
      {
        q: 'Who should I cast in my intro?',
        a: 'Whoever your caption promises: your friend group, your K-pop bias list, your football five-a-side, your pets, the whole office. The joke works because the format bills everyone like a game cover — so cast against type and let the quiet one take the lead slot.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to cast your crew?',
  },
  zh: {
    showNotes:
      '下面这条示例视频，就是把复仇者联盟的英雄们放进了 GTA 6 的开场：钢铁侠占日落色带的主角位，黑寡妇、美国队长和绯红女巫在镜头推近时依次滑入，Loki 登上标题卡色带、落进封面瓷砖。上面的五张照片就是这五位英雄，一张对应一个槽位。这正是这个趋势的全部窍门——任何阵容，都能拿到游戏封面式的署名——换成你的人也一样：每张照片一个人、正对镜头、轮廓干净、画面里没有其他人。任何槽位留空，原片里已有的角色会继续守在那个位置。',
    showcaseHeading: '复仇者联盟，重新演绎成 GTA 6 班底',
    showcaseIntro:
      '下面的示例视频把复仇者联盟的英雄们放进了同人 GTA 6 开场——钢铁侠、黑寡妇、美国队长、绯红女巫和 Loki 以白边抠图的形式站上日落色带的五个槽位。下方的生成器会用你的人重排同样的格式：最多上传五张清晰人像，一个槽位一张，你的班底也能像这里的英雄一样拿到封面署名。',
    showcaseFigure: [
      '用这组照片生成的示例效果——复仇者联盟版',
      '用这组照片生成的示例效果——复仇者联盟版',
    ],
    anatomyHeading: '这条开场由什么组成',
    anatomyIntro:
      '整个格式靠四个积木搭起来。搞懂每一块的作用，你的选角——和你的文案——会更有梗。',
    anatomy: [
      {
        h: '日落色带',
        p: '一条粉橙色的 Vice City 天空色带带着棕榈剪影，斜着滑过深紫色画框。它是所有角色站立的舞台。',
      },
      {
        h: '抠图阵容',
        p: '带细白边的人像从两侧滑入、沿色带排开，个头最大的最先登场。你的照片顺序决定出场顺序。',
      },
      {
        h: '标题卡',
        p: '约第六秒，色带擦除切换成粉橙色的大号游戏 Logo。随后第二条色带再送进一位角色。',
      },
      {
        h: '封面瓷砖',
        p: '结尾是一排方形瓷砖，把前面的人像复用成游戏封面图——大家截图配文案的就是这一帧。',
      },
    ],
    clarifyHeading: 'Intro 还是加载屏？别搞混了',
    clarifyIntro:
      '现在同时在流传两个 GTA 6 照片趋势，经常被弄混，这一节一次讲清。',
    clarify: [
      {
        q: 'GTA 6 Intro 趋势（本页）',
        a: '横屏 16:9，十一秒。你的照片保持抠图人像形式滑进日落色带，接标题卡和封面瓷砖。它能装下一整个班底——本页最多五个人、宠物或物品。',
      },
      {
        q: 'GTA 6 加载屏趋势（另一个趋势）',
        a: '竖屏，一张照片。AI 把你的图重绘成手绘风加载屏，带上游戏的 UI 边框。没有色带、没有班底、没有十一秒剪辑——如果你的成品是一张静态图，那你做的是加载屏，不是开场。',
      },
    ],
    listHeading: 'GTA 6 Intro 视频模板',
    listIntro:
      '本站收录了这个趋势的六个版本：发起格式的 @zunscapcut 原版、音效下播放最高的 NewJeans 版、点赞最高的「Avengers as GTA 6」、Ariana Grande 的各个时期、怪奇物语剪辑版，以及 BLACKPINK 四主角版。每条视频都保留色带、节奏和原声音效——变的只是阵容。先看模板，再到上方生成器用自己的照片生成你的版本。',
    listNote:
      '播放量是收录这些视频时统计的 TikTok 数据。这些片段是趋势参考，不是本站授权素材，与 Rockstar Games 无关联也未被其认可。',
    tutorialHeading: '如何制作 GTA 6 Intro 视频',
    tutorial: [
      {
        h: '准备最多五张人像',
        p: '每张一个人、正对镜头、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。纯色背景、轮廓干净的单人照抠图最干净——宠物和物品也行。',
      },
      {
        h: '给班底排顺序',
        p: '照片一开场且出镜最多——主角放第一张；「总是迟到的那位」压轴。照片二到五在镜头推近时依次滑入，照片五还会登上标题卡色带和一块封面瓷砖。',
      },
      {
        h: '生成并检查点名',
        p: '点击生成视频，等待几分钟。重点检查三件事：每个抠图都保持照片里的脸、标题卡约在第六秒落下、封面瓷砖复用了整个班底。不满意就换张照片重新生成——失败的单子会自动退积分。',
      },
    ],
    storyHeading: '「GTA 6 Intro」为什么全网爆火',
    whatTitle: '这个趋势是什么',
    whatBody:
      'GTA 6 Intro 趋势是一条十一秒的 TikTok 剪辑，模仿游戏开场：Vice City 日落色带、像获得封面位一样依次滑入的抠图人像、粗体标题卡，结尾一排方形封面瓷砖。创作者把自己的 K-pop 组合、朋友、宠物——甚至一罐红牛——排成班底，格式永远不变，所以你一认出阵容，笑点就到了。',
    whyTitle: '它为什么爆火',
    whyBody:
      '它蹭上了 GTA VI 发售周——人人都想沾一沾发布的热度。选角本身就是笑点：游戏开场承诺的是一整队明星，所以「你的开场会放谁」是每个粉丝圈都已经有答案的问题。CapCut 模板降低了第一波的门槛，固定的十一秒剪辑和统一音效让成千上万个版本像同一个大型圈内梗，而宠物版让它变成了有手机就能玩格式。到 11 月 24 日，模板使用量已突破 150 万次。',
    timelineTitle: '从模板到巅峰的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 11 月下旬，趋势正处在顶峰：模板每天新增约 17,800 次使用，原声音效下已有约 122,000 条视频，新班底——班级、办公室、足球队、更多宠物——仍在每天出现。它也被叫作 gta 6 intro game trend、gta 6 intro trend capcut 或 #gta6intro。因为这是同人格式，不涉及任何游戏画面，做它也不需要拥有游戏。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 GTA 6 Intro 视频按输出秒数和所选模型的费率计费，同样的十一秒 1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    faqTitle: 'GTA 6 Intro 常见问题',
    faq: [
      {
        q: 'GTA 6 Intro 趋势是什么？',
        a: '它是一条同人十一秒 TikTok 格式，模仿 GTA VI 的开场：Vice City 日落色带、作为班底依次滑入的抠图人像、约第六秒的粗体标题卡、结尾的方形封面瓷砖。它源自 @zunscapcut 2026 年 9 月 1 日发布的 CapCut 模板，随后成为游戏发售前后最大的趋势之一。',
      },
      {
        q: '这是游戏里真正的开场吗？',
        a: '不是。这个趋势借用了 GTA VI 的营销美术风格——Vice City 日落配色——但不包含任何游戏画面和 Rockstar 素材。正因为它是同人格式，谁都可以不用拥有游戏就排出自己的班底。',
      },
      {
        q: '生成器需要几张照片？',
        a: '最多五张。照片一占色带上的主角位、出镜最多；照片二到五在镜头推近时依次滑入，照片五还会登上标题卡色带和一块封面瓷砖。每个槽位都是可选的——留空的位置由原片里已有的角色补上。',
      },
      {
        q: '一定要用 CapCut 吗？',
        a: '不用。最初一波是大家在 CapCut 模板里手动抠图做出来的，但本站的生成器用 AI 完成整条剪辑：选片段、传照片，色带、标题卡、封面瓷砖和音效会在一条十一秒成片里自动拼好，无水印。',
      },
      {
        q: '能用我的狗、猫或其他宠物吗？',
        a: '能——宠物版正是把趋势带上主流的功臣。开启宠物浪潮的小猫剪辑破 150 万播放，白狗版「Grand Theft Pug」跟到 170 万。任何槽位都可以放宠物或物品。',
      },
      {
        q: 'GTA 6 Intro 趋势用什么歌？',
        a: '用 @zunscapcut 模板自带的原声——在 TikTok 上显示为「original sound - zunscapcut」。搜「gta 6 intro song」通常指的是游戏本体的开场音乐，那是另一回事。',
      },
      {
        q: '它和 GTA 6 加载屏趋势是一样的吗？',
        a: '不一样。加载屏趋势是竖屏、把一张照片重绘成手绘风加载屏并带上游戏 UI。Intro 趋势让你的照片保持抠图人像，横屏十一秒，能装下一整个班底。两者都是 GTA 6 照片趋势，但成品完全不同。',
      },
      {
        q: '生成一条 GTA 6 Intro 视频要多少积分？',
        a: '按输出秒数和所选模型的费率计费，同样的十一秒 1080p 比 720p 贵。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '班底出场顺序错了，或者人脸变了，怎么解决？',
        a: '三种情况分别处理：滑入顺序不对，按你希望的出场顺序重新上传照片——主角在最前；人脸漂移或抠图边缘凌乱，换一张光线均匀、背景简单、对比度更高且画面里只有一个人的照片；反复失败就在生成器里换一个模型。',
      },
      {
        q: '我的开场该排谁？',
        a: '排你的文案承诺的人：朋友团、你的追星名单、五人制球队、宠物、全办公室。这个格式的笑点在于它像游戏封面一样给每个人署名——所以反着选角，让最安静的那位当主角。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好排你的班底了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function Gta6IntroSeries({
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
        description: `${name} · ${label(clip.name)} · ${t('listIntro')}`,
        thumbnailUrl: `${base}${clip.slug}-poster.jpg`,
        contentUrl: `${base}${clip.slug}.mp4`,
        duration: 'PT11S',
        uploadDate: '2026-12-12T00:00:00Z',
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
            {CAST_PHOTOS.map((photo) => (
              <li key={photo.src} className="meme-series-photo">
                <img
                  src={photo.src}
                  alt={label(photo.alt)}
                  width={520}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
                <span>{label(photo.label)}</span>
              </li>
            ))}
          </ul>
          <figure className="meme-series-result-wide">
            <div className="meme-sample-media">
              <LazyVideo
                src={`${BASE}/gta-6-intro-avengers.mp4`}
                poster={`${BASE}/gta-6-intro-avengers-poster.jpg`}
                sound
              />
            </div>
            <figcaption>{t('showcaseFigure')[0]}</figcaption>
          </figure>
          <ul className="meme-series-frames">
            {SHOWCASE_FRAMES.map((frame) => (
              <li key={frame.src} className="meme-series-photo">
                <img
                  src={frame.src}
                  alt={label(frame.alt)}
                  width={854}
                  height={480}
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
          aria-labelledby="series-anatomy"
        >
          <h2 id="series-anatomy">{t('anatomyHeading')}</h2>
          <p>{t('anatomyIntro')}</p>
          <div className="meme-series-meaning">
            {t('anatomy').map(({ h, p }) => (
              <div key={h}>
                <h3>{h}</h3>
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
          <ul className="meme-series-list meme-series-list-landscape">
            {SAMPLE_CLIPS.map((clip) => (
              <li key={clip.slug} className="meme-series-clip">
                <div className="meme-sample-media">
                  <LazyVideo
                    src={`${BASE}/${clip.slug}.mp4`}
                    poster={`${BASE}/${clip.slug}-poster.jpg`}
                    quality="card"
                    sound
                  />
                  <span className="meme-template-duration">0:11</span>
                </div>
                <b>{label(clip.name)}</b>
                <span>
                  {clip.views} · TikTok
                  {clip.source && (
                    <a
                      href={clip.source}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label(clip.name)}
                    >
                      {' '}
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </span>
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

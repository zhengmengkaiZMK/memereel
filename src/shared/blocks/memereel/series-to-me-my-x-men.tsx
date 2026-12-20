import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the to-me-my-x-men keyword.
// Arranged unlike the shared detail layout and the shake-it-off series page:
// after the generator it explains what the call means, then the squad
// showcase, the hosted clip list, the tutorial, the trend story and FAQ —
// so search engines read a distinct page rather than a templated copy.
// The brief asks for no prompt section on this page.

type SquadPhoto = {
  src: string;
  alt: readonly [string, string];
  label: readonly [string, string];
};

const SQUAD_PHOTOS: readonly SquadPhoto[] = [
  {
    src: '/media/templates/to-me-my-x-men/showcase-photo-1.jpg',
    alt: [
      'Caller example photo: a silver-haired man wearing mirrored silver sunglasses on a rooftop',
      '发号者示例照片：在天台戴银色反光墨镜的银发男士',
    ],
    label: ['Photo 1 · makes the call', '照片 1 · 发号者'],
  },
  {
    src: '/media/templates/to-me-my-x-men/showcase-photo-2.jpg',
    alt: [
      'Teammate example photo: a bearded man laughing at a park barbecue in a white t-shirt',
      '队友示例照片：在公园烧烤咧嘴大笑的白 tee 络腮胡男士',
    ],
    label: ['Photo 2 · first to arrive', '照片 2 · 第一个到场'],
  },
  {
    src: '/media/templates/to-me-my-x-men/showcase-photo-3.jpg',
    alt: [
      'Teammate example photo: a young man with short curls in a red-striped track top after a run',
      '队友示例照片：晨跑后穿红条纹运动上衣的短卷发青年',
    ],
    label: ['Photo 3 · second in', '照片 3 · 第二个到场'],
  },
  {
    src: '/media/templates/to-me-my-x-men/showcase-photo-4.jpg',
    alt: [
      'Teammate example photo: a young man with cropped hair holding a football at a street court',
      '队友示例照片：在街头球场抱着足球的寸头青年',
    ],
    label: ['Photo 4 · third in', '照片 4 · 第三个到场'],
  },
  {
    src: '/media/templates/to-me-my-x-men/showcase-photo-5.jpg',
    alt: [
      'Teammate example photo: a tall bearded man flexing after a gym workout',
      '队友示例照片：健身房练完展示肌肉的大胡子高个男士',
    ],
    label: ['Photo 5 · fourth in', '照片 5 · 第四个到场'],
  },
  {
    src: '/media/templates/to-me-my-x-men/showcase-photo-6.jpg',
    alt: [
      'Teammate example photo: a young man with swept brown hair at a coffee shop with a laptop',
      '队友示例照片：在咖啡店用电脑的棕发背头青年',
    ],
    label: ['Photo 6 · fifth in', '照片 6 · 第五个到场'],
  },
  {
    src: '/media/templates/to-me-my-x-men/showcase-photo-7.jpg',
    alt: [
      'Teammate example photo: a man with long curls and a headband walking his dog in the park',
      '队友示例照片：在公园遛狗的长卷发发带男士',
    ],
    label: ['Photo 7 · last one in', '照片 7 · 压轴到场'],
  },
];

type SampleClip = {
  slug: string;
  name: readonly [string, string];
  duration: number;
  views: string;
  source?: string;
};

const SAMPLE_CLIPS: readonly SampleClip[] = [
  {
    slug: 'to-me-my-x-men-real-madrid',
    name: ['Real Madrid, assembled', '皇家马德里，集结'],
    duration: 15,
    views: '876K',
    source: 'https://www.tiktok.com/@postadeportes/video/7712591145393556757',
  },
  {
    slug: 'to-me-my-x-men-barcelona',
    name: ['Barcelona: Doomsday', '巴塞罗那：毁灭日'],
    duration: 15,
    views: '423K',
  },
  {
    slug: 'to-me-my-x-men-forty-niners',
    name: ['The 49ers answer the call', '49 人队响应号令'],
    duration: 15,
    views: '88K',
    source: 'https://www.tiktok.com/@richybthe619/video/7711883935134928159',
  },
  {
    slug: 'to-me-my-x-men-cats',
    name: ['Cat squad, tuna-can visor', '猫咪战队，金枪鱼罐头目镜'],
    duration: 15,
    views: '126K',
  },
  {
    slug: 'to-me-my-x-men-meow-men',
    name: ['“To me, my meow-men”', '「听我号令，喵喵侠」'],
    duration: 15,
    views: '37K',
  },
  {
    slug: 'to-me-my-x-men-dogs',
    name: ['The dog edition', '狗狗版'],
    duration: 15,
    views: '2.5K',
  },
  {
    slug: 'to-me-my-x-men-old-school',
    name: ['Old School, the six-second call', '老学派，六秒号令'],
    duration: 6,
    views: '19K',
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2026-11-23',
    en: 'The final Avengers: Doomsday trailer drops. James Marsden’s Cyclops finally says “To me, my X-Men” in live action; Marvel’s standalone clip passes 18 million plays the same weekend.',
    zh: '《复仇者联盟：毁灭日》终极预告发布。James Marsden 饰演的独眼龙终于在真人影像里说出「To me, my X-Men」；Marvel 单发的片段一个周末就破了 1800 万播放。',
  },
  {
    date: '2026-11-24',
    en: 'First AI cast swaps arrive within a day: a cat squad with a tuna-can visor, then the San Francisco 49ers.',
    zh: '一天之内第一批 AI 换角出现：金枪鱼罐头当目镜的猫队，接着是旧金山 49 人队。',
  },
  {
    date: '2026-11-26',
    en: 'Real Madrid’s version, credited to @samsara.ai.studio, becomes the biggest swap at 876K plays.',
    zh: '皇家马德里版本（署名 @samsara.ai.studio）成为最大爆款，播放 87.6 万。',
  },
  {
    date: '2026-11-27',
    en: 'Barcelona answers the call, and @superxsonic4 remakes the whole trailer shot with his own friend group.',
    zh: '巴萨响应号令，@superxsonic4 用自己的朋友团完整复刻了预告镜头。',
  },
  {
    date: '2026-11-29',
    en: 'A CapCut template appears; it records 15,698 uses within three days.',
    zh: 'CapCut 模板上线，三天内被使用 15,698 次。',
  },
  {
    date: '2026-12-03',
    en: 'Daily searches ease off the trailer-week peak, but new team versions still post every day ahead of the film’s December 18 release.',
    zh: '每日搜索量从预告周峰值回落，但在 12 月 18 日电影上映前，新的队伍版本仍每天出现。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  showcaseFigure: readonly string[];
  meaningHeading: string;
  meaningIntro: string;
  meaning: readonly { h: string; p: string }[];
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
      'The seven photos above are the cast of the Real Madrid clip below, pulled straight from the video: photo one is the silver-visor caller, photos two through seven are the teammates who run in, each holding a hero pose for about a second. For your own uploads, follow the same recipe — one person per shot, facing the camera, and skip sunglasses so the model can read the face (the caller keeps his visor because the clip brings it). Leave any slot empty and the original hero keeps that spot.',
    showcaseHeading: 'From seven everyday photos to the assembled team',
    showcaseIntro:
      'The generator below rebuilds the Doomsday assembly shot around your people. It takes up to seven clear portraits — the seven everyday photos here are the exact cast of the Real Madrid example video, one per character, so you can see how each photo maps to the hero on screen.',
    showcaseFigure: [
      'Example result built from portraits like these — the Real Madrid edit',
      '用这类人像生成的示例效果——皇家马德里版本',
    ],
    meaningHeading: 'What the call means',
    meaningIntro:
      'Four words carry the whole trend. Knowing where the line comes from makes your caption — and your casting — funnier.',
    meaning: [
      {
        h: 'A battle order, not a greeting',
        p: '“To me, my X-Men” means gather around me now. It is the field command of a team leader: drop everything and form up.',
      },
      {
        h: 'Professor X said it first',
        p: 'A version of the line closes the very first X-Men comic from 1963. It later became Cyclops’ field call — he says it in the first episode of X-Men ’97.',
      },
      {
        h: 'Live action, at last',
        p: 'In the final Avengers: Doomsday trailer James Marsden’s Cyclops says it with two fingers on his visor — the first time the line has been spoken in a live-action film. That wait is why the internet lost it.',
      },
    ],
    listHeading: 'To Me My X-Men video templates',
    listIntro:
      'Seven takes on the trend are hosted here, from the Real Madrid edit that started the club wave to cats, dogs and a six-second old-school call. Every clip keeps the shot and the trailer sound — only the cast changes. Watch any template, then generate your own version from your photos in the generator above.',
    listNote:
      'View counts are the TikTok plays reported when these clips were added. The clips are trend references, not licensed site footage.',
    tutorialHeading: 'How to make a To Me My X-Men video',
    tutorial: [
      {
        h: 'Prepare up to seven portraits',
        p: 'One person per photo, front-facing and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. Skip sunglasses — the caller’s visor is part of the clip, and its glass is kept clear so your eyes show through.',
      },
      {
        h: 'Order the team',
        p: 'Photo one makes the call; photos two to seven run in, in upload order, and each holds a hero pose for about a second. Give the empty slots a rest — anything you leave out keeps the original hero.',
      },
      {
        h: 'Generate and check the roll call',
        p: 'Click Generate Video and wait a few minutes. Check that the caller touches the temple cleanly, every teammate turns up in order, and each face holds through its pose. Swap a photo and rerun if needed — failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Why “To Me, My X-Men” took over the internet',
    whatTitle: 'What the trend is',
    whatBody:
      'The trend takes one shot from the final Avengers: Doomsday trailer and changes who is in it. Someone lifts a hand to their temple and calls; the camera whips through the smoke and one hero after another turns up. AI creators then put new casts in the same shot — football clubs, cats, hotel staff, their own friends — and the joke always lands in a second, because the shot and the sound never change.',
    whyTitle: 'Why it exploded',
    whyBody:
      'Fans had waited decades to hear the line in live action, and the trailer finally gave it to them on November 23, 2026 — Marvel’s standalone clip passed 18 million plays in days. The shot is also a perfect casting template: the caller is the leader, and everyone who “always turns up for you” gets a hero moment. A caption swap — my night shift, my five-a-side team, my meow-men — turns the same clip into a new joke, which is why teams, families and pets all climbed on board within a week.',
    timelineTitle: 'The timeline, from trailer to peak',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of early December 2026 daily searches have eased off the trailer-week peak, but new versions still post every day: club editions, workplace crews, couples and pet squads. The film opens on December 18, 2026, and the countdown is giving the trend a second run. You will also see it called to me my xmen, cyclops to me my x men, a mí mis x-men or #tomemyxmen.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'Generating a To Me My X-Men video bills per second of output at the rate of the model you pick, so a full fifteen-second clip costs more than a shorter one, and 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    faqTitle: 'To Me My X-Men FAQ',
    faq: [
      {
        q: 'What is the “To Me, My X-Men” trend?',
        a: 'It is an AI cast-swap trend built on one shot from the final Avengers: Doomsday trailer: someone touches their temple, makes the call, and teammates run into formation through the smoke. Creators replace the cast with football clubs, pets, coworkers or friends — and with your own photos, the call is yours.',
      },
      {
        q: 'Where does “To me, my X-Men” come from?',
        a: 'From the X-Men comics and films. A version of the line closes the first X-Men comic in 1963, Cyclops uses it as his field call in X-Men ’97, and James Marsden says it in live action for the first time in the Avengers: Doomsday trailer released November 23, 2026.',
      },
      {
        q: 'How many photos does the generator need?',
        a: 'Up to seven. Photo one is the caller who makes the call; photos two to seven are the teammates who run in, in upload order. Every slot is optional — an empty slot keeps the hero who is already in the clip.',
      },
      {
        q: 'Will people recognise me behind the visor?',
        a: 'Yes, if you pick the right clip. The visor covers the eyes, but its glass is kept clear so your eyes show through, and your hair, jaw and mouth do the rest. If you want the whole face visible, choose a clip where the caller is bare-faced, like the 49ers or Old School versions.',
      },
      {
        q: 'What kind of photos work best?',
        a: 'One person per photo, face clearly visible, front-on and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. No sunglasses — the caller’s visor comes with the clip. Crop group shots: each hero gets about a second on screen, and a clean single portrait is what makes a teammate recognisable that fast.',
      },
      {
        q: 'Who should I put on the team?',
        a: 'People who always turn up for you: five-a-side teammates, siblings, the night shift, your group chat. Cast against type for the joke — the quiet one gets the energy blast, the one who is always late runs in last. Pets work too; the cat and dog clips have slots for the leader and the sidekicks.',
      },
      {
        q: 'How many credits does a To Me My X-Men video cost?',
        a: 'The cost is billed per second of output at the selected model’s rate, so a full fifteen-second clip costs more than a shorter one and 1080p costs more than 720p. The generator shows the exact quote for your chosen settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'My teammates came out in the wrong order or a face drifted. How do I fix it?',
        a: 'Three fixes cover most cases. If the arrival order is wrong, re-upload the photos in the order you want them to run in — caller first, then each teammate. If a face drifts mid-clip, use a higher-contrast photo with even lighting and no other people in frame. If it keeps failing, switch to another available model in the generator.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to make the call?',
  },
  zh: {
    showNotes:
      '上面七张生活照就是下面皇家马德里示例视频里的阵容，直接取自视频：照片一是戴银色目镜的发号者，照片二到七是依次到场的队友，每人定格英雄姿势约一秒。你自己上传时照同样的配方来——每张一个人、正对镜头、尽量别戴墨镜方便模型识别脸（发号者的目镜是片段自带的，所以保留）。任何槽位留空，原片里已有的英雄会继续守在那个位置。',
    showcaseHeading: '从七张日常照片，到烟尘中集结的队伍',
    showcaseIntro:
      '下面的生成器会用你照片里的人重排《毁灭日》的集结镜头。它最多接受七张清晰人像——这里的七张生活照正是皇家马德里示例视频里的七位角色，一张对应一人，你能一眼看出每张照片对应画面里的哪个英雄。',
    showcaseFigure: [
      '用这类人像生成的示例效果——皇家马德里版本',
      '用这类人像生成的示例效果——皇家马德里版本',
    ],
    meaningHeading: '这句号令是什么意思',
    meaningIntro:
      '整场趋势靠四个英文词撑起来。搞懂这句台词的来历，你的文案——和你的选角——会更有梗。',
    meaning: [
      {
        h: '是战斗命令，不是打招呼',
        p: '「To me, my X-Men」的意思是「都到我身边来」。这是领队临场发号的战斗指令：放下手头一切，立刻列队。',
      },
      {
        h: 'X 教授最先说',
        p: '这句台词的雏形出现在 1963 年的第一本《X 战警》漫画结尾。后来它成了独眼龙的临场口号——X 战警 ’97 第一集里喊的就是他。',
      },
      {
        h: '真人版终于来了',
        p: '在《复仇者联盟：毁灭日》终极预告里，James Marsden 饰演的独眼龙两指搭着目镜说出了这句台词——这是它第一次出现在真人电影里。几十年的等待，就是全网疯掉的原因。',
      },
    ],
    listHeading: 'To Me My X-Men 视频模板',
    listIntro:
      '本站收录了这一趋势的七个版本：带起俱乐部浪潮的皇家马德里版、猫狗战队、还有六秒的老学派号令。每条视频都保留原镜头和预告音效——变的只是阵容。先看模板，再到上方生成器用自己的照片生成你的版本。',
    listNote:
      '播放量是收录这些视频时统计的 TikTok 数据。这些片段是趋势参考，不是本站授权素材。',
    tutorialHeading: '如何制作 To Me My X-Men 视频',
    tutorial: [
      {
        h: '准备最多七张人像',
        p: '每张一个人、正对镜头、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。不要戴墨镜——发号者的目镜是片段自带的，而且镜片会保持透明让你的眼睛露出来。',
      },
      {
        h: '给队伍排顺序',
        p: '照片一负责发号；照片二到七按上传顺序依次跑进队列，每人定格专属姿势约一秒。槽位可以留空——你没上传的位置由原版英雄补上。',
      },
      {
        h: '生成并检查点名',
        p: '点击生成视频，等待几分钟。重点检查三件事：发号者搭太阳穴的动作干净利落、每位队友按顺序到场、每张脸在自己那一秒保持稳定。不满意就换张照片重新生成——失败的单子会自动退积分。',
      },
    ],
    storyHeading: '「To Me, My X-Men」为什么全网爆火',
    whatTitle: '这个趋势是什么',
    whatBody:
      '这个趋势截取《复仇者联盟：毁灭日》终极预告里的一个镜头，然后换掉镜头里的人。有人抬手搭上太阳穴发号，镜头穿过烟尘快速摇移，英雄们逐一定格。AI 创作者把新阵容塞进同一个镜头——足球俱乐部、猫、酒店员工、自己的朋友——镜头和音效永远不变，笑点一秒就到。',
    whyTitle: '它为什么爆火',
    whyBody:
      '粉丝等这句真人版台词等了几十年，2026 年 11 月 23 日的终极预告终于给了他们——Marvel 单发的片段几天就破了 1800 万播放。这个镜头同时是天生的选角模板：发号者是领队，而「永远会为你到场的人」每个人都有一份名单。换个字幕结尾——我的夜班组、我的五人制球队、我的喵喵侠——同一条片段就变成新段子，所以球队、家庭和宠物一周内全上了车。',
    timelineTitle: '从预告到巅峰的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月初，每日搜索量已从预告周峰值回落，但新版本仍每天出现：俱乐部版、职场组、情侣版、宠物战队。电影 12 月 18 日上映，倒计时正在给趋势续第二波。它也被叫作 to me my xmen、cyclops to me my x men、a mí mis x-men 或 #tomemyxmen。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 To Me My X-Men 视频按输出秒数和所选模型的费率计费，所以完整的十五秒比短版本贵，1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    faqTitle: 'To Me My X-Men 常见问题',
    faq: [
      {
        q: '「To Me, My X-Men」是什么梗？',
        a: '这是一个基于《复仇者联盟：毁灭日》终极预告镜头的 AI 换角趋势：有人两指搭上太阳穴发号，队友们穿过烟尘跑进队列。创作者把阵容换成足球俱乐部、宠物、同事或朋友——用你自己的照片时，发号的就是你。',
      },
      {
        q: '「To me, my X-Men」出自哪里？',
        a: '出自《X 战警》漫画和电影。这句台词的雏形出现在 1963 年第一本《X 战警》漫画的结尾，独眼龙在 X 战警 ’97 里把它当作临场口号，而 James Marsden 在 2026 年 11 月 23 日发布的《复仇者联盟：毁灭日》预告里第一次在真人电影里说出它。',
      },
      {
        q: '生成器需要几张照片？',
        a: '最多七张。照片一是发号者；照片二到七是按上传顺序依次到场的队友。每个槽位都是可选的——留空的位置由原片里已有的英雄补上。',
      },
      {
        q: '戴着目镜别人还认得出我吗？',
        a: '认得出，前提是选对片段。目镜遮住眼睛，但镜片保持透明，你的眼睛能露出来，发型、下颌和嘴巴会完成剩下的辨识。想要整张脸都可见，就选发号者不戴目镜的片段，比如 49 人版或老学派版。',
      },
      {
        q: '什么样的照片效果最好？',
        a: '每张照片一个人、正对镜头、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。不要戴墨镜——发号者的目镜由片段自带。合影先裁开：每位英雄在画面里只有约一秒，干净的单人照才能让队友一秒被认出。',
      },
      {
        q: '队伍里该放谁？',
        a: '放那些「永远会为你到场」的人：五人制球队的队友、兄弟姐妹、夜班同事、你的群聊好友。反差选角更有梗——安静的那个拿能量冲击，总是迟到的那个压轴跑进来。宠物也行；猫版和狗版都给领队和副手留了槽位。',
      },
      {
        q: '生成一条 To Me My X-Men 视频要多少积分？',
        a: '按输出秒数和所选模型的费率计费，完整的十五秒比短版本贵，1080p 比 720p 贵。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '队友到场顺序错了，或者人脸变了，怎么解决？',
        a: '三种情况分别处理：到场顺序不对，按你希望的出场顺序重新上传照片——发号者在最前，然后是每位队友；人脸中途变化，换一张光线均匀、对比度更高、画面里没有其他人的照片；反复失败就在生成器里换一个模型。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好发号了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function ToMeMyXMenSeries({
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
  const base = new URL(
    '/media/templates/to-me-my-x-men/',
    envConfigs.app_url
  ).href;
  const sampleVideo = new URL(
    '/media/templates/to-me-my-x-men/to-me-my-x-men-real-madrid.mp4',
    envConfigs.app_url
  ).href;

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
        duration: `PT${clip.duration}S`,
        uploadDate: '2026-12-07T00:00:00Z',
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
          aria-labelledby="series-meaning"
        >
          <h2 id="series-meaning">{t('meaningHeading')}</h2>
          <p>{t('meaningIntro')}</p>
          <div className="meme-series-meaning">
            {t('meaning').map(({ h, p }) => (
              <div key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-showcase"
        >
          <h2 id="series-showcase">{t('showcaseHeading')}</h2>
          <p>{t('showcaseIntro')}</p>
          <ul className="meme-series-squad">
            {SQUAD_PHOTOS.map((photo) => (
              <li key={photo.src} className="meme-series-photo">
                <img
                  src={photo.src}
                  alt={label(photo.alt)}
                  width={320}
                  height={480}
                  loading="lazy"
                  decoding="async"
                />
                <span>{label(photo.label)}</span>
              </li>
            ))}
          </ul>
          <figure className="meme-series-result">
            <div className="meme-sample-media">
              <LazyVideo
                src={sampleVideo}
                poster="/media/templates/to-me-my-x-men/to-me-my-x-men-real-madrid-poster.jpg"
                sound
              />
            </div>
            <figcaption>{t('showcaseFigure')[0]}</figcaption>
          </figure>
          <p className="meme-series-note">{t('showNotes')}</p>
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
                    src={`/media/templates/to-me-my-x-men/${clip.slug}.mp4`}
                    poster={`/media/templates/to-me-my-x-men/${clip.slug}-poster.jpg`}
                    quality="card"
                    sound
                  />
                  <span className="meme-template-duration">
                    0:{String(clip.duration).padStart(2, '0')}
                  </span>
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

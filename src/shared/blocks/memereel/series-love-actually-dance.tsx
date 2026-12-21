import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the love-actually-dance keyword. The
// generator-first screen matches the other series pages, but the body is
// arranged its own way: a single original-frame showcase (one photo slot,
// one dancer) leads into the shot-by-shot of the thirty-second remake, the
// recommended prompt sits inside the trend story before the timeline, and
// the troubleshooting and photo guidance close the page before the FAQ.

const BASE = '/media/templates/love-actually-dance';
const SAMPLE_VIDEO = `${BASE}/love-actually-dance.mp4`;
const SAMPLE_POSTER = `${BASE}/love-actually-dance-large.webp`;

type DancerFrame = {
  src: string;
  alt: readonly [string, string];
  role: readonly [string, string];
  photo: readonly [string, string];
};

// The single frame the whole trend rests on: the dancer the photo slot
// replaces, taken straight from the sample remake.
const DANCER_FRAMES: readonly DancerFrame[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    alt: [
      'Frame from the Love Actually Dance sample video: the dancer in the white shirt points at the camera in front of the mural wall',
      'Love Actually Dance 示例视频截帧：白衬衫舞者在壁画墙前指向镜头',
    ],
    role: [
      'The dancer · white shirt, black trousers',
      '舞者 · 白衬衫、黑长裤',
    ],
    photo: [
      'Your photo 1 replaces him in every shot — from the suite to the close-up point',
      '你的照片 1 在每个镜头里顶替他——从套房到结尾的指向特写',
    ],
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2003-11',
    en: 'Love Actually opens in cinemas. Hugh Grant’s prime minister dances down the Number 10 staircase to “Jump (For My Love)” — the scene every remake circles back to.',
    zh: '《真爱至上》上映。休·格兰特饰演的首相伴着《Jump (For My Love)》舞下唐宁街 10 号的楼梯——后来所有复刻都绕不开的这一幕。',
  },
  {
    date: '2026-11-24',
    en: 'TikToker Luke Hamnett dances down the real Number 10 staircase before interviewing prime minister Andy Burnham. News outlets pick it up nationwide and Kemi Badenoch calls the video “jarring” — the spark that turns a film scene into a live trend.',
    zh: 'TikToker Luke Hamnett 在采访首相 Andy Burnham 前于唐宁街 10 号的真实楼梯上起舞。全国新闻跟进报道，Kemi Badenoch 称这段视频「令人不适」——一颗火星，把电影场面点成了现实趋势。',
  },
  {
    date: '2026-11-25',
    en: '@carischa posts her remake in a hotel suite high above a city skyline — the most-watched staircase remix, at 466,200 views by December 18.',
    zh: '@carischa 在高悬城市天际线的酒店套房里发出她的复刻版——播放量最高的楼梯翻跳版，截至 12 月 18 日有 46.62 万播放。',
  },
  {
    date: '2026-11-26',
    en: '@paul_duchemin posts the cinematic grand-house remake this page’s sample follows: the suite, the wrought-iron staircase, the halls and the finger point. It reaches 280,500 views and 35,300 likes by December 18.',
    zh: '@paul_duchemin 发出电影感大宅复刻版——本页示例正是参照这一版：套房、铁艺楼梯、大厅和指镜头的收尾。截至 12 月 18 日播放 28.05 万、点赞 3.53 万。',
  },
  {
    date: '2026-12-02',
    en: '@nathanlust’s polished version adds 380,300 views; real-life remakes are now posting daily.',
    zh: '@nathanlust 的精致版再添 38.03 万播放；现实版复刻开始每天出现。',
  },
  {
    date: '2026-12-14',
    en: 'Gibraltar’s outgoing chief minister Fabian Picardo does the dance for charity; CNN’s TikTok clip adds 235,900 views — the trend now reaches the news itself.',
    zh: '直布罗陀卸任首席部长 Fabian Picardo 为慈善起舞；CNN 的 TikTok 片段再添 23.59 万播放——趋势已经登上了新闻本身。',
  },
  {
    date: '2026-12-18',
    en: '#loveactually holds 75,599 TikTok videos and 2.2 billion views, and 1,091 videos use the most common upload of the film’s song. AI versions join real ones as the Christmas peak approaches.',
    zh: '#loveactually 话题下已有 75,599 条 TikTok 视频、22 亿播放，其中 1,091 条使用电影歌曲最热门的音频上传版。圣诞峰值临近，AI 版本和真人版本并肩冲量。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  beatsHeading: string;
  beatsIntro: string;
  beats: readonly { t: string; p: string }[];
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
  promptTitle: string;
  promptIntro: string;
  promptBody: string;
  timelineTitle: string;
  latestTitle: string;
  latestBody: string;
  creditsTitle: string;
  creditsBody: string;
  fixHeading: string;
  fixIntro: string;
  fixes: readonly { q: string; a: string }[];
  photoTitle: string;
  photoIntro: string;
  photoTips: readonly { h: string; p: string }[];
  scenesTitle: string;
  scenesIntro: string;
  scenes: readonly { h: string; p: string }[];
  faqTitle: string;
  faq: readonly { q: string; a: string }[];
  next: string;
};

const RECOMMENDED_PROMPT_EN =
  'Recreate the reference video shot for shot: a cinematic remake of the famous prime-minister dance in a grand period house — the same suite, the same wrought-iron staircase, the dark-teal corridor, the white room and the mural-wall close-up, with the same shot order, cuts, timing, camera angles, light and moves. The only change: the dark-haired man in the white shirt and black trousers who dances through every shot is now the subject of photo 1. Photo 1 is the only reference for the dancer; the reference video is only for the moves, the camera, the cuts, the house and the light. Copy the exact face from photo 1 — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair color and hairstyle, and any beard, moustache or glasses — and keep the gender and build. The dancer wears the white long-sleeved dress shirt and black trousers from the reference, never the clothes from the photo. No beard or stubble unless the photo shows it. The same real person in every frame, also from behind and in every spin. Never morph, never drift back to the original dancer\'s face. Keep the original party audio. No text, no watermark.';

const RECOMMENDED_PROMPT_ZH =
  '逐镜复刻参考视频：对经典首相之舞做电影感复刻——同样的套房、铁艺楼梯、深青色走廊、白厅和壁画墙特写，镜头顺序、剪辑、节奏、机位、光线和动作全部一致。唯一的改变：每个镜头里跳舞的白衬衫黑长裤黑发男士，现在换成照片 1 的主角。照片 1 是舞者的唯一参考；参考视频只提供动作、运镜、剪辑、宅邸和光线。从照片 1 精确复制面部——脸型、眼睛、眉毛、鼻子、嘴巴、肤色、年龄、发色发型，以及照片里有的胡子、小胡子和眼镜——并保留性别与体型。舞者穿参考视频里的白色长袖衬衫和黑长裤，绝不穿照片里的衣服。照片里没有胡须就不要出现胡须和胡茬。每一帧都是同一个真人，背影和每个转身都要保持。脸部永不变形、永不退回原舞者的面孔。保留原声。不加文字、无水印。';

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'The frame above is the dancer the whole trend dances around, taken straight from the sample remake below: a man in a white shirt and black trousers who carries all thirty seconds alone. That is what your single photo replaces — one clear portrait, and the AI puts you into the suite, down the staircase, through both halls and into the close-up. Pets work too: same scene, their own face, dancing on their hind legs.',
    showcaseHeading: 'One photo in, the prime-minister dance out',
    showcaseIntro:
      'This trend asks for exactly one photo, because exactly one person carries the video. Below, the original frame from the sample sits next to the finished remake — see who the slot replaces, then watch what the generator builds around your face.',
    beatsHeading: 'Thirty seconds, shot by shot',
    beatsIntro:
      'The remake follows the film scene’s sequence with hard cuts. Knowing which shot plays when makes it easier to check your result — and easier to caption it.',
    beats: [
      {
        t: '0–8s',
        p: 'The dancer stands with his back to the camera in a cream suite, curtains and an armchair around him. He spreads both arms wide and launches into the dance. Your photo 1 does most of its work here — everything that follows carries the same face.',
      },
      {
        t: '9–14s',
        p: 'The first cut lands on the wrought-iron staircase. He dances down the steps, one hand brushing the black-and-gold rail, feet landing in time on the treads.',
      },
      {
        t: '15–19s',
        p: 'On the landing he turns to face the camera — the first full, frontal look at the face the model has to keep consistent across every shot that follows.',
      },
      {
        t: '20–24s',
        p: 'The dark-teal corridor with its twin gold sconces and console table: the signature hallway slide, straight out of the film scene that started it all.',
      },
      {
        t: '25–30s',
        p: 'He dances through the white room with the red velvet chairs and ginger-jar tables, then the mural-wall close-up: he turns and points straight at the camera — the frame the whole trend is known for.',
      },
    ],
    listHeading: 'Love Actually Dance video template',
    listIntro:
      'The template list holds the sample remake itself — the thirty-second pass through the suite, the staircase, the corridor, the white room and the close-up that your generation follows. Watch it once with sound on, then use the generator above to put your own face inside it.',
    listNote:
      'This clip is a trend-reference rendition produced for this page, not licensed site footage and not affiliated with or endorsed by TikTok, the film’s rights holders or their labels. The effect runs on user-uploaded photos.',
    tutorialHeading: 'How to make a Love Actually Dance video',
    tutorial: [
      {
        h: 'Pick one clear portrait',
        p: 'One person, face clearly visible, front-on or three-quarter, well lit, at least 300 × 300 pixels, JPG, PNG or WebP. The close-up at the end shows the face at its largest, so sharpness matters more here than for any other trend. Pets work too — one subject per photo.',
      },
      {
        h: 'Upload and generate',
        p: 'Drop the photo into the slot — there is only one, because only one dancer carries the video — and press Generate Video. The AI rebuilds the suite, the staircase, the corridor, the white room and the close-up around your face while the outfit changes to the white shirt and black trousers.',
      },
      {
        h: 'Check the face in four places',
        p: 'Wait a few minutes, then check the same face in four places: the arms-wide suite opening, the staircase, the corridor and the final close-up. The close-up is where the face shows largest — if it drifted anywhere, it shows there first. Swap the photo and rerun if needed; failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Why the Love Actually Dance took over',
    whatTitle: 'What the trend is',
    whatBody:
      'Love Actually Dance is the name for the wave of remakes of the most famous scene in Love Actually — the prime minister dancing down the Number 10 staircase to “Jump (For My Love)”. In November 2026 a TikToker really did the dance on the actual staircase before interviewing the prime minister, the clip went viral, and everyone from hotel guests to news anchors started dancing down their own stairs. AI versions keep the whole scene — the suite, the staircase, the corridor, the white room, the close-up point — and change only the dancer, which is how your single photo turns into the full thirty-second pass.',
    whyTitle: 'Why it exploded',
    whyBody:
      'Three things stacked at once. First, the film: Love Actually replays every December, so the scene was already primed for the season. Second, the news moment: a real staircase, a real prime minister and a national headline gave the joke permission structure — once politicians and newsrooms joined in, the trend stopped being a fan edit and became a format. Third, the effort ratio: one photo in, a fully cinematic thirty-second dance out, with the shot sequence everyone recognizes already built in. The dance reads instantly at any size, which is exactly what a feed needs in December.',
    promptTitle: 'The recommended Love Actually Dance prompt',
    promptIntro:
      'The generator fills in a working prompt for you, and the admin-configured template prompt stays fully editable before you submit. If you write your own — here or on any other tool — this is the wording that keeps the face locked through all four cuts:',
    promptBody: RECOMMENDED_PROMPT_EN,
    timelineTitle: 'The timeline, from film scene to feed trend',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of December 18, 2026, #loveactually holds 75,599 TikTok videos and 2.2 billion views, with 1,091 videos on the most common song audio. Real-life staircase remakes are still posting daily alongside the AI versions, and the trend historically peaks in the days before December 25 — the Christmas window is the best posting slot it will get this year. You will also see it called the Love Actually stairs dance, the prime minister dance or the Hugh Grant dance trend.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'Generating a Love Actually Dance video is billed per second of output at the rate of the model you pick, so the full thirty-second pass costs more than a shorter format, and 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    fixHeading: 'What goes wrong, and how to fix it',
    fixIntro:
      'One face through four shots and three hard cuts is more identity work than most trends ask for. These are the failures that come up most, and the fix for each:',
    fixes: [
      {
        q: 'A beard, stubble or dark hair appears that the photo never had',
        a: 'The model sometimes borrows features from the original dancer, who has both. Use the sharpest available close-up for the slot — front-facing, eyes open, no filters — and rerun. The prompt pins the face to the photo, so a rerun usually clears it.',
      },
      {
        q: 'The face looks off in the staircase shot but fine elsewhere',
        a: 'Wide shots show the face small while the body dances fast, which is the hardest stretch for identity. Judge the result by the landing shot and the close-up; if the staircase pass still bothers you, regenerate — every run is a new take.',
      },
      {
        q: 'Feet slide through the steps or an arm bends the wrong way',
        a: 'Fast dance moves on stairs are the hardest thing for the model to draw. These slips are normal AI artifacts, not a broken upload. Rerun for a new take — most runs pin the steps correctly.',
      },
      {
        q: 'The photo is refused or a face comes out blurry',
        a: 'Photos with sunglasses that hide the eyes, heavy beauty filters, or more than one person in frame are the usual cause. Reshoot or crop to one clear subject and upload again. Failed renders are refunded automatically.',
      },
    ],
    photoTitle: 'Best photos for the Love Actually Dance video',
    photoIntro:
      'One photo decides the whole video here, so it is worth a minute of care. Four rules cover most of it:',
    photoTips: [
      {
        h: 'Face the camera, eyes visible',
        p: 'The close-up ends the video with the face at its largest, and the landing shot gives a second frontal look. A front-on or three-quarter photo gives the model everything it needs to keep you recognisable through both.',
      },
      {
        h: 'Waist-up or full body, well lit',
        p: 'The dancer is seen head to toe in the wide shots, so a photo that shows your build helps the body land naturally. Bright, even light keeps skin tone consistent between the dark corridor and the white room.',
      },
      {
        h: 'One person per photo',
        p: 'One slot means one face. A photo with two people gives the model a choice, and the choice is not yours — crop to the single person you want on the stairs.',
      },
      {
        h: 'Skip sunglasses and face-covering hats',
        p: 'The outfit changes to the white shirt anyway, so your clothes do not matter — your face does. A bare, well-lit face reads far better than a filtered one.',
      },
    ],
    scenesTitle: 'Where the Love Actually Dance video lands best',
    scenesIntro:
      'Any single face works, but these casts keep performing in feeds:',
    scenes: [
      {
        h: 'The office Christmas party',
        p: 'One photo of the boss, the intern or the whole team’s favourite character, posted the day the office playlist starts. The caption writes itself: out of office, actually.',
      },
      {
        h: 'Family group chats',
        p: 'Dad on the stairs, grandma pointing at the camera — the film is a family tradition, so the joke crosses generations without translation.',
      },
      {
        h: 'Pets on the staircase',
        p: 'A dog or cat in the white-shirt scene, dancing down on its hind legs and pointing a paw at the camera, is the version that keeps getting shared long after December.',
      },
      {
        h: 'Streamers and fandoms',
        p: 'Cast your community’s main character in the prime-minister role. One clip, one face, and the whole chat gets the reference instantly.',
      },
    ],
    faqTitle: 'Love Actually Dance FAQ',
    faq: [
      {
        q: 'What is the Love Actually Dance trend?',
        a: 'It is the wave of remakes of the most famous scene in Love Actually — Hugh Grant’s prime minister dancing down the Number 10 staircase to “Jump (For My Love)”. In November and December 2026 people filmed the dance on real staircases, and AI versions swap the dancer for your photo while keeping the whole scene. It is also called the Love Actually stairs dance or the prime minister dance.',
      },
      {
        q: 'Where does the Love Actually dance come from?',
        a: 'From the 2003 film Love Actually. The scene shows the prime minister dancing through 10 Downing Street after “Jump (For My Love)” by the Pointer Sisters starts playing. The 2026 trend began when TikToker Luke Hamnett danced down the real staircase before interviewing prime minister Andy Burnham on November 24, and the clip made national news.',
      },
      {
        q: 'How do I make a Love Actually Dance AI video?',
        a: 'Upload one clear, front-facing portrait to the generator on this page and press Generate. The AI remakes the whole thirty-second sequence — the suite, the staircase, the corridor, the white room and the close-up — with your face as the dancer, the white shirt and black trousers from the scene, and the sound ready for TikTok. No editing app, no prompt writing needed.',
      },
      {
        q: 'How many photos does the generator need?',
        a: 'One. A single dancer carries the entire video, so there is a single photo slot. The face in your photo replaces the original dancer in every shot, from the suite opening to the final point at the camera. A pet photo works too.',
      },
      {
        q: 'What song does the Love Actually Dance use?',
        a: '“Jump (For My Love)” by the Pointer Sisters — the song from the film scene. The finished video carries the audio on it, timed to the dance, so the clip is ready to post without adding a sound.',
      },
      {
        q: 'Why did my video give the dancer a beard or different hair?',
        a: 'The model sometimes borrows features from the original dancer, who has dark hair and stubble. Re-upload the sharpest available front-facing photo — good light, no filters — and rerun. The prompt pins every facial feature to your photo, so a rerun usually clears it.',
      },
      {
        q: 'What kind of photo works best?',
        a: 'One person, face clearly visible, front-on or three-quarter, well lit, at least 300 × 300 pixels, JPG, PNG or WebP. The video ends on a close-up that shows the face at its largest, so a sharp face matters more here than in any other dance trend. Clothes do not matter — the outfit changes to the white shirt and black trousers.',
      },
      {
        q: 'How long is the video and what format is it?',
        a: 'Thirty seconds — the full pass through the suite, the staircase, the corridor, the white room and the close-up — as a vertical MP4 matching the reference frame, with the original sound on it. It plays on TikTok, Reels and Shorts, and there is no watermark.',
      },
      {
        q: 'How long does it take and how much does it cost?',
        a: 'Generation takes a few minutes. Cost is billed per second of output at the selected model’s rate — the generator shows the exact quote for your settings before you submit, and failed renders are refunded automatically.',
      },
      {
        q: 'Can I use a pet or a cartoon character?',
        a: 'Yes. A dog, a cat or a cartoon character dances the whole sequence in the white-shirt scene while keeping its own face — pets dance upright on their hind legs. Use a sharp photo of one subject.',
      },
      {
        q: 'Is the video real?',
        a: 'No. The dancer is put into the scene by AI from one still photo, and nobody filmed you. The house, the stairs and the corridor are generated sets, and the original creator is not copied into your clip. Keep the platform’s AI label on when you post it.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to take the stairs?',
  },
  zh: {
    showNotes:
      '上面的截帧就是整条趋势围绕的那个舞者，直接取自下方的示例复刻片：一个穿白衬衫黑长裤的男士，独自撑满三十秒。这就是你那唯一一张照片要顶替的人——一张清晰人像，AI 就会把你自己放进套房、舞下楼梯、穿过两个大厅、走进结尾特写。宠物也可以：同样的场景、自己的脸、用后腿直立跳舞。',
    showcaseHeading: '一张照片进，首相之舞出',
    showcaseIntro:
      '这条趋势只要一张照片，因为整条视频只有一个人。下面把示例里的原图截帧和成品复刻放在一起——先看清槽位顶替的是谁，再看生成器围着你的脸搭出什么。',
    beatsHeading: '三十秒，逐镜拆解',
    beatsIntro:
      '复刻片按电影名场面的顺序硬切推进。搞清每个镜头什么时候出现，你检查自己的成片会更轻松——配文案也一样。',
    beats: [
      {
        t: '0–8 秒',
        p: '奶油色套房里，舞者背对镜头，窗帘和扶手椅围着他。他张开双臂起舞。你的照片 1 主要在这里发挥作用——后面每个镜头都带着同一张脸。',
      },
      {
        t: '9–14 秒',
        p: '第一个剪辑切到铁艺楼梯。他舞下台阶，一只手拂过黑金扶手，脚步踩着节拍落进台阶。',
      },
      {
        t: '15–19 秒',
        p: '在楼梯平台他转身面对镜头——这是模型必须在后面每个镜头里保持一致的第一次正面亮相。',
      },
      {
        t: '20–24 秒',
        p: '深青色走廊，两盏金色壁灯和一张条案：标志性的走廊滑步，原汁原味的电影名场面。',
      },
      {
        t: '25–30 秒',
        p: '他穿过摆着红色天鹅绒椅和 Ginger 罐条桌的白厅，然后在壁画墙前的特写里转身、直指镜头——整条趋势最出名的那个画面。',
      },
    ],
    listHeading: 'Love Actually Dance 视频模板',
    listIntro:
      '模板列表收录的是示例复刻片本身——穿过套房、楼梯、走廊、白厅和特写的三十秒完整镜头，你的生成就是照着它走的。开着声音完整看一遍，再到上方生成器把自己的脸放进去。',
    listNote:
      '这条片段是为本页制作的效果参考演绎，不是本站授权素材，与 TikTok、电影版权方及其厂牌无关联也未被其认可。该效果使用的是用户上传的照片。',
    tutorialHeading: '如何制作 Love Actually Dance 视频',
    tutorial: [
      {
        h: '选一张清晰人像',
        p: '一个人、正对或四分之三侧面、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。结尾特写会把脸放到最大，所以脸部清晰度比任何舞蹈趋势都重要。宠物也可以——每个槽位一个主体。',
      },
      {
        h: '上传并生成',
        p: '把照片放进唯一的槽位——只有一张，因为整条视频只有一位舞者——点击生成视频。AI 会围着你的脸重建套房、楼梯、走廊、白厅和特写，服装换成白衬衫黑长裤。',
      },
      {
        h: '在四个地方检查这张脸',
        p: '等几分钟，然后在四个位置检查同一张脸：张开双臂的套房开场、楼梯、走廊和结尾特写。特写里脸最大——哪里漂移都会最先在那里暴露。不满意就换照片重新生成——失败的单子自动退积分。',
      },
    ],
    storyHeading: 'Love Actually Dance 为什么全网爆火',
    whatTitle: '这个趋势是什么',
    whatBody:
      'Love Actually Dance 是《真爱至上》最著名场面复刻浪潮的名字——首相伴着《Jump (For My Love)》舞下唐宁街 10 号的楼梯。2026 年 11 月，一位 TikToker 在采访首相前真的在真实楼梯上跳了这段舞，片段疯传，从酒店客人到新闻主播都开始舞下自己的楼梯。AI 版本保留整个场景——套房、楼梯、走廊、白厅、指向镜头的特写——只换舞者，这就是你一张照片能变成三十秒完整镜头的原因。',
    whyTitle: '它为什么爆火',
    whyBody:
      '三件事同时叠加。第一是电影：《真爱至上》每年十二月都会被重看，这个场面早就为圣诞档预热好了。第二是新闻时刻：真实的楼梯、真实的首相和全国的头条给了这个梗「官方许可」——政客和媒体都下场之后，它就不再是粉丝二创，而成了一个人人可用的格式。第三是性价比：一张照片进去，一条电影感的三十秒舞蹈出来，人人认得的镜头顺序已经内置。十二月的feed里，这种一眼就能看懂的舞蹈正是流量最吃的格式。',
    promptTitle: 'Love Actually Dance 推荐提示词',
    promptIntro:
      '生成器会自动填入一条可用的提示词，后台配置的模板提示词在提交前也可以自由编辑。如果你想自己写——在本站或其他工具里——下面这条措辞能把这张脸在四个剪辑之间锁得最稳：',
    promptBody: RECOMMENDED_PROMPT_ZH,
    timelineTitle: '从电影场面到 feed 趋势的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月 18 日，#loveactually 话题下已有 75,599 条 TikTok 视频、22 亿播放，最热门歌曲音频上有 1,091 条视频。真人楼梯复刻仍和 AI 版本一起每天出现，这个趋势历来在 12 月 25 日前几天冲上峰值——圣诞窗口是它今年最好的发布档期。它也被叫作 Love Actually stairs dance、prime minister dance 或 Hugh Grant dance trend。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 Love Actually Dance 视频按输出秒数和所选模型的费率计费，完整三十秒比短格式贵，1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    fixHeading: '常见问题与处理方法',
    fixIntro:
      '一张脸要穿过四个镜头三次硬切，比大多数趋势对人脸还原的要求都高。以下是最高频的几种翻车和对应的处理：',
    fixes: [
      {
        q: '照片里没有的胡子、胡茬或深色头发出现了',
        a: '模型有时会借用原舞者的特征——他正好有深色头发和胡茬。给槽位换上最清晰的近照——正脸、双眼睁开、无滤镜——重新生成。提示词已经把脸部特征钉死在照片上，重跑一次通常就能解决。',
      },
      {
        q: '楼梯镜头的脸不太像，其他镜头没问题',
        a: '远景里脸小、身体动作又快，是人脸还原最难的段落。判断成片请以平台转身镜头和结尾特写为准；如果楼梯那段还是介意，重新生成——每次都是新的一条。',
      },
      {
        q: '脚滑进台阶里，或者手臂弯错方向',
        a: '楼梯上的快速舞蹈动作是模型最难画的部分。这类小瑕疵是正常的 AI 痕迹，不是上传出了问题。重新生成一条即可——大多数情况台阶都能画对。',
      },
      {
        q: '照片被拒绝或脸是糊的',
        a: '常见原因是墨镜遮眼、重美颜滤镜，或照片里有第二个人。重拍或裁剪出单一清晰主体再上传。失败的单子自动退积分。',
      },
    ],
    photoTitle: 'Love Actually Dance 效果的最佳照片',
    photoIntro:
      '这里一张照片决定整条视频，值得花一分钟挑好。四条规则覆盖大多数情况：',
    photoTips: [
      {
        h: '正对镜头、双眼可见',
        p: '视频结尾的特写会把脸放到最大，楼梯平台还有第二次正面亮相。正脸或四分之三侧面的照片给模型足够的参考，让它在两处都认得出你。',
      },
      {
        h: '半身或全身、光线均匀',
        p: '远景里舞者从头到脚入镜，能看出身材的照片会让身体落地更自然。明亮均匀的光线让肤色在深色走廊和白色房间之间保持一致。',
      },
      {
        h: '一个槽位一个人',
        p: '一个槽位就是一张脸。合影会让模型自己挑人，而那个选择不是你做的——裁出你要放上楼梯的那一个人。',
      },
      {
        h: '别戴墨镜和挡脸的帽子',
        p: '服装反正会换成白衬衫，你穿什么不重要——脸才重要。干净明亮的脸远比滤镜脸好用。',
      },
    ],
    scenesTitle: 'Love Actually Dance 视频最适合这些场景',
    scenesIntro: '任何一张脸都行，但这些阵容在信息流里最能打：',
    scenes: [
      {
        h: '公司圣诞派对',
        p: '老板、实习生或全组最爱的那位，在办公室歌单开跑的那天发出来。文案不用想：Out of office, actually。',
      },
      {
        h: '家庭群聊',
        p: '爸爸上楼梯、奶奶指镜头——《真爱至上》本来就是家庭传统，这个梗不用翻译就能跨代。',
      },
      {
        h: '楼梯上的宠物',
        p: '白衬衫场景里的狗或猫，用后腿舞下楼梯、伸爪指向镜头——十二月过去很久之后还在被转发的就是这版。',
      },
      {
        h: '主播和饭圈',
        p: '把社区的灵魂人物 cast 成首相。一条视频、一张脸，整个频道一秒读懂梗。',
      },
    ],
    faqTitle: 'Love Actually Dance 常见问题',
    faq: [
      {
        q: 'Love Actually Dance 是什么梗？',
        a: '它是《真爱至上》最著名场面的复刻浪潮——休·格兰特饰演的首相伴着 Pointer Sisters 的《Jump (For My Love)》舞下唐宁街 10 号的楼梯。2026 年 11、12 月，人们开始在真实楼梯上跳这段舞，AI 版本则把舞者换成你的照片、保留整个场景。它也被叫作 Love Actually stairs dance 或 prime minister dance。',
      },
      {
        q: 'Love Actually Dance 出自哪里？',
        a: '出自 2003 年的电影《真爱至上》。场面里，首相在 Pointer Sisters 的《Jump (For My Love)》响起后舞过唐宁街 10 号。2026 年的趋势起点是 11 月 24 日 TikToker Luke Hamnett 在采访首相 Andy Burnham 前于真实楼梯上起舞，片段登上全国新闻。',
      },
      {
        q: '怎么制作 Love Actually Dance AI 视频？',
        a: '在本页生成器上传一张清晰的正脸人像，点击生成。AI 会重制整个三十秒序列——套房、楼梯、走廊、白厅和特写——用你的脸当舞者，配上场景里的白衬衫黑长裤和可直接发 TikTok 的音轨。不需要剪辑 App、也不用写提示词。',
      },
      {
        q: '生成器需要几张照片？',
        a: '一张。整条视频只有一位舞者，所以只有一个照片槽位。你照片里的脸会在每个镜头里顶替原舞者——从套房开场到结尾指向镜头。宠物照片也可以。',
      },
      {
        q: 'Love Actually Dance 用的是什么歌？',
        a: 'Pointer Sisters 的《Jump (For My Love)》——电影场面里的那首歌。成品视频自带与舞蹈对齐的音轨，发帖时不用再配声音。',
      },
      {
        q: '为什么我的视频里舞者多了胡子或换了发型？',
        a: '模型有时会借用原舞者的特征——他有深色头发和胡茬。重新上传最清晰的正脸照片——光线好、无滤镜——再跑一次。提示词把每个面部特征都钉在你的照片上，重跑通常就能解决。',
      },
      {
        q: '什么样的照片效果最好？',
        a: '一个人、正脸清晰可见、正对或四分之三侧面、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。视频以脸部最大的特写收尾，所以清晰的脸比任何舞蹈趋势都重要。衣服无所谓——服装会换成白衬衫黑长裤。',
      },
      {
        q: '视频多长、什么格式？',
        a: '三十秒——穿过套房、楼梯、走廊、白厅和特写的完整镜头——输出与参考画幅一致的竖版 MP4，自带原声。可直接发 TikTok、Reels 和 Shorts，无水印。',
      },
      {
        q: '要多久、要多少积分？',
        a: '生成需要几分钟。费用按输出秒数和所选模型的费率计费——提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '可以用宠物或卡通角色吗？',
        a: '可以。狗、猫或卡通角色会以自己的脸跳完整段白衬衫场景——宠物用后腿直立跳舞。用一张清晰的单主体照片。',
      },
      {
        q: '视频是真实拍的吗？',
        a: '不是。舞者是用一张静态照片由 AI 放进场景的，没有人真的拍过你。宅邸、楼梯和走廊都是生成的布景，原片创作者也不会被复制进你的片段。发布时保留平台的 AI 标识。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好上楼梯了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function LoveActuallyDanceSeries({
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
    uploadDate: '2026-11-26T00:00:00Z',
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
          <div className="meme-series-versus">
            <figure className="meme-series-versus-item">
              <div className="meme-series-uploads">
                {DANCER_FRAMES.map((frame) => (
                  <div key={frame.src} className="meme-series-upload">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={frame.src}
                      alt={label(frame.alt)}
                      width={360}
                      height={640}
                      loading="lazy"
                      decoding="async"
                    />
                    <span>{label(frame.role)}</span>
                  </div>
                ))}
              </div>
              <figcaption>{label(DANCER_FRAMES[0].photo)}</figcaption>
            </figure>
            <figure className="meme-series-versus-item">
              <div className="meme-sample-media">
                <LazyVideo
                  src={SAMPLE_VIDEO}
                  poster={SAMPLE_POSTER}
                  sound
                />
              </div>
              <figcaption>
                {zh
                  ? '生成效果：首相之舞的三十秒完整复刻'
                  : localize('The result: the full thirty-second prime-minister-dance remake')}
              </figcaption>
            </figure>
          </div>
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
          aria-labelledby="series-list"
        >
          <h2 id="series-list">{t('listHeading')}</h2>
          <p>{t('listIntro')}</p>
          <ul className="meme-series-list">
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={SAMPLE_VIDEO}
                  poster={SAMPLE_POSTER}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:30</span>
              </div>
              <b>{name}</b>
              <span>{t('listHeading')}</span>
            </li>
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
          <h3>{t('promptTitle')}</h3>
          <p>{t('promptIntro')}</p>
          <pre className="meme-series-prompt">{t('promptBody')}</pre>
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

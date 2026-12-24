import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the we-dont-dance keyword. The first
// screen is still the generator, matching the other series pages, but the
// body is arranged its own way: two original-frame showcases (yard and
// office) sit side by side with the finished clips, the plot is told as a
// short scene list, both hosted samples sit in the template list, and the
// origin, timeline, prompt, credits, fixes, photo advice and scene Q&A
// close the page without repeating the how-to.

const BASE = '/media/templates/we-dont-dance';
const YARD_VIDEO = `${BASE}/we-dont-dance.mp4`;
const YARD_POSTER = `${BASE}/we-dont-dance-large.webp`;
const OFFICE_VIDEO = `${BASE}/we-dont-dance-office.mp4`;
const OFFICE_POSTER = `${BASE}/we-dont-dance-office-large.webp`;

type LeadFrame = {
  src: string;
  alt: readonly [string, string];
  role: readonly [string, string];
  photo: readonly [string, string];
  result: readonly [string, string];
  video: string;
  poster: string;
};

const LEAD_FRAMES: readonly LeadFrame[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    alt: [
      'Frame from the We Don’t Dance AI sample: the lead in the checked shirt and bow tie raps alone in front of a metal wall',
      'We Don’t Dance AI 示例截帧：格子衬衫、领结的主唱独自在金属墙前说唱',
    ],
    role: [
      'Yard lead · checked shirt, bow tie',
      '货场主唱 · 格子衬衫、领结',
    ],
    photo: [
      'This is the original lead cut from the sample. Your one photo takes his place in every yard shot, including the solo ending.',
      '这是从示例里截出的原主唱。你的一张照片会在货场每个镜头里顶替他，包括结尾的单人镜头。',
    ],
    result: [
      'The result: the 14-second container-yard remake, crew and smoke kept, lead swapped',
      '生成效果：14 秒货场复刻，队友和烟雾保留，只换主唱',
    ],
    video: YARD_VIDEO,
    poster: YARD_POSTER,
  },
  {
    src: `${BASE}/showcase-photo-2.jpg`,
    alt: [
      'Frame from the We Don’t Dance AI office sample: the lead in the grey suit raps into the lens with a coworker behind him',
      'We Don’t Dance AI 办公室示例截帧：灰西装主唱对着镜头说唱，身后是同事',
    ],
    role: [
      'Office lead · grey suit, patterned tie',
      '办公室主唱 · 灰西装、花纹领带',
    ],
    photo: [
      'Same rule in the office cut: one clear face replaces the lead. The coworkers stay as filmed.',
      '办公室版规则相同：一张清晰的脸顶替主唱，同事保持原片模样。',
    ],
    result: [
      'The result: the 11-second office remake, blinds and crew kept, lead swapped',
      '生成效果：11 秒办公室复刻，百叶窗和同事保留，只换主唱',
    ],
    video: OFFICE_VIDEO,
    poster: OFFICE_POSTER,
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2019-07-04',
    en: 'GRM Daily publishes the music video for “We Don’t Dance” by M24 and Stickz. The hook “Honey, we don’t dance” is already the line people quote.',
    zh: 'GRM Daily 发布 M24 与 Stickz 的《We Don’t Dance》MV。副歌 “Honey, we don’t dance” 从此成为人们引用的那一句。',
  },
  {
    date: '2026-11-27',
    en: '@luh.jay8 posts a lip-sync to the song, weeks before the AI casts appear. The track is already circulating again on TikTok.',
    zh: '@luh.jay8 发出这首歌的对口型，比 AI 选角版早了几周。这首歌已经重新在 TikTok 上转起来。',
  },
  {
    date: '2026-12-20',
    en: '@trndoncc posts the Young Sheldon container-yard CapCut template. That clip is the first widely shared AI remake of the song and the one the yard sample follows.',
    zh: '@trndoncc 发出 Young Sheldon 集装箱货场 CapCut 模板。这是这首歌第一支被广泛转发的 AI 复刻，也是本页货场示例所跟的那一版。',
  },
  {
    date: '2026-12-21',
    en: 'The Office version lands the next day, with coworkers as the crew. Home Alone follows in the same window; later casts include Mr Tumble and The Inbetweeners.',
    zh: '第二天出现办公室版，同事变成伴舞团。同一窗口还有 Home Alone 版；随后又出现 Mr Tumble 和 The Inbetweeners 等选角。',
  },
  {
    date: '2026-12-22',
    en: 'Public trackers count roughly twenty circulating clips and well over a million combined views. The format is still adding new casts rather than cooling off.',
    zh: '公开追踪大约统计到二十条流传片段、合计超过百万播放。这个格式仍在加入新选角，没有降温。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  plotHeading: string;
  plotIntro: string;
  plot: readonly { t: string; p: string }[];
  listHeading: string;
  listIntro: string;
  listYard: string;
  listOffice: string;
  listNote: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  storyHeading: string;
  originTitle: string;
  originBody: string;
  timelineTitle: string;
  latestTitle: string;
  latestBody: string;
  whyTitle: string;
  whyBody: string;
  promptTitle: string;
  promptIntro: string;
  promptBody: string;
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
  'Recreate the reference video shot for shot: a wide 16:9 UK drill clip in a sunny container yard. The lead in the checked shirt and bow tie raps into the lens, a friend stands at his shoulder, the crew lines up on both sides, blue cartoon smoke fills the frame, and the clip ends on a solo waist-up shot against a metal wall. The only change: that lead is now the subject of photo 1. Photo 1 is the only reference for the lead; the reference video is only for the moves, mouth shapes, camera, cuts, yard and light. Copy the exact face from photo 1 — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair and any beard or glasses — and keep the gender and build. The lead keeps the checked shirt and bow tie from the reference. The friend and the crew stay as filmed. The same person in every shot, including the solo ending. Never morph back to the original lead. Keep the original song. No text, no watermark.';

const RECOMMENDED_PROMPT_ZH =
  '逐镜复刻参考视频：晴天集装箱货场里的 16:9 英式 drill 片段。穿格子衬衫、打领结的主唱对着镜头说唱，朋友站在肩侧，队友在两侧排开，蓝色卡通烟雾铺满画面，最后是金属墙前的单人半身镜头。唯一的改变：这位主唱现在换成照片 1 的主角。照片 1 是主唱的唯一参考；参考视频只提供动作、口型、运镜、剪辑、货场和光线。从照片 1 精确复制面部——脸型、眼睛、眉毛、鼻子、嘴巴、肤色、年龄、发型，以及照片里有的胡子或眼镜——并保留性别与体型。主唱仍穿参考视频里的格子衬衫和领结。朋友和队友保持原片模样。每个镜头都是同一个人，包括结尾单人镜头。脸部永不退回原主唱。保留原曲。不加文字、无水印。';

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'Upload one clear photo of a person. The generator puts that face on the lead rapper only. You do not film a crew, learn the hand moves, or write a prompt. The friend, the extras, the cuts and the song stay as they are in the sample.',
    showcaseHeading: 'One photo replaces the lead. The crew stays.',
    showcaseIntro:
      'We Don’t Dance AI is a one-photo swap. Below, each original lead is a still cut from the sample, sitting next to the clip that still was taken from. Watch the yard version first — that is the 14-second template the generator follows — then the office cut if you want the shorter room.',
    plotHeading: 'What happens in the We Don’t Dance AI clip',
    plotIntro:
      'The yard sample runs about fourteen seconds. Knowing the beats makes it easier to check a finished render and to caption it.',
    plot: [
      {
        t: 'Open on the lead',
        p: 'The lead raps into the lens with a friend at the shoulder. The picture then sits inside an old film frame for a beat. Your photo has to hold from this first close look.',
      },
      {
        t: 'The crew lines up',
        p: 'A wide shot puts the lead in the centre, extras on both sides, arms chopping and lifting. Faces are small here; identity is judged more by the later close-ups.',
      },
      {
        t: 'Smoke, then the crew again',
        p: 'Blue cartoon smoke grows until the frame goes pale, then the crew returns with a small blue puff in the back. The lead opens both arms low.',
      },
      {
        t: 'Close-up, then the solo',
        p: 'A low chest-up shot in front of the blue container is the last look at the face before a fade. The yard cut then brings the lead back alone against a metal wall. That solo is the frame people screenshot.',
      },
    ],
    listHeading: 'We Don’t Dance AI video templates',
    listIntro:
      'Both samples from this series sit here: the 14-second container yard and the 11-second office. The generator on this page follows the yard clip, because that is the longer cut with the solo ending. Play either sample with sound on before you upload.',
    listYard: 'Container yard · 14 seconds · solo ending',
    listOffice: 'Office crew · 11 seconds · close-up ending',
    listNote:
      'These clips are trend-reference renditions produced for this page. They are not licensed site footage and are not affiliated with or endorsed by TikTok, GRM Daily, M24, Stickz, or the shows whose casts appear in the public trend. The effect runs on user-uploaded photos.',
    tutorialHeading: 'How to make a We Don’t Dance AI video',
    tutorial: [
      {
        h: 'Choose one clear portrait',
        p: 'One person, face toward the camera, both eyes visible, even light, at least 300 × 300 pixels, JPG, PNG or WebP. The solo ending shows the face large, so a sharp still matters more than a stylish one.',
      },
      {
        h: 'Drop it in the single slot and generate',
        p: 'There is one photo slot because only the lead changes. Press Generate Video. The model rebuilds the yard, the crew, the smoke and the song around the face in your photo. The quote for your model and resolution appears before you submit.',
      },
      {
        h: 'Check the lead in the close-ups',
        p: 'When the file is ready, look at the opening rap, the low close-up in front of the container, and the solo ending. If the face drifted, swap the photo and run again. Failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Where We Don’t Dance AI came from',
    originTitle: 'The song first, then the AI casts',
    originBody:
      'We Don’t Dance AI is the December 2026 wave of clips that rebuild the 2019 UK drill video “We Don’t Dance” by M24 and Stickz, then put a new lead in the rapper’s place. The music video landed on GRM Daily on 4 July 2019. The hook “Honey, we don’t dance” never really left short-form video. What changed this month is the cast: CapCut templates started dropping sitcom and film characters into the yard and the office, and the joke travelled because the mismatch is obvious in the first second. This page lets you take that lead role with one photo of your own.',
    timelineTitle: 'The timeline, from the 2019 video to this week’s casts',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of 22 December 2026 the yard clip is still the reference people copy, the office cut is the second most shared room, and new casts keep arriving. Public counts that week put the Young Sheldon yard post in the high hundreds of thousands of views and the office follow-up in the hundreds of thousands as well. People also search the format as Honey We Don’t Dance, Young Sheldon drill, The Office drill, and the M24 AI trend. The song is the constant; the lead is the part that keeps changing.',
    whyTitle: 'Why We Don’t Dance AI spread so fast',
    whyBody:
      'Three things stacked. The song was already a known drill hook, so nobody had to learn a new sound. The first AI cast put a famously stiff sitcom kid in a UK drill yard, which is funny before anyone reads a caption. And the format asks for almost no production: one face, a crew that is already in the clip, fourteen seconds, wide frame. Once the office version proved the same moves work in a fluorescent room, every group chat had a cast it could drop in.',
    promptTitle: 'The recommended We Don’t Dance AI prompt',
    promptIntro:
      'The generator fills in a working prompt, and the admin template prompt stays editable before you submit. If you write your own, this wording keeps the swap on the lead and leaves the crew alone:',
    promptBody: RECOMMENDED_PROMPT_EN,
    creditsTitle: 'What a generation costs',
    creditsBody:
      'A We Don’t Dance AI video is billed per second of output at the rate of the model you pick, so the 14-second yard cut costs more than a shorter format, and 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit. Failed renders are refunded automatically.',
    fixHeading: 'Generation problems and the fix for each',
    fixIntro:
      'One face has to survive wide shots, smoke, and two close-ups. These are the failures that come up most:',
    fixes: [
      {
        q: 'The lead still looks like the original boy or the original office manager',
        a: 'The model sometimes keeps the sample face when the upload is small, dark, or filtered. Use a sharper front-facing photo, crop out anyone else in the frame, and rerun. The prompt pins identity to photo 1.',
      },
      {
        q: 'The mouth lags behind the rap',
        a: 'Fast drill syllables are hard for the model to draw. A slight lag is a normal take-to-take difference, not a broken upload. Generate again; most reruns lock the mouth closer to the beat.',
      },
      {
        q: 'A crew member picks up the new face',
        a: 'That happens when the photo is a group shot or when two faces are similar in size. Crop to one person and rerun. Only the lead should change.',
      },
      {
        q: 'The photo is refused or the face comes out soft',
        a: 'Sunglasses, a hand over the mouth, heavy beauty filters, or a second person in frame are the usual causes. Reshoot or crop, then upload again.',
      },
    ],
    photoTitle: 'Best photos for a We Don’t Dance AI video',
    photoIntro:
      'One photo decides the lead. Four rules cover most of the usable shots:',
    photoTips: [
      {
        h: 'Face the camera, eyes open',
        p: 'The opening rap and the solo ending both show the face large. A front-on or three-quarter still gives the model enough to keep you recognisable in both.',
      },
      {
        h: 'Waist-up, even light',
        p: 'The lead is seen from the waist up in the wide shots. Bright, even light keeps skin tone stable between the sunny yard and the close-ups.',
      },
      {
        h: 'One person in the frame',
        p: 'A second face gives the model a choice. Crop to the person who should be rapping.',
      },
      {
        h: 'Skip sunglasses and heavy filters',
        p: 'The wardrobe stays with the sample — checked shirt and bow tie in the yard, suit and tie in the office — so clothes in the photo matter less than a bare, well-lit face.',
      },
    ],
    scenesTitle: 'Where a We Don’t Dance AI video lands best',
    scenesIntro:
      'Any clear face works. These casts keep getting shared:',
    scenes: [
      {
        h: 'The office group chat',
        p: 'Put the quiet coworker or the boss in the lead slot. The office sample already looks like a staff meeting that went wrong.',
      },
      {
        h: 'Family photos',
        p: 'A parent or a teenager in the yard crew reads immediately. The mismatch is the caption.',
      },
      {
        h: 'Pets as the lead',
        p: 'A sharp photo of one dog or cat can take the lead role and keep its own face. Show the whole animal if you can.',
      },
      {
        h: 'Creators and fandoms',
        p: 'Cast the person your audience already knows. One clip, one face, and the drill hook does the rest.',
      },
    ],
    faqTitle: 'We Don’t Dance AI scene questions',
    faq: [
      {
        q: 'What song is in the We Don’t Dance AI videos?',
        a: '“We Don’t Dance” by M24 and Stickz, released on GRM Daily on 4 July 2019. The line people quote is “Honey, we don’t dance.” It is not “We Don’t Talk Anymore.”',
      },
      {
        q: 'Who gets replaced — the lead or the whole crew?',
        a: 'Only the lead. Your photo takes the rapper who faces the lens and, in the yard cut, stands alone at the end. The friend at the shoulder and the extras stay as filmed.',
      },
      {
        q: 'Can each friend take a turn as the lead?',
        a: 'Yes, one render per person. Run the generator again with the next photo. This page does not put a whole group into the crew in one pass.',
      },
      {
        q: 'Is the video vertical?',
        a: 'No. The samples are wide 16:9, matching the public trend clips. Post the file as it comes out, or crop it later in an editor if a platform wants a taller frame.',
      },
      {
        q: 'Does the song contain strong language?',
        a: 'Yes. The track is a UK drill song with explicit lyrics, and the close-up includes a rude hand sign. Cut that beat if the clip is for work or school, and keep the platform’s content warning in mind.',
      },
      {
        q: 'Is the finished video a real recording of me?',
        a: 'No. The lead is generated from one still photo. Nobody filmed you in the yard or the office. Keep the platform’s AI label on when you post.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the sample frame by frame?',
        a: 'Every video effect on MemeReel is tested before it goes live, but current AI models still hallucinate at times — a small share of results may show slight distortion, invented motion, or a face that drifts. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to take the mic?',
  },
  zh: {
    showNotes:
      '上传一张清晰的人物照片。生成器只把这张脸放到主唱身上。你不用拍队友、不用学手势、也不用写提示词。朋友、群演、剪辑和歌曲都保持示例原样。',
    showcaseHeading: '一张照片换主唱，队友不动',
    showcaseIntro:
      'We Don’t Dance AI 是单人换脸。下面每张原图都是从示例里截出来的主唱，旁边就是截出它的那条成片。先看货场版——生成器跟的是这条 14 秒模板——如果想要更短的室内场景，再看办公室版。',
    plotHeading: 'We Don’t Dance AI 视频里发生了什么',
    plotIntro:
      '货场示例大约十四秒。搞清节奏，检查成片和写配文都会轻松一些。',
    plot: [
      {
        t: '主唱开场',
        p: '主唱对着镜头说唱，朋友站在肩侧。画面随后套进旧胶片框停一拍。你的照片必须从这第一次近距离亮相就站得住。',
      },
      {
        t: '队友排开',
        p: '远景里主唱居中，群演分列两侧，手臂下切再举起。这里脸很小；像不像，更多要看后面的特写。',
      },
      {
        t: '烟雾，然后队友再出现',
        p: '蓝色卡通烟雾涨到画面发白，然后队友回来，后方留一小团蓝烟。主唱把双臂低低打开。',
      },
      {
        t: '特写，然后单人收尾',
        p: '蓝色集装箱前的低角度胸像，是淡出前最后一次看清脸。货场版随后让主唱独自回到金属墙前。人们截图的就是这个单人镜头。',
      },
    ],
    listHeading: 'We Don’t Dance AI 视频模板',
    listIntro:
      '这个系列的两条示例都在这里：14 秒集装箱货场，和 11 秒办公室。本页生成器跟货场片，因为那是带单人收尾的更长版本。上传前请开着声音把任意一条看完。',
    listYard: '集装箱货场 · 14 秒 · 单人收尾',
    listOffice: '办公室团队 · 11 秒 · 特写收尾',
    listNote:
      '这些片段是为本页制作的效果参考演绎，不是本站授权素材，与 TikTok、GRM Daily、M24、Stickz，以及公开趋势里出现的剧集选角无关联也未被其认可。该效果使用的是用户上传的照片。',
    tutorialHeading: '如何制作 We Don’t Dance AI 视频',
    tutorial: [
      {
        h: '选一张清晰人像',
        p: '一个人、脸朝镜头、双眼可见、光线均匀，至少 300×300 像素，JPG、PNG 或 WebP。结尾单人镜头会把脸放到很大，所以清晰比造型更重要。',
      },
      {
        h: '放进唯一槽位并生成',
        p: '只有一个照片槽，因为只有主唱会变。点击生成视频。模型会围着你照片里的脸重建货场、队友、烟雾和歌曲。提交前会显示你所选模型和分辨率的报价。',
      },
      {
        h: '在特写里检查主唱',
        p: '文件就绪后，看开场说唱、集装箱前的低角度特写，以及单人收尾。脸漂了就换照片重跑。失败的单子自动退积分。',
      },
    ],
    storyHeading: 'We Don’t Dance AI 从哪里来',
    originTitle: '先有这首歌，再有 AI 选角',
    originBody:
      'We Don’t Dance AI 是 2026 年 12 月的一波片段：重建 2019 年 M24 与 Stickz 的英式 drill 视频《We Don’t Dance》，再把新的主唱放进说唱歌手的位置。MV 于 2019 年 7 月 4 日在 GRM Daily 发布。副歌 “Honey, we don’t dance” 其实从未离开短视频。这个月变的是选角：CapCut 模板开始把情景喜剧和电影角色丢进货场和办公室，笑点在第一秒就成立，因为反差一眼能看懂。本页让你用自己的一张照片接过这个主唱位置。',
    timelineTitle: '从 2019 年原片到这周选角的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月 22 日，货场片仍是人们复制的参照，办公室版是第二常见的场景，新选角还在进来。当周公开统计里，Young Sheldon 货场帖播放量在数十万高位，办公室跟进版也在数十万。人们也会用 Honey We Don’t Dance、Young Sheldon drill、The Office drill 和 M24 AI trend 来搜这个格式。歌是常量；一直在变的是主唱。',
    whyTitle: 'We Don’t Dance AI 为什么传得这么快',
    whyBody:
      '三件事叠在一起。这首歌本来就是熟悉的 drill 副歌，没人需要先学一个新声音。第一支 AI 选角把一个出了名拘谨的情景喜剧小孩放进英式 drill 货场，不用看配文就已经好笑。而且这个格式几乎不需要制作：一张脸、片段里现成的队友、十四秒、宽画幅。办公室版证明同一套动作在日光灯房间里也成立之后，每个群聊都有能塞进去的人选。',
    promptTitle: 'We Don’t Dance AI 推荐提示词',
    promptIntro:
      '生成器会自动填入一条可用的提示词，后台配置的模板提示词在提交前也可以编辑。如果你想自己写，下面这条措辞能把替换锁在主唱身上、不动队友：',
    promptBody: RECOMMENDED_PROMPT_ZH,
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 We Don’t Dance AI 视频按输出秒数和所选模型的费率计费，所以 14 秒货场版比短格式贵，1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价。失败的单子自动退积分。',
    fixHeading: '生成问题和对应处理',
    fixIntro:
      '一张脸要扛过远景、烟雾和两次特写。以下是最高频的几种翻车：',
    fixes: [
      {
        q: '主唱还是原来的男孩或原来的办公室经理',
        a: '上传图太小、太暗或滤镜太重时，模型有时会留着示例里的脸。换一张更清晰的正脸照，裁掉画面里的其他人，再跑一次。提示词把身份钉在照片 1 上。',
      },
      {
        q: '嘴型跟不上说唱',
        a: '快速的 drill 音节很难画准。轻微滞后是不同生成批次的正常差异，不是上传坏了。再生成一次；多数重跑会把嘴型咬得更贴拍。',
      },
      {
        q: '某个队友也换上了新脸',
        a: '合影，或两张脸尺寸接近时，会出现这种情况。裁成一个人再跑。应该变的只有主唱。',
      },
      {
        q: '照片被拒绝或脸是糊的',
        a: '常见原因是墨镜、手挡嘴、重美颜滤镜，或画面里有第二个人。重拍或裁剪后再上传。',
      },
    ],
    photoTitle: 'We Don’t Dance AI 视频的最佳照片',
    photoIntro:
      '一张照片决定主唱。四条规则覆盖大多数能用的图：',
    photoTips: [
      {
        h: '正对镜头、双眼睁开',
        p: '开场说唱和结尾单人镜头都会把脸放到很大。正脸或四分之三侧面的照片，足够让模型在两处都认得出你。',
      },
      {
        h: '半身、光线均匀',
        p: '远景里主唱从腰以上入镜。明亮均匀的光线能让肤色在晴天货场和特写之间保持稳定。',
      },
      {
        h: '画面里只留一个人',
        p: '第二张脸会让模型自己挑人。裁出应该开口说唱的那一位。',
      },
      {
        h: '别戴墨镜，也别加重滤镜',
        p: '服装跟示例走——货场是格子衬衫和领结，办公室是西装领带——所以照片里穿什么不如一张干净明亮的脸重要。',
      },
    ],
    scenesTitle: 'We Don’t Dance AI 视频最适合这些场景',
    scenesIntro: '任何清晰的脸都行。这些阵容最常被转发：',
    scenes: [
      {
        h: '办公室群聊',
        p: '把安静的同事或老板放进主唱位。办公室示例本来就像一场开砸了的例会。',
      },
      {
        h: '家庭照片',
        p: '父母或青少年站进货场队伍，一眼就能看懂。反差本身就是配文。',
      },
      {
        h: '宠物当主唱',
        p: '一张清晰的单只猫狗照片可以接过主唱，并保留自己的脸。尽量拍到全身。',
      },
      {
        h: '创作者和饭圈',
        p: '把观众已经认识的人放进去。一条视频、一张脸，drill 副歌负责剩下的事。',
      },
    ],
    faqTitle: 'We Don’t Dance AI 场景问答',
    faq: [
      {
        q: 'We Don’t Dance AI 视频用的是什么歌？',
        a: 'M24 与 Stickz 的《We Don’t Dance》，2019 年 7 月 4 日由 GRM Daily 发布。人们引用的那句是 “Honey, we don’t dance.” 它不是《We Don’t Talk Anymore》。',
      },
      {
        q: '被替换的是主唱还是整队人？',
        a: '只有主唱。你的照片顶替对着镜头说唱的人，货场版结尾独自站着的也是他。肩侧的朋友和群演保持原片模样。',
      },
      {
        q: '每个朋友都能轮流当主唱吗？',
        a: '可以，一人生成一次。换上下一张照片再跑。本页不会一次把整群人放进队友席。',
      },
      {
        q: '视频是竖屏吗？',
        a: '不是。示例是宽幅 16:9，和公开趋势片段一致。直接按成片发布即可；如果平台要更高的画幅，再在剪辑软件里裁。',
      },
      {
        q: '这首歌有脏话吗？',
        a: '有。这是一首带有明确歌词的英式 drill，特写里还有不雅手势。如果片子要给工作或学校看，把那一拍剪掉，并留意平台的内容提示。',
      },
      {
        q: '成片是真实拍到的我吗？',
        a: '不是。主唱是用一张静态照片生成的。没有人在货场或办公室拍过你。发布时保留平台的 AI 标识。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或人脸漂移。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好接过麦克风了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function WeDontDanceSeries({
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
  const howToSchema = {
    '@type': 'HowTo',
    '@id': `${url}#howto`,
    name: t('tutorialHeading'),
    inLanguage: locale,
    step: t('tutorial').map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.h,
      text: step.p,
    })),
  };
  const videoSchema = {
    '@type': 'VideoObject',
    '@id': `${url}#samples`,
    name: headline,
    description: `${name} · ${t('showcaseIntro').slice(0, 160)}`,
    thumbnailUrl: new URL(YARD_POSTER, envConfigs.app_url).href,
    contentUrl: new URL(YARD_VIDEO, envConfigs.app_url).href,
    duration: 'PT14S',
    uploadDate: '2026-12-20T00:00:00Z',
  };
  const pageSchema = {
    '@type': 'WebPage',
    '@id': `${url}#page`,
    url,
    name: headline,
    description: summary,
    inLanguage: locale,
    about: name,
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [pageSchema, howToSchema, faqSchema, videoSchema],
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
          {LEAD_FRAMES.map((frame) => (
            <div key={frame.src} className="meme-series-versus meme-series-versus-wide">
              <figure className="meme-series-versus-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={frame.src}
                  alt={label(frame.alt)}
                  width={560}
                  height={640}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  {label(frame.role)}
                  <br />
                  {label(frame.photo)}
                </figcaption>
              </figure>
              <figure className="meme-series-versus-item">
                <div className="meme-sample-media">
                  <LazyVideo src={frame.video} poster={frame.poster} sound />
                </div>
                <figcaption>{label(frame.result)}</figcaption>
              </figure>
            </div>
          ))}
          <p className="meme-series-note">{t('showNotes')}</p>
        </section>

        <section className="meme-series-section" aria-labelledby="series-plot">
          <h2 id="series-plot">{t('plotHeading')}</h2>
          <p>{t('plotIntro')}</p>
          <div className="meme-series-meaning">
            {t('plot').map(({ t: time, p }) => (
              <div key={time}>
                <h3>{time}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="meme-series-section" aria-labelledby="series-list">
          <h2 id="series-list">{t('listHeading')}</h2>
          <p>{t('listIntro')}</p>
          <ul className="meme-series-list meme-series-list-pair">
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={YARD_VIDEO}
                  poster={YARD_POSTER}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:14</span>
              </div>
              <b>{name}</b>
              <span>{t('listYard')}</span>
            </li>
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={OFFICE_VIDEO}
                  poster={OFFICE_POSTER}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:11</span>
              </div>
              <b>{zh ? 'We Don’t Dance AI · 办公室' : localize('We Don’t Dance AI · office')}</b>
              <span>{t('listOffice')}</span>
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
          <h3>{t('originTitle')}</h3>
          <p>{t('originBody')}</p>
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
          <h3>{t('whyTitle')}</h3>
          <p>{t('whyBody')}</p>
          <h3>{t('promptTitle')}</h3>
          <p>{t('promptIntro')}</p>
          <pre className="meme-series-prompt">{t('promptBody')}</pre>
          <h3>{t('creditsTitle')}</h3>
          <p>
            {t('creditsBody')}{' '}
            <Link className="meme-text-link" href="/pricing#credits">
              {site('pricing')} <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </p>
        </section>

        <section className="meme-series-section" aria-labelledby="series-fix">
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

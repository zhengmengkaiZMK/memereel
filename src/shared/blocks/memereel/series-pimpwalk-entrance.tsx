import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series page for the existing Pimpwalk Entrance template, rebuilt
// around the 15-second rooftop sample. Generator stays first. The body then
// walks the clip beat by beat before the stills, so this page does not copy
// the seat-grid order used on the car-karaoke series.

const BASE = '/media/templates/pimpwalk-entrance';
const SAMPLE_VIDEO = `${BASE}/pimpwalk-entrance.mp4`;
const SAMPLE_POSTER = `${BASE}/pimpwalk-entrance-large.webp`;
const CARD_VIDEO = `${BASE}/pimpwalk-entrance-card.mp4`;

type BeatFrame = {
  src: string;
  alt: readonly [string, string];
  role: readonly [string, string];
  photo: readonly [string, string];
};

const BEAT_FRAMES: readonly BeatFrame[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    alt: [
      'Frame from the Pimpwalk Entrance sample: the lead in the maroon leather jacket steps out of the rooftop door holding a red card',
      'Pimpwalk Entrance 示例截帧：酒红皮衣主角拿着红卡从天台门口走出来',
    ],
    role: ['Beat 1 · out of the door', '第 1 拍 · 走出门口'],
    photo: [
      'This is the original lead. Your one photo takes her place from the first step out of the door.',
      '这是原主角。你的一张照片从她迈出门口的第一步起顶替她。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-2.jpg`,
    alt: [
      'Frame from the Pimpwalk Entrance sample: the lead drops into a low swagger walk while friends clap on both sides',
      'Pimpwalk Entrance 示例截帧：主角压低身子大摇大摆走来，两边朋友在鼓掌',
    ],
    role: ['Beat 2 · the low walk', '第 2 拍 · 压低身子走'],
    photo: [
      'The walk is the joke. Knees bent, head down, red card and black phone still in her hands.',
      '笑点就在这段走。膝盖弯着，头低着，红卡和黑手机还在手里。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-3.jpg`,
    alt: [
      'Frame from the Pimpwalk Entrance sample: the lead crouches on the deck and reaches for the red card and the phone',
      'Pimpwalk Entrance 示例截帧：主角蹲在木地板上，去捡红卡和手机',
    ],
    role: ['Beat 3 · crouch and gather', '第 3 拍 · 蹲下捡东西'],
    photo: [
      'She crouches, picks the red card and the phone back up, and the friends keep clapping.',
      '她蹲下去，把红卡和手机捡回来，朋友们继续鼓掌。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-4.jpg`,
    alt: [
      'Frame from the Pimpwalk Entrance sample: the lead stands and covers her face with the red card',
      'Pimpwalk Entrance 示例截帧：主角站起来，用红卡挡住脸',
    ],
    role: ['Beat 4 · card over the face', '第 4 拍 · 红卡挡脸'],
    photo: [
      'The close beat: she stands, lifts the red card over her face, and keeps the phone in the other hand.',
      '近一点的一拍：她站起来，把红卡举到脸前，另一只手还拿着手机。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-5.jpg`,
    alt: [
      'Frame from the Pimpwalk Entrance sample: the lead stands on the rooftop deck with the red card and phone, looking aside',
      'Pimpwalk Entrance 示例截帧：主角站在天台木地板上，拿着红卡和手机，看向一侧',
    ],
    role: ['Beat 5 · stand and look aside', '第 5 拍 · 站定看向一侧'],
    photo: [
      'The clip ends on her standing still, card and phone down, the doorway and the clapping friends still behind her.',
      '片子停在她站定、卡和手机放下的时候，门口和鼓掌的朋友还在身后。',
    ],
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2023-08-23',
    en: '@kingsizedtokdad posts a restaurant entrance tagged #pimpwalk. The walk is already a joke about arriving as if the room was waiting.',
    zh: '@kingsizedtokdad 发出一条进餐厅的片子，标签是 #pimpwalk。这段走已经是“好像整间屋子都在等你”的玩笑。',
  },
  {
    date: '2026-10-17',
    en: '@mrdanielkimchi posts a 15-second door clip. A friend holds the shop door, the walker struts in, and that post’s original sound becomes the trend audio.',
    zh: '@mrdanielkimchi 发出一条 15 秒门口片。朋友拉着店门，走路的人大摇大摆进来，这条的原声后来成了趋势音频。',
  },
  {
    date: '2026-10-25',
    en: '@mrmiltonfrost posts the AI burger-shop version: a 1970s dandy walks in while a white-haired friend holds the door. That cast is the one most people mean by the AI trend.',
    zh: '@mrmiltonfrost 发出 AI 汉堡店版：70 年代打扮的人走进来，白发朋友拉着门。多数人说的 AI 趋势，指的就是这一版选角。',
  },
  {
    date: '2026-10-31',
    en: 'CapCut templates and #pimpwalktrend start spreading. Tutorials later call the same doorway “pimpwalk into barbershop,” even when the shop is still a burger counter.',
    zh: 'CapCut 模板和 #pimpwalktrend 开始扩散。后来的教程把同一个门口叫成 “pimpwalk into barbershop”，店其实还是汉堡柜台。',
  },
  {
    date: '2026-12-24',
    en: 'This page’s sample is a later cast of the same walk: a rooftop deck, a light-blue door, friends clapping, one lead with a red card and a phone. It is not the burger-shop doorway.',
    zh: '本页示例是同一段走后来的选角：天台木地板、浅蓝门、朋友鼓掌、主角拿着红卡和手机。它不是汉堡店门口那一版。',
  },
];

const RECOMMENDED_PROMPT_EN =
  'Use the reference video for the person\'s motion, the camera, the rooftop layout, the crowd atmosphere and the audio, and keep all of that unchanged. Only replace the person in the reference video with the person in the reference photo: replace the lead who walks out of the door with the person in reference photo 1, in every shot the lead appears. If a photo slot is empty, keep the original face from the reference video. The friends clapping on both sides keep their original faces. The lead keeps the exact facial features, hairstyle and clothing from the photo, and wears the clothes from their own photo. Keep the red card and black phone from the reference. Everything else stays unchanged.';

const RECOMMENDED_PROMPT_ZH =
  '使用参考视频确定人物动作、运镜、场景布局、人群氛围以及音频，严格保持不变。仅将参考视频里的人物替换为参考图片中的人物：走出门口的主角替换为第1张参考图片中的人物（整段视频里主角出现的镜头都做替换）；没有上传照片的槽位保持参考视频中原有的脸不变。两边鼓掌的朋友保持参考视频中原有的脸不变。主角严格保留照片中的面部特征、发型与服装，并穿着自己照片里的衣服。红卡和黑手机保持参考视频原样。其他保持不变。';

type SeriesCopy = {
  showNotes: string;
  plotHeading: string;
  plotIntro: string;
  plot: readonly { t: string; p: string }[];
  showcaseHeading: string;
  showcaseIntro: string;
  resultCaption: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  listHeading: string;
  listIntro: string;
  listClip: string;
  listNote: string;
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

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'Upload one clear photo of the person who should walk out. Pimpwalk Entrance keeps the rooftop, the clapping friends, the red card, the phone and the soundtrack. You do not film a deck or write a prompt.',
    plotHeading: 'What happens in this 15-second Pimpwalk Entrance',
    plotIntro:
      'The sample on this page is one continuous rooftop take. Knowing the five beats makes it easier to check a finished Pimpwalk Entrance and to see whether the walk survived.',
    plot: [
      {
        t: '0–3 seconds: the door is already open',
        p: 'Friends stand on both sides of a light-blue rooftop door and start clapping. The lead steps out in a maroon leather jacket, white top, jeans and white sneakers, a red card in one hand and a black phone in the other. Nobody holds the door. The doorway is already open.',
      },
      {
        t: '3–7 seconds: the low Pimpwalk Entrance',
        p: 'She drops her knees, lowers her head and walks toward the camera in the slow swagger the trend is named for. The friends keep clapping. The plant, the bunting and the sunset stay in the background.',
      },
      {
        t: '7–11 seconds: crouch, card and phone',
        p: 'The walk breaks into a crouch. She reaches down for the red card and the phone on the wooden deck, still low, still the only person moving toward the lens.',
      },
      {
        t: '11–14 seconds: the red card covers the face',
        p: 'She stands, lifts the red card over her face, and keeps the phone in the other hand. This is the closest the camera gets, so the uploaded face has to hold here.',
      },
      {
        t: '14–15 seconds: stand and look aside',
        p: 'The card comes down. She stands on the deck, looks to the side, and the clip ends with the open door and the friends still behind her. The soundtrack stays on the file.',
      },
    ],
    showcaseHeading: 'Five original frames from this Pimpwalk Entrance sample',
    showcaseIntro:
      'Each still is cut from the rooftop sample, in the order the walk happens. One photo replaces the lead in every beat. The friends, the door and the deck stay.',
    resultCaption:
      'The result: the 15-second rooftop Pimpwalk Entrance. Same door, same friends, same walk — one new face.',
    tutorialHeading: 'How to make a Pimpwalk Entrance video',
    tutorial: [
      {
        h: 'Pick one portrait that can survive the close beat',
        p: 'One person, face toward the camera, both eyes visible, even light, at least 300 × 300 pixels, JPG, PNG or WebP. The card-over-face beat is close, so a small or filtered face will show.',
      },
      {
        h: 'Upload that one photo and generate',
        p: 'Drop the photo into the single slot and press Generate. Duration stays locked to the 15-second sample. The credit quote appears before you submit. MemeReel charges by the second.',
      },
      {
        h: 'Check the walk, the crouch and the card',
        p: 'When the file is ready, watch the doorway step, the low walk, the crouch, and the beat where the red card covers the face. If the original face is still there, swap in a sharper still and run again. Failed renders are refunded.',
      },
    ],
    listHeading: 'Pimpwalk Entrance video template',
    listIntro:
      'This series holds one sample: the 15-second rooftop walk. That is the cut the generator follows. Play it once with the sound on before you upload.',
    listClip: 'Rooftop deck · 15 seconds · one lead',
    listNote:
      'This clip is a trend-reference rendition produced for this page. It is not licensed site footage and is not affiliated with or endorsed by TikTok or the creators of the public trend. The effect runs on a user-uploaded photo.',
    storyHeading: 'Where Pimpwalk Entrance comes from',
    originTitle: 'A door joke that became an AI walk',
    originBody:
      'Pimpwalk Entrance is the walk-in meme: someone arrives with a slow, leaned-back strut, as if the place was waiting. The 2026 wave used a shop door and a friend on the handle. The sample on this page keeps the walk, the crouch and the card, and moves the entrance to a rooftop deck where friends clap instead of holding the door.',
    timelineTitle: 'Timeline',
    latestTitle: 'Where this sample sits',
    latestBody:
      'The burger-shop doorway is still the clip most search results describe. This page’s sample is a different cast of the same walk: one lead, a rooftop door, friends on both sides, a red card and a phone. Use this page if that is the entrance you want. The walk is the part that has to match.',
    whyTitle: 'Why Pimpwalk Entrance spread',
    whyBody:
      'The joke is simple enough to read with the sound off: ordinary friends treat one arrival like an event. The low walk, the crouch and the card give the clip a beginning, a middle and an ending in fifteen seconds. Joining only takes one clear photo. Nobody has to rent a rooftop or gather a crowd.',
    promptTitle: 'Recommended Pimpwalk Entrance prompt',
    promptIntro:
      'The generator already fills this in. Use it only if you run the same rooftop walk on another tool. One photo is the lead. The friends stay.',
    promptBody: RECOMMENDED_PROMPT_EN,
    creditsTitle: 'What a Pimpwalk Entrance video costs',
    creditsBody:
      'MemeReel charges by the second, and the rate depends on the model and the resolution you pick. A 15-second clip costs more than a short template. The generator shows the exact credit quote before you submit. Failed renders are refunded. Current packs and the per-second rates live on the pricing page.',
    fixHeading: 'If a Pimpwalk Entrance render goes wrong',
    fixIntro:
      'One face has to survive a walk, a crouch and a close card beat. These are the failures that show up, and the fix for each one.',
    fixes: [
      {
        q: 'The face does not look like the photo',
        a: 'The card-over-face beat is usually where the drift shows. Replace the photo with a sharper, front-facing still where the face fills more of the frame, then run again.',
      },
      {
        q: 'A friend changed, or the lead kept the original face',
        a: 'Only the person who walks out should change. If a friend drifted, or the original lead is still there, use a clearer photo of one person and generate again. Do not upload a group shot.',
      },
      {
        q: 'The walk looks stiff or the card disappears',
        a: 'The reference video carries the walk, the crouch, the red card and the phone. If a run drops a beat, generate again. Every run is a new take, and failed renders are refunded.',
      },
    ],
    photoTitle: 'Photos that work for Pimpwalk Entrance',
    photoIntro:
      'The model only has one face to carry through fifteen seconds. Give it a still it can recognise at the doorway and again when the card comes down.',
    photoTips: [
      {
        h: 'Face the camera',
        p: 'Front-on or a three-quarter angle, both eyes visible, hair off the eyes. A profile shot loses the face on the close beat.',
      },
      {
        h: 'One person only',
        p: 'Crop a group photo down to the one person who should walk out. Two faces in one file is how the lead and a friend get mixed.',
      },
      {
        h: 'Skip heavy filters',
        p: 'Beauty filters, sunglasses and a hand over the mouth all hide the features the close beat needs. Pets can work if the whole face is sharp and alone in the frame.',
      },
    ],
    scenesTitle: 'Scenes this Pimpwalk Entrance fits',
    scenesIntro:
      'The sample is a rooftop arrival. The same one-photo walk works anywhere the joke is “they just walked in.”',
    scenes: [
      {
        h: 'A birthday or a group chat entrance',
        p: 'Put the birthday person in the walk. The clapping friends already do the welcome.',
      },
      {
        h: 'A pet who thinks the deck is theirs',
        p: 'A sharp photo of one dog or cat can take the lead. Keep the whole face in frame.',
      },
      {
        h: 'An office or team arrival',
        p: 'One coworker walks out. The rest of the joke is the low walk and the card, not a new location.',
      },
    ],
    faqTitle: 'Pimpwalk Entrance scene questions',
    faq: [
      {
        q: 'Is this the burger-shop door video?',
        a: 'No. This sample is a rooftop deck. A light-blue door is already open, friends clap on both sides, and the lead walks out with a red card and a phone. The burger-shop clip is the earlier doorway version of the same walk.',
      },
      {
        q: 'How many photos does Pimpwalk Entrance need?',
        a: 'One. The photo is the person who walks out. The friends stay as filmed. There is no second slot for a door-holder on this sample, because nobody holds the door.',
      },
      {
        q: 'Does the lead wear the clothes from the photo?',
        a: 'Yes. Pimpwalk Entrance keeps the walk, the rooftop, the friends, the red card and the phone from the sample. The face, hair and clothing come from the uploaded photo.',
      },
      {
        q: 'How long is the video?',
        a: 'Fifteen seconds, vertical, with the sample soundtrack on the file. The generator locks duration to that clip.',
      },
      {
        q: 'Is the video real?',
        a: 'No. The lead is generated from a still photo. Keep the platform AI label on when you post.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the sample frame by frame?',
        a: 'Every video effect on MemeReel is tested before it goes live, but current AI models still hallucinate at times — a small share of results may show slight distortion, invented motion, or a face that drifts. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to walk out onto the deck?',
  },
  zh: {
    showNotes:
      '上传一张清晰照片，照片里的人就是要走出来的人。Pimpwalk Entrance 会保留天台、鼓掌的朋友、红卡、手机和原声。你不用拍天台，也不用写提示词。',
    plotHeading: '这支 15 秒 Pimpwalk Entrance 里发生了什么',
    plotIntro:
      '本页示例是一条连续的天台镜头。知道这五拍，成片出来后更容易核对这段 Pimpwalk Entrance 的走还在不在。',
    plot: [
      {
        t: '0–3 秒：门已经开着',
        p: '朋友站在浅蓝天台门两边，开始鼓掌。主角穿着酒红皮衣、白上衣、牛仔裤和白鞋走出来，一只手拿红卡，一只手拿黑手机。没有人拉门。门本来就开着。',
      },
      {
        t: '3–7 秒：压低身子的 Pimpwalk Entrance',
        p: '她屈膝、低头，用这个趋势得名的那种慢而大摇大摆的走法朝镜头走来。朋友继续鼓掌。绿植、三角旗和日落都留在背景里。',
      },
      {
        t: '7–11 秒：蹲下，红卡和手机',
        p: '走路变成下蹲。她在木地板上伸手去捡红卡和手机，身子还是低的，也仍是唯一朝镜头移动的人。',
      },
      {
        t: '11–14 秒：红卡挡住脸',
        p: '她站起来，把红卡举到脸前，另一只手还拿着手机。这是镜头最近的一拍，上传的脸必须在这里站住。',
      },
      {
        t: '14–15 秒：站定，看向一侧',
        p: '卡放下来。她站在木地板上，看向一侧，片子停在开门和朋友还在身后的时候。原声留在文件里。',
      },
    ],
    showcaseHeading: '这支 Pimpwalk Entrance 示例里的五张原帧',
    showcaseIntro:
      '每张截帧都来自天台示例，顺序就是这段走发生的顺序。一张照片在每一拍里顶替主角。朋友、门和地板都留下。',
    resultCaption:
      '生成效果：15 秒天台 Pimpwalk Entrance。同一扇门、同一群朋友、同一段走，只换一张脸。',
    tutorialHeading: '如何制作 Pimpwalk Entrance 视频',
    tutorial: [
      {
        h: '选一张能扛过近景那一拍的人像',
        p: '一个人，脸朝镜头，双眼可见，光线均匀，至少 300×300 像素，JPG、PNG 或 WebP。红卡挡脸那一拍比较近，脸太小或滤镜太重会露出来。',
      },
      {
        h: '上传这一张照片并生成',
        p: '把照片放进唯一的槽位，再点生成。时长锁定为 15 秒示例。提交前会显示积分报价。MemeReel 按秒计费。',
      },
      {
        h: '核对走路、下蹲和红卡',
        p: '文件出来后，看出门那一步、压低的走、下蹲，以及红卡挡脸那一拍。如果原来的脸还在，换一张更清晰的再跑。失败的生成会退还积分。',
      },
    ],
    listHeading: 'Pimpwalk Entrance 视频模板',
    listIntro:
      '这个系列只有一条示例：15 秒天台走。生成器跟的就是这一刀。上传前先开声音看一遍。',
    listClip: '天台木地板 · 15 秒 · 一位主角',
    listNote:
      '这条片子是为本页制作的趋势参考成片。它不是本站授权素材，也与 TikTok 或公开趋势的创作者无关，未获其认可。效果使用用户上传的照片。',
    storyHeading: 'Pimpwalk Entrance 从哪来',
    originTitle: '一个门口玩笑，后来变成 AI 走秀',
    originBody:
      'Pimpwalk Entrance 是走进场的梗：有人用缓慢、后仰的步伐走进来，好像这个地方一直在等他。2026 年那一波用的是店门，朋友拉着门把手。本页示例保留这段走、下蹲和红卡，把入场换到天台，朋友改成鼓掌，不再拉门。',
    timelineTitle: '时间线',
    latestTitle: '这条示例处在什么位置',
    latestBody:
      '多数搜索结果仍在描述汉堡店门口。本页示例是同一段走的另一版选角：一位主角、一扇天台门、两边的朋友、一张红卡和一部手机。如果你要的是这个入场，就用这一页。必须对上的是这段走。',
    whyTitle: '为什么 Pimpwalk Entrance 会传开',
    whyBody:
      '这个玩笑关掉声音也看得懂：普通朋友把一次到场当成一件大事。压低的走、下蹲和红卡，让十五秒里有开头、中间和结尾。加入只需要一张清晰照片。不用租天台，也不用再找一群人。',
    promptTitle: 'Pimpwalk Entrance 推荐提示词',
    promptIntro:
      '生成器已经填好这段。只有在别的工具上做同一段天台走时才需要自己贴。一张照片是主角。朋友留下。',
    promptBody: RECOMMENDED_PROMPT_ZH,
    creditsTitle: '一条 Pimpwalk Entrance 视频要多少积分',
    creditsBody:
      'MemeReel 按秒计费，单价取决于你选的模型和清晰度。15 秒比短模板更贵。提交前生成器会显示准确报价。失败的生成会退还积分。当前套餐和每秒价格在定价页。',
    fixHeading: '如果 Pimpwalk Entrance 生成出了问题',
    fixIntro:
      '一张脸要扛过走路、下蹲和红卡近景。下面是实际会出现的问题，以及各自的处理办法。',
    fixes: [
      {
        q: '脸不像照片里的人',
        a: '漂移通常出现在红卡挡脸那一拍。换一张更清晰、正对镜头、脸占画面更大的照片，再生成一次。',
      },
      {
        q: '朋友变了，或者主角还是原来的脸',
        a: '只应该换走出门口的人。如果朋友漂了，或者原来的主角还在，换一张只有一个人的清晰照片再生成。不要上传合影。',
      },
      {
        q: '走路发僵，或者红卡不见了',
        a: '走路、下蹲、红卡和手机都来自参考视频。如果某一次丢掉了一拍，再生成一次。每次都是新的一条，失败的生成会退还积分。',
      },
    ],
    photoTitle: '适合 Pimpwalk Entrance 的照片',
    photoIntro:
      '模型只有一张脸要带过十五秒。给它一张在门口能认出来、红卡放下后还能认出来的照片。',
    photoTips: [
      {
        h: '脸朝镜头',
        p: '正脸或四分之三侧面，双眼可见，头发不要挡住眼睛。侧脸会在近景那一拍丢掉脸。',
      },
      {
        h: '只要一个人',
        p: '合影先裁成要走出来的那一个人。一个文件里两张脸，主角和朋友就会混。',
      },
      {
        h: '不要重滤镜',
        p: '美颜、墨镜和挡嘴的手都会藏住近景需要的五官。宠物也可以，只要整张脸清晰，并且画面里只有它。',
      },
    ],
    scenesTitle: '这支 Pimpwalk Entrance 适合什么场面',
    scenesIntro:
      '示例是一次天台到场。只要玩笑是“他们刚走进来”，同一张照片的这段走都能用。',
    scenes: [
      {
        h: '生日或群聊入场',
        p: '让寿星来走这段。鼓掌的朋友已经把欢迎做完了。',
      },
      {
        h: '觉得天台是自己的宠物',
        p: '一张清晰的单只猫狗照片可以当主角。整张脸都留在画面里。',
      },
      {
        h: '办公室或团队到场',
        p: '一位同事走出来。笑点仍是压低的走和红卡，不是换一个新地方。',
      },
    ],
    faqTitle: 'Pimpwalk Entrance 场景问答',
    faq: [
      {
        q: '这是汉堡店门口那条视频吗？',
        a: '不是。这条示例是天台。浅蓝门已经开着，朋友在两边鼓掌，主角拿着红卡和手机走出来。汉堡店那条是同一段走更早的门口版本。',
      },
      {
        q: 'Pimpwalk Entrance 需要几张照片？',
        a: '一张。照片是走出门口的人。朋友保持原片模样。这条示例没有拉门的第二个槽位，因为没有人在拉门。',
      },
      {
        q: '主角会穿照片里的衣服吗？',
        a: '会。Pimpwalk Entrance 保留示例里的走、天台、朋友、红卡和手机。脸、发型和服装来自上传的照片。',
      },
      {
        q: '视频有多长？',
        a: '十五秒，竖屏，文件里带着示例原声。生成器把时长锁定为这条片子。',
      },
      {
        q: '视频是真的吗？',
        a: '不是。主角是用静态照片生成的。发布时保留平台的 AI 标识。',
      },
      {
        q: 'MemeReel 能保证成片和示例逐帧一致吗？',
        a: 'MemeReel 上的每个视频效果上线前都会测试，但现在的 AI 模型仍会偶尔幻觉——少数结果可能出现轻微变形、凭空动作或脸漂移。MemeReel 无法百分之百保证成片和预览逐帧一致。',
      },
    ],
    next: '准备好走上天台了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function PimpwalkEntranceSeries({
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
    thumbnailUrl: new URL(SAMPLE_POSTER, envConfigs.app_url).href,
    contentUrl: new URL(SAMPLE_VIDEO, envConfigs.app_url).href,
    duration: 'PT15S',
    uploadDate: '2026-12-24T00:00:00Z',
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

        <section
          className="meme-series-section"
          aria-labelledby="series-showcase"
        >
          <h2 id="series-showcase">{t('showcaseHeading')}</h2>
          <p>{t('showcaseIntro')}</p>
          <ul className="meme-series-seats">
            {BEAT_FRAMES.map((frame) => (
              <li key={frame.src} className="meme-series-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={frame.src}
                  alt={label(frame.alt)}
                  width={360}
                  height={640}
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  {label(frame.role)}
                  <br />
                  {label(frame.photo)}
                </span>
              </li>
            ))}
          </ul>
          <figure className="meme-series-result">
            <div className="meme-sample-media">
              <LazyVideo src={SAMPLE_VIDEO} poster={SAMPLE_POSTER} sound />
            </div>
            <figcaption>{t('resultCaption')}</figcaption>
          </figure>
          <p className="meme-series-note">{t('showNotes')}</p>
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

        <section className="meme-series-section" aria-labelledby="series-list">
          <h2 id="series-list">{t('listHeading')}</h2>
          <p>{t('listIntro')}</p>
          <ul className="meme-series-list">
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={CARD_VIDEO}
                  poster={SAMPLE_POSTER}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:15</span>
              </div>
              <b>{name}</b>
              <span>{t('listClip')}</span>
            </li>
          </ul>
          <p className="meme-series-note">{t('listNote')}</p>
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

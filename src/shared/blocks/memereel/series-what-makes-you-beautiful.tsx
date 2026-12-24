import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the What Makes You Beautiful AI keyword.
// The first screen is still the generator. After that the page is a seat
// board: five stills cut from the sample, then the 30-second result, then
// the one hosted clip, one how-to, the drive plot, and the origin story.
// That order is unlike X-Men, Olivia or We Don't Dance, so the page does
// not read as a templated copy.

const BASE = '/media/templates/what-makes-you-beautiful';
const SAMPLE_VIDEO = `${BASE}/what-makes-you-beautiful.mp4`;
const SAMPLE_POSTER = `${BASE}/what-makes-you-beautiful-large.webp`;
const CARD_VIDEO = `${BASE}/what-makes-you-beautiful-card.mp4`;

type SeatFrame = {
  src: string;
  slot: number;
  alt: readonly [string, string];
  role: readonly [string, string];
  photo: readonly [string, string];
};

const SEAT_FRAMES: readonly SeatFrame[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    slot: 1,
    alt: [
      'Frame from the What Makes You Beautiful AI sample: the front passenger in the red-and-green suit sings in the left seat',
      'What Makes You Beautiful AI 示例截帧：红绿战衣的副驾驶在左侧座位唱歌',
    ],
    role: ['Photo 1 · front passenger, left', '照片 1 · 副驾驶，左侧'],
    photo: [
      'This still is the original front passenger. Your first photo takes this seat and keeps the costume from the sample.',
      '这张截帧是原副驾驶。你的第一张照片坐进这个座位，服装仍跟示例走。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-2.jpg`,
    slot: 2,
    alt: [
      'Frame from the What Makes You Beautiful AI sample: the driver with the dark crown sings at the wheel on the right',
      'What Makes You Beautiful AI 示例截帧：戴深色头冠的司机在右侧方向盘前唱歌',
    ],
    role: ['Photo 2 · driver, right', '照片 2 · 司机，右侧'],
    photo: [
      'This still is the original driver. Photo 2 takes the wheel seat. The crown and the car stay as filmed.',
      '这张截帧是原司机。照片 2 坐进方向盘座位。头冠和车厢保持原片模样。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-3.jpg`,
    slot: 3,
    alt: [
      'Frame from the What Makes You Beautiful AI sample: the back-left singer in the teal suit belts the chorus',
      'What Makes You Beautiful AI 示例截帧：后排左侧青绿战衣的歌手在唱副歌',
    ],
    role: ['Photo 3 · back seat, left', '照片 3 · 后排左侧'],
    photo: [
      'This still is the original back-left singer. Photo 3 takes that seat in every back-row shot.',
      '这张截帧是原后排左侧歌手。照片 3 在每个后排镜头里坐进这个座位。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-4.jpg`,
    slot: 4,
    alt: [
      'Frame from the What Makes You Beautiful AI sample: the back-middle singer with the white beard and glasses sings in the centre seat',
      'What Makes You Beautiful AI 示例截帧：白胡子、戴眼镜的后排中间歌手坐在正中唱歌',
    ],
    role: ['Photo 4 · back seat, middle', '照片 4 · 后排中间'],
    photo: [
      'This still is the original middle singer. Photo 4 takes the centre of the back row, including the thumbs-up beat.',
      '这张截帧是原中间歌手。照片 4 坐进后排正中，包括竖拇指那一拍。',
    ],
  },
  {
    src: `${BASE}/showcase-photo-5.jpg`,
    slot: 5,
    alt: [
      'Frame from the What Makes You Beautiful AI sample: the back-right singer with the blue headband and red cape sings behind the driver',
      'What Makes You Beautiful AI 示例截帧：蓝头带、红披风的后排右侧歌手在司机身后唱歌',
    ],
    role: ['Photo 5 · back seat, right', '照片 5 · 后排右侧'],
    photo: [
      'This still is the original back-right singer. Photo 5 takes the last seat. A headrest can hide part of this face in the wide shots.',
      '这张截帧是原后排右侧歌手。照片 5 坐进最后一个座位。全景里头枕可能会挡住这张脸的一部分。',
    ],
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2011-09-11',
    en: 'One Direction release “What Makes You Beautiful” as their debut single. The chorus is already a car-radio song.',
    zh: 'One Direction 发行出道单曲《What Makes You Beautiful》。副歌从此就是车载电台里的歌。',
  },
  {
    date: '2015-12-15',
    en: 'The Late Late Show airs One Direction Carpool Karaoke. The band and James Corden sing the debut single in the car. The official upload follows on YouTube the next day.',
    zh: '《深夜秀》播出 One Direction 拼车卡拉 OK。乐队和 James Corden 在车里唱出道单曲。官方视频第二天出现在 YouTube。',
  },
  {
    date: '2026-11-14',
    en: 'AI creator @rodfilmsia posts a superhero-family remake of those car shots. The caption treats it as a VisionQuest post-credits joke. That cast is the one this sample follows.',
    zh: 'AI 创作者 @rodfilmsia 发出这些车内镜头的超英家庭复刻。配文把它当成 VisionQuest 片尾彩蛋玩笑。本页示例跟的就是这一版选角。',
  },
  {
    date: '2026-11-15',
    en: 'The same car clip spreads on TikTok. Comments treat it as a family road trip, not as a real Marvel scene.',
    zh: '同一条车内片段在 TikTok 上传开。评论把它当成家庭公路旅行，而不是真实的漫威场面。',
  },
  {
    date: '2026-12',
    en: 'Photo tools start offering the five-seat ride with your own faces. Friend groups, pets and office casts keep the format moving after the first superhero week.',
    zh: '照片工具开始提供五座位、换自己脸的版本。朋友局、宠物和办公室选角让这个格式在第一波超英热度之后继续转。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  resultCaption: string;
  listHeading: string;
  listIntro: string;
  listClip: string;
  listNote: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  plotHeading: string;
  plotIntro: string;
  plot: readonly { t: string; p: string }[];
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
  'Recreate the reference video shot for shot: a wide car-karaoke clip on a sunny highway, filmed from inside the cabin. Five singers stay in their seats: the front passenger on the left, the driver on the right, and three in the back — left, middle and right. The only change: those five faces are now the subjects of photos 1 to 5, in that seat order. Photo 1 is the front passenger, photo 2 the driver, photo 3 the back-left singer, photo 4 the back-middle singer, photo 5 the back-right singer. Each photo is the only reference for that seat; the reference video is only for the moves, mouth shapes, camera, cuts, car and light. Copy the exact face from each photo — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair and any beard or glasses — and keep the costume, seat and place from the reference. Never mix the five faces, never drift back to the original singers. Keep the original song. No text, no watermark.';

const RECOMMENDED_PROMPT_ZH =
  '逐镜复刻参考视频：晴天公路上从车厢内拍摄的宽幅车内卡拉 OK。五位歌手留在原座位：左侧副驾驶、右侧司机，以及后排左、中、右三人。唯一的改变：这五张脸换成照片 1 到 5 的主角，按座位顺序对应。照片 1 是副驾驶，照片 2 是司机，照片 3 是后排左侧，照片 4 是后排中间，照片 5 是后排右侧。每张照片只负责对应座位；参考视频只提供动作、口型、运镜、剪辑、车厢和光线。从每张照片精确复制面部——脸型、眼睛、眉毛、鼻子、嘴巴、肤色、年龄、发型，以及照片里有的胡子或眼镜——并保留参考视频里的服装、座位和位置。五张脸不可混用，也不可退回原歌手。保留原曲。不加文字、无水印。';

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'Upload five clear photos, one person each, in seat order. The generator puts those faces on the five singers. You do not film a car, learn the chorus, or write a prompt. The costumes, the cabin, the cuts and the song stay as they are in the sample.',
    showcaseHeading: 'Five stills from the sample. Five seats in the result.',
    showcaseIntro:
      'What Makes You Beautiful AI is a five-photo swap. Below, each original singer is a still cut from the sample, in the order the seats are numbered. After the five faces, the 30-second result shows the same cabin with those seats filled. Watch it once with the sound on before you upload.',
    resultCaption:
      'The result: the 30-second highway remake. Same car, same costumes, same song — five new faces in the five seats.',
    listHeading: 'What Makes You Beautiful AI video template',
    listIntro:
      'The folder for this series holds one sample: the 30-second highway clip. That is the cut the generator follows. Play it here before you assign the five seats.',
    listClip: 'Highway cabin · 30 seconds · five seats',
    listNote:
      'This clip is a trend-reference rendition produced for this page. It is not licensed site footage and is not affiliated with or endorsed by TikTok, One Direction, The Late Late Show, Marvel, or the creators of the public trend. The effect runs on user-uploaded photos.',
    tutorialHeading: 'How to make a What Makes You Beautiful AI video',
    tutorial: [
      {
        h: 'Pick five clear portraits, one per seat',
        p: 'One person in each photo, face toward the camera, both eyes visible, even light, at least 300 × 300 pixels, JPG, PNG or WebP. Separate selfies work. A group shot does not, because the model has to know which face belongs in which seat.',
      },
      {
        h: 'Upload in seat order and generate',
        p: 'Photo 1 is the front passenger on the left. Photo 2 is the driver on the right. Photos 3, 4 and 5 are the back row from left to right. Drop them into the five slots in that order and press Generate. The credit quote for your model and resolution appears before you submit.',
      },
      {
        h: 'Check every seat in the close-ups',
        p: 'When the file is ready, look at the driver close-up, the back-row shots, and the front-passenger close-up. If a face drifted or two friends mixed, replace the weak photo and run again. Failed renders are refunded.',
      },
    ],
    plotHeading: 'What happens on the What Makes You Beautiful AI drive',
    plotIntro:
      'The sample runs about thirty seconds. Knowing the beats makes it easier to check a finished render and to caption it.',
    plot: [
      {
        t: 'Open on the whole cabin',
        p: 'The first seconds show all five singers through the windshield camera. The front passenger throws an arm up, the driver sings at the wheel, and the back row is visible between the seats. Faces are small here.',
      },
      {
        t: 'Driver close-up, then the back row',
        p: 'The camera cuts to the driver, then to the three in the back, then to the back-left singer alone. This is where photos 2, 3, 4 and 5 have to hold.',
      },
      {
        t: 'Front passenger close-up',
        p: 'A later cut puts the front passenger large in frame, pointing and singing. Photo 1 is judged hardest in this shot.',
      },
      {
        t: 'Thumbs up, then the last chorus',
        p: 'The middle of the back row throws a thumbs up. The driver and the front passenger trade close-ups, and the clip ends on the passenger singing the last line. The song stays on the file the whole way.',
      },
    ],
    storyHeading: 'Where What Makes You Beautiful AI comes from',
    originTitle: 'A 2011 chorus, a 2015 car, a 2026 cast',
    originBody:
      'What Makes You Beautiful AI is the November 2026 format that rebuilds a car karaoke and swaps the five singers. The song is One Direction’s debut single from 2011. The car picture comes from the band’s Carpool Karaoke with James Corden, which aired on The Late Late Show on 15 December 2015. What changed this November is the cast: an AI superhero family took those seats, and photo tools then let any five faces sit in the same cabin.',
    timelineTitle: 'Timeline',
    latestTitle: 'Where the trend sits now',
    latestBody:
      'The first viral cast was the superhero family. After that, friend groups, pets and office crews started filling the same five seats. The format is still a casting call rather than a finished meme: the joke is whoever you put in the car, not one locked set of characters. Wide cabin clips keep travelling because five faces in one car is still hard to film for real.',
    whyTitle: 'Why What Makes You Beautiful AI spread',
    whyBody:
      'Three things stacked. The chorus is already known, so the first bar tells you what the clip is. The first AI cast put solemn superhero faces on a boy-band car song, which is funny before anyone reads a caption. And joining only takes five photos. Nobody has to rent a car, learn the harmonies, or book a highway. That is why the format survived the jump from one superhero family to ordinary friend groups.',
    promptTitle: 'Recommended What Makes You Beautiful AI prompt',
    promptIntro:
      'The generator already fills this in. Use it only if you run the same five-seat swap on another tool. Photo order is the seat order.',
    promptBody: RECOMMENDED_PROMPT_EN,
    creditsTitle: 'What a What Makes You Beautiful AI video costs',
    creditsBody:
      'MemeReel charges by the second, and the rate depends on the model and the resolution you pick. A 30-second clip therefore costs more than a short template. The generator shows the exact credit quote before you submit. Failed renders are refunded. Current packs and the per-second rates live on the pricing page.',
    fixHeading: 'If a What Makes You Beautiful AI render goes wrong',
    fixIntro:
      'Five faces in one moving car is a hard swap. These are the failures that actually show up, and the fix for each one.',
    fixes: [
      {
        q: 'A face does not look like the friend in the photo',
        a: 'The close-up for that seat is usually where the drift shows. Replace that one photo with a sharper, front-facing still where the face fills more of the frame, then run again. Do not change the other four photos unless they also failed.',
      },
      {
        q: 'Two friends look mixed, or someone sits in the wrong seat',
        a: 'Seat order follows upload order: front passenger, driver, back left, back middle, back right. If two faces swapped, check that each file is one person and that the slots were filled in that order. Crop group shots down to one face before you upload.',
      },
      {
        q: 'The back row looks tiny or a headrest hides a face',
        a: 'That is how the sample is framed. The back-right singer sits behind a headrest in several wide shots. Put the friend you most want to see in photo 1 or photo 2, where the close-ups are larger.',
      },
      {
        q: 'A photo is rejected, or the original singer is still there',
        a: 'Sunglasses, a hand over the mouth, a heavy beauty filter, or a second face in the crop are the usual causes. Retake or recrop, then upload again. If the original costume face remains, the photo was probably too small or too dark.',
      },
    ],
    photoTitle: 'Best photos for a What Makes You Beautiful AI video',
    photoIntro:
      'Five photos decide five seats. These four rules cover most stills that survive the close-ups:',
    photoTips: [
      {
        h: 'One face per photo, looking at the camera',
        p: 'Each seat gets its own close-up or a clear back-row beat. A front-on or three-quarter still, both eyes visible, is enough for the model to keep that person in that seat.',
      },
      {
        h: 'Chest-up, even light',
        p: 'The wide cabin shots show people from the chest up. Bright, even light keeps skin tone stable between the sunny highway and the darker cabin.',
      },
      {
        h: 'Do not reuse the same person in two seats',
        p: 'The same face in two slots is how identities mix. If you only have four friends, leave the fifth seat to a pet or a different person, not a duplicate.',
      },
      {
        h: 'Clothes in the photo matter less than the face',
        p: 'The sample keeps the superhero costumes. A clean, bright face beats a matching outfit. Skip sunglasses and heavy filters unless you want them on that singer.',
      },
    ],
    scenesTitle: 'Where a What Makes You Beautiful AI video lands best',
    scenesIntro: 'Any five clear faces work. These casts get shared most:',
    scenes: [
      {
        h: 'Friend-group road trip',
        p: 'Five people from the same chat, each in their own seat. The caption writes itself: nobody in this car can sing.',
      },
      {
        h: 'Family in the cabin',
        p: 'Parents, siblings, or a grandparent in the middle seat. The mismatch with the superhero costumes is the joke.',
      },
      {
        h: 'Pets in a spare seat',
        p: 'A sharp photo of one dog or one cat can take a seat and keep its own face. Show the whole animal if you can.',
      },
      {
        h: 'Office or team outing',
        p: 'Put the quiet coworker in the driver seat. One wide car clip is enough for the whole team to recognise themselves.',
      },
    ],
    faqTitle: 'What Makes You Beautiful AI scene questions',
    faq: [
      {
        q: 'What song does a What Makes You Beautiful AI video use?',
        a: 'One Direction’s “What Makes You Beautiful,” the band’s 2011 debut single. The car picture comes from their 2015 Carpool Karaoke with James Corden. It is not the dance trend built on the line “that’s what makes you beautiful.”',
      },
      {
        q: 'Do we wear the superhero costumes from the sample?',
        a: 'Yes. What Makes You Beautiful AI keeps the costumes, the seats and the car from the sample, and swaps only the five faces. If you want everyday clothes, this template is the wrong tool.',
      },
      {
        q: 'Is the VisionQuest car scene a real Marvel clip?',
        a: 'No. The superhero-family car karaoke that started the AI wave is a fan-made AI clip. The public posts treat it as a joke post-credits scene, not as footage from the show.',
      },
      {
        q: 'Is the video vertical?',
        a: 'No. The sample is a wide cabin frame, 1500 by 720, so all five seats stay in shot. Post the wide file as it is. Crop later only if a platform demands a taller frame.',
      },
      {
        q: 'Can I make this with fewer than five photos?',
        a: 'The generator on this page asks for five photos, one per seat. If a friend is missing, use another consenting person or a pet for that seat. Do not upload the same face twice.',
      },
      {
        q: 'Is the finished video a real recording of us?',
        a: 'No. The five singers are generated from still photos. Nobody filmed you on that highway. Keep the platform’s AI label on when you post. The song belongs to its owners.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the sample frame by frame?',
        a: 'Every video effect on MemeReel is tested before it goes live, but current AI models still hallucinate at times — a small share of results may show slight distortion, invented motion, or a face that drifts. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to put five faces in the car?',
  },
  zh: {
    showNotes:
      '按座位顺序上传五张清晰照片，每张一个人。生成器会把这些脸放到五位歌手身上。你不用拍车、不用学副歌、也不用写提示词。服装、车厢、剪辑和歌曲都跟示例一样。',
    showcaseHeading: '示例里的五张截帧，成片里的五个座位。',
    showcaseIntro:
      'What Makes You Beautiful AI 是五张照片的换脸。下面每位原歌手都是从示例里截出的静帧，顺序就是座位编号。五张脸之后，是同一节车厢、五个座位都换好人的 30 秒成片。上传前先开声音看一遍。',
    resultCaption:
      '生成效果：30 秒公路复刻。同一辆车、同一套服装、同一首歌——五个座位换成五张新脸。',
    listHeading: 'What Makes You Beautiful AI 视频模板',
    listIntro:
      '这个系列的文件夹里只有一条示例：30 秒公路片段。生成器跟的就是这一条。分配五个座位之前，先在这里播放。',
    listClip: '公路车厢 · 30 秒 · 五个座位',
    listNote:
      '这条片段是为本页制作的趋势参考成片，不是本站授权素材，也与 TikTok、One Direction、深夜秀、漫威或公开趋势的创作者无关。效果来自用户上传的照片。',
    tutorialHeading: '如何制作 What Makes You Beautiful AI 视频',
    tutorial: [
      {
        h: '准备五张清晰人像，一座一张',
        p: '每张照片一个人，脸朝镜头，双眼可见，光线均匀，至少 300×300 像素，JPG、PNG 或 WebP。分开的自拍可以用。合影不行，因为模型必须知道哪张脸坐哪个座位。',
      },
      {
        h: '按座位顺序上传并生成',
        p: '照片 1 是左侧副驾驶。照片 2 是右侧司机。照片 3、4、5 是后排从左到右。按这个顺序放进五个槽位，再点生成。提交前会显示你所选模型和清晰度的积分报价。',
      },
      {
        h: '在特写里检查每一个座位',
        p: '成片出来后，看司机特写、后排镜头和副驾驶特写。如果某张脸漂了，或两个朋友混在一起，换掉那张弱照片再跑一次。失败的生成会退还积分。',
      },
    ],
    plotHeading: 'What Makes You Beautiful AI 这趟车里发生了什么',
    plotIntro:
      '示例大约三十秒。知道这些节拍，更容易检查成片，也更好写配文。',
    plot: [
      {
        t: '先给整节车厢',
        p: '开头几秒用挡风玻璃机位拍到五个人。副驾驶扬起手臂，司机握着方向盘唱，后排从座位之间露出来。这里的脸都比较小。',
      },
      {
        t: '司机特写，然后是后排',
        p: '镜头切到司机，再切到后排三人，再切到后排左侧歌手。照片 2、3、4、5 必须在这些镜头里站得住。',
      },
      {
        t: '副驾驶特写',
        p: '后面有一刀把副驾驶放到很大，边指边唱。照片 1 在这个镜头里最容易被看出来。',
      },
      {
        t: '竖拇指，然后最后一段副歌',
        p: '后排中间竖起拇指。司机和副驾驶交换特写，片子停在副驾驶唱完最后一句。歌曲全程都在文件里。',
      },
    ],
    storyHeading: 'What Makes You Beautiful AI 从哪里来',
    originTitle: '2011 年的副歌，2015 年的车，2026 年的选角',
    originBody:
      'What Makes You Beautiful AI 是 2026 年 11 月出现的格式：复刻一段车内卡拉 OK，并换掉五位歌手。歌是 One Direction 2011 年的出道单曲。车内画面来自乐队和 James Corden 的拼车卡拉 OK，2015 年 12 月 15 日在《深夜秀》播出。今年 11 月变的是选角：一个 AI 超英家庭坐进这些座位，随后照片工具让任意五张脸坐进同一节车厢。',
    timelineTitle: '时间线',
    latestTitle: '趋势现在走到哪',
    latestBody:
      '第一波爆火选角是超英家庭。之后朋友局、宠物和办公室团队开始坐进同样的五个座位。这个格式仍是一场选角，而不是已经定妆的梗：笑点是你把谁放进车里，而不是锁死某一组角色。五张脸同处一车本来就难实拍，所以宽幅车厢片段还在继续传。',
    whyTitle: 'What Makes You Beautiful AI 为什么传得开',
    whyBody:
      '三件事叠在一起。副歌本来就熟，第一句就告诉你这是什么片子。第一版 AI 选角把严肃的超英脸放到男孩乐队的车内歌上，不用看配文也好笑。加入只需要五张照片。没人要租车、练和声或订一条公路。所以这个格式才能从超英家庭跳到普通朋友局。',
    promptTitle: 'What Makes You Beautiful AI 推荐提示词',
    promptIntro:
      '生成器已经填好这段。只有你在别的工具上做同样的五座位替换时才需要用。照片顺序就是座位顺序。',
    promptBody: RECOMMENDED_PROMPT_ZH,
    creditsTitle: '做一条 What Makes You Beautiful AI 视频要多少积分',
    creditsBody:
      'MemeReel 按秒计费，费率取决于你选的模型和清晰度。30 秒片段因此比短模板更贵。提交前生成器会显示确切积分报价。失败的生成会退还。当前套餐和每秒费率在价格页。',
    fixHeading: 'What Makes You Beautiful AI 生成出问题怎么办',
    fixIntro:
      '一辆行驶中的车里换五张脸并不轻松。下面是真正会出现的问题，以及各自的处理办法。',
    fixes: [
      {
        q: '有一张脸不像照片里的朋友',
        a: '那个座位的特写通常最容易看出漂移。只换这一张更清晰、更正面、脸占画面更大的照片，再跑一次。其他四张没问题就不用动。',
      },
      {
        q: '两个朋友的脸混了，或有人坐错座位',
        a: '座位顺序跟上传顺序走：副驾驶、司机、后排左、后排中、后排右。如果两张脸对调了，检查每个文件是否只有一个人，以及槽位是否按这个顺序填。合影先裁成一张脸再上传。',
      },
      {
        q: '后排看起来很小，或头枕挡住一张脸',
        a: '这是示例本身的构图。后排右侧歌手在好几个全景里坐在头枕后面。把你最想看清的朋友放进照片 1 或照片 2，这两个座位的特写更大。',
      },
      {
        q: '照片被拒绝，或原来的歌手还在',
        a: '常见原因是墨镜、手挡嘴、重美颜滤镜，或裁切里还有第二张脸。重拍或重裁后再上传。如果原来的服装脸还在，多半是照片太小或太暗。',
      },
    ],
    photoTitle: 'What Makes You Beautiful AI 视频的最佳照片',
    photoIntro: '五张照片决定五个座位。四条规则覆盖大多数能扛过特写的图：',
    photoTips: [
      {
        h: '一张照片一张脸，看着镜头',
        p: '每个座位都有自己的特写，或一段清楚的后排镜头。正脸或四分之三侧面、双眼可见，就够模型把这个人留在这个座位上。',
      },
      {
        h: '胸部以上，光线均匀',
        p: '车厢全景从胸口以上取景。明亮均匀的光线能让肤色在晴天公路和偏暗的车厢之间保持稳定。',
      },
      {
        h: '不要把同一个人放进两个座位',
        p: '同一张脸占两个槽位，身份就会混。如果只有四个朋友，第五个座位给宠物或另一个人，不要重复上传。',
      },
      {
        h: '照片里穿什么不如脸重要',
        p: '示例会保留超英服装。干净明亮的脸比搭配好的衣服更有用。除非你希望那位歌手戴着，否则不要墨镜和重滤镜。',
      },
    ],
    scenesTitle: 'What Makes You Beautiful AI 视频最适合这些场景',
    scenesIntro: '五张清晰的脸都行。这些阵容最常被转发：',
    scenes: [
      {
        h: '朋友公路旅行',
        p: '同一个群里的五个人，各坐各的座位。配文几乎不用写：这车里没人会唱歌。',
      },
      {
        h: '一家人坐进车厢',
        p: '父母、兄弟姐妹，或中间座位上的长辈。和超英服装的反差就是笑点。',
      },
      {
        h: '宠物坐空位',
        p: '一张清晰的单只猫狗照片可以坐进一个座位，并保留自己的脸。尽量拍到全身。',
      },
      {
        h: '办公室或团队出行',
        p: '把安静的同事放进驾驶座。一条宽幅车内片段，就够全组认出自己。',
      },
    ],
    faqTitle: 'What Makes You Beautiful AI 场景问答',
    faq: [
      {
        q: 'What Makes You Beautiful AI 视频用的是什么歌？',
        a: 'One Direction 2011 年的出道单曲《What Makes You Beautiful》。车内画面来自他们 2015 年和 James Corden 的拼车卡拉 OK。它不是那条用 “that’s what makes you beautiful” 做动作的舞蹈趋势。',
      },
      {
        q: '我们会穿示例里的超英服装吗？',
        a: '会。What Makes You Beautiful AI 保留示例里的服装、座位和车厢，只换五张脸。如果你想穿日常衣服，这个模板不合适。',
      },
      {
        q: 'VisionQuest 那段车戏是真实的漫威片段吗？',
        a: '不是。带起这波 AI 热度的超英家庭车内卡拉 OK 是粉丝向 AI 片段。公开帖子把它当成玩笑式片尾彩蛋，而不是剧集原片。',
      },
      {
        q: '视频是竖屏吗？',
        a: '不是。示例是宽幅车厢画面，1500×720，五个座位都留在镜头里。直接发宽幅成片即可。只有平台要求更高画幅时再裁。',
      },
      {
        q: '不到五张照片能做吗？',
        a: '本页生成器要求五张照片，一座一张。如果缺一个朋友，用另一位同意出镜的人，或一只宠物补上那个座位。不要把同一张脸传两次。',
      },
      {
        q: '成片是真实拍到的我们吗？',
        a: '不是。五位歌手是用静态照片生成的。没有人在那条公路上拍过你们。发布时保留平台的 AI 标识。歌曲版权归原权利人。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或人脸漂移。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好把五张脸放进车里了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function WhatMakesYouBeautifulSeries({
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
    duration: 'PT30S',
    uploadDate: '2026-11-14T00:00:00Z',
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
          <ul className="meme-series-seats">
            {SEAT_FRAMES.map((frame) => (
              <li key={frame.src} className="meme-series-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={frame.src}
                  alt={label(frame.alt)}
                  width={440}
                  height={560}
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
          <figure className="meme-series-result-ultra">
            <div className="meme-sample-media">
              <LazyVideo src={SAMPLE_VIDEO} poster={SAMPLE_POSTER} sound />
            </div>
            <figcaption>{t('resultCaption')}</figcaption>
          </figure>
          <p className="meme-series-note">{t('showNotes')}</p>
        </section>

        <section className="meme-series-section" aria-labelledby="series-list">
          <h2 id="series-list">{t('listHeading')}</h2>
          <p>{t('listIntro')}</p>
          <ul className="meme-series-list meme-series-list-ultra">
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={CARD_VIDEO}
                  poster={SAMPLE_POSTER}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:30</span>
              </div>
              <b>{name}</b>
              <span>{t('listClip')}</span>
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

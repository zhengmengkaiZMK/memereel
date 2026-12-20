import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the santa-gift-ai keyword. The other
// series pages open on a photo-vs-clip comparison, a cast list or the hosted
// takes; this one starts with the delivery itself — the moment the whole trend
// is named after — then shows what your photo replaces, and only then the
// tutorial, the two hosted takes, the trend story and the photo brief.

const BASE = '/media/templates/santa-gift';

const BEATS: readonly { time: string; en: string; zh: string }[] = [
  {
    time: '0–1.5s',
    en: 'Through a window at night: a snowy house in warm string lights, a lit tree in the front yard, and a big yellow crane parked beside it.',
    zh: '夜里透过窗户：亮着暖色串灯的雪中小屋，前院有亮灯的圣诞树，旁边停着一辆黄色大吊车。',
  },
  {
    time: '1.5–4s',
    en: 'Cut to the roof: deep snow, string lights along the roof edge, a brick chimney — and the gift already hanging in red straps with a giant red bow while Santa stands beside the chimney.',
    zh: '切到屋顶：厚厚的雪、屋檐的串灯、一座砖砌烟囱——礼物已经用红色绑带和巨大的红蝴蝶结吊在半空，圣诞老人站在烟囱旁。',
  },
  {
    time: '4–8s',
    en: 'The crane lowers the gift slowly toward the chimney. Santa waves it down, points and guides it in, and the camera holds like a neighbour filming from across the street.',
    zh: '吊车把礼物缓缓放向烟囱。圣诞老人挥手指挥、指着方向引导，镜头稳得像邻居在街对面用手机拍的。',
  },
  {
    time: '8–10s',
    en: 'The gift settles on top of the chimney, bow and all, with Santa beside it — the delivery is done.',
    zh: '礼物连同蝴蝶结稳稳落在烟囱顶上，圣诞老人站在旁边——派送完成。',
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2026-11-22',
    en: 'The idea appears as a CapCut template on TikTok: @bao789055 posts the Christmas crane car delivery, which lifts a car to an upstairs window with a red bow. It reaches 19,276 views by December 6.',
    zh: '这个点子先以 CapCut 模板的形式出现在 TikTok：@bao789055 发布 Christmas crane car delivery，用吊车把一辆车吊到楼上窗户并系上红蝴蝶结。到 12 月 6 日播放 19,276 次。',
  },
  {
    date: '2026-12-05',
    en: 'The chimney version lands. Turkish AI creator @yapayzekatasarliyor posts “Santa’s hardest delivery yet.” on Instagram: a crane lowers a black SUV in red straps onto the chimney of a snowy house while Santa waves it down.',
    zh: '烟囱版本登场。土耳其 AI 创作者 @yapayzekatasarliyor 在 Instagram 发布「Santa\'s hardest delivery yet.」：吊车把一辆黑色 SUV 用红色绑带放到雪中小屋的烟囱上，圣诞老人挥手指挥。',
  },
  {
    date: '2026-12-05',
    en: 'Two more takes go up the same evening: @chaseluxuryai’s “Holiday parking goals.”, a white sports car already parked on the chimney with Santa dancing on its roof, and @bynolann’s “Santa said it’s gonna fit”, where a red helicopter brings the car in.',
    zh: '同一晚又出现两个版本：@chaseluxuryai 的「Holiday parking goals.」——一辆白色跑车已经停在烟囱上、圣诞老人在车顶跳舞；以及 @bynolann 的「Santa said it\'s gonna fit」——红色直升机把车吊来。',
  },
  {
    date: '2026-12-06',
    en: 'The original reel passes 8.86 million plays, 436,970 likes and 1,082 comments in about a day, and the parked-car take collects 407,000 likes in two days.',
    zh: '原片在一天左右突破 886 万播放、43.697 万点赞和 1,082 条评论，停放版两天内收获 40.7 万点赞。',
  },
  {
    date: '2026-12-08',
    en: 'Car owners start making the same video with their own cars, and TikTok’s #santagift grows to 35,044 videos and 329.6 million views.',
    zh: '车主们开始用自己的车做同样的视频，TikTok 上的 #santagift 增长到 35,044 条视频、3.296 亿次观看。',
  },
];

type SeriesCopy = {
  plotHeading: string;
  plotIntro: string;
  showcaseHeading: string;
  showcaseIntro: string;
  uploadLabel: string;
  resultLabel: string;
  showcaseNote: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  listHeading: string;
  listIntro: string;
  clips: readonly { name: string; meta: string; note: string }[];
  listNote: string;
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
  promptHeading: string;
  promptIntro: string;
  promptText: string;
  promptNote: string;
  photoHeading: string;
  photoIntro: string;
  photoTips: readonly { h: string; p: string }[];
  sceneHeading: string;
  sceneIntro: string;
  faqTitle: string;
  faq: readonly { q: string; a: string }[];
  next: string;
};

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    plotHeading: 'The delivery everyone shares',
    plotIntro:
      'The Santa Gift AI video is named after one moment, and the whole clip is built to arrive at it. Here is what happens in the ten seconds:',
    showcaseHeading: 'One photo of the gift, and it lands on the chimney',
    showcaseIntro:
      'The still on the left is the gift in the example clip — the black SUV in its red straps. In your version, whatever your photo shows takes that place: your car, your motorbike, your boat, or an object that comes out about as big as a car. The house, the snow, the crane, the bow and Santa stay exactly as they are.',
    uploadLabel: 'The gift in the example clip — your photo replaces it',
    resultLabel: 'The result — your gift on the chimney',
    showcaseNote:
      'That is the whole input: one photo of the gift. The clip keeps its own house, its own snow and its own sound, so the video reads as the same reel everyone is posting — with your car in the bow.',
    tutorialHeading: 'How to make a Santa Gift AI video',
    tutorial: [
      {
        h: 'Photograph the gift properly',
        p: 'Whole gift in view, daylight, nothing standing in front of it. For a car, shoot from behind at a 45° angle so the tail lights and one flank are visible — the video shows the gift from behind and from the side, and that is what tells the model which car it is. Crop out other vehicles, and blur the number plate if you would rather not show it.',
      },
      {
        h: 'Upload it and check the scale',
        p: 'Click Create Video and add the photo. The gift keeps its own shape and colours and gets the red straps and the giant bow from the clip. A small object comes out about as big as a car, so a phone or a guitar still has a crane job to do.',
      },
      {
        h: 'Generate and watch the landing',
        p: 'Click Generate Video — the length is locked to the full 10 seconds — and wait a few minutes. Check the moment the gift settles on the chimney: if it looks nothing like your photo, rerun with a brighter, wider shot. Failed renders are refunded automatically.',
      },
    ],
    listHeading: 'Santa Gift video templates',
    listIntro:
      'The finished crane delivery take of the trend is hosted here — the clip the generator rebuilds around your photo, and the original “Santa’s hardest delivery yet” format.',
    clips: [
      {
        name: 'Crane delivery — the generator’s reference take',
        meta: '10s · 9:16 · with the sound',
        note: 'This is the take your video follows: the window view, the roof, the crane and Santa all come from it.',
      },
    ],
    listNote:
      'This clip is a trend reference made for this format, not licensed site footage. Your generated video keeps the house, the crane, the bow and Santa of the crane delivery and swaps in the gift from your photo.',
    storyHeading: 'Why a car on a chimney became the Christmas trend',
    whatTitle: 'What the trend is',
    whatBody:
      'Santa Gift AI is a Christmas reel where a car is Santa’s present: a crane lowers it onto the chimney of a snowy house in Christmas lights, or it sits parked up there while Santa dances on its roof. It is filmed like a neighbour caught it on a phone from across the street, through a window at night. People also call it Santa’s hardest delivery, the Santa crane delivery, car down the chimney or the Christmas crane car delivery.',
    whyTitle: 'Why it exploded',
    whyBody:
      'It is the most over-the-top gift you can imagine, and it turns your own car into the joke. The first reel did the work in three days — 8.86 million plays and 436,970 likes — because the setup reads in one second and the payoff is a car balanced on a chimney. It is also the right trend for December: the snow, the lights and the bow are already in the clip, so the only thing an owner has to bring is the car. Car dealers and AI tool accounts started posting copies within days.',
    timelineTitle: 'The timeline, from the CapCut template to the chimney',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of December 2026 the trend is still spreading: #santagift holds 35,044 TikTok videos and 329.6 million views, the original reel is the template everyone copies, and search autocomplete has picked up santa gift ai, santa crane delivery and car on chimney ai video. Because the clip runs ten seconds and needs one photo, it is also the easiest of the Christmas trends to make in bulk before the holidays.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'A Santa Gift AI video runs 10 seconds, and billing is per second of output at the rate of the model you pick — 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    promptHeading: 'The recommended prompt',
    promptIntro:
      'You do not need to write a prompt for this template — the generator fills one in for you. It is tuned to the crane, the straps and Santa’s timing, and it is also the best starting point if you take the trend to another tool:',
    promptText:
      'Recreate the reference video shot for shot: a photorealistic phone clip at night in deep snow, a cozy house with warm string lights along the roof edges, a big yellow mobile crane, the same camera, the same push-in, framing, timing and moves. The only change is the gift: the black SUV that hangs from the crane in the reference is now the subject of the photo. The gift is the subject of the photo, whatever it is, copied exactly so its owner knows it at once — a car keeps its make, model, color and wheels; an object keeps its shape and material; an animal keeps its species and markings and rides in a soft padded red harness, calm and safe. Take only the subject from the photo, never its background. Keep the red straps, the giant red bow, the brick chimney, the snow, Santa waving it down and the sound exactly as in the reference. No text, no logos, no watermark.',
    promptNote:
      'The line that matters is “take only the subject, never its background”. A street, a driveway or a second car in your photo is the fastest way to get a stranger’s car on the chimney.',
    photoHeading: 'Photo tips for the gift',
    photoIntro:
      'The video shows the gift from behind and from the side, so the photo has to show it the same way:',
    photoTips: [
      {
        h: 'From behind, at a 45° angle',
        p: 'For a car, the tail lights and one flank are what identify it. Shoot from behind and to one side, with the whole car in view. A front-on photo works, but the model has to guess the rear, and the rear is what ends up on camera.',
      },
      {
        h: 'Daylight, no heavy shadows',
        p: 'A dark or blurry photo is the most common reason the gift comes back wrong. Take it in daylight, keep the whole shape in frame, and leave out people standing in front of it.',
      },
      {
        h: 'One gift, nothing else',
        p: 'Crop other vehicles, bikes and clutter out of the frame. Blur the number plate if you would rather not publish it — the model does not need it to recognise the car.',
      },
    ],
    sceneHeading: 'What works as the gift',
    sceneIntro:
      'A car is the original, and any vehicle works the same way: a pickup, an SUV, a sports car, a family hatchback, a motorbike, a quad bike or a small boat. Objects are the second favourite — a phone, a sofa, a guitar, a handbag or a teddy bear comes out about as big as a car, so the crane still has a job to do. A pet works too: it rides in a soft padded red harness, calm and safe, and nobody has to explain the bow. One gift per photo is the rule.',
    faqTitle: 'Santa Gift AI FAQ',
    faq: [
      {
        q: 'What is the Santa Gift AI trend?',
        a: 'It is a Christmas video where a car is Santa’s present: a crane lowers it onto the chimney of a snowy house in Christmas lights, or it sits parked on the roof while Santa dances on it. It started on December 5, 2026 with an Instagram reel by @yapayzekatasarliyor that passed 8.86 million plays in a day.',
      },
      {
        q: 'How do I make a Santa Gift AI video?',
        a: 'Upload one photo of the gift — usually your car — to the generator on this page and click Generate. The clip keeps its house, snow, crane, bow and Santa, and swaps in the gift from your photo. A few minutes later you get the full 10-second vertical video with the sound on it.',
      },
      {
        q: 'How many photos do I need?',
        a: 'One: the gift. The house, the snow, the crane and Santa come from the reference clip, so you do not need a photo of your house.',
      },
      {
        q: 'Does the house in the video become my house?',
        a: 'No. With one photo the house stays as it is in the reference clip — a snowy house in warm string lights. Your photo decides the gift on the chimney, not the building. If your own house matters more than your own car, the two-photo versions of this trend on other tools are the ones to look at.',
      },
      {
        q: 'What can the gift be?',
        a: 'Any vehicle — a car, a pickup, an SUV, a motorbike, a quad bike, a small boat — keeps its make, colour and wheels. An object such as a phone, a sofa, a guitar or a teddy bear comes out about as big as a car. A pet rides in a soft padded red harness, calm and safe.',
      },
      {
        q: 'Which car photo works best?',
        a: 'A daylight photo from behind at a 45° angle, with the whole car in view and nothing in front of it. The video shows the car from behind and from the side, so the tail lights and one flank are what tell the model which car it is.',
      },
      {
        q: 'How long is the video, and what size is it?',
        a: 'Ten seconds, vertical 9:16, MP4 with no watermark. 720p is the default and 1080p is available in the generator.',
      },
      {
        q: 'Does the video have sound?',
        a: 'Yes. The clip keeps its own audio, already lined up with the delivery, so there is nothing to sync before you post.',
      },
      {
        q: 'How many credits does a Santa Gift AI video cost?',
        a: 'The clip runs 10 seconds and billing is per second of output at your selected model’s rate, with 1080p priced above 720p. The generator shows the exact quote for your settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'The gift on the chimney does not look like mine. How do I fix it?',
        a: 'Rerun with a better photo: whole gift in view, daylight, from behind at an angle, other vehicles cropped out. A dark, cropped or blocked photo is almost always the cause. Badges and plates may come out blank, which is normal. Failed renders are refunded, so a second attempt costs nothing extra.',
      },
      {
        q: 'Can I post the video on TikTok or Instagram?',
        a: 'Yes — the 10-second vertical MP4 has no watermark and already has its sound. Keep the platform’s AI label on when you post, and blur the number plate in your photo if you would rather not share it.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to put your car on the chimney?',
  },
  zh: {
    plotHeading: '所有人都在分享的那次派送',
    plotIntro:
      'Santa Gift AI 视频的名字就来自一个瞬间，而整条片段都是为了抵达它。这十秒里发生的是：',
    showcaseHeading: '一张礼物照片，它就落到烟囱上',
    showcaseIntro:
      '左边这张静帧是示例视频里的礼物——那辆系着红色绑带的黑色 SUV。在你的版本里，你照片里的东西会取代它的位置：你的车、你的摩托、你的船，或者一件被放大到汽车大小的物品。房子、雪、吊车、蝴蝶结和圣诞老人都保持原样。',
    uploadLabel: '示例视频里的礼物——你的照片会替换它',
    resultLabel: '生成结果——你的礼物在烟囱上',
    showcaseNote:
      '这就是全部输入：一张礼物照片。片段保留自己的房子、自己的雪和自己的声音，所以视频读起来就是大家都在发的那条 Reel——只不过蝴蝶结里是你的车。',
    tutorialHeading: '如何制作 Santa Gift AI 视频',
    tutorial: [
      {
        h: '把礼物拍好',
        p: '整件礼物入镜、白天拍摄、前面不要站人。如果是车，从后方 45° 斜着拍，让尾灯和一侧车身都看得见——视频里礼物是从后方和侧面出现的，这正是模型认出你车的依据。把其他车辆裁掉，不想展示车牌就先把它模糊掉。',
      },
      {
        h: '上传并确认比例',
        p: '点击创建视频，添加照片。礼物保留自己的形状和颜色，红色绑带和巨大的蝴蝶结来自片段。小物件会被放大到汽车大小，所以一部手机或一把吉他依然有吊车可忙。',
      },
      {
        h: '生成并看落地那一刻',
        p: '点击生成视频——时长锁定为完整的 10 秒——等几分钟。重点检查礼物落在烟囱上的那一刻：如果完全不像你的照片，换一张更亮、更完整的照片重跑。失败的单子自动退积分。',
      },
    ],
    listHeading: 'Santa Gift 视频模板',
    listIntro:
      '这里收录了这个趋势的吊车派送成片——也就是生成器用来围绕你的照片重做的片段，「Santa\'s hardest delivery yet」的原始格式。',
    clips: [
      {
        name: '吊车派送版——生成器的参考片段',
        meta: '10 秒 · 9:16 · 自带声音',
        note: '你的视频跟随的就是这条：窗户视角、屋顶、吊车和圣诞老人都来自它。',
      },
    ],
    listNote:
      '这条片段是为这个格式制作的趋势参考，不是本站授权素材。你生成的视频保留吊车派送版的房子、吊车、蝴蝶结和圣诞老人，并换上你照片里的礼物。',
    storyHeading: '为什么车放上烟囱成了圣诞爆款',
    whatTitle: '这个趋势是什么',
    whatBody:
      'Santa Gift AI 是一条把车当成圣诞老人礼物的圣诞短片：吊车把它放到亮着圣诞灯的雪中小屋的烟囱上，或者它已经停在屋顶、圣诞老人在它上面跳舞。画面拍得像邻居在街对面用手机透过窗户抓到的。它也被叫作 Santa\'s hardest delivery、Santa crane delivery、car down the chimney 或 Christmas crane car delivery。',
    whyTitle: '它为什么爆火',
    whyBody:
      '这是你能想象到的最夸张的礼物，而且它把你自己的车变成了笑点。第一条 Reel 三天就完成了铺垫——886 万播放、43.697 万点赞——因为铺垫一秒就能看懂，回报是一辆稳稳停在烟囱上的车。它也是十二月最对味的趋势：雪、灯和蝴蝶结都已经在片段里，车主要带来的只有车。几天之内，车行和 AI 工具账号就开始发翻版。',
    timelineTitle: '从 CapCut 模板到烟囱的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月，趋势仍在扩散：#santagift 在 TikTok 上已有 35,044 条视频、3.296 亿次观看，原片仍是所有人抄的模板，搜索联想也长出了 santa gift ai、santa crane delivery 和 car on chimney ai video。因为片段只有十秒、只需要一张照片，它也是节前最容易批量做的圣诞趋势。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      'Santa Gift AI 视频跑 10 秒，按输出秒数和所选模型的费率计费——1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    promptHeading: '推荐提示词',
    promptIntro:
      '这个模板不需要你自己写提示词——生成器会自动填好。它按吊车、绑带和圣诞老人的节奏调过，如果你想把这个趋势带到别的工具，它也是最好的起点：',
    promptText:
      'Recreate the reference video shot for shot: a photorealistic phone clip at night in deep snow, a cozy house with warm string lights along the roof edges, a big yellow mobile crane, the same camera, the same push-in, framing, timing and moves. The only change is the gift: the black SUV that hangs from the crane in the reference is now the subject of the photo. The gift is the subject of the photo, whatever it is, copied exactly so its owner knows it at once — a car keeps its make, model, color and wheels; an object keeps its shape and material; an animal keeps its species and markings and rides in a soft padded red harness, calm and safe. Take only the subject from the photo, never its background. Keep the red straps, the giant red bow, the brick chimney, the snow, Santa waving it down and the sound exactly as in the reference. No text, no logos, no watermark.',
    promptNote:
      '最关键的一句是「只取主体，不要它的背景」。照片里的街道、车道或第二辆车，是让陌生人的车出现在烟囱上的最快方式。',
    photoHeading: '给礼物的照片建议',
    photoIntro: '视频里礼物是从后方和侧面出现的，所以照片也要这样拍：',
    photoTips: [
      {
        h: '从后方 45° 斜拍',
        p: '如果是车，尾灯和一侧车身才是识别它的关键。从后方偏一侧拍，整车入镜。正面照也能用，但模型得自己猜车尾，而上镜的正是车尾。',
      },
      {
        h: '白天拍，别有重阴影',
        p: '照片太暗或模糊，是礼物出错的最常见原因。白天拍，完整形状在画面里，画面前面不要站人。',
      },
      {
        h: '一件礼物，别的都不要',
        p: '把其他车辆、自行车和杂物裁出画面。不想公开车牌就先把它模糊掉——模型认车并不需要车牌。',
      },
    ],
    sceneHeading: '什么可以当礼物',
    sceneIntro:
      '车是原版，任何交通工具都一样成立：皮卡、SUV、跑车、家用掀背车、摩托、全地形车或一条小船，都会保留自己的品牌、颜色和轮子。物品是第二受欢迎的选择——手机、沙发、吉他、手提包或泰迪熊会被放大到汽车大小，吊车依然有事可做。宠物也可以：它会坐在柔软的红色护具里，安静又安全，蝴蝶结也就不用解释了。规则是每张照片只放一件礼物。',
    faqTitle: 'Santa Gift AI 常见问题',
    faq: [
      {
        q: 'Santa Gift AI 是什么趋势？',
        a: '这是一条把车当成圣诞老人礼物的圣诞视频：吊车把它放到亮着圣诞灯的雪中小屋的烟囱上，或者它停在屋顶、圣诞老人在上面跳舞。它始于 2026 年 12 月 5 日 @yapayzekatasarliyor 的一条 Instagram Reel，一天内播放突破 886 万。',
      },
      {
        q: '怎么做一条 Santa Gift AI 视频？',
        a: '给本页生成器上传一张礼物照片——通常是你的车——点击生成。片段保留自己的房子、雪、吊车、蝴蝶结和圣诞老人，并换上你照片里的礼物。几分钟后你拿到完整的 10 秒竖屏视频，声音已经配好。',
      },
      {
        q: '我需要几张照片？',
        a: '一张：礼物。房子、雪、吊车和圣诞老人都来自参考片段，所以你不需要拍自己家的房子。',
      },
      {
        q: '视频里的房子会变成我家的房子吗？',
        a: '不会。只有一张照片时，房子保持参考片段里的样子——亮着暖色串灯的雪中小屋。你的照片决定的是烟囱上的礼物，不是建筑本身。如果你更在意自己的房子而不是自己的车，应该去看这个趋势在别的工具上的双照片版本。',
      },
      {
        q: '礼物可以是什么？',
        a: '任何交通工具——轿车、皮卡、SUV、摩托、全地形车、小船——都会保留自己的品牌、颜色和轮子。手机、沙发、吉他或泰迪熊这类物品会被放大到汽车大小。宠物会坐在柔软的红色护具里，安静又安全。',
      },
      {
        q: '车的照片怎么拍最好？',
        a: '白天从后方 45° 斜拍，整车入镜，前面不要有遮挡。视频里车是从后方和侧面出现的，所以尾灯和一侧车身才是模型认出你车的依据。',
      },
      {
        q: '视频多长，什么尺寸？',
        a: '十秒，9:16 竖屏，MP4 无水印。默认 720p，生成器里可以选 1080p。',
      },
      {
        q: '视频有声音吗？',
        a: '有。片段保留自己的音频，已经和派送动作对齐，发布前不需要再对音。',
      },
      {
        q: '生成一条 Santa Gift AI 视频要多少积分？',
        a: '片段 10 秒，按输出秒数和所选模型的费率计费，1080p 高于 720p。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '烟囱上的礼物不像我的，怎么解决？',
        a: '换更好的照片重跑：整件礼物入镜、白天、从后方斜拍、裁掉其他车辆。照片太暗、被裁切或被遮挡几乎总是原因。徽标和车牌可能出来是空的，这很正常。失败的单子会退款，第二次尝试不多花钱。',
      },
      {
        q: '可以发到 TikTok 或 Instagram 吗？',
        a: '可以——10 秒竖屏 MP4 无水印，声音已经配好。发布时保留平台的 AI 标识，不想分享车牌的话先在照片里把它模糊掉。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好把你的车放上烟囱了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function SantaGiftAiSeries({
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
  const sampleVideo = new URL(
    '/media/templates/santa-gift.mp4',
    envConfigs.app_url
  ).href;
  const clips = t('clips');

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
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'VideoObject',
          name: clips[0].name,
          description: `${name} · ${clips[0].meta} · ${clips[0].note}`,
          thumbnailUrl: `${base}santa-gift-poster.jpg`,
          contentUrl: sampleVideo,
          duration: 'PT10S',
          uploadDate: '2026-12-11T00:00:00Z',
        },
      },
    ],
  };
  const howToSchema = {
    '@type': 'HowTo',
    '@id': `${url}#howto`,
    name: t('tutorialHeading'),
    step: t('tutorial').map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.h,
      text: step.p,
    })),
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [faqSchema, videoSchema, howToSchema],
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
          <ol className="meme-series-timeline" role="list">
            {BEATS.map((beat) => (
              <li key={beat.time}>
                <time dateTime={beat.time}>{beat.time}</time>
                <span>{label([beat.en, beat.zh])}</span>
              </li>
            ))}
          </ol>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-showcase"
        >
          <h2 id="series-showcase">{t('showcaseHeading')}</h2>
          <p>{t('showcaseIntro')}</p>
          <div className="meme-series-versus">
            <figure className="meme-series-versus-item">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE}/upload-photo-1.jpg`}
                alt={
                  zh
                    ? '示例视频里的礼物：系着红色绑带和蝴蝶结的黑色 SUV，你的照片会替换它'
                    : localize('The gift in the example clip: a black SUV in red straps and a bow, which your photo replaces')
                }
                width={480}
                height={380}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{t('uploadLabel')}</figcaption>
            </figure>
            <figure className="meme-series-versus-item">
              <div className="meme-sample-media">
                <LazyVideo
                  src={sampleVideo}
                  poster={`${BASE}/santa-gift-poster.jpg`}
                  sound
                />
              </div>
              <figcaption>{t('resultLabel')}</figcaption>
            </figure>
          </div>
          <p className="meme-series-note">{t('showcaseNote')}</p>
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
                  src={sampleVideo}
                  poster={`${BASE}/santa-gift-poster.jpg`}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:10</span>
              </div>
              <b>{clips[0].name}</b>
              <span>{clips[0].meta}</span>
              <span className="meme-series-note">{clips[0].note}</span>
            </li>
          </ul>
          <p className="meme-series-note">{t('listNote')}</p>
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

        <section
          className="meme-series-section"
          aria-labelledby="series-prompt"
        >
          <h2 id="series-prompt">{t('promptHeading')}</h2>
          <p>{t('promptIntro')}</p>
          <pre className="meme-series-prompt">
            <code>{t('promptText')}</code>
          </pre>
          <p className="meme-series-note">{t('promptNote')}</p>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-photos"
        >
          <h2 id="series-photos">{t('photoHeading')}</h2>
          <p>{t('photoIntro')}</p>
          <div className="meme-series-meaning">
            {t('photoTips').map(({ h, p }) => (
              <div key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
          <h3>{t('sceneHeading')}</h3>
          <p>{t('sceneIntro')}</p>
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

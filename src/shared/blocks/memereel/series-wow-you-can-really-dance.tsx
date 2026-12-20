import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the wow-you-can-really-dance keyword.
// Unlike the x-men / shake-it-off series layouts: after the generator it
// walks through the clip shot by shot, then the hosted template list, the
// tutorial, the recommended prompt, the photo brief and only then the trend
// story and FAQ — its own section order so search engines never read two
// series pages as templated copies.

type CastPhoto = {
  src: string;
  alt: readonly [string, string];
  label: readonly [string, string];
};

const CAST_PHOTOS: readonly CastPhoto[] = [
  {
    src: '/media/templates/wow-you-can-really-dance/showcase-photo-1.jpg',
    alt: [
      'Singer one example photo: a young man with curly brown hair in a white t-shirt on a city street',
      '第一演唱者示例照片：在街头穿白 T 恤的棕卷发年轻男士',
    ],
    label: ['Photo 1 · sings first', '照片 1 · 先唱'],
  },
  {
    src: '/media/templates/wow-you-can-really-dance/showcase-photo-2.jpg',
    alt: [
      'Singer two example photo: a blonde woman in a denim jacket laughing at an outdoor market',
      '第二演唱者示例照片：在户外市集大笑的金发牛仔外套女士',
    ],
    label: ['Photo 2 · sings it back', '照片 2 · 接唱'],
  },
  {
    src: '/media/templates/wow-you-can-really-dance/showcase-photo-3.jpg',
    alt: [
      'Briefcase dancer example photo: a bearded man in a beanie and olive t-shirt caught mid-stride with a brown leather briefcase',
      '公文包舞者示例照片：戴毛线帽穿橄榄绿 T 恤的胡子哥拎着棕色公文包被抓拍',
    ],
    label: ['Photo 3 · briefcase dancer', '照片 3 · 公文包舞者'],
  },
];

const SHOTS: readonly { time: string; en: string; zh: string }[] = [
  {
    time: '0–3s',
    en: 'Singer one looks up in disbelief and sings the line to singer two.',
    zh: '第一演唱者一脸难以置信，向第二演唱者唱出那句歌词。',
  },
  {
    time: '3–8s',
    en: 'The reverse close-up: singer two gives the line back, dead serious.',
    zh: '反打近景：第二演唱者一脸认真地接唱。',
  },
  {
    time: '8–12s',
    en: 'Quick cuts between the two singers — and the first glimpse of the briefcase dancer lurking behind.',
    zh: '两位演唱者快速切换——公文包舞者第一次在背景里露面。',
  },
  {
    time: '12–15s',
    en: 'Split screen: both singers sing the line together, one on each side.',
    zh: '分屏：两位演唱者一人一边，同时唱出这句歌词。',
  },
  {
    time: '15–22s',
    en: 'The wide shot. Both singers dance in step — and the briefcase dancer, caught in the open, commits to the full routine behind them.',
    zh: '远景。两位演唱者同步起舞——被当场抓住的公文包舞者干脆在后面跳完整段。',
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2015-06-30',
    en: 'Handsome Dancer posts Coincidance on YouTube. Two strangers discover they both dance, sing "wow, you can really dance" to each other, and the pun "what a coincidance" is born. The clip now sits at over 22 million views.',
    zh: 'Handsome Dancer 在 YouTube 发布《Coincidance》。两个陌生人发现彼此都会跳舞，互唱「wow, you can really dance」，双关语「what a coincidance」就此诞生。这条片子如今播放超过 2200 万。',
  },
  {
    date: '2017-11',
    en: 'A dorm-room parody at Xi’an University of Technology turns the song into the campus “抖肩舞” wave across Chinese universities and a Weibo hot search.',
    zh: '西安理工大学的宿舍翻拍把这首歌带成全国高校的「抖肩舞」热潮，登上微博热搜。',
  },
  {
    date: '2020-02-28',
    en: 'Derek Hough posts his duet version on TikTok during the song’s second meme wave; it goes on to collect about 85 million views.',
    zh: '歌曲的第二波梗潮中，Derek Hough 在 TikTok 发布双人版，最终收获约 8500 万播放。',
  },
  {
    date: '2026-11-21',
    en: 'The AI wave starts. TikTok account @clarkkent.ae14 posts an AI clip of two Formula 1 drivers singing the line on a night train platform, with a third racer pulling faces behind them. It passes 1.6 million views; an Antonelli & Hamilton version follows the same morning.',
    zh: 'AI 浪潮开始。TikTok 账号 @clarkkent.ae14 发布 AI 生成的两位 F1 车手在夜间月台对唱的片段，背景还有一位表情丰富的第三车手。播放很快破 160 万，同天上午 Antonelli 与 Hamilton 版本跟着出现。',
  },
  {
    date: '2026-11-23',
    en: 'A Harry Potter cast version lands and climbs past 1.4 million views. CapCut templates and "F1 AI filter" tutorials spread the recipe to people who never open an AI tool.',
    zh: '哈利·波特阵容版上线，播放冲过 140 万。CapCut 模板和「F1 AI 滤镜」教程把做法送到从不用 AI 工具的人手里。',
  },
  {
    date: '2026-12-10',
    en: 'Every niche now has a version — pets, wizards, TV judges, office crews — and the duet format has settled into the standard: two singers, one caught dancer, the same 22 seconds.',
    zh: '现在每个圈子都有自己的版本——宠物、巫师、综艺评委、办公室组合——对唱格式已成标准：两个演唱者、一个被抓的舞者，同样的 22 秒。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  showcaseFigure: readonly [string, string];
  plotHeading: string;
  plotIntro: string;
  listHeading: string;
  listIntro: string;
  listClipName: readonly [string, string];
  listNote: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  promptHeading: string;
  promptIntro: string;
  promptText: string;
  promptNote: string;
  photoHeading: string;
  photoIntro: string;
  photoTips: readonly { h: string; p: string }[];
  sceneHeading: string;
  sceneIntro: string;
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
      'The three photos above are pulled from the same people you see in the clip below: photo one is the curly-haired singer who opens the song, photo two is the blonde singer who answers, and photo three is the briefcase dancer the ending belongs to. Upload the same kind of shots — one person per photo, facing the camera, well lit — and the generator maps each photo to its role. Any slot you leave empty keeps the original performer.',
    showcaseHeading: 'Three everyday photos in, the whole duet out',
    showcaseIntro:
      'The generator keeps the clip exactly as it is — the night scene, the cuts, the split screen and the song — and swaps only who performs it. The three everyday photos here are the cast of the example video, one per role, so you can see precisely which photo becomes which performer before you upload yours.',
    showcaseFigure: [
      'The result: your three people in the Coincidance duet',
      '生成效果：你的三个人主演 Coincidance 对唱',
    ],
    plotHeading: 'What happens in the 22 seconds',
    plotIntro:
      'The joke is built into the timing, which is why it survives every cast swap. Here is the whole plot of the clip you are about to star in:',
    listHeading: 'Wow You Can Really Dance video templates',
    listIntro:
      'The hosted reference clip is the full 22-second duet the generator rebuilds around your photos: two singers trading the line under the night lights, the split screen, and the briefcase dancer finishing behind them. Watch it once with the sound on — the whole trend is the timing of that line.',
    listClipName: ['The Coincidance duet, original cut', 'Coincidance 对唱，原始剪辑'],
    listNote:
      'The clip is a trend reference filmed for the format, not licensed site footage. Every generated video replaces all three performers with your people and comes out at the full 22 seconds with the song included.',
    tutorialHeading: 'How to make a Wow You Can Really Dance video',
    tutorial: [
      {
        h: 'Prepare up to three portraits',
        p: 'One person per photo, front-facing and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. Skip sunglasses and heavy filters. Full-body shots help — the last five seconds show both dancers head to toe.',
      },
      {
        h: 'Assign the roles',
        p: 'Photo one is the singer who opens the song, photo two sings it back, and photo three is the briefcase dancer. Casting the least likely friend as the dancer is half the joke. Leave a slot empty and the original performer keeps that role.',
      },
      {
        h: 'Generate and check the duet',
        p: 'Click Generate Video — the default length is the full 22 seconds — and wait a few minutes. Check that each singer holds their own face through the close-ups and the split screen, and that the briefcase dancer commits to the ending. Swap a photo and rerun if needed; failed renders are refunded automatically.',
      },
    ],
    promptHeading: 'The recommended prompt',
    promptIntro:
      'You do not need to write a prompt for this template — the generator fills one in for you. It is tuned to the clip’s structure, and it is also the best starting point if you take the trend to another tool:',
    promptText:
      'Recreate the Coincidance duet under a night overpass: the first singer looks up in disbelief and sings "wow, you can really dance" to the second, who sings the line back with a shrug. The two then meet in the middle, trade the moves side by side and dance in step while a third person with a briefcase dances behind them. Keep the night scene, the cuts, the split screen and the original song.',
    promptNote:
      'One rule matters more than the rest: the photos replace the performers, the scene and the song stay from the clip. Asking the model to change the location as well is the most common way to break the timing.',
    photoHeading: 'Photo tips and who to cast',
    photoIntro:
      'Three roles, three decisions. Get these right and the clip basically edits itself:',
    photoTips: [
      {
        h: 'One person per photo, facing the camera',
        p: 'Each close-up holds a face for about three seconds, so a sharp, front-facing photo with even lighting is what keeps your face stable. Crop group shots before uploading.',
      },
      {
        h: 'Wear different colours than your duet partner',
        p: 'The split screen puts both singers side by side, and the final wide shot shows them head to toe. Two contrasting outfits — one bright, one dark — keep the two of you readable at a glance, exactly like the original clip.',
      },
      {
        h: 'Give the briefcase dancer the punchline slot',
        p: 'The comments look for the third person. Cast the friend least likely to dance — or the pet — and let the deadpan commitment to the routine do the rest. The dancer needs a full-body photo most of all.',
      },
    ],
    sceneHeading: 'Scenes that work every time',
    sceneIntro:
      'The duet needs exactly two people willing to sing at each other and one willing to be caught. The formats that keep winning: couples, two best friends, roommates, coworkers from the same shift, and pets standing in for the dancer. The line stays the same — only your cast makes it a new joke.',
    storyHeading: 'Why “Wow, you can really dance” keeps coming back',
    whatTitle: 'What the trend is',
    whatBody:
      'The trend takes the Coincidance duet — two people singing "wow, you can really dance" to each other, then dancing together while a third person with a briefcase dances behind them — and changes who is in it. The AI wave put Formula 1 drivers on a night train platform first, then wizards, TV judges and pets, all keeping the same cuts, the same split screen and the same song.',
    whyTitle: 'Why it exploded',
    whyBody:
      'The clip is a perfect AI template for three reasons. The structure is fixed — two close-ups, a split screen, one wide dance shot — so every new cast reads instantly. The joke has a built-in punchline nobody expects: the third person who should have walked past and instead commits to the dance. And the song does the marketing: "wow, you can really dance" is a compliment your friend can lip-sync back at you, which turns every duet into a taggable, reply-able bit between two real people.',
    timelineTitle: 'The timeline, from 2015 to the AI wave',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of December 2026 the AI versions are still posting daily and the search term has picked up the "AI" suffix — you will also see it called wow you can really dance AI, the Coincidance AI trend, the F1 AI filter or #coincidance. The F1 driver clips that started the wave sit above 1.6 million views, and templates for CapCut and every AI generator now carry the format. Making your own version takes about three photos and a few minutes.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'A Wow You Can Really Dance video runs the full 22 seconds, and billing is per second of output at the rate of the model you pick — so this trend costs proportionally more than 15-second formats, and 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    faqTitle: 'Wow You Can Really Dance AI FAQ',
    faq: [
      {
        q: 'What is the Wow You Can Really Dance AI trend?',
        a: 'It is an AI cast-swap trend built on the Coincidance duet: two people sing "wow, you can really dance" to each other under night lights, meet in the middle, and dance in step while a third person with a briefcase dances behind them. With your own photos, your people play all three parts.',
      },
      {
        q: 'Where does “wow, you can really dance” come from?',
        a: 'From Coincidance by Handsome Dancer, posted on YouTube on June 30, 2015. In the song two strangers discover they both dance, sing the line to each other, and call it a "coincidance" — a pun on coincidence and dance. The clip has over 22 million views and became a TikTok meme twice, in 2019 and 2020.',
      },
      {
        q: 'Is the F1 wow you can really dance video real?',
        a: 'No. The version that restarted the trend — two Formula 1 drivers singing on a night train platform — was posted by the TikTok account @clarkkent.ae14 on November 21, 2026 and is AI-generated. The drivers never filmed it. The top comment under it, "haters will say it\'s AI", is the running joke of the trend.',
      },
      {
        q: 'How many photos does the generator need?',
        a: 'Up to three. Photo one is the singer who opens the song, photo two sings the line back, and photo three is the briefcase dancer. Every slot is optional — leave one empty and the original performer keeps that role.',
      },
      {
        q: 'What kind of photos work best?',
        a: 'One person per photo, face clearly visible, front-on and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. No sunglasses or heavy filters, and no celebrity faces — they can get the video blocked. Full-body shots help the final wide dance shot, and contrasting outfits between the two singers keep the split screen readable.',
      },
      {
        q: 'Can I make the video with my pet?',
        a: 'Yes. Put your pet in any slot and it takes that performer\'s place with its own face and body — the briefcase dancer slot is the classic choice. Use a sharp photo of one animal with head and body in view.',
      },
      {
        q: 'How many credits does a Wow You Can Really Dance video cost?',
        a: 'The clip runs 22 seconds and billing is per second of output at your selected model\'s rate, so expect proportionally more than a 15-second trend. The generator shows the exact quote for your chosen settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'My faces drifted or the mouths do not match the song. How do I fix it?',
        a: 'Three fixes cover most cases. If a face drifts mid-clip, re-upload a higher-contrast photo with even lighting and nobody else in frame. If the lip movement feels off, remember exact lip sync is not guaranteed on new faces — the structure and the song still carry the joke. If it keeps failing, switch to another available model in the generator.',
      },
      {
        q: 'Do I have to wear the same clothes as in my photo?',
        a: 'No. Your photos decide faces, hair and bodies; the outfits, the scene and the song all come from the clip itself. That is why a photo in any clothes still ends up in the same night-time duet.',
      },
      {
        q: 'Can I post the video on TikTok or Instagram?',
        a: 'Yes — the 22-second MP4 comes with the song and no watermark. Keep the AI label on when you post, and check the platform\'s commercial music rules first if you are posting from a brand or business account.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to sing the line?',
  },
  zh: {
    showNotes:
      '上面三张生活照取自下面示例视频里同样的三个人：照片一是开场演唱的棕卷发歌手，照片二是接唱的金发歌手，照片三是结尾属于他的公文包舞者。上传同类型的照片——每张一个人、正对镜头、光线充足——生成器会把每张照片映射到对应角色。留空的槽位会保留原片里的表演者。',
    showcaseHeading: '三张日常照片进去，整段对唱出来',
    showcaseIntro:
      '生成器原样保留这条片段——夜景、剪辑、分屏和原曲——只换表演的人。这里的三张生活照正是示例视频的阵容，一个角色一张，你能在上传之前就精确看到每张照片会变成画面里的哪个人。',
    showcaseFigure: [
      '生成效果：你的三个人主演 Coincidance 对唱',
      '生成效果：你的三个人主演 Coincidance 对唱',
    ],
    plotHeading: '22 秒里发生了什么',
    plotIntro:
      '笑点藏在节奏里，所以换谁来演都成立。这条你要主演的片段，完整情节如下：',
    listHeading: 'Wow You Can Really Dance 视频模板',
    listIntro:
      '本站收录的参考片段就是生成器用来重构的完整 22 秒对唱：两位演唱者在夜色灯光下对唱、分屏合体、公文包舞者在后面收尾。开着声音看一遍——整个趋势的精髓就是那句歌词的时机。',
    listClipName: ['Coincidance 对唱，原始剪辑', 'Coincidance 对唱，原始剪辑'],
    listNote:
      '该片段是为这个格式实拍的趋势参考，不是本站授权素材。你生成的每条视频都会用你的人替换全部三位表演者，输出完整的 22 秒并自带原曲。',
    tutorialHeading: '如何制作 Wow You Can Really Dance 视频',
    tutorial: [
      {
        h: '准备最多三张人像',
        p: '每张一个人、正对镜头、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。不要墨镜和重度滤镜。全身照优先——最后五秒两位舞者是从头到脚入镜的。',
      },
      {
        h: '分配角色',
        p: '照片一是先开口的演唱者，照片二接唱，照片三是公文包舞者。让最不可能跳舞的朋友演舞者，笑点就完成了一半。留空的槽位会保留原片里的表演者。',
      },
      {
        h: '生成并检查对唱',
        p: '点击生成视频——默认时长就是完整的 22 秒——等几分钟。重点检查：两位演唱者在近景和分屏里都保持自己的脸、公文包舞者有没有认真跳完结尾。不满意就换照片重跑；失败的单子自动退积分。',
      },
    ],
    promptHeading: '推荐提示词',
    promptIntro:
      '这个模板不需要你自己写提示词——生成器会自动填好。它按片段结构调过，如果你想把这个趋势带到别的工具，它也是最好的起点：',
    promptText:
      'Recreate the Coincidance duet under a night overpass: the first singer looks up in disbelief and sings "wow, you can really dance" to the second, who sings the line back with a shrug. The two then meet in the middle, trade the moves side by side and dance in step while a third person with a briefcase dances behind them. Keep the night scene, the cuts, the split screen and the original song.',
    promptNote:
      '最重要的一条规则：照片只替换表演者，场景和原曲都来自片段本身。让模型连场景一起改，是最常见的翻车方式。',
    photoHeading: '照片建议与选角思路',
    photoIntro:
      '三个角色，三个决定。做对了，这条片子几乎自己会剪：',
    photoTips: [
      {
        h: '每张一个人，正对镜头',
        p: '每段近景会让一张脸停留约三秒，所以清晰、正脸、光线均匀的照片才能让人脸稳定。合影先裁开再上传。',
      },
      {
        h: '和你的对唱搭档穿不同颜色',
        p: '分屏会把两位演唱者并排放，最后的远景是从头到脚入镜。一亮一深的两套衣服能让观众一眼分清你们——原片就是这么做的。',
      },
      {
        h: '把包袱位留给公文包舞者',
        p: '评论区找的就是第三个人。让最不可能跳舞的朋友来演——或者让宠物上——然后让那种面无表情的认真完成剩下的笑点。舞者这个角色最需要全身照。',
      },
    ],
    sceneHeading: '百试百灵的场景',
    sceneIntro:
      '对唱只需要两个肯互相唱歌的人，加一个肯被抓的。一直赢的那些组合：情侣、两个死党、室友、同一班次的同事，以及代替舞者出场的宠物。歌词不变——你的阵容就是新段子。',
    storyHeading: '「Wow, you can really dance」为什么一直回来',
    whatTitle: '这个趋势是什么',
    whatBody:
      '这个趋势截取 Coincidance 对唱——两个人互唱「wow, you can really dance」，然后一起跳舞，背景还有一位拎公文包的人在跳——再换掉里面的人。AI 浪潮先把两位 F1 车手放上了夜间月台，然后是巫师、综艺评委和宠物，剪辑、分屏和原曲全部保留。',
    whyTitle: '它为什么爆火',
    whyBody:
      '这条片段是天生的 AI 模板，原因有三。结构固定——两段近景、一次分屏、一段远景齐舞——所以任何新阵容都能被秒懂。笑点自带反差：那个本该路过的第三个人，居然留下来认真跳完了。而且原曲自己会做营销：「wow, you can really dance」是一句你朋友能对着你对口型的夸奖，每一次对唱都变成两个真人之间可标记、可回复的梗。',
    timelineTitle: '从 2015 到 AI 浪潮的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月，AI 版本仍在每天更新，搜索词也长出了「AI」后缀——它也被叫作 wow you can really dance AI、Coincidance AI trend、F1 AI 滤镜或 #coincidance。带起这一波的 F1 车手版播放超过 160 万，CapCut 和各家 AI 生成器都有了现成模板。做你自己的版本，只需要三张照片和几分钟。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      'Wow You Can Really Dance 视频跑满 22 秒，按输出秒数和所选模型的费率计费——所以比 15 秒类的趋势按比例更贵，1080p 也比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    faqTitle: 'Wow You Can Really Dance AI 常见问题',
    faq: [
      {
        q: 'Wow You Can Really Dance AI 是什么梗？',
        a: '这是一个基于 Coincidance 对唱的 AI 换角趋势：两个人在夜色灯光下互唱「wow, you can really dance」，中间合体齐舞，背景还有一位拎公文包的人在偷偷跳。用你自己的照片，这三个人全部由你的人出演。',
      },
      {
        q: '「wow, you can really dance」出自哪里？',
        a: '出自 Handsome Dancer 的《Coincidance》，2015 年 6 月 30 日发布在 YouTube。歌里两个陌生人发现彼此都会跳舞，互唱这句词，然后称之为「coincidance」——coincidence（巧合）和 dance（舞）的双关。这条片子播放超过 2200 万，2019 和 2020 年两度成为 TikTok 梗。',
      },
      {
        q: 'F1 版的 wow you can really dance 视频是真的吗？',
        a: '不是。让趋势重回大众视野的那条——两位 F1 车手在夜间月台对唱——是 TikTok 账号 @clarkkent.ae14 在 2026 年 11 月 21 日发布的 AI 生成视频，车手本人从未拍过。它下面「haters will say it\'s AI」的热评就是这个趋势的固定段子。',
      },
      {
        q: '生成器需要几张照片？',
        a: '最多三张。照片一是先开口的演唱者，照片二接唱，照片三是公文包舞者。每个槽位都可选——留空的位置由原片里的表演者补上。',
      },
      {
        q: '什么样的照片效果最好？',
        a: '每张照片一个人、正脸清晰、光线均匀，至少 300×300 像素，JPG、PNG 或 WebP。不要墨镜和重度滤镜，也不要名人脸——可能导致视频被拦截。全身照对最后的远景齐舞有帮助，两位演唱者穿对比色的衣服能让分屏更好认。',
      },
      {
        q: '可以用我家宠物吗？',
        a: '可以。把宠物放进任何一个槽位，它就会带着自己的脸和身体顶替那个角色——公文包舞者是经典选择。用一张单一动物、头部和身体都在画面里的清晰照片。',
      },
      {
        q: '生成一条 Wow You Can Really Dance 视频要多少积分？',
        a: '这条片段跑满 22 秒，按输出秒数和所选模型的费率计费，所以比 15 秒类的趋势按比例更贵。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '人脸变了，或者嘴型对不上歌，怎么解决？',
        a: '三种情况分别处理：人脸中途变化，换一张对比度更高、光线均匀、画面里没有其他人的照片重新上传；嘴型对不上要明白新面孔不保证精确对口型——结构和原曲仍然撑起笑点；反复失败就在生成器里换一个可用模型。',
      },
      {
        q: '必须和照片里穿一样的衣服吗？',
        a: '不用。照片只决定脸、发型和身材；服装、场景和原曲都来自片段本身。所以无论照片里穿什么，最后都会站进同一段夜间对唱。',
      },
      {
        q: '可以发到 TikTok 或 Instagram 吗？',
        a: '可以——22 秒的 MP4 自带原曲、无水印。发布时保留 AI 标识；如果是品牌或企业账号，先查一下平台的商用音乐规则。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好唱这句了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function WowYouCanReallyDanceSeries({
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
    '/media/templates/wow-you-can-really-dance/',
    envConfigs.app_url
  ).href;
  const sampleVideo = new URL(
    '/media/templates/wow-you-can-really-dance.mp4',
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
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'VideoObject',
          name: t('listClipName')[zh ? 1 : 0],
          description: `${name} · ${t('listClipName')[zh ? 1 : 0]} · ${t('listIntro')}`,
          thumbnailUrl: `${base}wow-you-can-really-dance-poster.jpg`,
          contentUrl: sampleVideo,
          duration: 'PT22S',
          uploadDate: '2026-12-10T00:00:00Z',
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

        <section
          className="meme-series-section"
          aria-labelledby="series-showcase"
        >
          <h2 id="series-showcase">{t('showcaseHeading')}</h2>
          <p>{t('showcaseIntro')}</p>
          <ul className="meme-series-squad">
            {CAST_PHOTOS.map((photo) => (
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
                poster="/media/templates/wow-you-can-really-dance/wow-you-can-really-dance-poster.jpg"
                sound
              />
            </div>
            <figcaption>{t('showcaseFigure')[0]}</figcaption>
          </figure>
          <p className="meme-series-note">{t('showNotes')}</p>
        </section>

        <section className="meme-series-section" aria-labelledby="series-plot">
          <h2 id="series-plot">{t('plotHeading')}</h2>
          <p>{t('plotIntro')}</p>
          <ol className="meme-series-timeline" role="list">
            {SHOTS.map((shot) => (
              <li key={shot.time}>
                <time dateTime={shot.time}>{shot.time}</time>
                <span>{label([shot.en, shot.zh])}</span>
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
                  poster="/media/templates/wow-you-can-really-dance/wow-you-can-really-dance-poster.jpg"
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:22</span>
              </div>
              <b>{t('listClipName')[zh ? 1 : 0]}</b>
              <span>22s · Coincidance</span>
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

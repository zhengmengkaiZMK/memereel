import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the elf-on-the-shelf keyword. The wow
// series walks cast photos → shots → list → tutorial → prompt → story → FAQ;
// this page deliberately runs a different route — a before/after photo-vs-clip
// comparison first, then the tutorial, the hosted clip, the second-by-second
// plot, and only then the trend story, the prompt and the photo brief — so
// search engines never read the two series pages as templated copies.

const BEFORE_PHOTO = '/media/templates/elf-on-the-shelf/showcase-photo-1.jpg';
const AFTER_FRAMES: readonly {
  src: string;
  time: string;
  en: string;
  zh: string;
}[] = [
  {
    src: '/media/templates/elf-on-the-shelf/showcase-photo-2.jpg',
    time: '0:07',
    en: 'Mid-clip: the elf is alive on her shoulder',
    zh: '片中：精灵在她肩膀上活了起来',
  },
  {
    src: '/media/templates/elf-on-the-shelf/showcase-photo-3.jpg',
    time: '0:12',
    en: 'The end: settled back like nothing happened',
    zh: '结尾：落回原位，仿佛什么都没发生',
  },
];

const BEATS: readonly { time: string; en: string; zh: string }[] = [
  {
    time: '0–2s',
    en: 'The photo holds still, then purple and gold sparkles swirl around the elf and it blinks awake.',
    zh: '照片静止不动，然后紫色与金色火花环绕精灵，它眨眼醒来。',
  },
  {
    time: '2–5s',
    en: 'The elf lifts off and flies across the frame, landing softly on the sleeping child’s shoulder.',
    zh: '精灵腾空而起，飞过画面，轻轻落在熟睡孩子的肩膀上。',
  },
  {
    time: '5–9s',
    en: 'It hugs the shoulder, then climbs up — the child sleeps through all of it.',
    zh: '它抱住肩膀，然后往上爬——孩子全程熟睡。',
  },
  {
    time: '9–12s',
    en: 'Lying on top of the child’s head, the elf smiles at the camera and flashes a peace sign.',
    zh: '躺在孩子头顶的精灵对着镜头微笑，比出剪刀手。',
  },
  {
    time: '12–14s',
    en: 'It settles back into place and freezes — a toy again, as if the room was never touched.',
    zh: '它落回原位定格——又变回玩偶，仿佛房间从未被动过。',
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2005',
    en: 'Carol Aebersold and her daughter Chanda Bell self-publish “The Elf on the Shelf: A Christmas Tradition”, a storybook sold with a small scout elf. The house rule made it famous: the elf watches by day and reports to Santa each night, and parents move it somewhere new every evening.',
    zh: 'Carol Aebersold 和女儿 Chanda Bell 自出版《The Elf on the Shelf: A Christmas Tradition》，随书附赠一只侦察小精灵。让它出名的是那条家规：精灵白天观察、每晚向圣诞老人汇报，家长每天晚上要给它换新位置。',
  },
  {
    date: '2025-12',
    en: 'American Google searches record the first wave: “ai elf on the shelf” at 1,600 searches and “elf on the shelf ai” at 880 in a single month, as parents start experimenting with AI video tools.',
    zh: '美国 Google 搜索记录下第一波苗头：单月「ai elf on the shelf」搜索 1600 次、「elf on the shelf ai」880 次，家长们开始用 AI 视频工具做试验。',
  },
  {
    date: '2026-12-01',
    en: 'Media.io puts up a dedicated “Elf on the Shelf AI Video Generator” page — the tools are ready ahead of the trend.',
    zh: 'Media.io 上线专门的「Elf on the Shelf AI Video Generator」页面——工具抢在趋势前面就位。',
  },
  {
    date: '2026-12-07',
    en: 'The trend ignites. TikTok account @memoriesmadebylexi posts “When she falls asleep, the real Christmas magic begins!” — a clip of their sleeping daughter while the family elf comes alive over her: blinks in a swirl of purple sparkles, hugs her shoulder, climbs on her head and poses. By December 8 it sits at 372,200 views and 13,800 likes, and its audio becomes the trend sound.',
    zh: '趋势引爆。TikTok 账号 @memoriesmadebylexi 发布「When she falls asleep, the real Christmas magic begins!」——熟睡的女儿身边，家里的精灵活了过来：在紫色火花中眨眼、拥抱她的肩膀、爬上头顶摆姿势。到 12 月 8 日播放 37.22 万、点赞 1.38 万，这条音频成了趋势专属声音。',
  },
  {
    date: '2026-12-07',
    en: 'The same day, @katemlowery posts “HOW are y’all doing this. Someone help” — it climbs to 255,400 views and turns the clip into a hunt for the how-to.',
    zh: '同一天，@katemlowery 发帖「HOW are y’all doing this. Someone help」——播放冲到 25.54 万，把这条片子变成了全网找教程的运动。',
  },
  {
    date: '2026-12-08',
    en: 'The tutorials arrive under the trend sound — accounts like @sm5bhbjno8 (about 83,000 views) and @luna.ai.visuals (71,500 views) show the AI recipe. By then #elfontheshelf holds 1.2 million TikTok videos and 13.2 billion views, while the fresh #elfcaughtmoving tag reaches 14 million views with barely 30 videos.',
    zh: '教程在趋势声音下涌出——@sm5bhbjno8（约 8.3 万播放）、@luna.ai.visuals（7.15 万播放）等账号演示 AI 做法。此时 #elfontheshelf 已有 120 万条 TikTok 视频、132 亿次观看，而新鲜的 #elfcaughtmoving 话题只用不到 30 条视频就冲到 1400 万播放。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  beforeLabel: string;
  afterLabel: string;
  resultCaption: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  listHeading: string;
  listIntro: string;
  listClipName: string;
  listMeta: string;
  listNote: string;
  plotHeading: string;
  plotIntro: string;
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
    showNotes:
      'The still on the left is the photo this trend starts from — a scout elf beside a sleeping child, shot on a phone, looking like nothing more than last night’s setup. The clip on the right is what the generator returns from it: the same room, the same child, the same elf — except the elf blinks awake in purple sparkles, flies to her shoulder, hugs her, climbs on top of her head and poses. The two frames below pull those moments out of the clip so you can check exactly what moves before you upload anything.',
    showcaseHeading: 'One photo of your elf. Fourteen seconds of proof it moved.',
    showcaseIntro:
      'You upload a single photo and get back the moment every kid asks for on December mornings: proof that the shelf elf really moved in the night. Here is the before and after from the example video, taken from the same frame — the left photo is the upload, the right clip is the result.',
    beforeLabel: 'Your photo — tonight’s elf setup',
    afterLabel: 'The result — the elf comes alive',
    resultCaption: 'From the example video: same room, same child, same elf — now it moves.',
    tutorialHeading: 'How to make an Elf on the Shelf AI video',
    tutorial: [
      {
        h: 'Photograph tonight’s elf setup',
        p: 'Shoot vertical, 9:16, with the elf completely in frame — face, hat, both arms and both legs. The trend’s classic composition is the elf beside or on a sleeping child, but the elf alone on its shelf works too. Use the room’s normal evening light; very dark corners make the elf hard to track.',
      },
      {
        h: 'Upload the photo',
        p: 'Click Create Video, add the photo, and check the preview: the clip starts exactly from your frame, so whatever the photo shows is what the video keeps. One elf per photo gives the cleanest result — a second toy will come alive too, but it doubles the moving parts.',
      },
      {
        h: 'Generate and check the flight',
        p: 'Click Generate Video — the default length is the full 14 seconds — and wait a few minutes. Watch the takeoff, the shoulder landing and the peace-sign pose: if the elf drifts away from its doll look or the child stirs, rerun with a brighter photo. Failed renders are refunded automatically.',
      },
    ],
    listHeading: 'Elf on the Shelf video templates',
    listIntro:
      'The hosted reference clip is the full 14-second flight the generator rebuilds around your photo: the sparkle wake-up, the flight to the shoulder, the hug, the head pose and the freeze back into place. Watch it once with the sound on — the original trend audio is half the effect.',
    listClipName: 'The scout elf comes alive, original cut',
    listMeta: '14s · Elf on the Shelf',
    listNote:
      'The clip is a trend reference filmed for the format, not licensed site footage. Every generated video keeps your photo as the first frame and comes out at the full 14 seconds with the trend audio.',
    plotHeading: 'What happens in the 14 seconds',
    plotIntro:
      'The magic is timed like a magic trick, which is why it works on every family. Here is the whole plot of the clip your photo becomes:',
    storyHeading: 'Why the Elf on the Shelf AI trend took over December',
    whatTitle: 'What the trend is',
    whatBody:
      'The trend takes the Elf on the Shelf tradition — a scout elf doll that watches over the house each December and moves to a new spot every night — and adds the piece kids always wanted: video proof. Parents use AI to make their own elf come alive on camera while the child sleeps, and post it as the morning’s evidence. You will also see it called elf caught moving, elf comes alive or elf cam.',
    whyTitle: 'Why it exploded',
    whyBody:
      'It hits a twenty-year-old storytelling ritual that was missing exactly one thing. Every December, millions of parents already move the elf nightly; the only gap in the game was that kids wanted proof and parents had none. One photo turns that gap into a video — no editing, no effects app, no puppetry. And the payoff is emotional, not just funny: the child in the clip stays asleep while their toy secretly comes alive, which is the exact story the tradition has told since 2005, finally with footage.',
    timelineTitle: 'The timeline, from 2005 to the AI wave',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of December 2026 the trend is still climbing daily: the original clip’s audio is the standard sound, tutorial accounts keep posting under it, and Google autocomplete has picked up elf on the shelf ai video generator, elf on the shelf ai app and how to make my elf move with ai. The companion format — a grainy night-camera “elf caught on camera” clip — rides the same wave. Making your own version takes one photo and a few minutes.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'An Elf on the Shelf AI video runs 14 seconds, and billing is per second of output at the rate of the model you pick — 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    promptHeading: 'The recommended prompt',
    promptIntro:
      'You do not need to write a prompt for this template — the generator fills one in for you. It is tuned to the clip’s flight path and timing, and it is also the best starting point if you take the trend to another tool:',
    promptText:
      'Keep the photo as the first frame exactly as it is: the scout elf doll, the sleeping child, the couch, the blankets and the phone camera angle all stay unchanged. Then the elf comes alive: soft purple and gold sparkles swirl around it while it blinks and looks around, it flies up and lands gently on the sleeping child\'s shoulder and hugs them, then climbs up and lies on top of their head, smiles at the camera and flashes a peace sign, before settling back into place. The child stays fast asleep the whole time — eyes closed, slow breathing, no movement. Only the elf moves. Real vertical 9:16 phone video look, fixed camera, no cuts, no text, no watermark.',
    promptNote:
      'One rule matters more than the rest: only the elf moves, and everyone asleep stays asleep. Letting the child wake up or adding camera movement is what breaks the “caught on video” feeling.',
    photoHeading: 'Photo tips for a believable elf',
    photoIntro:
      'The photo is the first frame of the video, so everything the model needs has to be inside it:',
    photoTips: [
      {
        h: 'The elf, whole and centered',
        p: 'Face, hat, both arms and both legs in frame, not touching the edges — an elf cropped by the frame border is the most common cause of a missing arm mid-flight. Step back far enough to leave the elf room to move.',
      },
      {
        h: 'Light the elf, not just the room',
        p: 'A dim bedroom is fine — the trend is a night-time format — but the elf itself must not sit in deep shadow. A lamp or nightlight near the shelf keeps its red suit readable, and red reads best against light bedding or a pale couch.',
      },
      {
        h: 'One elf, and a sleeper who can stay asleep',
        p: 'Pick a photo where the child is genuinely still — the video keeps them asleep for all 14 seconds, and a half-awake pose looks wrong twice as fast. Pets work too; they get to twitch an ear at most.',
      },
    ],
    sceneHeading: 'Setups that work every night',
    sceneIntro:
      'Because the tradition runs from Thanksgiving to Christmas Eve, one photo is never enough — families shoot a new setup nightly. The compositions that keep working: the elf beside a sleeping child, perched on the headboard, raiding the cookies and milk you left out, tangled in the toilet paper, or sitting in the Christmas tree. Whatever you stage, the video starts from it exactly, so stage only what you want on camera.',
    faqTitle: 'Elf on the Shelf AI FAQ',
    faq: [
      {
        q: 'What is the Elf on the Shelf AI trend?',
        a: 'It is an AI video trend where parents make their own scout elf doll come alive on camera while their child sleeps. The format started with a TikTok posted on December 7, 2026: a sleeping girl, purple sparkles, and the family elf flying to her shoulder, hugging her and posing on her head. Parents share the clips as the “proof” kids ask for each December morning.',
      },
      {
        q: 'How do I make my Elf on the Shelf move on camera?',
        a: 'Take one vertical photo of your elf in tonight’s spot — beside your sleeping child is the classic setup — upload it to the generator on this page, and click Generate. A few minutes later you get the full 14-second clip with the elf flying, hugging and posing, starting exactly from your photo.',
      },
      {
        q: 'Is there an Elf on the Shelf AI video generator?',
        a: 'Yes — the generator on this page runs the trend in your browser. You do not write a prompt, install an app or edit anything: one photo in, a 9:16 MP4 out, and the exact credit price is shown before you submit.',
      },
      {
        q: 'How did people make the elf move in TikTok videos?',
        a: 'With AI video generators. The original poster used a closed template they did not share, tutorial accounts then showed the recipe, and generators like this one rebuilt the flight path — sparkles, shoulder landing, head pose and freeze — into a one-photo template anyone can run.',
      },
      {
        q: 'Does the photo need my child in it?',
        a: 'No. The elf flying to a sleeping child is the trend’s classic version, but an elf alone on its shelf, on the fireplace mantel or in the tree works too — the clip simply gives it somewhere else to perch and pose. A sleeping adult counts as well.',
      },
      {
        q: 'Is the moving elf real?',
        a: 'No — every elf on the shelf AI video is generated from a still photo. The elf doll never moves on its own; the flight, the sparkles and the poses are all AI. Parents present them to kids as Christmas magic, and platforms add an AI label when posted publicly.',
      },
      {
        q: 'How long is the video and does it have sound?',
        a: 'The clip runs 14 seconds, vertical 9:16, MP4, no watermark. Generations follow the trend audio, so the result carries sound the way the viral versions do.',
      },
      {
        q: 'How many credits does an Elf on the Shelf AI video cost?',
        a: 'The clip runs 14 seconds and billing is per second of output at your selected model’s rate, with 1080p priced above 720p. The generator shows the exact quote for your settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'My elf looks different from my elf, or grew extra arms. How do I fix it?',
        a: 'Rerun with a better photo: the elf fully in frame and centered, face and limbs visible, lit well enough that the red suit reads clearly. The model rebuilds the doll while it moves, so the clearer the source, the closer the copy. If the child’s face drifts, choose a photo with more light on it. Repeated failures are refunded, so trying twice costs nothing extra.',
      },
      {
        q: 'Can I use another doll instead of an elf?',
        a: 'Yes. Any stuffed animal or figure comes alive the same way and keeps its own look — the template only needs one clear subject in the photo. A second toy in frame will come alive too, so remove duplicates unless you want both moving.',
      },
      {
        q: 'Can I post the video on TikTok or Instagram?',
        a: 'Yes — the 14-second vertical MP4 has no watermark. Keep the AI label on when you post: the trend’s comment sections treat it as part of the joke, and it keeps the clip on the right side of platform rules.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to wake your elf?',
  },
  zh: {
    showNotes:
      '左边这张静帧就是这个趋势的起点——shelf 小精灵挨着熟睡的孩子，手机随手一拍，看起来只是昨晚的布置。右边的片段是生成器从这张照片返回的结果：同一个房间、同一个孩子、同一只精灵——只不过精灵在紫色火花里眨眼醒来，飞到她肩膀上拥抱、爬上头顶摆姿势。下面两帧从片段里截出这些瞬间，上传之前你就能看清到底什么会动。',
    showcaseHeading: '一张精灵照片，十四秒的「它真的动了」证据。',
    showcaseIntro:
      '你上传一张照片，拿回的正是孩子们十二月每天早上追问的瞬间：shelf 精灵昨晚真的动过。这是示例视频的前后对照，取自同一条片段——左边是上传的照片，右边是生成结果。',
    beforeLabel: '你的照片——今晚的精灵布置',
    afterLabel: '生成结果——精灵活了过来',
    resultCaption: '来自示例视频：同一个房间、同一个孩子、同一只精灵——现在它会动了。',
    tutorialHeading: '如何制作 Elf on the Shelf AI 视频',
    tutorial: [
      {
        h: '拍下今晚的精灵布置',
        p: '竖屏 9:16 拍摄，精灵完整入镜——脸、帽子、双臂双腿都要拍到。趋势的经典构图是精灵挨着或趴在熟睡的孩子身边，精灵单独待在架子上也成立。用家里平常的夜晚灯光；太暗的角落会让精灵难以追踪。',
      },
      {
        h: '上传照片',
        p: '点击创建视频，添加照片，检查预览：片段从你的画面精确开始，照片里有什么，视频就保留什么。每张照片放一个精灵效果最干净——第二个玩具也会活过来，但活动的东西会翻倍。',
      },
      {
        h: '生成并检查飞行动作',
        p: '点击生成视频——默认时长就是完整的 14 秒——等几分钟。重点看起飞、落在肩膀和比耶定格：如果精灵漂得不像你的玩偶，或者孩子动了，换一张更亮的照片重跑。失败的单子自动退积分。',
      },
    ],
    listHeading: 'Elf on the Shelf 视频模板',
    listIntro:
      '本站收录的参考片段就是生成器用来重构的完整 14 秒飞行：火花中醒来、飞向肩膀、拥抱、头顶摆姿势、落回定格。开着声音看一遍——原版趋势音频占了一半效果。',
    listClipName: '侦察小精灵活过来，原始剪辑',
    listMeta: '14 秒 · Elf on the Shelf',
    listNote:
      '该片段是为这个格式实拍的趋势参考，不是本站授权素材。你生成的每条视频都从你的照片开始，输出完整的 14 秒并自带趋势音频。',
    plotHeading: '14 秒里发生了什么',
    plotIntro:
      '这段魔法的节奏排得像魔术，所以放在任何家庭都成立。你的照片会变成这样一条片段，完整情节如下：',
    storyHeading: 'Elf on the Shelf AI 为什么接管了十二月',
    whatTitle: '这个趋势是什么',
    whatBody:
      '这个趋势取材于 Elf on the Shelf 传统——每年十二月看家的小精灵玩偶，每晚换一个新位置——补上了孩子们一直想要的那块拼图：视频证据。家长用 AI 让自家精灵在孩子熟睡时在镜头前活过来，第二天早上当作证据播放。它也被叫作 elf caught moving、elf comes alive 或 elf cam。',
    whyTitle: '它为什么爆火',
    whyBody:
      '它命中了一个流行二十年、恰好缺一块的讲故事仪式。每年十二月，数百万家长本来就在每晚挪动精灵；这个游戏唯一的缺口是孩子想要证据，而家长拿不出来。一张照片把缺口变成视频——不用剪辑、不用特效 App、不用手偶表演。而且回报是情感层面的，不只是好笑：片段里的孩子睡得正香，玩具在旁边偷偷活了过来——这正是这个传统从 2005 年讲到现在的故事，这次终于有了画面。',
    timelineTitle: '从 2005 到 AI 浪潮的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月，趋势仍在每天攀升：原片音频成了标准声音，教程账号持续更新，Google 联想词也长出了 elf on the shelf ai video generator、elf on the shelf ai app 和 how to make my elf move with ai。配套格式——监控摄像头画风的「elf caught on camera」——也在同一波里。做你自己的版本，一张照片加几分钟就够了。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      'Elf on the Shelf AI 视频跑 14 秒，按输出秒数和所选模型的费率计费——1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    promptHeading: '推荐提示词',
    promptIntro:
      '这个模板不需要你自己写提示词——生成器会自动填好。它按片段的飞行路线和节奏调过，如果你想把这个趋势带到别的工具，它也是最好的起点：',
    promptText:
      'Keep the photo as the first frame exactly as it is: the scout elf doll, the sleeping child, the couch, the blankets and the phone camera angle all stay unchanged. Then the elf comes alive: soft purple and gold sparkles swirl around it while it blinks and looks around, it flies up and lands gently on the sleeping child\'s shoulder and hugs them, then climbs up and lies on top of their head, smiles at the camera and flashes a peace sign, before settling back into place. The child stays fast asleep the whole time — eyes closed, slow breathing, no movement. Only the elf moves. Real vertical 9:16 phone video look, fixed camera, no cuts, no text, no watermark.',
    promptNote:
      '最重要的一条规则：只有精灵会动，睡着的人必须一直睡着。让孩子醒来、或者加上镜头运动，都会毁掉「被拍到」的感觉。',
    photoHeading: '拍出可信精灵的照片建议',
    photoIntro:
      '照片就是视频的第一帧，模型需要的一切都必须在画面里：',
    photoTips: [
      {
        h: '精灵完整、居中',
        p: '脸、帽子、双臂双腿都在画面里，别贴边——精灵被画框裁掉是飞行途中「少一条胳膊」的最常见原因。退后一步，给精灵留出活动空间。',
      },
      {
        h: '照亮精灵，不只是照亮房间',
        p: '卧室暗一点没关系——这个趋势本来就是夜景格式——但精灵本身不能陷在深影里。架子旁放一盏小夜灯，红色的衣服才看得清；红色在浅色床品或浅色沙发上最出效果。',
      },
      {
        h: '一只精灵，一个能一直睡的孩子',
        p: '选一张孩子确实静止的照片——视频要让 TA 睡满 14 秒，半醒的姿势会加倍显假。宠物也行；它们最多动一动耳朵。',
      },
    ],
    sceneHeading: '每晚都成立的布置',
    sceneIntro:
      '这个传统从感恩节一直跑到平安夜，一张照片肯定不够——家庭们每晚都在拍新布置。一直赢的那些构图：精灵挨着熟睡的孩子、趴在床头板、偷吃你留下的饼干牛奶、被卫生纸缠住、坐在圣诞树上。你布置什么，视频就精确从什么开始，所以只摆你愿意入镜的东西。',
    faqTitle: 'Elf on the Shelf AI 常见问题',
    faq: [
      {
        q: 'Elf on the Shelf AI 是什么趋势？',
        a: '这是一个 AI 视频趋势：家长让自家 shelf 精灵玩偶在孩子熟睡时于镜头前活过来。格式始于 2026 年 12 月 7 日的 TikTok：熟睡的女孩、紫色火花，家里的精灵飞向她的肩膀、拥抱、再爬上头顶摆姿势。家长把这些片段当作孩子十二月每天早上要的「证据」来分享。',
      },
      {
        q: '怎么让我的 Elf on the Shelf 在镜头前动起来？',
        a: '竖屏拍一张今晚精灵所在位置的照片——挨着熟睡孩子是经典构图——上传到本页生成器，点生成。几分钟后拿到完整 14 秒片段：精灵飞行、拥抱、摆姿势，画面从你的照片精确开始。',
      },
      {
        q: '有 Elf on the Shelf AI 视频生成器吗？',
        a: '有——本页的生成器在浏览器里直接跑这个趋势。不需要写提示词、装 App 或做任何剪辑：一张照片进去，一条 9:16 的 MP4 出来，提交前会显示确切的积分报价。',
      },
      {
        q: 'TikTok 上的精灵是怎么被弄动的？',
        a: '用 AI 视频生成器。原作者用的是未公开的闭源模板，教程账号随后演示了做法，而本站这类生成器把飞行路线——火花、落肩、头顶姿势、定格——重构成了一张照片就能跑的模板。',
      },
      {
        q: '照片里必须有我的孩子吗？',
        a: '不需要。精灵飞向熟睡的孩子是这个趋势的经典版本，但精灵单独待在架子上、壁炉台上或圣诞树里也成立——片段只是给它换个落脚和摆姿势的地方。熟睡的大人同样可以。',
      },
      {
        q: '会动的精灵是真的吗？',
        a: '不是——每一条 elf on the shelf AI 视频都是从静照生成的。精灵玩偶从不会自己动；飞行、火花和姿势全是 AI。家长把它当作圣诞魔法讲给孩子，公开发布时平台会加 AI 标识。',
      },
      {
        q: '视频多长，有声音吗？',
        a: '片段 14 秒，9:16 竖屏，MP4，无水印。生成结果带趋势音频，和爆款版本一致。',
      },
      {
        q: '生成一条 Elf on the Shelf AI 视频要多少积分？',
        a: '片段 14 秒，按输出秒数和所选模型的费率计费，1080p 高于 720p。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '精灵不像我家的，或者多长了胳膊，怎么解决？',
        a: '换更好的照片重跑：精灵完整居中入镜、脸和四肢可见、光线足以看清红色套装。模型在运动中会重建玩偶，源越清晰，复制越像。孩子脸部漂移的话，选一张孩子脸上有更多光的。反复失败会退款，多试一次不多花钱。',
      },
      {
        q: '可以用别的玩偶代替精灵吗？',
        a: '可以。任何毛绒玩具或人偶都会用同样的方式活过来，并保留自己的外观——模板只需要照片里有一个清晰主体。画面里的第二个玩具也会活过来，除非你想让两个都动，否则先移开。',
      },
      {
        q: '可以发到 TikTok 或 Instagram 吗？',
        a: '可以——14 秒竖屏 MP4 无水印。发布时保留 AI 标识：这个趋势的评论区把标识当段子的一部分，也能让片段符合平台规则。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好叫醒你家精灵了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function ElfOnTheShelfSeries({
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
    '/media/templates/elf-on-the-shelf/',
    envConfigs.app_url
  ).href;
  const sampleVideo = new URL(
    '/media/templates/elf-on-the-shelf.mp4',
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
          name: t('listClipName'),
          description: `${name} · ${t('listClipName')} · ${t('listIntro')}`,
          thumbnailUrl: `${base}elf-on-the-shelf-poster.jpg`,
          contentUrl: sampleVideo,
          duration: 'PT14S',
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
          <div className="meme-series-versus">
            <figure className="meme-series-versus-item">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BEFORE_PHOTO}
                alt={
                  zh
                    ? '上传示例：shelf 小精灵挨着熟睡的孩子，手机随手拍的竖屏照片'
                    : localize('The upload example: a scout elf beside a sleeping child, an ordinary vertical phone photo')
                }
                width={320}
                height={480}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{t('beforeLabel')}</figcaption>
            </figure>
            <figure className="meme-series-versus-item">
              <div className="meme-sample-media">
                <LazyVideo
                  src={sampleVideo}
                  poster="/media/templates/elf-on-the-shelf/elf-on-the-shelf-poster.jpg"
                  sound
                />
              </div>
              <figcaption>{t('afterLabel')}</figcaption>
            </figure>
          </div>
          <ul className="meme-series-squad">
            {AFTER_FRAMES.map((frame) => (
              <li key={frame.src} className="meme-series-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={frame.src}
                  alt={
                    zh
                      ? `${frame.zh}（示例视频 ${frame.time} 截帧）`
                      : site('sampleFrame', { title: localize(frame.en), time: frame.time })
                  }
                  width={320}
                  height={480}
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  {frame.time} · {label([frame.en, frame.zh])}
                </span>
              </li>
            ))}
          </ul>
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
                  src={sampleVideo}
                  poster="/media/templates/elf-on-the-shelf/elf-on-the-shelf-poster.jpg"
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:14</span>
              </div>
              <b>{t('listClipName')}</b>
              <span>{t('listMeta')}</span>
            </li>
          </ul>
          <p className="meme-series-note">{t('listNote')}</p>
        </section>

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

import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the the-box keyword. The wow page runs
// cast photos → shots → list → tutorial; the elf page runs a still-vs-clip
// comparison → tutorial → list → plot; the chicken-banana page leads with its
// two hosted takes. This one opens on the one-photo-to-three-scenes mapping,
// then the shot-by-shot plot before the tutorial and the hosted clip, so no two
// series pages share a reading order.

const BASE = '/media/templates/the-box';
const SCENES: readonly {
  src: string;
  time: string;
  en: string;
  zh: string;
}[] = [
  {
    src: `${BASE}/showcase-photo-1.jpg`,
    time: '0:02',
    en: 'Scene 1 — the parking-lot dance, arms wide, full body',
    zh: '第一场——停车场舞蹈，双臂张开，全身入镜',
  },
  {
    src: `${BASE}/showcase-photo-2.jpg`,
    time: '0:07',
    en: 'Scene 2 — the car flips in the fireball behind you',
    zh: '第二场——跑车在你身后的火球中翻腾',
  },
  {
    src: `${BASE}/showcase-photo-3.jpg`,
    time: '0:12',
    en: 'Scene 3 — the podium, blue curtain, deadpan delivery',
    zh: '第三场——讲台、蓝色幕布、一本正经的表演',
  },
];

const SHOTS: readonly { time: string; en: string; zh: string }[] = [
  {
    time: '0–1s',
    en: 'Extreme close-up: the lead raps straight into the lens with one arm swinging across the frame.',
    zh: '大特写：主角对着镜头说唱，一只手臂从画面前甩过。',
  },
  {
    time: '1–4.5s',
    en: 'The camera pulls back to a full-body shot in an empty industrial parking lot at night, and the lead dances with loose, confident arm swings.',
    zh: '镜头拉远成全身：夜里的空旷工业停车场，主角松弛而自信地甩臂跳舞。',
  },
  {
    time: '4.5–4.8s',
    en: 'A bright flash cut — the punchline is being set up.',
    zh: '一次明亮的闪切——包袱正在铺垫。',
  },
  {
    time: '4.8–8.8s',
    en: 'Wide shot: a yellow sports car flips high through the air behind the lead inside a huge orange fireball, sparks and debris flying. The lead never looks back — keeps dancing, then walks calmly toward the camera.',
    zh: '远景：一辆黄色跑车在主角身后的巨大橙色火球中高高翻起，火星和碎片四溅。主角头也不回——继续跳舞，然后从容地走向镜头。',
  },
  {
    time: '8.8–14s',
    en: 'Hard cut to a press briefing room: behind a plain wooden podium, in front of a deep blue curtain, the lead raps into the lens like a serious candidate giving a speech, with small hand moves and a tap on the chest.',
    zh: '硬切到新闻发布会：主角站在朴素的木质讲台后、深蓝色幕布前，对着镜头说唱，像一位一本正经发表讲话的候选人，配着小幅手势和拍胸口。',
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2019-12-06',
    en: 'Roddy Ricch releases “The Box” on his debut album Please Excuse Me for Being Antisocial. It goes on to spend eleven weeks at No. 1 on the Billboard Hot 100.',
    zh: 'Roddy Ricch 在首张专辑《Please Excuse Me for Being Antisocial》中发布《The Box》。这首歌随后在公告牌 Hot 100 榜首停留十一周。',
  },
  {
    date: '2020-02-28',
    en: 'The music video premieres. At the 2:20 mark he stands at a White House podium and raps “I’m a 2020 president candidate” — the shot the whole meme comes from.',
    zh: '音乐视频首播。在 2 分 20 秒处，他站在白宫讲台前说唱「I\'m a 2020 president candidate」——整个梗就出自这个镜头。',
  },
  {
    date: '2020-02-22',
    en: 'The lip-dub wave starts on TikTok. Charli D’Amelio’s version collects 4.8 million likes, and a second one days later passes 8 million.',
    zh: 'TikTok 上的对口型浪潮开始。Charli D’Amelio 的版本收获 480 万点赞，几天后的第二条突破 800 万。',
  },
  {
    date: '2025-09-21',
    en: 'The meme comes back as a joke spelling. A TikTok edit captioned “2020 president candidih” collects 291,900 likes in a single day and turns the podium shot into reusable material.',
    zh: '这个梗以玩笑拼写回归。一条标题写着「2020 president candidih」的 TikTok 编辑视频一天内收获 29.19 万点赞，把讲台镜头变成了可复用的素材。',
  },
  {
    date: '2026-11-19',
    en: 'The AI version appears: a CapCut AI template puts the parking-lot dance and the exploding car in front of the podium line, and tutorials for CapCut, Kling and Dreamina follow the next day.',
    zh: 'AI 版本出现：一个 CapCut AI 模板把停车场舞蹈和爆炸的车放到讲台那句之前，第二天就出现了 CapCut、Kling 和 Dreamina 的教程。',
  },
  {
    date: '2026-12-10',
    en: 'A weekly TikTok AI trend board lists The Box at No. 10 and still peaking, while #theboxchallenge holds 34,621 videos and 620 million views.',
    zh: '一份每周 TikTok AI 趋势榜把 The Box 排在第 10 位且仍在上升，而 #theboxchallenge 已有 34,621 条视频、6.2 亿次观看。',
  },
];

type SeriesCopy = {
  showcaseHeading: string;
  showcaseIntro: string;
  uploadLabel: string;
  resultLabel: string;
  showcaseNote: string;
  plotHeading: string;
  plotIntro: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
  listHeading: string;
  listIntro: string;
  listClipName: string;
  listMeta: string;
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
    showcaseHeading: 'One photo, three scenes, one very serious candidate',
    showcaseIntro:
      'The photo on the left is the only thing you bring. The clip on the right is what comes back: the same lead in every shot. The three frames under it are pulled from the example video so you can see exactly where your face has to hold up — a full-body dance, a wide shot with a fireball behind you, and a medium shot at the podium.',
    uploadLabel: 'Your photo — the lead',
    resultLabel: 'The result — you in all three scenes',
    showcaseNote:
      'Everything else is the template’s: the night lot, the yellow car, the fireball, the wooden podium and the blue curtain. Your photo decides the face, the hair and the clothes — including at the podium, where the lead wears what your photo shows.',
    plotHeading: 'What happens in the 14 seconds',
    plotIntro:
      'The joke is the contrast: chaos behind, composure in front. Here is the shot-by-shot plot of the clip your photo becomes:',
    tutorialHeading: 'How to make a The Box AI video',
    tutorial: [
      {
        h: 'Pick one sharp, front-facing photo',
        p: 'The face has to survive a close-up, a wide shot and a podium shot in fourteen seconds, so sharpness matters more than anything else. A full-body photo is better than a headshot because the lead wears the clothes from your photo — if you only have the upper body, the model fills in plain dark trousers and sneakers.',
      },
      {
        h: 'Upload it and check what changes',
        p: 'Click Create Video and add the photo. The preview shows the clip; what changes is only the lead. The lot, the car, the fireball, the podium and the cuts stay exactly as in the reference.',
      },
      {
        h: 'Generate and watch the walk',
        p: 'Click Generate Video — the length is locked to the full 14 seconds — and wait a few minutes. Check the three moments that break most often: the face in the opening close-up, the small figure in the fireball shot, and the podium shot where the outfit changes. Failed renders are refunded automatically.',
      },
    ],
    listHeading: 'The Box video template',
    listIntro:
      'The hosted reference clip is the full 14-second cut the generator rebuilds around your photo: the close-up rap, the parking-lot dance, the car flipping in the fireball, the walk toward the camera and the podium line. Watch it once with the sound on — the song is half the joke.',
    listClipName: 'Parking-lot dance, fireball and podium speech',
    listMeta: '14s · 16:9 · with the song',
    listNote:
      'The clip is a trend reference made for this format, not licensed site footage and not the official music video. Every generated video keeps the lot, the car, the podium and the cuts, and runs the full 14 seconds with the reference audio.',
    storyHeading: 'Why The Box AI trend came back six years later',
    whatTitle: 'What the trend is',
    whatBody:
      'The Box AI trend is a fourteen-second parody of Roddy Ricch’s music video for “The Box”. It keeps three ideas — a dance in a night parking lot, a car flipping in a fireball behind the dancer who never looks back, and a deadpan cut to a press podium where the lead raps the “I’m a 2020 president candidate” line — and puts your photo in the lead. It is also called the 2020 president candidate meme, 2020 president candidih or the Box MV AI trend.',
    whyTitle: 'Why it exploded',
    whyBody:
      'The meme was never really gone: the podium shot has been a TikTok punchline since February 2020 and came back as a joke spelling in September 2025. What the AI version adds is the first half — a physical, funny setup that pays off the familiar line. It also travels between tools because the structure is simple: three shots, one person in front of them, one photo to swap in. And the contrast does the work — an explosion behind you while you keep your composure is a joke that needs no caption.',
    timelineTitle: 'The timeline, from the album to the AI cut',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of December 2026 the trend is still climbing: a weekly TikTok AI trend board listed The Box at No. 10 and peaking on December 10, #theboxchallenge holds 34,621 videos with 620 million views, and #2020presidentcandidate adds another 6,768 videos. Search autocomplete has picked up the box ai video, 2020 president candidate ai and the box mv ai trend. Making your own version takes one photo and a few minutes.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'A The Box AI video runs 14 seconds, and billing is per second of output at the rate of the model you pick — 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    promptHeading: 'The recommended prompt',
    promptIntro:
      'You do not need to write a prompt for this template — the generator fills one in for you. It is tuned to the three shots and the press-room rules, and it is also the best starting point if you take the trend to another tool:',
    promptText:
      'Replace the lead in the reference video with the subject of the photo, which can be a person, a pet, a toy, a character or an object. Recreate the reference shot for shot: the same night parking lot, the same yellow sports car flipping in the fireball, the same camera moves, cuts, timing, dance moves, hand moves and mouth moves. The only change is the lead, in every shot. A person keeps the exact face from the photo — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair and any beard or glasses — and wears the clothes from the photo, plain dark trousers and sneakers if the photo shows only the upper body. An animal keeps its species, breed, face, ears, fur colors and markings, stands upright on its hind legs and rests its front paws on the podium. Anything else keeps its own shape, colors and material, with a mouth that opens to rap. Keep the press room generic: a plain wooden podium with no seal, no emblem and no badge, and a plain blue curtain with no words or letters. Only replace the lead; keep everything else the same. No dialogue, no text, no captions, no logos, no flags, no watermark.',
    promptNote:
      'Two rules carry the joke. The lead never looks back at the explosion, and the press room stays generic — no seal, no flag, no words. A seal or a caption on the podium is the fastest way to turn the parody into something that reads as a real statement.',
    photoHeading: 'Photo tips for the lead',
    photoIntro:
      'The photo is the whole cast, so it has to survive three very different shots:',
    photoTips: [
      {
        h: 'Sharp and front-facing',
        p: 'The opening is an extreme close-up and the podium is a medium shot, so a blurry or profile photo shows immediately. Look straight at the camera, in daylight or even lamp light, with nothing covering the face.',
      },
      {
        h: 'Show the outfit you want to wear',
        p: 'The lead wears the clothes from your photo in every shot, including at the podium. If the photo only shows your upper body, the model fills in plain dark trousers and sneakers — which is fine, but say so with a photo that shows the outfit you actually want.',
      },
      {
        h: 'One subject, no crowd',
        p: 'A second person in the photo makes the model choose, and it sometimes chooses wrong. Crop the frame to the lead. Pets, toys and characters are welcome — a dog at the podium with its paws on the wood is one of the best versions of this trend.',
      },
    ],
    sceneHeading: 'Who should be the lead',
    sceneIntro:
      'The obvious version is you. The funniest versions are often not: a dog in a suit at the podium, a cat walking away from the explosion without a care, a toy with its own shape, a friend who agreed to be the candidate. Anything with a clear face or a clear shape works, because the clip only needs one lead and keeps everything else exactly as it is. Keep it a joke — the meme works because nobody in it is a real politician.',
    faqTitle: 'The Box AI FAQ',
    faq: [
      {
        q: 'What is The Box AI trend?',
        a: 'It is an AI parody of Roddy Ricch’s music video for “The Box” in three scenes: the lead dances in a night parking lot, a car flips in a fireball behind them, and the lead raps the “I’m a 2020 president candidate” line at a press podium. It is also called the 2020 president candidate meme or 2020 president candidih.',
      },
      {
        q: 'How do I make a The Box AI video?',
        a: 'Upload one clear photo to the generator on this page and click Generate. Your photo becomes the lead in every shot, and a few minutes later you get the full 14-second widescreen clip with the song on it.',
      },
      {
        q: 'How many photos do I need, and what will I wear?',
        a: 'One photo. It replaces the lead from the parking-lot dance to the podium, and the lead wears the clothes from your photo. If your photo only shows the upper body, the prompt fills in plain dark trousers and sneakers.',
      },
      {
        q: 'Can I use a pet, a toy or a character?',
        a: 'Yes. A pet stands upright and does the dance and the podium moves with its own body, resting its front paws on the podium; a toy or character keeps its own shape and opens a mouth to rap.',
      },
      {
        q: 'How long is the video, and what size is it?',
        a: 'Fourteen seconds, widescreen 16:9, MP4 with no watermark. 720p is the default and 1080p is available in the generator.',
      },
      {
        q: 'Does the video have sound?',
        a: 'Yes. The generated clip keeps the reference’s own audio, so the song is already lined up with the cuts. The lyrics are explicit, which is why many posts treat the clip as a meme edit.',
      },
      {
        q: 'Where did the 2020 president candidate meme come from?',
        a: 'From the podium shot in the music video for “The Box”, posted on February 28, 2020. It became a TikTok lip-dub meme that same month, came back in September 2025 as the joke spelling “2020 president candidih”, and turned into the AI version in November 2026.',
      },
      {
        q: 'How many credits does a The Box AI video cost?',
        a: 'The clip runs 14 seconds and billing is per second of output at your selected model’s rate, with 1080p priced above 720p. The generator shows the exact quote for your settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'My face is small in the fireball shot, or the outfit changed. How do I fix it?',
        a: 'The fireball shot is wide on purpose so the car fits — the opening close-up and the podium shot are where your face is big, so judge the result there. If the outfit changed at the podium, use a photo that shows the clothes you want, full body if you have it. If the face drifts, rerun with a sharper, more frontal photo. Failed renders are refunded, so a second attempt costs nothing extra.',
      },
      {
        q: 'Can I post the video on TikTok or Instagram?',
        a: 'Yes — the 14-second widescreen MP4 has no watermark. Keep the platform’s AI label on, keep it a joke, and never use it to make a real politician or a stranger look like they said something. The song belongs to its owners, so check each platform’s music rules before using the clip in an ad.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to take the podium?',
  },
  zh: {
    showcaseHeading: '一张照片，三场戏，一位一本正经的候选人',
    showcaseIntro:
      '左边这张照片是你唯一要带的东西。右边的片段是返回的结果：每个镜头里都是同一个主角。下面三帧从示例视频里截出，让你看清你的脸要在哪些地方撑住——全身舞蹈、身后是火球的远景，以及讲台前的中景。',
    uploadLabel: '你的照片——主角',
    resultLabel: '生成结果——三场戏里都是你',
    showcaseNote:
      '其余都来自模板：夜间停车场、黄色跑车、火球、木质讲台和蓝色幕布。你的照片决定脸、发型和衣服——包括在讲台上，主角穿的也是你照片里的衣服。',
    plotHeading: '14 秒里发生了什么',
    plotIntro:
      '这个梗的笑点在反差：身后是天翻地覆，身前是从容不迫。你的照片会变成这样一条片段，逐镜头情节如下：',
    tutorialHeading: '如何制作 The Box AI 视频',
    tutorial: [
      {
        h: '挑一张清晰的正面照片',
        p: '这张脸要在十四秒里撑过特写、远景和讲台三个镜头，所以清晰度比什么都重要。全身照比大头照更好，因为主角穿的是你照片里的衣服——如果只有上半身，模型会补上朴素的深色长裤和运动鞋。',
      },
      {
        h: '上传并确认改了什么',
        p: '点击创建视频，添加照片。预览里显示的是片段本身；唯一变化的是主角。停车场、车、火球、讲台和剪辑都与参考片段完全一致。',
      },
      {
        h: '生成并盯住走向镜头那一段',
        p: '点击生成视频——时长锁定为完整的 14 秒——等几分钟。重点检查最容易出问题的三个瞬间：开场特写里的脸、火球镜头里的小小身影，以及换装的讲台镜头。失败的单子自动退积分。',
      },
    ],
    listHeading: 'The Box 视频模板',
    listIntro:
      '本站收录的参考片段就是生成器用来围绕你的照片重做的完整 14 秒：特写说唱、停车场舞蹈、火球中翻腾的车、走向镜头，以及讲台那句。开着声音看一遍——歌曲占了一半的笑点。',
    listClipName: '停车场舞蹈、火球与讲台讲话',
    listMeta: '14 秒 · 16:9 · 自带歌曲',
    listNote:
      '该片段是为这个格式制作的趋势参考，不是本站授权素材，也不是官方音乐视频。你生成的每条视频都保留停车场、车、讲台和剪辑，并输出完整的 14 秒和参考音频。',
    storyHeading: 'The Box AI 为什么在六年后又火了',
    whatTitle: '这个趋势是什么',
    whatBody:
      'The Box AI 是一段十四秒的音乐视频戏仿，取材于 Roddy Ricch 的《The Box》MV。它保留三个要素——夜间停车场里的舞蹈、舞者身后在火球中翻腾而他头也不回的车、以及硬切到新闻发布会的讲台，主角在那里说唱那句「I\'m a 2020 president candidate」——然后把你的照片放进主角的位置。它也被叫作 2020 president candidate meme、2020 president candidih 或 Box MV AI trend。',
    whyTitle: '它为什么爆火',
    whyBody:
      '这个梗其实从没真正消失：讲台镜头从 2020 年 2 月起就是 TikTok 上的包袱，2025 年 9 月又以玩笑拼写回归。AI 版本补上的是前半段——一个夸张又好笑的铺垫，让那句熟悉的话有了回报。它还能在各种工具之间流传，因为结构足够简单：三个镜头、镜头前的一个人、一张用来替换的照片。而且反差本身就在讲笑话——身后在爆炸而你保持镇定，这是不需要字幕的。',
    timelineTitle: '从专辑到 AI 版本的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月，趋势仍在上升：一份每周 TikTok AI 趋势榜在 12 月 10 日把 The Box 排在第 10 位且仍在攀升，#theboxchallenge 已有 34,621 条视频、6.2 亿次观看，#2020presidentcandidate 另有 6,768 条视频。搜索联想也长出了 the box ai video、2020 president candidate ai 和 the box mv ai trend。做你自己的版本，一张照片加几分钟就够了。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      'The Box AI 视频跑 14 秒，按输出秒数和所选模型的费率计费——1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    promptHeading: '推荐提示词',
    promptIntro:
      '这个模板不需要你自己写提示词——生成器会自动填好。它按三个镜头和新闻发布会的规则调过，如果你想把这个趋势带到别的工具，它也是最好的起点：',
    promptText:
      'Replace the lead in the reference video with the subject of the photo, which can be a person, a pet, a toy, a character or an object. Recreate the reference shot for shot: the same night parking lot, the same yellow sports car flipping in the fireball, the same camera moves, cuts, timing, dance moves, hand moves and mouth moves. The only change is the lead, in every shot. A person keeps the exact face from the photo — face shape, eyes, eyebrows, nose, mouth, skin tone, age, hair and any beard or glasses — and wears the clothes from the photo, plain dark trousers and sneakers if the photo shows only the upper body. An animal keeps its species, breed, face, ears, fur colors and markings, stands upright on its hind legs and rests its front paws on the podium. Anything else keeps its own shape, colors and material, with a mouth that opens to rap. Keep the press room generic: a plain wooden podium with no seal, no emblem and no badge, and a plain blue curtain with no words or letters. Only replace the lead; keep everything else the same. No dialogue, no text, no captions, no logos, no flags, no watermark.',
    promptNote:
      '有两条规则撑起这个梗：主角绝不回头看爆炸，新闻发布会保持「通用」——没有徽章、没有旗帜、没有文字。讲台上出现徽章或字幕，是最快把戏仿变成像真实声明的东西。',
    photoHeading: '给主角的照片建议',
    photoIntro: '这张照片就是全部演员，所以它必须撑过三个截然不同的镜头：',
    photoTips: [
      {
        h: '清晰、正面',
        p: '开场是大特写，讲台是中景，所以模糊或侧脸的照片一眼就露馅。正对镜头，白天或灯光均匀，脸上不要有遮挡。',
      },
      {
        h: '把你想穿的衣服拍进去',
        p: '主角在每个镜头里都穿你照片里的衣服，包括讲台上。如果照片只有上半身，模型会补上朴素的深色长裤和运动鞋——这没问题，但用一张真正拍到你想穿的衣服的照片来说话。',
      },
      {
        h: '一个主体，不要人群',
        p: '照片里有第二个人，模型就得选，而且有时会选错。把画面裁到主角一个人。宠物、玩具和角色都欢迎——一只狗把爪子搭在讲台木头上，是这个趋势里最好的版本之一。',
      },
    ],
    sceneHeading: '谁该当主角',
    sceneIntro:
      '最明显的版本是你自己。最好笑的版本往往不是：穿西装站讲台的狗、头也不回走开爆炸的猫、保持自己形状的玩具、答应当候选人的朋友。任何有清晰的脸或清晰形状的东西都行，因为片段只需要一个主角，其余都原样保留。把它当成玩笑——这个梗成立的前提是里面没有真正的政治人物。',
    faqTitle: 'The Box AI 常见问题',
    faq: [
      {
        q: 'The Box AI 是什么趋势？',
        a: '这是一段 Roddy Ricch《The Box》MV 的 AI 戏仿，共三场戏：主角在夜间停车场跳舞、身后一辆车在火球中翻腾、主角在新闻发布会的讲台前说唱那句「I\'m a 2020 president candidate」。它也被叫作 2020 president candidate meme 或 2020 president candidih。',
      },
      {
        q: '怎么做一条 The Box AI 视频？',
        a: '给本页生成器上传一张清晰照片，点击生成。你的照片会成为每个镜头里的主角，几分钟后你拿到完整的 14 秒横屏片段，歌曲已经配好。',
      },
      {
        q: '我需要几张照片，会穿什么？',
        a: '一张。它会从停车场舞蹈到讲台全程替换主角，主角穿的是你照片里的衣服。如果照片只有上半身，提示词会补上朴素的深色长裤和运动鞋。',
      },
      {
        q: '可以用宠物、玩具或角色吗？',
        a: '可以。宠物会后腿站立，用自己的身体做舞蹈和讲台动作，前爪搭在讲台上；玩具或角色保留自己的形状，并张嘴说唱。',
      },
      {
        q: '视频多长，什么尺寸？',
        a: '十四秒，16:9 横屏，MP4 无水印。默认 720p，生成器里可以选 1080p。',
      },
      {
        q: '视频有声音吗？',
        a: '有。生成的片段保留参考片段自己的音频，所以歌曲已经和剪辑对齐。歌词含粗口，这也是很多帖子把它当梗图剪辑而不是干净音乐片段的原因。',
      },
      {
        q: '2020 president candidate 这个梗是怎么来的？',
        a: '出自 2020 年 2 月 28 日发布的《The Box》MV 里的讲台镜头。同月它成为 TikTok 上的对口型梗，2025 年 9 月以玩笑拼写「2020 president candidih」回归，2026 年 11 月变成 AI 版本。',
      },
      {
        q: '生成一条 The Box AI 视频要多少积分？',
        a: '片段 14 秒，按输出秒数和所选模型的费率计费，1080p 高于 720p。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '火球镜头里我的脸太小，或者讲台上衣服变了，怎么解决？',
        a: '火球镜头是故意用远景，好让车装得下——脸大的地方是开场特写和讲台镜头，在那里判断结果。讲台上衣服变了的话，用一张拍到你想穿的衣服的照片，最好全身。脸漂移就换更清晰、更正面的照片重跑。失败的单子会退款，第二次尝试不多花钱。',
      },
      {
        q: '可以发到 TikTok 或 Instagram 吗？',
        a: '可以——14 秒横屏 MP4 无水印。保留平台的 AI 标识，把它当玩笑，永远不要用它让真实的政治人物或陌生人看起来说了什么。歌曲归其权利人所有，用作广告前先看各平台的音乐规则。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好走上讲台了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function TheBoxSeries({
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
    '/media/templates/the-box.mp4',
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
          thumbnailUrl: `${base}the-box-poster.jpg`,
          contentUrl: sampleVideo,
          duration: 'PT14S',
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

        <section
          className="meme-series-section"
          aria-labelledby="series-showcase"
        >
          <h2 id="series-showcase">{t('showcaseHeading')}</h2>
          <p>{t('showcaseIntro')}</p>
          <div className="meme-series-versus meme-series-versus-wide">
            <figure className="meme-series-versus-item">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE}/upload-photo-1.jpg`}
                alt={
                  zh
                    ? '上传示例：主角的正面头肩照片，脸部清晰'
                    : localize('The upload example: a front-facing head-and-shoulders photo of the lead with a clear face')
                }
                width={360}
                height={480}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{t('uploadLabel')}</figcaption>
            </figure>
            <figure className="meme-series-versus-item">
              <div className="meme-sample-media">
                <LazyVideo
                  src={sampleVideo}
                  poster={`${BASE}/the-box-poster.jpg`}
                  sound
                />
              </div>
              <figcaption>{t('resultLabel')}</figcaption>
            </figure>
          </div>
          <ul className="meme-series-squad meme-series-squad-wide">
            {SCENES.map((scene) => (
              <li key={scene.src} className="meme-series-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={scene.src}
                  alt={
                    zh
                      ? `${scene.zh}（示例视频 ${scene.time} 截帧）`
                      : site('sampleFrame', { title: localize(scene.en), time: scene.time })
                  }
                  width={640}
                  height={360}
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  {scene.time} · {label([scene.en, scene.zh])}
                </span>
              </li>
            ))}
          </ul>
          <p className="meme-series-note">{t('showcaseNote')}</p>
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
          <ul className="meme-series-list meme-series-list-wide">
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={sampleVideo}
                  poster={`${BASE}/the-box-poster.jpg`}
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

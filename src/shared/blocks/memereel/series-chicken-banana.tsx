import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the chicken-banana keyword. The wow page
// opens with the cast photos and the elf page opens with a before/after still;
// this one leads with the two hosted takes, then splits the upload into the two
// dancers it becomes, and only then walks the tutorial, the beat-by-beat plot,
// the trend story, the prompt and the photo brief — a different reading order
// from both existing series pages.

const BASE = '/media/templates/chicken-banana';
const UPLOAD_PHOTOS: readonly {
  src: string;
  slot: string;
  en: string;
  zh: string;
}[] = [
  {
    src: `${BASE}/upload-photo-1.jpg`,
    slot: '1',
    en: 'Photo 1 becomes the dancer on the left — the roast-chicken costume with drumstick ears and a red snowflake scarf',
    zh: '照片 1 成为左边的舞者——带鸡腿耳朵和红色雪花围巾的烤鸡装',
  },
  {
    src: `${BASE}/upload-photo-2.jpg`,
    slot: '2',
    en: 'Photo 2 becomes the dancer on the right — the yellow banana costume with a Santa hat',
    zh: '照片 2 成为右边的舞者——戴圣诞帽的黄色香蕉装',
  },
];

const BEATS: readonly { time: string; en: string; zh: string }[] = [
  {
    time: '0–3s',
    en: 'Both dancers are already upright in the Christmas living room — wreath on the wall, lit tree behind them, presents on the wooden floor — and start bouncing on the beat.',
    zh: '两只舞者已经在圣诞客厅里站好——墙上挂着花环，身后是亮灯的圣诞树，木地板上摆着礼物——跟着节奏开始弹跳。',
  },
  {
    time: '3–6s',
    en: 'The banana dancer throws both paws up over its head into the banana point while the chicken dancer flaps its arms like wings.',
    zh: '香蕉舞者把两只爪子举过头顶比出香蕉的尖角，鸡装舞者像翅膀一样扇动手臂。',
  },
  {
    time: '6–10s',
    en: 'The camera drifts closer to the pair: both faces fill the frame, mouths open on the “chicken, banana” hook, paws up again on the beat.',
    zh: '镜头向两只舞者推近：两张脸占满画面，嘴型跟着「chicken, banana」的歌词张开，爪子再次踩着节奏举起。',
  },
  {
    time: '10–13s',
    en: 'They trade parts — the chicken dancer lifts a paw overhead while the banana dancer sways its hips and steps side to side.',
    zh: '两只交换动作——鸡装舞者把一只爪子举过头顶，香蕉舞者扭动屁股、左右踏步。',
  },
  {
    time: '13–16s',
    en: 'Back to the full two-shot: one last bounce, paws up together, and the pair holds the pose side by side.',
    zh: '回到全景两只同框：最后弹跳一次，一起举起爪子，并肩定格。',
  },
];

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2025-01-30',
    en: 'The song arrives. TikTok account Crazy Music Channel posts “Chicken Banana” — 46 seconds, one lyric on loop — and it becomes a sound other people start filming to.',
    zh: '歌曲登场。TikTok 账号 Crazy Music Channel 发布《Chicken Banana》——46 秒，只有一句歌词循环——迅速成为大家拍摄用的热门声音。',
  },
  {
    date: '2025-02-23',
    en: 'The dance gets its two moves. British grandmother Jane McKennan films herself doing it: hands in as a beak on “chicken”, both arms up in a point on “banana”. Her TikTok passes 20 million views and her Instagram repost adds millions more.',
    zh: '舞蹈有了两个招牌动作。英国奶奶 Jane McKennan 拍下自己的版本：唱到 chicken 时手比鸡嘴，唱到 banana 时双臂举高比出香蕉。她的 TikTok 播放超过 2000 万，Instagram 转发又带来数百万观看。',
  },
  {
    date: '2025-03-13',
    en: 'The human wave peaks: @gregoriansisters post their living-room version and it reaches 80.6 million views by December 2026.',
    zh: '真人翻跳达到高峰：@gregoriansisters 发布客厅版，到 2026 年 12 月播放量达到 8060 万。',
  },
  {
    date: '2026-11-26',
    en: 'The pets take over. @pockyyoshi.ai posts an AI clip of two Yorkshire terriers standing upright in a chick costume and a banana costume — 1.2 million views by December 10.',
    zh: '宠物接管舞台。@pockyyoshi.ai 发布一条 AI 片段：两只约克夏梗犬后腿站立，一只穿小鸡装、一只穿香蕉装——到 12 月 10 日播放 120 万。',
  },
  {
    date: '2026-12-02',
    en: 'The Christmas cut arrives: @pixelpaws.studio posts two cats in the same two costumes in a Christmas living room, and it passes 1.2 million views too. That is the clip this page rebuilds with your pets.',
    zh: '圣诞版登场：@pixelpaws.studio 发布两只猫在圣诞客厅里穿同样两套服装的版本，播放同样突破 120 万。本页正是用这条片段换上你的宠物来重做。',
  },
  {
    date: '2026-12-10',
    en: 'A trend tracker counts 33 creators posting their own version in a single week — almost all of them dogs and cats — while the song passes two million TikTok videos.',
    zh: '趋势追踪站统计到一周内有 33 位创作者发布自己的版本——几乎全是猫狗——而这首歌在 TikTok 上的使用视频已超过 200 万条。',
  },
];

type SeriesCopy = {
  listHeading: string;
  listIntro: string;
  clips: readonly { name: string; meta: string; note: string }[];
  listNote: string;
  showcaseHeading: string;
  showcaseIntro: string;
  uploadLabel: string;
  resultLabel: string;
  showcaseNote: string;
  tutorialHeading: string;
  tutorial: readonly { h: string; p: string }[];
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
    listHeading: 'Chicken Banana video templates',
    listIntro:
      'Two finished takes of the pet version are hosted here. The Christmas living-room cut is the clip the generator rebuilds around your photos — sixteen seconds, two dancers, the song on. The studio cut is the same dance in a plain grey studio, kept as a second look at what the trend does with a different room.',
    clips: [
      {
        name: 'Christmas living room — the generator’s reference take',
        meta: '16s · 9:16 · with the song',
        note: 'This is the take your video follows: the room, the tree, the costumes and the beat all come from it.',
      },
      {
        name: 'Studio duo — the same dance in a grey studio',
        meta: '10s · 9:16 · with the song',
        note: 'A second take of the trend, shown for reference. It is not the clip the generator copies.',
      },
    ],
    listNote:
      'Both clips are trend references made for this format, not licensed site footage. Your generated video keeps the room, the costumes and the moves of the Christmas take and swaps in the pets from your photos.',
    showcaseHeading: 'Two photos in, two costumed dancers out',
    showcaseIntro:
      'The dance needs two dancers, so it needs two photos. Photo 1 becomes the pet in the roast-chicken costume on the left; photo 2 becomes the pet in the banana costume on the right. The two stills below are pulled out of the example video to show which dancer each upload controls — in your version, the faces under those costumes are your own pets.',
    uploadLabel: 'Your two photos',
    resultLabel: 'The result — both pets dancing',
    showcaseNote:
      'Nothing else is asked of you: the costumes, the Christmas living room, the bounces and the song come from the template. If you only have one pet, upload the same photo twice and it dances next to itself like twins.',
    tutorialHeading: 'How to make a Chicken Banana AI video',
    tutorial: [
      {
        h: 'Pick one clear photo per pet',
        p: 'Each pet gets its own photo with the face clearly visible and, if you have it, the whole body in frame. Front-facing, even light, one animal per photo. A phone snapshot on the rug is exactly the right kind of picture.',
      },
      {
        h: 'Upload photo 1 and photo 2',
        p: 'Click Create Video and add both photos — the first one takes the chicken costume on the left, the second one the banana costume on the right. Check the preview slots before you submit; swapping the two just swaps the costumes.',
      },
      {
        h: 'Generate and watch the paws',
        p: 'Click Generate Video — the length is locked to the full 16 seconds of the reference — and wait a few minutes. Check that both pets kept their own face and fur under the costumes and that neither looks stretched. Failed renders are refunded automatically.',
      },
    ],
    plotHeading: 'What happens in the 16 seconds',
    plotIntro:
      'The dance is two moves on a loop, which is why it reads in one second on a phone. Here is the whole plot of the clip your photos become:',
    storyHeading: 'Why the Chicken Banana pet dance took over December',
    whatTitle: 'What the trend is',
    whatBody:
      'Chicken Banana is a pet dance set to “Chicken Banana”, the 46-second TikTok song by Crazy Music Channel whose only lyric is its own title. Two pets stand upright on their hind legs — one in a chicken costume, one in a banana costume — and repeat the song’s two moves: wings on “chicken”, paws up in a point on “banana”. People also search for it as chicken banana dog dance, chicken banana cat dance or the chicken banana pet trend.',
    whyTitle: 'Why it exploded',
    whyBody:
      'The song was already a two-move dance anyone can learn in a second, and the costumes make every clip readable before the sound even starts. The pet version adds the one thing owners cannot film themselves: their own cat or dog standing upright, dressed as a roast chicken, bouncing on the beat. One photo per pet is enough, so the remake cost is almost zero — and in December the Christmas living room gives the joke a season. It is also a rare AI trend where the animals are the punchline without anything happening to them.',
    timelineTitle: 'The timeline, from the song to the pet wave',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of December 2026 the pet version is the one growing: 33 creators posted their own take in the week to December 10, the two 1.2-million-view clips are still the templates everyone copies, and search autocomplete has picked up chicken banana ai video, chicken banana dog dance and chicken banana cat dance. The song itself has passed two million TikTok videos. Making your own version takes two photos and a few minutes.',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'A Chicken Banana AI video runs 16 seconds, and billing is per second of output at the rate of the model you pick — 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    promptHeading: 'The recommended prompt',
    promptIntro:
      'You do not need to write a prompt for this template — the generator fills one in for you. It is tuned to the clip’s costumes, room and beat, and it is also the best starting point if you take the trend to another tool:',
    promptText:
      'Replace both dancers in the reference video with the pets from the two photos: photo 1 becomes the dancer on the left in the brown roast-chicken costume with the drumstick ears and the red snowflake scarf, photo 2 becomes the dancer on the right in the yellow banana costume with the Santa hat. Keep each pet\'s species, breed, face shape, eyes, ears, muzzle, fur colors, fur length and markings, standing upright on its hind legs with the natural body volume of that animal — never flattened, squashed or stretched. The costumes stay exactly as in the reference. Keep the Christmas living room, the tree, the wreath, the presents, the wooden floor, the bounces, the paws over the head and the side steps on the beat, the motion and the camera exactly as in the reference. No text, no logos, no watermark.',
    promptNote:
      'The line that matters most is the body-volume rule. Costumed animals are where models start to stretch or squash a body, and telling it to keep the natural volume of each animal is what keeps a cat looking like a cat inside a banana suit.',
    photoHeading: 'Photo tips for two dancers',
    photoIntro:
      'Each photo decides one dancer, so both have to carry the same information:',
    photoTips: [
      {
        h: 'Face first, body second',
        p: 'The face is what makes the result recognisably your pet — eyes, nose, muzzle and ear shape all have to be visible. A whole-body shot helps the model keep the proportions right, but a clear face matters more than a perfect full frame.',
      },
      {
        h: 'One animal per photo, front-facing',
        p: 'Two pets in one upload leave the model guessing which one should wear the costume. Shoot each pet alone, facing the camera, in even daylight or lamp light — a dark or backlit photo is the most common reason a face comes out wrong.',
      },
      {
        h: 'Leave the costumes out of it',
        p: 'Your pets do not need chicken or banana outfits, hats or scarves. The template dresses them, and a pet already wearing clothes tends to end up with the costume drawn over the wrong layer.',
      },
    ],
    sceneHeading: 'Setups that work',
    sceneIntro:
      'The room in the video is the template’s, not yours — but the pets are yours, so shoot them where they look like themselves: on the rug, on the sofa, in the garden, in the car. Pairs that read best are the ones with contrast — a big dog next to a small cat, a fluffy pet next to a short-haired one — because the two costumes land on clearly different bodies. If you only have one pet, the same photo twice still works: it dances beside itself, which is half the joke.',
    faqTitle: 'Chicken Banana AI FAQ',
    faq: [
      {
        q: 'What is the Chicken Banana AI trend?',
        a: 'It is an AI pet dance set to the TikTok song “Chicken Banana” by Crazy Music Channel. Two pets stand upright in a chicken costume and a banana costume and repeat the song’s two moves — wings on “chicken”, paws up in a point on “banana”. The pet version started on November 26, 2026 with an AI clip of two Yorkshire terriers, and a Christmas living-room version with two cats followed on December 2.',
      },
      {
        q: 'How do I make a Chicken Banana AI video with my pet?',
        a: 'Upload one clear photo per pet to the generator on this page and click Generate. Photo 1 becomes the dancer in the chicken costume on the left, photo 2 the dancer in the banana costume on the right. A few minutes later you get the full 16-second vertical clip with the song on it.',
      },
      {
        q: 'How many photos do I need?',
        a: 'Two — one for each dancer. If you only have one pet, upload the same photo twice and it appears in both costumes, side by side.',
      },
      {
        q: 'Do I need chicken or banana costumes for my pets?',
        a: 'No. The template dresses your pets in the costumes from the reference clip. Plain photos of your pets are exactly what it wants.',
      },
      {
        q: 'How long is the video, and what size is it?',
        a: 'Sixteen seconds, vertical 9:16, MP4 with no watermark. 720p is the default and 1080p is available in the generator.',
      },
      {
        q: 'Does the video have sound?',
        a: 'Yes. The generated clip keeps the reference’s own audio, so the Chicken Banana song is already lined up with the moves.',
      },
      {
        q: 'Where did the Chicken Banana dance come from?',
        a: 'The song was posted by Crazy Music Channel on TikTok on January 30, 2025. The two-move dance was popularised in February 2025 by British grandmother Jane McKennan, whose clip passed 20 million views, and the pet version began on November 26, 2026 with @pockyyoshi.ai’s two terriers.',
      },
      {
        q: 'How many credits does a Chicken Banana AI video cost?',
        a: 'The clip runs 16 seconds and billing is per second of output at your selected model’s rate, with 1080p priced above 720p. The generator shows the exact quote for your settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'My pet looks stretched, or the costumes swapped. How do I fix it?',
        a: 'Rerun with cleaner photos: one animal per photo, facing the camera, face clearly lit. Stretching almost always comes from a pet that is cropped, in profile or in shadow — the model has to invent the rest of the body. If the costumes landed on the wrong pets, swap photo 1 and photo 2. Repeated failures are refunded, so trying twice costs nothing extra.',
      },
      {
        q: 'Can I post the video on TikTok or Instagram?',
        a: 'Yes — the 16-second vertical MP4 has no watermark. Keep the platform’s AI label on when you post, and add the trend sound from the app’s library if you want the original song rather than the clip’s own audio.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to put your pets in the costumes?',
  },
  zh: {
    listHeading: 'Chicken Banana 视频模板',
    listIntro:
      '这里收录了宠物版的两个成片。圣诞客厅版是生成器用来围绕你的照片重做的片段——十六秒、两位舞者、自带歌曲。影棚版是同一支舞在纯灰影棚里的另一条，留在页面里方便你看清这个趋势换个房间是什么样子。',
    clips: [
      {
        name: '圣诞客厅版——生成器的参考片段',
        meta: '16 秒 · 9:16 · 自带歌曲',
        note: '你的视频跟随的就是这条：房间、圣诞树、服装和节奏都来自它。',
      },
      {
        name: '影棚双人版——同一支舞的灰色影棚版本',
        meta: '10 秒 · 9:16 · 自带歌曲',
        note: '这个趋势的另一条成片，仅作参考；生成器复刻的不是它。',
      },
    ],
    listNote:
      '两条片段都是为这个格式制作的趋势参考，不是本站授权素材。你生成的视频保留圣诞版的房间、服装和动作，并换上你照片里的宠物。',
    showcaseHeading: '两张照片进去，两个穿戏服的舞者出来',
    showcaseIntro:
      '这支舞需要两位舞者，所以需要两张照片。照片 1 成为左边穿烤鸡装的宠物，照片 2 成为右边穿香蕉装的宠物。下面两张静帧从示例视频里截出，用来说明每次上传控制的是哪一位舞者——在你的版本里，这两套服装下面的脸是你自己的宠物。',
    uploadLabel: '你的两张照片',
    resultLabel: '生成结果——两只宠物一起跳',
    showcaseNote:
      '除此之外不需要你做任何事：服装、圣诞客厅、弹跳和歌曲都来自模板。如果你只有一只宠物，把同一张照片上传两次，它就会像双胞胎一样挨着自己跳。',
    tutorialHeading: '如何制作 Chicken Banana AI 视频',
    tutorial: [
      {
        h: '每只宠物挑一张清晰的照片',
        p: '每只宠物各用一张照片，脸部清晰可见，最好全身入镜。正面、光线均匀、一张照片里只有一只动物。手机在地毯上随手拍的那张就刚刚好。',
      },
      {
        h: '上传照片 1 和照片 2',
        p: '点击创建视频，把两张照片都加进去——第一张穿左边的鸡装，第二张穿右边的香蕉装。提交前检查预览槽位；把两张对调只是把服装对调。',
      },
      {
        h: '生成并检查爪子动作',
        p: '点击生成视频——时长锁定为参考片段完整的 16 秒——等几分钟。检查两只宠物在服装下是否保留各自的脸和毛色、有没有被拉长。失败的单子自动退积分。',
      },
    ],
    plotHeading: '16 秒里发生了什么',
    plotIntro:
      '这支舞只有两个动作循环，所以在手机上不到一秒就能看懂。你的照片会变成这样一条片段，完整情节如下：',
    storyHeading: 'Chicken Banana 宠物舞为什么接管了十二月',
    whatTitle: '这个趋势是什么',
    whatBody:
      'Chicken Banana 是一支宠物舞，配乐是 Crazy Music Channel 在 TikTok 上发布的 46 秒歌曲《Chicken Banana》，整首歌只有标题这一句歌词。两只宠物后腿站立——一只穿鸡装、一只穿香蕉装——反复做歌曲里的两个动作：唱到 chicken 扇翅膀，唱到 banana 把爪子举高比出尖角。它也被搜索为 chicken banana dog dance、chicken banana cat dance 或 chicken banana pet trend。',
    whyTitle: '它为什么爆火',
    whyBody:
      '这首歌本来就是一支一秒就能学会的两个动作的舞，而服装让每条片段在声音响起之前就已经看得懂。宠物版补上了主人自己拍不出来的那一块：自家猫狗后腿站立、穿着烤鸡装、踩着节奏弹跳。每只宠物一张照片就够，重做的成本几乎为零——到了十二月，圣诞客厅又给这个玩笑加了一层季节感。这也是少见的、动物本身是笑点却什么坏事都没发生在它们身上的 AI 趋势。',
    timelineTitle: '从歌曲到宠物浪潮的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月，宠物版才是正在涨的那一支：截至 12 月 10 日的一周里有 33 位创作者发布了自己的版本，两条 120 万播放的片段仍是所有人抄的模板，搜索联想也长出了 chicken banana ai video、chicken banana dog dance 和 chicken banana cat dance。歌曲本身在 TikTok 上的使用视频已超过 200 万条。做你自己的版本，两张照片加几分钟就够了。',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      'Chicken Banana AI 视频跑 16 秒，按输出秒数和所选模型的费率计费——1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    promptHeading: '推荐提示词',
    promptIntro:
      '这个模板不需要你自己写提示词——生成器会自动填好。它按片段的服装、房间和节奏调过，如果你想把这个趋势带到别的工具，它也是最好的起点：',
    promptText:
      'Replace both dancers in the reference video with the pets from the two photos: photo 1 becomes the dancer on the left in the brown roast-chicken costume with the drumstick ears and the red snowflake scarf, photo 2 becomes the dancer on the right in the yellow banana costume with the Santa hat. Keep each pet\'s species, breed, face shape, eyes, ears, muzzle, fur colors, fur length and markings, standing upright on its hind legs with the natural body volume of that animal — never flattened, squashed or stretched. The costumes stay exactly as in the reference. Keep the Christmas living room, the tree, the wreath, the presents, the wooden floor, the bounces, the paws over the head and the side steps on the beat, the motion and the camera exactly as in the reference. No text, no logos, no watermark.',
    promptNote:
      '最重要的一句是「保持自然体量」那条规则。穿戏服的动物正是模型最容易拉伸或压扁身体的地方，明确要求保留每只动物的自然体量，才能让一只猫在香蕉装里看起来还是猫。',
    photoHeading: '给两位舞者的照片建议',
    photoIntro: '每张照片决定一位舞者，所以两张都要带上同样的信息：',
    photoTips: [
      {
        h: '脸优先，身体其次',
        p: '脸才是让结果一眼认出是你家宠物的关键——眼睛、鼻子、口鼻和耳朵形状都要看得见。全身照有助于模型保持比例正确，但清晰的脸比完美的全身构图更重要。',
      },
      {
        h: '一张照片一只动物，正面',
        p: '一张照片里有两只宠物，模型就得猜哪只该穿戏服。每只单独拍，正对镜头，白天或灯光均匀——照片太暗或逆光是脸出错的最常见原因。',
      },
      {
        h: '别给它们穿衣服',
        p: '你的宠物不需要鸡装、香蕉装、帽子或围巾。模板会给它们穿上，而照片里已经穿着衣服的宠物，戏服往往会画在错误的图层上。',
      },
    ],
    sceneHeading: '好用的拍摄场景',
    sceneIntro:
      '视频里的房间来自模板，不是你家——但宠物是你的，所以拍在它们最像自己的地方：地毯上、沙发上、院子里、车里。效果最好的组合是反差大的一对——大狗配小猫、长毛配短毛——因为两套服装落在明显不同的身体上。如果你只有一只宠物，同一张照片用两次依然成立：它会挨着自己跳，这本身就是半个笑点。',
    faqTitle: 'Chicken Banana AI 常见问题',
    faq: [
      {
        q: 'Chicken Banana AI 是什么趋势？',
        a: '这是一支配着 Crazy Music Channel 的 TikTok 歌曲《Chicken Banana》的 AI 宠物舞。两只宠物后腿站立，一只穿鸡装、一只穿香蕉装，反复做歌曲里的两个动作——唱到 chicken 扇翅膀，唱到 banana 把爪子举高比出尖角。宠物版始于 2026 年 11 月 26 日一条两只约克夏梗犬的 AI 片段，12 月 2 日出现了两只猫的圣诞客厅版本。',
      },
      {
        q: '怎么用我的宠物做一条 Chicken Banana AI 视频？',
        a: '给本页生成器每只宠物上传一张清晰照片，点击生成。照片 1 成为左边穿鸡装的舞者，照片 2 成为右边穿香蕉装的舞者。几分钟后你拿到完整的 16 秒竖屏片段，歌曲已经配好。',
      },
      {
        q: '我需要几张照片？',
        a: '两张——每位舞者一张。如果你只有一只宠物，把同一张照片上传两次，它会同时出现在两套服装里，并肩跳舞。',
      },
      {
        q: '需要给我的宠物准备鸡装或香蕉装吗？',
        a: '不需要。模板会用参考片段里的服装给你的宠物穿上，你家宠物的普通照片就是它要的。',
      },
      {
        q: '视频多长，什么尺寸？',
        a: '十六秒，9:16 竖屏，MP4 无水印。默认 720p，生成器里可以选 1080p。',
      },
      {
        q: '视频有声音吗？',
        a: '有。生成的片段保留参考片段自己的音频，所以 Chicken Banana 歌曲已经和动作对齐。',
      },
      {
        q: 'Chicken Banana 这支舞是怎么来的？',
        a: '歌曲由 Crazy Music Channel 于 2025 年 1 月 30 日在 TikTok 发布。两个动作的舞蹈在 2025 年 2 月由英国奶奶 Jane McKennan 带火，她的片段播放超过 2000 万；宠物版则始于 2026 年 11 月 26 日 @pockyyoshi.ai 的两只梗犬。',
      },
      {
        q: '生成一条 Chicken Banana AI 视频要多少积分？',
        a: '片段 16 秒，按输出秒数和所选模型的费率计费，1080p 高于 720p。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '宠物被拉长了，或者服装穿反了，怎么解决？',
        a: '换更干净的照片重跑：一张照片一只动物、正对镜头、脸被照亮。拉长几乎总是因为宠物被裁切、侧脸或处在阴影里——模型只能自己编出身体其余部分。如果服装穿到了错的宠物身上，把照片 1 和照片 2 对调。反复失败会退款，多试一次不多花钱。',
      },
      {
        q: '可以发到 TikTok 或 Instagram 吗？',
        a: '可以——16 秒竖屏 MP4 无水印。发布时保留平台的 AI 标识；如果你想要原曲而不是片段自带的声音，可以在 App 的音乐库里加上趋势声音。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好给你家宠物换上戏服了吗？',
  },
};

type SeriesCopyKeys = keyof SeriesCopy;

export async function ChickenBananaSeries({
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
    '/media/templates/chicken-banana.mp4',
    envConfigs.app_url
  ).href;
  const studioVideo = new URL(
    `${BASE}/chicken-banana-studio-duo.mp4`,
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
          thumbnailUrl: `${base}chicken-banana-poster.jpg`,
          contentUrl: sampleVideo,
          duration: 'PT16S',
          uploadDate: '2026-12-11T00:00:00Z',
        },
      },
      {
        '@type': 'ListItem',
        position: 2,
        item: {
          '@type': 'VideoObject',
          name: clips[1].name,
          description: `${name} · ${clips[1].meta} · ${clips[1].note}`,
          thumbnailUrl: `${base}chicken-banana-studio-duo-poster.jpg`,
          contentUrl: studioVideo,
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

        <section className="meme-series-section" aria-labelledby="series-list">
          <h2 id="series-list">{t('listHeading')}</h2>
          <p>{t('listIntro')}</p>
          <ul className="meme-series-list">
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={sampleVideo}
                  poster={`${BASE}/chicken-banana-poster.jpg`}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:16</span>
              </div>
              <b>{clips[0].name}</b>
              <span>{clips[0].meta}</span>
              <span className="meme-series-note">{clips[0].note}</span>
            </li>
            <li className="meme-series-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={studioVideo}
                  poster={`${BASE}/chicken-banana-studio-duo-poster.jpg`}
                  quality="card"
                  sound
                />
                <span className="meme-template-duration">0:10</span>
              </div>
              <b>{clips[1].name}</b>
              <span>{clips[1].meta}</span>
              <span className="meme-series-note">{clips[1].note}</span>
            </li>
          </ul>
          <p className="meme-series-note">{t('listNote')}</p>
        </section>

        <section
          className="meme-series-section"
          aria-labelledby="series-showcase"
        >
          <h2 id="series-showcase">{t('showcaseHeading')}</h2>
          <p>{t('showcaseIntro')}</p>
          <div className="meme-series-versus">
            <figure className="meme-series-versus-item">
              <div className="meme-series-uploads">
                {UPLOAD_PHOTOS.map((photo) => (
                  <div key={photo.src} className="meme-series-upload">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={label([photo.en, photo.zh])}
                      width={180}
                      height={320}
                      loading="lazy"
                      decoding="async"
                    />
                    <span>
                      {zh
                        ? `照片 ${photo.slot}：${photo.zh}`
                        : site('samplePhoto', { slot: photo.slot, title: localize(photo.en) })}
                    </span>
                  </div>
                ))}
              </div>
              <figcaption>{t('uploadLabel')}</figcaption>
            </figure>
            <figure className="meme-series-versus-item">
              <div className="meme-sample-media">
                <LazyVideo
                  src={sampleVideo}
                  poster={`${BASE}/chicken-banana-poster.jpg`}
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

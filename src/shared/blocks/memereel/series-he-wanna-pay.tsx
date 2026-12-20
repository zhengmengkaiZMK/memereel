import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the he-wanna-pay-full-price keyword.
// Deliberately arranged unlike the shared detail layout and the
// shake-it-off series page — after the generator it walks through the duo
// showcase, a beat-by-beat scene breakdown, the tutorial, then the trend
// story and FAQ — so search engines read a distinct page rather than a
// templated copy. The series hosts a single template video, so there is
// no sample-clip list.

const SHOWCASE_PHOTOS = [
  {
    src: '/media/templates/he-wanna-pay-full-price/showcase-photo-salesman-1.jpg',
    alt: [
      'Salesman 1 example photo: a young man in a royal-blue polo, laughing with excitement',
      '销售员 1 示例照片：穿宝蓝色 polo 衫、笑得兴奋的年轻男士',
    ],
    label: ['Photo 1 · salesman 1, leads the chant', '照片 1 · 销售员 1，口号领唱'],
  },
  {
    src: '/media/templates/he-wanna-pay-full-price/showcase-photo-salesman-2.jpg',
    alt: [
      'Salesman 2 example photo: a man in a royal-blue polo laughing in front of party balloons',
      '销售员 2 示例照片：穿宝蓝色 polo 衫、在派对气球前大笑的男士',
    ],
    label: ['Photo 2 · salesman 2, joins the celebration', '照片 2 · 销售员 2，加入庆祝'],
  },
];

const RECOMMENDED_PROMPT = `Two salesmen in matching royal-blue polo shirts perform their celebration chant in a bright phone store after a customer agrees to pay full price. The two people from the reference photos play both salesmen — photo one is salesman 1, who leads the chant; photo two is salesman 2, who joins him. Shot 1 (0-3s): the two salesmen stand behind the counter and exchange a long deadpan look as the line "That is the scenario of the best case" lands. Shot 2 (3-6s): they seize each other's hands and drop into a squat together. Shot 3 (6-15s): they bounce in the squat while chanting "He wanna pay full price", ending on a triumphant pose in front of the phone-wall display with blue and white balloons. Bright store lighting, phone displays and an accessory wall in the background, one continuous handheld shot. Keep the faces, hair, skin tone and clothes from the photos, the same two people from the first frame to the last. No text, no captions, no watermark. Audio: the original phone-store chant, no background music.`;

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2026-11-07',
    en: 'SNL airs the “Bubu Mobile” sketch during Druski’s first night hosting. @nbcsnl posts the clip that evening, captioned “let’s get you a new phone papi”.',
    zh: 'Druski 首次主持 SNL，当期播出「Bubu Mobile」小品。@nbcsnl 当晚把片段发上 TikTok，配文「let\'s get you a new phone papi」。',
  },
  {
    date: '2026-11-08',
    en: '@spam_lilah1 cuts the chanting into a 14-second loop. That sound goes on to power more than 150,000 videos.',
    zh: '@spam_lilah1 把口号部分剪成 14 秒循环，这段音源后来被超过 15 万条视频使用。',
  },
  {
    date: '2026-11-15',
    en: '@rizzlergobblin lip-syncs the chant over a “dad’s hundred-dollar bills” caption: 8.7M plays, and the caption format everyone copies is born.',
    zh: '@rizzlergobblin 配上「爸爸的百元大钞」字幕对口型：播放 870 万，人人模仿的字幕格式就此诞生。',
  },
  {
    date: '2026-11-16',
    en: '@chiefgreenscreens posts the two salesmen on a green screen, so anyone can drop them into a courtroom, a hospital or a sunset.',
    zh: '@chiefgreenscreens 把两名销售员抠到绿幕上，从此法庭、医院、夕阳里都能站上这对组合。',
  },
  {
    date: '2026-11-26',
    en: 'The Chicago Bears dance it after a Thanksgiving touchdown against the Lions; the Colts follow three days later.',
    zh: '感恩节芝加哥熊队达阵后跳起这段舞，三天后小马队跟进。',
  },
  {
    date: '2026-11-28',
    en: 'First AI pet version: an AI cat chants behind a fast-food counter, 395K plays.',
    zh: '第一个 AI 宠物版本出现：AI 猫在快餐柜台后喊口号，播放 39.5 万。',
  },
  {
    date: '2026-12-01',
    en: 'Druski tells The Tonight Show he is tired of hearing the line. #hewannapayfullprice passes 51.5M views across more than 7,600 videos.',
    zh: 'Druski 在《今夜秀》上说自己已经听腻这句台词。#hewannapayfullprice 话题播放量突破 5150 万，视频超过 7600 条。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  showcaseFigure: readonly string[];
  beatsHeading: string;
  beatsIntro: string;
  beats: readonly { label: string; p: string }[];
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
  promptTitle: string;
  promptIntro: string;
  creditsTitle: string;
  creditsBody: string;
  faqTitle: string;
  faq: readonly { q: string; a: string }[];
  next: string;
};

const copy: Record<'en' | 'zh', SeriesCopy> = {
  en: {
    showNotes:
      'The two photos above are examples of what to upload — one person per shot, facing the camera. The template video is performed by two salesmen, so photo one casts salesman 1, who leads the chant, and photo two casts salesman 2, who joins the celebration. Upload photos like these and the sample video below keeps its store, its chant and its dance while your two people take both roles. Upload only one photo and you take salesman 1 while the original cast fills the other spot.',
    showcaseHeading: 'From two everyday photos to the phone-store duo',
    showcaseIntro:
      'The generator below replaces the two roles in the He Wanna Pay Full Price template video with the people in your photos. It needs two clear portraits — here is the kind of photo that works, and the video it produces.',
    showcaseFigure: [
      'Example result built from portraits like these',
      '用这类人像照片生成的示例效果',
    ],
    beatsHeading: 'The scene, beat by beat',
    beatsIntro:
      'Knowing the three beats of the sketch helps you pick photos that fit. The whole bit runs about fifteen seconds and keeps the original store audio.',
    beats: [
      {
        label: 'Beat 1 · the pitch',
        p: 'Two salesmen in matching royal-blue polos walk a bright phone store and offer the customer an installment plan. The customer taps the counter and calmly asks to pay in full today.',
      },
      {
        label: 'Beat 2 · the pause',
        p: 'One long beat of silence. The salesmen exchange a look and deliver the deadpan line that became its own meme: “That is the scenario of the best case.”',
      },
      {
        label: 'Beat 3 · the celebration',
        p: 'They seize each other’s hands, drop into a squat and dance while chanting “He wanna pay full price”, finishing in a triumphant pose in front of the phone wall.',
      },
    ],
    tutorialHeading: 'How to make a He Wanna Pay Full Price video',
    tutorial: [
      {
        h: 'Prepare two portraits',
        p: 'Pick clear, front-facing photos, one person each, at least 300 × 300 pixels, JPG, PNG or WebP. Order matters: photo one is salesman 1, who leads the chant, and photo two is salesman 2, who joins the celebration.',
      },
      {
        h: 'Check the settings',
        p: 'The series follows the template video at 16:9 and fifteen seconds by default. Pick your resolution — 720p is the standard export — and the exact credit quote appears before you submit.',
      },
      {
        h: 'Generate and check the duo',
        p: 'Click Generate Video and wait a few minutes. Watch three things: the chant starts with your salesman 1, salesman 2 joins on the beat, and both faces hold to the last frame. Swap a photo and rerun if needed — failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Why “He Wanna Pay Full Price” took over the internet',
    whatTitle: 'What the trend is',
    whatBody:
      '“He Wanna Pay Full Price” comes from “Bubu Mobile”, a Saturday Night Live sketch first aired on November 7, 2026 during Druski’s debut as host. Marcello Hernández and Druski play phone-store salesmen, Mikey Day plays the customer who insists on paying full price, and when he does, the salesmen celebrate with a squat-dance chant that became the sound of the season. The sketch is four and a half minutes long; the fifteen-second chant is the part everyone replays.',
    whyTitle: 'Why it exploded',
    whyBody:
      'The line means someone else covered the bill in full — a boyfriend paying for the nails, a dad pulling out hundred-dollar bills, a client who never asks for a discount. That gives every relationship and every job a reason to use it. The chant is one repeatable line over one fixed dance, so a caption swap is enough to make a new joke, and a green-screen cut made the salesmen fit any background. Within three weeks the hashtag passed 51.5 million views across more than 7,600 videos, and NFL players were doing the dance on live television.',
    timelineTitle: 'The timeline, from broadcast to peak',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of early December 2026 the trend is at its peak: caption versions still clear six-figure plays in a day, the sound has powered more than 150,000 videos, and the throwaway line “That is the scenario of the best case” has become a second meme of its own for any good news. Small businesses post the dance next to their most expensive menu item. You will also see it called bubu mobile, he wants to pay full price or #hewannapayfullprice.',
    promptTitle: 'The prompt behind the clip',
    promptIntro:
      'The template video carries its own prompt, so you usually generate without typing anything. If you build your own version from scratch, this is the reference prompt that reproduces the phone-store bit:',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'Generating a He Wanna Pay Full Price video bills per second of output at the rate of the model you pick, so a full fifteen-second clip costs more than a shorter one, and 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    faqTitle: 'He Wanna Pay Full Price FAQ',
    faq: [
      {
        q: 'What is the “He Wanna Pay Full Price” trend?',
        a: 'A fifteen-second phone-store bit from the SNL sketch “Bubu Mobile”: two salesmen in royal-blue polos pitch an installment plan, the customer says he would rather pay in full, and the salesmen celebrate with a squat-dance chant of “He wanna pay full price”. On TikTok the line means someone else covered the bill in full.',
      },
      {
        q: 'Where does “He Wanna Pay Full Price” come from?',
        a: 'From Saturday Night Live. The sketch “Bubu Mobile” first aired on November 7, 2026, during Druski’s first night hosting SNL, with Marcello Hernández as his co-salesman and Mikey Day as the customer. The official SNL account posted the clip the same night.',
      },
      {
        q: 'How many photos does the generator need?',
        a: 'Two. The template video is performed by two salesmen, so photo one casts salesman 1, who leads the chant, and photo two casts salesman 2, who joins the celebration — the upload order decides who plays which role. With one photo you take salesman 1 and the original cast fills the other spot.',
      },
      {
        q: 'What kind of photos work best?',
        a: 'One person per photo, face clearly visible, front-on and well lit, at least 300 × 300 pixels, JPG, PNG or WebP. A smiling photo with teeth works best for the salesman, since he leads the chant. Crop out anyone else in the frame — the moves, the store and the audio come from the template, so only the faces need to read clearly.',
      },
      {
        q: 'Can I put a woman or a pet in either role?',
        a: 'Yes. The generator keeps each person’s face and gender and drops them into the scene; pets keep their head and body standing upright in a polo. The chant audio stays the original male voice from the sketch, and you can mute the sound if you prefer.',
      },
      {
        q: 'How many credits does a He Wanna Pay Full Price video cost?',
        a: 'The cost is billed per second of output at the selected model’s rate, so a full fifteen-second clip costs more than a shorter one and 1080p costs more than 720p. The generator shows the exact quote for your chosen settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'My video mixed up the two roles or changed a face. How do I fix it?',
        a: 'Three fixes cover most cases. If the roles are swapped, re-upload the photos in the right order — salesman 1 first, salesman 2 second. If a face drifts mid-clip, use a higher-contrast photo with even lighting and no other people in frame. If it keeps failing, switch to another available model in the generator; each model casts reference photos a little differently.',
      },
      {
        q: 'Who says “That is the scenario of the best case”?',
        a: 'The salesmen say it in the sketch, right after the customer offers to pay in full — a deadpan pause before the celebration. The line became a second meme of its own in late 2026, used as a caption for any piece of good news.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to run the Bubu Mobile counter?',
  },
  zh: {
    showNotes:
      '上面两张照片示范了该上传什么——每张一个人、正对镜头。模板视频由两名销售员表演：照片一担任领唱口号的销售员 1，照片二担任加入庆祝的销售员 2。上传类似照片，下面示例视频里的手机店、口号和舞蹈原样保留，两个角色换成你的人。只上传一张照片时，你站销售员 1 的位置，另一个角色由原班阵容补齐。',
    showcaseHeading: '从两张日常照片，到手机店双人组',
    showcaseIntro:
      '下面的生成器会把 He Wanna Pay Full Price 模板视频里的两个角色换成你照片里的人。它需要两张清晰的人像——这里展示了什么样的照片合适，以及它能生成的效果。',
    showcaseFigure: ['用这类人像生成的示例效果', '用这类人像生成的示例效果'],
    beatsHeading: '拆开看：这个小品的三拍',
    beatsIntro:
      '了解小品的三拍结构，选照片时就知道谁适合哪个角色。整段约十五秒，保留原版店内音效。',
    beats: [
      {
        label: '第一拍 · 推销',
        p: '两名穿同款宝蓝色 polo 衫的销售员在明亮的手机店里推销分期付款，顾客敲敲柜台，平静地说想今天直接付全款。',
      },
      {
        label: '第二拍 · 停顿',
        p: '一拍长长的沉默。两位销售员对视一眼，面无表情地甩出那句自己走红了的台词：「That is the scenario of the best case」。',
      },
      {
        label: '第三拍 · 庆祝',
        p: '他们抓住彼此的手、蹲下起舞，反复吟唱「He wanna pay full price」，最后在手机墙前摆出胜利造型。',
      },
    ],
    tutorialHeading: '如何制作 He Wanna Pay Full Price 视频',
    tutorial: [
      {
        h: '准备两张人像',
        p: '选清晰、正对镜头的照片，每张一个人，至少 300×300 像素，JPG、PNG 或 WebP。顺序很重要：照片一是领唱口号的销售员 1，照片二是加入庆祝的销售员 2。',
      },
      {
        h: '确认参数',
        p: '这个系列默认跟随模板视频为 16:9、十五秒。选好清晰度——720p 是标准导出——提交前会显示本次生成的积分报价。',
      },
      {
        h: '生成并检查双人组',
        p: '点击生成视频，等待几分钟。重点检查三件事：口号由你的销售员 1 带起、销售员 2 在节拍上加入、两张脸到最后一帧都保持一致。不满意就换张照片重新生成——失败的单子会自动退积分。',
      },
    ],
    storyHeading: '「He Wanna Pay Full Price」为什么全网爆火',
    whatTitle: '这个趋势是什么',
    whatBody:
      '「He Wanna Pay Full Price」出自 SNL 小品「Bubu Mobile」，2026 年 11 月 7 日在 Druski 首次主持的那期《周六夜现场》首播。Marcello Hernández 和 Druski 饰演手机店销售员，Mikey Day 饰演坚持付全价的顾客，顾客一开口，销售员们就用一段深蹲舞庆祝，吟唱声成了这个季度的背景音。完整小品四分半钟，全网循环播放的是那十五秒的口号段落。',
    whyTitle: '它为什么爆火',
    whyBody:
      '这句口号的意思是「有别人替你付了全款」——男友替你付美甲费、爸爸掏出百元大钞、客户从不要求打折。每种关系、每种职业都能找到自己的使用场景。口号是固定的一句词配一段固定的舞，换个字幕就是一个新段子，绿幕版本又让销售员能站进任何背景。三周之内话题播放量突破 5150 万、视频超过 7600 条，NFL 球员都在比赛直播里跳了起来。',
    timelineTitle: '从播出到巅峰的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月初，趋势仍在巅峰：字幕版一天内仍能拿到六位数播放，音源已被超过 15 万条视频使用，那句顺口甩出的「That is the scenario of the best case」也自己长成了第二个梗，专门配各种好消息。小商家把这段舞发在最贵的菜品旁边。它也叫 bubu mobile、he wants to pay full price 或 #hewannapayfullprice。',
    promptTitle: '这条视频背后的提示词',
    promptIntro:
      '模板视频自带提示词，通常你不需要输入任何内容。如果想从零搭建自己的版本，下面是复刻手机店小品所用的参考提示词：',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 He Wanna Pay Full Price 视频按输出秒数和所选模型的费率计费，所以完整的十五秒比短版本贵，1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    faqTitle: 'He Wanna Pay Full Price 常见问题',
    faq: [
      {
        q: '「He Wanna Pay Full Price」是什么梗？',
        a: '一段出自 SNL 小品「Bubu Mobile」的十五秒手机店桥段：两名宝蓝色 polo 衫的销售员推销分期付款，顾客说想直接付全款，销售员们用深蹲舞庆祝，反复吟唱「He wanna pay full price」。在 TikTok 上这句话表示「有别人替你付了全款」。',
      },
      {
        q: '「He Wanna Pay Full Price」出自哪里？',
        a: '出自《周六夜现场》。小品「Bubu Mobile」于 2026 年 11 月 7 日首播，正是 Druski 第一次主持 SNL 的那一期，Marcello Hernández 饰演他的销售员搭档，Mikey Day 饰演顾客。SNL 官方账号当晚发布了片段。',
      },
      {
        q: '生成器需要几张照片？',
        a: '两张。模板视频由两名销售员表演，照片一担任领唱口号的销售员 1，照片二担任加入庆祝的销售员 2——上传顺序决定谁演哪个角色。只上传一张照片时，你演销售员 1，另一个角色由原班阵容补齐。',
      },
      {
        q: '什么样的照片效果最好？',
        a: '每张照片一个人、正对镜头、光线充足，至少 300×300 像素，JPG、PNG 或 WebP。销售员的照片最好带牙齿的笑容，因为口号由他带。裁掉画面里的其他人——动作、手机店和音效都来自模板，需要看清的只有脸。',
      },
      {
        q: '可以把女生或宠物放进两个角色吗？',
        a: '可以。生成器会保留每个人的脸和性别，把他们放进场景；宠物则保留整个头和身体、直立穿上 polo 衫。口号音效仍是小品里的原版男声，不喜欢可以关掉声音。',
      },
      {
        q: '生成一条 He Wanna Pay Full Price 视频要多少积分？',
        a: '按输出秒数和所选模型的费率计费，完整的十五秒比短版本贵，1080p 比 720p 贵。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '视频里两个角色搞反了，或者人脸变了，怎么解决？',
        a: '三种情况分别处理：角色反了，按正确顺序重新上传照片——先销售员 1、后销售员 2；人脸中途变化，换一张光线均匀、对比度更高、画面里没有其他人的照片；反复失败就在生成器里换一个模型，不同模型对人像照片的处理方式略有差异。',
      },
      {
        q: '「That is the scenario of the best case」是谁说的？',
        a: '是小品里的销售员说的——顾客提出付全款之后、庆祝开始之前，一拍面无表情的停顿里甩出的台词。2026 年 11 月底这句话自己长成了第二个梗，专门用来配各种好消息。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好站上 Bubu Mobile 的柜台了吗？',
  },
};

export async function HeWannaPayFullPriceSeries({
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
  const t = <K extends keyof SeriesCopy>(key: K): SeriesCopy[K] =>
    zh ? copy.zh[key] : localize(copy.en[key]);
  const name = template.name;
  const url = localizedSiteUrl(templatePath(template.id), locale);
  const base = new URL(
    '/media/templates/he-wanna-pay-full-price/',
    envConfigs.app_url
  ).href;
  const sampleVideo = new URL(
    '/media/templates/he-wanna-pay-full-price/he-wanna-pay-full-price-bubu-mobile.mp4',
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
    '@type': 'VideoObject',
    '@id': `${url}#sample`,
    name: `${name} — sample result`,
    description: `${name} · ${t('showcaseFigure')[0]} · ${t('showcaseIntro')}`,
    thumbnailUrl: `${base}he-wanna-pay-full-price-bubu-mobile-poster.jpg`,
    contentUrl: `${base}he-wanna-pay-full-price-bubu-mobile.mp4`,
    duration: 'PT15S',
    uploadDate: '2026-12-05T00:00:00Z',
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
          <div className="meme-series-showcase">
            {SHOWCASE_PHOTOS.map((photo) => (
              <figure key={photo.src} className="meme-series-photo">
                <img
                  src={photo.src}
                  alt={label(photo.alt)}
                  width={480}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{label(photo.label)}</figcaption>
              </figure>
            ))}
            <figure className="meme-series-result">
              <div className="meme-sample-media">
                <LazyVideo
                  src={sampleVideo}
                  poster="/media/templates/he-wanna-pay-full-price/he-wanna-pay-full-price-bubu-mobile-poster.jpg"
                  sound
                />
              </div>
              <figcaption>{t('showcaseFigure')[0]}</figcaption>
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
          <ol className="meme-series-beats" role="list">
            {t('beats').map((beat) => (
              <li key={beat.label}>
                <b>{beat.label}</b>
                <p>{beat.p}</p>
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
          <h3>{t('promptTitle')}</h3>
          <p>{t('promptIntro')}</p>
          <pre className="meme-series-prompt">{RECOMMENDED_PROMPT}</pre>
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

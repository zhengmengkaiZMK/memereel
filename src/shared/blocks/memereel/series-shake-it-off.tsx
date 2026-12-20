import { localizedSiteUrl } from '@/shared/lib/seo';
import { getSeriesText } from './content/series';
import { ArrowUpRight, ChevronDown, ChevronRight, ImagePlus } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { templatePath, type CatalogTemplate } from '@/shared/blocks/memereel/catalog';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';

// Dedicated series landing page for the shake-it-off-dance keyword. The
// section order and wording are intentionally different from the shared
// template-detail layout so search engines do not read it as a templated
// copy: generator first, photo-to-video showcase, the hosted sample list,
// a tutorial, the trend story, then a keyword FAQ with FAQPage schema.
type SampleClip = {
  slug: string;
  name: readonly [string, string];
  duration: number;
  views: string;
  source?: string;
};

const SAMPLE_CLIPS: readonly SampleClip[] = [
  {
    slug: 'shake-it-off-dance-metro-original',
    name: ['The real metro trio', '地铁真实三人组'],
    duration: 13,
    views: '2.7M',
    source: 'https://www.tiktok.com/@s_ava11/video/7712116193053789446',
  },
  {
    slug: 'shake-it-off-dance-adam-sandler',
    name: ['Adam Sandler trio', '亚当·桑德勒三人组'],
    duration: 13,
    views: '11M',
    source: 'https://www.tiktok.com/@peterpool90',
  },
  {
    slug: 'shake-it-off-dance-harry-potter',
    name: ['Hogwarts professors', '霍格沃茨教授组'],
    duration: 12,
    views: '989K',
  },
  {
    slug: 'shake-it-off-dance-breaking-bad',
    name: ['Breaking Bad cast', '《绝命毒师》组'],
    duration: 13,
    views: '922K',
  },
  {
    slug: 'shake-it-off-dance-brooklyn-99',
    name: ['Brooklyn Nine-Nine', '《神烦警探》组'],
    duration: 14,
    views: '845K',
  },
  {
    slug: 'shake-it-off-dance-power',
    name: ['Power cast', '《权欲》组'],
    duration: 14,
    views: '393K',
  },
  {
    slug: 'shake-it-off-dance-big-bang-theory',
    name: ['The Big Bang Theory', '《生活大爆炸》组'],
    duration: 13,
    views: '277K',
  },
  {
    slug: 'shake-it-off-dance-impractical-jokers',
    name: ['Impractical Jokers', '《整蛊总动员》组'],
    duration: 13,
    views: '259K',
  },
  {
    slug: 'shake-it-off-dance-prison-break',
    name: ['Prison Break', '《越狱》组'],
    duration: 12,
    views: '148K',
  },
];

const SHOWCASE_PHOTOS = [
  {
    src: '/media/templates/shake-it-off-dance/showcase-photo-front.jpg',
    alt: [
      'Front-dancer example photo: a man in a Yankees tee and blue shorts',
      '前排舞者示例照片：穿洋基队 T 恤和蓝色短裤的男士',
    ],
    label: ['Photo 1 · front dancer', '照片 1 · 前排主角'],
  },
  {
    src: '/media/templates/shake-it-off-dance/showcase-photo-left.jpg',
    alt: [
      'Back-left dancer example photo: a young man in a grey hoodie',
      '后排左侧舞者示例照片：穿灰色连帽衫的年轻人',
    ],
    label: ['Photo 2 · back left', '照片 2 · 后排左侧'],
  },
  {
    src: '/media/templates/shake-it-off-dance/showcase-photo-right.jpg',
    alt: [
      'Back-right dancer example photo: a tall man in a striped sweater vest',
      '后排右侧舞者示例照片：穿条纹针织背心的高个男士',
    ],
    label: ['Photo 3 · back right', '照片 3 · 后排右侧'],
  },
];

const RECOMMENDED_PROMPT = `The Shake It Off dance in a grand old metro station, vertical: marble arches on both sides, a white vaulted ceiling with a long row of lamps, a polished brown floor. Image 1 is in front in the middle, Image 2 behind on the left and Image 3 behind on the right. It starts on a close-up of the one in front, then the camera glides back until all three are in frame head to toe, hands on hips. The one in front opens both arms wide. All three drop into a wide squat and throw one fist up after the other, lean forward and hop on one leg with the arms swinging across, then turn sideways and strut on the spot, looking back at the camera. One continuous handheld shot, commuters walking past in the background without looking. Keep the faces, hair, skin tone, build and clothes from the photos, the same people from the first frame to the last. No text, no captions, no watermark. Audio: an upbeat pop song with a brass hook and hard claps.`;

const TIMELINE: readonly { date: string; en: string; zh: string }[] = [
  {
    date: '2025-03-07',
    en: '@s_ava11 posts an earlier trio dance cut to “Shake It Off”. That upload becomes the sound — more than 620,000 videos use it by December 2026.',
    zh: '@s_ava11 发布一段配《Shake It Off》的早期三人舞，成为流行音源——到 2026 年 12 月已有超过 62 万条视频使用。',
  },
  {
    date: '2026-11-25',
    en: 'The metro-station version drops: burgundy blazer in front, two friends behind. 2.7M plays.',
    zh: '地铁站版本上线：酒红西装在前，两位朋友在后。播放 270 万。',
  },
  {
    date: '2026-11-26',
    en: '@peterpool90 puts an AI Adam Sandler into the same clip as “Goofin it off”. 11M plays, 2M likes — the AI version outgrows the original.',
    zh: '@peterpool90 用 AI 把亚当·桑德勒放进同一条视频，取名「Goofin it off」。播放 1100 万、点赞 200 万——AI 版反超原版。',
  },
  {
    date: '2026-11-28',
    en: 'A CapCut template appears and the Suits cast reaches 1.3M plays.',
    zh: 'CapCut 模板出现，《金装律师》剧组版本拿到 130 万播放。',
  },
  {
    date: '2026-11-29',
    en: 'The Hunger Games cast becomes the biggest film version so far at 2.8M plays.',
    zh: '《饥饿游戏》剧组版达到 280 万播放，成为最大的影视剧组版本。',
  },
  {
    date: '2026-11-30',
    en: '@s_ava11 dances it once more one station over, captioned “You’ve scrolled to the original”.',
    zh: '@s_ava11 换一个车站再跳一次，配文「你已经刷到原版了」。',
  },
];

type SeriesCopy = {
  showNotes: string;
  showcaseHeading: string;
  showcaseIntro: string;
  showcaseFigure: readonly string[];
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
      'The three photos above are examples of what to upload — one person per shot, facing the camera. Uploading photos like these casts the trio in the sample video below: the same station, the same routine, your people in every spot. Upload one photo and you take the front spot while the original two stay behind.',
    showcaseHeading: 'From three everyday photos to the subway trio',
    showcaseIntro:
      'The generator below replaces the dancers in the Shake It Off template video with the people in your photos. It needs one to three clear portraits — here is the kind of photo that works, and the video it produces.',
    showcaseFigure: [
      'Example result built from portraits like these',
      '用这类人像照片生成的示例效果',
    ],
    listHeading: 'Shake It Off dance video templates',
    listIntro:
      'Nine takes on the trend are hosted here. Every clip keeps the marble station, the thirteen-second routine and the original sound — only the cast changes. Watch any template, then generate your own version from your photos in the generator above.',
    listNote:
      'View counts are the TikTok plays reported when these clips were added. The clips are trend references, not licensed site footage.',
    tutorialHeading: 'How to make a Shake It Off dance video',
    tutorial: [
      {
        h: 'Prepare one to three portraits',
        p: 'Pick clear, front-facing photos with one person each and a plain background — at least 300 × 300 pixels, JPG, PNG or WebP. Fill the front spot first, because the video opens on that face, then add the back-left and back-right dancers.',
      },
      {
        h: 'Pick a template and check the settings',
        p: 'The series runs at 9:16 for vertical feeds, and the default duration follows the template video at 13 seconds. Choose a resolution — 720p is the standard export — and the credit quote appears before you submit.',
      },
      {
        h: 'Generate and check the trio',
        p: 'Click Generate Video and wait a few minutes. Watch for three things: the front dancer opens the clip, the camera pulls back to all three, and the faces stay consistent to the last frame. If something is off, swap the photo and run it again — failed renders are refunded automatically.',
      },
    ],
    storyHeading: 'Why the Shake It Off dance took over TikTok',
    whatTitle: 'What the dance is',
    whatBody:
      'The Shake It Off dance is a thirteen-second trio routine set to Taylor Swift’s “Shake It Off”, danced by three people in a busy marble subway station. One dancer starts alone: the camera opens on their face, glides back, and all three pump their fists, drop into a wide squat, hop and strut while commuters walk past without looking. The original was posted on November 25, 2026 by the Russian dancer @s_ava11 and reached 2.7M plays; an AI version with Adam Sandler beat it a day later at 11M.',
    whyTitle: 'Why it exploded',
    whyBody:
      'The format is a casting game. The station, the camera move, the steps and the sound never change — only who is dancing. That makes every new version instantly comparable: lawyers between rivals, a kid between the burglars from Home Alone, Dumbledore between Snape and McGonagall. Because AI tools can swap the cast from three photos, whole fandoms got their version within days, and the AI Adam Sandler clip was seen four times as often as the real video that started it.',
    timelineTitle: 'The timeline, from sound to peak',
    latestTitle: 'Where the trend stands now',
    latestBody:
      'As of early December 2026 the trend is at its peak: new casts still reach six-figure plays within a day, and the sound has been used in more than 620,000 videos. It is also known as the shake it off subway dance, the shake it off trio dance and the “goofin it off” trend.',
    promptTitle: 'The prompt behind the clip',
    promptIntro:
      'The template video carries its own prompt, so you usually generate without typing anything. If you build your own version from scratch, this is the reference prompt that produces the metro-trio framing:',
    creditsTitle: 'What a generation costs',
    creditsBody:
      'Generating a Shake It Off dance video bills per second of output at the rate of the model you pick, so a full thirteen-second clip costs more than a five-second one, and 1080p costs more than 720p. The exact credit quote for your settings appears in the generator before you submit, and failed renders are refunded automatically.',
    faqTitle: 'Shake It Off dance FAQ',
    faq: [
      {
        q: 'What is the Shake It Off dance?',
        a: 'A thirteen-second trio dance to Taylor Swift’s “Shake It Off”, performed by three people in a busy marble subway station — one dancer in front, two a step behind. The camera opens on the front dancer’s face, pulls back to all three, and they pump their fists, squat, hop and strut while commuters keep walking. The Russian dancer @s_ava11 posted the original on November 25, 2026.',
      },
      {
        q: 'Did Adam Sandler really do the Shake It Off dance?',
        a: 'No. The Adam Sandler clip is AI: @peterpool90 replaced the faces in the real metro video a day after it was posted. The person actually dancing is @s_ava11, who never met the actor. The same is true for every film and TV cast version you have seen.',
      },
      {
        q: 'How many photos does the generator need?',
        a: 'One to three. One photo puts you in the front spot with the original pair behind you. Two photos fill the front and back-left spots. Three photos replace the whole trio. Every extra slot is optional, so a solo photo still produces a complete clip.',
      },
      {
        q: 'What kind of photos work best?',
        a: 'One person per photo, face clearly visible, front-on and well lit, at least 300 × 300 pixels. Crop out anyone else in the frame. A plain background helps the model keep each dancer consistent from the first frame to the last — the moves and the station come from the template, so only the faces and clothes need to read clearly.',
      },
      {
        q: 'How many credits does a Shake It Off dance video cost?',
        a: 'The cost is billed per second of output at the selected model’s rate, so a full-length clip costs more than a short one and 1080p costs more than 720p. The generator shows the exact quote for your chosen settings before you submit, and a failed render is refunded automatically.',
      },
      {
        q: 'How long does generation take?',
        a: 'Usually a few minutes. You can watch the progress bar in the generator, and the finished clip also lands in your generation history, so it is safe to close the page. If a render fails, the credits come back to your balance automatically.',
      },
      {
        q: 'My video has the wrong number of dancers or a face that changes. How do I fix it?',
        a: 'Three fixes cover most cases. If a dancer disappears, your photo probably had more than one person or a cropped face — re-shoot it solo and front-on. If a face drifts mid-clip, try a higher-contrast photo with even lighting. If the result keeps failing, switch to another available model in the generator; each model casts reference photos a little differently.',
      },
      {
        q: 'Where was the Shake It Off dance filmed?',
        a: 'In a metro station, most likely in Moscow — the route map above the dancers in @s_ava11’s second clip lists Moscow stations. The AI versions reuse the same marble hall, often with Christmas garlands added in newer clips.',
      },
      {
        q: 'Can MemeReel guarantee the result matches the original video 100%?',
        a: 'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
      },
    ],
    next: 'Ready to take the front spot in the Shake It Off dance?',
  },
  zh: {
    showNotes:
      '上面三张照片示范了该上传什么——每张一个人、正对镜头。上传类似照片，就能把下面示例视频里的三人换成你的人：车站不变、动作不变、音乐不变，每个位置都是你的主角。只上传一张照片时，你站前排，身后保留原班两人。',
    showcaseHeading: '从三张日常照片，到地铁三人舞',
    showcaseIntro:
      '下面的生成器会把 Shake It Off 模板视频里的舞者换成你照片里的人。它需要一到三张清晰的人像——这里展示了什么样的照片合适，以及它能生成的效果。',
    showcaseFigure: ['用这类人像生成的示例效果', '用这类人像生成的示例效果'],
    listHeading: 'Shake It Off 舞蹈视频模板',
    listIntro:
      '本站收录了这一趋势的九个版本。每条视频都保留大理石车站、十三秒的动作和原声——只有阵容不同。先看模板，再到上方生成器用自己的照片生成你的版本。',
    listNote:
      '播放量是收录这些视频时统计的 TikTok 数据。这些片段是趋势参考，不是本站授权素材。',
    tutorialHeading: '如何制作 Shake It Off 舞蹈视频',
    tutorial: [
      {
        h: '准备一到三张人像',
        p: '选清晰、正对镜头的照片，每张一个人、背景干净——至少 300×300 像素，JPG、PNG 或 WebP。先填前排位置，因为视频开场就是这张脸，再补后排左、后排右两位舞者。',
      },
      {
        h: '选模板并确认参数',
        p: '这个系列是 9:16 竖屏，默认时长跟随模板视频为 13 秒。选好清晰度——720p 是标准导出——提交前会显示本次生成的积分报价。',
      },
      {
        h: '生成并检查三人舞',
        p: '点击生成视频，等待几分钟。重点检查三件事：前排主角开场、镜头拉开出现三人、人脸到最后一帧都保持一致。不满意就换张照片重新生成——失败的单子会自动退积分。',
      },
    ],
    storyHeading: 'Shake It Off 舞蹈为什么在 TikTok 爆火',
    whatTitle: '这段舞蹈是什么',
    whatBody:
      'Shake It Off 舞蹈是一段十三秒的三人组动作，配乐是 Taylor Swift 的《Shake It Off》，地点是一条人流不断的大理石地铁站。一位舞者先单独开场：镜头对着他的脸，然后向后滑开，三个人一起挥拳、深蹲、跳跃、踏步，路过的乘客毫无反应。原版由俄罗斯舞者 @s_ava11 于 2026 年 11 月 25 日发布，播放 270 万；一天后亚当·桑德勒的 AI 版本以 1100 万播放反超。',
    whyTitle: '它为什么爆火',
    whyBody:
      '这个格式本质上是一场「选角游戏」。车站、运镜、舞步和音乐永远不变，变的只是谁在跳。这让每个新版本都能立刻被比较：律师站在对手中间，小孩站在被他整过的两个笨贼中间，邓布利多站在斯内普和麦格中间。AI 工具让换阵容只需要三张照片，各个剧粉群体几天内都拿到了自己的版本，AI 亚当·桑德勒的播放量是原版的四倍。',
    timelineTitle: '从音源到巅峰的时间线',
    latestTitle: '趋势现状',
    latestBody:
      '截至 2026 年 12 月初，趋势仍在巅峰：新版本一天内仍能拿到六位数播放，这段音源已被超过 62 万条视频使用。它也被称为 shake it off subway dance、shake it off trio dance，以及「goofin it off」。',
    promptTitle: '这条视频背后的提示词',
    promptIntro:
      '模板视频自带提示词，通常你不需要输入任何内容。如果想从零搭建自己的版本，下面是生成地铁三人舞构图所用的参考提示词：',
    creditsTitle: '生成一次要多少积分',
    creditsBody:
      '生成 Shake It Off 舞蹈视频按输出秒数和所选模型的费率计费，所以完整的十三秒比五秒贵，1080p 比 720p 贵。提交前生成器会显示你所选参数的准确报价，失败的单子自动退积分。',
    faqTitle: 'Shake It Off 舞蹈常见问题',
    faq: [
      {
        q: 'Shake It Off 舞蹈是什么？',
        a: '一段十三秒的三人舞，配乐是 Taylor Swift 的《Shake It Off》，由三个人在人流不断的大理石地铁站里完成——一人在前，两人在后。镜头先对准前排舞者的脸，再拉开到三人，他们挥拳、深蹲、跳跃、踏步，乘客照常路过。原版由俄罗斯舞者 @s_ava11 于 2026 年 11 月 25 日发布。',
      },
      {
        q: '亚当·桑德勒真的跳了 Shake It Off 舞吗？',
        a: '没有。那段是 AI 视频：原版地铁视频发布一天后，@peterpool90 用 AI 替换了真人的脸。真正在跳舞的是 @s_ava11，他和这位演员素不相识。你看过的所有影视剧组版本也是同样的做法。',
      },
      {
        q: '生成器需要几张照片？',
        a: '一到三张。一张照片让你站前排，身后保留原班两人；两张填满前排和后排左；三张替换整个三人组。每个位置都是可选的，所以单张照片也能生成完整视频。',
      },
      {
        q: '什么样的照片效果最好？',
        a: '每张照片一个人、正对镜头、光线充足，至少 300×300 像素，裁掉画面里的其他人。干净的背景能让模型把每位舞者从头到尾保持一致——动作和车站来自模板，需要看清的只有脸和衣服。',
      },
      {
        q: '生成一条 Shake It Off 舞蹈视频要多少积分？',
        a: '按输出秒数和所选模型的费率计费，完整长度比短版本贵，1080p 比 720p 贵。提交前生成器会显示所选参数的准确报价，失败的单子自动退积分。',
      },
      {
        q: '生成要等多久？',
        a: '通常几分钟。生成器里有进度条，成片也会出现在生成记录里，关掉页面也没关系。渲染失败时积分会自动回到余额。',
      },
      {
        q: '视频里舞者数量不对，或者人脸变了，怎么解决？',
        a: '三种情况分别处理：舞者少了，多半是照片里不止一个人或脸被裁掉——重新拍一张单人正脸照；人脸中途变化，换一张光线均匀、对比度更高的照片；反复失败就在生成器里换一个模型，不同模型对人像照片的处理方式略有差异。',
      },
      {
        q: 'Shake It Off 舞蹈是在哪里拍的？',
        a: '在地铁站里，大概率是莫斯科——@s_ava11 第二条视频中舞者头顶的线路图列出了莫斯科的车站。AI 版本沿用同一座大理石车站，较新的版本还加了圣诞花环。',
      },
      {
        q: '网站能否100%保证成品效果与原片完全一致？',
        a: 'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。',
      },
    ],
    next: '准备好站进 Shake It Off 舞蹈的前排了吗？',
  },
};

export async function ShakeItOffSeries({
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
  const listUrl = localizedSiteUrl('/templates', locale);
  const base = new URL('/media/templates/shake-it-off-dance/', envConfigs.app_url)
    .href;
  const sampleVideo = new URL(
    '/media/templates/shake-it-off-dance/shake-it-off-dance-metro-original.mp4',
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
    itemListElement: SAMPLE_CLIPS.map((clip, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'VideoObject',
        name: label(clip.name),
        description: `${name} · ${label(clip.name)} · ${t('listIntro')}`,
        thumbnailUrl: `${base}${clip.slug}-poster.jpg`,
        contentUrl: `${base}${clip.slug}.mp4`,
        duration: `PT${clip.duration}S`,
        uploadDate: '2026-12-04T00:00:00Z',
      },
    })),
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
                  poster="/media/templates/shake-it-off-dance/shake-it-off-dance-metro-original-poster.jpg"
                  sound
                />
              </div>
              <figcaption>{t('showcaseFigure')[0]}</figcaption>
            </figure>
          </div>
          <p className="meme-series-note">{t('showNotes')}</p>
        </section>

        <section className="meme-series-section" aria-labelledby="series-list">
          <h2 id="series-list">{t('listHeading')}</h2>
          <p>{t('listIntro')}</p>
          <ul className="meme-series-list">
            {SAMPLE_CLIPS.map((clip) => (
              <li key={clip.slug} className="meme-series-clip">
                <div className="meme-sample-media">
                  <LazyVideo
                    src={`/media/templates/shake-it-off-dance/${clip.slug}.mp4`}
                    poster={`/media/templates/shake-it-off-dance/${clip.slug}-poster.jpg`}
                    quality="card"
                    sound
                  />
                  <span className="meme-template-duration">
                    0:{String(clip.duration).padStart(2, '0')}
                  </span>
                </div>
                <b>{label(clip.name)}</b>
                <span>
                  {clip.views} · TikTok
                  {clip.source && (
                    <a
                      href={clip.source}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label(clip.name)}
                    >
                      {' '}
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </span>
              </li>
            ))}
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

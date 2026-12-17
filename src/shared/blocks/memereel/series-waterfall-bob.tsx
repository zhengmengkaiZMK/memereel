import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ImagePlus,
} from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';
import { localizedSiteUrl } from '@/shared/lib/seo';
import { getFalKlingV4VideoCost } from '@/shared/lib/video-cost';
import { getAllConfigs } from '@/shared/models/config';

import { templatePath, type CatalogTemplate } from './catalog';
import { getTemplateDetail } from './content/detail';
import { TemplateStudio } from './template-studio';

export async function WaterfallBobSeries({
  locale,
  template,
}: {
  locale: string;
  template: CatalogTemplate;
}) {
  const t = (en: string, zh: string) => (locale === 'zh' ? zh : en);
  const copy = getTemplateDetail(template.id, locale);
  const url = localizedSiteUrl(templatePath(template.id), locale);
  const portrait =
    '/media/templates/waterfall-bob-haircut/showcase-photo-1.webp';
  const sample = t('Café window selfie', '咖啡馆窗边自拍');
  const configs = await getAllConfigs();
  const duration = template.generator.preferredDuration;
  const price = (tier: string) =>
    getFalKlingV4VideoCost(tier, duration, configs);
  const cost =
    configs.fal_kling_v4_enabled === 'true'
      ? t(
          `For five seconds on Kling v4, budget ${price('720p')} credits at 720p or ${price('1080p')} at 1080p. `,
          `以 Kling v4 生成 5 秒为例，720p 需要 ${price('720p')} 积分，1080p 需要 ${price('1080p')} 积分。`
        )
      : t(
          'On December 12, 2026, five seconds on Kling v4 cost 25 credits at 720p or 30 at 1080p. ',
          '按 2026 年 12 月 12 日的费率，Kling v4 生成 5 秒视频，720p 需要 25 积分，1080p 需要 30 积分。'
        );
  const steps = [
    [copy.guideTitle, copy.guideBody],
    [
      t('Upload one portrait', '上传一张单人照'),
      t(
        'Sign in and choose a JPG, PNG or WebP. Your photo supplies the person. The template supplies the café, camera movement and timing, so you can take your photo at home.',
        '登录后上传一张 JPG、PNG 或 WebP。照片决定谁出镜，模板提供咖啡馆背景、镜头运动和变发节奏。在家拍的照片就能用。'
      ),
    ],
    [
      t('Watch the shoulder line', '生成后对照肩线'),
      t(
        'Keep 9:16 and five seconds. Check the credit quote and click Generate Video. Watch where the ends land as the head turns, then download the take you like.',
        '保留 9:16 和 5 秒，核对积分后点击生成视频。回放时留意转头那一刻发尾落在肩线上方多少，满意后再下载。'
      ),
    ],
  ];
  const timeline = [
    [
      '2026-05-20',
      'Who What Wear',
      'https://www.whowhatwear.com/beauty/hair/waterfall-bob',
      t(
        'A beauty editor saw Carey Mulligan wearing loose waves on short hair and called the look a waterfall bob.',
        '美妆编辑看到 Carey Mulligan 的照片，把自己留长发时喜欢的松弛波纹和短发联系起来，称它为 waterfall bob。'
      ),
    ],
    [
      '2026-10-17',
      'ELLE UK',
      'https://www.elle.com/uk/beauty/hair/a74156582/waterfall-bob/',
      t(
        'After Paris Fashion Week, ELLE spotted the cut on Naomi Watts in the front row and on other guests.',
        '巴黎时装周后，ELLE 写到前排的 Naomi Watts 和其他来宾都梳起了这种发型。'
      ),
    ],
    [
      '2026-12-09',
      'Vogue',
      'https://www.vogue.com/article/waterfall-bob',
      t(
        'Stylists explained the winter look. The bottom edge still looks full, with just enough layering inside to let the waves move.',
        '发型师解释了冬季流行的剪法。底边保留厚度，内部只剪少量层次，让波纹随着转头轻轻摆动。'
      ),
    ],
  ];
  const why = t(
    'Watch the grey sweater. The moment the hair lifts off it, you can judge the length against a familiar landmark. That makes a five-second clip easy to send to a friend with one question, “Would you go any shorter?” The dates below track the haircut in the beauty press. No single first TikTok or Reels upload has been verified.',
    '盯着灰毛衣看，发尾一离开肩膀，短了多少就一目了然。把这五秒转给朋友，顺手就能问一句「还要再短点吗？」下列时间记录的是发型在美妆媒体上的传播，目前没有可靠资料能确认首条 TikTok 或 Reels 变发视频。'
  );
  const faq = [
    [
      t(
        'What is a waterfall bob haircut?',
        'Waterfall Bob Haircut 是什么发型？'
      ),
      t(
        'A waterfall bob falls between the chin and shoulders. Subtle inner layers let the hair bend in loose S shapes while the ends look full. In this sample the ends sit just above the shoulders.',
        '瀑布波波头的长度通常在下巴和肩膀之间。内部的细微层次让头发呈松散的 S 形，发尾仍显饱满。示例里的长度刚好在肩膀上方。'
      ),
    ],
    [
      t('How many credits does the video cost?', '生成一次要多少积分？'),
      cost +
        t(
          'The quote below Generate Video depends on the model, resolution and output length. Check it before submitting. A new take after a successful render costs credits again.',
          '生成按钮下方会按模型、分辨率和输出秒数显示本次报价，请在提交前核对。成功出片后重新生成会再次扣费。'
        ),
    ],
    [
      t(
        'Why do long strands stay on my shirt?',
        '为什么衣服上还留着几缕长发？'
      ),
      t(
        'Hair can blend into a scarf, lapel or dark fabric. Take off the scarf, bring both sections of hair forward and retake the photo against a contrasting shirt.',
        '围巾、翻领和深色衣料容易与头发混在一起。摘掉围巾，把两侧头发拨到胸前，换一件与发色反差明显的上衣再拍。'
      ),
    ],
    [
      t('What if my face changes during the turn?', '转头时五官变了怎么办？'),
      t(
        'Use a near-front view with both eyes and the jaw visible. Switch off beauty filters and move the phone back a little to reduce wide-angle distortion.',
        '改用接近正面的照片，露出双眼和下颌线。关掉美颜，把手机拿远一点，减轻近距离广角变形。'
      ),
    ],
    [
      t('Can I use a photo with curls or short hair?', '卷发或短发也能试吗？'),
      t(
        'Yes. Show your natural texture dry and loose. If your ends already sit at your jaw, look for a change in the wave. Longer hair gives a more obvious length change.',
        '可以。用自然干发、披发的照片。如果原本就短到下巴，主要看波纹的变化。用长发照会更容易看出长度差。'
      ),
    ],
    [
      t('Can I show the result to a stylist?', '可以把成片带去理发店吗？'),
      t(
        'Save a frame after the hair settles. Point out the gap above your shoulder and ask where your own hair would sit air-dried. The AI preview cannot predict shrinkage or density.',
        '等发尾落稳后截一帧，指给发型师看想在肩膀上方留多少空隙，再问自己的头发自然干后会落在哪里。AI 预览无法准确预测发量和卷发回缩。'
      ),
    ],
    [
      t('How should I post it as a poll?', '发到社交平台怎么做投票？'),
      t(
        'Keep the long-haired opening, label it as an AI try-on and put “Keep the length or cut it?” above the head. Leave the shoulders clear so viewers can compare.',
        '保留长发开场，注明 AI 试发型，把「留长还是剪短？」放在头顶上方。别让投票贴纸挡住肩线，方便朋友对比。'
      ),
    ],
    [
      t(
        'Can MemeReel guarantee the result matches the original video 100%?',
        '网站能否100%保证成品效果与原片完全一致？'
      ),
      t(
        'Every video effect on MemeReel is rigorously tested before it goes live, but current AI technology still hallucinates at times — a small share of results may show slight distortion, invented motion, or unexpected approach toward people or objects you did not specify. MemeReel cannot 100% guarantee that the finished clip matches the preview frame by frame.',
        'MemeReel 的视频生成效果都是经过严格测试后上线的，但是由于目前 AI 技术仍然存在一定的幻觉，小部分成片可能存在轻微变形、编造动作，或意外接近你并未指定的人或物情况。MemeReel 不能 100% 保证成片与预览逐帧一致。'
      ),
    ],
  ];
  const tutorial = t(
    'How to make a Waterfall Bob Haircut video',
    '如何制作 Waterfall Bob Haircut 视频'
  );
  const story = t(
    'Why the Waterfall Bob Haircut trend caught on',
    'Waterfall Bob Haircut 为什么走红'
  );
  const video = {
    '@type': 'VideoObject',
    '@id': url + '#video',
    name: copy.headline + ' · ' + sample,
    description: copy.scene,
    thumbnailUrl: new URL(template.posterLarge, url).href,
    contentUrl: new URL(template.video, url).href,
    duration: 'PT5.03S',
    uploadDate: '2026-12-12T00:00:00+08:00',
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: t('Templates', '模板'),
            item: localizedSiteUrl('/templates', locale),
          },
          { '@type': 'ListItem', position: 2, name: copy.headline, item: url },
        ],
      },
      {
        '@type': 'WebApplication',
        '@id': url + '#generator',
        name: copy.headline,
        url,
        description: copy.summary,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Web',
        inLanguage: locale,
        provider: {
          '@type': 'Organization',
          name: 'MemeReel',
          url: envConfigs.app_url,
        },
        video: { '@id': video['@id'] },
      },
      video,
      {
        '@type': 'HowTo',
        '@id': url + '#tutorial',
        name: tutorial,
        image: new URL(portrait, url).href,
        step: steps.map(([name, text], i) => ({
          '@type': 'HowToStep',
          name,
          text,
          position: i + 1,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': url + '#faq',
        mainEntity: faq.map(([name, text]) => ({
          '@type': 'Question',
          name,
          acceptedAnswer: { '@type': 'Answer', text },
        })),
      },
    ],
  };
  return (
    <main className="meme-series bob-series">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <section className="meme-wrap" aria-labelledby="generator-heading">
        <header className="meme-detail-heading">
          <h1 id="generator-heading">{copy.headline}</h1>
          <p>{copy.summary}</p>
        </header>
        <TemplateStudio template={template.generator} />
      </section>
      <article className="meme-wrap meme-series-body">
        <nav className="meme-detail-crumbs" aria-label={copy.headline}>
          <Link href="/templates">{t('Templates', '模板')}</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{copy.headline}</span>
        </nav>
        <section className="meme-series-section">
          <h2>
            {t(
              'From long waves to a shoulder-skimming bob',
              '从披肩长发到肩上波波头'
            )}
          </h2>
          <div className="bob-comparison">
            <figure className="meme-series-versus-item">
              <img
                src={portrait}
                width={720}
                height={1280}
                loading="lazy"
                decoding="async"
                alt={t(
                  'Smiling woman with long dark hair over a grey sweater in a café',
                  '咖啡馆里穿灰毛衣微笑的女性，深色长发披在肩上'
                )}
              />
              <figcaption>
                {t(
                  'Sample portrait · taken from frame one',
                  '原图示例 · 截自视频首帧'
                )}
              </figcaption>
            </figure>
            <figure className="meme-series-versus-item">
              <div className="meme-sample-media">
                <LazyVideo
                  src={template.video}
                  poster={template.posterLarge}
                  controls
                  ariaLabel={video.name}
                />
              </div>
              <figcaption>
                {t('Video · watch the ends lift', '效果视频 · 留意发尾上移')}
              </figcaption>
            </figure>
            <div className="bob-notes">
              <h3>
                {t('What changes in five seconds?', '五秒里发生了什么？')}
              </h3>
              <p>{copy.scene}</p>
              <h3>{t('Put yourself in the shot', '换成自己怎么拍？')}</h3>
              <p>
                {t(
                  'Choose a selfie with a little space below your shoulders. You only need the before photo. The generator creates the shorter style as the clip plays.',
                  '选一张肩膀下方留有空间的自拍。只上传剪发前的照片即可，短发造型会在视频里逐渐出现。'
                )}
              </p>
              <a className="meme-button" href="#generator">
                <ImagePlus size={16} />
                {t('Try my photo', '上传我的照片')}
              </a>
            </div>
          </div>
        </section>
        <section className="meme-series-section">
          <h2>
            {t(
              'Waterfall Bob Haircut video templates',
              'Waterfall Bob Haircut 模板'
            )}
          </h2>
          <ul>
            <li className="meme-series-clip bob-clip">
              <div className="meme-sample-media">
                <LazyVideo
                  src={template.video}
                  poster={template.poster}
                  quality="card"
                  ariaLabel={sample}
                />
                <span className="meme-template-duration">0:05</span>
              </div>
              <div className="bob-notes">
                <h3>{sample}</h3>
                <p>
                  {t(
                    '1 portrait · 9:16 · Silent sample',
                    '1 张照片 · 9:16 · 无声示例'
                  )}
                </p>
                <p>
                  {t(
                    'A single, uninterrupted shot. For a group chat vote, pause on the last smile and compare it with the opening frame.',
                    '一镜到底。发到群聊里征求意见时，可以暂停在最后的微笑画面，和首帧对比。'
                  )}
                </p>
                <a className="meme-text-link" href="#generator">
                  {t('Use this template', '使用此模板')}{' '}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </li>
          </ul>
        </section>
        <section className="meme-series-section" id="tutorial">
          <h2>{tutorial}</h2>
          <ol className="meme-detail-steps" role="list">
            {steps.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <h3>{t('Recommended prompt', '推荐提示词')}</h3>
          <p>
            {t(
              'The template supplies the instructions automatically. This is the suggested wording for the café shot.',
              '模板会自动提供指令，不需要手动输入。下面是窗边自拍的英文参考提示词。'
            )}
          </p>
          <blockquote className="meme-series-prompt" lang="en">
            {template.generator.prompt}
          </blockquote>
          <Link
            className="meme-text-link"
            href="/blog/make-a-waterfall-bob-haircut-video"
          >
            {t('Read the photo and framing guide', '查看选图与构图教程')}{' '}
            <ArrowUpRight size={15} />
          </Link>
        </section>
        <section className="meme-series-section">
          <h2>{story}</h2>
          <p>{why}</p>
          <ol className="meme-series-timeline" role="list">
            {timeline.map(([date, source, href, body]) => (
              <li key={date}>
                <time dateTime={date}>{date}</time>
                <div>
                  <a className="meme-text-link" href={href}>
                    {source}
                  </a>{' '}
                  · {body}
                </div>
              </li>
            ))}
          </ol>
          <Link
            className="meme-text-link"
            href="/blog/why-the-waterfall-bob-haircut-trend-went-viral"
          >
            {t(
              'How the haircut became a before-and-after video',
              '从流行发型到变发短视频的故事'
            )}{' '}
            <ArrowUpRight size={15} />
          </Link>
        </section>
        <section className="meme-series-section" id="faq">
          <h2>
            {t('Waterfall Bob Haircut FAQ', 'Waterfall Bob Haircut 常见问题')}
          </h2>
          <div className="meme-detail-faq">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={17} aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <Link className="meme-text-link" href="/pricing#credits">
            {t('Credit pricing', '查看积分价格')} <ArrowUpRight size={15} />
          </Link>
        </section>
        <div className="meme-detail-action">
          <p>
            {t('Where would the ends sit on you?', '换成你，发尾会落在哪里？')}
          </p>
          <a href="#generator" className="meme-button">
            <ImagePlus size={16} />
            {t('Try the waterfall bob', '试试瀑布波波头')}
          </a>
        </div>
      </article>
    </main>
  );
}

import { ChevronRight, Play } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';

import {
  GILLA_PAGE,
  GILLA_BLOG_POSTS,
  GILLA_VIDEO_CARDS,
  GILLA_VIDEO_NAMES,
  gillaLabel,
  type GillaLang,
} from './content';
import { GillaStudio, GillaStarterShelf } from './studio';

const STEP_IMAGES = [1, 2, 3].map((n) => `/media/tools/gilla-pfp-maker/step-${n}.png`);

/**
 * Server-rendered body of the Gilla PFP Maker tool page.
 *
 * Structure mirrors how answer engines parse a page: one H1, question-shaped
 * H2/H3 headings, a direct answer sentence first, then tables and lists that
 * the JSON-LD in schema.ts mirrors.
 */
export function GillaPage({ lang }: { lang: GillaLang }) {
  const copy = GILLA_PAGE[lang];

  return (
    <article className="gilla-article">
      <nav className="meme-detail-crumbs" aria-label="Breadcrumb">
        <Link href="/">{copy.crumbHome}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{copy.crumbTools}</span>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">Gilla PFP Maker</span>
      </nav>

      <header className="meme-detail-heading">
        <h1>Gilla PFP Maker</h1>
        <p>{copy.lead}</p>
        <ul className="gilla-badges" aria-label={lang === 'zh' ? '产品要点' : 'Product highlights'}>
          {copy.badges.map((badge) => (
            <li key={badge}>{badge}</li>
          ))}
        </ul>
      </header>

      <GillaStudio lang={lang} initial={{}} />

      <GillaStarterShelf lang={lang} />

      <section className="meme-wrap meme-section" id="how-to" aria-labelledby="gilla-how">
        <div className="meme-section-heading">
          <h2 id="gilla-how">{copy.howTitle}</h2>
          <p>{copy.howIntro}</p>
        </div>
        <ol className="gilla-how-steps">
          {copy.steps.map((step, index) => (
            <li className="gilla-how-step" key={step.h}>
              <img src={STEP_IMAGES[index]} alt={step.h} width={520} height={520} loading="lazy" />
              <div>
                <h3>
                  <span className="gilla-step-num" aria-hidden="true">
                    {index + 1}
                  </span>
                  {step.h}
                </h3>
                <p>{step.p}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="meme-wrap meme-section" id="features" aria-labelledby="gilla-features">
        <div className="meme-section-heading">
          <h2 id="gilla-features">{copy.featuresTitle}</h2>
          <p>{copy.featuresIntro}</p>
        </div>
        <div className="gilla-feature-grid">
          {copy.features.map((feature) => (
            <section className="gilla-feature-card" key={feature.id}>
              <h3>{feature.title}</h3>
              <p>{feature.p}</p>
            </section>
          ))}
        </div>
      </section>

      <section className="meme-wrap meme-section" id="color-codes" aria-labelledby="gilla-codes">
        <div className="meme-section-heading">
          <h2 id="gilla-codes">{copy.codeTitle}</h2>
          <p>{copy.codeAnswer}</p>
        </div>
        <div className="gilla-table-wrap">
          <table className="gilla-table">
            <thead>
              <tr>
                <th scope="col">{lang === 'zh' ? '颜色码' : 'Code'}</th>
                <th scope="col">{lang === 'zh' ? '颜色' : 'Color'}</th>
                <th scope="col">{lang === 'zh' ? '名称' : 'Name'}</th>
              </tr>
            </thead>
            <tbody>
              {copy.codeTable.map((row) => (
                <tr key={row.code}>
                  <td className="gilla-table-code">{row.code}</td>
                  <td>
                    <span className="gilla-table-swatch" style={{ background: row.color }} aria-hidden="true" />
                    <code>{row.color}</code>
                  </td>
                  <td>{row.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{copy.codeNote}</p>
      </section>

      <section className="meme-wrap meme-section" id="export-sizes" aria-labelledby="gilla-export">
        <div className="meme-section-heading">
          <h2 id="gilla-export">{copy.exportTitle}</h2>
          <p>{copy.exportAnswer}</p>
        </div>
        <div className="gilla-table-wrap">
          <table className="gilla-table">
            <thead>
              <tr>
                <th scope="col">{lang === 'zh' ? '尺寸' : 'Size'}</th>
                <th scope="col">{lang === 'zh' ? '适用场景' : 'Best for'}</th>
              </tr>
            </thead>
            <tbody>
              {copy.exportTable.map((row) => (
                <tr key={row.size}>
                  <td>{row.size}</td>
                  <td>{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <section className="gilla-qa" aria-labelledby="gilla-transparent">
          <h3 id="gilla-transparent">{copy.transparentTitle}</h3>
          <p>{copy.transparentAnswer}</p>
        </section>
        <section className="gilla-qa" aria-labelledby="gilla-small">
          <h3 id="gilla-small">{copy.smallTitle}</h3>
          <p>{copy.smallAnswer}</p>
        </section>
      </section>

      <section className="meme-wrap meme-section" id="video-effects" aria-labelledby="gilla-video">
        <div className="meme-section-heading">
          <h2 id="gilla-video">{copy.videoTitle}</h2>
          <p>{copy.videoIntro}</p>
        </div>
        <div className="gilla-video-grid">
          {GILLA_VIDEO_CARDS.map((card) => (
            <Link className="gilla-video-card" href={card.href} key={card.href}>
              <img src={card.image} alt={GILLA_VIDEO_NAMES[lang][card.nameKey]} loading="lazy" />
              <span>
                {GILLA_VIDEO_NAMES[lang][card.nameKey]}
                <Play size={14} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <p className="gilla-field-sub">{copy.videoNote}</p>
      </section>

      <section className="meme-wrap meme-section" id="faq" aria-labelledby="gilla-faq">
        <div className="meme-section-heading">
          <h2 id="gilla-faq">{copy.faqTitle}</h2>
          <p>{copy.faqIntro}</p>
        </div>
        <div className="gilla-faq-list">
          {copy.faq.map((item) => (
            <section className="gilla-faq-item" key={item.q}>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
              {item.more && <p>{item.more}</p>}
            </section>
          ))}
        </div>
      </section>

      <section className="meme-wrap meme-section" id="blog" aria-labelledby="gilla-blog">
        <div className="meme-section-heading">
          <h2 id="gilla-blog">{copy.blogTitle}</h2>
          <p>{copy.blogNote}</p>
        </div>
        <div className="gilla-blog-cards">
          {GILLA_BLOG_POSTS.map((post) => (
            <Link className="gilla-blog-card" href={post.href} key={post.slug}>
              <h3>{gillaLabel(post.title, lang)}</h3>
              <span>{lang === 'zh' ? '阅读指南' : 'Read the guide'}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="meme-wrap gilla-final-cta">
        <a className="meme-button" href="#gilla-studio">
          {copy.cta}
        </a>
        <p className="gilla-field-sub">{copy.disclaimer}</p>
      </section>
    </article>
  );
}

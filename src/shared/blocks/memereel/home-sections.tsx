import {
  ArrowRight,
  ChevronDown,
  Clapperboard,
  Download,
  ImagePlus,
  Layers3,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';

export async function HowItWorks() {
  const t = await getTranslations('memeCatalog.steps');
  const steps = [
    { key: 'pick', icon: Layers3 },
    { key: 'upload', icon: ImagePlus },
    { key: 'download', icon: Download },
  ] as const;

  return (
    <section className="meme-wrap meme-section" aria-labelledby="how-it-works">
      <div className="meme-process">
        <div className="meme-section-heading">
          <h2 id="how-it-works">{t('title')}</h2>
          <p>{t('description')}</p>
        </div>
        <ol className="meme-step-grid">
          {steps.map(({ key, icon: Icon }) => (
            <li key={key}>
              <span className="meme-step-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3>{t(`${key}.title`)}</h3>
              <p>{t.rich(`${key}.description`, {
                picks: (label) => <Link href="/trends">{label}</Link>,
                templates: (label) => <Link href="/templates">{label}</Link>,
              })}</p>
              {key === 'upload' && <p>{t('upload.details')}</p>}
              {key === 'download' && (
                <p>{t.rich('download.details', {
                  pricing: (label) => <Link href="/pricing#credits">{label}</Link>,
                })}</p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export async function MemeFaq({
  pricing = false,
}: Readonly<{ pricing?: boolean }>) {
  const t = await getTranslations('memeCatalog');
  const items = t.raw('faq.items') as { question: string }[];
  const entries = items.map(({ question }, index) => ({ question, index }));
  const selected = pricing
    ? entries.filter(({ index }) => [3, 4, 10, 11].includes(index))
    : entries;

  return (
    <section
      className="meme-wrap meme-section meme-faq"
      aria-labelledby="common-questions"
    >
      <div className="meme-section-heading meme-heading-center">
        <h2 id="common-questions">
          {t(pricing ? 'pricing.faqTitle' : 'faq.title')}
        </h2>
      </div>
      <div className="meme-faq-list">
        {selected.map(({ question, index }) => (
          <details key={question}>
            <summary>
              {question}
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <p>
              {t.rich(`faq.items.${index}.answer`, {
                privacy: (children) => (
                  <Link href="/privacy-policy">{children}</Link>
                ),
                pricing: (children) => (
                  <Link href="/pricing#credits">{children}</Link>
                ),
              })}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

export async function CreateCallout() {
  const t = await getTranslations('memeCatalog.cta');
  return (
    <section className="meme-wrap meme-section" aria-labelledby="get-started">
      <div className="meme-final-cta">
        <Clapperboard aria-hidden="true" size={29} />
        <div>
          <h2 id="get-started">{t('title')}</h2>
          <p>{t('description')}</p>
        </div>
        <Link
          className="meme-button meme-create-cta-desktop"
          href="/#create"
        >
          {t('action')} <ArrowRight size={17} />
        </Link>
        <Link
          className="meme-button meme-create-cta-mobile"
          href="/templates"
        >
          {t('action')} <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}

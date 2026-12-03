import { Link } from '@/core/i18n/navigation';

export type GeneratorFactsCopy = {
  exampleTitle: string;
  inputLabel: string;
  outputLabel: string;
  input: string;
  outputCaption: string;
  templateLink: string;
  scopeTitle: string;
  scope: string[];
  priceTitle: string;
  price: string[];
  pricingLink: string;
};

export function GeneratorFacts({
  copy,
  media,
  templateHref,
}: {
  copy: GeneratorFactsCopy;
  media: React.ReactNode;
  templateHref: string;
}) {
  return (
    <section className="meme-example" aria-labelledby="generator-example">
      <div className="meme-example-stage">
        <div className="meme-example-brief">
          <p className="meme-example-kicker" id="generator-example">{copy.exampleTitle}</p>
          <h2>{copy.inputLabel}</h2>
          <p className="meme-example-prompt">{copy.input}</p>
        </div>
        <figure>
          <div className="meme-example-frame">{media}</div>
          <figcaption>
            <span>{copy.outputLabel}</span>
            {copy.outputCaption}{' '}
            <Link href={templateHref}>{copy.templateLink}</Link>
          </figcaption>
        </figure>
      </div>
      <div className="meme-example-notes">
        <article>
          <h2>{copy.scopeTitle}</h2>
          <ul>
            {copy.scope.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article>
          <h2>{copy.priceTitle}</h2>
          <ul>
            {copy.price.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>
            <Link href="/pricing">{copy.pricingLink}</Link>
          </p>
        </article>
      </div>
    </section>
  );
}

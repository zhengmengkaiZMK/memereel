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
    <section className="meme-studio-facts" aria-labelledby="generator-example">
      <div>
        <h2 id="generator-example">{copy.exampleTitle}</h2>
        <h3>{copy.inputLabel}</h3>
        <p className="meme-example-prompt">{copy.input}</p>
        <h3>{copy.outputLabel}</h3>
        <figure>
          {media}
          <figcaption>
            {copy.outputCaption}{' '}
            <Link href={templateHref}>{copy.templateLink}</Link>
          </figcaption>
        </figure>
      </div>
      <div>
        <h2>{copy.scopeTitle}</h2>
        <ul>
          {copy.scope.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <h2>{copy.priceTitle}</h2>
        <ul>
          {copy.price.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>
          <Link href="/pricing">{copy.pricingLink}</Link>
        </p>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { skrewballCase } from '@/data/skrewball-case';
import './skrewball-case-study.css';

type Props = { onContinue: () => void };

export function SkrewballCaseStudy({ onContinue }: Props) {
  const [page, setPage] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [failedSlides, setFailedSlides] = useState<number[]>([]);
  const slide = skrewballCase.slides[page];
  const image = `${import.meta.env.BASE_URL}api/storage/public-objects/skrewball-bingo-loco-slide-${String(page + 1).padStart(2, '0')}.webp`;
  const goToPage = (nextPage: number) => {
    if (nextPage === page) return;
    setImageLoaded(false);
    setPage(nextPage);
  };
  const previous = () => goToPage((page + skrewballCase.slides.length - 1) % skrewballCase.slides.length);
  const next = () => goToPage((page + 1) % skrewballCase.slides.length);

  return (
    <article className="skrewball-case" aria-labelledby="skrewball-case-title">
      <header className="skrewball-case__masthead">
        <div className="skrewball-case__meta">
          <span className="skrewball-case__eyebrow">Selected case · Live entertainment</span>
          <span className="skrewball-case__credit">{skrewballCase.client}</span>
        </div>
        <p className="skrewball-case__byline">{skrewballCase.role}</p>
      </header>

      <section className="skrewball-case__story">
        <p className="skrewball-case__overline">{skrewballCase.title}</p>
        <h3 id="skrewball-case-title">Make the sponsor part<br />of the show.</h3>
        <p className="skrewball-case__lead">
          A sponsorship package designed to weave Skrewball into Bingo Loco’s rhythm—not pause the night for a disconnected sponsor break.
        </p>
        <div className="skrewball-case__approach">
          <span>Show-flow thinking</span>
          <p>Start with pre-show interaction. Give the host a repeatable audience cue. Carry the brand through number calls, prizes and a shared finale.</p>
        </div>
      </section>

      <section className="skrewball-deck" aria-label="Browse the eight-slide sponsorship treatment">
        <div className="skrewball-deck__topline">
          <span className="skrewball-case__overline">The treatment</span>
          <span className="skrewball-deck__count" aria-live="polite">{String(page + 1).padStart(2, '0')} <i>/</i> {String(skrewballCase.slides.length).padStart(2, '0')}</span>
        </div>
        <figure className="skrewball-deck__figure" aria-live="polite">
          {failedSlides.includes(page) ? (
            <div className="skrewball-deck__fallback" role="img" aria-label={`Slide ${page + 1}: ${slide.title}. Image unavailable.`}>
              <span>Slide {String(page + 1).padStart(2, '0')}</span>
              <strong>{slide.title}</strong>
              <small>The slide image could not be loaded. The full approved deck remains available below.</small>
            </div>
          ) : (
            <>
              {!imageLoaded && <div className="skrewball-deck__loading" role="status">Loading slide {page + 1}…</div>}
              <img
                key={page}
                className={imageLoaded ? 'is-loaded' : ''}
                src={image}
                alt={`Slide ${page + 1} of ${skrewballCase.slides.length}: ${slide.title}`}
                loading={page === 0 ? 'eager' : 'lazy'}
                onLoad={() => setImageLoaded(true)}
                onError={() => setFailedSlides((current) => current.includes(page) ? current : [...current, page])}
              />
            </>
          )}
          <figcaption>
            <span className="skrewball-deck__slide-title">{slide.title}</span>
            <span className="skrewball-deck__caption">{slide.caption}</span>
          </figcaption>
        </figure>
        <div className="skrewball-deck__controls">
          <button type="button" onClick={previous} aria-label="Previous slide" data-testid="button-skrewball-previous"><ArrowLeft size={16} /><span>Previous</span></button>
          <div className="skrewball-deck__dots" role="group" aria-label="Choose a slide">
            {skrewballCase.slides.map((item, index) => (
              <button
                type="button"
                key={item.title}
                className={index === page ? 'is-current' : ''}
                aria-label={`Go to slide ${index + 1}: ${item.title}`}
                aria-current={index === page ? 'step' : undefined}
                onClick={() => goToPage(index)}
                data-testid={`button-skrewball-slide-${index + 1}`}
              />
            ))}
          </div>
          <button type="button" onClick={next} aria-label="Next slide" data-testid="button-skrewball-next"><span>Next</span><ArrowRight size={16} /></button>
        </div>
        <div className="skrewball-deck__links">
          <a href={skrewballCase.deck} target="_blank" rel="noopener noreferrer" data-testid="link-skrewball-pdf">
            Read the original treatment <ExternalLink size={14} />
          </a>
          <span>PDF · 8 pages · 16 MB</span>
        </div>
      </section>

      <div className="skrewball-case__film-bridge">
        <div>
          <span className="skrewball-case__overline">Then, the film</span>
          <p>From the creative treatment to the live activation. See the idea on the show floor.</p>
        </div>
        <button type="button" onClick={onContinue} data-testid="button-skrewball-continue-film">
          Continue to activation film <ArrowDown size={15} />
        </button>
      </div>
    </article>
  );
}

export function SkrewballTreatmentLink({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="skrewball-process-link">
      <div>
        <span className="skrewball-case__overline">Approved treatment</span>
        <p>See the Skrewball × Bingo Loco sponsorship package and the show-flow thinking behind it.</p>
      </div>
      <button type="button" onClick={onOpen} data-testid="button-process-skrewball-treatment">
        Open treatment <ArrowRight size={15} />
      </button>
    </div>
  );
}

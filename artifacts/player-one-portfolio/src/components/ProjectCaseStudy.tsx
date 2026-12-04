import { ExternalLink } from 'lucide-react';
import { skrewballCase } from '@/data/skrewball-case';
import { cineItCase } from '@/data/cine-it-case';
import { salsaCase } from '@/data/salsa-case';
import { projects } from '@/data/portfolio';
import { TelevisionFilm } from '@/components/TelevisionFilm';
import './project-case-study.css';

type Props = { title: string; category: string; onFilmPlay: () => void };

const publicObjectBase = `${import.meta.env.BASE_URL}api/storage/public-objects/`;

export function ProjectCaseStudy({ title, category, onFilmPlay }: Props) {
  const isSkrewball = title === skrewballCase.title;
  const isCineIt = title === cineItCase.title;
  const isIrl = title === 'Bingo Loco × IRL';
  const isSalsa = title === salsaCase.title;
  const isPitchOnly = projects.some((project) => project.name === title && project.group === 'pitch');
  const showExecution = isSkrewball || !isPitchOnly;
  const cover = `${publicObjectBase}skrewball-bingo-loco-slide-01.webp`;

  return (
    <article className="project-case" aria-labelledby="panel-title">
      <header className="project-case__intro">
        {isSkrewball && <p className="project-case__client">{skrewballCase.client}</p>}
        <h2 id="panel-title" data-testid="text-panel-title">{title}</h2>
        <p className="project-case__category">{category}</p>
        {isSkrewball && <p className="project-case__summary">A sponsorship treatment shaped around Bingo Loco’s live-show rhythm.</p>}
        {isCineIt && <p className="project-case__summary">{cineItCase.summary}</p>}
        {isIrl && <p className="project-case__summary">A sponsorship pitch for Bingo Loco’s 90-minute pre-show.</p>}
        {isSalsa && <p className="project-case__summary">{salsaCase.summary}</p>}
      </header>

      <section className="project-case__chapter" aria-labelledby="chapter-plan">
        <div className="project-case__chapter-heading">
          <span className="project-case__number">01</span>
          <div>
            <h3 id="chapter-plan">The Plan</h3>
            <p>The thinking behind the experience.</p>
          </div>
        </div>

        {isSkrewball ? (
          <div className="project-case__document">
            <a className="project-case__cover-link" href={skrewballCase.deck} target="_blank" rel="noopener noreferrer" aria-label="Open the original Skrewball sponsorship treatment PDF in a new tab">
              <img src={cover} alt="Cover of the original Skrewball × Bingo Loco sponsorship treatment" loading="lazy" />
            </a>
            <div className="project-case__document-copy">
              <h4>Sponsorship treatment</h4>
              <p>The original creative plan for the brand’s show integration.</p>
              <a href={skrewballCase.deck} target="_blank" rel="noopener noreferrer" data-testid="link-skrewball-pdf">
                Explore the Original Plan <ExternalLink size={14} />
              </a>
              <small className="project-case__file-detail">PDF · 8 pages · 16 MB</small>
            </div>
          </div>
        ) : isCineIt ? (
          <div className="project-case__document">
            <a className="project-case__cover-link" href={cineItCase.deck} target="_blank" rel="noopener noreferrer" aria-label="Explore the CINE IT! 2027 executive pitch PDF in a new tab">
              <img src={cineItCase.cover} alt="Actual title page of CINE IT! — 2027 Executive Pitch, featuring its cinema marquee and proposed nostalgic film selection" loading="lazy" width={1440} height={810} />
            </a>
            <div className="project-case__document-copy">
              <h4>CINE IT! — 2027 Executive Pitch</h4>
              <p>{cineItCase.description}</p>
              <a href={cineItCase.deck} target="_blank" rel="noopener noreferrer" data-testid="link-cine-it-pdf">
                Explore the Pitch Deck <ExternalLink size={14} />
              </a>
              <small className="project-case__file-detail">Original PDF · {cineItCase.pageCount} pages · {cineItCase.fileSizeLabel}</small>
              <small className="project-case__file-detail">
                <a href={cineItCase.workspace} target="_blank" rel="noopener noreferrer" data-testid="link-cine-it-pitch">Original Replit workspace ↗</a> · May require sign-in.
              </small>
            </div>
          </div>
        ) : isSalsa ? (
          <div className="project-case__document">
            <a className="project-case__cover-link" href={salsaCase.deck} target="_blank" rel="noopener noreferrer" aria-label="Explore the original R&B & Salsa with Fe sponsorship PDF in a new tab">
              <img src={salsaCase.cover} alt="Original R&B Salsa with Fe sponsorship proposal cover, with neon lettering and Fe against a colorful Oakland-inspired setting" loading="lazy" width={1440} height={810} />
            </a>
            <div className="project-case__document-copy">
              <h4>Sponsorship proposal</h4>
              <p>{salsaCase.description}</p>
              <a href={salsaCase.deck} target="_blank" rel="noopener noreferrer" data-testid="link-salsa-pdf">
                Explore the Sponsorship Deck <ExternalLink size={14} />
              </a>
              <small className="project-case__file-detail">Original PDF · {salsaCase.pageCount} pages · {salsaCase.fileSizeLabel}</small>
            </div>
          </div>
        ) : isIrl ? (
          <div className="project-case__state">
            <p>90-minute pre-show sponsorship package.</p>
            <small>Source link awaiting confirmation.</small>
          </div>
        ) : (
          <div className="project-case__state">
            <span className="project-case__eyebrow">Plan</span>
            <p>Plan materials have not been supplied.</p>
          </div>
        )}
      </section>

      {showExecution && <section className="project-case__chapter project-case__execution" aria-labelledby="chapter-execution">
        <div className="project-case__chapter-heading">
          <span className="project-case__number">02</span>
          <div>
            <h3 id="chapter-execution">The Execution</h3>
            <p>The idea, brought to life.</p>
          </div>
        </div>

        {isSkrewball ? (
          <div className="project-case__film">
            <div className="project-case__film-frame">
              <TelevisionFilm onPlay={onFilmPlay} presentation="cinematic" />
            </div>
            <p className="project-case__film-caption">The Skrewball activation on film.</p>
          </div>
        ) : (
          <div className="project-case__state project-case__state--quiet">
            <span className="project-case__eyebrow">Execution</span>
            <p>Execution materials have not been supplied.</p>
          </div>
        )}
      </section>}
    </article>
  );
}

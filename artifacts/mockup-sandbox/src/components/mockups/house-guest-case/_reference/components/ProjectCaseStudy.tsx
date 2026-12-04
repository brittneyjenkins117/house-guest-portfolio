import { ExternalLink } from 'lucide-react';
import { skrewballCase } from '../data/skrewball-case.ts';
import { TelevisionFilm } from './TelevisionFilm.tsx';
import './project-case-study.css';

type Props = { title: string; category: string; onFilmPlay: () => void };

const cineItPitchUrl = 'https://replit.com/t/locomotive-workspace/repls/CINE-IT-2027-Executive-Pitch';
const publicObjectBase = `${'/'}api/storage/public-objects/`;

export function ProjectCaseStudy({ title, category, onFilmPlay }: Props) {
  const isSkrewball = title === skrewballCase.title;
  const isCineIt = title === 'CINE IT!';
  const isIrl = title === 'Bingo Loco × IRL';
  const cover = `${publicObjectBase}skrewball-bingo-loco-slide-01.webp`;

  return (
    <article className="project-case" aria-labelledby="panel-title">
      <header className="project-case__intro">
        {isSkrewball && <p className="project-case__client">{skrewballCase.client}</p>}
        <h2 id="panel-title" data-testid="text-panel-title">{title}</h2>
        <p className="project-case__category">{category}</p>
        {isSkrewball && <p className="project-case__summary">A sponsorship treatment shaped around Bingo Loco’s live-show rhythm.</p>}
        {isCineIt && <p className="project-case__summary">An original movie-watching concept.</p>}
        {isIrl && <p className="project-case__summary">A sponsorship pitch for Bingo Loco’s 90-minute pre-show.</p>}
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
          <div className="project-case__state">
            <p>Executive pitch workspace</p>
            <a href={cineItPitchUrl} target="_blank" rel="noopener noreferrer" data-testid="link-cine-it-pitch">
              Open the Replit pitch workspace <ExternalLink size={14} />
            </a>
            <small>May require sign-in.</small>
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

      <section className="project-case__chapter project-case__execution" aria-labelledby="chapter-execution">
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
        ) : isCineIt ? (
          <div className="project-case__state project-case__state--quiet">
            <span className="project-case__eyebrow">Status</span>
            <p>Not yet produced.</p>
          </div>
        ) : isIrl ? (
          <div className="project-case__state project-case__state--quiet">
            <span className="project-case__eyebrow">Execution</span>
            <p>Execution assets have not been supplied.</p>
          </div>
        ) : (
          <div className="project-case__state project-case__state--quiet">
            <span className="project-case__eyebrow">Execution</span>
            <p>Execution materials have not been supplied.</p>
          </div>
        )}
      </section>
    </article>
  );
}

import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { RefObject } from 'react';
import { capabilities, processTopics, projects, type RoomObject } from '@/data/portfolio';
import { links } from '@/data/links';
import { PendingLink } from '@/components/PendingLink';
import { NinaSimonePlayer } from '@/components/NinaSimonePlayer';
import { ProjectCaseStudy } from '@/components/ProjectCaseStudy';
import { SkrewballTreatmentLink } from '@/components/SkrewballCaseStudy';
import { skrewballCase } from '@/data/skrewball-case';

export type PanelKind = 'work' | 'projects' | 'project' | 'process' | 'newspaper' | 'door' | 'contact' | 'resume' | 'testimonials' | 'music' | 'bio' | 'controller' | 'nina-simone' | 'discovery';
export type Panel = { kind: PanelKind; title: string; subtitle?: string; object?: RoomObject; project?: string } | null;

type Props = {
  panel: Exclude<Panel, null>;
  panelRef: RefObject<HTMLElement | null>;
  closeRef: RefObject<HTMLButtonElement | null>;
  sound: boolean; soundMessage: string; lampOn: boolean;
  onClose: () => void; onToggleSound: () => void; onFilmPlay: () => void;
  onBackPortfolio?: () => void; onExit?: () => void;
  onOpenProject: (name: string) => void; onOpenWork: () => void; onOpenResume: () => void; onOpenAbout: () => void;
};

export function DetailPanel(p: Props) {
  const { panel } = p;
  const renderDirectory = () => (
    <div className="project-directory">
      <section aria-labelledby="directory-selected-title">
        <h3 id="directory-selected-title">Selected work</h3>
        <div className="project-list">
          {projects.filter((project) => project.group === 'work').map((project, index) => (
            <button className="project-link" key={project.name} onClick={() => p.onOpenProject(project.name)} data-project-name={project.name} data-testid={`button-project-${index}`}>
              <span className="project-index">{String(index + 1).padStart(2, '0')}</span>
              <span><strong>{project.name}</strong><small>{project.category}</small></span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
      <section className="project-directory__pitches" aria-labelledby="directory-pitches-title">
        <h3 id="directory-pitches-title">IP &amp; Pitches</h3>
        <div className="project-list">
          {projects.filter((project) => project.group === 'pitch').map((project, index) => (
            <button className="project-link" key={project.name} onClick={() => p.onOpenProject(project.name)} data-project-name={project.name} data-testid={`button-pitch-${index}`}>
              <span className="project-index">{String(projects.filter((item) => item.group === 'work').length + index + 1).padStart(2, '0')}</span>
              <span><strong>{project.name}</strong><small>{project.category}</small></span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
  return (
    <div className="panel-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) p.onClose(); }} data-testid="overlay-detail">
      <section ref={p.panelRef} className={`detail-panel${panel.kind === 'project' ? ' detail-panel--case' : (panel.kind === 'work' || panel.kind === 'projects') ? ' detail-panel--directory' : ''}`} role="dialog" aria-modal="true" aria-labelledby="panel-title" aria-describedby="panel-description" tabIndex={-1} data-testid="panel-content">
        <div className="panel-topline"><span className="eyebrow">{panel.kind === 'project' ? 'Case study' : panel.kind === 'discovery' ? 'A room detail' : 'House Guest'}</span><button ref={p.closeRef} className="icon-button" onClick={p.onClose} aria-label={panel.kind === 'project' ? 'Go back to portfolio' : 'Close panel'} data-testid="button-close-panel"><X size={18} /></button></div>
        <div className="panel-body" key={`${panel.kind}-${panel.project ?? ''}`}>
          {panel.kind === 'project' ? (
            <p id="panel-description" className="sr-only">{panel.title} case study · {panel.subtitle ?? 'Selected work'}</p>
          ) : (
            <>
              <p id="panel-description" className={(panel.kind === 'work' || panel.kind === 'projects') ? 'sr-only' : 'panel-kicker'}>{panel.subtitle ?? panel.title}</p>
              <h2 id="panel-title" data-testid="text-panel-title">{(panel.kind === 'work' || panel.kind === 'projects') ? 'The Work' : panel.title}</h2>
            </>
          )}
          {(panel.kind === 'work' || panel.kind === 'projects') && renderDirectory()}
          {panel.kind === 'project' && (
            <ProjectCaseStudy title={panel.project ?? panel.title} category={panel.subtitle ?? 'Selected work'} onFilmPlay={p.onFilmPlay} />
          )}
          {panel.kind === 'process' && (
            <>
              <div className="chip-row">{processTopics.map((t) => <span key={t}>{t}</span>)}</div>
              <SkrewballTreatmentLink onOpen={() => p.onOpenProject(skrewballCase.title)} />
            </>
          )}
          {panel.kind === 'contact' && (
            <>
              <div className="contact-title">WANNA MAKE SOMETHING?</div>
              <div className="contact-grid">
                <PendingLink label="Email" href={links.email ? `mailto:${links.email}` : null} pendingNote="Address pending." testId="link-email" />
                <PendingLink label="LinkedIn" href={links.linkedin} pendingNote="Link pending." testId="link-linkedin" />
                <PendingLink label="Contact" href={null} pendingNote="Contact details pending." testId="link-contact" />
              </div>
              <div className="panel-actions"><button onClick={p.onOpenResume} data-testid="button-resume-shortcut">Resume shortcut</button></div>
            </>
          )}
          {panel.kind === 'resume' && (
            <div className="lamp-state">
              <PendingLink label="Download resume" href={links.resume} pendingNote="No resume file has been supplied yet." testId="button-resume-download" />
            </div>
          )}
          {panel.kind === 'testimonials' && (
            <div className="transcript-placeholder">
              <div className="machine-light" /><div className="waveform" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ height: `${12 + ((i * 17) % 31)}px` }} />)}</div>
              <p>Audio placeholder · transcript placeholder</p><p className="small-note">No testimonial has been supplied. Replace with approved recording and accurate transcript.</p>
            </div>
          )}
          {panel.kind === 'music' && (
            <div className="editorial-copy">
              <div className="specialty-strip">DJs <i>·</i> Hosts <i>·</i> Music programming <i>·</i> Performance <i>·</i> Live entertainment <i>·</i> Audience energy <i>·</i> Show pacing</div>
              <p className="small-note">Mini-experience pending audio assets.</p>
            </div>
          )}
          {panel.kind === 'controller' && (
            <div className="editorial-copy">
              <p>{panel.subtitle}</p>
              <div className="chip-row">{capabilities.slice(0, 4).map((c) => <span key={c}>{c}</span>)}</div>
            </div>
          )}
          {panel.kind === 'nina-simone' && <NinaSimonePlayer soundEnabled={p.sound} onToggleSound={p.onToggleSound} playbackMessage={p.soundMessage} />}
          {panel.kind === 'bio' && (
            <div className="editorial-copy">
              <div className="newspaper-headline">WHO THE HELL IS<br /><i>BRITTNEY JENKINS?</i></div>
              <p className="panel-copy">Brittney Jenkins is a Creative Director + Executive Producer working across live entertainment, experiential work, and professional sports / game presentation.</p>
              <div className="panel-actions"><button onClick={p.onOpenAbout} data-testid="button-bio-capabilities">Read the newspaper</button></div>
            </div>
          )}
          {panel.kind === 'discovery' && (
            <div className="editorial-copy">
              <p>{panel.subtitle}</p>
              {panel.object?.id === 'lamp' && <div className="lamp-state">{p.lampOn ? 'Lamp on.' : 'Lamp off.'}</div>}
            </div>
          )}
        </div>
        <div className="panel-footer">
          <span>Sound {p.sound ? 'on' : 'off'} · Nina Simone — Baltimore</span>
          <div className="panel-footer-actions">
            {panel.kind === 'project' && <button onClick={p.onBackPortfolio ?? p.onOpenWork} data-testid="button-back-portfolio"><ArrowLeft size={14} /> Go Back to Portfolio</button>}
            <button onClick={p.onExit ?? p.onClose} data-testid="button-back-master"><ArrowLeft size={14} /> Back to the apartment</button>
          </div>
        </div>
      </section>
    </div>
  );
}

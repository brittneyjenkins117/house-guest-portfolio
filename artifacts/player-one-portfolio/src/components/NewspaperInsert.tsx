import { X } from 'lucide-react';
import type { RefObject } from 'react';
import { capabilities, industries, projects, verifiedMetrics } from '@/data/portfolio';
import { links } from '@/data/links';
import { PendingLink } from '@/components/PendingLink';
import './newspaper.css';

type Props = { panelRef: RefObject<HTMLElement | null>; closeRef: RefObject<HTMLButtonElement | null>; onClose: () => void };

export function NewspaperInsert({ panelRef, closeRef, onClose }: Props) {
  return (
    <div className="np-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} data-testid="overlay-detail">
      <section ref={panelRef} className="np-frame" role="dialog" aria-modal="true" aria-labelledby="np-headline" tabIndex={-1} data-testid="panel-content">
        <button ref={closeRef} className="np-close" onClick={onClose} aria-label="Close newspaper" data-testid="button-close-panel"><X size={18} /></button>
        <div className="np-scroll">
          <div className="np-sheet">
            <article className="np-page np-left">
              <div className="np-masthead"><span>House Guest</span><span>Brittney Jenkins</span></div>
              <h2 id="np-headline" data-testid="text-panel-title">WHO THE HELL IS<br /><i>BRITTNEY JENKINS?</i></h2>
              <p className="np-deck">CREATIVE DIRECTOR + EXECUTIVE PRODUCER</p>
              <h3>Biography</h3>
              <p className="np-drop">Brittney Jenkins is a Creative Director + Executive Producer working across live entertainment, experiential work, and professional sports / game presentation.</p>
              <h3>Career story</h3>
              <p className="np-pending">The long-form career story is waiting on approved copy.</p>
              <h3>Experience</h3>
              <ul className="np-list">{projects.slice(0, 5).map((p) => <li key={p.name}><strong>{p.name}</strong><span>{p.category}</span></li>)}</ul>
            </article>
            <div className="np-fold" aria-hidden="true" />
            <div className="np-right-wrap">
              <article className="np-page np-right">
                <h3>Leadership</h3>
                <p>Creative operations and team leadership behind live productions. Verified figures will appear here once supplied.</p>
                {verifiedMetrics.length > 0 && (
                  <dl className="np-metrics">{verifiedMetrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
                )}
                <h3>Capabilities</h3>
                <ul className="np-tags">{capabilities.map((c) => <li key={c}>{c}</li>)}</ul>
                <h3>Industries</h3>
                <ul className="np-tags">{industries.map((c) => <li key={c}>{c}</li>)}</ul>
                <h3>Resume</h3>
                <PendingLink label="Download resume" href={links.resume} pendingNote="Resume file not supplied yet." testId="button-resume-download" />
                <h3>LinkedIn</h3>
                <PendingLink label="View LinkedIn" href={links.linkedin} pendingNote="LinkedIn link not supplied yet." testId="button-linkedin" />
              </article>
              <div className="np-back" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

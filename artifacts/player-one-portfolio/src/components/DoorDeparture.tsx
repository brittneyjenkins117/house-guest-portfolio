import { X } from 'lucide-react';
import type { RefObject } from 'react';
import { PendingLink } from '@/components/PendingLink';
import { links } from '@/data/links';
import './door.css';

type Props = { panelRef: RefObject<HTMLElement | null>; closeRef: RefObject<HTMLButtonElement | null>; onClose: () => void; closing: boolean };

export function DoorDeparture({ panelRef, closeRef, onClose, closing }: Props) {
  return (
    <div className={`door-backdrop ${closing ? 'is-closing' : ''}`} role="presentation" data-testid="overlay-detail">
      <section ref={panelRef} className="door-card" role="dialog" aria-modal="true" aria-labelledby="door-title" tabIndex={-1} data-testid="panel-content">
        <button ref={closeRef} className="door-close" onClick={onClose} disabled={closing} aria-label="Stay in the apartment" data-testid="button-close-panel"><X size={18} /></button>
        <div className="door-copy">
          <h2 id="door-title" data-testid="text-panel-title">HEADED OUT?</h2>
          <p>Don’t forget your headphones.</p>
          <PendingLink label="LISTEN ON SPOTIFY →" href={links.spotify} pendingNote="Playlist link pending. It will appear here once supplied." testId="link-spotify" onClick={onClose} />
        </div>
      </section>
    </div>
  );
}

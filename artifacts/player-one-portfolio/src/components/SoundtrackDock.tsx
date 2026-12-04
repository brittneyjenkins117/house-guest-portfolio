import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { ExternalLink, Pause, Play, X } from 'lucide-react';
import { soundtrack } from '@/data/soundtrack';
import type { SoundtrackStatus } from '@/hooks/useSoundtrack';
import { soundtrackPosition } from './soundtrack-layout';
import './soundtrack.css';

type Props = {
  playerContainerRef: RefObject<HTMLDivElement | null>;
  sound: boolean;
  status: SoundtrackStatus;
  message: string;
  onToggle: () => void;
  onClose: () => void;
  titleScreen: boolean;
  modalOpen: boolean;
  hidden?: boolean;
};

export function SoundtrackDock({ playerContainerRef, sound, status, message, onToggle, onClose, titleScreen, modalOpen, hidden }: Props) {
  const dockRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const playbackIssue = status === 'blocked' || status === 'error';
  useLayoutEffect(() => {
    const dock = dockRef.current;
    const painting = document.querySelector<SVGGraphicsElement>('[data-testid="hotspot-painting"]');
    const world = document.querySelector<HTMLElement>('.scene-world');
    const couch = document.querySelector<SVGGraphicsElement>('[data-testid="hotspot-couch"]');
    if (!dock || !painting || !world || !couch) return;
    const position = () => {
      const box = painting.getBoundingClientRect();
      const height = dock.offsetHeight || 202;
      const { left, top } = soundtrackPosition(box, couch.getBoundingClientRect().top, window.innerWidth, height);
      dock.style.setProperty('--soundtrack-left', `${left}px`);
      dock.style.setProperty('--soundtrack-top', `${top}px`);
    };
    const observer = new ResizeObserver(position);
    observer.observe(world);
    observer.observe(dock);
    const styleObserver = new MutationObserver(position);
    styleObserver.observe(world, { attributes: true, attributeFilter: ['style'] });
    const stage = world.parentElement;
    stage?.addEventListener('scroll', position, { passive: true });
    window.addEventListener('resize', position);
    position();
    return () => {
      observer.disconnect(); styleObserver.disconnect();
      stage?.removeEventListener('scroll', position);
      window.removeEventListener('resize', position);
    };
  }, [hidden]);
  useEffect(() => {
    if (hidden || modalOpen) return;
    closeRef.current?.focus({ preventScroll: true });
  }, [hidden, modalOpen]);
  useEffect(() => {
    if (hidden || modalOpen) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [hidden, modalOpen, onClose]);
  return (
    <aside
      ref={dockRef}
      className={`soundtrack-dock ${titleScreen ? 'in-title' : ''}`}
      aria-label="Nina Simone — Baltimore, apartment soundtrack"
      inert={modalOpen}
      hidden={hidden}
      data-testid="soundtrack-dock"
    >
      <div className="soundtrack-media">
        <div ref={playerContainerRef} className="soundtrack-video" />
      </div>
      <div className="soundtrack-dock-header">
        <span className="sr-only">{soundtrack.artist} — {soundtrack.title}</span>
        <div className="soundtrack-dock-actions">
          <button onClick={onToggle} aria-label={sound ? 'Pause Baltimore' : 'Play Baltimore'} aria-pressed={sound} data-testid="button-soundtrack-toggle">
            {sound ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button ref={closeRef} onClick={onClose} aria-label="Close YouTube popup" data-testid="button-close-soundtrack"><X size={18} /></button>
          <a href={soundtrack.youtubeUrl} target="_blank" rel="noopener noreferrer" aria-label="Open official Baltimore audio on YouTube" title="Open on YouTube"><ExternalLink size={14} /></a>
        </div>
      </div>
      <p className={`soundtrack-message ${playbackIssue ? 'is-error' : 'sr-only'}`} aria-live="polite">{message}</p>
    </aside>
  );
}

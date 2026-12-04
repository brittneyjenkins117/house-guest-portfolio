import { useEffect, useRef, useState, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, Volume2, VolumeX, X } from 'lucide-react';
import { windowStory } from '@/data/window-story';
import '@/window-story.css';

type Props = {
  imageSrc: string;
  panelRef: RefObject<HTMLElement | null>;
  closeRef: RefObject<HTMLButtonElement | null>;
  closing: boolean;
  sound: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onDone: () => void;
};

// Source polygon of the physical window inside the 1024 x 576 master plate.
const WIN = { x: 73, y: 58, w: 115, h: 167 };
const FOCUSABLE = 'button:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function WindowStory({ imageSrc, panelRef, closeRef, closing, sound, onToggleSound, onClose, onDone }: Props) {
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const timer = useRef<number | null>(null);
  const saved = useRef<{ transform: string; origin: string; transition: string; scrollLeft: number } | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const schedule = (fn: () => void, ms: number) => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = window.setTimeout(fn, ms);
  };

  // Push toward the real window, measured from the scene's actual box.
  useEffect(() => {
    const world = document.querySelector<HTMLElement>('.scene-world');
    const stage = world?.parentElement;
    if (!world || !stage) { setReady(true); return; }
    const box = world.getBoundingClientRect();
    const vw = stage.clientWidth, vh = stage.clientHeight, k = box.width / 1024;
    const cx = WIN.x + WIN.w / 2, cy = WIN.y + WIN.h / 2;
    const scale = Math.min(vw / (WIN.w * k), vh / (WIN.h * k)) * 1.04;
    const dx = vw / 2 - (box.left + cx * k), dy = vh / 2 - (box.top + cy * k);
    saved.current = { transform: world.style.transform, origin: world.style.transformOrigin, transition: world.style.transition, scrollLeft: stage.scrollLeft };
    world.style.transformOrigin = `${cx * k}px ${cy * k}px`;
    const instant = reduced();
    world.style.transition = instant ? 'none' : 'transform 1.6s cubic-bezier(.62,0,.28,1)';
    window.requestAnimationFrame(() => { world.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`; });
    schedule(() => setReady(true), instant ? 0 : 1600);
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      const s = saved.current;
      world.style.transition = s?.transition ?? '';
      world.style.transform = s?.transform ?? '';
      world.style.transformOrigin = s?.origin ?? '';
      const scrollLeft = s?.scrollLeft ?? 0;
      stage.scrollLeft = scrollLeft;
      window.requestAnimationFrame(() => { if (stage.isConnected) stage.scrollLeft = scrollLeft; });
    };
  }, []);

  // Reverse the push, then hand control back.
  useEffect(() => {
    if (!closing) return;
    const world = document.querySelector<HTMLElement>('.scene-world');
    const instant = reduced();
    if (world) {
      world.style.transition = instant ? 'none' : 'transform 1.6s cubic-bezier(.62,0,.28,1)';
      world.style.transform = saved.current?.transform || 'none';
    }
    schedule(() => onDoneRef.current(), instant ? 0 : 1600);
  }, [closing]);

  useEffect(() => { if (ready) closeRef.current?.focus(); }, [ready, closeRef]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !closing) { e.preventDefault(); onClose(); return; }
      if (!ready || closing) { if (e.key === 'Escape' || e.key === 'Tab') e.preventDefault(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); setStep((s) => Math.min(s + 1, windowStory.length - 1)); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setStep((s) => Math.max(s - 1, 0)); return; }
      if (e.key !== 'Tab') return;
      const items = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!items?.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      const inside = panelRef.current?.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ready, closing, onClose, panelRef]);

  const current = windowStory[step];
  const last = step === windowStory.length - 1;
  return (
    <section
      ref={panelRef}
      className={`window-story ${closing ? 'is-closing' : ''} ${ready ? 'is-ready' : ''}`}
      role="dialog" aria-modal="true" aria-labelledby="window-story-title" tabIndex={-1} data-testid="overlay-window-story"
    >
      <img className="ws-image" src={imageSrc} alt="New York at sunset: the skyline, the Brooklyn Bridge and the East River, with a coffee and a BEC on the sill." draggable="false" />
      <div className="ws-shade" aria-hidden="true" />
      <header className="ws-top">
        <span className="ws-eyebrow">The window · New York</span>
        <div className="ws-controls">
          <button className="ws-text" onClick={onToggleSound} aria-pressed={sound} data-testid="button-window-sound">
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Sound {sound ? 'on' : 'off'}
          </button>
          <button ref={closeRef} className="ws-x" onClick={onClose} aria-label="Close the window" data-testid="button-close-window"><X size={18} /></button>
        </div>
      </header>
      <div className={`ws-copy ws-${current.tone ?? 'body'}`} key={current.id} aria-live="polite">
        {current.kicker && <p className="ws-kicker">{current.kicker}</p>}
        <h2 id="window-story-title" className="ws-line-block">
          {current.lines.map((l) => <span key={l}>{l}</span>)}
        </h2>
      </div>
      <footer className="ws-nav">
        <button className="ws-text" onClick={onClose} data-testid="button-back-inside"><ArrowLeft size={14} /> Back inside</button>
        <span className="ws-count" aria-label={`Step ${step + 1} of ${windowStory.length}`}>{step + 1} / {windowStory.length}</span>
        <span className="ws-arrows">
          <button className="ws-arrow" onClick={() => setStep((s) => s - 1)} disabled={step === 0} aria-label="Previous" data-testid="button-window-prev"><ArrowLeft size={16} /></button>
          <button className="ws-arrow" onClick={() => setStep((s) => s + 1)} disabled={last} aria-label="Next" data-testid="button-window-next"><ArrowRight size={16} /></button>
        </span>
      </footer>
    </section>
  );
}

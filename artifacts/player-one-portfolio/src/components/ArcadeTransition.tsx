import { Component, useEffect, useRef, useState, type ReactNode, type ErrorInfo } from 'react';
import './arcade-transition.css';

type Props = {
  closing: boolean;
  onClose: () => void;
  onDone: () => void;
  children: ReactNode;
};

// The photographed CRT glass, not a guessed viewport location.
// Frame the entire CRT so the front-facing cabinet transition and screen share
// the same camera target instead of zooming into the original oblique glass.
const TV = { x: 88, y: 291, width: 120, height: 132 };

class ArcadeBoundary extends Component<{ children: ReactNode; onExit: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Bodega Run could not start.', error, info.componentStack); }
  render() {
    if (this.state.failed) return (
      <div className="arcade-load-error" role="alert">
        <h2>The cartridge didn’t load.</h2>
        <p>Return to the apartment and try the controller again.</p>
        <button autoFocus onClick={this.props.onExit}>Back to apartment</button>
      </div>
    );
    return this.props.children;
  }
}

export function ArcadeTransition({ closing, onClose, onDone, children }: Props) {
  const [ready, setReady] = useState(false);
  const saved = useRef<{ transform: string; origin: string; transition: string; scrollLeft: number } | null>(null);
  const timers = useRef<number[]>([]);
  const callbacks = useRef({ onClose, onDone });
  callbacks.current = { onClose, onDone };
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const world = document.querySelector<HTMLElement>('.scene-world');
    const stage = world?.parentElement;
    if (!world || !stage) { setReady(true); return; }
    const box = world.getBoundingClientRect();
    const frame = stage.getBoundingClientRect();
    const k = box.width / 1024;
    const scale = Math.min(frame.width / (TV.width * k), frame.height / (TV.height * k)) * .88;
    const dx = frame.left + frame.width / 2 - (box.left + TV.x * k);
    const dy = frame.top + frame.height / 2 - (box.top + TV.y * k);
    saved.current = { transform: world.style.transform, origin: world.style.transformOrigin, transition: world.style.transition, scrollLeft: stage.scrollLeft };
    world.style.transformOrigin = `${TV.x * k}px ${TV.y * k}px`;
    world.style.transition = reduced() ? 'none' : 'transform 1.3s cubic-bezier(.62,0,.28,1)';
    // Let the controller respond and the CRT show static/title before pushing in.
    timers.current.push(window.setTimeout(() => {
      world.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    }, reduced() ? 0 : 600));
    timers.current.push(window.setTimeout(() => setReady(true), reduced() ? 0 : 1950));
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      world.style.transition = saved.current?.transition ?? '';
      world.style.transform = saved.current?.transform ?? '';
      world.style.transformOrigin = saved.current?.origin ?? '';
      const scrollLeft = saved.current?.scrollLeft ?? 0;
      stage.scrollLeft = scrollLeft;
      // Zoomed overflow and browser scroll anchoring must not move the resting room.
      window.requestAnimationFrame(() => { if (stage.isConnected) stage.scrollLeft = scrollLeft; });
    };
  }, []);

  useEffect(() => {
    if (!closing) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const world = document.querySelector<HTMLElement>('.scene-world');
    if (world) {
      world.style.transition = reduced() ? 'none' : 'transform 1.3s cubic-bezier(.62,0,.28,1)';
      world.style.transform = saved.current?.transform || 'none';
    }
    timers.current.push(window.setTimeout(() => callbacks.current.onDone(), reduced() ? 0 : 1300));
  }, [closing]);

  useEffect(() => {
    if (ready && !closing) return;
    const key = (event: KeyboardEvent) => {
      // A loaded cartridge owns keyboard input, including across hot reloads.
      if (event.defaultPrevented || document.querySelector('[data-testid="bodega-game"]')) return;
      if (event.key === 'Escape') { event.preventDefault(); callbacks.current.onClose(); }
      if (event.key === 'Tab') event.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [ready, closing]);

  return (
    <div className={`arcade-transition ${ready ? 'is-ready' : ''} ${closing ? 'is-closing' : ''}`} data-testid="arcade-transition">
      {ready && !closing ? <ArcadeBoundary onExit={onClose}>{children}</ArcadeBoundary> : !closing && (
        <div className="arcade-boot-status" role="status" data-testid="arcade-startup">
          HOUSE GUEST ENTERTAINMENT SYSTEM™
          <span>Starting BODEGA RUN ’98 on the television…</span>
          <button onClick={onClose}>Back to apartment</button>
        </div>
      )}
    </div>
  );
}

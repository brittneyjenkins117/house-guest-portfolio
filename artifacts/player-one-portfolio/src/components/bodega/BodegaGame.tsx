import { useCallback, useEffect, useRef, useState } from 'react';
import './bodega.css';
import { CONFIG, HOUSE_SPECIAL_STORAGE_KEY, LEVEL_NAMES } from './config';
import {
  createInitialState, isPlaying, markExiting, pauseGame, resumeGame, sandwichHits, sandwichRating,
  showInstructions, showTitle, startGame, stepGame, type GameEvent, type GameState, type Phase,
} from './engine';
import { createAudio, type BodegaAudio, type MusicName, type SfxName } from './audio';
import { createSprites, drawPolaroidArt, HEART_ROWS, type Sprites } from './sprites';
import { render } from './render';

export interface BodegaGameProps { sound: boolean; onToggleSound: () => void; onExit: () => void }

interface Snap {
  phase: Phase; resume: Phase | null; level: number; score: number; hearts: number; coins: number;
  countdown: number; intro: boolean; step: number; hits: number; special: boolean;
  bonusTrain: number; bonusHearts: number; stage: string;
}

const makeSnap = (s: GameState): Snap => ({
  phase: s.phase, resume: s.resume, level: s.level, score: s.score, hearts: s.hearts, coins: s.coins,
  countdown: Math.ceil(s.countdown * 10) / 10, intro: s.intro > 0, step: s.order.step,
  hits: sandwichHits(s), special: s.houseSpecial, bonusTrain: s.bonus.train, bonusHearts: s.bonus.hearts,
  stage: s.order.stage,
});

const SFX_MAP: Partial<Record<GameEvent, SfxName>> = {
  jump: 'jump', coin: 'coin', coffee: 'coffee', hurt: 'hurt', hit: 'hit', miss: 'miss', ding: 'ding',
  sandwich: 'sandwich', train: 'train', chime: 'chime', win: 'win', missed: 'missed', gameover: 'gameover',
  special: 'special', start: 'select',
};

function musicFor(s: GameState): MusicName | null {
  const ph = s.phase === 'paused' ? null : s.phase;
  if (ph === 'title' || ph === 'instructions') return 'title';
  if (ph === 'level1') return 'street';
  if (ph === 'level2') return 'deli';
  if (ph === 'level3') return 'station';
  return null;
}

const pad6 = (n: number) => String(n).padStart(6, '0');

function PixelHeart({ full }: { full: boolean }) {
  return (
    <svg className="bgr-heart" viewBox="0 0 9 8" shapeRendering="crispEdges" aria-hidden="true">
      {HEART_ROWS.flatMap((row, y) => [...row].map((ch, x) => ch === '.' ? null :
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={!full ? '#4a3040' : ch === 'h' ? '#ff9aa8' : '#e8344a'} />))}
    </svg>
  );
}

function Polaroid() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (g) drawPolaroidArt(g);
  }, []);
  const save = () => {
    const c = ref.current; if (!c) return;
    const out = document.createElement('canvas'); out.width = 224; out.height = 224;
    const g = out.getContext('2d'); if (!g) return;
    g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, 224, 224);
    const a = document.createElement('a'); a.href = out.toDataURL('image/png'); a.download = 'house-guest-polaroid.png'; a.click();
  };
  return (
    <div className="bgr-special-text">
      <figure className="bgr-polaroid" data-testid="img-polaroid">
        <canvas ref={ref} width={56} height={56} aria-label="Pixel-art Polaroid of the HOUSE GUEST apartment" role="img" />
        <figcaption>HOUSE GUEST, 1998</figcaption>
      </figure>
      <button type="button" className="bgr-btn" data-testid="button-save-polaroid" onClick={save}>SAVE POLAROID</button>
    </div>
  );
}

export default function BodegaGame({ sound, onToggleSound, onExit }: BodegaGameProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const audioRef = useRef<BodegaAudio | null>(null);
  const musicRef = useRef<MusicName | null>(null);
  const inputRef = useRef({ left: false, right: false, jumpHeld: false, jumpQueued: false });
  const touchRef = useRef({ left: false, right: false, jump: false });
  const soundRef = useRef(sound);
  const exitRef = useRef(onExit);
  const reducedRef = useRef(false);
  soundRef.current = sound; exitRef.current = onExit;

  const [snap, setSnap] = useState<Snap>(() => makeSnap(stateRef.current));
  const [live, setLive] = useState('');
  const [collected, setCollected] = useState(() => {
    try { return window.localStorage.getItem(HOUSE_SPECIAL_STORAGE_KEY) === '1'; } catch { return false; }
  });
  const [down, setDown] = useState({ left: false, right: false, jump: false });

  const sfx = useCallback((n: SfxName) => audioRef.current?.sfx(n), []);

  const refocus = useCallback(() => { rootRef.current?.focus({ preventScroll: true }); }, []);

  const doStart = useCallback(() => { startGame(stateRef.current); refocus(); }, [refocus]);
  const doPause = useCallback(() => { pauseGame(stateRef.current); }, []);
  const doResume = useCallback(() => { resumeGame(stateRef.current); refocus(); }, [refocus]);
  const doHow = useCallback(() => { showInstructions(stateRef.current); sfx('select'); }, [sfx]);
  const doTitle = useCallback(() => { showTitle(stateRef.current); sfx('select'); }, [sfx]);
  const doExit = useCallback(() => {
    markExiting(stateRef.current);
    audioRef.current?.music(null); musicRef.current = null;
    exitRef.current();
  }, []);

  // sound toggle
  useEffect(() => {
    audioRef.current?.setEnabled(sound);
    if (sound) { const m = musicRef.current; musicRef.current = null; if (m === null) return; audioRef.current?.music(m); musicRef.current = m; }
  }, [sound]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = mq.matches;
    const onMq = () => { reducedRef.current = mq.matches; };
    mq.addEventListener('change', onMq);

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const audio = createAudio();
    audio.setEnabled(soundRef.current);
    audioRef.current = audio;
    const sprites: Sprites = createSprites();
    root.focus({ preventScroll: true });

    const s = stateRef.current;
    const keys = new Set<string>();
    const focusables = () => Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"])'))
      .filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);

    const releaseKeys = () => { keys.clear(); const i = inputRef.current; i.left = i.right = i.jumpHeld = false; };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      audio.unlock();
      if (e.code === 'Tab') {
        const f = focusables();
        if (!f.length) { e.preventDefault(); root.focus(); return; }
        const first = f[0]; const last = f[f.length - 1];
        const a = document.activeElement;
        if (e.shiftKey && (a === first || a === root)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
        else if (!root.contains(a)) { e.preventDefault(); first.focus(); }
        return;
      }
      const code = e.code || ({ ' ': 'Space', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', Enter: 'Enter', Escape: 'Escape', a: 'KeyA', d: 'KeyD', w: 'KeyW' } as Record<string, string>)[e.key] || '';
      const isMove = code === 'ArrowLeft' || code === 'ArrowRight' || code === 'KeyA' || code === 'KeyD';
      const isJump = code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
      const isConfirm = code === 'Enter' || code === 'NumpadEnter';
      const isEsc = code === 'Escape';
      if (!(isMove || isJump || isConfirm || isEsc || code === 'ArrowDown')) return;
      const onButton = (e.target as HTMLElement | null)?.tagName === 'BUTTON';
      if (onButton && (isConfirm || code === 'Space')) {
        // Holding Jump when a run ends must not activate the newly focused retry button.
        if (e.repeat || (code === 'Space' && inputRef.current.jumpHeld)) e.preventDefault();
        return; // native activation, including Pause / Exit during play
      }
      e.preventDefault();
      e.stopPropagation();
      if (isMove) {
        keys.add(code);
        const i = inputRef.current;
        i.left = keys.has('ArrowLeft') || keys.has('KeyA');
        i.right = keys.has('ArrowRight') || keys.has('KeyD');
        return;
      }
      if (isJump) {
        if (!e.repeat) inputRef.current.jumpQueued = true;
        inputRef.current.jumpHeld = true;
        return;
      }
      if (e.repeat) return;
      if (isConfirm) {
        if (s.phase === 'title' || s.phase === 'instructions' || s.phase === 'won' || s.phase === 'missed' || s.phase === 'gameover') doStart();
        else if (s.phase === 'paused') doResume();
      } else if (isEsc) {
        if (isPlaying(s)) doPause();
        else if (s.phase === 'paused') doResume();
        else if (s.phase === 'instructions') doTitle();
        else doExit();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
      const i = inputRef.current;
      i.left = keys.has('ArrowLeft') || keys.has('KeyA');
      i.right = keys.has('ArrowRight') || keys.has('KeyD');
      if (e.code === 'Space' || e.key === ' ' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (i.jumpHeld) { e.preventDefault(); e.stopPropagation(); }
        i.jumpHeld = touchRef.current.jump;
      }
    };
    const onFocusIn = (e: FocusEvent) => { if (!root.contains(e.target as Node)) root.focus({ preventScroll: true }); };
    const onVis = () => { if (document.hidden && isPlaying(s)) doPause(); releaseKeys(); };
    const onBlur = () => releaseKeys();
    const onWheel = (e: Event) => {
      // Small screens can scroll longer instructions/achievement menus, not the apartment.
      if (e.target instanceof Element && e.target.closest('.bgr-menu')) return;
      e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onBlur);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('visibilitychange', onVis);
    root.addEventListener('wheel', onWheel, { passive: false });

    let raf = 0;
    let last = performance.now();
    let lastKey = JSON.stringify(makeSnap(s));
    let liveCooldown = 0;
    const frame = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      const i = inputRef.current;
      const t = touchRef.current;
      const jumpPressed = i.jumpQueued; i.jumpQueued = false;
      stepGame(s, { left: i.left || t.left, right: i.right || t.right, jumpHeld: i.jumpHeld || t.jump, jumpPressed }, dt);
      for (const ev of s.events) {
        const n = SFX_MAP[ev]; if (n) audio.sfx(n);
        if (ev === 'hurt') setLive(`Ouch. ${s.hearts} hearts left.`);
        if (ev === 'hit') setLive('Perfect timing.');
        if (ev === 'miss') setLive('Missed the timing. Sandwich quality drops.');
        if (ev === 'ding') setLive('ORDER UP, BOSS!');
        if (ev === 'levelstart') setLive(`Level ${s.level}, ${LEVEL_NAMES[s.level as 1 | 2 | 3].name}. ${LEVEL_NAMES[s.level as 1 | 2 | 3].objective}`);
        if (ev === 'chime') { liveCooldown = 0; }
        if (ev === 'special') {
          try { window.localStorage.setItem(HOUSE_SPECIAL_STORAGE_KEY, '1'); } catch { /* storage unavailable */ }
          setCollected(true);
        }
      }
      s.events.length = 0;
      const m = musicFor(s);
      if (s.phase !== 'exiting' && m !== musicRef.current) { musicRef.current = m; audio.music(m); }
      ctx.clearRect(0, 0, 320, 240);
      render(ctx, s, sprites, reducedRef.current);
      const sn = makeSnap(s); const k = JSON.stringify(sn);
      if (k !== lastKey) { lastKey = k; setSnap(sn); }
      liveCooldown += dt;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('visibilitychange', onVis);
      root.removeEventListener('wheel', onWheel);
      mq.removeEventListener('change', onMq);
      audio.dispose(); audioRef.current = null;
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [doStart, doPause, doResume, doTitle, doExit]);

  // focus management when phase changes
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const menu = root.querySelector<HTMLElement>('[data-autofocus]');
    if (menu) menu.focus({ preventScroll: true }); else root.focus({ preventScroll: true });
  }, [snap.phase]);

  const touch = (key: 'left' | 'right' | 'jump') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* unsupported */ }
      audioRef.current?.unlock();
      touchRef.current[key] = true;
      if (key === 'jump') inputRef.current.jumpQueued = true;
      setDown((d) => ({ ...d, [key]: true }));
    },
    onPointerUp: () => { touchRef.current[key] = false; setDown((d) => ({ ...d, [key]: false })); },
    onPointerCancel: () => { touchRef.current[key] = false; setDown((d) => ({ ...d, [key]: false })); },
    onLostPointerCapture: () => { touchRef.current[key] = false; setDown((d) => ({ ...d, [key]: false })); },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.code === 'Space' || e.code === 'Enter') e.preventDefault(); },
  });

  const ph = snap.phase;
  const playing = ph === 'level1' || ph === 'level2' || ph === 'level3';
  const pausedLevel = ph === 'paused' ? (snap.resume === 'level1' ? 1 : snap.resume === 'level2' ? 2 : 3) : 0;
  const lv = (playing ? snap.level : pausedLevel) as 0 | 1 | 2 | 3;
  const lvInfo = lv === 0 ? null : LEVEL_NAMES[lv];
  const showHud = playing || ph === 'paused';
  const urgent = snap.level === 3 && snap.countdown <= CONFIG.level3.warnSeconds && snap.countdown > 0;
  const rating = sandwichRating(snap.hits);
  const ended = ph === 'won' || ph === 'missed' || ph === 'gameover';
  const status = ph === 'paused' ? 'Paused' : playing ? `Level ${snap.level}` : ph;

  return (
    <div ref={rootRef} className="bgr-root" role="dialog" aria-modal="true" aria-label="BODEGA RUN 98, a retro arcade game"
      tabIndex={-1} data-testid="bodega-game" data-phase={ph} data-level={snap.level}>
      <div className="bgr-bar">
        <span className="bgr-bar-title">HOUSE GUEST <b>BODEGA RUN ’98</b></span>
        <div className="bgr-bar-actions">
          {playing && <button type="button" className="bgr-chip" data-testid="button-pause" onClick={() => { doPause(); refocus(); }}>PAUSE</button>}
          <button type="button" className="bgr-chip" aria-pressed={sound} data-testid="button-sound" onClick={() => { onToggleSound(); refocus(); }}>SOUND {sound ? 'ON' : 'OFF'}</button>
          <button type="button" className="bgr-chip" data-testid="button-exit" onClick={doExit}>EXIT</button>
        </div>
      </div>

      <div className="bgr-bezel">
        <div className="bgr-screen" data-testid="game-screen">
          <canvas ref={canvasRef} className="bgr-canvas" width={320} height={240} role="img"
            aria-label="BODEGA RUN 98 game screen" data-testid="game-canvas" />

          {showHud && (
            <div className="bgr-hud" data-testid="hud">
              <div><small>SCORE</small><b data-testid="hud-score">{pad6(snap.score)}</b><small style={{ marginTop: 3 }} data-testid="hud-coins">CHANGE x{snap.coins}</small></div>
              <div className="bgr-hud-mid"><small>LEVEL {lv}</small><span data-testid="hud-level">{lv ? LEVEL_NAMES[lv].name : ''}</span></div>
              <div className="bgr-hud-right">
                <small>HEARTS</small>
                <div className="bgr-hearts" data-testid="hud-hearts" aria-label={`${snap.hearts} hearts`}>
                  {Array.from({ length: CONFIG.hearts }, (_, i) => <PixelHeart key={i} full={i < snap.hearts} />)}
                </div>
                {lv === 3 && <div className={`bgr-timer${urgent ? ' is-urgent' : ''}`} data-testid="hud-timer">DOORS {snap.countdown.toFixed(1)}</div>}
                {lv === 2 && <div data-testid="hud-order">ORDER {Math.min(snap.step + (snap.stage === 'done' ? 0 : 1), 4)}/4</div>}
              </div>
            </div>
          )}

          {playing && urgent && <div className="bgr-warning" data-testid="warning-doors">DOORS CLOSING</div>}

          {playing && snap.intro && lvInfo && (
            <div className="bgr-banner" data-testid="banner-level">
              <small>LEVEL {lv}</small>
              <h2>{lvInfo.name}</h2>
              <p>{lvInfo.objective}</p>
            </div>
          )}

          {ph === 'title' && (
            <div className="bgr-menu" data-testid="screen-title">
              <p className="bgr-sys">HOUSE GUEST ENTERTAINMENT SYSTEM™</p>
              <h1 className="bgr-logo">BODEGA RUN <span>’98</span></h1>
              <p className="bgr-tag">GET THE BEC. CATCH THE TRAIN.</p>
              <div className="bgr-list">
                <button type="button" className="bgr-btn bgr-btn--primary" data-autofocus data-testid="button-start" onClick={doStart}>PRESS ENTER TO START</button>
                <button type="button" className="bgr-btn" data-testid="button-how-to-play" onClick={doHow}>HOW TO PLAY</button>
                <button type="button" className="bgr-btn" data-testid="button-back-to-apartment" onClick={doExit}>BACK TO APARTMENT</button>
              </div>
              {collected && <p className="bgr-collected" data-testid="text-house-special-collected">HOUSE SPECIAL COLLECTED</p>}
              <p className="bgr-copy">© 1998 · SOMEWHERE IN NEW YORK</p>
            </div>
          )}

          {ph === 'instructions' && (
            <div className="bgr-menu bgr-menu--panel" data-testid="screen-instructions">
              <h2 className="bgr-h">HOW TO PLAY</h2>
              <p className="bgr-mission">MISSION: SECURE THE BEC. CATCH THE TRAIN. MIND YOUR BUSINESS.</p>
              <div className="bgr-howto-grid">
                <div className="bgr-keys">
                  <span><kbd>A</kbd> <kbd>D</kbd></span><span>MOVE (OR ARROWS)</span>
                  <span><kbd>SPACE</kbd></span><span>JUMP / STOP METER</span>
                  <span><kbd>UP</kbd></span><span>JUMP</span>
                  <span><kbd>ENTER</kbd></span><span>START / CONFIRM</span>
                  <span><kbd>ESC</kbd></span><span>PAUSE</span>
                </div>
                <dl className="bgr-howto">
                  <div><dt>1 THE BLOCK</dt><dd>HOP BAGS, PIGEONS, STEAM. GRAB CHANGE +{CONFIG.score.coin}, COFFEE +{CONFIG.score.coffee}.</dd></div>
                  <div><dt>2 THE BODEGA</dt><dd>HIT SPACE ON THE GREEN. +{CONFIG.score.sandwichStep} PER STEP.</dd></div>
                  <div><dt>3 THE TRAIN</dt><dd>BEAT THE DOORS. 3 HEARTS. EACH LEFT = +{CONFIG.score.heartBonus}.</dd></div>
                </dl>
              </div>
              <div className="bgr-list">
                <button type="button" className="bgr-btn bgr-btn--primary" data-autofocus data-testid="button-start-from-instructions" onClick={doStart}>START</button>
                <button type="button" className="bgr-btn" data-testid="button-back-to-title" onClick={doTitle}>BACK</button>
              </div>
            </div>
          )}

          {ph === 'paused' && (
            <div className="bgr-menu bgr-menu--panel" data-testid="screen-paused">
              <h2 className="bgr-h">PAUSED</h2>
              <div className="bgr-list">
                <button type="button" className="bgr-btn" data-autofocus data-testid="button-resume" onClick={doResume}>RESUME</button>
                <button type="button" className="bgr-btn" data-testid="button-restart" onClick={doStart}>RESTART</button>
                <button type="button" className="bgr-btn" aria-pressed={sound} data-testid="button-pause-sound" onClick={onToggleSound}>SOUND: {sound ? 'ON' : 'OFF'}</button>
                <button type="button" className="bgr-btn" data-testid="button-pause-exit" onClick={doExit}>BACK TO APARTMENT</button>
              </div>
            </div>
          )}

          {ended && (
            <div className="bgr-menu bgr-menu--panel" data-testid={`screen-${ph}`}>
              {ph === 'won' && (<>
                <h2 className="bgr-h" data-testid="text-ending-headline">YOU MADE IT.</h2>
                <p className="bgr-sub">BEC secured. Train caught.</p>
                <p className="bgr-punch">A REAL NEW YORK MINUTE.</p>
              </>)}
              {ph === 'missed' && (<>
                <h2 className="bgr-h bgr-h--bad" data-testid="text-ending-headline">YOU MISSED IT.</h2>
                <p className="bgr-sub">BEC secured. Train gone.</p>
                <p className="bgr-punch">HONESTLY? STILL A WIN.</p>
              </>)}
              {ph === 'gameover' && (<>
                <h2 className="bgr-h bgr-h--bad" data-testid="text-ending-headline">GAME OVER</h2>
                <p className="bgr-sub">The city won this round.</p>
                <p className="bgr-punch">THE BEC WILL WAIT. PROBABLY.</p>
              </>)}
              <div className="bgr-rows" data-testid="ending-score">
                <span>SCORE</span><b data-testid="text-final-score">{pad6(snap.score)}</b>
                {ph === 'won' && <><span>TRAIN</span><b>+{snap.bonusTrain}</b><span>HEARTS</span><b>+{snap.bonusHearts}</b></>}
                {ph !== 'gameover' && <><span>BEC</span><b data-testid="text-bec-rating">{rating}</b></>}
              </div>
              {ph === 'won' && snap.special && (
                <div className="bgr-special" data-testid="achievement-house-special">
                  <div className="bgr-special-text">
                    <p className="bgr-punch">HOUSE SPECIAL UNLOCKED.</p>
                  </div>
                  <Polaroid />
                </div>
              )}
              <div className="bgr-list">
                <button type="button" className="bgr-btn bgr-btn--primary" data-autofocus data-testid="button-retry" onClick={doStart}>
                  {ph === 'won' ? 'PLAY AGAIN' : 'TRY AGAIN'}
                </button>
                <button type="button" className="bgr-btn" data-testid="button-end-exit" onClick={doExit}>BACK TO APARTMENT</button>
              </div>
            </div>
          )}

          <div className="bgr-crt" aria-hidden="true" />
        </div>
      </div>

      <div className="bgr-touch" data-testid="touch-controls">
        <div className="bgr-touch-group">
          <button type="button" tabIndex={-1} aria-label="Move left" data-testid="button-touch-left" className={`bgr-tbtn${down.left ? ' is-down' : ''}`} {...touch('left')}>
            <svg viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor"><path d="M7 1h2v8H7L3 5z" opacity="0" /><path d="M6 1v2H5v1H4v2h1v1h1v2H5V8H4V7H3V6H2V4h1V3h1V2h1V1z" /></svg>
          </button>
          <button type="button" tabIndex={-1} aria-label="Move right" data-testid="button-touch-right" className={`bgr-tbtn${down.right ? ' is-down' : ''}`} {...touch('right')}>
            <svg viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor"><path d="M4 1v1h1v1h1v1h1v2H6v1H5v1H4v1h1V8h1V7h1V6h1V4H7V3H6V2H5V1z" /></svg>
          </button>
        </div>
        <button type="button" tabIndex={-1} aria-label={ph === 'level2' ? 'Stop the meter' : 'Jump'} data-testid="button-touch-jump" className={`bgr-tbtn bgr-tbtn--jump${down.jump ? ' is-down' : ''}`} {...touch('jump')}>
          {ph === 'level2' ? 'STOP' : 'JUMP'}
        </button>
      </div>
      <div className="bgr-legend">A D / ARROWS MOVE · SPACE JUMP / STOP · ENTER CONFIRM · ESC PAUSE</div>

      <div className="bgr-sr" role="status" aria-live="polite" data-testid="status-live">{status}. {live}</div>
    </div>
  );
}

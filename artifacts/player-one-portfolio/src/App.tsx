import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { primaryObjects, projects, roomObjects, type RoomObject } from '@/data/portfolio';
import { type RoomCat } from '@/data/cats';
import { CatAlbum } from '@/components/CatAlbum';
import { SoundtrackDock } from '@/components/SoundtrackDock';
import { useSoundtrack } from '@/hooks/useSoundtrack';
import { useRoomAudio } from '@/hooks/useRoomAudio';
import { useRoomViewport } from '@/hooks/useRoomViewport';
import { TitleCard } from '@/components/TitleCard';
import { TopBar } from '@/components/TopBar';
import { IndexBar } from '@/components/IndexBar';
import { RoomScene } from '@/components/RoomScene';
import { DetailPanel, type Panel } from '@/components/DetailPanel';
import { NewspaperInsert } from '@/components/NewspaperInsert';
import { DoorDeparture } from '@/components/DoorDeparture';
import { WindowStory } from '@/components/WindowStory';
import { ArcadeTransition } from '@/components/ArcadeTransition';
import nycWindow from '@/assets/nyc-story-photo-clean.png';
import './player-one.css';
import './house-guest.css';
import './responsive.css';

const WINDOW_IMAGE = nycWindow;
const loadBodega = () => import('@/components/bodega/BodegaGame');
const BodegaGame = lazy(loadBodega);

type Phase = 'title' | 'entering' | 'room';

function App() {
  const [phase, setPhase] = useState<Phase>('title');
  const stageRef = useRef<HTMLDivElement | null>(null);
  useRoomViewport(stageRef, phase !== 'title');
  const [panel, setPanel] = useState<Panel>(null);
  const [doorState, setDoorState] = useState<'closed' | 'opening' | 'closing'>('closed');
  const [windowState, setWindowState] = useState<'closed' | 'open' | 'closing'>('closed');
  const [arcadeState, setArcadeState] = useState<'closed' | 'open' | 'closing'>('closed');
  const [arcadeSound, setArcadeSound] = useState(false);
  const doorTimer = useRef<number | null>(null);
  const [activeObject, setActiveObject] = useState<string | null>(null);
  const [targetCat, setTargetCat] = useState<RoomCat | null>(null);
  useEffect(() => {
    if (phase !== 'room' || panel) return;
    const clearPointerIntent = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      if (activeObject && !event.target.closest('.scene-hotspot, .index-item')) setActiveObject(null);
      if (targetCat && !event.target.closest('.cat-presence')) setTargetCat(null);
    };
    // Host preview controls can receive the pointer outside our main element.
    // Returning keyboard focus must not keep a room hover latched there.
    window.addEventListener('pointermove', clearPointerIntent, true);
    return () => window.removeEventListener('pointermove', clearPointerIntent, true);
  }, [phase, panel, activeObject, targetCat]);
  const { sound, hasStarted, status: soundStatus, message: soundMessage, playerContainerRef, toggleSound: togglePlayback, setSound, preparePlayer } = useSoundtrack();
  const [soundtrackDismissed, setSoundtrackDismissed] = useState(false);
  const soundtrackReturnFocusRef = useRef<HTMLElement | SVGElement | null>(null);
  const rememberSoundTrigger = () => {
    if (document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement) soundtrackReturnFocusRef.current = document.activeElement;
  };
  const toggleSound = () => {
    if (!hasStarted || soundtrackDismissed) rememberSoundTrigger();
    setSoundtrackDismissed(false);
    togglePlayback();
  };
  const closeSoundtrack = () => {
    setSound(false);
    setSoundtrackDismissed(true);
    setActiveObject(null);
    window.requestAnimationFrame(() => soundtrackReturnFocusRef.current?.focus({ preventScroll: true }));
  };
  const { cue } = useRoomAudio(sound, phase === 'room' && arcadeState === 'closed', doorState === 'opening', windowState !== 'closed');
  const soundtrackHidden = soundtrackDismissed || arcadeState !== 'closed' || (panel?.kind === 'work' && !sound);
  const [lampOn, setLampOn] = useState(false);
  const [activeCat, setActiveCat] = useState<RoomCat | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | SVGElement | null>(null);
  const portfolioReturnRef = useRef<{ panel: Exclude<Panel, null>; scrollTop: number; projectName: string } | null>(null);
  const pendingPortfolioReturnRef = useRef(false);
  const catReturnFocusRef = useRef<HTMLElement | null>(null);
  const live = phase === 'room';

  useEffect(() => {
    if (!panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closePanel(); return; }
      if (event.key !== 'Tab') return;
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], iframe, video[controls], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) { event.preventDefault(); panelRef.current?.focus(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const inside = panelRef.current?.contains(document.activeElement);
      if (event.shiftKey && (!inside || document.activeElement === first)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (!inside || document.activeElement === last)) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    const focusFrame = window.requestAnimationFrame(() => {
      const saved = portfolioReturnRef.current;
      if (pendingPortfolioReturnRef.current && saved && (panel.kind === 'work' || panel.kind === 'projects')) {
        pendingPortfolioReturnRef.current = false;
        const body = panelRef.current?.querySelector<HTMLElement>('.panel-body');
        if (body) body.scrollTop = saved.scrollTop;
        const row = Array.from(panelRef.current?.querySelectorAll<HTMLButtonElement>('[data-project-name]') ?? [])
          .find((button) => button.dataset.projectName === saved.projectName);
        (row ?? closeButtonRef.current)?.focus({ preventScroll: true });
      } else closeButtonRef.current?.focus({ preventScroll: true });
    });
    return () => { window.cancelAnimationFrame(focusFrame); window.removeEventListener('keydown', onKey); };
  }, [panel]);

  const openWindow = () => {
    if (document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement) restoreFocusRef.current = document.activeElement;
    setWindowState('open');
  };
  const closeWindow = () => setWindowState((w) => (w === 'open' ? 'closing' : w));
  const finishWindow = () => {
    setWindowState('closed'); setActiveObject(null);
    window.requestAnimationFrame(() => restoreFocusRef.current?.focus({ preventScroll: true }));
  };
  const openArcade = () => {
    if (document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement) restoreFocusRef.current = document.activeElement;
    // The game takes foreground audio priority, without discarding song position.
    setArcadeSound(sound);
    setSound(false);
    void loadBodega().catch((error) => console.warn('Arcade cartridge could not preload.', error));
    setArcadeState('open');
  };
  const closeArcade = () => setArcadeState((state) => state === 'open' ? 'closing' : state);
  const finishArcade = () => {
    setArcadeState('closed');
    setActiveObject(null);
    window.requestAnimationFrame(() => restoreFocusRef.current?.focus({ preventScroll: true }));
  };
  const showPanel = (next: Exclude<Panel, null>) => {
    if (!panel && (document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement)) restoreFocusRef.current = document.activeElement;
    setPanel(next);
  };
  const backToPortfolio = () => {
    pendingPortfolioReturnRef.current = true;
    setPanel(portfolioReturnRef.current?.panel ?? { kind: 'work', title: 'The Work', object: roomObjects.find((item) => item.id === 'television') });
  };
  const exitPanel = () => {
    const finish = () => {
      portfolioReturnRef.current = null;
      pendingPortfolioReturnRef.current = false;
      setPanel(null);
      setDoorState('closed');
      setActiveObject(null);
      window.requestAnimationFrame(() => restoreFocusRef.current?.focus({ preventScroll: true }));
    };
    if (panel?.kind === 'door') {
      if (doorState === 'closing') return;
      setDoorState('closing');
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      doorTimer.current = window.setTimeout(finish, reducedMotion ? 0 : 650);
    } else finish();
  };
  const closePanel = () => {
    if (panel?.kind === 'project') backToPortfolio();
    else exitPanel();
  };
  useEffect(() => () => { if (doorTimer.current !== null) clearTimeout(doorTimer.current); }, []);

  const enter = () => {
    setPhase('entering');
    window.setTimeout(() => setPhase('room'), 1700);
  };
  const targetObject = (id: string) => { setTargetCat(null); setActiveObject(id); };
  const clearObject = (id: string) => {
    if (id === 'door' && doorState !== 'closed') return;
    setActiveObject((c) => (c === id ? null : c));
  };
  const openProject = (name: string) => {
    if (panel?.kind !== 'project') {
      portfolioReturnRef.current = {
        panel: panel?.kind === 'work' || panel?.kind === 'projects' ? panel : { kind: 'work', title: 'The Work', object: roomObjects.find((item) => item.id === 'television') },
        scrollTop: panel?.kind === 'work' || panel?.kind === 'projects' ? panelRef.current?.querySelector<HTMLElement>('.panel-body')?.scrollTop ?? 0 : 0,
        projectName: name,
      };
    }
    showPanel({ kind: 'project', title: name, subtitle: projects.find((i) => i.name === name)?.category, project: name });
  };
  const openResume = () => showPanel({ kind: 'resume', title: 'Resume', subtitle: 'Resume file not supplied yet.' });
  const openObject = (item: RoomObject) => {
    targetObject(item.id);
    switch (item.id) {
      case 'credential': openProject('Grand Rapids Rise'); return;
      case 'television': showPanel({ kind: 'work', title: 'The Work', subtitle: 'What does Brittney make?', object: item }); return;
      case 'tapes': showPanel({ kind: 'projects', title: 'Projects', subtitle: 'Can she lead ambitious creative work from idea through execution?', object: item }); return;
      case 'refrigerator': showPanel({ kind: 'process', title: 'The Process', subtitle: 'How does Brittney turn an idea into an experience?', object: item }); return;
      case 'newspaper': cue('paper'); showPanel({ kind: 'newspaper', title: 'Who the hell is Brittney Jenkins?', object: item }); return;
      case 'telephone': showPanel({ kind: 'contact', title: 'Contact', subtitle: 'How do I talk to Brittney?', object: item }); return;
      case 'door': cue('door'); setDoorState('opening'); showPanel({ kind: 'door', title: 'Headed out?', object: item }); return;
      case 'controller': openArcade(); return;
      case 'answering-machine': showPanel({ kind: 'testimonials', title: 'Testimonials', subtitle: item.note, object: item }); return;
      case 'record-player': showPanel({ kind: 'music', title: 'Music direction', subtitle: item.note, object: item }); return;
      case 'couch': showPanel({ kind: 'bio', title: 'A Closer Look', subtitle: item.note, object: item }); return;
      case 'painting': rememberSoundTrigger(); setSoundtrackDismissed(false); preparePlayer(); return;
      case 'window': openWindow(); return;
      case 'lamp': setLampOn((v) => !v); break;
    }
    showPanel({ kind: 'discovery', title: item.section, subtitle: item.note, object: item });
  };
  const openById = (id: string) => { const item = roomObjects.find((o) => o.id === id); if (item) openObject(item); };
  const openCat = (cat: RoomCat) => {
    catReturnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActiveObject(null); setTargetCat(null); setPanel(null); setActiveCat(cat);
  };
  const current = roomObjects.find((o) => o.id === activeObject);
  const caption = targetCat ? targetCat.name : current?.navigation === 'primary' ? `${current.objectName} — ${current.hint}` : current?.id === 'window' ? 'THE WINDOW · New York, for a minute.' : current && current.id !== 'door' ? 'You found something.' : null;

  return (
    <>
    <main
      className={`player-one hg ${phase === 'title' ? 'hg-title' : ''} ${panel?.kind === 'door' ? 'has-door' : ''} ${windowState !== 'closed' ? 'is-window' : ''} ${arcadeState !== 'closed' ? 'is-arcade' : ''} ${arcadeState === 'closing' ? 'is-arcade-closing' : ''} ${hasStarted && !soundtrackHidden ? 'has-soundtrack' : ''}`}
      inert={activeCat !== null}
      data-testid="page-house-guest"
      onPointerDownCapture={(event) => {
        if (event.target instanceof Element) event.target.closest<HTMLElement | SVGElement>('button, [role="button"]')?.focus({ preventScroll: true });
      }}
    >
      <div ref={stageRef} className={`hg-stage ${lampOn ? 'lamp-on' : ''}`} data-testid="status-master-plate">
        <RoomScene
          live={live} activeObject={activeObject} activeCat={activeCat} targetCat={targetCat} panelOpen={panel !== null || windowState !== 'closed' || arcadeState !== 'closed'} doorState={doorState} arcadeOpen={arcadeState !== 'closed'} arcadeClosing={arcadeState === 'closing'}
          onTarget={targetObject} onClear={clearObject} onOpen={openObject}
          onOpenCat={openCat} onTargetCat={(c) => { setActiveObject(null); setTargetCat(c); }} onLeaveCat={(c) => setTargetCat((cur) => (cur?.id === c.id ? null : cur))}
        />
        <div className={`hg-scrim ${phase === 'title' ? '' : 'is-clear'}`} aria-hidden="true" data-testid="title-apartment-background" />
      </div>

      {phase !== 'room' && <TitleCard leaving={phase === 'entering'} sound={sound} onEnter={enter} onToggleSound={toggleSound} />}

      {phase !== 'title' && (
        <div className="hg-chrome" inert={panel !== null || windowState !== 'closed' || arcadeState !== 'closed' || !live}>
          <TopBar
            sound={sound}
            onHome={() => { if (panel) closePanel(); }}
            onSound={toggleSound}
          />
          <div className="caption-slot hg-caption" aria-live="polite" data-testid="status-caption">{caption && <span key={caption}>{caption}</span>}</div>
          <IndexBar items={primaryObjects} activeId={activeObject} onTarget={targetObject} onClear={clearObject} onOpen={openObject} />
        </div>
      )}

      {panel?.kind === 'newspaper' ? <NewspaperInsert panelRef={panelRef} closeRef={closeButtonRef} onClose={closePanel} />
        : panel?.kind === 'door' ? <DoorDeparture panelRef={panelRef} closeRef={closeButtonRef} onClose={closePanel} closing={doorState === 'closing'} />
        : panel && (
          <DetailPanel
            panel={panel} panelRef={panelRef} closeRef={closeButtonRef} sound={sound} soundMessage={soundMessage} lampOn={lampOn}
            onClose={closePanel} onBackPortfolio={backToPortfolio} onExit={exitPanel} onToggleSound={toggleSound} onFilmPlay={() => { if (sound) setSound(false); }}
            onOpenProject={openProject} onOpenWork={() => openById('tapes')} onOpenResume={openResume} onOpenAbout={() => openById('newspaper')}
          />
        )}
      {windowState !== 'closed' && <WindowStory imageSrc={WINDOW_IMAGE} panelRef={panelRef} closeRef={closeButtonRef} closing={windowState === 'closing'} sound={sound} onToggleSound={toggleSound} onClose={closeWindow} onDone={finishWindow} />}
      {arcadeState !== 'closed' && (
        <ArcadeTransition closing={arcadeState === 'closing'} onClose={closeArcade} onDone={finishArcade}>
          <Suspense fallback={<div className="arcade-load-error" role="status"><p>Loading cartridge…</p><button onClick={closeArcade}>Back to apartment</button></div>}>
            <BodegaGame sound={arcadeSound} onToggleSound={() => setArcadeSound((enabled) => !enabled)} onExit={closeArcade} />
          </Suspense>
        </ArcadeTransition>
      )}
      {hasStarted && <SoundtrackDock playerContainerRef={playerContainerRef} sound={sound} status={soundStatus} message={soundMessage} onToggle={toggleSound} onClose={closeSoundtrack} titleScreen={phase === 'title'} modalOpen={panel !== null || windowState !== 'closed' || arcadeState !== 'closed' || activeCat !== null} hidden={soundtrackHidden} />}
      <span className="sr-only" aria-live="polite" data-testid="status-sound">{soundMessage}</span>
    </main>
    {activeCat && <CatAlbum key={activeCat.id} cat={activeCat} returnFocusTo={catReturnFocusRef.current} onClose={() => setActiveCat(null)} />}
    </>
  );
}

export default App;

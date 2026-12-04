
import { useEffect, useRef, useState } from 'react';
import { DetailPanel } from './_reference/components/DetailPanel.tsx';
import type { Panel } from './_reference/components/DetailPanel.tsx';
import { skrewballCase } from './_reference/data/skrewball-case.ts';
import { projects } from './_reference/data/portfolio.ts';

import { RoomScene } from './_reference/components/RoomScene.tsx';
import { TopBar } from './_reference/components/TopBar.tsx';
import { IndexBar } from './_reference/components/IndexBar.tsx';
import { TitleCard } from './_reference/components/TitleCard.tsx';
import { primaryObjects } from './_reference/data/portfolio.ts';
import { useRoomViewport } from './_reference/hooks/useRoomViewport.ts';
import './_reference/components/arcade-transition.css';

import './_group.css';
import './_reference/_global.css';
const noop = () => {};
export function Reference() {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const query = new URLSearchParams(window.location.search);
  const requested = query.get('view');
  const title = requested === 'cine' ? 'CINE IT!' : requested === 'irl' ? 'Bingo Loco × IRL' : requested === 'salsa' ? 'R&B & Salsa with Fe' : skrewballCase.title;
  const project = projects.find((item) => item.name === title);
  const panel: Exclude<Panel, null> = requested === 'work' ? { kind: 'work', title: 'The Work' }
    : { kind: 'project', title, project: title, subtitle: project?.category };
  useEffect(() => {
    if (query.get('chapter') === 'execution') panelRef.current?.querySelector('#chapter-execution')?.scrollIntoView();
    if (query.get('directory-end') === '1') {
      const body = panelRef.current?.querySelector<HTMLElement>('.panel-body');
      if (body) body.scrollTop = body.scrollHeight;
    }
  }, []);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeObject, setActiveObject] = useState<string | null>(null);
  useRoomViewport(stageRef, requested === 'room');
  if (requested === 'room' || requested === 'title') return (
    <main className={`player-one hg ${requested === 'title' ? 'hg-title' : ''}`}>
      <style>{'.hg-chrome { animation: none; opacity: 1; }'}</style>
      <div ref={stageRef} className="hg-stage">
        <RoomScene live={requested === 'room'} activeObject={activeObject} activeCat={null} targetCat={null} panelOpen={false} doorState="closed"
          onTarget={setActiveObject} onClear={()=>setActiveObject(null)} onOpen={noop}
          onOpenCat={noop} onTargetCat={noop} onLeaveCat={noop}/>
        <div className={`hg-scrim ${requested === 'room' ? 'is-clear' : ''}`} aria-hidden="true"/>
      </div>
      {requested === 'title' ? <TitleCard leaving={false} sound={false} onEnter={noop} onToggleSound={noop}/> :
        <div className="hg-chrome"><TopBar sound={false} onHome={noop} onSound={noop}/>
          <div className="caption-slot hg-caption"/>
          <IndexBar items={primaryObjects} activeId={activeObject} onTarget={setActiveObject} onClear={()=>setActiveObject(null)} onOpen={noop}/>
        </div>}
    </main>
  );

  return <main className="player-one hg">
    <DetailPanel panel={panel}
      panelRef={panelRef} closeRef={closeRef} sound={false} soundMessage="" lampOn={true}
      onClose={noop} onToggleSound={noop} onFilmPlay={noop} onOpenProject={noop}
      onOpenWork={noop} onOpenResume={noop} onOpenAbout={noop} />
  </main>;
}

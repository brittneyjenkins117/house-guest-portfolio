
import { useEffect, useRef } from 'react';
import { DetailPanel } from './_reference/components/DetailPanel.tsx';
import type { Panel } from './_reference/components/DetailPanel.tsx';
import { skrewballCase } from './_reference/data/skrewball-case.ts';
import { projects } from './_reference/data/portfolio.ts';
import './_group.css';
import './_reference/_global.css';
const noop = () => {};
export function Reference() {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const query = new URLSearchParams(window.location.search);
  const requested = query.get('view');
  const title = requested === 'cine' ? 'CINE IT!' : requested === 'irl' ? 'Bingo Loco × IRL' : skrewballCase.title;
  const project = projects.find((item) => item.name === title);
  const panel: Exclude<Panel, null> = requested === 'work' ? { kind: 'work', title: 'The Work' }
    : { kind: 'project', title, project: title, subtitle: project?.category };
  useEffect(() => {
    if (query.get('chapter') === 'execution') panelRef.current?.querySelector('#chapter-execution')?.scrollIntoView();
  }, []);
  return <main className="player-one hg">
    <DetailPanel panel={panel}
      panelRef={panelRef} closeRef={closeRef} sound={false} soundMessage="" lampOn={true}
      onClose={noop} onToggleSound={noop} onFilmPlay={noop} onOpenProject={noop}
      onOpenWork={noop} onOpenResume={noop} onOpenAbout={noop} />
  </main>;
}


import { useRef } from 'react';
import { DetailPanel } from './_current/components/DetailPanel.tsx';
import { skrewballCase } from './_current/data/skrewball-case.ts';
import './_group.css';
const noop = () => {};
export function Current() {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  return <main className="player-one hg">
    <DetailPanel panel={{kind:'project',title:skrewballCase.title,project:skrewballCase.title,subtitle:'Brand Activation / Live Entertainment'}}
      panelRef={panelRef} closeRef={closeRef} sound={false} soundMessage="" lampOn={true}
      onClose={noop} onToggleSound={noop} onFilmPlay={noop} onOpenProject={noop}
      onOpenWork={noop} onOpenResume={noop} onOpenAbout={noop} />
  </main>;
}

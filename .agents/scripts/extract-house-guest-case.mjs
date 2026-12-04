import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, relative, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Copy the real component import graph; never approximate the existing design.
const root = fileURLToPath(new URL('../../', import.meta.url));
const app = resolve(root, 'artifacts/player-one-portfolio/src');
const group = resolve(root, 'artifacts/mockup-sandbox/src/components/mockups', process.argv[3] ?? 'house-guest-case');
const name = process.argv[2] ?? 'Current';
if (!['Current', 'Reference'].includes(name)) throw new Error('Expected Current or Reference.');
const snapshot = resolve(group, `_${name.toLowerCase()}`);
const readabilityPreview = process.argv[3] === 'house-guest-readability' && name === 'Reference';
mkdirSync(snapshot, { recursive: true });
const visited = new Set();
function copySource(source) {
  if (visited.has(source)) return;
  visited.add(source);
  const destination = resolve(snapshot, relative(app, source));
  mkdirSync(dirname(destination), { recursive: true });
  if (!/\.(tsx?|css)$/.test(source)) { copyFileSync(source, destination); return; }
  let text = readFileSync(source, 'utf8').replaceAll('import.meta.env.BASE_URL', "'/'");
  text = text.replace(/((?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"])([^'"]+)(['"])/g, (match, before, specifier, after) => {
    if (!specifier.startsWith('@/') && !specifier.startsWith('.')) return match;
    const unresolved = specifier.startsWith('@/') ? resolve(app, specifier.slice(2)) : resolve(dirname(source), specifier);
    const target = [unresolved, `${unresolved}.tsx`, `${unresolved}.ts`, resolve(unresolved, 'index.tsx'), resolve(unresolved, 'index.ts')].find((candidate) => existsSync(candidate) && (extname(candidate) !== ''));
    if (!target) throw new Error(`Missing local dependency ${specifier} from ${relative(app, source)}`);
    copySource(target);
    let rewritten = relative(dirname(destination), resolve(snapshot, relative(app, target))).replaceAll('\\', '/');
    if (!rewritten.startsWith('.')) rewritten = `./${rewritten}`;
    return `${before}${rewritten}${after}`;
  });
  writeFileSync(destination, text);
}
copySource(resolve(app, 'components/DetailPanel.tsx'));
if (readabilityPreview) {
  for (const component of ['RoomScene', 'TopBar', 'IndexBar', 'TitleCard']) copySource(resolve(app, `components/${component}.tsx`));
  copySource(resolve(app, 'hooks/useRoomViewport.ts'));
  copySource(resolve(app, 'components/arcade-transition.css'));
}
if (name === 'Reference') {
  for (const stylesheet of ['player-one', 'house-guest', 'responsive']) {
    copyFileSync(resolve(app, `${stylesheet}.css`), resolve(snapshot, `_app-${stylesheet}.css`));
  }
  writeFileSync(resolve(snapshot, '_global.css'), ['player-one', 'house-guest', 'responsive'].map((stylesheet) => `@import './_app-${stylesheet}.css';`).join('\n'));
}
if (!existsSync(resolve(group, '_group.css'))) {
  const indexCss = readFileSync(resolve(app, 'index.css'), 'utf8');
  const fonts = indexCss.match(/^@import url\([^\n]+/gm) ?? [];
  const tokens = indexCss.match(/(?:^|\n)(?::root|\.dark)\s*\{[^}]*\}/g) ?? [];
  for (const stylesheet of ['player-one', 'house-guest', 'responsive']) {
    copyFileSync(resolve(app, `${stylesheet}.css`), resolve(group, `_app-${stylesheet}.css`));
  }
  writeFileSync(resolve(group, '_group.css'), [
    ...fonts,
    ...['player-one', 'house-guest', 'responsive'].map((stylesheet) => `@import './_app-${stylesheet}.css';`),
    ...tokens,
    'html, body, #root { margin: 0; min-height: 100%; }',
  ].join('\n'));
}
writeFileSync(resolve(group, `${name}.tsx`), `
import { useEffect, useRef, useState } from 'react';
import { DetailPanel } from './_${name.toLowerCase()}/components/DetailPanel.tsx';
import type { Panel } from './_${name.toLowerCase()}/components/DetailPanel.tsx';
import { skrewballCase } from './_${name.toLowerCase()}/data/skrewball-case.ts';
import { projects } from './_${name.toLowerCase()}/data/portfolio.ts';
${readabilityPreview ? `
import { RoomScene } from './_reference/components/RoomScene.tsx';
import { TopBar } from './_reference/components/TopBar.tsx';
import { IndexBar } from './_reference/components/IndexBar.tsx';
import { TitleCard } from './_reference/components/TitleCard.tsx';
import { primaryObjects } from './_reference/data/portfolio.ts';
import { useRoomViewport } from './_reference/hooks/useRoomViewport.ts';
import './_reference/components/arcade-transition.css';
` : ''}
import './_group.css';
${name === 'Reference' ? "import './_reference/_global.css';" : ''}
const noop = () => {};
export function ${name}() {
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
${readabilityPreview ? `
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeObject, setActiveObject] = useState<string | null>(null);
  useRoomViewport(stageRef, requested === 'room');
  if (requested === 'room' || requested === 'title') return (
    <main className={\`player-one hg \${requested === 'title' ? 'hg-title' : ''}\`}>
      <style>{'.hg-chrome { animation: none; opacity: 1; }'}</style>
      <div ref={stageRef} className="hg-stage">
        <RoomScene live={requested === 'room'} activeObject={activeObject} activeCat={null} targetCat={null} panelOpen={false} doorState="closed"
          onTarget={setActiveObject} onClear={()=>setActiveObject(null)} onOpen={noop}
          onOpenCat={noop} onTargetCat={noop} onLeaveCat={noop}/>
        <div className={\`hg-scrim \${requested === 'room' ? 'is-clear' : ''}\`} aria-hidden="true"/>
      </div>
      {requested === 'title' ? <TitleCard leaving={false} sound={false} onEnter={noop} onToggleSound={noop}/> :
        <div className="hg-chrome"><TopBar sound={false} onHome={noop} onSound={noop}/>
          <div className="caption-slot hg-caption"/>
          <IndexBar items={primaryObjects} activeId={activeObject} onTarget={setActiveObject} onClear={()=>setActiveObject(null)} onOpen={noop}/>
        </div>}
    </main>
  );
` : ''}
  return <main className="player-one hg">
    <DetailPanel panel={panel}
      panelRef={panelRef} closeRef={closeRef} sound={false} soundMessage="" lampOn={true}
      onClose={noop} onToggleSound={noop} onFilmPlay={noop} onOpenProject={noop}
      onOpenWork={noop} onOpenResume={noop} onOpenAbout={noop} />
  </main>;
}
`);
console.log(`${name}: extracted ${visited.size} source dependencies.`);

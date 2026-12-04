// Exercise the real App navigation callbacks with minimal hook/DOM adapters.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = new URL('../../', import.meta.url);
const require = createRequire(new URL('artifacts/api-server/package.json', root));
const { build } = require('esbuild');
const output = fileURLToPath(new URL('generated-artifacts/portfolio-return-check.cjs', root));
await build({
  stdin: {
    resolveDir: fileURLToPath(root), loader: 'tsx',
    contents: `
      import assert from 'node:assert/strict';
      import App from './artifacts/player-one-portfolio/src/App';
      import { primaryObjects } from './artifacts/player-one-portfolio/src/data/portfolio';
      const H = globalThis.__navigationHarness = { slots: [], cursor: 0, effects: [], frames: [], listeners: new Map() };
      let focused = null;
      class ElementMock { constructor(name) { this.name=name; this.dataset={projectName:name}; } focus(){focused=this;document.activeElement=this;} }
      globalThis.HTMLElement = ElementMock; globalThis.SVGElement = ElementMock;
      const roomTrigger = new ElementMock('room television');
      globalThis.document = { activeElement: roomTrigger };
      globalThis.window = {
        addEventListener:(name,fn)=>H.listeners.set(name,fn), removeEventListener:(name)=>H.listeners.delete(name),
        requestAnimationFrame:(fn)=>{H.frames.push(fn);return H.frames.length;}, cancelAnimationFrame:()=>{},
        setTimeout:(fn)=>{fn();return 1;}, clearTimeout:()=>{}, matchMedia:()=>({matches:true})
      };
      const all = (node) => !node || typeof node!=='object' ? [] : [node, ...[node.props?.children].flat(Infinity).flatMap(all)];
      let tree, detail, body={scrollTop:0}, lastKey=null;
      const rows = new Map(['CINE IT!','Skrewball × Bingo Loco','R&B & Salsa with Fe'].map(n=>[n,new ElementMock(n)]));
      const close = new ElementMock('close');
      function render() {
        H.cursor=0; tree=App();
        detail=all(tree).find(n=>n.type?.name==='DetailPanel');
        const key=detail ? detail.props.panel.kind+':'+(detail.props.panel.project??'') : null;
        if(key!==lastKey){body={scrollTop:0};lastKey=key;}
        if(detail){
          detail.props.panelRef.current={querySelector:()=>body,querySelectorAll:()=>Array.from(rows.values())};
          detail.props.closeRef.current=close;
        }
        H.effects.splice(0).forEach(fn=>fn()); H.frames.splice(0).forEach(fn=>fn());
        return detail;
      }
      render();
      all(tree).find(n=>n.type?.name==='TitleCard').props.onEnter(); render();
      const openRoom = id => {document.activeElement=roomTrigger;all(tree).find(n=>n.type?.name==='IndexBar').props.onOpen(primaryObjects.find(o=>o.id===id));render();};
      openRoom('television');
      assert.equal(detail.props.panel.kind,'work');
      body.scrollTop=640; document.activeElement=rows.get('CINE IT!');
      detail.props.onOpenProject('CINE IT!');render();
      assert.equal(detail.props.panel.kind,'project');
      assert.equal(all(tree).find(n=>n.type?.name==='RoomScene').props.panelOpen,true);
      detail.props.onClose();render();
      assert.equal(detail.props.panel.kind,'work');assert.equal(body.scrollTop,640);assert.equal(focused,rows.get('CINE IT!'));
      body.scrollTop=310;detail.props.onOpenProject('R&B & Salsa with Fe');render();
      detail.props.onBackPortfolio();render();
      assert.equal(detail.props.panel.kind,'work');assert.equal(body.scrollTop,310);assert.equal(focused,rows.get('R&B & Salsa with Fe'));
      detail.props.onOpenProject('CINE IT!');render();
      H.listeners.get('keydown')({key:'Escape',preventDefault(){}});render();
      assert.equal(detail.props.panel.kind,'work');
      detail.props.onOpenProject('CINE IT!');render();detail.props.onExit();render();
      assert.equal(detail,undefined);assert.equal(focused,roomTrigger);
      openRoom('tapes');body.scrollTop=420;detail.props.onOpenProject('Skrewball × Bingo Loco');render();
      detail.props.onClose();render();assert.equal(detail.props.panel.kind,'projects');assert.equal(body.scrollTop,420);
      detail.props.onClose();render();assert.equal(detail,undefined);
      console.log('PASS actual App callbacks: X, Escape and portfolio action preserve engagement, directory origin, scroll and row focus; apartment exit remains separate.');
    `,
  },
  outfile: output, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic',
  alias: { '@': fileURLToPath(new URL('artifacts/player-one-portfolio/src', root)) },
  loader: { '.css': 'empty', '.webp': 'dataurl', '.png': 'dataurl' },
  define: { 'import.meta.env.BASE_URL': '"/"' },
  plugins: [{
    name: 'navigation-adapters',
    setup(builder) {
      builder.onResolve({filter:/^react$/},args=>args.importer.endsWith('/App.tsx') ? {path:'hooks',namespace:'navigation'} : undefined);
      builder.onResolve({filter:/hooks\/use(Soundtrack|RoomAudio|RoomViewport)$/},args=>({path:args.path,namespace:'navigation'}));
      builder.onResolve({filter:/^@\/components\//},args=>({path:args.path.split('/').pop(),namespace:'navigation'}));
      builder.onLoad({filter:/.*/,namespace:'navigation'},args=>{
        if(args.path==='hooks') return {contents:`
          export function useState(initial){const h=globalThis.__navigationHarness,i=h.cursor++;if(!(i in h.slots))h.slots[i]=typeof initial==='function'?initial():initial;return[h.slots[i],v=>h.slots[i]=typeof v==='function'?v(h.slots[i]):v];}
          export function useRef(initial){const h=globalThis.__navigationHarness,i=h.cursor++;return h.slots[i]??(h.slots[i]={current:initial});}
          export function useEffect(fn,deps){const h=globalThis.__navigationHarness,i=h.cursor++,old=h.slots[i];if(!old||deps.some((v,j)=>v!==old.deps[j])){h.effects.push(()=>{old?.cleanup?.();h.slots[i]={deps,cleanup:fn()};});}}
          export const lazy=()=>()=>null; export const Suspense=()=>null;
        `};
        if(args.path.includes('useSoundtrack')) return {contents:"export const useSoundtrack=()=>({sound:false,hasStarted:false,playerContainerRef:{current:null},toggleSound(){},setSound(){},preparePlayer(){}})"};
        if(args.path.includes('useRoomAudio')) return {contents:"export const useRoomAudio=()=>({cue(){}})"};
        if(args.path.includes('useRoomViewport')) return {contents:"export const useRoomViewport=()=>{}"};
        return {contents:`export function ${args.path}(){return null;} export default ${args.path};`};
      });
    },
  }],
  logLevel:'silent',
});
process.stdout.write(execFileSync(process.execPath,[output],{encoding:'utf8'}));

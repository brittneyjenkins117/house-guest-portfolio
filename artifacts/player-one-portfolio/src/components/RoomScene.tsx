import type { CSSProperties } from 'react';
import { roomObjects, type RoomObject } from '@/data/portfolio';
import { coffeeTableOcclusion } from '@/data/room-geometry';
import { roomCats, type RoomCat } from '@/data/cats';
import { CatPresence } from '@/components/CatPresence';
import { TelevisionScreen } from '@/components/TelevisionScreen';
import { ArcadeFrontTelevision } from '@/components/ArcadeFrontTelevision';
import masterPlate from '@/assets/player-one-interactive.webp';

type Props = {
  live: boolean; activeObject: string | null; activeCat: RoomCat | null; targetCat: RoomCat | null; panelOpen: boolean; doorState: 'closed' | 'opening' | 'closing'; arcadeOpen?: boolean; arcadeClosing?: boolean;
  onTarget: (id: string) => void; onClear: (id: string) => void; onOpen: (item: RoomObject) => void;
  onOpenCat: (cat: RoomCat) => void; onTargetCat: (cat: RoomCat) => void; onLeaveCat: (cat: RoomCat) => void;
};

const ORIGINS: Record<string, string> = {
  refrigerator: '402px 190px', tapes: '48px 397px', controller: '559px 417px', telephone: '946px 356px',
  newspaper: '487px 410px', door: '801px 186px', television: '80px 290px',
};

export function RoomScene(p: Props) {
  const motionId = p.doorState !== 'closed' ? 'door' : p.activeObject === 'door' ? null : p.activeObject;
  const motion = roomObjects.find((o) => o.id === motionId && o.path && ORIGINS[o.id]);
  return (
    <div
      className={`scene-world ${p.activeCat ? 'is-inspecting-cat' : ''} ${!p.live || p.panelOpen || p.activeCat ? 'is-discovery-quiet' : ''}`}
      inert={!p.live || p.panelOpen || p.activeCat !== null}
      style={{ transformOrigin: p.activeCat ? `${(p.activeCat.placement.left + p.activeCat.placement.width / 2) / 1024 * 100}% ${p.activeCat.placement.baseline / 576 * 100}%` : '50% 50%' }}
    >
      <img className="master-image" src={masterPlate} alt="A warm, lived-in apartment living room seen from the fourth wall." fetchPriority="high" draggable="false" />
      <svg className={`scene-hotspots ${!p.live || p.panelOpen || p.activeCat ? 'is-discovery-quiet' : ''}`} viewBox="0 0 1024 576" preserveAspectRatio="none" role="group" aria-label="Interactive objects in the apartment" style={{ pointerEvents: p.live ? undefined : 'none' }}>
        <defs>
          <clipPath id="active-object-clip"><path d={motion?.motionPath ?? motion?.path ?? ''} /></clipPath>
          <clipPath id="couch-visible" clipPathUnits="userSpaceOnUse"><path d={`M0 0 H1024 V576 H0 Z ${coffeeTableOcclusion}`} clipRule="evenodd" /></clipPath>
          <linearGradient id="door-light" x1="0" x2="1"><stop offset="0" stopColor="#ffd28a" stopOpacity=".15" /><stop offset="1" stopColor="#ffc46a" stopOpacity=".85" /></linearGradient>
          <radialGradient id="hallway-spill"><stop stopColor="#ffc46a" stopOpacity=".25" /><stop offset="1" stopColor="#ffc46a" stopOpacity="0" /></radialGradient>
        </defs>
        {motion && (
          <g clipPath="url(#active-object-clip)" aria-hidden="true" pointerEvents="none" data-door-state={motion.id === 'door' ? p.doorState : undefined}>
            {motion.id === 'door' && <rect className="door-light-rect" x="795" y="75" width="110" height="220" fill="url(#door-light)" />}
            <image href={masterPlate} width="1024" height="576" className="scene-object-motion" data-id={motion.id} style={{ transformOrigin: ORIGINS[motion.id] }} />
          </g>
        )}
        {p.doorState !== 'closed' && <ellipse cx="853" cy="299" rx="72" ry="22" fill="url(#hallway-spill)" pointerEvents="none" className={`hallway-spill ${p.doorState}`} aria-hidden="true" />}
        <TelevisionScreen playing={p.live && p.activeObject === 'television' && !p.panelOpen && p.activeCat === null && !p.arcadeOpen} />
        <ArcadeFrontTelevision visible={p.arcadeOpen === true} returning={p.arcadeClosing === true} />
        {roomObjects.filter((item): item is RoomObject & { path: string } => item.path !== null).sort((a, b) => (a.id === 'couch' ? 0 : 1) - (b.id === 'couch' ? 0 : 1)).map((item, index) => (
          <path
            key={item.id}
            d={item.path}
            pathLength={1}
            style={{ '--i': index } as CSSProperties}
            clipPath={item.id === 'couch' ? 'url(#couch-visible)' : undefined}
            className={`scene-hotspot ${p.activeObject === item.id ? 'is-active' : ''} ${item.id === 'door' ? 'is-door' : ''}`}
            role="button"
            tabIndex={p.live ? 0 : -1}
            aria-label={item.navigation === 'primary' ? `${item.title}: ${item.objectName}` : item.title}
            data-id={item.id}
            data-testid={`hotspot-${item.id}`}
            onPointerEnter={() => p.onTarget(item.id)}
            onPointerLeave={(e) => { if (document.activeElement !== e.currentTarget || !e.currentTarget.matches(':focus-visible')) p.onClear(item.id); }}
            onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) p.onTarget(item.id); }}
            onBlur={() => p.onClear(item.id)}
            onClick={() => p.onOpen(item)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.onOpen(item); } }}
          />
        ))}
      </svg>
      {roomCats.map((cat) => (
        <CatPresence key={cat.id} cat={cat} interactive={p.live} targeted={p.targetCat?.id === cat.id} onOpen={p.onOpenCat} onTarget={p.onTargetCat} onLeave={p.onLeaveCat} />
      ))}
    </div>
  );
}

import type { RoomObject } from '../data/portfolio.ts';

type Props = {
  items: RoomObject[]; activeId: string | null;
  onTarget: (id: string) => void; onClear: (id: string) => void; onOpen: (item: RoomObject) => void;
};

export function IndexBar({ items, activeId, onTarget, onClear, onOpen }: Props) {
  return (
    <nav className="index-bar hg-index" aria-label="Portfolio destinations" data-testid="section-object-index">
      {items.map((item, index) => (
        <button
          key={item.id}
          className={`index-item ${activeId === item.id ? 'is-active' : ''}`}
          onClick={() => onOpen(item)}
          onMouseEnter={() => onTarget(item.id)}
          onMouseLeave={(e) => { if (document.activeElement !== e.currentTarget || !e.currentTarget.matches(':focus-visible')) onClear(item.id); }}
          onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) onTarget(item.id); }}
          onBlur={() => onClear(item.id)}
          data-testid={`button-object-${item.id}`}
        >
          <b>{String(index + 1).padStart(2, '0')}</b>{item.title}
        </button>
      ))}
    </nav>
  );
}

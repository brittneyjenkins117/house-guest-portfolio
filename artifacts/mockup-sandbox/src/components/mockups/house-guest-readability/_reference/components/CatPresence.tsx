import type { RoomCat } from '../data/cats.ts';

type CatPresenceProps = {
  cat: RoomCat;
  interactive: boolean;
  targeted: boolean;
  onOpen: (cat: RoomCat) => void;
  onTarget: (cat: RoomCat) => void;
  onLeave: (cat: RoomCat) => void;
};

export function CatPresence({ cat, interactive, targeted, onOpen, onTarget, onLeave }: CatPresenceProps) {
  return (
    <div
      className={`cat-presence cat-presence-${cat.id}${targeted ? ' is-targeted' : ''}`}
      style={{
        left: `${cat.placement.left / 1024 * 100}%`,
        bottom: `${(576 - cat.placement.baseline) / 576 * 100}%`,
        width: `${cat.placement.width / 1024 * 100}%`,
      }}
    >
      <span className="cat-contact-shadow" aria-hidden="true" />
      <img className="cat-cutout" src={cat.image} alt="" draggable="false" />
      <button
        className="cat-trigger"
        style={{ clipPath: cat.silhouette }}
        aria-label={cat.name}
        disabled={!interactive}
        tabIndex={interactive ? 0 : -1}
        onPointerEnter={() => onTarget(cat)}
        onPointerLeave={(event) => { if (document.activeElement !== event.currentTarget) onLeave(cat); }}
        onFocus={() => onTarget(cat)}
        onBlur={() => onLeave(cat)}
        onClick={(event) => {
          event.currentTarget.focus();
          onOpen(cat);
        }}
        data-testid={`cat-trigger-${cat.id}`}
      />
    </div>
  );
}

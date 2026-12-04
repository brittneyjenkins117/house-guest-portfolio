import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { RoomCat } from '@/data/cats';
import './cat-experience.css';

type CatAlbumProps = {
  cat: RoomCat;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
};

export function CatAlbum({ cat, onClose, returnFocusTo }: CatAlbumProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [contactSheet, setContactSheet] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const photo = cat.photos[photoIndex];

  useEffect(() => {
    const trigger = returnFocusTo;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      requestAnimationFrame(() => {
        if (trigger?.isConnected) trigger.focus();
      });
    };
  }, []);

  const changePhoto = (direction: number) => {
    setPhotoIndex((current) => (current + direction + cat.photos.length) % cat.photos.length);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    } else if (!contactSheet && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      changePhoto(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'Tab') {
      const controls = dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      className="cat-album-overlay"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
      data-testid="cat-album-overlay"
    >
      <section
        ref={dialogRef}
        className="cat-album"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cat-album-title"
        onKeyDown={onKeyDown}
        data-testid="cat-album"
      >
        <header className="cat-album-header">
          <h2 id="cat-album-title">{cat.name}</h2>
          <button ref={closeRef} className="cat-album-close" onClick={onClose} aria-label="Put the photos away" data-testid="button-close-cat-album"><X size={18} /></button>
        </header>

        {contactSheet ? (
          <div className="cat-contact-sheet" data-testid="cat-contact-sheet">
            {cat.photos.map((item, index) => (
              <button key={item.src} onClick={() => {
                setPhotoIndex(index);
                setContactSheet(false);
                requestAnimationFrame(() => closeRef.current?.focus());
              }} aria-label={`View photograph ${index + 1}: ${item.caption}`}>
                <img src={item.src} alt={item.alt} loading="lazy" />
                <span>{String(index + 1).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="cat-photo-stack">
            <span className="cat-print-behind" aria-hidden="true" />
            <figure className="cat-polaroid">
              <img key={photo.src} src={photo.src} alt={photo.alt} data-testid="cat-album-photo" />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          </div>
        )}

        <footer className="cat-album-footer">
          <div className="cat-photo-controls">
            <button onClick={() => { setContactSheet(false); changePhoto(-1); }} aria-label="Previous photograph" data-testid="cat-photo-previous"><ArrowLeft size={16} /></button>
            <span aria-live="polite">{String(photoIndex + 1).padStart(2, '0')} / {String(cat.photos.length).padStart(2, '0')}</span>
            <button onClick={() => { setContactSheet(false); changePhoto(1); }} aria-label="Next photograph" data-testid="cat-photo-next"><ArrowRight size={16} /></button>
          </div>
          <button className="cat-see-more" onClick={() => setContactSheet((current) => !current)} data-testid="cat-see-more">{contactSheet ? 'Back to the stack' : 'See more'} <ArrowRight size={13} /></button>
        </footer>
      </section>
    </div>
  );
}

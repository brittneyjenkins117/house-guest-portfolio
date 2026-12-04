import { useEffect, useRef, useState } from 'react';
import { televisionFilm } from '../data/television-film.ts';
import './television-film.css';

type Props = { onPlay: () => void; presentation?: 'featured' | 'cinematic' };

export function TelevisionFilm({ onPlay, presentation = 'featured' }: Props) {
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      // A detached media element can keep playing. Stop audio and release its
      // download explicitly when visitors close or navigate away from the TV.
      video?.pause();
      video?.removeAttribute('src');
      video?.load();
    };
  }, []);
  return (
    <section className={`television-film television-film--${presentation}`} aria-label={presentation === 'cinematic' ? 'Activation film' : undefined} aria-labelledby={presentation === 'featured' ? 'television-film-title' : undefined}>
      {presentation === 'featured' && <>
        <span className="panel-kicker">Featured film</span>
        <h3 id="television-film-title">{televisionFilm.title}</h3>
      </>}
      <video
        ref={videoRef}
        src={televisionFilm.video}
        poster={televisionFilm.poster}
        controls
        playsInline
        preload="metadata"
        aria-label={televisionFilm.title}
        onPlay={onPlay}
        onError={() => setFailed(true)}
        data-testid="video-television-film"
      />
      {failed && (
        <p className="small-note" role="alert">
          The video couldn’t be loaded. <a href={televisionFilm.video} target="_blank" rel="noopener noreferrer">Open the film directly</a>.
        </p>
      )}
    </section>
  );
}

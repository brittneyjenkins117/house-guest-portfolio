import { useEffect, useRef, useState } from 'react';
import { televisionFilm } from '../data/television-film.ts';

type Props = { playing: boolean };

export function TelevisionScreen({ playing }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) void video.play().catch(() => {
      // An interrupted play request is normal when a visitor opens the TV panel.
      if (video.error) setFailed(true);
    });
    else video.pause();
    return () => video.pause();
  }, [playing, failed]);

  // The CRT is seen from the side: project a 4:3 screen onto its photographed
  // glass and clip it to the bezel, not to the television's whole silhouette.
  const projection = 'matrix(0.28125 -0.0625 0.05 0.716667 77 255)';
  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <clipPath id="television-glass">
          <path d="M79 255 Q77 255 77 258 L82 337 Q83 341 85 339 L125 323 Q128 321 127 316 L122 248 Q122 244 119 245 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#television-glass)">
        <rect width="160" height="120" fill="#080706" transform={projection} />
        <image href={televisionFilm.poster} width="160" height="120" transform={projection} preserveAspectRatio="xMidYMid meet" />
        {!failed && (
          <foreignObject width="160" height="120" transform={projection}>
            <video
              ref={videoRef}
              src={televisionFilm.preview}
              poster={televisionFilm.poster}
              muted
              loop
              playsInline
              preload="none"
              tabIndex={-1}
              style={{ display: 'block', width: 160, height: 120, objectFit: 'contain', background: '#080706' }}
              onError={() => setFailed(true)}
              data-testid="video-television-preview"
            />
          </foreignObject>
        )}
      </g>
    </g>
  );
}

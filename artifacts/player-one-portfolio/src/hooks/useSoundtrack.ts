import { useCallback, useEffect, useRef, useState } from 'react';
import { soundtrack } from '@/data/soundtrack';
import { loadYouTubeAPI, type YouTubePlayer } from '@/lib/youtube-api';

export type SoundtrackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'blocked' | 'error';
const messages: Record<SoundtrackStatus, string> = {
  idle: 'Sound off.',
  loading: 'Starting Baltimore…',
  playing: 'Playing Baltimore — Nina Simone.',
  paused: 'Baltimore paused. Sound On resumes playback.',
  blocked: 'Playback did not start. Press Play in the YouTube player or try Sound On again.',
  error: 'YouTube is unavailable here. Open the official audio on YouTube.',
};

export function useSoundtrack() {
  const [sound, setEnabled] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [status, setStatus] = useState<SoundtrackStatus>('idle');
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const readyRef = useRef(false);
  const desiredRef = useRef(false);
  const pausingRef = useRef(false);
  const startTimerRef = useRef<number | null>(null);

  const clearStartTimer = useCallback(() => {
    if (startTimerRef.current !== null) window.clearTimeout(startTimerRef.current);
    startTimerRef.current = null;
  }, []);

  const failPlayback = useCallback((nextStatus: 'blocked' | 'error') => {
    clearStartTimer();
    desiredRef.current = false;
    pausingRef.current = true;
    setEnabled(false);
    setStatus(nextStatus);
    if (readyRef.current) playerRef.current?.pauseVideo();
  }, [clearStartTimer]);

  const play = useCallback(() => {
    if (!readyRef.current || !playerRef.current) return;
    clearStartTimer();
    pausingRef.current = false;
    playerRef.current.playVideo();
    startTimerRef.current = window.setTimeout(() => failPlayback('blocked'), 10000);
  }, [clearStartTimer, failPlayback]);

  const setSound = useCallback((enabled: boolean) => {
    desiredRef.current = enabled;
    setEnabled(enabled);
    clearStartTimer();
    if (enabled) {
      setHasStarted(true);
      setStatus('loading');
      play();
    } else {
      setStatus('paused');
      pausingRef.current = true;
      if (readyRef.current) playerRef.current?.pauseVideo();
    }
  }, [clearStartTimer, play]);
  const toggleSound = useCallback(() => setSound(!desiredRef.current), [setSound]);
  const preparePlayer = useCallback(() => {
    setHasStarted(true);
    if (!desiredRef.current) pausingRef.current = false;
  }, []);

  useEffect(() => {
    if (!hasStarted || !playerContainerRef.current) return;
    let cancelled = false;
    let player: YouTubePlayer | null = null;
    const container = playerContainerRef.current;
    const readyTimeout = window.setTimeout(() => failPlayback('error'), 20000);
    loadYouTubeAPI().then((api) => {
      if (cancelled) return;
      // React owns the container, not the iframe the YouTube API controls.
      const iframe = document.createElement('iframe');
      const params = new URLSearchParams({
        enablejsapi: '1', autoplay: '0', playsinline: '1', rel: '0',
        origin: window.location.origin,
      });
      iframe.src = `https://www.youtube-nocookie.com/embed/${soundtrack.videoId}?${params}`;
      iframe.title = 'Nina Simone — Baltimore (Official Audio)';
      iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      iframe.dataset.testid = 'nina-audio-player';
      container.appendChild(iframe);
      player = new api.Player(iframe, {
        events: {
          onReady: (event) => {
            if (cancelled) return;
            window.clearTimeout(readyTimeout);
            playerRef.current = event.target;
            readyRef.current = true;
            if (desiredRef.current) play();
            else pausingRef.current = false;
          },
          onStateChange: (event) => {
            if (cancelled) return;
            if (event.data === 1) {
              if (pausingRef.current) {
                event.target.pauseVideo();
                return;
              }
              clearStartTimer();
              desiredRef.current = true;
              setEnabled(true);
              setStatus('playing');
            } else if (event.data === 2 || event.data === 0) {
              clearStartTimer();
              pausingRef.current = false;
              desiredRef.current = false;
              setEnabled(false);
              // Preserve a useful blocked/error message after our safety pause.
              setStatus((current) => current === 'blocked' || current === 'error'
                ? current : event.data === 0 ? 'idle' : 'paused');
            }
          },
          onError: () => { if (!cancelled) failPlayback('error'); },
          onAutoplayBlocked: () => { if (!cancelled) failPlayback('blocked'); },
        },
      });
      playerRef.current = player;
    }).catch(() => { if (!cancelled) failPlayback('error'); });
    return () => {
      cancelled = true;
      window.clearTimeout(readyTimeout);
      clearStartTimer();
      readyRef.current = false;
      playerRef.current = null;
      player?.destroy();
      container.replaceChildren();
    };
  }, [hasStarted, clearStartTimer, failPlayback, play]);

  return { sound, hasStarted, status, message: messages[status], playerContainerRef, setSound, toggleSound, preparePlayer };
}

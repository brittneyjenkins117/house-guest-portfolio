export type YouTubePlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
};

type PlayerEvent = { target: YouTubePlayer };
type PlayerOptions = {
  events: {
    onReady: (event: PlayerEvent) => void;
    onStateChange: (event: PlayerEvent & { data: number }) => void;
    onError: (event: PlayerEvent & { data: number }) => void;
    onAutoplayBlocked: (event: PlayerEvent) => void;
  };
};
type YouTubeAPI = { Player: new (element: HTMLIFrameElement, options: PlayerOptions) => YouTubePlayer };
type YouTubeWindow = Window & { YT?: YouTubeAPI; onYouTubeIframeAPIReady?: () => void };
let pendingAPI: Promise<YouTubeAPI> | null = null;

export function loadYouTubeAPI(): Promise<YouTubeAPI> {
  const browser = window as YouTubeWindow;
  if (browser.YT?.Player) return Promise.resolve(browser.YT);
  if (pendingAPI) return pendingAPI;
  pendingAPI = new Promise((resolve, reject) => {
    const fail = () => {
      window.clearTimeout(timeout);
      pendingAPI = null;
      reject(new Error('YouTube could not be loaded.'));
    };
    const timeout = window.setTimeout(fail, 15000);
    const previousReady = browser.onYouTubeIframeAPIReady;
    browser.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      window.clearTimeout(timeout);
      if (browser.YT?.Player) resolve(browser.YT);
      else fail();
    };
    let script = document.querySelector<HTMLScriptElement>('script[data-player-one-youtube-api]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.dataset.playerOneYoutubeApi = 'true';
      document.head.appendChild(script);
    }
    script.addEventListener('error', () => {
      script.remove();
      fail();
    }, { once: true });
  });
  return pendingAPI;
}

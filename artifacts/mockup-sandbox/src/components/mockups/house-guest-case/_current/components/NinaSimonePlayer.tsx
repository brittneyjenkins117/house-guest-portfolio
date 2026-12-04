import { soundtrack } from '../data/soundtrack.ts';

type Props = {
  soundEnabled: boolean;
  onToggleSound: () => void;
  playbackMessage: string;
};

export function NinaSimonePlayer({ soundEnabled, onToggleSound, playbackMessage }: Props) {
  return (
    <div className="nina-easter-egg">
      <p className="panel-copy">Baltimore is my hometown. This one’s for home.</p>
      <div className="nina-song-card">
        <span className="panel-kicker">A hidden soundtrack</span>
        <h3>Baltimore</h3>
        <p>Nina Simone · Official audio</p>
      </div>
      <div className="panel-actions">
        <button
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          data-testid="button-nina-play-stop"
        >
          {soundEnabled ? 'Pause Baltimore' : 'Play Baltimore'}
        </button>
        <a href={soundtrack.youtubeUrl} target="_blank" rel="noopener noreferrer">Open official audio on YouTube</a>
        <a href={soundtrack.spotifyUrl} target="_blank" rel="noopener noreferrer">Listen on Spotify</a>
      </div>
      <p className="small-note" aria-live="polite">
        {playbackMessage} Close this panel to use the visible YouTube controls. The player stays with the apartment when you close the panel. Playback is provided by YouTube and may vary by region.
      </p>
    </div>
  );
}

import { Volume2, VolumeX } from 'lucide-react';

type Props = {
  sound: boolean;
  onHome: () => void; onSound: () => void;
};

export function TopBar({ sound, onHome, onSound }: Props) {
  return (
    <header className="topbar hg-topbar" data-testid="content-navigation">
      <button className="wordmark" onClick={onHome} data-testid="button-return-master" aria-label="House Guest, Brittney Jenkins. Return to the apartment">
        <span className="hg-wordmark"><b>HOUSE <i>GUEST</i></b><small>Brittney Jenkins</small></span>
      </button>
      <div className="direct-nav">
        <button className="sound-control" onClick={onSound} aria-label={sound ? 'Sound off' : 'Sound on'} aria-pressed={sound} data-testid="button-sound-toggle">
          {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}<span>Sound</span>
        </button>
      </div>
    </header>
  );
}

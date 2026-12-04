import { ArrowRight, Volume2, VolumeX } from 'lucide-react';

type Props = { leaving: boolean; sound: boolean; onEnter: () => void; onToggleSound: () => void };

export function TitleCard({ leaving, sound, onEnter, onToggleSound }: Props) {
  return (
    <>
    <section className={`title-card hg-title-card ${leaving ? 'is-leaving' : ''}`} aria-labelledby="title-heading" inert={leaving} data-testid="screen-title">
      <p className="eyebrow title-presenter">Brittney Jenkins presents</p>
      <div className="title-rule" />
      <h1 id="title-heading">HOUSE<br /><em>GUEST</em></h1>
      <p className="title-subtitle">An interactive creative portfolio<br /><span>by Brittney Jenkins</span></p>
      <button className="start-button" onClick={onEnter} data-testid="button-start">
        <span>Come on in</span><ArrowRight size={16} />
      </button>
      <div className="title-footer">
        <span>Creative Director + Executive Producer</span>
      </div>
    </section>
    <button
      className={`title-sound-control ${leaving ? 'is-leaving' : ''}`}
      onClick={onToggleSound}
      aria-label={sound ? 'Sound off' : 'Sound on'}
      data-testid="button-sound-title"
      aria-pressed={sound}
      disabled={leaving}
    >
      {sound ? <Volume2 size={14} /> : <VolumeX size={14} />} SOUND {sound ? 'ON' : 'OFF'}
    </button>
    </>
  );
}

/** Original chiptune synthesis for BODEGA RUN '98. WebAudio only, created lazily. */

export type MusicName = 'title' | 'street' | 'deli' | 'station';
export type SfxName =
  | 'jump' | 'coin' | 'coffee' | 'hurt' | 'ding' | 'sandwich' | 'hit' | 'miss'
  | 'train' | 'chime' | 'win' | 'gameover' | 'select' | 'special' | 'missed';

interface Track { bpm: number; lead: number[]; bass: number[]; leadWave: OscillatorType; vol: number }

const pad = (a: number[], n: number) => Array.from({ length: n }, (_, i) => a[i % a.length]);
const walk = (roots: number[], blockLen: number): number[] =>
  roots.flatMap((r) => Array.from({ length: blockLen }, (_, i) => (i % 2 === 0 ? r : i % 4 === 1 ? r + 7 : 0)));

const TRACKS: Record<MusicName, Track> = {
  title: {
    bpm: 112, leadWave: 'square', vol: 0.5,
    lead: [72, 0, 76, 0, 79, 0, 76, 72, 74, 0, 77, 0, 81, 0, 77, 74, 71, 0, 74, 0, 79, 0, 74, 71, 72, 0, 0, 67, 69, 71, 72, 0],
    bass: walk([36, 41, 43, 36], 8),
  },
  street: {
    bpm: 148, leadWave: 'square', vol: 0.4,
    lead: [67, 0, 69, 71, 72, 0, 71, 69, 67, 0, 64, 0, 67, 69, 71, 0, 65, 0, 67, 69, 72, 0, 69, 67, 64, 65, 67, 0, 62, 0, 60, 0],
    bass: walk([36, 41, 43, 36], 8),
  },
  deli: {
    bpm: 104, leadWave: 'triangle', vol: 0.55,
    lead: [0, 0, 64, 0, 67, 0, 0, 0, 0, 0, 62, 0, 65, 0, 0, 0, 0, 0, 60, 0, 64, 0, 67, 0, 71, 0, 0, 0, 0, 0, 0, 0],
    bass: walk([33, 38, 31, 36], 8),
  },
  station: {
    bpm: 176, leadWave: 'square', vol: 0.36,
    lead: pad([69, 72, 76, 72, 69, 72, 76, 81, 67, 71, 74, 71, 67, 71, 74, 79, 65, 69, 72, 69, 65, 69, 72, 77, 64, 68, 71, 68, 64, 68, 71, 76], 32),
    bass: walk([33, 31, 29, 28], 8),
  },
};

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export interface BodegaAudio {
  setEnabled(on: boolean): void;
  unlock(): void;
  sfx(name: SfxName): void;
  music(name: MusicName | null): void;
  dispose(): void;
}

export function createAudio(): BodegaAudio {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let enabled = false;
  let timer: number | null = null;
  let current: MusicName | null = null;
  let step = 0;
  let nextT = 0;
  const live = new Set<OscillatorNode | AudioBufferSourceNode>();

  const ensure = (): AudioContext | null => {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch { return null; }
      master = ctx.createGain();
      master.gain.value = 0.2;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    return ctx;
  };

  const tone = (f: number, t: number, d: number, type: OscillatorType, vol: number, slideTo?: number) => {
    if (!ctx || !master) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master);
    live.add(o);
    o.onended = () => { live.delete(o); o.disconnect(); g.disconnect(); };
    o.start(t); o.stop(t + d + 0.02);
  };

  const noise = (t: number, d: number, vol: number, from: number, to: number) => {
    if (!ctx || !master) return;
    const len = Math.floor(ctx.sampleRate * d);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(from, t);
    filt.frequency.exponentialRampToValueAtTime(to, t + d);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + d * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(filt); filt.connect(g); g.connect(master);
    live.add(src);
    src.onended = () => { live.delete(src); src.disconnect(); filt.disconnect(); g.disconnect(); };
    src.start(t);
  };

  const seq = (notes: Array<[number, number]>, type: OscillatorType, vol: number, gap = 0) => {
    if (!ctx) return;
    let t = ctx.currentTime + 0.02;
    for (const [m, d] of notes) {
      if (m > 0) tone(mtof(m), t, d * 0.95, type, vol);
      t += d + gap;
    }
  };

  const stopTimer = () => { if (timer !== null) { window.clearInterval(timer); timer = null; } };

  const schedule = () => {
    if (!ctx || !current) return;
    const tr = TRACKS[current];
    const dur = 60 / tr.bpm / 2;
    while (nextT < ctx.currentTime + 0.18) {
      const l = tr.lead[step % tr.lead.length];
      const b = tr.bass[step % tr.bass.length];
      if (l) tone(mtof(l), nextT, dur * 0.85, tr.leadWave, 0.16 * tr.vol);
      if (b) tone(mtof(b), nextT, dur * 0.9, 'triangle', 0.3 * tr.vol);
      if (step % 2 === 1 && current !== 'deli') noise(nextT, 0.04, 0.05 * tr.vol, 6000, 3000);
      step++;
      nextT += dur;
    }
  };

  const api: BodegaAudio = {
    setEnabled(on) {
      enabled = on;
      if (!on) { stopTimer(); for (const n of live) { try { n.stop(); } catch { /* already stopped */ } } live.clear(); }
      else if (current) api.music(current);
    },
    unlock() { ensure(); },
    music(name) {
      stopTimer();
      current = name;
      step = 0;
      if (!name) return;
      const c = ensure();
      if (!c) return;
      nextT = c.currentTime + 0.05;
      timer = window.setInterval(schedule, 40);
    },
    sfx(name) {
      const c = ensure();
      if (!c) return;
      const t = c.currentTime + 0.005;
      switch (name) {
        case 'jump': tone(280, t, 0.16, 'square', 0.22, 760); break;
        case 'coin': tone(988, t, 0.07, 'square', 0.2); tone(1319, t + 0.07, 0.18, 'square', 0.2); break;
        case 'coffee': seq([[72, 0.06], [76, 0.06], [79, 0.06], [84, 0.2]], 'square', 0.18); break;
        case 'hurt': tone(220, t, 0.3, 'sawtooth', 0.26, 55); noise(t, 0.2, 0.2, 2400, 200); break;
        case 'hit': seq([[76, 0.08], [83, 0.18]], 'square', 0.2); break;
        case 'miss': tone(160, t, 0.22, 'square', 0.2, 100); break;
        case 'ding': tone(2093, t, 0.5, 'sine', 0.3); tone(2637, t + 0.12, 0.7, 'sine', 0.26); break;
        case 'sandwich': seq([[67, 0.1], [72, 0.1], [76, 0.1], [79, 0.1], [84, 0.35]], 'square', 0.2); break;
        case 'chime': tone(880, t, 0.16, 'triangle', 0.3); tone(698, t + 0.18, 0.28, 'triangle', 0.3); break;
        case 'train': noise(t, 1.3, 0.4, 600, 90); tone(196, t + 0.1, 0.8, 'sawtooth', 0.12, 175); tone(247, t + 0.1, 0.8, 'sawtooth', 0.1, 220); break;
        case 'win': seq([[72, 0.12], [76, 0.12], [79, 0.12], [84, 0.24], [79, 0.1], [84, 0.5]], 'square', 0.2); break;
        case 'missed': seq([[76, 0.16], [72, 0.16], [69, 0.16], [64, 0.5]], 'triangle', 0.3); break;
        case 'gameover': seq([[67, 0.18], [64, 0.18], [60, 0.18], [55, 0.6]], 'sawtooth', 0.15); break;
        case 'select': tone(660, t, 0.06, 'square', 0.16); tone(880, t + 0.06, 0.08, 'square', 0.16); break;
        case 'special': seq([[76, 0.1], [79, 0.1], [83, 0.1], [88, 0.1], [83, 0.1], [88, 0.1], [91, 0.5]], 'square', 0.2); break;
      }
    },
    dispose() {
      stopTimer();
      current = null;
      for (const n of live) { try { n.stop(); } catch { /* already stopped */ } }
      live.clear();
      if (ctx) { void ctx.close().catch(() => undefined); ctx = null; master = null; }
    },
  };
  return api;
}

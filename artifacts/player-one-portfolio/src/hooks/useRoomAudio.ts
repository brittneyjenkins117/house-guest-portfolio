import { useCallback, useEffect, useRef } from 'react';

export type RoomCue = 'door' | 'paper';

// Procedural, faint room cues. Nothing is created until Sound has been turned on
// by the visitor, and turning Sound off silences and suspends everything.
export function useRoomAudio(enabled: boolean, inRoom: boolean, doorOpen = false, windowOpen = false) {
  const ctxRef = useRef<AudioContext | null>(null);
  const toneRef = useRef<{ src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null>(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const getCtx = useCallback(() => {
    if (!enabledRef.current) return null;
    if (!ctxRef.current) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
    }
    if (ctxRef.current.state !== 'closed') void ctxRef.current.resume().catch((error) => console.warn('Room audio could not resume.', error));
    return ctxRef.current;
  }, []);

  const noise = (ctx: AudioContext, seconds: number) => {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = last * 3.5; }
    return buf;
  };

  useEffect(() => {
    const stopTone = () => {
      const tone = toneRef.current;
      toneRef.current = null;
      if (tone) {
        try { tone.gain.gain.value = 0; tone.src.stop(); } catch { /* already stopped */ }
        tone.src.disconnect(); tone.filter.disconnect(); tone.gain.disconnect();
      }
    };
    if (enabled && inRoom) {
      const ctx = getCtx();
      if (ctx && !toneRef.current) {
        const src = ctx.createBufferSource();
        src.buffer = noise(ctx, 4);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 260;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 2.5);
        src.connect(lp).connect(gain).connect(ctx.destination);
        src.start();
        toneRef.current = { src, gain, filter: lp };
      }
    } else {
      stopTone();
      if (!enabled) void ctxRef.current?.suspend();
    }
    return stopTone;
  }, [enabled, inRoom, getCtx]);

  useEffect(() => {
    const tone = toneRef.current;
    const ctx = ctxRef.current;
    if (!enabled || !inRoom || !tone || !ctx) return;
    const now = ctx.currentTime;
    for (const [param, value] of [[tone.filter.frequency, doorOpen ? 900 : windowOpen ? 650 : 260], [tone.gain.gain, doorOpen ? 0.045 : windowOpen ? 0.05 : 0.035]] as const) {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(value, now + (windowOpen ? 1.6 : 1));
    }
  }, [doorOpen, windowOpen, enabled, inRoom]);

  useEffect(() => () => { void ctxRef.current?.close(); ctxRef.current = null; }, []);

  const cue = useCallback((kind: RoomCue) => {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (kind === 'paper') {
      const out = ctx.createGain();
      out.connect(ctx.destination);
      const src = ctx.createBufferSource();
      src.buffer = noise(ctx, 1);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 2400;
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.06, t + 0.15);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      src.connect(hp).connect(out);
      src.start(t);
      src.stop(t + 1);
      src.onended = () => { src.disconnect(); hp.disconnect(); out.disconnect(); };
    } else {
      [0, 0.18].forEach((delay, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(i ? 150 : 210, t + delay);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t + delay);
        g.gain.exponentialRampToValueAtTime(0.09, t + delay + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.12);
        osc.connect(g).connect(ctx.destination);
        osc.start(t + delay);
        osc.stop(t + delay + 0.15);
        osc.onended = () => { osc.disconnect(); g.disconnect(); };
      });
    }
  }, [getCtx]);

  return { cue };
}

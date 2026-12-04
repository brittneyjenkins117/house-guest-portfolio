/**
 * BODEGA RUN '98 — pure, DOM-free game engine.
 * State is plain JSON. Reducers mutate the passed state and return it
 * (use cloneState for immutability). No randomness, no timers, no DOM.
 */
import { CONFIG, ENTITY_SIZE, LAYOUTS, type EntityKind } from './config';

export type Phase =
  | 'title'
  | 'instructions'
  | 'level1'
  | 'level2'
  | 'level3'
  | 'paused'
  | 'won'
  | 'missed'
  | 'gameover'
  | 'exiting';

export type GameEvent =
  | 'start' | 'levelstart' | 'jump' | 'coin' | 'coffee' | 'hurt' | 'hit' | 'miss'
  | 'ding' | 'sandwich' | 'train' | 'chime' | 'win' | 'missed' | 'gameover' | 'special';

export interface Entity {
  id: number; kind: EntityKind; x: number; ox: number; w: number; h: number;
  lift: number; vx: number; range: number; phase: number; period: number; onTime: number;
  awake: boolean; active: boolean; warn: boolean; face: 1 | -1;
}
export interface Pickup { id: number; kind: 'coin' | 'coffee'; x: number; lift: number; taken: boolean }
export interface Popup { x: number; y: number; text: string; t: number }
export interface PlayerState {
  x: number; y: number; vx: number; vy: number; onGround: boolean;
  face: 1 | -1; coyote: number; buffer: number;
}
export type OrderStage = 'greet' | 'meter' | 'feedback' | 'done';
export interface OrderState {
  stage: OrderStage; greet: number; step: number; pos: number; dir: 1 | -1;
  fb: number; done: number; results: boolean[]; lastHit: boolean | null;
}
export interface Input { left: boolean; right: boolean; jumpHeld: boolean; jumpPressed: boolean }

export interface GameState {
  phase: Phase; resume: Phase | null; level: 0 | 1 | 2 | 3;
  clock: number; levelTime: number; intro: number; endT: number;
  score: number; hearts: number; coins: number; coffees: number; inv: number;
  player: PlayerState; entities: Entity[]; pickups: Pickup[]; length: number;
  countdown: number; trainX: number; order: OrderState; popups: Popup[];
  events: GameEvent[]; houseSpecial: boolean; bonus: { train: number; hearts: number };
  lastChime: number;
}

export const NO_INPUT: Input = { left: false, right: false, jumpHeld: false, jumpPressed: false };

const emptyOrder = (): OrderState => ({
  stage: 'greet', greet: CONFIG.level2.greet, step: 0, pos: 0, dir: 1,
  fb: 0, done: 0, results: [], lastHit: null,
});

const newPlayer = (): PlayerState => ({
  x: 20, y: CONFIG.groundY - CONFIG.player.h, vx: 0, vy: 0, onGround: true, face: 1, coyote: 0, buffer: 0,
});

export function createInitialState(): GameState {
  return {
    phase: 'title', resume: null, level: 0, clock: 0, levelTime: 0, intro: 0, endT: 0,
    score: 0, hearts: CONFIG.hearts, coins: 0, coffees: 0, inv: 0,
    player: newPlayer(), entities: [], pickups: [], length: LAYOUTS[1].length,
    countdown: CONFIG.level3.countdown, trainX: 0, order: emptyOrder(), popups: [],
    events: [], houseSpecial: false, bonus: { train: 0, hearts: 0 }, lastChime: 99,
  };
}

export const cloneState = (s: GameState): GameState => JSON.parse(JSON.stringify(s)) as GameState;

export interface Box { x: number; y: number; w: number; h: number }
export const aabb = (a: Box, b: Box): boolean =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export const playerBox = (p: PlayerState): Box => ({
  x: p.x + 1, y: p.y + 2, w: CONFIG.player.w - 2, h: CONFIG.player.h - 2,
});

export const entityBox = (e: Entity): Box => ({
  x: e.x, y: CONFIG.groundY - e.h - e.lift, w: e.w, h: e.h,
});
export const pickupBox = (k: Pickup): Box => ({ x: k.x - 4, y: CONFIG.groundY - k.lift - 8, w: 8, h: 8 });

export const isHazard = (e: Entity): boolean => (e.kind === 'steam' ? e.active : true);

export const qualifiesForHouseSpecial = (s: Pick<GameState, 'hearts' | 'coins'>): boolean =>
  s.hearts >= CONFIG.houseSpecial.requireHearts && s.coins >= CONFIG.houseSpecial.minCoins;

export const sandwichHits = (s: GameState): number => s.order.results.filter(Boolean).length;
export function sandwichRating(hits: number): string {
  if (hits >= 4) return 'PERFECT BEC';
  if (hits === 3) return 'SOLID BEC';
  if (hits === 2) return 'SOGGY BEC';
  return 'MYSTERY BEC';
}

export const meterTarget = (step: number): { center: number; width: number } => {
  const c = CONFIG.level2.targetCenters;
  return { center: c[Math.min(step, c.length - 1)], width: CONFIG.level2.targetWidth };
};

export const cameraX = (s: GameState): number => {
  if (s.level === 2) return 0;
  if (s.phase === 'title' || s.phase === 'instructions') return (s.clock * 22) % 1200;
  return Math.max(0, Math.min(s.player.x - 110, s.length - CONFIG.logical.w));
};

function buildLevel(s: GameState, n: 1 | 3) {
  const lay = LAYOUTS[n];
  s.length = lay.length;
  let id = 1;
  s.entities = lay.entities.map((sp) => {
    const size = ENTITY_SIZE[sp.kind];
    return {
      id: id++, kind: sp.kind, x: sp.x, ox: sp.x, w: size.w, h: size.h, lift: 0,
      vx: sp.speed ?? 0, range: sp.range ?? 0, phase: sp.phase ?? 0,
      period: sp.period ?? 2, onTime: sp.onTime ?? 1,
      awake: sp.kind !== 'pedestrian', active: false, warn: false, face: -1 as const,
    };
  });
  s.pickups = lay.pickups.map((pk, i) => ({ id: i + 1, kind: pk.kind, x: pk.x, lift: pk.lift, taken: false }));
}

export function startLevel(s: GameState, n: 1 | 2 | 3): GameState {
  s.level = n;
  s.phase = n === 1 ? 'level1' : n === 2 ? 'level2' : 'level3';
  s.levelTime = 0;
  s.resume = null;
  s.inv = 0;
  s.popups = [];
  s.player = newPlayer();
  s.events.push('levelstart');
  if (n === 2) {
    s.intro = CONFIG.level2.intro;
    s.order = emptyOrder();
    s.entities = []; s.pickups = [];
  } else {
    s.intro = n === 1 ? CONFIG.level1.intro : CONFIG.level3.intro;
    buildLevel(s, n);
    if (n === 3) { s.countdown = CONFIG.level3.countdown; s.lastChime = 99; s.trainX = 0; }
  }
  return s;
}

export function startGame(s: GameState): GameState {
  s.score = 0; s.hearts = CONFIG.hearts; s.coins = 0; s.coffees = 0;
  s.houseSpecial = false; s.bonus = { train: 0, hearts: 0 };
  s.endT = 0; s.trainX = 0; s.clock = 0;
  s.events.push('start');
  return startLevel(s, 1);
}

export const showInstructions = (s: GameState): GameState => { s.phase = 'instructions'; return s; };
export const showTitle = (s: GameState): GameState => { s.phase = 'title'; return s; };
export const markExiting = (s: GameState): GameState => { s.phase = 'exiting'; return s; };

export const isPlaying = (s: Pick<GameState, 'phase'>): boolean =>
  s.phase === 'level1' || s.phase === 'level2' || s.phase === 'level3';

export function pauseGame(s: GameState): GameState {
  if (isPlaying(s)) { s.resume = s.phase; s.phase = 'paused'; }
  return s;
}
export function resumeGame(s: GameState): GameState {
  if (s.phase === 'paused' && s.resume) { s.phase = s.resume; s.resume = null; }
  return s;
}

function popup(s: GameState, x: number, y: number, text: string) {
  s.popups.push({ x, y, text, t: 0 });
}

export function damagePlayer(s: GameState): GameState {
  if (s.inv > 0 || !isPlaying(s)) return s;
  s.hearts = Math.max(0, s.hearts - 1);
  s.inv = CONFIG.invulnSeconds;
  s.events.push('hurt');
  popup(s, s.player.x, s.player.y - 4, 'OOF');
  if (s.hearts <= 0) {
    s.phase = 'gameover'; s.endT = 0; s.resume = null;
    s.events.push('gameover');
  }
  return s;
}

function finishWin(s: GameState) {
  s.bonus = { train: CONFIG.score.trainCaught, hearts: s.hearts * CONFIG.score.heartBonus };
  s.score += s.bonus.train + s.bonus.hearts;
  s.houseSpecial = qualifiesForHouseSpecial(s);
  s.phase = 'won'; s.endT = 0;
  s.events.push('train', 'win');
  if (s.houseSpecial) s.events.push('special');
}

function stepEntities(s: GameState, dt: number) {
  const p = s.player;
  for (const e of s.entities) {
    if (e.kind === 'pigeon') {
      const prev = e.x;
      e.x = e.ox + Math.sin(s.clock * 1.4 + e.phase) * e.range;
      e.face = e.x >= prev ? 1 : -1;
      e.lift = Math.abs(Math.sin(s.clock * 6 + e.phase)) * 3;
    } else if (e.kind === 'pedestrian') {
      if (!e.awake && Math.abs(e.x - p.x) < 260) e.awake = true;
      if (e.awake) e.x += e.vx * dt;
    } else if (e.kind === 'steam') {
      const cyc = (s.clock + e.phase) % e.period;
      e.active = cyc < e.onTime;
      e.warn = !e.active && cyc > e.period - 0.6;
    }
  }
}

function stepRun(s: GameState, input: Input, dt: number) {
  if (s.intro > 0) { s.intro = Math.max(0, s.intro - dt); return; }
  s.levelTime += dt;
  const cfg = s.level === 1 ? CONFIG.level1 : CONFIG.level3;
  const P = CONFIG.player;
  const p = s.player;

  if (s.level === 3) {
    s.countdown = Math.max(0, s.countdown - dt);
    const sec = Math.ceil(s.countdown);
    if (sec <= CONFIG.level3.warnSeconds && sec < s.lastChime && s.countdown > 0) {
      s.lastChime = sec; s.events.push('chime');
    }
  }

  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const target = dir * cfg.speed;
  const acc = (p.onGround ? P.accelGround : P.accelAir) * dt;
  p.vx += Math.max(-acc, Math.min(acc, target - p.vx));
  if (dir !== 0) p.face = dir as 1 | -1;
  p.x = Math.max(0, Math.min(s.length, p.x + p.vx * dt));

  if (input.jumpPressed) p.buffer = P.buffer;
  p.buffer -= dt;
  p.coyote = p.onGround ? P.coyote : p.coyote - dt;
  if (p.buffer > 0 && p.coyote > 0) {
    p.vy = P.jumpV; p.onGround = false; p.coyote = 0; p.buffer = 0;
    s.events.push('jump');
  }
  if (!input.jumpHeld && p.vy < P.cutJumpV) p.vy = P.cutJumpV;
  p.vy += P.gravity * dt;
  p.y += p.vy * dt;
  const floorY = CONFIG.groundY - P.h;
  if (p.y >= floorY) { p.y = floorY; p.vy = 0; p.onGround = true; }

  s.inv = Math.max(0, s.inv - dt);
  stepEntities(s, dt);

  const pb = playerBox(p);
  if (s.inv <= 0) {
    for (const e of s.entities) {
      if (isHazard(e) && aabb(pb, entityBox(e))) { damagePlayer(s); break; }
    }
    if (!isPlaying(s)) return;
  }
  for (const k of s.pickups) {
    if (k.taken || !aabb(pb, pickupBox(k))) continue;
    k.taken = true;
    if (k.kind === 'coin') {
      s.coins++; s.score += CONFIG.score.coin; s.events.push('coin');
      popup(s, k.x, CONFIG.groundY - k.lift - 14, `+${CONFIG.score.coin}`);
    } else {
      s.coffees++; s.score += CONFIG.score.coffee; s.events.push('coffee');
      popup(s, k.x, CONFIG.groundY - k.lift - 18, `+${CONFIG.score.coffee}`);
    }
  }

  if (p.x >= s.length - 14) {
    if (s.level === 1) startLevel(s, 2);
    else finishWin(s);
    return;
  }
  if (s.level === 3 && s.countdown <= 0) {
    s.phase = 'missed'; s.endT = 0; s.events.push('train', 'missed');
  }
}

function stepBodega(s: GameState, input: Input, dt: number) {
  if (s.intro > 0) { s.intro = Math.max(0, s.intro - dt); return; }
  s.levelTime += dt;
  const o = s.order;
  const L = CONFIG.level2;
  if (o.stage === 'greet') {
    o.greet -= dt;
    if (o.greet <= 0) o.stage = 'meter';
  } else if (o.stage === 'meter') {
    o.pos += o.dir * L.meterSpeeds[Math.min(o.step, L.meterSpeeds.length - 1)] * dt;
    if (o.pos >= 1) { o.pos = 1; o.dir = -1; }
    if (o.pos <= 0) { o.pos = 0; o.dir = 1; }
    if (input.jumpPressed) pressTiming(s);
  } else if (o.stage === 'feedback') {
    o.fb -= dt;
    if (o.fb <= 0) {
      o.step++;
      if (o.step >= L.steps.length) {
        o.stage = 'done'; o.done = L.done;
        s.events.push('ding', 'sandwich');
      } else { o.stage = 'meter'; o.pos = 0; o.dir = 1; }
    }
  } else if (o.stage === 'done') {
    o.done -= dt;
    if (o.done <= 0) startLevel(s, 3);
  }
}

/** Stop the meter. Returns true on a hit. */
export function pressTiming(s: GameState): boolean {
  const o = s.order;
  if (s.phase !== 'level2' || o.stage !== 'meter') return false;
  const t = meterTarget(o.step);
  const hit = Math.abs(o.pos - t.center) <= t.width / 2;
  o.results.push(hit);
  o.lastHit = hit;
  o.stage = 'feedback';
  o.fb = CONFIG.level2.feedback;
  if (hit) { s.score += CONFIG.score.sandwichStep; s.events.push('hit'); }
  else s.events.push('miss');
  return hit;
}

export function stepGame(s: GameState, input: Input, dtRaw: number): GameState {
  const dt = Math.min(Math.max(dtRaw, 0), CONFIG.maxDelta);
  if (s.phase === 'paused' || s.phase === 'exiting') return s;
  s.clock += dt;
  for (const pp of s.popups) pp.t += dt;
  s.popups = s.popups.filter((pp) => pp.t < 0.9);

  if (s.phase === 'level1' || s.phase === 'level3') stepRun(s, input, dt);
  else if (s.phase === 'level2') stepBodega(s, input, dt);
  else if (s.phase === 'won' || s.phase === 'missed' || s.phase === 'gameover') {
    s.endT += dt;
    if (s.phase === 'missed') s.trainX += (30 + s.endT * 120) * dt;
    if (s.phase === 'won' && s.endT > 2.2) s.trainX += (s.endT - 2.2) * 90 * dt;
  }
  return s;
}

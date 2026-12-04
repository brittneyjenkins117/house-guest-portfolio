/**
 * BODEGA RUN '98 — central configuration.
 * Every score, duration, speed and level layout lives here.
 */

export type EntityKind = 'trash' | 'pigeon' | 'pedestrian' | 'cone' | 'suitcase' | 'steam';

export interface EntitySpec {
  kind: EntityKind;
  x: number;
  /** pigeon patrol half-width */
  range?: number;
  /** pedestrian horizontal speed (negative = toward the player) */
  speed?: number;
  /** steam cycle length / active seconds */
  period?: number;
  onTime?: number;
  phase?: number;
}

export interface PickupSpec {
  kind: 'coin' | 'coffee';
  x: number;
  lift: number;
}

export interface LevelLayout {
  length: number;
  entities: EntitySpec[];
  pickups: PickupSpec[];
}

export const CONFIG = {
  logical: { w: 320, h: 240 },
  groundY: 200,
  maxDelta: 0.05,
  hearts: 3,
  invulnSeconds: 1.6,
  score: {
    coin: 100,
    coffee: 250,
    sandwichStep: 200,
    trainCaught: 1000,
    heartBonus: 500,
  },
  houseSpecial: { requireHearts: 3, minCoins: 5 },
  player: {
    w: 10,
    h: 20,
    accelGround: 900,
    accelAir: 560,
    jumpV: -255,
    cutJumpV: -95,
    gravity: 720,
    coyote: 0.09,
    buffer: 0.11,
  },
  level1: { speed: 96, intro: 1.4 },
  level2: {
    intro: 1.1,
    greet: 1.2,
    steps: ['BACON', 'EGG', 'CHEESE', 'KAISER ROLL'] as string[],
    /** meter travel speed per step (fraction of the bar per second) */
    meterSpeeds: [0.85, 1.0, 1.12, 1.25],
    targetCenters: [0.64, 0.34, 0.72, 0.46],
    targetWidth: 0.2,
    feedback: 0.6,
    done: 2.0,
  },
  level3: { speed: 118, intro: 1.4, countdown: 20, warnSeconds: 5 },
} as const;

const arc = (cx: number, n: number, peak: number): PickupSpec[] =>
  Array.from({ length: n }, (_, i) => ({
    kind: 'coin' as const,
    x: cx + (i - (n - 1) / 2) * 14,
    lift: 12 + Math.round(Math.sin(Math.PI * (n === 1 ? 0.5 : i / (n - 1))) * peak),
  }));

const coffee = (x: number): PickupSpec => ({ kind: 'coffee', x, lift: 14 });

export const LAYOUTS: Record<1 | 3, LevelLayout> = {
  1: {
    length: 1720,
    entities: [
      { kind: 'trash', x: 300 },
      { kind: 'pigeon', x: 480, range: 46, phase: 0.4 },
      { kind: 'pedestrian', x: 690, speed: -24 },
      { kind: 'cone', x: 850 },
      { kind: 'trash', x: 980 },
      { kind: 'pigeon', x: 1130, range: 40, phase: 2.1 },
      { kind: 'steam', x: 1290, period: 2.6, onTime: 1.1, phase: 0.3 },
      { kind: 'pedestrian', x: 1450, speed: -26 },
      { kind: 'trash', x: 1580 },
    ],
    pickups: [
      ...arc(220, 3, 8),
      ...arc(300, 4, 34),
      coffee(560),
      ...arc(480, 3, 30),
      ...arc(690, 4, 38),
      ...arc(850, 3, 24),
      ...arc(980, 4, 34),
      coffee(1210),
      ...arc(1290, 4, 40),
      ...arc(1450, 3, 36),
      coffee(1650),
      ...arc(1580, 3, 30),
    ],
  },
  3: {
    length: 1800,
    entities: [
      { kind: 'trash', x: 280 },
      { kind: 'suitcase', x: 440 },
      { kind: 'pedestrian', x: 620, speed: -42 },
      { kind: 'steam', x: 790, period: 2.4, onTime: 1.0, phase: 1.2 },
      { kind: 'pigeon', x: 930, range: 40, phase: 1.0 },
      { kind: 'trash', x: 1080 },
      { kind: 'pedestrian', x: 1230, speed: -44 },
      { kind: 'suitcase', x: 1380 },
      { kind: 'steam', x: 1500, period: 2.2, onTime: 0.9, phase: 0.2 },
      { kind: 'trash', x: 1660 },
    ],
    pickups: [
      ...arc(200, 3, 8),
      ...arc(280, 3, 30),
      ...arc(440, 3, 32),
      coffee(540),
      ...arc(790, 3, 40),
      ...arc(1080, 3, 32),
      coffee(1170),
      ...arc(1380, 3, 32),
      ...arc(1500, 3, 40),
      ...arc(1660, 3, 30),
    ],
  },
};

export const ENTITY_SIZE: Record<EntityKind, { w: number; h: number }> = {
  trash: { w: 14, h: 14 },
  pigeon: { w: 10, h: 8 },
  pedestrian: { w: 12, h: 24 },
  cone: { w: 8, h: 12 },
  suitcase: { w: 12, h: 14 },
  steam: { w: 12, h: 28 },
};

export const LEVEL_NAMES: Record<1 | 2 | 3, { name: string; objective: string }> = {
  1: { name: 'THE BLOCK', objective: 'Reach the corner bodega.' },
  2: { name: 'THE BODEGA', objective: 'Order the perfect bacon, egg & cheese.' },
  3: { name: 'THE TRAIN', objective: 'Catch the subway before the doors close.' },
};

export const HOUSE_SPECIAL_STORAGE_KEY = 'house-guest:bodega-run-98:house-special';

/**
 * Run with: pnpm --filter @workspace/player-one-portfolio exec tsx src/components/bodega/engine.test.ts
 */
import assert from 'node:assert/strict';
import { CONFIG, LAYOUTS } from './config';
import {
  aabb, cloneState, createInitialState, damagePlayer, NO_INPUT, pressTiming,
  qualifiesForHouseSpecial, startGame, startLevel, stepGame, meterTarget, pauseGame, resumeGame, markExiting,
} from './engine';

let passed = 0;
const test = (name: string, fn: () => void) => { fn(); passed++; console.log('ok -', name); };
const run = (s: ReturnType<typeof createInitialState>, secs: number, input = NO_INPUT) => {
  for (let t = 0; t < secs; t += 1 / 60) stepGame(s, input, 1 / 60);
};

test('aabb', () => {
  assert.ok(aabb({ x: 0, y: 0, w: 10, h: 10 }, { x: 9, y: 9, w: 5, h: 5 }));
  assert.ok(!aabb({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 5, h: 5 }));
});

test('start state', () => {
  const s = startGame(createInitialState());
  assert.equal(s.phase, 'level1');
  assert.equal(s.hearts, 3);
});

test('jump leaves ground and lands', () => {
  const s = startGame(createInitialState());
  run(s, 1.5);
  stepGame(s, { ...NO_INPUT, jumpPressed: true, jumpHeld: true }, 1 / 60);
  stepGame(s, { ...NO_INPUT, jumpHeld: true }, 1 / 60);
  assert.ok(!s.player.onGround);
  run(s, 1.2);
  assert.ok(s.player.onGround);
});

test('damage removes a heart and grants invulnerability', () => {
  const s = startGame(createInitialState());
  run(s, 1.5);
  damagePlayer(s);
  assert.equal(s.hearts, 2);
  damagePlayer(s);
  assert.equal(s.hearts, 2);
});

test('losing all hearts is game over', () => {
  const s = startGame(createInitialState());
  run(s, 1.5);
  for (let i = 0; i < 3; i++) { s.inv = 0; damagePlayer(s); }
  assert.equal(s.phase, 'gameover');
});

test('walking into a trash bag hurts, coins score', () => {
  const s = startGame(createInitialState());
  run(s, 1.5);
  const before = s.score;
  run(s, 2.5, { ...NO_INPUT, right: true });
  assert.ok(s.score >= before);
  assert.ok(s.hearts < 3 || s.score > before);
});

test('bodega timing scores per hit', () => {
  const s = startLevel(createInitialState(), 2);
  run(s, CONFIG.level2.intro + CONFIG.level2.greet + 0.1);
  assert.equal(s.order.stage, 'meter');
  s.order.pos = meterTarget(0).center;
  assert.ok(pressTiming(s));
  assert.equal(s.score, CONFIG.score.sandwichStep);
  run(s, 1);
  assert.equal(s.order.stage, 'meter');
  s.order.pos = 0;
  s.order.dir = 1;
  const before = s.score;
  assert.equal(pressTiming(s), false);
  assert.equal(s.score, before);
  assert.deepEqual(s.order.results, [true, false]);
});

test('full bodega order leads to level 3', () => {
  const s = startLevel(createInitialState(), 2);
  for (let i = 0; i < 4; i++) {
    run(s, 6, NO_INPUT);
    if (s.order.stage === 'meter') { s.order.pos = meterTarget(s.order.step).center; pressTiming(s); }
  }
  run(s, 10);
  assert.equal(s.phase, 'level3');
});

test('win scoring and house special', () => {
  const s = startLevel(createInitialState(), 3);
  s.intro = 0; s.coins = 5;
  s.player.x = LAYOUTS[3].length - 24;
  s.entities = [];
  run(s, 0.5, { ...NO_INPUT, right: true });
  assert.equal(s.phase, 'won');
  assert.equal(s.score, CONFIG.score.trainCaught + 3 * CONFIG.score.heartBonus);
  assert.ok(s.houseSpecial);
});

test('no house special with too few coins or hearts', () => {
  assert.ok(!qualifiesForHouseSpecial({ hearts: 3, coins: 4 }));
  assert.ok(!qualifiesForHouseSpecial({ hearts: 2, coins: 9 }));
});

test('countdown expiry misses the train', () => {
  const s = startLevel(createInitialState(), 3);
  s.intro = 0; s.entities = [];
  run(s, CONFIG.level3.countdown + 1);
  assert.equal(s.phase, 'missed');
});

test('level 3 reachable in time with no hits', () => {
  const s = startLevel(createInitialState(), 3);
  s.entities = [];
  run(s, CONFIG.level3.countdown, { ...NO_INPUT, right: true });
  assert.equal(s.phase, 'won');
});

test('clone', () => {
  const s = startGame(createInitialState());
  const c = cloneState(s);
  c.score = 5;
  assert.equal(s.score, 0);
});

test('coin and coffee pickups score exactly once', () => {
  const s = startGame(createInitialState());
  s.intro = 0; s.entities = [];
  const coin = s.pickups.find(p => p.kind === 'coin' && p.lift === 12)!;
  s.player.x = coin.x;
  stepGame(s, NO_INPUT, 1 / 60);
  assert.equal(s.coins, 1);
  assert.equal(s.score, CONFIG.score.coin);
  stepGame(s, NO_INPUT, 1 / 60);
  assert.equal(s.score, CONFIG.score.coin);
  const coffee = s.pickups.find(p => p.kind === 'coffee')!;
  s.player.x = coffee.x;
  stepGame(s, NO_INPUT, 1 / 60);
  assert.equal(s.coffees, 1);
  assert.equal(s.score, CONFIG.score.coin + CONFIG.score.coffee);
});

test('pause freezes movement, meter and train countdown', () => {
  for (const level of [1, 2, 3] as const) {
    const s = startLevel(createInitialState(), level);
    s.intro = 0;
    pauseGame(s);
    const before = cloneState(s);
    run(s, 5, { ...NO_INPUT, right: true, jumpPressed: true });
    assert.deepEqual(s, before);
    resumeGame(s);
    assert.equal(s.phase, `level${level}`);
  }
});

test('a real input-only three-level run can unlock the House Special', () => {
  const s = startGame(createInitialState());
  const visited = new Set<string>();
  let elapsed = 0;
  while (elapsed < 70 && !['won', 'missed', 'gameover'].includes(s.phase)) {
    visited.add(s.phase);
    const nearby = s.entities.some(e => e.x + e.w > s.player.x && e.x - s.player.x < 36);
    const timing = s.phase === 'level2' && s.order.stage === 'meter'
      && Math.abs(s.order.pos - meterTarget(s.order.step).center) < .035;
    stepGame(s, {
      ...NO_INPUT, right: s.phase !== 'level2', jumpHeld: true,
      jumpPressed: timing || (s.player.onGround && nearby),
    }, 1 / 60);
    s.events = [];
    elapsed += 1 / 60;
  }
  assert.deepEqual([...visited], ['level1', 'level2', 'level3']);
  assert.equal(s.phase, 'won');
  assert.equal(s.hearts, 3);
  assert.ok(s.coins >= 5);
  assert.equal(s.houseSpecial, true);
  assert.equal(s.score, s.coins * CONFIG.score.coin + s.coffees * CONFIG.score.coffee
    + 4 * CONFIG.score.sandwichStep + CONFIG.score.trainCaught + 3 * CONFIG.score.heartBonus);
  const endScore = s.score;
  run(s, 2);
  assert.equal(s.score, endScore, 'win bonuses must not be counted twice');
});

test('exit freezes state and restart resets the run', () => {
  const s = startGame(createInitialState());
  s.score = 500; s.coins = 5; s.hearts = 1;
  markExiting(s);
  const before = cloneState(s);
  run(s, 2, { ...NO_INPUT, right: true });
  assert.deepEqual(s, before);
  startGame(s);
  assert.equal(s.phase, 'level1');
  assert.equal(s.score, 0);
  assert.equal(s.coins, 0);
  assert.equal(s.hearts, CONFIG.hearts);
});

console.log(`\n${passed} tests passed`);

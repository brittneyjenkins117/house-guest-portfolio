/** Canvas renderer for BODEGA RUN '98 — draws the 320x240 logical frame. */
import { CONFIG, ENTITY_SIZE } from './config';
import { cameraX, meterTarget, type Entity, type GameState } from './engine';
import type { Sprite, Sprites } from './sprites';

const W = 320;
const G = CONFIG.groundY;
const FONT = '8px "Press Start 2P", ui-monospace, monospace';

const rect = (c: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h);
};
const hash = (i: number, salt = 0) => ((Math.imul(i + salt * 977 + 1, 2654435761) >>> 8) % 1000) / 1000;

function text(c: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, align: CanvasTextAlign = 'left', shadow = '#17120d') {
  c.font = FONT; c.textBaseline = 'top'; c.textAlign = align;
  c.fillStyle = shadow; c.fillText(s, Math.round(x) + 1, Math.round(y) + 1);
  c.fillStyle = col; c.fillText(s, Math.round(x), Math.round(y));
}

function sprite(c: CanvasRenderingContext2D, sp: Sprite, x: number, y: number, flip = false, scale = 1) {
  const w = sp.width * scale; const h = sp.height * scale;
  if (!flip) { c.drawImage(sp, Math.round(x), Math.round(y), w, h); return; }
  c.save(); c.translate(Math.round(x) + w, Math.round(y)); c.scale(-1, 1); c.drawImage(sp, 0, 0, w, h); c.restore();
}

/* ---------------- Level 1 & title: the block ---------------- */

function drawSkyline(c: CanvasRenderingContext2D, cam: number) {
  const off = cam * 0.12;
  for (let i = Math.floor(off / 28) - 1; i < Math.floor(off / 28) + 14; i++) {
    const h = 44 + hash(i, 1) * 70; const x = i * 28 - off;
    rect(c, '#4a2748', x, 188 - h, 26, h);
    if (hash(i, 2) > 0.5) rect(c, '#4a2748', x + 8, 188 - h - 10, 6, 10);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) {
      if (hash(i * 31 + r * 3 + q, 3) > 0.72) rect(c, '#f2a050', x + 4 + q * 7, 188 - h + 6 + r * 12, 3, 4);
    }
  }
}

function drawBrownstones(c: CanvasRenderingContext2D, cam: number) {
  const off = cam * 0.45;
  const cols = ['#7b3a2f', '#64302c', '#8c4d36'];
  const i0 = Math.floor(off / 68) - 1;
  for (let i = i0; i < i0 + 7; i++) {
    const x = i * 68 - off; const h = 82 + Math.floor(hash(i, 4) * 36);
    const top = 188 - h; const col = cols[Math.floor(hash(i, 5) * 3)];
    rect(c, col, x, top, 64, h);
    rect(c, 'rgba(20,8,16,.35)', x + 58, top, 6, h);
    rect(c, '#b06c4c', x - 2, top - 5, 68, 5); rect(c, '#8a4a34', x - 2, top, 68, 2);
    const rows = Math.floor((h - 30) / 26);
    for (let r = 0; r < rows; r++) for (let q = 0; q < 3; q++) {
      const wx = x + 8 + q * 18; const wy = top + 10 + r * 26;
      const lit = hash(i * 17 + r * 3 + q, 6) > 0.5;
      rect(c, '#2a1218', wx - 1, wy - 1, 12, 17);
      rect(c, lit ? '#ffd98a' : '#34202c', wx, wy, 10, 15);
      if (lit) rect(c, '#f2a050', wx, wy + 9, 10, 6);
      rect(c, '#2a1218', wx + 4, wy, 1, 15); rect(c, '#2a1218', wx, wy + 7, 10, 1);
    }
    if (hash(i, 7) > 0.45) {
      for (let r = 0; r < rows; r++) {
        const fy = top + 27 + r * 26;
        rect(c, '#1d1519', x + 4, fy, 52, 2);
        for (let k = 0; k < 7; k++) rect(c, '#1d1519', x + 5 + k * 8, fy - 7, 1, 7);
        rect(c, '#1d1519', x + 4, fy - 7, 52, 1);
        for (let k = 0; k < 8; k++) rect(c, '#1d1519', x + 50 - k * 2, fy + 2 + k * 2, 2, 2);
      }
    }
    rect(c, '#2a1218', x + 26, 188 - 22, 12, 22); rect(c, '#a67a4a', x + 28, 188 - 20, 8, 20);
    rect(c, '#9a8a84', x + 22, 188 - 4, 20, 2); rect(c, '#9a8a84', x + 20, 188 - 2, 24, 2);
  }
}

function drawStreetFurniture(c: CanvasRenderingContext2D, cam: number, s: GameState, reduced: boolean) {
  // sidewalk + curb + street
  rect(c, '#a08e86', 0, 188, W, 20); rect(c, '#bcaaa0', 0, 188, W, 2);
  for (let x = -((cam) % 28); x < W; x += 28) rect(c, '#867570', x, 190, 1, 18);
  rect(c, '#867570', 0, 199, W, 1);
  rect(c, '#6c5d5a', 0, 208, W, 4); rect(c, '#d9b44a', 0, 208, W, 1);
  rect(c, '#2b2428', 0, 212, W, 28); rect(c, '#3a3036', 0, 212, W, 2);
  for (let x = -((cam * 1.4) % 40); x < W; x += 40) rect(c, '#d9b44a', x, 228, 20, 2);
  // passing cars
  const t = reduced ? 3 : s.clock;
  const tx = ((t * 64 + 40) % 460) - 100;
  rect(c, '#f2b81d', tx, 216, 46, 9); rect(c, '#f2b81d', tx + 10, 210, 24, 7); rect(c, '#17120d', tx + 12, 211, 9, 5);
  rect(c, '#17120d', tx + 23, 211, 9, 5); rect(c, '#17120d', tx + 4, 222, 8, 4); rect(c, '#17120d', tx + 34, 222, 8, 4);
  rect(c, '#fff6c0', tx + 44, 218, 2, 2); rect(c, '#17120d', tx + 18, 209, 8, 2); rect(c, '#fff', tx + 20, 209, 4, 1);
  const bx = 340 - (((t * 90) + 120) % 480);
  rect(c, '#3a4a6a', bx, 218, 40, 7); rect(c, '#3a4a6a', bx + 8, 212, 22, 7); rect(c, '#9ad0e0', bx + 10, 213, 18, 4);
  rect(c, '#17120d', bx + 4, 223, 7, 4); rect(c, '#17120d', bx + 29, 223, 7, 4); rect(c, '#ff5a3a', bx + 38, 219, 2, 2);

  // fixed decor
  const decor: Array<[string, number]> = [
    ['light', 120], ['hydrant', 380], ['news', 600], ['light', 760], ['mail', 1040], ['light', 1180], ['hydrant', 1360], ['news', 1500], ['light', 1560],
  ];
  const fixed = s.phase === 'title' || s.phase === 'instructions';
  for (const [kind, wx] of decor) {
    const x = fixed ? ((wx - cam) % 1200 + 1200) % 1200 - 100 : wx - cam;
    if (x < -30 || x > W + 30) continue;
    if (kind === 'light') {
      rect(c, '#1d1519', x, 120, 3, 80); rect(c, '#1d1519', x, 120, 18, 3); rect(c, '#2a1d22', x + 14, 123, 8, 4);
      rect(c, '#ffd98a', x + 15, 127, 6, 2); rect(c, 'rgba(255,200,120,.12)', x + 6, 129, 24, 40);
    } else if (kind === 'hydrant') {
      rect(c, '#c2412d', x, 188, 8, 12); rect(c, '#e8644a', x + 1, 187, 6, 3); rect(c, '#c2412d', x - 2, 191, 12, 3); rect(c, '#7a2a20', x + 5, 190, 2, 10);
    } else if (kind === 'news') {
      rect(c, '#2e5a8a', x, 176, 20, 24); rect(c, '#1d3a5a', x, 176, 20, 3); rect(c, '#efe4cc', x + 2, 181, 16, 8); rect(c, '#17120d', x + 4, 183, 12, 1); rect(c, '#17120d', x + 4, 186, 8, 1);
      rect(c, '#f2b81d', x + 2, 191, 16, 4); rect(c, '#1d3a5a', x + 2, 200, 3, 0);
    } else {
      rect(c, '#2e5a8a', x, 182, 12, 18); rect(c, '#1d3a5a', x, 182, 12, 3); rect(c, '#efe4cc', x + 3, 188, 6, 2); rect(c, '#1d3a5a', x + 5, 198, 2, 2);
    }
  }
}

function drawBodegaFront(c: CanvasRenderingContext2D, cam: number, s: GameState) {
  const x = s.length - 150 - cam;
  if (x > W) return;
  rect(c, '#5a2f2a', x, 92, 190, 96); rect(c, '#3a1e1e', x + 150, 92, 40, 96);
  rect(c, '#b06c4c', x - 4, 86, 198, 6);
  rect(c, '#1c1418', x + 10, 100, 130, 22); rect(c, '#ffd34e', x + 10, 100, 130, 2); rect(c, '#ffd34e', x + 10, 120, 130, 2);
  text(c, 'BODEGA', x + 75, 106, '#ffd34e', 'center', '#7a2a20');
  for (let i = 0; i < 13; i++) rect(c, i % 2 ? '#efe4cc' : '#2e8b6a', x + 6 + i * 10, 128, 10, 14);
  rect(c, 'rgba(0,0,0,.3)', x + 6, 142, 130, 3);
  rect(c, '#1c1418', x + 8, 150, 60, 38); rect(c, '#f2c27a', x + 10, 152, 56, 34); rect(c, '#e8a45a', x + 10, 172, 56, 14);
  for (let i = 0; i < 6; i++) rect(c, ['#e8344a', '#3b7dd8', '#3ca37a', '#ffd34e'][i % 4], x + 13 + i * 9, 176, 6, 10);
  const blink = Math.floor(s.clock * 2) % 2 === 0;
  rect(c, '#17120d', x + 14, 155, 24, 10); text(c, 'OPEN', x + 15, 156, blink ? '#ff5a6a' : '#3fa6d8', 'left', '#17120d');
  rect(c, '#1c1418', x + 98, 148, 34, 52); rect(c, '#ffe3a1', x + 100, 150, 30, 50); rect(c, 'rgba(255,214,140,.35)', x + 100, 150, 30, 50);
  rect(c, '#1c1418', x + 114, 150, 2, 50); rect(c, '#d9b44a', x + 111, 176, 2, 6); rect(c, '#d9b44a', x + 117, 176, 2, 6);
}

/* ---------------- Level 3: subway ---------------- */

function drawStation(c: CanvasRenderingContext2D, cam: number, s: GameState, reduced: boolean) {
  rect(c, '#17141e', 0, 0, W, 40);
  for (let x = -((cam * 0.8) % 80); x < W; x += 80) { rect(c, '#e8e4c8', x + 20, 30, 40, 3); rect(c, 'rgba(255,250,200,.18)', x + 14, 33, 52, 10); }
  rect(c, '#c9c1a3', 0, 40, W, 148);
  for (let y = 40; y < 188; y += 8) rect(c, '#a79f84', 0, y, W, 1);
  for (let x = -(cam % 16); x < W; x += 16) rect(c, '#a79f84', x, 40, 1, 148);
  rect(c, '#1f6b6b', 0, 120, W, 8); rect(c, '#154a4a', 0, 128, W, 2); rect(c, '#1f6b6b', 0, 48, W, 4);
  for (let wx = 80; wx < s.length + 100; wx += 150) {
    const x = wx - cam;
    if (x < -30 || x > W + 10) continue;
    rect(c, '#2c3a38', x, 40, 14, 148); rect(c, '#46605a', x + 2, 40, 3, 148); rect(c, '#1b2624', x + 11, 40, 3, 148);
    rect(c, '#e0b93a', x - 1, 150, 16, 3);
  }
  for (let wx = 240; wx < s.length; wx += 450) {
    const x = wx - cam;
    if (x < -90 || x > W) continue;
    rect(c, '#17120d', x, 62, 80, 22); rect(c, '#2e8b6a', x + 2, 64, 76, 18);
    rect(c, '#ffd34e', x + 6, 66, 14, 14); rect(c, '#17120d', x + 11, 69, 4, 8); rect(c, '#17120d', x + 9, 71, 8, 2);
    text(c, 'DOWNTOWN', x + 22, 69, '#f4efe2', 'left', '#0e3a2a');
  }
  // stairs at the start
  if (cam < 140) {
    const x0 = -cam;
    rect(c, '#2a2430', x0, 44, 100, 144);
    for (let i = 0; i < 10; i++) { rect(c, i % 2 ? '#6a606a' : '#80768a', x0 + i * 10, 60 + i * 13, 100 - i * 10, 13); rect(c, '#e0b93a', x0 + i * 10, 60 + i * 13, 100 - i * 10, 1); }
    rect(c, '#ffe3a1', x0, 44, 60, 10); text(c, 'STREET', x0 + 6, 46, '#17120d', 'left', '#ffe3a1');
  }
  // platform, edge strip, tracks
  rect(c, '#5b5559', 0, 188, W, 22); rect(c, '#6e676c', 0, 188, W, 2);
  for (let x = -(cam % 24); x < W; x += 24) rect(c, '#4a4548', x, 190, 1, 20);
  rect(c, '#e0b93a', 0, 206, W, 4);
  for (let x = -(cam % 6); x < W; x += 6) rect(c, '#b8962a', x, 207, 3, 2);
  rect(c, '#14121a', 0, 210, W, 30);
  for (let x = -(cam % 14); x < W; x += 14) rect(c, '#3a2e28', x, 222, 8, 4);
  rect(c, '#7a747e', 0, 218, W, 2); rect(c, '#7a747e', 0, 228, W, 2);

  // the train
  const len = s.length;
  const x0 = len - 70 + s.trainX - cam;
  if (x0 < W + 10) {
    rect(c, '#2a2830', x0 - 2, 112, 420, 6);
    rect(c, '#c9ccd2', x0, 118, 420, 90); rect(c, '#e6e8ec', x0, 118, 420, 3);
    rect(c, '#d98a2b', x0, 164, 420, 5); rect(c, '#8a8f99', x0, 196, 420, 12);
    rect(c, '#3a3a44', x0, 204, 420, 6);
    rect(c, '#9a9ea8', x0, 118, 16, 90); rect(c, '#2a2830', x0 + 2, 130, 8, 24);
    rect(c, 'rgba(255,246,192,.28)', x0 - 10, 168, 24, 22);
    rect(c, '#fff6c0', x0 + 1, 182, 6, 6); rect(c, '#fff6c0', x0 + 1, 124, 6, 4);
    const closeT = s.level === 3 && s.phase === 'level3' ? Math.min(1, s.countdown / 3) : s.phase === 'won' ? 1 : 0;
    const open = s.phase === 'level3' || s.phase === 'won' ? closeT : 0;
    const urgent = s.phase === 'level3' && s.countdown <= CONFIG.level3.warnSeconds;
    const flash = urgent && Math.floor((reduced ? 0 : s.clock) * 5) % 2 === 0;
    for (let d = 0; d < 3; d++) {
      const dx = x0 + 30 + d * 120;
      rect(c, '#2a2420', dx, 138, 40, 68); rect(c, '#ffd98a', dx + 4, 142, 32, 62);
      const pw = Math.round(20 * (1 - open) + 0);
      rect(c, '#9aa0aa', dx, 138, pw, 68); rect(c, '#9aa0aa', dx + 40 - pw, 138, pw, 68);
      rect(c, '#7c828c', dx + 19, 138, 2, 68);
      rect(c, flash ? '#ff3a4a' : '#5a1a22', dx + 16, 130, 8, 5);
      rect(c, '#2a2830', dx + 4, 146, 10, 10);
    }
    for (let w = 0; w < 6; w++) { const wx = x0 + 84 + w * 60; if (wx % 120 !== (x0 + 30) % 120) rect(c, '#ffe9a8', wx, 130, 26, 24); rect(c, '#2a2830', wx, 128, 26, 2); }
  }
}

/* ---------------- Level 2: bodega interior ---------------- */

function drawBodegaInterior(c: CanvasRenderingContext2D, s: GameState, sp: Sprites, reduced: boolean) {
  const t = s.clock;
  rect(c, '#e0d0a4', 0, 0, W, 150); rect(c, '#cdbd90', 0, 0, W, 10); rect(c, '#fffbe0', 20, 2, 280, 4);
  rect(c, '#6ea7a0', 0, 118, W, 32);
  for (let x = 0; x < W; x += 16) rect(c, '#5a918a', x, 118, 1, 32);
  for (let y = 118; y < 150; y += 8) rect(c, '#5a918a', 0, y, W, 1);
  rect(c, '#3a6a64', 0, 116, W, 2);
  const prod = ['#e8344a', '#ffd34e', '#3b7dd8', '#3ca37a', '#f08a3c', '#f4efe2', '#8a4a9a'];
  const shelf = (x0: number, wid: number) => {
    for (let r = 0; r < 4; r++) {
      const y = 26 + r * 22;
      for (let i = 0; i < Math.floor(wid / 8); i++) {
        const k = hash(i * 7 + r + x0, 9); const hh = 8 + Math.floor(k * 8);
        rect(c, prod[Math.floor(hash(i + r * 11 + x0, 8) * prod.length)], x0 + 2 + i * 8, y + 18 - hh, 6, hh);
        rect(c, 'rgba(255,255,255,.35)', x0 + 3 + i * 8, y + 19 - hh, 1, hh - 2);
      }
      rect(c, '#7a4a2a', x0, y + 18, wid, 4); rect(c, '#5a3418', x0, y + 22, wid, 1);
    }
    rect(c, '#5a3418', x0 - 2, 22, 3, 92); rect(c, '#5a3418', x0 + wid - 1, 22, 3, 92);
  };
  shelf(8, 96); shelf(220, 92);
  // menu board
  rect(c, '#5a3418', 118, 14, 84, 62); rect(c, '#17120d', 121, 17, 78, 56);
  text(c, 'MENU', 160, 20, '#ffd34e', 'center');
  text(c, 'BEC  4.50', 126, 34, '#f4efe2'); text(c, 'COFFEE 1', 126, 46, '#f4efe2'); text(c, 'LOTTO', 126, 58, '#9ad0c0');
  // hanging sign
  rect(c, '#2a1a14', 106, 6, 1, 8); rect(c, '#2a1a14', 214, 6, 1, 8);
  // grill + cashier
  rect(c, '#6a6f78', 232, 118, 70, 32); rect(c, '#8a8f99', 232, 118, 70, 4); rect(c, '#2a2830', 236, 126, 62, 14);
  for (let i = 0; i < 5; i++) rect(c, i % 2 ? '#c4503a' : '#efd27a', 240 + i * 11, 128 + (reduced ? 0 : Math.floor(Math.sin(t * 8 + i) + 1)), 8, 4);
  rect(c, '#e8a23c', 240, 142, 56, 2);
  for (let i = 0; i < 3; i++) {
    const py = 114 - ((reduced ? i * 6 : (t * 18 + i * 9) % 26));
    rect(c, 'rgba(255,255,255,.5)', 244 + i * 18 + Math.round(Math.sin(t * 2 + i) * 2), py, 6, 4);
  }
  sprite(c, sp.cashier, 150, 134);
  // counter
  rect(c, '#7a4a2a', 0, 152, W, 36); rect(c, '#5a3418', 0, 182, W, 6); rect(c, '#c9a36a', 0, 146, W, 6); rect(c, '#e2c08a', 0, 146, W, 1);
  for (let x = 6; x < W; x += 24) { rect(c, '#6a3e22', x, 158, 18, 20); rect(c, '#8a5a34', x, 158, 18, 1); }
  rect(c, 'rgba(159,216,208,.55)', 8, 128, 76, 18); rect(c, '#d9f0ec', 8, 128, 76, 1);
  for (let i = 0; i < 6; i++) rect(c, i % 2 ? '#f4efe2' : '#e8a23c', 12 + i * 12, 138, 9, 7);
  rect(c, '#2a2830', 192, 134, 22, 12); rect(c, '#7fd6a0', 195, 137, 14, 3); rect(c, '#2a2830', 190, 144, 26, 2);
  sprite(c, sp.cat, 268, 137);
  if (!reduced && Math.floor(t * 2) % 2 === 0) rect(c, '#a85a22', 281, 133, 2, 4);
  // floor
  for (let y = 188; y < 240; y += 16) for (let x = 0; x < W; x += 16) rect(c, ((x + y) / 16) % 2 ? '#3a3a44' : '#e8dfc8', x, y, 16, 16);
  rect(c, 'rgba(23,18,13,.25)', 0, 188, W, 4);
  // player in line
  sprite(c, sp.playerStand, 22, 190);
  const o = s.order;
  // order slots
  const L = CONFIG.level2;
  if (s.intro <= 0) {
    rect(c, '#17120d', 54, 196, 256, 40); rect(c, '#ffd34e', 54, 196, 256, 1); rect(c, '#ffd34e', 54, 235, 256, 1); rect(c, '#ffd34e', 54, 196, 1, 40); rect(c, '#ffd34e', 309, 196, 1, 40);
    const stepName = o.stage === 'done' ? 'ORDER IN!' : L.steps[Math.min(o.step, L.steps.length - 1)];
    text(c, `${Math.min(o.step + 1, 4)}/4 ${stepName}`, 62, 201, '#f4efe2');
    for (let i = 0; i < 4; i++) {
      const r = o.results[i];
      rect(c, r === undefined ? '#4a3a30' : r ? '#3ca37a' : '#c2412d', 266 + i * 10, 200, 8, 8);
    }
    const mx = 62; const mw = 240;
    rect(c, '#3a2e28', mx, 214, mw, 14); rect(c, '#17120d', mx + 1, 215, mw - 2, 12);
    const tg = meterTarget(o.step);
    const tx = mx + Math.round((tg.center - tg.width / 2) * mw); const tw = Math.round(tg.width * mw);
    const pulse = !reduced && Math.floor(t * 6) % 2 === 0;
    rect(c, pulse ? '#7fe0a8' : '#3ca37a', tx, 215, tw, 12);
    rect(c, '#e8ffe8', tx, 215, tw, 1); rect(c, '#e8ffe8', tx, 226, tw, 1);
    const ix = mx + Math.round(o.pos * (mw - 4));
    rect(c, '#17120d', ix - 1, 212, 6, 18); rect(c, '#fff6c0', ix, 213, 4, 16); rect(c, '#ffd34e', ix - 2, 211, 8, 2);
    if (o.stage === 'meter') text(c, 'PRESS SPACE ON THE GREEN', 182, 229, '#ffd34e', 'center'); else if (o.stage === 'feedback') text(c, o.lastHit ? 'NICE!' : 'MISSED IT', 182, 229, o.lastHit ? '#7fe0a8' : '#ff8a7a', 'center');
  }
  // bubble
  let line = '';
  if (s.intro <= 0) {
    if (o.stage === 'greet') line = 'WHATCHU WANT, BOSS?';
    else if (o.stage === 'meter') line = ['BACON, COMING UP', 'HOW YOU WANT THE EGG?', 'AMERICAN. OF COURSE.', 'ON A KAISER, BOSS?'][Math.min(o.step, 3)];
    else if (o.stage === 'feedback') line = o.lastHit ? 'THAT\'S WHAT I\'M TALKIN\' ABOUT' : 'EH. I\'LL FIX IT.';
    else line = 'ORDER UP, BOSS!';
  }
  if (line) {
    const bw = line.length * 8 + 12;
    const bx = Math.max(6, Math.min(W - bw - 6, 190 - bw / 2));
    rect(c, '#17120d', bx - 1, 88, bw + 2, 24); rect(c, '#f8f2e0', bx, 89, bw, 22); rect(c, '#17120d', 176, 112, 8, 4); rect(c, '#f8f2e0', 177, 111, 6, 4);
    text(c, line, bx + 6, 96, '#17120d', 'left', '#f8f2e0');
  }
  if (o.stage === 'done') {
    const bob = reduced ? 0 : Math.round(Math.sin(t * 6) * 2);
    sprite(c, sp.bec, 118, 112 + bob, false, 3);
    for (let i = 0; i < 8 && !reduced; i++) { const a = t * 3 + i; rect(c, '#fff6c0', 160 + Math.cos(a) * 48, 134 + Math.sin(a) * 26, 2, 2); }
  }
}

/* ---------------- shared drawing ---------------- */

function drawEntity(c: CanvasRenderingContext2D, e: Entity, cam: number, s: GameState, sp: Sprites) {
  const x = e.x - cam;
  if (x < -30 || x > W + 30) return;
  const y = G - ENTITY_SIZE[e.kind].h - e.lift;
  switch (e.kind) {
    case 'trash': sprite(c, sp.trash, x, y); break;
    case 'pigeon': sprite(c, Math.floor(s.clock * 8) % 2 ? sp.pigeon1 : sp.pigeon2, x, y, e.face < 0); break;
    case 'pedestrian': sprite(c, Math.floor(s.clock * 5) % 2 ? sp.ped1 : sp.ped2, x, y, true); break;
    case 'cone': sprite(c, sp.cone, x, y); break;
    case 'suitcase': sprite(c, sp.suitcase, x, y); break;
    case 'steam': {
      rect(c, '#1d1519', x - 1, G - 2, 14, 3); for (let i = 0; i < 4; i++) rect(c, '#46383c', x + i * 3, G - 2, 1, 3);
      if (e.active) {
        for (let k = 0; k < 5; k++) {
          const py = G - 6 - k * 6 - ((s.clock * 40) % 6);
          rect(c, k > 2 ? 'rgba(244,239,226,.55)' : 'rgba(244,239,226,.85)', x + 2 - (k > 1 ? 1 : 0) + Math.round(Math.sin(s.clock * 5 + k) * 1.5), py, 8 + (k > 1 ? 2 : 0), 5);
        }
      } else if (e.warn && Math.floor(s.clock * 10) % 2 === 0) rect(c, 'rgba(244,239,226,.6)', x + 4, G - 8, 4, 4);
      break;
    }
  }
}

function drawPlayer(c: CanvasRenderingContext2D, s: GameState, sp: Sprites, reduced: boolean, holding: boolean) {
  const cam = cameraX(s); const p = s.player;
  if (s.inv > 0 && s.phase !== 'won' && !reduced && Math.floor(s.clock * 16) % 2 === 0) return;
  const frame = !p.onGround ? sp.playerJump : Math.abs(p.vx) > 12 ? (Math.floor(s.clock * 11) % 2 ? sp.playerRun1 : sp.playerRun2) : sp.playerStand;
  const x = p.x - cam - 1;
  sprite(c, frame, x, p.y, p.face < 0);
  if (holding) sprite(c, sp.becMini, x + (p.face > 0 ? 8 : -4), p.y + 9, false);
}

function drawGroundWorld(c: CanvasRenderingContext2D, s: GameState, sp: Sprites, reduced: boolean) {
  const cam = cameraX(s);
  const station = s.level === 3 && s.phase !== 'title' && s.phase !== 'instructions';
  if (station) drawStation(c, cam, s, reduced);
  else {
    c.drawImage(sp.sky, 0, 0);
    drawSkyline(c, cam); drawBrownstones(c, cam); drawStreetFurniture(c, cam, s, reduced);
    if (s.level === 1) drawBodegaFront(c, cam, s);
  }
  for (const k of s.pickups) {
    if (k.taken) continue;
    const x = k.x - cam; if (x < -10 || x > W + 10) continue;
    const bob = reduced ? 0 : Math.round(Math.sin(s.clock * 5 + k.x) * 1.5);
    const y = G - k.lift - 8 + bob;
    if (k.kind === 'coin') {
      const wscale = reduced ? 1 : Math.abs(Math.cos(s.clock * 4 + k.x * 0.1));
      const w = Math.max(2, Math.round(8 * wscale / 2) * 2);
      c.drawImage(sp.coin, Math.round(x - w / 2), y, w, 8);
    } else sprite(c, sp.coffee, x - 4, y - 2);
  }
  for (const e of s.entities) drawEntity(c, e, cam, s, sp);
}

function drawEnding(c: CanvasRenderingContext2D, s: GameState, sp: Sprites, reduced: boolean) {
  const cam = cameraX(s);
  const t = s.endT;
  if (s.phase === 'won') {
    const hop = reduced ? 0 : Math.abs(Math.sin(t * 7)) * 12;
    const p = s.player; const x = p.x - cam - 1;
    sprite(c, sp.playerStand, x, p.y - hop);
    sprite(c, sp.becMini, x + 8, p.y - hop - 2 - (hop > 6 ? 4 : 0));
    if (!reduced) for (let i = 0; i < 36; i++) {
      const px = (hash(i, 11) * 320 + Math.sin(t * 2 + i) * 6 + 320) % 320;
      const py = (t * (30 + hash(i, 12) * 50) + hash(i, 13) * 240) % 240;
      rect(c, ['#ffd34e', '#e8344a', '#3ca37a', '#3b7dd8', '#f4efe2'][i % 5], px, py, 3, 3);
    }
  } else if (s.phase === 'missed') {
    const p = s.player; const x = p.x - cam - 1;
    sprite(c, sp.playerStand, x, p.y); sprite(c, sp.becMini, x + 8, p.y + 9);
    rect(c, '#ff3a4a', s.length - 70 + s.trainX + 420 - cam, 160, 3, 3);
  } else if (s.phase === 'gameover') {
    const p = s.player; const x = p.x - cam + 5;
    c.save(); c.translate(Math.round(x), Math.round(G - 6)); c.rotate(Math.PI / 2); c.drawImage(sp.playerStand, -10, -6); c.restore();
    for (let i = 0; i < 3; i++) {
      const a = (reduced ? 0 : t * 4) + i * 2.1;
      rect(c, '#ffd34e', x + Math.cos(a) * 14 - 1, G - 32 + Math.sin(a) * 4, 3, 3);
    }
  }
}

export function render(ctx: CanvasRenderingContext2D, s: GameState, sp: Sprites, reduced: boolean) {
  ctx.imageSmoothingEnabled = false;
  const showLevel: GameState['phase'] = s.phase === 'paused' && s.resume ? s.resume : s.phase;
  const sc: GameState = showLevel === s.phase ? s : { ...s, phase: showLevel };
  if (sc.level === 2 && (showLevel === 'level2' || showLevel === 'paused')) {
    drawBodegaInterior(ctx, sc, sp, reduced);
  } else {
    drawGroundWorld(ctx, sc, sp, reduced);
    const ended = sc.phase === 'won' || sc.phase === 'missed' || sc.phase === 'gameover';
    if (sc.phase === 'title' || sc.phase === 'instructions') {
      const x = 120 + Math.sin(sc.clock) * 0;
      const run = Math.floor(sc.clock * 11) % 2 ? sp.playerRun1 : sp.playerRun2;
      sprite(ctx, run, x, G - 20);
    } else if (ended) drawEnding(ctx, sc, sp, reduced);
    else if (sc.phase !== 'exiting') drawPlayer(ctx, sc, sp, reduced, sc.level === 3);
    const cam = cameraX(sc);
    for (const p of sc.popups) text(ctx, p.text, p.x - cam, p.y - p.t * 22, '#ffe58a', 'center');
  }
  // sunset grade
  ctx.fillStyle = 'rgba(40,14,40,.12)'; ctx.fillRect(0, 0, W, 240);
}

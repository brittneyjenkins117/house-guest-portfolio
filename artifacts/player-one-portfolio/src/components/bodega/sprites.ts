/** Hand-authored original pixel sprites, baked once into offscreen canvases. */

type Pal = Record<string, string>;
export type Sprite = HTMLCanvasElement;

function bake(rows: string[], pal: Pal): Sprite {
  const w = Math.max(...rows.map((r) => r.length));
  const c = document.createElement('canvas');
  c.width = w; c.height = rows.length;
  const g = c.getContext('2d');
  if (g) {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const col = pal[row[x]];
        if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
      }
    });
  }
  return c;
}

const PLAYER_PAL: Pal = { h: '#2a1a14', s: '#c98a5e', e: '#17120d', j: '#d9482b', J: '#a8301d', p: '#2b3a63', w: '#f2e6c9', g: '#ffd34e' };
const PLAYER_BODY = [
  '...hhhhhh...', '..hhhhhhhh..', '..hsssssss..', '..ssesssss..', '..sssssss...', '...jjjjjj...',
  '.sjjjjjjjjs.', '.sjjjggjjjs.', '.sjjjjjjjjs.', '..jjjjjjjj..', '..JJJJJJJJ..', '..pppppppp..',
];
const LEGS = {
  stand: ['..pppppppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '..www..www..', '..www..www..'],
  run1: ['..pppppppp..', '..pppp.ppp..', '.pppp...ppp.', '.ppp.....pp.', 'www......www', 'www.........', '............', '............'],
  run2: ['..pppppppp..', '..ppp.pppp..', '..ppp...ppp.', '.ppp.....pp.', '.www....www.', '........www.', '............', '............'],
  jump: ['..pppppppp..', '.pppp.pppp..', '.ppp...ppp..', 'www.....ppp.', '.........www', '............', '............', '............'],
};

const HEART = ['.rrr.rrr.', 'rhrrrrrrr', 'rhrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'];
export const HEART_ROWS = HEART;

export interface Sprites {
  sky: Sprite;
  playerStand: Sprite; playerRun1: Sprite; playerRun2: Sprite; playerJump: Sprite;
  pigeon1: Sprite; pigeon2: Sprite; trash: Sprite; ped1: Sprite; ped2: Sprite;
  coin: Sprite; coffee: Sprite; cone: Sprite; suitcase: Sprite; cat: Sprite; cashier: Sprite;
  bec: Sprite; becMini: Sprite;
}

export function createSprites(): Sprites {
  const body = (legs: string[]) => bake([...PLAYER_BODY, ...legs], PLAYER_PAL);

  const pigPal: Pal = { g: '#9a9cab', d: '#5f6170', e: '#ffffff', o: '#e8a23c', y: '#e8a23c', n: '#3e5a7a' };
  const pigeon = (a: string, b: string) => bake([
    '.......dd.', '......dned', '.gggggdddo', 'ggggggggg.', '.ggggggg..', '..gggggg..', a, b,
  ], pigPal);

  const pedPal: Pal = { h: '#1a1a1a', s: '#a8714a', e: '#17120d', c: '#4f6b57', p: '#2f2f3d', w: '#e8e0d0', b: '#c9a24a' };
  const pedTop = [
    '...hhhhhh...', '..hhhhhhhh..', '..hsssssss..', '..sseesss...', '..ssssss....', '...ssss.....',
    '..cccccccc..', '.ccccccccccb', '.ccccccccccb', '.scccccccccb', '.sccccccccbb', '..cccccccc..',
    '..cccccccc..', '..cccccccc..', '..pppppppp..',
  ];
  const ped1 = bake([...pedTop, '..pppppppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '..www..www..', '..www..www..', '............'], pedPal);
  const ped2 = bake([...pedTop, '..pppppppp..', '..pp....pp..', '.ppp....ppp.', '.ppp....ppp.', '.ppp....ppp.', '.ppp....ppp.', '.www....www.', '............', '............'], pedPal);

  const sky = document.createElement('canvas');
  sky.width = 320; sky.height = 240;
  const g = sky.getContext('2d');
  if (g) {
    const bands = ['#2b1b3d', '#43224a', '#6a2c4c', '#963f4a', '#c3553f', '#e27a42', '#f2a050', '#f8c670', '#fbdc92'];
    bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 22, 320, 23); });
    for (let dy = -28; dy <= 28; dy++) {
      const hw = Math.floor(Math.sqrt(28 * 28 - dy * dy));
      g.fillStyle = '#ffe3a1'; g.fillRect(236 - hw, 112 + dy, hw * 2, 1);
      const hw2 = Math.floor(Math.sqrt(19 * 19 - dy * dy));
      if (Math.abs(dy) <= 19) { g.fillStyle = '#fff2c4'; g.fillRect(236 - hw2, 112 + dy, hw2 * 2, 1); }
    }
    g.fillStyle = 'rgba(120,40,70,.55)';
    for (const [x, y, w] of [[20, 40, 60], [150, 62, 80], [250, 34, 50], [60, 96, 70]] as const) {
      g.fillRect(x, y, w, 4); g.fillRect(x + 8, y - 3, w - 24, 3); g.fillRect(x + 4, y + 4, w - 12, 2);
    }
    g.fillStyle = 'rgba(255,200,120,.4)';
    for (const [x, y, w] of [[10, 74, 50], [170, 90, 60], [270, 70, 40]] as const) g.fillRect(x, y, w, 2);
  }

  return {
    sky,
    playerStand: body(LEGS.stand), playerRun1: body(LEGS.run1), playerRun2: body(LEGS.run2), playerJump: body(LEGS.jump),
    pigeon1: pigeon('...y..y...', '..yy.yy...'), pigeon2: pigeon('..y....y..', '.yy...yy..'),
    trash: bake([
      '.....bb.......', '....bbbb......', '...bbbbbb.....', '..bbllbbbb....', '.bbllbbbbbbb..', 'bbllbbbbbbbbb.',
      'bbllbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbllbb', 'bbbbbbbbbbbbtb', '.bbbbbbbbbbbb.',
      '..bbbbbbbbbb..', '...tttttttt...',
    ], { b: '#1f1c28', l: '#4a4660', t: '#0e0d12' }),
    ped1, ped2,
    coin: bake(['..oooo..', '.oyyyyo.', 'oyyhhyyo', 'oyyhyyyo', 'oyyyyyyo', 'oyyyyyyo', '.oyyyyo.', '..oooo..'], { o: '#b5651d', y: '#ffd34e', h: '#fff3b0' }),
    coffee: bake(['.llllll.', 'bbbbbbbb', 'bwwwwwwb', 'bwbwwbwb', 'bwwbbwwb', 'bwbwwbwb', '.bwwwwb.', '.bwwwwb.', '..bwwb..', '..bbbb..'], { b: '#1f5fa8', w: '#f4efe2', l: '#5a3118' }),
    cone: bake(['...oo...', '...oo...', '..oooo..', '..wwww..', '..wwww..', '.oooooo.', '.oooooo.', '..oooo..', 'oooooooo', 'oooooooo', 'kkkkkkkk', 'kkkkkkkk'], { o: '#ff7a1a', w: '#f4efe2', k: '#2a2428' }),
    suitcase: bake([
      '....kkkk....', '....k..k....', '.rrrrrrrrrr.', 'rrrrrrrrrrrr', 'rrdrrrrrrdrr', 'rrdrrrrrrdrr', 'rryyrrrryyrr',
      'rrrrrrrrrrrr', 'rrdrrrrrrdrr', 'rrdrrrrrrdrr', 'rrrrrrrrrrrr', '.rrrrrrrrrr.', '..k......k..', '..k......k..',
    ], { r: '#b02e3c', d: '#6e1822', k: '#222', y: '#d6b04a' }),
    cat: bake([
      '.o..o.........', '.oooo.........', 'ookoko........', '.oowoo.oooo...', '..ooooooooood.', '.oooooooooodd.',
      '.ooooooooooodd', '.oooooooooood.', '..oo.oo.oo.oo.',
    ], { o: '#e08a3c', d: '#a85a22', w: '#f4e6cc', k: '#222' }),
    cashier: bake([
      '...cccccc.....', '..cccccccc....', '..sssssssss...', '..sesssesss...', '..smmmmmsss...', '...sssss......',
      '..aaaaaaaa....', '.aaaaaaaaaa...', 'saaaaaaaaaas..', 'saaaaaaaaaas..', '.aaaaaaaaaa...', '.aaaaaaaaaa...',
    ], { c: '#27304f', s: '#b97a50', e: '#17120d', m: '#2a1a14', a: '#f4efe2' }),
    bec: bake([
      '..ssssssssss..', '.sfffffffffffs', 'sfwwffffyyfffs', 'sfwfffffyyfffs', 'sffffffffffffs', 'sfffffwwfffffs', '.sdddddddddddd', '..dddddddddd..',
    ], { s: '#8b909a', f: '#d5d9df', w: '#ffffff', y: '#ffd34e', d: '#aab0ba' }),
    becMini: bake(['.ssssss.', 'sffwffys', 'sfffffys', '.dddddd.'], { s: '#8b909a', f: '#d5d9df', w: '#ffffff', y: '#ffd34e', d: '#aab0ba' }),
  };
}

/** The pixel-art apartment Polaroid (56x56). */
export function drawPolaroidArt(g: CanvasRenderingContext2D) {
  const r = (c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  r('#c98f5a', 0, 0, 56, 56); r('#b57a48', 0, 0, 56, 3);
  r('#5a3a2a', 0, 38, 56, 18); r('#4a2e22', 0, 38, 56, 2);
  r('#2a1a14', 3, 5, 17, 19); r('#f0954a', 4, 6, 15, 7); r('#d9663f', 4, 13, 15, 5); r('#8c3a4a', 4, 18, 15, 5); r('#2a1a14', 11, 6, 1, 17); r('#2a1a14', 4, 14, 15, 1);
  r('#ffe3a1', 13, 8, 4, 4);
  r('#2a1a14', 26, 6, 19, 15); r('#efe4cc', 27, 7, 17, 13); r('#e8344a', 29, 9, 6, 9); r('#ffd34e', 35, 9, 6, 4); r('#3b7dd8', 35, 13, 6, 5);
  r('#a33a2e', 7, 46, 32, 8); r('#d9b44a', 7, 46, 32, 1); r('#d9b44a', 7, 53, 32, 1);
  r('#1f5f5a', 3, 30, 28, 12); r('#2f7c78', 3, 30, 28, 5); r('#2f7c78', 5, 35, 11, 6); r('#2f7c78', 17, 35, 11, 6); r('#17120d', 4, 42, 2, 2); r('#17120d', 28, 42, 2, 2);
  r('#e8344a', 5, 31, 6, 4);
  r('#8a4a2a', 35, 40, 15, 4);
  r('#2a2a2a', 33, 27, 18, 13); r('#7fd6e8', 35, 29, 14, 9); r('#a8ecf5', 36, 30, 5, 2); r('#5fb6c8', 35, 33, 14, 1); r('#5fb6c8', 35, 36, 14, 1);
  r('#17120d', 52, 22, 2, 20); r('#ffd98a', 50, 16, 6, 6); r('#fff2c4', 51, 17, 4, 3);
  r('#d9d2c0', 14, 48, 9, 4); r('#17120d', 16, 49, 3, 1); r('#17120d', 17, 48, 1, 3); r('#e8344a', 20, 49, 1, 1); r('#ffd34e', 21, 50, 1, 1);
}

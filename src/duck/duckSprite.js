// Pato pixel art de 6x6 celdas de 4 px (24x24 px), mirando a la derecha.
// Pico plano horizontal hacia delante, nada de pico caído.
const CELL = 4;
const DUCK = [
  '.BBBB.',
  '.BWKW.',
  '.WWWOO',
  'WSSW..',
  'WWWW..',
  '.O.O..',
];
// Animación idle: reposo, cuerpo agachado (oculta las patas) y parpadeo.
const IDLE_FRAMES = [
  { duration: 700, map: DUCK },
  {
    duration: 500,
    map: [
      '......',
      '.BBBB.',
      '.BWKW.',
      '.WWWOO',
      'WSSW..',
      'WWWW..',
    ],
  },
  {
    duration: 130,
    map: [
      '.BBBB.',
      '.BWWS.',
      '.WWWOO',
      'WSSW..',
      'WWWW..',
      '.O.O..',
    ],
  },
];
export const IDLE_CYCLE = IDLE_FRAMES.reduce((sum, frame) => sum + frame.duration, 0);
// Manchas de sangre sobre el cuerpo, en orden de aparición según vida perdida.
const BLOOD_MARKS = [
  [4, 2],
  [3, 1],
  [4, 0],
  [2, 2],
  [3, 3],
];
const BLOOD = 0xb32222;

export function idleFrameAt(ms) {
  let t = ms % IDLE_CYCLE;
  for (let i = 0; i < IDLE_FRAMES.length; i++) {
    if (t < IDLE_FRAMES[i].duration) return i;
    t -= IDLE_FRAMES[i].duration;
  }
  return 0;
}

const COLORS = {
  W: 0xffffff,
  S: 0xe3e8ee,
  K: 0x1b1b1b,
  O: 0xff9a2a,
};
const ROWS = DUCK.length;
const COLS = DUCK[0].length;

function filled(map, row, col) {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS && map[row][col] !== '.';
}

export function drawDuck(graphics, bandana, active = false, frame = 0, health = 100) {
  const map = IDLE_FRAMES[frame]?.map ?? DUCK;
  graphics.clear();
  const x0 = (-COLS * CELL) / 2;
  const y0 = (-ROWS * CELL) / 2;
  const isOutline = (row, col) => {
    if (filled(map, row, col)) return false;
    return (
      filled(map, row - 1, col) ||
      filled(map, row + 1, col) ||
      filled(map, row, col - 1) ||
      filled(map, row, col + 1)
    );
  };

  // El pato activo conserva el contorno gris y suma uno blanco por fuera.
  if (active) {
    graphics.fillStyle(0xffffff, 1);
    for (let row = -2; row <= ROWS + 1; row++) {
      for (let col = -2; col <= COLS + 1; col++) {
        if (isOutline(row, col)) continue;
        const outer =
          isOutline(row - 1, col) ||
          isOutline(row + 1, col) ||
          isOutline(row, col - 1) ||
          isOutline(row, col + 1);
        if (outer) graphics.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
      }
    }
  }

  graphics.fillStyle(0x1f1f1f, 0.8);
  for (let row = -1; row <= ROWS; row++) {
    for (let col = -1; col <= COLS; col++) {
      if (isOutline(row, col)) {
        graphics.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
      }
    }
  }

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const key = map[row][col];
      if (key === '.') continue;
      graphics.fillStyle(key === 'B' ? bandana : COLORS[key], 1);
      graphics.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
    }
  }

  const marks = Math.min(BLOOD_MARKS.length, Math.max(0, Math.ceil((100 - health) / 20)));
  const shift = frame === 1 ? 1 : 0;
  graphics.fillStyle(BLOOD, 1);
  for (let i = 0; i < marks; i++) {
    const [row, col] = BLOOD_MARKS[i];
    graphics.fillRect(x0 + col * CELL, y0 + (row + shift) * CELL, CELL, CELL);
  }
}

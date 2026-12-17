// Pato zombie pixel art: piel verde, ojo rojo y bandana del equipo.
const CELL = 4;
const ZOMBIE = [
  '.BBBB.',
  '.BZEZ.',
  '.ZZZOO',
  'ZDDZ..',
  'ZZZZ..',
  '.O.O..',
];
const FRAMES = [
  ZOMBIE,
  [
    '......',
    '.BBBB.',
    '.BZEZ.',
    '.ZZZOO',
    'ZDDZ..',
    'ZZZZ..',
  ],
  [
    '.BBBB.',
    '.BZZZ.',
    '.ZZZOO',
    'ZDDZ..',
    'ZZZZ..',
    '.O.O..',
  ],
];
const COLORS = {
  Z: 0x98b86f,
  D: 0x647f4a,
  E: 0xff3b30,
  O: 0xd9a03a,
};
const ROWS = ZOMBIE.length;
const COLS = ZOMBIE[0].length;

function filled(map, row, col) {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS && map[row][col] !== '.';
}

export function drawZombie(graphics, bandana, active = false, frame = 0) {
  const map = FRAMES[frame] ?? ZOMBIE;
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
}

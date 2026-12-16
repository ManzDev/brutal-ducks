// Ángel pato pixel art de 11x8 celdas de 4 px con alas, aureola y bandana.
const CELL = 4;
const ANGEL = [
  '...HHHHH...',
  '...BBBBB...',
  'WW.WKWKW.WW',
  'WW.WOOOW.WW',
  'WW.WWWWW.WW',
  'WW..WWW..WW',
  '....WWW....',
  '....O.O....',
];
const COLORS = {
  H: 0xffe066,
  W: 0xffffff,
  K: 0x1b1b1b,
  O: 0xff9a2a,
};
const ROWS = ANGEL.length;
const COLS = ANGEL[0].length;

export function drawAngel(graphics, bandana) {
  graphics.clear();
  const x0 = -Math.round((COLS * CELL) / 2 / CELL) * CELL;
  const y0 = (-ROWS * CELL) / 2;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const key = ANGEL[row][col];
      if (key === '.') continue;
      graphics.fillStyle(key === 'B' ? bandana : COLORS[key], 1);
      graphics.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
    }
  }
}

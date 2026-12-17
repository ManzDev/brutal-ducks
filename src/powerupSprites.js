// Sprites pixel art de powerups (celdas de 4 px, 8x8 celdas = 32x32 px).
const CELL = 4;

// Caja de madera misteriosa: sirve tanto para armas como para explosivos.
const CRATE = [
  'KKKKKKKK',
  'KLLLLLLK',
  'KLDYYDLK',
  'KLDDYDLK',
  'KLDYYDLK',
  'KLDYDDLK',
  'KLLLLLLK',
  'KKKKKKKK',
];

// Botiquín blanco con cruz roja.
const MEDKIT = [
  'KKKKKKKK',
  'KWWWWWWK',
  'KWWWRWWK',
  'KWWRRRWK',
  'KWWRRRWK',
  'KWWWRWWK',
  'KWLLLLWK',
  'KKKKKKKK',
];

const PALETTES = {
  crate: {
    K: 0x2a1a10,
    L: 0xd9a05b,
    D: 0x9a6235,
    Y: 0xffe066,
  },
  medkit: {
    K: 0x26282a,
    W: 0xf5f5f5,
    L: 0xc9d0d0,
    R: 0xe23b3b,
  },
};

export const POWERUP_HALF_W = (CRATE[0].length * CELL) / 2;
export const POWERUP_HALF_H = (CRATE.length * CELL) / 2;

export function drawPowerup(graphics, kind) {
  const medkit = kind === 'medkit';
  const map = medkit ? MEDKIT : CRATE;
  const palette = medkit ? PALETTES.medkit : PALETTES.crate;
  const rows = map.length;
  const cols = map[0].length;
  const x0 = -(cols * CELL) / 2;
  const y0 = -(rows * CELL) / 2;

  graphics.clear();
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = map[row][col];
      if (key === '.') continue;
      graphics.fillStyle(palette[key], 1);
      graphics.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
    }
  }
}

// Sprites pixel art de las armas para el HUD (celdas de 4 px).
const CELL = 4;

// Lanzamigas: tubo verde oliva con culata de madera, mira, empuñadura y boca acampanada.
const BAZOOKA = [
  '..........KK........',
  '..........KK.....KKK',
  '...KKKKKKKKKKKKKKMMK',
  '...KLLLLLLLLLLLLLMMK',
  'KSSKGGGGGGGGGGGGGMMK',
  'KSSKDDDDDDDDDDDDDMMK',
  '...KKKKKKKKKKKKKKMMK',
  '......KSSK.......KKK',
  '......KSSK.K........',
];

// Granada verde con mecha metálica y brillo.
const GRENADE = [
  '...KK..',
  '..KMMK.',
  '.KKKKK.',
  'KGGGGGK',
  'KGLGGDK',
  'KGGGGDK',
  'KGGDDDK',
  '.KKKKK.',
];

// Bate de béisbol: mango fino a la izquierda y barril grueso a la derecha.
const BAT = [
  '.........KKKKKKK',
  '..KKKKKKKKLLLLLK',
  'KKSSSSSSSSLLLLLK',
  '..KKKKKKKKDDDDDK',
  '.........KKKKKKK',
];

// Gallina blanca de perfil mirando a la derecha, con cresta roja, pico y patas naranjas.
const CHICKEN = [
  '......RR..',
  '.....KRRK.',
  '....KWWWWK',
  '...KWWKWKO',
  '.KKWWWWWWK',
  '.KWWWWWWK.',
  '..KWWWWK..',
  '...OO.OO..',
];

// Napalm: avión con llamas para el icono del HUD.
const NAPALM = [
  '.....KKKK...',
  '....KLLLLK..',
  '.KKKGGGGGGK.',
  'KGGGGGWWGGG.',
  '.KKKGGGGGGK.',
  '....KRRK....',
  '.....RR.....',
];

const SPRITES = {
  bazooka: {
    map: BAZOOKA,
    palette: {
      K: 0x242424,
      G: 0x738a45,
      L: 0xa8bd68,
      D: 0x4d6030,
      M: 0x8a949c,
      S: 0x8a5a34,
    },
  },
  grenade: {
    map: GRENADE,
    palette: {
      K: 0x1f2a1f,
      G: 0x4f9a4a,
      L: 0x8ed36a,
      D: 0x2f6b34,
      M: 0x8a949c,
    },
  },
  frag: {
    map: GRENADE,
    palette: {
      K: 0x2b1a1b,
      G: 0xc84a42,
      L: 0xf27c63,
      D: 0x8e2f2a,
      M: 0x8a949c,
    },
  },
  bat: {
    map: BAT,
    palette: {
      K: 0x3a2414,
      S: 0x9a6a3a,
      L: 0xe8b96a,
      D: 0xb07a3a,
    },
  },
  chicken: {
    map: CHICKEN,
    palette: {
      K: 0x242424,
      W: 0xffffff,
      R: 0xd83a2e,
      O: 0xf2a531,
    },
  },
  napalm: {
    map: NAPALM,
    palette: {
      K: 0x242424,
      G: 0x5c6e57,
      L: 0xa8b58c,
      W: 0x8bd4e8,
      R: 0xf0542a,
    },
  },
};

export function getWeaponSprite(id) {
  return SPRITES[id] ?? SPRITES.bazooka;
}

export function getWeaponIconSize(id) {
  const sprite = SPRITES[id] ?? SPRITES.bazooka;
  return {
    width: sprite.map[0].length * CELL,
    height: sprite.map.length * CELL,
  };
}

export function drawWeaponSprite(graphics, id, x, y) {
  const sprite = SPRITES[id] ?? SPRITES.bazooka;
  const { map, palette } = sprite;
  const rows = map.length;
  const cols = map[0].length;
  const x0 = x - (cols * CELL) / 2;
  const y0 = y - (rows * CELL) / 2;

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

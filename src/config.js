// Constantes globales del juego.
export const W = 1280;
export const H = 720;
export const CELL = 4;
export const COLS = W / CELL;
export const ROWS = H / CELL;

export const GRAVITY = 900;

export const COLORS = {
  skyTop: 0x6fb7e8,
  skyBottom: 0xd8f1ff,
  grass: 0x6fbf4a,
  grassDark: 0x4d9637,
  dirt: 0x8a5a34,
  rock: 0x6a4527,
  char: 0x3c3c3c,
  red: 0xe4484b,
  blue: 0x3f7cff,
};

export const PLAYER = {
  width: 20,
  height: 24,
  speed: 110,
  jump: 340,
  stepUp: 14,
  maxFall: 620,
};

export const WEAPON = {
  radius: 58,
  maxDamage: 45,
  speedMin: 150,
  speedMax: 1150,
  angleMin: -90,
  angleMax: 90,
  powerMin: 0,
  powerMax: 100,
  defaultAngle: 45,
  defaultPower: 55,
  gravity: GRAVITY,
};

export const TEAM_DEFS = [
  {
    id: 'red',
    name: 'Equipo Rojo',
    color: COLORS.red,
    names: ['Pato Brasa', 'Pato Fuego', 'Pato Chili'],
    spawns: [0.08, 0.21, 0.34],
  },
  {
    id: 'blue',
    name: 'Equipo Azul',
    color: COLORS.blue,
    names: ['Pato Glacial', 'Pato Escarcha', 'Pato Trueno'],
    spawns: [0.66, 0.79, 0.92],
  },
];

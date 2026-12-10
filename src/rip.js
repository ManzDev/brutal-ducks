// Texto "RIP" dibujado con un bitmap de 3x5 píxeles por letra.
const GLYPHS = {
  R: ['110', '101', '110', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  P: ['110', '101', '110', '100', '100'],
};

const PX = 2;
const GAP = 1;
const COLOR = 0x2f2f2f;

export function createRip(scene) {
  const g = scene.add.graphics().setDepth(6);
  g.fillStyle(COLOR, 1);

  let x = 0;
  for (const letter of 'RIP') {
    const rows = GLYPHS[letter];
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] === '1') g.fillRect(x + rx * PX, ry * PX, PX, PX);
      }
    });
    x += 3 * PX + GAP;
  }
  return g;
}

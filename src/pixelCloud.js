// Sol y nubes pixel art con bordes tramados mediante matriz de Bayer.
const PX = 4;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const WHITE = 0xffffff;
const SHADE = 0xa9d2ef;

const levelAt = (c, r) => (BAYER[(r & 3) * 4 + (c & 3)] + 0.5) / 16;
const jitter = (amount) => (Math.random() - 0.5) * amount;

export function drawCloud(scene, x, y, scale = 1) {
  const cols = Math.round(48 * scale);
  const rows = Math.round(20 * scale);
  const shape = makeShape(cols, rows);
  const g = scene.add.graphics().setDepth(1).setPosition(x, y);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const { field } = sampleAt(c + 0.5, r + 0.5, shape);
      const level = levelAt(c, r);
      const cover = Math.min(1, field / 1.1);
      if (cover <= level) continue;

      const bottom = Math.min(1, Math.max(0, (r / rows - 0.66) / 0.34));
      const shaded = levelAt(c + 1, r + 2) < bottom;
      g.fillStyle(shaded || r >= rows - 2 ? SHADE : WHITE, 0.95);
      g.fillRect(c * PX, r * PX, PX, PX);
    }
  }

  scene.tweens.add({
    targets: g,
    x: x + 34 + Math.random() * 26,
    duration: 9000 + Math.random() * 7000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  return g;
}

// Base elíptica achatada por abajo y cinco copos encima para el perfil de nube.
function makeShape(cols, rows) {
  return {
    base: {
      cx: cols * (0.5 + jitter(0.04)),
      cy: rows * (0.76 + jitter(0.03)),
      rx: cols * 0.42,
      ry: rows * 0.26,
    },
    puffs: [
      [0.18, 0.6, 0.19],
      [0.34, 0.46, 0.23],
      [0.52, 0.4, 0.26],
      [0.69, 0.47, 0.22],
      [0.85, 0.6, 0.17],
    ].map(([fx, fy, fr]) => ({
      cx: cols * (fx + jitter(0.03)),
      cy: rows * (fy + jitter(0.04)),
      r: rows * fr * (0.94 + Math.random() * 0.16),
    })),
  };
}

// Distancia (en celdas) al borde de la unión de la base y los copos.
function sampleAt(x, y, shape) {
  const { base, puffs } = shape;
  const q = ((x - base.cx) / base.rx) ** 2 + ((y - base.cy) / base.ry) ** 2;
  let field = (1 - q) * Math.min(base.rx, base.ry);

  for (const puff of puffs) {
    field = Math.max(field, puff.r - Math.hypot(x - puff.cx, y - puff.cy));
  }
  return { field };
}

export function drawSun(scene, x, y) {
  const radius = 11;
  const g = scene.add.graphics().setDepth(1).setPosition(x, y);
  const outer = radius + 5;

  for (let r = -outer; r <= outer; r++) {
    for (let c = -outer; c <= outer; c++) {
      const dist = Math.hypot(c, r);
      const level = levelAt(c + 64, r + 64);

      if (dist <= radius) {
        g.fillStyle(0xffe97a, 1);
        g.fillRect(c * PX, r * PX, PX, PX);
      } else if (dist <= outer && level < (outer - dist) / 3) {
        g.fillStyle(0xd6ecfa, 0.7);
        g.fillRect(c * PX, r * PX, PX, PX);
      }
    }
  }

  g.fillStyle(0xfff8d8, 0.85);
  g.fillRect(-6 * PX, -6 * PX, PX * 2, PX * 2);
  g.fillRect(-8 * PX, -4 * PX, PX, PX);
  return g;
}

export function drawMoon(scene, x, y) {
  const radius = 10;
  const outer = radius + 4;
  const g = scene.add.graphics().setDepth(1).setPosition(x, y);

  for (let r = -outer; r <= outer; r++) {
    for (let c = -outer; c <= outer; c++) {
      const dist = Math.hypot(c, r);
      const level = levelAt(c + 64, r + 64);
      const cut = Math.hypot(c - 4, r + 2);

      if (dist <= radius && cut > radius * 0.8) {
        const crater = (c === -4 && r === -2) || (c === 1 && r === 3) || (c === -2 && r === 1);
        g.fillStyle(crater ? 0xc9c6a0 : 0xfff5cc, 1);
        g.fillRect(c * PX, r * PX, PX, PX);
      } else if (dist <= outer && level < (outer - dist) / 3.5) {
        g.fillStyle(0xbcd0f0, 0.55);
        g.fillRect(c * PX, r * PX, PX, PX);
      }
    }
  }
  return g;
}

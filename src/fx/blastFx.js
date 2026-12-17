// Explosión pixel art: fuego, humo, chispas y escombros en bloques de 4 px.
const CELL = 4;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const TAU = Math.PI * 2;
const rand = (min, max) => min + Math.random() * (max - min);

const levelAt = (gx, gy) => (BAYER[(gy & 3) * 4 + (gx & 3)] + 0.5) / 16;

export function blastFx(scene, x, y, radius) {
  const g = scene.add.graphics().setDepth(4);
  const seeds = makeSeeds(radius);
  const state = { t: 0 };

  drawFrame(g, x, y, radius, 0, seeds);
  scene.tweens.add({
    targets: state,
    t: 1,
    duration: 900,
    ease: 'Linear',
    onUpdate: () => drawFrame(g, x, y, radius, state.t, seeds),
    onComplete: () => g.destroy(),
  });
}

function makeSeeds(radius) {
  const sparks = [];
  for (let i = 0; i < 12; i++) {
    sparks.push({
      angle: rand(0, TAU),
      dist: (radius * rand(0.9, 1.9)) / CELL,
    });
  }

  const debris = [];
  for (let i = 0; i < 6; i++) {
    debris.push({
      angle: rand(Math.PI * 0.9, Math.PI * 2.1),
      dist: (radius * rand(0.5, 1.1)) / CELL,
    });
  }

  const smoke = [];
  for (let i = 0; i < 5; i++) {
    smoke.push({
      dx: (radius * rand(-0.5, 0.5)) / CELL,
      dy: (radius * rand(-0.4, 0.2)) / CELL,
      r: rand(1.2, 2.2),
    });
  }

  return { sparks, debris, smoke };
}

function drawFrame(g, x, y, radius, t, seeds) {
  g.clear();
  const cx = x / CELL;
  const cy = y / CELL;

  const grow = Math.min(1, t / 0.3);
  const R = (radius / CELL) * (0.35 + 0.65 * (1 - (1 - grow) ** 2));
  const fade = t > 0.42 ? (t - 0.42) / 0.55 : 0;

  if (t < 0.12) discCells(g, cx, cy, R * 1.1, 0xfffdf0, t / 0.12);

  for (let gy = Math.floor(cy - R - 2); gy <= cy + R + 2; gy++) {
    for (let gx = Math.floor(cx - R - 2); gx <= cx + R + 2; gx++) {
      const dx = gx + 0.5 - cx;
      const dy = gy + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const wobble = 1 + 0.16 * Math.sin(angle * 5 + 1.7) + 0.09 * Math.sin(angle * 9 + 0.4);
      const d = dist / (R * wobble);
      if (d > 1.18) continue;

      const level = levelAt(gx + 64, gy + 64);
      if (d > 0.9 && level > (1.18 - d) / 0.28) continue;
      if (fade > 0 && level < fade) continue;

      g.fillStyle(d < 0.36 ? 0xfff6c4 : d < 0.62 ? 0xffd35c : d < 0.86 ? 0xff9a3c : 0xef5426, 1);
      g.fillRect(gx * CELL, gy * CELL, CELL, CELL);
    }
  }

  if (t > 0.4) {
    const st = Math.min(1, (t - 0.4) / 0.6);
    for (const puff of seeds.smoke) {
      const px = cx + puff.dx * (0.6 + st * 1.2);
      const py = cy + puff.dy * (0.6 + st) - st * 8;
      discCells(g, px, py, puff.r + st * 3, 0x6e6e6e, st * 0.8);
    }
  }

  const sparkT = Math.min(1, t / 0.7);
  for (const spark of seeds.sparks) {
    if (sparkT >= 1) break;
    const eased = 1 - (1 - sparkT) ** 2;
    const gx = Math.floor(cx + Math.cos(spark.angle) * spark.dist * eased);
    const gy = Math.floor(cy + Math.sin(spark.angle) * spark.dist * eased + sparkT * sparkT * 6);
    if (levelAt(gx + 64, gy + 64) < sparkT) continue;
    g.fillStyle(0xffe08a, 1);
    g.fillRect(gx * CELL, gy * CELL, CELL, CELL);
  }

  const debrisT = Math.min(1, t / 0.8);
  for (const chunk of seeds.debris) {
    if (debrisT >= 1) break;
    const eased = 1 - (1 - debrisT) ** 2;
    const gx = Math.floor(cx + Math.cos(chunk.angle) * chunk.dist * eased);
    const gy = Math.floor(cy + Math.sin(chunk.angle) * chunk.dist * eased + debrisT * debrisT * 8);
    if (levelAt(gx + 64, gy + 64) < debrisT) continue;
    g.fillStyle(0x6a4527, 1);
    g.fillRect(gx * CELL, gy * CELL, CELL, CELL);
  }
}

// Disco de píxeles con borde tramado y disolución opcional.
function discCells(g, cx, cy, r, color, fade = 0) {
  for (let gy = Math.floor(cy - r - 1); gy <= cy + r + 1; gy++) {
    for (let gx = Math.floor(cx - r - 1); gx <= cx + r + 1; gx++) {
      const dist = Math.hypot(gx + 0.5 - cx, gy + 0.5 - cy);
      if (dist > r) continue;

      const level = levelAt(gx + 64, gy + 64);
      if (dist > r - 1.2 && level > (r - dist) / 1.2) continue;
      if (fade > 0 && level < fade) continue;

      g.fillStyle(color, 1);
      g.fillRect(gx * CELL, gy * CELL, CELL, CELL);
    }
  }
}

// Sangre pixel art: gotas rojas de 4 px que saltan, caen y se quedan en el suelo.
import { CELL, GRAVITY, COLS, ROWS } from '../config.js';

const COLORS = [0xc62828, 0xe23b3b, 0x9e1c1c];
const FLIGHT_MS = 2200;
const rand = (min, max) => min + Math.random() * (max - min);

export function bloodFx(scene, x, y, damage = 10, lethal = false) {
  const drops = [];
  const count = lethal
    ? Math.min(22, 12 + Math.round(damage / 8))
    : Math.min(10, 3 + Math.round(damage / 8));
  for (let i = 0; i < count; i++) {
    drops.push({
      x: x + rand(-8, 8),
      y: y + rand(-10, 4),
      vx: rand(-110, 110),
      vy: -rand(90, 240),
      delay: rand(0, 70),
      color: COLORS[i % COLORS.length],
    });
  }
  spawnDrops(scene, drops);
}

// Explosión de zombie: muchos píxeles rojos salen disparados y quedan por el suelo.
export function redBurst(scene, x, y) {
  const drops = [];
  for (let i = 0; i < 44; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(60, 340);
    drops.push({
      x: x + rand(-6, 6),
      y: y + rand(-12, 12),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - rand(30, 140),
      delay: rand(0, 50),
      color: COLORS[i % COLORS.length],
    });
  }
  spawnDrops(scene, drops);
}

function spawnDrops(scene, drops) {
  const g = scene.add.graphics().setDepth(6);
  const state = { t: 0 };
  drawFrame(scene, g, drops, 0);
  scene.tweens.add({
    targets: state,
    t: 1,
    duration: FLIGHT_MS,
    ease: 'Linear',
    onUpdate: () => drawFrame(scene, g, drops, state.t * FLIGHT_MS),
    onComplete: () => {
      drawFrame(scene, g, drops, FLIGHT_MS);
      g.destroy();
    },
  });
}

function drawFrame(scene, g, drops, ms) {
  g.clear();
  const terrain = scene.terrain;
  for (const drop of drops) {
    if (drop.done) continue;
    const elapsed = ms - drop.delay;
    if (elapsed <= 0) continue;

    const s = elapsed / 1000;
    const px = drop.x + drop.vx * s;
    const py = drop.y + drop.vy * s + 0.5 * GRAVITY * s * s;
    if (px < 0 || px >= COLS * CELL || py >= ROWS * CELL) {
      drop.done = true;
      continue;
    }

    const surface = terrain?.surfaceY(px);
    if (surface !== null && surface !== undefined && py >= surface) {
      terrain.addStain(Math.floor(px / CELL), surface / CELL, drop.color);
      drop.done = true;
      continue;
    }

    const gx = Math.floor(px / CELL);
    const gy = Math.floor(py / CELL);
    g.fillStyle(drop.color, 1);
    g.fillRect(gx * CELL, gy * CELL, CELL, CELL);
  }
}

// Escombros pixel art del impacto: celdas de 4 px que saltan y se disuelven tramadas.
import { CELL, COLS, GRAVITY, COLORS, ROWS } from '../config.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const levelAt = (gx, gy) => (BAYER[(gy & 3) * 4 + (gx & 3)] + 0.5) / 16;
const ROCK_DEPTH = ROWS * 0.62;
const rand = (min, max) => min + Math.random() * (max - min);

export function debrisFx(scene, terrain, x, columns, tops) {
  const chunks = makeChunks(terrain, x, columns, tops);
  if (!chunks.length) return;

  const duration = Math.max(...chunks.map((chunk) => chunk.delay + chunk.life));
  const g = scene.add.graphics().setDepth(3);
  const state = { t: 0 };

  drawFrame(g, chunks, 0);
  scene.tweens.add({
    targets: state,
    t: 1,
    duration,
    ease: 'Linear',
    onUpdate: () => drawFrame(g, chunks, state.t),
    onComplete: () => g.destroy(),
  });
}

// Un bloque por columna afectada, lanzado desde el borde que tenía el terreno.
function makeChunks(terrain, x, columns, tops) {
  const chunks = [];

  columns.forEach((col, i) => {
    const topRow = tops[i];
    if (!Number.isFinite(topRow) || topRow >= ROWS) return;

    const dir = Math.sign(col * CELL - x) || (Math.random() < 0.5 ? -1 : 1);
    chunks.push({
      x: col * CELL + rand(0, CELL),
      y: topRow * CELL + rand(0, CELL),
      vx: dir * rand(90, 240) + rand(-30, 30),
      vy: -rand(260, 520),
      delay: Math.random() * 80,
      life: rand(650, 1050),
      size: Math.random() < 0.5 ? 1 : 2,
      color: chunkColor(terrain, col, topRow),
    });
  });

  return chunks;
}

function chunkColor(terrain, col, topRow) {
  const roll = Math.random();
  if (terrain.originalTop[col] === topRow) {
    if (roll < 0.55) return COLORS.grass;
    if (roll < 0.75) return COLORS.grassDark;
    return COLORS.dirt;
  }
  if (topRow > ROCK_DEPTH) return roll < 0.5 ? COLORS.rock : COLORS.dirt;
  if (roll < 0.45) return COLORS.char;
  return roll < 0.8 ? COLORS.dirt : COLORS.rock;
}

function drawFrame(g, chunks, t) {
  g.clear();

  for (const chunk of chunks) {
    const elapsed = t * (chunk.delay + chunk.life) - chunk.delay;
    if (elapsed <= 0 || elapsed >= chunk.life) continue;

    const s = elapsed / 1000;
    const px = chunk.x + chunk.vx * s;
    const py = chunk.y + chunk.vy * s + 0.5 * GRAVITY * s * s;
    if (px < 0 || px > COLS * CELL || py > ROWS * CELL) continue;

    const gx = Math.round(px / CELL);
    const gy = Math.round(py / CELL);
    const fade = Math.max(0, (elapsed - chunk.life * 0.55) / (chunk.life * 0.45));
    if (fade > 0 && levelAt(gx, gy) < fade) continue;

    const size = chunk.size * CELL;
    g.fillStyle(chunk.color, 1);
    g.fillRect(gx * CELL, gy * CELL, size, size);
  }
}

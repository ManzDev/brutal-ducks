// Cremación: llamarada, pato carbonizado y huesitos que caen esparcidos al suelo.
import { GRAVITY, H } from '../config.js';

const CELL = 4;
const CHARRED = [
  '.BBBB.',
  '.BCCK.',
  '.CCCOO',
  'CDDC..',
  'CCCC..',
  '.O.O..',
];
const BONES = [
  '..GGG.',
  '.GGKG.',
  '.GGGOO',
  'G.G.G.',
  '.GGG..',
  '.G.G..',
];
const CHARRED_COLORS = { C: 0x242424, D: 0x3d3d3d, K: 0x101010, O: 0x7a4a24 };
const BONE_COLORS = { G: 0xc9c2b0, K: 0x1b1b1b, O: 0x8a4a22 };
const EMBERS = [[2, 2], [3, 1], [4, 3]];
const BREAK_MS = 1100;
const DURATION_MS = 2400;

// Trozos de huesos: cráneo, costillas y patas.
const CHUNKS = [
  {
    vx: -25,
    vy: -190,
    cells: [[0, 2], [0, 3], [0, 4], [1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5]],
  },
  { vx: 15, vy: -230, cells: [[3, 0], [3, 2], [3, 4]] },
  { vx: 55, vy: -150, cells: [[4, 1], [4, 2], [4, 3], [5, 1], [5, 3]] },
];

export function burnFx(scene, x, y, bandana) {
  const g = scene.add.graphics().setDepth(6);
  const cx = Math.round(x / CELL) * CELL;
  const cy = Math.round(y / CELL) * CELL;
  const burnt = darken(bandana, 0.45);
  const chunks = CHUNKS.map((chunk) => ({
    ...chunk,
    placed: false,
    cells: chunk.cells.map(([row, col]) => ({
      x: cx - 12 + col * CELL,
      y: cy - 12 + row * CELL,
      color: BONE_COLORS[BONES[row][col]],
    })),
  }));
  const state = { ms: 0 };

  drawBurn(g, cx, cy, burnt, 0, chunks, scene);
  scene.tweens.add({
    targets: state,
    ms: DURATION_MS,
    duration: DURATION_MS,
    ease: 'Linear',
    onUpdate: () => drawBurn(g, cx, cy, burnt, state.ms, chunks, scene),
    onComplete: () => g.destroy(),
  });
}

function drawBurn(g, cx, cy, burntBandana, ms, chunks, scene) {
  g.clear();
  if (ms < 700) {
    drawMap(g, CHARRED, cx, cy, CHARRED_COLORS, burntBandana);
    if (flameEnvelope(ms) > 0.2) drawEmbers(g, cx, cy, ms);
  } else if (ms < BREAK_MS) {
    drawMap(g, BONES, cx, cy, BONE_COLORS, burntBandana);
  } else {
    drawFallingBones(g, cx, ms, chunks, scene.terrain);
  }
  drawFlames(g, cx, cy, ms);
}

function drawEmbers(g, cx, cy, ms) {
  const x0 = cx - 12;
  const y0 = cy - 12;
  const phase = Math.floor(ms / 42);
  for (let i = 0; i < EMBERS.length; i++) {
    if ((phase + i) % 3 === 0) continue;
    const [row, col] = EMBERS[i];
    g.fillStyle(i % 2 ? 0xff8a2a : 0xffd24a, 1);
    g.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
  }
}

function drawFallingBones(g, cx, ms, chunks, terrain) {
  const s = (ms - BREAK_MS) / 1000;
  for (const chunk of chunks) {
    if (chunk.placed) continue;
    const sx = Math.round((chunk.vx * s) / CELL) * CELL;
    const sy = Math.round((chunk.vy * s + 0.5 * GRAVITY * s * s) / CELL) * CELL;
    const surface = terrain?.surfaceY(cx + sx);
    let bottom = -Infinity;
    for (const cell of chunk.cells) bottom = Math.max(bottom, cell.y + sy + CELL);

    if (surface === null || surface === undefined) {
      if (bottom > H + 40) chunk.placed = true;
    } else if (bottom >= surface) {
      chunk.placed = true;
      landChunk(terrain, chunk, sx, sy);
      continue;
    }
    if (chunk.placed) continue;
    for (const cell of chunk.cells) {
      g.fillStyle(cell.color, 1);
      g.fillRect(cell.x + sx, cell.y + sy, CELL, CELL);
    }
  }
}

function landChunk(terrain, chunk, sx, sy) {
  if (!terrain?.addStain) return;
  for (const cell of chunk.cells) {
    const px = cell.x + sx + CELL / 2;
    const surface = terrain.surfaceY(px);
    if (surface === null) continue;
    terrain.addStain(Math.floor(px / CELL), surface / CELL, cell.color);
  }
}

function drawFlames(g, cx, cy, ms) {
  const env = flameEnvelope(ms);
  if (env <= 0) return;
  const t = ms / 1000;
  const baseY = cy + 16;
  for (let col = -4; col <= 4; col++) {
    const center = 1 - Math.abs(col) / 6;
    const wobble = Math.sin(t * 43 + col * 1.7) * 1.1 + Math.sin(t * 27 + col * 3.1) * 0.6;
    const h = Math.max(0, Math.round(env * (1.5 + center * 4.2 + wobble)));
    for (let i = 0; i < h; i++) {
      const color = i === 0 ? 0xfff3b0 : i < 2 ? 0xffd24a : i < h - 1 ? 0xff8a2a : 0xd93425;
      g.fillStyle(color, 1);
      g.fillRect(cx + col * CELL, baseY - (i + 1) * CELL, CELL, CELL);
    }
  }
}

function flameEnvelope(ms) {
  if (ms < 150) return ms / 150;
  if (ms > 950) return Math.max(0, 1 - (ms - 950) / 300);
  return 1;
}

function drawMap(g, map, cx, cy, colors, bandana) {
  const rows = map.length;
  const cols = map[0].length;
  const x0 = cx - (cols * CELL) / 2;
  const y0 = cy - (rows * CELL) / 2;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = map[row][col];
      if (key === '.') continue;
      g.fillStyle(key === 'B' ? bandana : colors[key], 1);
      g.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
    }
  }
}

function darken(color, factor) {
  const r = Math.round(((color >> 16) & 255) * factor);
  const g = Math.round(((color >> 8) & 255) * factor);
  const b = Math.round((color & 255) * factor);
  return (r << 16) | (g << 8) | b;
}

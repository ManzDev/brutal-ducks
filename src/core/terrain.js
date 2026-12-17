// Terreno destructible basado en una rejilla de celdas y altura por columna.
import { COLS, ROWS, CELL, COLORS } from '../config.js';
import { generateHeightmap } from './terrainGenerator.js';

// Matriz de Bayer 4x4 para la transición tramada entre tierra y roca.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const BAND = 8;

export class Terrain {
  constructor(scene) {
    this.scene = scene;
    this.grid = new Uint8Array(COLS * ROWS);
    this.stains = new Map();
    this.graphics = scene.add.graphics().setDepth(2);
  }

  generate() {
    const heights = generateHeightmap();
    this.grid.fill(0);
    this.originalTop = new Uint16Array(COLS);
    for (let c = 0; c < COLS; c++) {
      const top = Math.floor(heights[c] / CELL);
      this.originalTop[c] = top;
      for (let r = top; r < ROWS; r++) this.grid[r * COLS + c] = 1;
    }
    this.draw();
  }

  solid(col, row) {
    return (
      col >= 0 &&
      col < COLS &&
      row >= 0 &&
      row < ROWS &&
      this.grid[row * COLS + col] === 1
    );
  }

  solidAt(x, y) {
    return this.solid(Math.floor(x / CELL), Math.floor(y / CELL));
  }

  surfaceY(x) {
    const col = Math.floor(x / CELL);
    if (col < 0 || col >= COLS) return null;
    for (let row = 0; row < ROWS; row++) {
      if (this.grid[row * COLS + col]) return row * CELL;
    }
    return null;
  }

  destroyCircle(cx, cy, radius) {
    const c0 = Math.max(0, Math.floor((cx - radius) / CELL));
    const c1 = Math.min(COLS - 1, Math.floor((cx + radius) / CELL));
    const r0 = Math.max(0, Math.floor((cy - radius) / CELL));
    const r1 = Math.min(ROWS - 1, Math.floor((cy + radius) / CELL));
    const rr = radius * radius;
    const columns = [];
    const tops = [];

    for (let c = c0; c <= c1; c++) {
      let before = -1;
      while (before < ROWS - 1 && !this.grid[(before + 1) * COLS + c]) before++;

      let touched = false;
      for (let r = r0; r <= r1; r++) {
        const dx = (c + 0.5) * CELL - cx;
        const dy = (r + 0.5) * CELL - cy;
        if (dx * dx + dy * dy <= rr && this.grid[r * COLS + c]) {
          this.grid[r * COLS + c] = 0;
          touched = true;
        }
      }
      if (touched) {
        columns.push(c);
        tops.push(before + 1);
      }
    }

    this.normalize(c0, c1);
    this.draw();
    return { columns, tops };
  }

  // Mantiene el terreno como un heightmap: todo lo que cuelga bajo una oquedad se derrumba.
  normalize(c0, c1) {
    for (let c = c0; c <= c1; c++) {
      let top = 0;
      while (top < ROWS && !this.grid[top * COLS + c]) top++;
      if (top >= ROWS) continue;
      for (let r = top + 1; r < ROWS; r++) this.grid[r * COLS + c] = 1;
    }
  }

  draw() {
    this.graphics.clear();
    const rockRow = Math.floor(ROWS * 0.62);

    for (let c = 0; c < COLS; c++) {
      let r = 0;
      while (r < ROWS) {
        if (!this.grid[r * COLS + c]) {
          r++;
          continue;
        }
        const start = r;
        while (r < ROWS && this.grid[r * COLS + c]) r++;
        this.drawColumn(c, start, r, rockRow);
      }
    }
    this.drawStains();
  }

  // Manchas permanentes de sangre en la celda superior del terreno.
  addStain(col, row, color) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    const key = `${col},${row}`;
    if (this.stains.has(key)) return;
    this.stains.set(key, { col, row, color });
    this.graphics.fillStyle(color, 1);
    this.graphics.fillRect(col * CELL, row * CELL, CELL, CELL);
  }

  drawStains() {
    for (const [key, stain] of this.stains) {
      const surface = this.surfaceY(stain.col * CELL + CELL / 2);
      if (surface === null || surface / CELL !== stain.row) {
        this.stains.delete(key);
        continue;
      }
      this.graphics.fillStyle(stain.color, 1);
      this.graphics.fillRect(stain.col * CELL, stain.row * CELL, CELL, CELL);
    }
  }

  drawColumn(c, start, end, rockRow) {
    const g = this.graphics;
    const x = c * CELL;
    const y = start * CELL;
    const h = (end - start) * CELL;

    g.fillStyle(COLORS.dirt, 1);
    g.fillRect(x, y, CELL, h);

    const rockSolid = Math.max(start, rockRow + BAND);
    if (rockSolid < end) {
      g.fillStyle(COLORS.rock, 1);
      g.fillRect(x, rockSolid * CELL, CELL, (end - rockSolid) * CELL);
    }

    const from = Math.max(start, rockRow - BAND);
    const to = Math.min(end, rockRow + BAND);
    g.fillStyle(COLORS.rock, 1);
    for (let row = from; row < to; row++) {
      const level = (BAYER[(row & 3) * 4 + (c & 3)] + 0.5) / 16;
      const t = (row - (rockRow - BAND)) / (BAND * 2 - 1);
      if (t > level) g.fillRect(x, row * CELL, CELL, CELL);
    }

    if (start === this.originalTop[c]) {
      const grassH = Math.min(h, CELL * 3);
      g.fillStyle(COLORS.grass, 1);
      g.fillRect(x, y, CELL, grassH);

      // Borde tramado: verde oscuro y briznas que se mezclan con la tierra.
      for (let i = 0; i < 3; i++) {
        const row = start + 2 + i;
        if (row >= end) break;
        const level = (BAYER[(row & 3) * 4 + (c & 3)] + 0.5) / 16;
        const density = i === 0 ? 0.78 : i === 1 ? 0.38 : 0.16;
        if (level < density) {
          g.fillStyle(COLORS.grassDark, 1);
          g.fillRect(x, row * CELL, CELL, CELL);
        }
      }
    } else {
      // Terreno excavado: borde quemado, sin hierba nueva.
      const charH = Math.min(h, CELL * 2);
      g.fillStyle(COLORS.char, 1);
      g.fillRect(x, y, CELL, charH);
    }
  }
}

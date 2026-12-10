// Terreno destructible basado en una rejilla de celdas y altura por columna.
import { COLS, ROWS, CELL, COLORS } from './config.js';
import { generateHeightmap } from './terrainGenerator.js';

export class Terrain {
  constructor(scene) {
    this.scene = scene;
    this.grid = new Uint8Array(COLS * ROWS);
    this.graphics = scene.add.graphics().setDepth(2);
  }

  generate() {
    const heights = generateHeightmap();
    this.grid.fill(0);
    for (let c = 0; c < COLS; c++) {
      const top = Math.floor(heights[c] / CELL);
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

    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        const dx = (c + 0.5) * CELL - cx;
        const dy = (r + 0.5) * CELL - cy;
        if (dx * dx + dy * dy <= rr) this.grid[r * COLS + c] = 0;
      }
    }

    this.normalize(c0, c1);
    this.draw();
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
    const g = this.graphics;
    g.clear();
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

        const x = c * CELL;
        const y = start * CELL;
        const h = (r - start) * CELL;

        g.fillStyle(COLORS.dirt, 1);
        g.fillRect(x, y, CELL, h);

        const rockStart = Math.max(start, rockRow);
        if (rockStart < r) {
          g.fillStyle(COLORS.rock, 1);
          g.fillRect(x, rockStart * CELL, CELL, (r - rockStart) * CELL);
        }

        const grassH = Math.min(h, CELL * 3);
        g.fillStyle(COLORS.grass, 1);
        g.fillRect(x, y, CELL, grassH);
        g.fillStyle(COLORS.grassDark, 1);
        g.fillRect(x, y + grassH - CELL, CELL, CELL);
      }
    }
  }
}

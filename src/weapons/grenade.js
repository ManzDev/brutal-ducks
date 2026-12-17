// Granada básica: se lanza, rebota en el terreno y explota al agotarse la mecha.
import { GRAVITY } from '../config.js';

const SUBSTEP_MS = 1000 / 240;
const RESTITUTION = 0.35;
const BOUNCE_FRICTION = 0.55;
const CELL = 4;
const BODY = [
  '..S..',
  '.KKK.',
  'KGGGK',
  'KGLGK',
  'KGGDK',
  '.KDK.',
];
const PALETTES = {
  green: {
    K: 0x1f2a1f,
    G: 0x4f9a4a,
    L: 0x8ed36a,
    D: 0x2f6b34,
    S: 0xd9b25f,
  },
  red: {
    K: 0x2b1a1b,
    G: 0xc84a42,
    L: 0xf27c63,
    D: 0x8e2f2a,
    S: 0xd9b25f,
  },
};

export class Grenade {
  constructor(scene, terrain, x, y, vx, vy, fuse, onExplode, variant = 'green') {
    this.scene = scene;
    this.terrain = terrain;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.fuse = fuse;
    this.age = 0;
    this.dead = false;
    this.onExplode = onExplode;
    this.palette = PALETTES[variant] ?? PALETTES.green;
    this.body = scene.add.graphics().setDepth(10);
    this.draw();
    this.sync();
  }

  update(delta) {
    if (this.dead) return;
    let remaining = Math.min(delta, 60);

    while (remaining > 0 && !this.dead) {
      const dt = Math.min(SUBSTEP_MS, remaining) / 1000;
      remaining -= SUBSTEP_MS;
      this.age += dt;
      if (this.age >= this.fuse) {
        this.explode();
        break;
      }
      this.vy += GRAVITY * dt;
      this.move(dt);
    }

    if (this.dead) return;
    this.draw();
    this.sync();
  }

  move(dt) {
    const terrain = this.terrain;
    let nx = this.x + this.vx * dt;
    const ny = this.y + this.vy * dt;

    if (terrain.solidAt(nx, this.y)) {
      this.vx = -this.vx * RESTITUTION;
      nx = this.x;
    }

    if (terrain.solidAt(nx, ny)) {
      if (Math.abs(this.vy) > 60) {
        this.vy = -this.vy * RESTITUTION;
        this.vx *= BOUNCE_FRICTION;
      } else {
        this.vy = 0;
        this.vx *= 0.995;
      }
      this.x = nx;
      return;
    }

    this.x = nx;
    this.y = ny;
  }

  draw() {
    const g = this.body;
    const rows = BODY.length;
    const cols = BODY[0].length;
    const x0 = -(cols * CELL) / 2;
    const y0 = -(rows * CELL) / 2;
    g.clear();

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const key = BODY[row][col];
        if (key === '.') continue;
        g.fillStyle(this.palette[key], 1);
        g.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
      }
    }

    // Chispa parpadeante en la mecha.
    if (Math.floor(this.age * 16) % 2 === 0) {
      g.fillStyle(0xffe066, 1);
      g.fillRect(x0 + 2 * CELL, y0 - CELL, CELL, CELL);
    }
  }

  sync() {
    this.body.setPosition(
      Math.round(this.x / CELL) * CELL,
      Math.round(this.y / CELL) * CELL,
    );
  }

  explode() {
    if (this.dead) return;
    this.dead = true;
    const { x, y } = this;
    this.body.destroy();
    this.onExplode(x, y);
  }
}

// Fragmentos de la granada de fragmentación: salen despedidos, rebotan y explotan.
import { GRAVITY } from '../config.js';

const SUBSTEP_MS = 1000 / 240;
const RESTITUTION = 0.35;
const CELL = 4;
const SHARD = [
  '.K.',
  'KRK',
  '.K.',
];
const COLORS = {
  K: 0x3a1414,
  R: 0xff5a3c,
};

class Fragment {
  constructor(scene, terrain, x, y, vx, vy, fuse, onExplode) {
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

    if (!this.dead) this.sync();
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
      if (Math.abs(this.vy) > 50) this.vy = -this.vy * RESTITUTION;
      else this.vy = 0;
      this.vx *= 0.8;
      this.x = nx;
      return;
    }

    this.x = nx;
    this.y = ny;
  }

  draw() {
    const g = this.body;
    const rows = SHARD.length;
    const cols = SHARD[0].length;
    const x0 = -(cols * CELL) / 2;
    const y0 = -(rows * CELL) / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const key = SHARD[row][col];
        if (key === '.') continue;
        g.fillStyle(COLORS[key], 1);
        g.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
      }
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

// Lanza los fragmentos en abanico hacia arriba y los lados.
export function spawnFragments(scene, terrain, x, y, config, onExplode) {
  const count = config.count ?? 6;
  const start = -Math.PI + Math.PI / (count * 2);
  const fragments = [];

  for (let i = 0; i < count; i++) {
    const angle = start + (i / count) * Math.PI + (Math.random() - 0.5) * 0.25;
    const speed = config.minSpeed + Math.random() * (config.maxSpeed - config.minSpeed);
    fragments.push(
      new Fragment(
        scene,
        terrain,
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        config.fuse,
        onExplode,
      ),
    );
  }

  return fragments;
}

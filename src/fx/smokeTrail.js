// Estela de humo pixel art: celdas de 4 px que ascienden y se disipan tramadas.
const CELL = 4;
const MAX_PARTICLES = 300;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const COLORS = [0xc4c4c4, 0xa0a0a0, 0x7e7e7e, 0x626262];
const levelAt = (gx, gy) => (BAYER[(gy & 3) * 4 + (gx & 3)] + 0.5) / 16;
const rand = (min, max) => min + Math.random() * (max - min);

export class SmokeTrail {
  constructor(scene) {
    this.particles = [];
    this.graphics = scene.add.graphics().setDepth(9);
  }

  add(x, y) {
    for (let i = 0; i < 2; i++) {
      if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
      this.particles.push({
        x: x + rand(-3, 3),
        y: y + rand(-3, 3),
        vx: rand(-14, 14),
        vy: rand(-24, -8),
        age: 0,
        life: rand(550, 1050),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }
  }

  update(delta) {
    const dt = Math.min(delta, 60) / 1000;
    let alive = false;

    for (const p of this.particles) {
      p.age += dt * 1000;
      if (p.age >= p.life) continue;
      alive = true;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.98;
      p.vy *= 0.98;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);

    const g = this.graphics;
    g.clear();
    if (!alive) return;

    for (const p of this.particles) {
      const t = p.age / p.life;
      const gx = Math.floor(p.x / CELL);
      const gy = Math.floor(p.y / CELL);
      const fade = Math.max(0, (t - 0.35) / 0.65);
      if (fade > 0 && levelAt(gx, gy) < fade) continue;
      g.fillStyle(p.color, 0.85 - t * 0.4);
      g.fillRect(gx * CELL, gy * CELL, CELL, CELL);
    }
  }
}

// Proyectil balístico con paso fino para no atravesar el terreno.
import { W, H, PLAYER, WEAPON } from './config.js';

const SUBSTEP_MS = 1000 / 240;

export class Projectile {
  constructor(scene, terrain, players, owner, x, y, vx, vy, onHit) {
    this.scene = scene;
    this.terrain = terrain;
    this.players = players;
    this.owner = owner;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.age = 0;
    this.dead = false;
    this.onHit = onHit;
    this.points = [];

    this.body = scene.add.circle(x, y, 4, 0xfff3c4).setDepth(10);
    this.trail = scene.add.graphics().setDepth(9);
  }

  update(delta) {
    if (this.dead) return;
    let remaining = Math.min(delta, 60);

    while (remaining > 0 && !this.dead) {
      const dt = Math.min(SUBSTEP_MS, remaining) / 1000;
      remaining -= SUBSTEP_MS;

      this.vy += WEAPON.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.age += dt;
      this.addTrailPoint();

      const outside = this.x < 0 || this.x > W || this.y > H;
      const hitPlayer = this.players.some(
        (p) =>
          p.alive &&
          p !== this.owner &&
          Math.hypot(p.x - this.x, p.y - this.y) < PLAYER.height / 2 + 4,
      );
      if (outside || hitPlayer || this.terrain.solidAt(this.x, this.y) || this.age > 10) {
        this.explodeAt();
      }
    }

    if (this.dead) return;
    this.body.setPosition(this.x, this.y);
    this.drawTrail();
  }

  addTrailPoint() {
    this.points.push({ x: this.x, y: this.y });
    if (this.points.length > 70) this.points.shift();
  }

  drawTrail() {
    const g = this.trail;
    g.clear();
    for (let i = 0; i < this.points.length; i++) {
      const alpha = (i / this.points.length) * 0.6;
      const p = this.points[i];
      g.fillStyle(0xffd27a, alpha);
      g.fillCircle(p.x, p.y, 1.6 + alpha * 2);
    }
  }

  explodeAt() {
    this.dead = true;
    this.body.destroy();
    this.trail.destroy();
    this.onHit(this.x, this.y);
  }
}

// Proyectil balístico pixel art con paso fino para no atravesar el terreno.
import { W, H, PLAYER, WEAPON } from '../config.js';

const SUBSTEP_MS = 1000 / 240;
const CELL = 4;
const SHELL = [
  [0, 1, 1, 0],
  [1, 1, 1, 1],
  [1, 1, 1, 1],
  [0, 1, 1, 0],
];

export class Projectile {
  constructor(scene, terrain, players, owner, x, y, vx, vy, onHit, onMiss = () => {}) {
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
    this.onMiss = onMiss;
    this.smokeMeter = 0;
    this.lastSmokeX = x;
    this.lastSmokeY = y;

    this.body = scene.add.graphics().setDepth(10);
    this.drawShell();
    this.body.setPosition(Math.round(x / CELL) * CELL, Math.round(y / CELL) * CELL);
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
      this.emitSmoke();

      const hitPlayer = this.players.some(
        (p) =>
          p.alive &&
          p !== this.owner &&
          Math.hypot(p.x - this.x, p.y - this.y) < PLAYER.height / 2 + 4,
      );
      if (hitPlayer || this.terrain.solidAt(this.x, this.y) || this.age > 10) {
        this.explodeAt();
      } else if (this.x < 0 || this.x > W || this.y > H) {
        this.leaveScreen();
      }
      // Por arriba puede volver a entrar y no suena.
    }

    if (this.dead) return;
    this.body.setPosition(Math.round(this.x / CELL) * CELL, Math.round(this.y / CELL) * CELL);
  }

  // Bomba de 4x4 bloques de 4 px con borde oscuro y brillo.
  drawShell() {
    const g = this.body;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (!SHELL[row][col]) continue;
        const edge = row === 0 || row === 3 || col === 0 || col === 3;
        const color = edge ? 0x2f2418 : row === 1 && col === 1 ? 0xfff6c4 : 0xffc04a;
        g.fillStyle(color, 1);
        g.fillRect((col - 2) * CELL, (row - 2) * CELL, CELL, CELL);
      }
    }
  }

  // Suelta humo cada 12 px recorridos para dejar una estela continua.
  emitSmoke() {
    this.smokeMeter += Math.hypot(this.x - this.lastSmokeX, this.y - this.lastSmokeY);
    this.lastSmokeX = this.x;
    this.lastSmokeY = this.y;
    if (this.smokeMeter < 12) return;
    this.smokeMeter = 0;
    this.scene.smokeTrail?.add(this.x, this.y);
  }

  leaveScreen() {
    this.dead = true;
    this.scene.sfx?.away();
    this.body.destroy();
    this.onMiss();
  }

  explodeAt() {
    this.dead = true;
    this.body.destroy();
    this.onHit(this.x, this.y);
  }
}

// Gallina: camina por el terreno, salta con espacio, cacarea y explota a los 8 s.
import { GRAVITY, H, PLAYER, W } from '../config.js';
import { getWeaponSprite } from './weaponSprites.js';

const SUBSTEP_MS = 1000 / 240;
const CELL = 4;
const { map: BODY, palette: COLORS } = getWeaponSprite('chicken');
export const CHICKEN_HALF_W = (BODY[0].length * CELL) / 2;
export const CHICKEN_HALF_H = (BODY.length * CELL) / 2;

const STEP_UP = 12;
const STEP_DOWN = 16;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function spawnChicken(scene, terrain, players, attacker, weapon, onExplode, onCluck) {
  const offset = PLAYER.width / 2 + CHICKEN_HALF_W + 4;
  const x = clamp(attacker.x + attacker.facing * offset, CHICKEN_HALF_W, W - CHICKEN_HALF_W);
  const surface = terrain.surfaceY(x);
  const y = surface !== null ? surface - CHICKEN_HALF_H : attacker.y;
  return new Chicken(scene, terrain, players, x, y, attacker.facing, weapon, onExplode, onCluck);
}

export class Chicken {
  constructor(scene, terrain, players, x, y, direction, weapon, onExplode, onCluck) {
    this.scene = scene;
    this.terrain = terrain;
    this.players = players;
    this.x = x;
    this.y = y;
    this.direction = direction >= 0 ? 1 : -1;
    this.drawnDirection = 0;
    this.speed = weapon.speed;
    this.hopVelocity = weapon.hop;
    this.timeout = weapon.timeout;
    this.doublePressMs = weapon.doublePressMs;
    this.cluckMin = weapon.cluckMin;
    this.cluckMax = weapon.cluckMax;
    this.age = 0;
    this.vy = 0;
    this.grounded = true;
    this.dead = false;
    this.onExplode = onExplode;
    this.onCluck = onCluck;
    this.nextCluck = this.nextCluckAt();
    this.body = scene.add.graphics().setDepth(10);
    this.draw();
    this.sync();
  }

  nextCluckAt() {
    return this.age + this.cluckMin + Math.random() * (this.cluckMax - this.cluckMin);
  }

  remaining() {
    return Math.max(0, this.timeout - this.age);
  }

  offscreen() {
    return this.y - CHICKEN_HALF_H > H;
  }

  hop() {
    if (this.dead || !this.grounded) return;
    this.vy = -this.hopVelocity;
    this.grounded = false;
  }

  update(delta) {
    if (this.dead) return;
    let remaining = Math.min(delta, 60);

    while (remaining > 0 && !this.dead) {
      const dt = Math.min(SUBSTEP_MS, remaining) / 1000;
      remaining -= SUBSTEP_MS;
      this.age += dt;

      if (this.age >= this.timeout) {
        this.explode();
        break;
      }
      if (this.age >= this.nextCluck) {
        this.nextCluck = this.nextCluckAt();
        this.onCluck?.();
      }

      if (this.grounded) this.walk(dt);
      else this.fall(dt);
    }

    if (!this.dead) this.sync();
  }

  walk(dt) {
    const current = this.terrain.surfaceY(this.x);
    if (current === null) {
      this.grounded = false;
      this.vy = 0;
      return;
    }
    this.y = current - CHICKEN_HALF_H;

    const nx = this.x + this.direction * this.speed * dt;
    if (this.atEdge(nx) || this.blockedByPlayer(nx, this.y)) {
      this.direction *= -1;
      return;
    }

    const front = nx + this.direction * CHICKEN_HALF_W;
    const frontGround = this.terrain.surfaceY(front);
    if (frontGround !== null && current - frontGround > STEP_UP) {
      this.direction *= -1;
      return;
    }

    const ahead = this.terrain.surfaceY(nx);
    if (ahead === null || ahead - current > STEP_DOWN) {
      this.x = nx;
      this.grounded = false;
      this.vy = 0;
      return;
    }
    if (current - ahead > STEP_UP) {
      this.direction *= -1;
      return;
    }

    this.x = nx;
    this.y = ahead - CHICKEN_HALF_H;
  }

  fall(dt) {
    this.vy += GRAVITY * dt;
    const nx = this.x + this.direction * this.speed * dt;
    const ny = this.y + this.vy * dt;

    if (this.atEdge(nx) || this.blockedByPlayer(nx, ny)) {
      this.direction *= -1;
      return;
    }

    const surface = this.terrain.surfaceY(nx);
    if (surface !== null && ny + CHICKEN_HALF_H > surface) {
      const prevBottom = this.y + CHICKEN_HALF_H;
      if (this.vy >= 0 && prevBottom <= surface + 2) {
        this.x = nx;
        this.y = surface - CHICKEN_HALF_H;
        this.vy = 0;
        this.grounded = true;
        return;
      }
      this.direction *= -1;
      return;
    }

    this.x = nx;
    this.y = ny;
  }

  atEdge(nx) {
    return nx - CHICKEN_HALF_W < 0 || nx + CHICKEN_HALF_W > W;
  }

  blockedByPlayer(nx, ny) {
    for (const p of this.players) {
      if (!p.alive) continue;
      if (Math.abs(nx - p.x) >= CHICKEN_HALF_W + PLAYER.width / 2) continue;
      if (Math.abs(ny - p.y) >= CHICKEN_HALF_H + PLAYER.height / 2 - 2) continue;
      return true;
    }
    return false;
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
        g.fillStyle(COLORS[key], 1);
        g.fillRect(x0 + col * CELL, y0 + row * CELL, CELL, CELL);
      }
    }
  }

  sync() {
    if (this.direction !== this.drawnDirection) {
      this.drawnDirection = this.direction;
      this.body.setScale(this.direction, 1);
    }
    this.body.setPosition(
      Math.round(this.x / CELL) * CELL,
      Math.round(this.y / CELL) * CELL,
    );
  }

  remove() {
    if (this.dead) return;
    this.dead = true;
    this.body.destroy();
  }

  explode() {
    if (this.dead) return;
    this.dead = true;
    const { x, y } = this;
    this.body.destroy();
    this.onExplode(x, y);
  }
}

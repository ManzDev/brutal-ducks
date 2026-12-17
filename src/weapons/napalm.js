// Napalm: avión que bombardea la zona elegida y deja fuego que consume y daña.
import { GRAVITY, H, W } from '../config.js';
import { zombieDamage } from '../duck/zombie.js';
import { drawNapalmFire } from '../fx/napalmFire.js';

const CELL = 4;
const SUBSTEP_MS = 1000 / 240;
const BOMB_HALF_H = 10;
const TAU = Math.PI * 2;

const PLANE = [
  '.....KKKK.....',
  '....KLLLLK....',
  'KKKKGGGGGGKKKK',
  'KGGGGGGWWGGGGK',
  '.KKKGGGGGGKKK.',
  '.....KKKK.....',
];
const PLANE_COLORS = { K: 0x242424, G: 0x5c6e57, L: 0xa8b58c, W: 0x8bd4e8 };
const BOMB = ['.K.', 'KYK', 'KYK', 'KRK', '.K.'];
const BOMB_COLORS = { K: 0x242424, Y: 0xd9c24a, R: 0xe0483e };

export function zoneBounds(index, zones) {
  const width = W / zones;
  return { index, left: index * width, right: (index + 1) * width, center: (index + 0.5) * width };
}

export class NapalmStrike {
  constructor(scene, terrain, players, zoneIndex, weapon, attacker, callbacks) {
    this.scene = scene;
    this.terrain = terrain;
    this.players = players;
    this.weapon = weapon;
    this.attacker = attacker;
    this.onBombImpact = callbacks.onBombImpact;
    this.onFireDamage = callbacks.onFireDamage;
    this.onDone = callbacks.onDone;

    this.zone = zoneBounds(zoneIndex, weapon.zones);
    this.direction = this.zone.center < W / 2 ? 1 : -1;
    this.planeX = this.direction > 0 ? -60 : W + 60;
    this.planeY = weapon.planeY;
    this.exitX = this.direction > 0 ? this.zone.right + 120 : this.zone.left - 120;
    this.planeDone = false;

    const pad = 14;
    const low = this.zone.left + pad;
    const high = this.zone.right - pad;
    this.slots = [];
    for (let i = 0; i < weapon.bombCount; i++) {
      const t = weapon.bombCount === 1 ? 0.5 : i / (weapon.bombCount - 1);
      const jitter = (Math.random() * 2 - 1) * 4;
      this.slots.push(Math.min(high, Math.max(low, low + (high - low) * t + jitter)));
    }
    if (this.direction < 0) this.slots.reverse();
    this.nextSlot = 0;

    this.bombs = [];
    this.patches = [];
    this.fireClock = 0;
    this.age = 0;
    this.done = false;
    this.airG = scene.add.graphics().setDepth(11);
    this.fireG = scene.add.graphics().setDepth(6);
  }

  update(delta) {
    if (this.done) return;
    const dt = Math.min(delta, 60) / 1000;
    this.age += dt;

    if (!this.planeDone) this.updatePlane(dt);

    let remaining = Math.min(delta, 60);
    while (remaining > 0 && this.bombs.length) {
      const step = Math.min(SUBSTEP_MS, remaining) / 1000;
      remaining -= SUBSTEP_MS;
      this.updateBombs(step);
    }

    for (const patch of this.patches) patch.remaining -= dt;
    this.patches = this.patches.filter((patch) => patch.remaining > 0);

    if (this.patches.length) {
      this.fireClock += dt;
      while (this.fireClock >= this.weapon.fireTick) {
        this.fireClock -= this.weapon.fireTick;
        this.fireDamage();
      }
    } else {
      this.fireClock = 0;
    }

    if (this.planeDone && !this.bombs.length && !this.patches.length) {
      this.finish();
      return;
    }
    this.render();
  }

  updatePlane(dt) {
    this.planeX += this.direction * this.weapon.planeSpeed * dt;
    while (this.nextSlot < this.slots.length) {
      const target = this.slots[this.nextSlot];
      const reached = this.direction > 0 ? this.planeX >= target : this.planeX <= target;
      if (!reached) break;
      this.bombs.push({ x: target, y: this.planeY + 14, vy: this.weapon.bombFallSpeed });
      this.nextSlot++;
    }
    const out = this.direction > 0 ? this.planeX > this.exitX : this.planeX < this.exitX;
    if (out && this.nextSlot >= this.slots.length) this.planeDone = true;
  }

  updateBombs(step) {
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const bomb = this.bombs[i];
      bomb.vy += GRAVITY * step;
      bomb.y += bomb.vy * step;
      const surface = this.terrain.surfaceY(bomb.x);
      const hit = surface !== null ? bomb.y + BOMB_HALF_H >= surface : bomb.y - BOMB_HALF_H > H;
      if (!hit) continue;
      this.bombs.splice(i, 1);
      if (surface !== null) this.impact(bomb.x, surface);
    }
  }

  impact(x, y) {
    this.onBombImpact?.(x, y);
    const ground = this.terrain.surfaceY(x) ?? y;
    this.patches.push({
      x,
      y: ground,
      radius: this.weapon.fireRadius,
      remaining: this.weapon.fireDuration,
      total: this.weapon.fireDuration,
      seed: Math.random() * TAU,
    });
  }

  fireDamage() {
    const killed = [];
    let damaged = false;
    const damage = zombieDamage(this.attacker, this.weapon.fireDamage);
    for (const player of this.players) {
      if (!player.alive) continue;
      const inFire = this.patches.some(
        (patch) => Math.hypot(player.x - patch.x, player.y - patch.y) <= patch.radius,
      );
      if (!inFire) continue;
      const wasAlive = player.alive;
      player.takeDamage(damage, false, this.attacker);
      if (wasAlive && !player.alive) killed.push(player);
      damaged = true;
    }
    if (damaged) this.onFireDamage?.(killed);
  }

  finish() {
    if (this.done) return;
    this.done = true;
    this.airG.destroy();
    this.fireG.destroy();
    this.onDone?.();
  }

  render() {
    this.airG.clear();
    if (!this.planeDone) {
      drawMap(this.airG, PLANE, PLANE_COLORS, this.planeX, this.planeY, this.direction < 0);
    }
    for (const bomb of this.bombs) {
      drawMap(this.airG, BOMB, BOMB_COLORS, bomb.x, bomb.y, false);
    }
    drawNapalmFire(this.fireG, this.terrain, this.patches, this.age);
  }
}

function drawMap(g, map, palette, cx, cy, flipX) {
  const rows = map.length;
  const cols = map[0].length;
  const x0 = Math.round(cx - (cols * CELL) / 2);
  const y0 = Math.round(cy - (rows * CELL) / 2);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = map[row][col];
      if (key === '.') continue;
      const dx = flipX ? cols - 1 - col : col;
      g.fillStyle(palette[key], 1);
      g.fillRect(x0 + dx * CELL, y0 + row * CELL, CELL, CELL);
    }
  }
}

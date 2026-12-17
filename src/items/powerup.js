// Powerups: caen del cielo al cambiar de turno y se recogen al tocarlos.
import { GRAVITY, H, PLAYER, W, WEAPON } from '../config.js';
import { textStyle, BODY, FONT_BODY } from '../theme.js';
import { limitedWeapons } from '../weapons/weapons.js';
import { drawPowerup, POWERUP_HALF_W, POWERUP_HALF_H } from './powerupSprites.js';

const CELL = 4;
const KINDS = ['weapon', 'bomb', 'medkit'];
const RESTITUTION = 0.35;
const MIN_BOUNCE = 90;

export const POWERUP = {
  dropChance: 0.35,
  gravity: GRAVITY,
  spawnY: -40,
  bombRadius: WEAPON.radius,
  bombDamage: WEAPON.maxDamage,
  heal: 40,
  extra: 25,
  maxHealth: 125,
};

function pickDropX(terrain, random) {
  for (let i = 0; i < 12; i++) {
    const x = 60 + random() * (W - 120);
    if (terrain.surfaceY(x) !== null) return x;
  }
  return null;
}

// Tira el 35% al cambiar de turno; si toca, crea un powerup cayendo.
export function maybeDropPowerup(scene, terrain, players, onPickup, random = Math.random) {
  if (random() >= POWERUP.dropChance) return null;
  const x = pickDropX(terrain, random);
  if (x === null) return null;

  const kind = KINDS[Math.floor(random() * KINDS.length)];
  let weapon = null;
  if (kind === 'weapon') {
    const choices = limitedWeapons();
    if (!choices.length) return null;
    weapon = choices[Math.floor(random() * choices.length)];
  }

  return new Powerup(scene, terrain, players, kind, weapon, x, onPickup);
}

export class Powerup {
  constructor(scene, terrain, players, kind, weapon, x, onPickup) {
    this.scene = scene;
    this.terrain = terrain;
    this.players = players;
    this.kind = kind;
    this.weapon = weapon;
    this.x = x;
    this.y = POWERUP.spawnY;
    this.vy = 0;
    this.dead = false;
    this.onPickup = onPickup;
    this.body = scene.add.graphics().setDepth(6);
    drawPowerup(this.body, kind);
    this.sync();
  }

  update(delta) {
    if (this.dead) return;
    const dt = Math.min(delta, 60) / 1000;

    this.vy += POWERUP.gravity * dt;
    this.y += this.vy * dt;

    const surface = this.terrain.surfaceY(this.x);
    if (surface === null) {
      if (this.y - POWERUP_HALF_H > H) {
        this.remove();
        return;
      }
    } else if (this.y + POWERUP_HALF_H >= surface) {
      this.y = surface - POWERUP_HALF_H;
      if (this.vy > MIN_BOUNCE) {
        this.vy = -this.vy * RESTITUTION;
        this.scene.sfx?.powerup();
      } else {
        this.vy = 0;
      }
    }

    this.sync();
    this.checkPickup();
  }

  checkPickup() {
    for (const player of this.players) {
      if (!player.alive) continue;
      if (Math.abs(player.x - this.x) >= POWERUP_HALF_W + PLAYER.width / 2) continue;
      if (Math.abs(player.y - this.y) >= POWERUP_HALF_H + PLAYER.height / 2) continue;
      this.dead = true;
      this.body.destroy();
      this.onPickup(this, player);
      return;
    }
  }

  sync() {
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
}

export function showPickupText(scene, x, y, message, color = '#ffffff') {
  const tx = Math.max(120, Math.min(W - 120, x));
  const text = scene.add
    .text(tx, y - 26, message, textStyle(BODY, color, '400', FONT_BODY))
    .setOrigin(0.5)
    .setDepth(30);
  scene.tweens.add({
    targets: text,
    y: y - 72,
    alpha: 0,
    duration: 1300,
    ease: 'Quad.easeOut',
    onComplete: () => text.destroy(),
  });
}

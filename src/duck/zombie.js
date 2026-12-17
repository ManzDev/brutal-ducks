// Zombis: un pato muerto puede revivir una sola vez si una explosión le cae cerca.
import { PLAYER } from '../config.js';
import { TOMB_HALF_H } from './corpse.js';
import { redBurst } from '../fx/bloodFx.js';
import { resetKnockback } from './knockback.js';

export const REVIVE_CHANCE = 0.5;
export const ZOMBIE_DAMAGE_MULTIPLIER = 1.5;
const HALF_H = PLAYER.height / 2;

// Los zombis pegan más fuerte que un pato normal al disparar.
export function zombieDamage(attacker, baseDamage) {
  if (!attacker?.zombie || !Number.isFinite(baseDamage)) return baseDamage;
  return Math.round(baseDamage * ZOMBIE_DAMAGE_MULTIPLIER);
}

export function reviveZombie(player) {
  if (player.alive || player.noRevive || player.hidden || !player.tomb) return false;
  const tombBottom = player.go.y + TOMB_HALF_H;
  player.tomb.destroy();
  player.tomb = null;
  player.zombie = true;
  player.noRevive = true;
  player.alive = true;
  player.health = 100;
  player.grounded = false;
  player.danceTimer = 0;
  player.danceTime = 0;
  resetKnockback(player);
  player.bounces = 0;
  player.hidden = false;
  player.idleFrame = 0;
  player.go.setVisible(false);
  player.go.setRotation(0);
  player.go.y = tombBottom - HALF_H;
  player.body.enable = true;
  player.body.setAllowGravity(true);
  player.body.setVelocity(0, 0);
  player.body.updateFromGameObject();
  player.prevX = player.go.x;
  player.sprite.setVisible(true);
  player.sprite.setRotation(0);
  player.drawSprite();
  player.syncSprite();
  player.bar.setVisible(true);
  player.updateBar();
  return true;
}

export function explodeZombie(player) {
  if (!player) return;
  const { scene } = player;
  const x = player.x;
  const y = player.y;
  player.noRevive = true;
  player.alive = false;
  player.health = 0;
  player.zombie = false;
  player.danceTimer = 0;
  player.go.setVisible(false);
  player.sprite.setVisible(false);
  player.bar.setVisible(false);
  player.body.setVelocity(0, 0);
  player.body.enable = false;
  player.hidden = true;
  if (player.tomb) {
    player.tomb.destroy();
    player.tomb = null;
  }
  redBurst(scene, x, y);
  scene.sfx?.hit();
}

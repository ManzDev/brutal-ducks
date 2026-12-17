// Empuje físico del bate: lanza al pato, lo desliza al aterrizar y le devuelve el control.
import { PLAYER } from '../config.js';

const SLIDE_DAMP = 0.08;
const MIN_SLIDE = 60;
const LAUNCH_MAX_VX = 1600;

export function resetKnockback(player) {
  player.launched = false;
  player.launchedBy = null;
  player.launchPeakY = 0;
  player.launchLanded = false;
  player.launchFall = null;
}

export function beginKnockback(player, vx, vy, attacker = null, fallDamage = null) {
  if (!player.alive) return;
  player.launched = true;
  player.launchedBy = attacker;
  player.launchPeakY = player.y;
  player.launchLanded = false;
  player.launchFall = fallDamage;
  player.danceTimer = 0;
  player.grounded = false;
  player.body.setMaxVelocity(LAUNCH_MAX_VX, PLAYER.maxFall);
  player.body.setVelocity(vx, vy);
  player.setIdleFrame(0);
}

export function updateKnockback(player, dt) {
  player.resolve();
  if (!player.alive) return;

  if (!player.grounded) {
    player.launchPeakY = Math.min(player.launchPeakY, player.y);
  } else {
    if (!player.launchLanded) {
      player.launchLanded = true;
      applyFallDamage(player);
      if (!player.alive) return;
    }

    const vx = player.body.velocity.x;
    if (Math.abs(vx) > MIN_SLIDE) {
      player.body.setVelocityY(0);
      player.body.setVelocityX(vx * Math.pow(SLIDE_DAMP, dt));
    } else {
      player.body.setVelocityX(0);
      player.body.setMaxVelocity(PLAYER.speed + 40, PLAYER.maxFall);
      resetKnockback(player);
      player.landTimer = 160;
    }
  }

  player.setIdleFrame(0);
  player.syncSprite();
  player.updateBar();
}

function applyFallDamage(player) {
  const config = player.launchFall;
  if (!config) return;
  const drop = player.y - player.launchPeakY;
  const excess = drop - config.threshold;
  if (excess <= 0) return;

  const damage = Math.min(config.maxDamage, Math.max(1, Math.round(excess / config.step)));
  player.takeDamage(damage, false, player.launchedBy);
  player.scene.sfx?.hit();
}

// Bate de béisbol: cuerpo a cuerpo, lanza al pato adyacente en la dirección apuntada.
import { PLAYER } from '../config.js';
import { beginKnockback } from '../duck/knockback.js';
import { zombieDamage } from '../duck/zombie.js';
import { getWeaponSprite } from './weaponSprites.js';

const REACH = PLAYER.width + 12;
const VERTICAL_REACH = PLAYER.height - 2;
const CELL = 4;

export function findBatTarget(attacker, players) {
  let best = null;
  let bestDistance = Infinity;

  for (const other of players) {
    if (other === attacker || !other.alive || other.danceTimer > 0) continue;
    const dx = (other.x - attacker.x) * attacker.facing;
    if (dx <= 0 || dx > REACH) continue;
    if (Math.abs(other.y - attacker.y) > VERTICAL_REACH) continue;
    if (dx < bestDistance) {
      best = other;
      bestDistance = dx;
    }
  }

  return best;
}

// Golpea si hay un pato al lado; devuelve el objetivo o null si falla.
export function strikeWithBat(scene, attacker, angle, weapon, players) {
  batSwingFx(scene, attacker, angle);
  scene.sfx?.swing();

  const target = findBatTarget(attacker, players);
  if (!target) return null;

  const radians = (angle * Math.PI) / 180;
  const vx = Math.cos(radians) * weapon.speed * attacker.facing;
  const vy = -Math.sin(radians) * weapon.speed;
  target.takeDamage(zombieDamage(attacker, weapon.damage), false, attacker);
  scene.sfx?.hit();
  if (target.alive) beginKnockback(target, vx, vy, attacker, weapon.fallDamage);
  return target;
}

function batSwingFx(scene, player, angle) {
  const { map, palette } = getWeaponSprite('bat');
  const g = scene.add.graphics().setDepth(11);
  const rows = map.length;
  const cols = map[0].length;
  const midRow = Math.floor(rows / 2);

  // El mango queda en el origen local para que el giro salga del pato.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = map[row][col];
      if (key === '.') continue;
      g.fillStyle(palette[key], 1);
      g.fillRect((col - 1) * CELL, (row - midRow) * CELL, CELL, CELL);
    }
  }

  const aim = -(angle * Math.PI) / 180 * player.facing;
  g.setPosition(player.x + player.facing * 4, player.y - 4);
  g.setScale(player.facing, 1);
  g.setRotation(aim + 0.9 * player.facing);
  scene.tweens.add({
    targets: g,
    rotation: aim - 0.8 * player.facing,
    duration: 180,
    ease: 'Quad.easeOut',
    onComplete: () => g.destroy(),
  });
}

// Explosión: destruye terreno, aplica daño por cercanía y lanza el efecto visual.
import { WEAPON } from '../config.js';
import { blastFx } from './blastFx.js';
import { debrisFx } from './debris.js';
import { reviveZombie, REVIVE_CHANCE } from '../duck/zombie.js';

export function explode(
  scene,
  terrain,
  players,
  x,
  y,
  attacker = null,
  radius = WEAPON.radius,
  maxDamage = WEAPON.maxDamage,
) {
  const { columns, tops } = terrain.destroyCircle(x, y, radius);
  if (columns.length) debrisFx(scene, terrain, x, columns, tops);

  // Solo las tumbas que ya existían antes de este impacto pueden revivir.
  const tombs = players.filter(
    (p) =>
      !p.alive &&
      !p.noRevive &&
      !p.hidden &&
      p.tomb &&
      Math.hypot(p.x - x, p.y - y) <= radius,
  );

  let damaged = false;
  const killed = [];
  for (const player of players) {
    if (!player.alive) continue;
    const distance = Math.hypot(player.x - x, player.y - y);
    if (distance > radius) continue;
    const damage = Math.max(1, Math.round(maxDamage * (1 - distance / radius)));
    const wasAlive = player.alive;
    player.takeDamage(damage, false, attacker);
    if (wasAlive && !player.alive) killed.push(player);
    else shovePlayer(player, player.x - x, distance, radius);
    damaged = true;
  }

  for (const player of tombs) {
    if (Math.random() < REVIVE_CHANCE) reviveZombie(player);
  }

  blastFx(scene, x, y, radius);
  scene.sfx?.explosion();
  if (damaged) scene.sfx?.hit();
  scene.cameras.main.shake(180, 0.009);
  return killed;
}

// Empuje lateral opcional: más probable y fuerte cuanto más cerca del centro.
function shovePlayer(player, dx, distance, radius) {
  const proximity = 1 - distance / radius;
  if (proximity <= 0 || Math.random() >= proximity * 0.8) return;
  const dir = Math.sign(dx) || (Math.random() < 0.5 ? -1 : 1);
  const speed = 18 + 30 * proximity;
  player.applyImpulse(dir * speed);
}

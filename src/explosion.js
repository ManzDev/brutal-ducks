// Explosión: destruye terreno, aplica daño por cercanía y lanza el efecto visual.
import { WEAPON } from './config.js';
import { blastFx } from './blastFx.js';
import { debrisFx } from './debris.js';

export function explode(scene, terrain, players, x, y, radius = WEAPON.radius, maxDamage = WEAPON.maxDamage) {
  const { columns, tops } = terrain.destroyCircle(x, y, radius);
  if (columns.length) debrisFx(scene, terrain, x, columns, tops);

  let damaged = false;
  const killed = [];
  for (const player of players) {
    if (!player.alive) continue;
    const distance = Math.hypot(player.x - x, player.y - y);
    if (distance > radius) continue;
    const damage = Math.max(1, Math.round(maxDamage * (1 - distance / radius)));
    const wasAlive = player.alive;
    player.takeDamage(damage);
    if (wasAlive && !player.alive) killed.push(player);
    damaged = true;
  }

  blastFx(scene, x, y, radius);
  scene.sfx?.explosion();
  if (damaged) scene.sfx?.hit();
  scene.cameras.main.shake(180, 0.009);
  return killed;
}

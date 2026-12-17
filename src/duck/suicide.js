// Suicidio: el pato activo muere y daña ligeramente a los patos pegados.
import { PLAYER } from '../config.js';

const RADIUS = 28;
const DAMAGE = 15;

function isAdjacent(a, b) {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  if (Math.hypot(dx, dy) <= RADIUS) return true;
  // También cuenta si está encima o debajo con solape horizontal.
  return dx <= PLAYER.width + 8 && dy <= PLAYER.height + 12;
}

export function suicide(players, victim) {
  const hit = [];

  for (const other of players) {
    if (other === victim || !other.alive) continue;
    if (!isAdjacent(victim, other)) continue;
    if (other.takeDamage(DAMAGE, false, null) > 0) hit.push(other);
  }

  victim.takeDamage(100);
  return hit;
}

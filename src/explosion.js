// Explosión: destruye terreno, aplica daño por cercanía y dibuja el efecto.
import { WEAPON } from './config.js';

export function explode(scene, terrain, players, x, y, radius = WEAPON.radius, maxDamage = WEAPON.maxDamage) {
  terrain.destroyCircle(x, y, radius);

  let damaged = false;
  for (const player of players) {
    if (!player.alive) continue;
    const distance = Math.hypot(player.x - x, player.y - y);
    if (distance > radius) continue;
    const damage = Math.max(1, Math.round(maxDamage * (1 - distance / radius)));
    player.takeDamage(damage);
    damaged = true;
  }

  drawBlast(scene, x, y, radius);
  scene.sfx?.explosion();
  if (damaged) scene.sfx?.hit();
  scene.cameras.main.shake(180, 0.009);
}

// El efecto va por debajo de los patos (depth 4) para no taparlos nunca.
function drawBlast(scene, x, y, radius) {
  const g = scene.add.graphics().setDepth(4);

  g.fillStyle(0xffe28a, 0.35);
  g.fillCircle(x, y, radius * 1.15);
  g.lineStyle(4, 0xffd24a, 0.9);
  g.strokeCircle(x, y, radius * 0.85);
  g.fillStyle(0xff8a3d, 0.9);
  g.fillCircle(x, y, Math.max(5, radius * 0.35));

  scene.time.delayedCall(220, () => g.destroy());
}

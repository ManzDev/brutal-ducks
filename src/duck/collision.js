// Colisiones entre patos vivos: se bloquean de lado y se puede estar encima.
import { PLAYER } from '../config.js';

const HALF_H = PLAYER.height / 2;

function solidOther(self, other) {
  return other !== self && other.alive && !(other.danceTimer > 0);
}

// ¿El pato choca de lado con otro al ocupar su posición actual?
export function blockedAt(self, players) {
  const top = self.y - HALF_H;
  const bottom = self.y + HALF_H;

  for (const other of players) {
    if (!solidOther(self, other)) continue;
    if (Math.abs(self.x - other.x) >= PLAYER.width) continue;

    const oTop = other.y - HALF_H;
    const oBottom = other.y + HALF_H;
    if (bottom <= oTop + 0.5 || top >= oBottom) continue;
    return true;
  }
  return false;
}

// Y de la superficie que sostiene al pato: terreno o la cabeza de otro pato.
export function supportAt(self, players) {
  let support = self.terrain.surfaceY(self.x);
  const feet = self.y + HALF_H;

  for (const other of players) {
    if (!solidOther(self, other)) continue;
    if (Math.abs(self.x - other.x) >= PLAYER.width) continue;

    const top = other.y - HALF_H;
    if (feet > top + PLAYER.stepUp) continue;
    if (support === null || top < support) support = top;
  }
  return support;
}

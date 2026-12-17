// Baile de victoria: saltitos breves y celebración tras eliminar a un rival.
import { PLAYER } from '../config.js';

const HALF_H = PLAYER.height / 2;

export function startDance(player, seconds = 1.4) {
  if (!player.alive || player.danceTimer > 0) return;
  player.danceTime = seconds;
  player.danceTimer = seconds;
  player.body.setVelocity(0, 0);
}

export function updateDance(player) {
  const dt = (player.scene.game?.loop?.delta ?? 16) / 1000;
  player.danceTimer = Math.max(0, player.danceTimer - dt);
  const progress = 1 - player.danceTimer / player.danceTime;
  const phase = progress * Math.PI * 6;
  const surface = player.terrain.surfaceY(player.go.x);

  if (surface !== null) player.go.y = surface - HALF_H - Math.abs(Math.sin(phase)) * 9;
  player.go.setRotation(Math.sin(phase * 2) * 0.16);
  player.body.updateFromGameObject();

  if (player.danceTimer === 0) {
    player.go.setRotation(0);
    if (surface !== null) player.go.y = surface - HALF_H;
    player.body.updateFromGameObject();
    player.grounded = true;
  }
  player.updateBar();
}

// Devuelve true si el atacante debe bailar (ha matado a un rival).
export function celebrateKill(attacker, killed) {
  if (!attacker?.alive) return false;
  const rivalDown = killed.some((p) => p !== attacker && p.team !== attacker.team);
  if (!rivalDown) return false;

  startDance(attacker, 1.2 + Math.random() * 0.6);
  return true;
}

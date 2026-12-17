// Tumba pixel art: el jugador muerto deja una lápida que cae en su misma columna.
import { H, PLAYER } from '../config.js';
import { drawCross } from './cross.js';
import { resetKnockback } from './knockback.js';

const C = 4;
const TOMB_W = 7 * C;
const TOMB_H = 9 * C;
const HALF_W = TOMB_W / 2;
const HALF_H = TOMB_H / 2;
export const TOMB_HALF_H = HALF_H;
const MIN_BOUNCE = 80;
const RESTITUTION = 0.5;
const MAX_BOUNCES = 4;

export function bury(player) {
  player.go.setVisible(false);
  player.sprite?.setVisible(false);
  player.body.setVelocity(0, 0);
  player.bounces = 0;
  player.hidden = false;
  player.danceTimer = 0;
  resetKnockback(player);
  player.scene.sfx?.death();
  player.bar.setVisible(false);

  player.tomb = createTomb(player.scene);
  player.tomb.setPosition(player.go.x - HALF_W, player.go.y - HALF_H);
}

export function updateCorpse(player) {
  const { go, body, terrain, scene } = player;
  if (player.hidden) return;

  if (go.y - PLAYER.height / 2 > H) {
    hide(player);
    return;
  }

  player.tomb?.setPosition(go.x - HALF_W, go.y - HALF_H);

  const surface = terrain.surfaceY(go.x);
  if (surface === null) return;
  if (body.velocity.y < 0 || go.y + HALF_H < surface) return;

  const impact = body.velocity.y;
  go.y = surface - HALF_H;
  body.updateFromGameObject();
  player.tomb?.setPosition(go.x - HALF_W, go.y - HALF_H);
  if (impact > MIN_BOUNCE && player.bounces < MAX_BOUNCES) {
    player.bounces++;
    body.setVelocity(0, -impact * RESTITUTION);
    scene.sfx?.tombstone();
  } else {
    body.setVelocity(0, 0);
  }
}

// Lápida pequeña de 7x9 celdas de 4 px con borde oscuro y cruz del mismo grosor.
function createTomb(scene) {
  // Profundidad 4: detrás de los patos (5) y delante del terreno (2).
  const g = scene.add.graphics().setDepth(4);

  g.fillStyle(0x4d4d4d, 1);
  g.fillRect(2 * C, 0, 3 * C, C);
  g.fillRect(1 * C, C, 5 * C, C);
  g.fillRect(0, 2 * C, 7 * C, 7 * C);

  g.fillStyle(0x8f8f8f, 1);
  g.fillRect(2 * C, C, 3 * C, C);
  g.fillRect(1 * C, 2 * C, 5 * C, 6 * C);

  drawCross(g, 2 * C, 2 * C, C);
  return g;
}

function hide(player) {
  player.hidden = true;
  player.tomb?.setVisible(false);
  player.body.enable = false;
}

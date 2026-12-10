// Tumba pixel art: el jugador muerto pierde el control y rebota contra el terreno.
import { W, H, PLAYER } from './config.js';
import { drawCross } from './cross.js';

const C = 4;
const TOMB_W = 7 * C;
const TOMB_H = 9 * C;
const HALF_W = TOMB_W / 2;
const HALF_H = TOMB_H / 2;
const MIN_BOUNCE = 80;
const RESTITUTION = 0.5;
const FRICTION = 0.6;
const MAX_BOUNCES = 4;
export function bury(player) {
  player.go.setVisible(false);
  player.body.setVelocity((Math.random() - 0.5) * 90, -(210 + Math.random() * 80));
  player.bounces = 0;
  player.hidden = false;
  player.danceTimer = 0;
  player.scene.sfx?.death();
  player.bar.setVisible(false);

  player.tomb = createTomb(player.scene);
  player.tomb.setPosition(player.go.x - HALF_W, player.go.y - HALF_H);
}

export function updateCorpse(player) {
  const { go, body, terrain, scene } = player;
  if (player.hidden) return;

  player.tomb?.setPosition(go.x - HALF_W, go.y - HALF_H);

  const minX = HALF_W + 2;
  const maxX = W - HALF_W - 2;
  if (go.x < minX || go.x > maxX) {
    go.x = Math.max(minX, Math.min(maxX, go.x));
    body.updateFromGameObject();
  }

  if (go.y - PLAYER.height / 2 > H) {
    hide(player);
    return;
  }

  const surface = terrain.surfaceY(go.x);
  if (surface === null) return;
  if (body.velocity.y < 0 || go.y + HALF_H < surface) return;

  const impact = body.velocity.y;
  go.y = surface - HALF_H;
  body.updateFromGameObject();
  player.tomb?.setPosition(go.x - HALF_W, go.y - HALF_H);

  if (impact > MIN_BOUNCE && player.bounces < MAX_BOUNCES) {
    player.bounces++;
    body.setVelocity(body.velocity.x * FRICTION, -impact * RESTITUTION);
    scene.sfx?.tombstone();
  } else {
    body.setVelocity(0, 0);
  }
}

// Lápida pequeña de 7x9 celdas de 4 px con borde oscuro y cruz del mismo grosor.
function createTomb(scene) {
  const g = scene.add.graphics().setDepth(5);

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

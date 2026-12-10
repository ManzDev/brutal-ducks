// Tumba: el jugador muerto pierde el control y rebota contra el terreno.
import { W, H } from './config.js';
import { createRip } from './rip.js';

const TOMB_W = 20;
const TOMB_H = 26;
const HALF_W = TOMB_W / 2;
const HALF_H = TOMB_H / 2;
const MIN_BOUNCE = 80;
const RESTITUTION = 0.5;
const FRICTION = 0.6;
const MAX_BOUNCES = 4;
const RIP_Y = 5;

export function bury(player) {
  player.go
    .setFillStyle(0x8f8f8f)
    .setAlpha(1)
    .setStrokeStyle(1, 0x4d4d4d, 1)
    .setDisplaySize(TOMB_W, TOMB_H)
    .setRotation(0);
  player.body.setVelocity((Math.random() - 0.5) * 90, -(210 + Math.random() * 80));
  player.bounces = 0;
  player.hidden = false;
  player.danceTimer = 0;
  player.scene.sfx?.death();
  player.bar.setVisible(false);
  player.barBg.setVisible(false);

  player.rip = createRip(player.scene);
  player.rip.setPosition(player.go.x - HALF_W, player.go.y - RIP_Y);
}

export function updateCorpse(player) {
  const { go, body, terrain, scene } = player;
  if (player.hidden) return;

  player.rip?.setPosition(go.x - HALF_W, go.y - RIP_Y);

  const minX = HALF_W + 2;
  const maxX = W - HALF_W - 2;
  if (go.x < minX || go.x > maxX) {
    go.x = Math.max(minX, Math.min(maxX, go.x));
    body.updateFromGameObject();
  }

  if (go.y - HALF_H > H) {
    hide(player);
    return;
  }

  const surface = terrain.surfaceY(go.x);
  if (surface === null) return;
  if (body.velocity.y < 0 || go.y + HALF_H < surface) return;

  const impact = body.velocity.y;
  go.y = surface - HALF_H;
  body.updateFromGameObject();

  if (impact > MIN_BOUNCE && player.bounces < MAX_BOUNCES) {
    player.bounces++;
    body.setVelocity(body.velocity.x * FRICTION, -impact * RESTITUTION);
    scene.sfx?.tombstone();
  } else {
    body.setVelocity(0, 0);
  }
}

function hide(player) {
  player.hidden = true;
  player.go.setVisible(false);
  player.rip?.setVisible(false);
  player.body.enable = false;
}

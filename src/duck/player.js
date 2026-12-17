// Pato jugador: sprite pixel art con física arcade y colisión contra el heightmap.
import Phaser from 'phaser';
import { W, H, PLAYER } from '../config.js';
import { bury, updateCorpse } from './corpse.js';
import { updateDance } from '../fx/dance.js';
import { blockedAt, supportAt } from './collision.js';
import { drawDuck, idleFrameAt, IDLE_CYCLE } from './duckSprite.js';
import { drawZombie } from './zombieSprite.js';
import { bloodFx } from '../fx/bloodFx.js';
import { angelFx, burnFx } from '../fx/deathFx.js';
import { resetKnockback, updateKnockback } from './knockback.js';
import { showPickupText } from '../items/powerup.js';

const HALF_W = PLAYER.width / 2;
const HALF_H = PLAYER.height / 2;
const MAX_IMPULSE = 150;
const IMPULSE_DAMP = 6;

export class Player {
  constructor(scene, terrain, team, name, x) {
    this.scene = scene;
    this.terrain = terrain;
    this.team = team;
    this.name = name;
    this.health = 100;
    this.alive = true;
    this.facing = x > W / 2 ? -1 : 1;
    this.grounded = true;
    this.prevX = x;
    this.active = false;
    this.idleMs = Math.random() * IDLE_CYCLE;
    this.idleFrame = -1;
    this.landTimer = 0;
    this.impulseVx = 0;
    this.jumpsLeft = 0;
    resetKnockback(this);

    const surface = terrain.surfaceY(x) ?? H - 120;
    this.go = scene.add
      .rectangle(x, surface - HALF_H, PLAYER.width, PLAYER.height, team.color)
      .setVisible(false);
    scene.physics.add.existing(this.go);
    this.body = this.go.body;
    this.body.setMaxVelocity(PLAYER.speed + 40, PLAYER.maxFall);

    this.sprite = scene.add.graphics().setDepth(5);
    this.idleFrame = idleFrameAt(this.idleMs);
    this.drawSprite();
    this.syncSprite();

    this.bar = scene.add.graphics().setDepth(7);

    this.updateBar();
  }

  drawSprite() {
    if (this.zombie) {
      drawZombie(this.sprite, this.team.color, this.active, this.idleFrame);
    } else {
      drawDuck(this.sprite, this.team.color, this.active, this.idleFrame, this.health);
    }
    this.sprite.setScale(this.facing, 1);
  }

  setIdleFrame(frame) {
    if (frame === this.idleFrame) return;
    this.idleFrame = frame;
    this.drawSprite();
  }

  updateIdle(idle) {
    const dt = this.scene.game?.loop?.delta ?? 16;
    if (!idle) {
      this.setIdleFrame(0);
      return;
    }
    this.idleMs = (this.idleMs + dt) % IDLE_CYCLE;
    this.setIdleFrame(idleFrameAt(this.idleMs));
  }

  syncSprite() {
    this.sprite.setPosition(this.go.x, this.go.y);
    this.sprite.setRotation(this.go.rotation);
  }

  get x() {
    return this.go.x;
  }

  get y() {
    return this.go.y;
  }

  muzzle() {
    return {
      x: this.x + this.facing * (HALF_W + 3),
      y: this.y - 2,
    };
  }

  setActive(active) {
    if (!this.alive) return;
    this.active = active;
    this.drawSprite();
  }

  // Reinicia los saltos disponibles al empezar un turno (entre 1 y 4).
  resetJumps() {
    this.jumpsLeft = Phaser.Math.Between(PLAYER.jumpsMin, PLAYER.jumpsMax);
  }

  // Impulso horizontal amortiguado: retroceso del arma o empuje de una explosión.
  applyImpulse(vx) {
    if (!this.alive) return;
    this.impulseVx = Phaser.Math.Clamp(this.impulseVx + vx, -MAX_IMPULSE, MAX_IMPULSE);
  }

  update(active, input) {
    if (!this.alive) {
      updateCorpse(this);
      return;
    }

    if (this.danceTimer > 0) {
      this.setIdleFrame(0);
      updateDance(this);
      this.syncSprite();
      return;
    }

    if (this.launched) {
      const dt = (this.scene.game?.loop?.delta ?? 16) / 1000;
      updateKnockback(this, dt);
      return;
    }

    const dt = (this.scene.game?.loop?.delta ?? 16) / 1000;
    const impulse = this.impulseVx;
    this.impulseVx = Math.abs(impulse) < 1 ? 0 : impulse * Math.exp(-IMPULSE_DAMP * dt);
    const wasGrounded = this.grounded;
    if (active) {
      const dir = (input.left ? -1 : 0) + (input.right ? 1 : 0);
      if (dir !== 0 && dir !== this.facing) {
        this.facing = dir;
        this.sprite.setScale(this.facing, 1);
      }
      this.body.setVelocityX(dir * PLAYER.speed);
      if (input.jump && this.grounded) {
        if (this.jumpsLeft > 0) {
          this.body.setVelocityY(-PLAYER.jump);
          this.grounded = false;
          this.jumpsLeft -= 1;
          this.scene.sfx?.jump();
        } else {
          showPickupText(this.scene, this.x, this.y, '¡Sin saltos!', '#ff6b5e');
        }
      }
    } else {
      this.body.setVelocityX(0);
    }

    // El impulso se aplica directamente a la posición para que el ajuste al suelo no lo borre.
    if (impulse !== 0) this.go.x += impulse * dt;
    this.resolve();
    if (impulse !== 0) this.syncBodyX();
    if (!wasGrounded && this.grounded) this.landTimer = 160;
    else this.landTimer = Math.max(0, this.landTimer - (this.scene.game?.loop?.delta ?? 16));
    if (this.landTimer > 0 && this.grounded) this.setIdleFrame(1);
    else this.updateIdle(this.grounded && this.body.velocity.x === 0);
    this.syncSprite();
    this.updateBar();
  }

  resolve() {
    const players = this.scene.players ?? [];
    const minX = HALF_W + 2;
    const maxX = W - HALF_W - 2;
    if (!this.launched && (this.go.x < minX || this.go.x > maxX)) {
      this.go.x = Phaser.Math.Clamp(this.go.x, minX, maxX);
      this.body.updateFromGameObject();
      this.impulseVx = 0;
    }
    const feet = this.go.y + HALF_H;
    const wall = this.terrain.surfaceY(this.go.x);
    const stepOk = this.grounded && wall !== null && feet - wall <= PLAYER.stepUp;
    const insideWall = wall !== null && feet > wall + 0.5 && !stepOk;
    if (insideWall || blockedAt(this, players)) {
      this.go.x = this.prevX;
      this.body.updateFromGameObject();
      if (this.launched) this.body.setVelocityX(0);
      else this.impulseVx = 0;
    }

    const support = supportAt(this, players);
    const ascending = this.body.velocity.y < 0;

    if (support === null || ascending || feet < support) {
      this.grounded = false;
    } else if (this.grounded && feet - support > PLAYER.stepUp) {
      // Pared demasiado alta: deshacer el avance horizontal.
      this.go.x = this.prevX;
      this.body.updateFromGameObject();
      if (this.launched) this.body.setVelocityX(0);
      else this.impulseVx = 0;
      this.snapToGround(supportAt(this, players));
    } else {
      this.snapToGround(support);
    }

    this.prevX = this.go.x;
    const outX = this.go.x + HALF_W < 0 || this.go.x - HALF_W > W;
    if (outX || this.go.y - HALF_H > H) {
      if (this.launched) this.scene.sfx?.away();
      this.takeDamage(100, true, this.launchedBy ?? null);
    }
  }

  snapToGround(support = supportAt(this, this.scene.players ?? [])) {
    if (support === null) return;
    this.go.y = support - HALF_H;
    this.body.updateFromGameObject();
    this.body.setVelocityY(0);
    this.grounded = true;
  }

  // Sincroniza la X del cuerpo tras un desplazamiento por impulso sin tocar la Y.
  syncBodyX() {
    const x = this.go.x - HALF_W;
    const body = this.body;
    body.position.x = x;
    body.prev.x = x;
    body.prevFrame.x = x;
    body.updateCenter();
  }

  takeDamage(amount, instant = false, attacker = null) {
    if (!this.alive) return 0;
    const damage = instant ? this.health : Math.min(this.health, Math.max(1, Math.round(amount)));
    const lethal = this.health - damage <= 0;
    this.health -= damage;
    if (damage > 0 && !instant) bloodFx(this.scene, this.x, this.y, damage, lethal);
    if (this.health <= 0) {
      this.health = 0;
      this.alive = false;
      const enemy = attacker && attacker !== this && attacker.team !== this.team;
      this.deathCause = enemy ? 'angel' : 'fire';
      this.die();
    } else {
      this.drawSprite();
    }
    this.updateBar();
    return damage;
  }

  heal(amount, extra = 25, maxHealth = 125) {
    if (!this.alive) return 0;
    const before = this.health;
    if (this.health < 100) this.health = Math.min(100, this.health + amount);
    else this.health = Math.min(maxHealth, this.health + extra);
    const gained = this.health - before;
    if (gained > 0) {
      this.drawSprite();
      this.updateBar();
    }
    return gained;
  }

  die() {
    if (this.deathCause === 'angel') {
      angelFx(this.scene, this.x, this.y, this.team.color);
    } else {
      burnFx(this.scene, this.x, this.y, this.team.color);
    }
    bury(this);
  }

  updateBar() {
    const g = this.bar;
    const baseCells = this.health > 0
      ? Math.max(1, Math.round(6 * (Math.min(this.health, 100) / 100)))
      : 0;
    const over = Math.max(0, this.health - 100);
    const extraCells = over > 0 ? Math.ceil((over / 25) * 2) : 0;
    const width = 24 + extraCells * 4;
    const x = this.go.x - width / 2;
    const y = this.go.y - HALF_H - 16;
    const color = this.health > 60 ? 0x5fd35f : this.health > 30 ? 0xf0c020 : 0xe0483e;

    g.clear();
    g.fillStyle(0x000000, 0.6);
    g.fillRect(x, y, width, 8);
    if (baseCells > 0) {
      g.fillStyle(color, 1);
      g.fillRect(x, y, baseCells * 4, 8);
    }
    if (extraCells > 0) {
      g.fillStyle(0xffd24a, 1);
      g.fillRect(x + 24, y, extraCells * 4, 8);
    }
  }
}

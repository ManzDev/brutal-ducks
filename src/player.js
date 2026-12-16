// Pato jugador: sprite pixel art con física arcade y colisión contra el heightmap.
import Phaser from 'phaser';
import { W, H, PLAYER } from './config.js';
import { bury, updateCorpse } from './corpse.js';
import { updateDance } from './dance.js';
import { blockedAt, supportAt } from './collision.js';
import { drawDuck, idleFrameAt, IDLE_CYCLE } from './duckSprite.js';
import { drawZombie } from './zombieSprite.js';
import { bloodFx } from './bloodFx.js';
import { angelFx, burnFx } from './deathFx.js';

const HALF_W = PLAYER.width / 2;
const HALF_H = PLAYER.height / 2;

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

    const wasGrounded = this.grounded;
    if (active) {
      const dir = (input.left ? -1 : 0) + (input.right ? 1 : 0);
      if (dir !== 0 && dir !== this.facing) {
        this.facing = dir;
        this.sprite.setScale(this.facing, 1);
      }
      this.body.setVelocityX(dir * PLAYER.speed);
      if (input.jump && this.grounded) {
        this.body.setVelocityY(-PLAYER.jump);
        this.grounded = false;
        this.scene.sfx?.jump();
      }
    } else {
      this.body.setVelocityX(0);
    }

    this.resolve();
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
    if (this.go.x < minX || this.go.x > maxX) {
      this.go.x = Phaser.Math.Clamp(this.go.x, minX, maxX);
      this.body.updateFromGameObject();
    }
    const feet = this.go.y + HALF_H;
    const wall = this.terrain.surfaceY(this.go.x);
    const stepOk = this.grounded && wall !== null && feet - wall <= PLAYER.stepUp;
    const insideWall = wall !== null && feet > wall + 0.5 && !stepOk;
    if (insideWall || blockedAt(this, players)) {
      this.go.x = this.prevX;
      this.body.updateFromGameObject();
    }

    const support = supportAt(this, players);
    const ascending = this.body.velocity.y < 0;

    if (support === null || ascending || feet < support) {
      this.grounded = false;
    } else if (this.grounded && feet - support > PLAYER.stepUp) {
      // Pared demasiado alta: deshacer el avance horizontal.
      this.go.x = this.prevX;
      this.body.updateFromGameObject();
      this.snapToGround(supportAt(this, players));
    } else {
      this.snapToGround(support);
    }

    this.prevX = this.go.x;
    if (this.go.y - HALF_H > H) this.takeDamage(100, true);
  }

  snapToGround(support = supportAt(this, this.scene.players ?? [])) {
    if (support === null) return;
    this.go.y = support - HALF_H;
    this.body.updateFromGameObject();
    this.body.setVelocityY(0);
    this.grounded = true;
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
    const x = this.go.x - 12;
    const y = this.go.y - HALF_H - 16;
    const cells = Math.ceil(6 * (this.health / 100));
    const color = this.health > 60 ? 0x5fd35f : this.health > 30 ? 0xf0c020 : 0xe0483e;

    g.clear();
    g.fillStyle(0x000000, 0.6);
    g.fillRect(x, y, 24, 8);
    if (cells > 0) {
      g.fillStyle(color, 1);
      g.fillRect(x, y, cells * 4, 8);
    }
  }
}

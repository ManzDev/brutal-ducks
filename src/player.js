// Pato jugador: cuadrado de color con física arcade y colisión contra el heightmap.
import Phaser from 'phaser';
import { W, H, PLAYER } from './config.js';
import { bury, updateCorpse } from './corpse.js';
import { updateDance } from './dance.js';
import { blockedAt, supportAt } from './collision.js';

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

    const surface = terrain.surfaceY(x) ?? H - 120;
    this.go = scene.add
      .rectangle(x, surface - HALF_H, PLAYER.width, PLAYER.height, team.color)
      .setDepth(5);
    scene.physics.add.existing(this.go);
    this.body = this.go.body;
    this.body.setMaxVelocity(PLAYER.speed + 40, PLAYER.maxFall);

    this.bar = scene.add.graphics().setDepth(7);

    this.updateBar();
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
    if (this.alive) this.go.setStrokeStyle(4, active ? 0xffffff : 0x1f1f1f, active ? 1 : 0.8);
  }

  update(active, input) {
    if (!this.alive) {
      updateCorpse(this);
      return;
    }

    if (this.danceTimer > 0) {
      updateDance(this);
      return;
    }

    if (active) {
      const dir = (input.left ? -1 : 0) + (input.right ? 1 : 0);
      if (dir !== 0) this.facing = dir;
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
    if (blockedAt(this, players)) {
      this.go.x = this.prevX;
      this.body.updateFromGameObject();
    }

    const support = supportAt(this, players);
    const feet = this.go.y + HALF_H;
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

  takeDamage(amount, instant = false) {
    if (!this.alive) return 0;
    const damage = instant ? this.health : Math.min(this.health, Math.max(1, Math.round(amount)));
    this.health -= damage;
    if (this.health <= 0) {
      this.health = 0;
      this.alive = false;
      this.die();
    }
    this.updateBar();
    return damage;
  }

  die() {
    bury(this);
  }

  updateBar() {
    const g = this.bar;
    const x = this.go.x - 12;
    const y = this.go.y - HALF_H - 12;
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

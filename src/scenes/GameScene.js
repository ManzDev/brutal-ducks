// Escena principal: terreno, equipos, turnos, apuntado y disparo.
import Phaser from 'phaser';
import { Terrain } from '../terrain.js';
import { createTeams } from '../teams.js';
import { TurnManager } from '../turnManager.js';
import { Aim } from '../aim.js';
import { Projectile } from '../projectile.js';
import { explode } from '../explosion.js';
import { Hud } from '../hud.js';
import { Sfx, loadSfx } from '../sfx.js';
import { drawSky } from '../sky.js';
import { finishGame } from '../gameOver.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  preload() {
    loadSfx(this);
  }

  create() {
    this.state = 'aiming';
    this.projectile = null;
    this.sfx = new Sfx(this);
    drawSky(this);

    this.terrain = new Terrain(this);
    this.terrain.generate();
    this.teams = createTeams(this, this.terrain);
    this.players = this.teams.flatMap((team) => team.players);
    this.turns = new TurnManager(this.teams);
    this.aim = new Aim(this, this.terrain);
    this.hud = new Hud(this, this.teams);
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,W,S,SPACE,ENTER,M,R');

    this.beginTurn();
  }

  drawSky() {
    const g = this.add.graphics().setDepth(0);
    g.fillGradientStyle(COLORS.skyTop, COLORS.skyTop, COLORS.skyBottom, COLORS.skyBottom, 1);
    g.fillRect(0, 0, W, H);

    this.add.circle(W - 110, 90, 42, 0xfff2a8, 0.9).setDepth(1);
    for (let i = 0; i < 4; i++) {
      const x = 120 + i * 300 + Math.random() * 90;
      const y = 70 + Math.random() * 120;
      this.add.ellipse(x, y, 130, 28, 0xffffff, 0.5).setDepth(1);
      this.add.ellipse(x + 34, y - 10, 96, 24, 0xffffff, 0.5).setDepth(1);
    }
  }

  beginTurn() {
    const player = this.turns.next();
    if (!player) {
      finishGame(this);
      return;
    }

    this.active = player;
    this.state = 'aiming';
    this.aim.reset();
    this.players.forEach((p) => p.setActive(p === player));
    this.hud.setTurn(player);
    this.hud.setAim(this.aim.angle, this.aim.power);
    this.sfx.turn();
  }

  update(time, delta) {
    const dt = delta / 1000;

    if (Phaser.Input.Keyboard.JustDown(this.keys.M)) {
      this.sfx.toggleMute();
    }

    if (this.state === 'gameover') {
      if (Phaser.Input.Keyboard.JustDown(this.keys.R)) this.scene.restart();
      return;
    }

    if (this.state === 'aiming') {
      this.updateAiming(dt);
    } else if (this.state === 'firing') {
      if (this.projectile) this.projectile.update(delta);
      this.players.forEach((p) => p.update(false, {}));
    }
  }

  updateAiming(dt) {
    const keys = this.keys;
    const input = {
      left: keys.LEFT.isDown,
      right: keys.RIGHT.isDown,
      up: keys.UP.isDown,
      down: keys.DOWN.isDown,
      powerUp: keys.W.isDown,
      powerDown: keys.S.isDown,
      jump: Phaser.Input.Keyboard.JustDown(keys.SPACE),
    };

    this.active.update(true, input);
    this.aim.update(input, dt);
    this.hud.setAim(this.aim.angle, this.aim.power);
    this.aim.draw(this.active);
    this.players.forEach((p) => {
      if (p !== this.active) p.update(false, {});
    });

    if (Phaser.Input.Keyboard.JustDown(keys.ENTER)) this.fire();
    if (!this.active.alive) this.afterAction();
  }

  fire() {
    this.state = 'firing';
    this.aim.clear();
    this.sfx.shot();
    const muzzle = this.active.muzzle();
    const velocity = this.aim.velocity(this.active);
    this.projectile = new Projectile(
      this,
      this.terrain,
      this.players,
      this.active,
      muzzle.x,
      muzzle.y,
      velocity.x,
      velocity.y,
      (x, y) => this.onImpact(x, y),
    );
  }

  onImpact(x, y) {
    this.projectile = null;
    explode(this, this.terrain, this.players, x, y);
    this.hud.refreshTeams();
    this.time.delayedCall(900, () => this.afterAction());
  }

  afterAction() {
    this.hud.refreshTeams();
    const survivors = this.teams.filter((team) => team.players.some((p) => p.alive));

    if (survivors.length <= 1) {
      finishGame(this, survivors[0]);
      return;
    }

    this.beginTurn();
  }
}

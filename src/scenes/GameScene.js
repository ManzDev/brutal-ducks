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
import { celebrateKill } from '../dance.js';
import { explodeZombie } from '../zombie.js';
import { Music } from '../music.js';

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
    this.sky = drawSky(this);
    this.music = new Music(this);
    this.music.start();

    this.terrain = new Terrain(this);
    this.terrain.generate();
    this.teams = createTeams(this, this.terrain);
    this.players = this.teams.flatMap((team) => team.players);
    this.turns = new TurnManager(this.teams);
    this.aim = new Aim(this, this.terrain);
    this.hud = new Hud(this, this.teams);
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,W,S,SPACE,ENTER,M,R,K,H,I');

    this.beginTurn();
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
    this.sky.update(delta);
    this.music.update(this.sky.nightFactor);

    if (Phaser.Input.Keyboard.JustDown(this.keys.M)) {
      this.sfx.toggleMute();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.H)) {
      this.hud.controls.toggle();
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

    if (Phaser.Input.Keyboard.JustDown(keys.I)) {
      this.aim.clear();
      this.afterAction();
      return;
    }

    const input = {
      left: keys.LEFT.isDown,
      right: keys.RIGHT.isDown,
      up: keys.UP.isDown,
      down: keys.DOWN.isDown,
      powerUp: keys.W.isDown,
      powerDown: keys.S.isDown,
      jump: Phaser.Input.Keyboard.JustDown(keys.SPACE),
    };

    if (Phaser.Input.Keyboard.JustDown(keys.K)) this.active.takeDamage(100);

    this.active.update(true, input);
    this.aim.update(input, dt);
    this.hud.setAim(this.aim.angle, this.aim.power);
    this.aim.draw(this.active);
    this.players.forEach((p) => {
      if (p !== this.active) p.update(false, {});
    });

    if (!this.active.alive) {
      this.afterAction();
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(keys.ENTER)) this.fire();
  }

  fire() {
    this.state = 'firing';
    this.aim.clear();
    this.attacker = this.active;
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
      () => this.onMiss(),
    );
  }

  onMiss() {
    this.projectile = null;
    this.time.delayedCall(900, () => this.afterAction());
  }

  onImpact(x, y) {
    this.projectile = null;
    const killed = explode(this, this.terrain, this.players, x, y, this.attacker);
    if (!this.attacker?.zombie && celebrateKill(this.attacker, killed)) this.sfx.dance();
    this.hud.refreshTeams();
    this.time.delayedCall(900, () => this.afterAction());
  }

  afterAction() {
    if (this.active?.zombie) explodeZombie(this.active);
    this.hud.refreshTeams();
    const survivors = this.teams.filter((team) => team.players.some((p) => p.alive));

    if (survivors.length <= 1) {
      finishGame(this, survivors[0]);
      return;
    }

    this.beginTurn();
  }
}

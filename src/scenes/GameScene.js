// Escena principal: terreno, equipos, turnos, apuntado y disparo.
import Phaser from 'phaser';
import { Terrain } from '../core/terrain.js';
import { createTeams } from '../core/teams.js';
import { TurnManager } from '../core/turnManager.js';
import { Aim } from '../weapons/aim.js';
import { Projectile } from '../weapons/projectile.js';
import { Grenade } from '../weapons/grenade.js';
import { spawnFragments } from '../weapons/fragments.js';
import { findBatTarget, strikeWithBat } from '../weapons/bat.js';
import { spawnChicken } from '../weapons/chicken.js';
import { NapalmStrike } from '../weapons/napalm.js';
import { POWERUP, maybeDropPowerup, showPickupText } from '../items/powerup.js';
import { explode } from '../fx/explosion.js';
import { SmokeTrail } from '../fx/smokeTrail.js';
import { Hud } from '../ui/hud.js';
import { TurnTimer } from '../ui/turnTimer.js';
import { PauseOverlay } from '../ui/pauseOverlay.js';
import { Sfx, loadSfx } from '../audio/sfx.js';
import { drawSky } from '../world/sky.js';
import { finishGame } from '../ui/gameOver.js';
import { celebrateKill } from '../fx/dance.js';
import { explodeZombie, zombieDamage } from '../duck/zombie.js';
import { suicide } from '../duck/suicide.js';
import { Music } from '../audio/music.js';
import { addWeaponAmmo, cycleWeapon, consumeWeapon, getWeapon } from '../weapons/weapons.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  preload() {
    loadSfx(this);
  }

  create() {
    this.state = 'aiming';
    this.paused = false;
    this.time.paused = false;
    this.projectile = null;
    this.fragments = [];
    this.batTarget = null;
    this.chicken = null;
    this.chickenLastHop = -Infinity;
    this.napalm = null;
    this.napalmZone = 3;
    this.powerups = [];
    this.sfx = new Sfx(this);
    this.sky = drawSky(this);
    this.smokeTrail = new SmokeTrail(this);
    this.music = new Music(this);
    this.music.start();

    this.terrain = new Terrain(this);
    this.terrain.generate();
    this.teams = createTeams(this, this.terrain);
    this.players = this.teams.flatMap((team) => team.players);
    this.turns = new TurnManager(this.teams);
    this.aim = new Aim(this, this.terrain);
    this.fullTrajectory = false;
    this.hud = new Hud(this, this.teams);
    this.turnTimer = new TurnTimer(this);
    this.pauseOverlay = new PauseOverlay(this);
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,W,S,SPACE,ENTER,M,R,K,H,I,Q,T,P');

    this.beginTurn();
  }

  beginTurn() {
    const player = this.turns.next();
    if (!player) {
      finishGame(this);
      return;
    }
    this.startTurn(player, false);
  }

  // El turno zombi es inmediato y no consume el orden normal de turnos.
  startZombieTurn(player) {
    this.startTurn(player, true);
  }

  startTurn(player, instantZombie) {
    this.active = player;
    this.state = 'aiming';
    player.resetJumps();
    this.turnTimer.reset();
    const weapon = getWeapon(player.team.weaponId);
    this.aim.reset(weapon);
    this.aim.clear();
    this.players.forEach((p) => p.setActive(p === player));
    this.hud.setTurn(player);
    this.syncWeaponHud();
    if (weapon.type === 'chicken') this.hud.setChicken(weapon.timeout);
    else if (weapon.type === 'napalm') this.hud.setNapalm(this.napalmZone, weapon.zones);
    else this.hud.setAim(this.aim.angle, this.aim.power);
    if (!instantZombie) this.sfx.turn();
  }

  syncWeaponHud() {
    const team = this.active.team;
    const weapon = getWeapon(team.weaponId);
    this.hud.setWeapon(weapon, team.ammo[weapon.id]);
  }

  togglePause() {
    if (this.state === 'gameover') return;
    this.paused = !this.paused;
    this.pauseOverlay.setVisible(this.paused);
    if (this.paused) {
      this.physics.pause();
      this.tweens.pauseAll();
      this.time.paused = true;
      this.sound.pauseAll();
      this.sfx.pause();
    } else {
      this.physics.resume();
      this.tweens.resumeAll();
      this.time.paused = false;
      this.sound.resumeAll();
      this.sfx.unpause();
    }
  }

  update(time, delta) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.P)) this.togglePause();
    if (this.paused) return;

    const dt = delta / 1000;
    this.sky.update(delta);
    this.smokeTrail.update(delta);
    this.music.update(this.sky.nightFactor);

    if (Phaser.Input.Keyboard.JustDown(this.keys.M)) {
      this.sfx.toggleMute();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.H)) {
      this.hud.controls.toggle();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.T)) {
      this.fullTrajectory = !this.fullTrajectory;
    }

    if (this.state === 'gameover') {
      if (Phaser.Input.Keyboard.JustDown(this.keys.R)) this.scene.restart();
      return;
    }

    this.updatePowerups(delta);

    if (this.state === 'aiming') {
      this.turnTimer.update(delta, this.active);
      if (this.turnTimer.remaining <= 0) {
        this.onTurnTimeout();
        return;
      }
      this.updateAiming(dt);
    } else if (this.state === 'firing') {
      this.turnTimer.hide();
      this.updateChicken(delta);
      if (this.napalm) this.napalm.update(delta);
      if (this.projectile) this.projectile.update(delta);
      this.fragments = this.fragments.filter((fragment) => {
        fragment.update(delta);
        return !fragment.dead;
      });
      this.players.forEach((p) => p.update(false, {}));
      if (this.batTarget) this.updateBatTarget();
    }
  }

  updatePowerups(delta) {
    if (!this.powerups.length) return;
    this.powerups = this.powerups.filter((powerup) => {
      powerup.update(delta);
      return !powerup.dead;
    });
  }

  maybeSpawnPowerup() {
    const powerup = maybeDropPowerup(
      this,
      this.terrain,
      this.players,
      (drop, player) => this.collectPowerup(drop, player),
    );
    if (powerup) this.powerups.push(powerup);
  }

  collectPowerup(powerup, player) {
    if (powerup.kind === 'weapon') {
      const weapon = powerup.weapon;
      addWeaponAmmo(player.team, weapon);
      showPickupText(this, player.x, player.y, `¡${weapon.name}!`, '#ffe066');
      this.sfx.jump();
    } else if (powerup.kind === 'bomb') {
      explode(
        this,
        this.terrain,
        this.players,
        player.x,
        player.y,
        null,
        POWERUP.bombRadius,
        POWERUP.bombDamage,
      );
      if (this.state === 'aiming') {
        this.state = 'firing';
        this.aim.clear();
        this.time.delayedCall(900, () => this.afterAction());
      }
    } else {
      const gained = player.heal(POWERUP.heal, POWERUP.extra, POWERUP.maxHealth);
      const label = gained > 0 ? `+${gained} vida` : '¡Vida al máximo!';
      showPickupText(this, player.x, player.y, label, '#5fd35f');
      if (gained > 0) this.sfx.jump();
    }

    this.hud.refreshTeams();
    if (this.state === 'aiming' && this.active?.alive && player.team === this.active.team) {
      this.syncWeaponHud();
    }
  }

  updateChicken(delta) {
    const chicken = this.chicken;
    if (!chicken) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
      const now = this.time.now;
      if (now - this.chickenLastHop <= chicken.doublePressMs) {
        chicken.explode();
        return;
      }
      this.chickenLastHop = now;
      chicken.hop();
    }

    chicken.update(delta);
    if (chicken.dead || !this.chicken) return;
    if (chicken.offscreen()) {
      chicken.remove();
      this.chicken = null;
      this.onMiss();
      return;
    }
    this.hud.setChicken(chicken.remaining());
  }

  updateBatTarget() {
    const target = this.batTarget;
    if (target.launched && target.alive) return;
    this.batTarget = null;
    const killed = target.alive ? [] : [target];
    if (!this.attacker?.zombie && !this.attacker?.danceTimer && celebrateKill(this.attacker, killed)) {
      this.sfx.dance();
    }
    this.hud.refreshTeams();
    this.time.delayedCall(900, () => this.afterAction());
  }

  updateAiming(dt) {
    const keys = this.keys;

    if (Phaser.Input.Keyboard.JustDown(keys.I)) {
      this.aim.clear();
      this.afterAction();
      return;
    }

    let input = {
      left: keys.LEFT.isDown,
      right: keys.RIGHT.isDown,
      up: keys.UP.isDown,
      down: keys.DOWN.isDown,
      powerUp: keys.W.isDown,
      powerDown: keys.S.isDown,
      jump: Phaser.Input.Keyboard.JustDown(keys.SPACE),
    };

    if (Phaser.Input.Keyboard.JustDown(keys.K)) suicide(this.players, this.active);
    if (Phaser.Input.Keyboard.JustDown(keys.Q)) {
      const before = this.active.team.weaponId;
      cycleWeapon(this.active.team);
      if (this.active.team.weaponId !== before) this.sfx.reload();
      this.syncWeaponHud();
    }

    const weapon = getWeapon(this.active.team.weaponId);
    if (weapon.type === 'napalm') {
      if (Phaser.Input.Keyboard.JustDown(keys.LEFT)) {
        this.napalmZone = (this.napalmZone + weapon.zones - 1) % weapon.zones;
      }
      if (Phaser.Input.Keyboard.JustDown(keys.RIGHT)) {
        this.napalmZone = (this.napalmZone + 1) % weapon.zones;
      }
      input = { ...input, left: false, right: false, up: false, down: false, powerUp: false, powerDown: false };
    }

    this.active.update(true, input);
    if (weapon.type === 'chicken') {
      this.aim.clear();
      this.hud.setChicken(weapon.timeout);
    } else if (weapon.type === 'napalm') {
      this.hud.setNapalm(this.napalmZone, weapon.zones);
      this.aim.draw(this.active, weapon, null, this.fullTrajectory, this.napalmZone);
    } else {
      this.aim.update(input, dt, weapon);
      this.hud.setAim(this.aim.angle, this.aim.power);
      const target = weapon.type === 'melee' ? findBatTarget(this.active, this.players) : null;
      this.aim.draw(this.active, weapon, target, this.fullTrajectory);
    }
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
    const weapon = consumeWeapon(this.active.team);
    this.firedWeapon = weapon;
    this.syncWeaponHud();

    if (weapon.type === 'melee') {
      this.projectile = null;
      this.batTarget = strikeWithBat(
        this,
        this.active,
        this.aim.angle,
        weapon,
        this.players,
      );
      if (!this.batTarget) this.time.delayedCall(450, () => this.afterAction());
      return;
    }

    if (weapon.type === 'chicken') {
      this.projectile = null;
      this.chickenLastHop = -Infinity;
      this.chicken = spawnChicken(
        this,
        this.terrain,
        this.players,
        this.active,
        weapon,
        (x, y) => {
          this.chicken = null;
          this.onImpact(x, y);
        },
        () => this.sfx.cluck(),
      );
      return;
    }

    if (weapon.type === 'napalm') {
      this.projectile = null;
      this.napalm = new NapalmStrike(
        this,
        this.terrain,
        this.players,
        this.napalmZone,
        weapon,
        this.active,
        {
          onBombImpact: (x, y) => this.onNapalmImpact(x, y, weapon),
          onFireDamage: (killed) => this.onNapalmFireDamage(killed),
          onDone: () => {
            this.napalm = null;
            this.time.delayedCall(900, () => this.afterAction());
          },
        },
      );
      return;
    }

    this.sfx.shot();
    if (weapon.recoilMin != null) {
      const t = this.aim.power / 100;
      const recoil = weapon.recoilMin + t * (weapon.recoilMax - weapon.recoilMin);
      this.active.applyImpulse(-this.active.facing * recoil);
    }
    const muzzle = this.active.muzzle();
    const velocity = this.aim.velocity(this.active, weapon);

    if (weapon.type === 'grenade') {
      this.projectile = new Grenade(
        this,
        this.terrain,
        muzzle.x,
        muzzle.y,
        velocity.x,
        velocity.y,
        weapon.fuse,
        (x, y) => this.onImpact(x, y),
        weapon.variant,
      );
      return;
    }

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

  onTurnTimeout() {
    this.aim.clear();
    this.turnTimer.hide();
    this.sfx.timeout();
    this.afterAction();
  }

  onMiss() {
    this.projectile = null;
    this.time.delayedCall(900, () => this.afterAction());
  }

  onImpact(x, y) {
    this.projectile = null;
    const weapon = this.firedWeapon;
    const killed = explode(
      this,
      this.terrain,
      this.players,
      x,
      y,
      this.attacker,
      weapon?.radius,
      zombieDamage(this.attacker, weapon?.maxDamage),
    );
    if (!this.attacker?.zombie && !this.attacker?.danceTimer && celebrateKill(this.attacker, killed)) {
      this.sfx.dance();
    }
    this.hud.refreshTeams();

    if (weapon?.fragments) {
      const config = weapon.fragments;
      this.fragments = spawnFragments(
        this,
        this.terrain,
        x,
        y,
        config,
        (fx, fy) => this.onFragmentImpact(fx, fy, config),
      );
    }

    this.time.delayedCall(900, () => this.afterAction());
  }

  onNapalmImpact(x, y, weapon) {
    const killed = explode(
      this,
      this.terrain,
      this.players,
      x,
      y,
      this.attacker,
      weapon.bombRadius,
      zombieDamage(this.attacker, weapon.bombDamage),
    );
    if (!this.attacker?.zombie && !this.attacker?.danceTimer && celebrateKill(this.attacker, killed)) {
      this.sfx.dance();
    }
    this.hud.refreshTeams();
  }

  onNapalmFireDamage(killed) {
    if (!this.attacker?.zombie && !this.attacker?.danceTimer && celebrateKill(this.attacker, killed)) {
      this.sfx.dance();
    }
    this.hud.refreshTeams();
  }

  onFragmentImpact(x, y, config) {
    const killed = explode(
      this,
      this.terrain,
      this.players,
      x,
      y,
      this.attacker,
      config.radius,
      zombieDamage(this.attacker, config.maxDamage),
    );
    if (!this.attacker?.zombie && !this.attacker?.danceTimer && celebrateKill(this.attacker, killed)) {
      this.sfx.dance();
    }
    this.hud.refreshTeams();
  }

  afterAction() {
    if (this.fragments.length) {
      this.time.delayedCall(80, () => this.afterAction());
      return;
    }
    if (this.active?.zombie) explodeZombie(this.active);
    this.hud.refreshTeams();
    const survivors = this.teams.filter((team) => team.players.some((p) => p.alive));

    if (survivors.length <= 1) {
      finishGame(this, survivors[0]);
      return;
    }

    // Si acaba de revivir algún zombi, dispara ya; después se reanuda el orden normal.
    const zombie = this.players.find((p) => p.alive && p.zombie);
    if (zombie) {
      this.startZombieTurn(zombie);
      return;
    }

    this.maybeSpawnPowerup();
    this.beginTurn();
  }
}

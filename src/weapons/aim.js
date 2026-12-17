// Apuntado: ángulo, potencia y previsualización de la trayectoria.
import Phaser from 'phaser';
import { W, H, WEAPON } from '../config.js';

export class Aim {
  constructor(scene, terrain) {
    this.scene = scene;
    this.terrain = terrain;
    this.graphics = scene.add.graphics().setDepth(8);
    this.reset();
  }

  reset(weapon = null) {
    this.angle = WEAPON.defaultAngle;
    this.power = weapon?.fixedPower ?? WEAPON.defaultPower;
  }

  update(input, dt, weapon = null) {
    if (input.up) this.angle += 70 * dt;
    if (input.down) this.angle -= 70 * dt;
    if (weapon?.fixedPower != null) {
      this.power = weapon.fixedPower;
    } else {
      if (input.powerUp) this.power += 55 * dt;
      if (input.powerDown) this.power -= 55 * dt;
    }

    this.angle = Phaser.Math.Clamp(this.angle, WEAPON.angleMin, WEAPON.angleMax);
    this.power = Phaser.Math.Clamp(this.power, WEAPON.powerMin, WEAPON.powerMax);
  }

  velocity(player, weapon = null) {
    const radians = Phaser.Math.DegToRad(this.angle);
    if (weapon?.speed != null) {
      return {
        x: Math.cos(radians) * weapon.speed * player.facing,
        y: -Math.sin(radians) * weapon.speed,
      };
    }
    const speedMin = weapon?.speedMin ?? WEAPON.speedMin;
    const speedMax = weapon?.speedMax ?? WEAPON.speedMax;
    const t = this.power / 100;
    const speed = speedMin + t * (speedMax - speedMin);
    return {
      x: Math.cos(radians) * speed * player.facing,
      y: -Math.sin(radians) * speed,
    };
  }

  draw(player, weapon = null, target = null, fullTrajectory = true, zone = 0) {
    const g = this.graphics;
    g.clear();
    if (!player) return;

    if (weapon?.type === 'napalm') {
      this.drawZone(weapon, zone);
      return;
    }

    const muzzle = player.muzzle();
    const melee = weapon?.type === 'melee';
    const origin = melee ? target : muzzle;

    if (!melee || origin) {
      const v = this.velocity(player, weapon);
      const gravity = weapon?.gravity ?? WEAPON.gravity;
      let x = origin?.x ?? muzzle.x;
      let y = origin?.y ?? muzzle.y;
      let vx = v.x;
      let vy = v.y;
      const dt = 1 / 60;
      const shortAlphas = [0.9, 0.7, 0.5, 0.3];
      let shortDots = 0;

      for (let i = 0; i < 110; i++) {
        vy += gravity * dt;
        x += vx * dt;
        y += vy * dt;
        if (x < 0 || x > W || y > H || this.terrain.solidAt(x, y)) break;
        if (i % 4 === 0) {
          if (fullTrajectory) {
            g.fillStyle(0xffffff, Math.max(0.08, 0.75 - i * 0.006));
            g.fillRect(Math.floor(x / 4) * 4, Math.floor(y / 4) * 4, 4, 4);
          } else if (shortDots < shortAlphas.length) {
            g.fillStyle(0xffffff, shortAlphas[shortDots]);
            g.fillRect(Math.floor(x / 4) * 4, Math.floor(y / 4) * 4, 4, 4);
            shortDots++;
          }
        }
      }
    }

    const radians = Phaser.Math.DegToRad(this.angle);
    g.lineStyle(4, 0x2b2b2b, 1);
    g.lineBetween(
      muzzle.x,
      muzzle.y,
      muzzle.x + Math.cos(radians) * 18 * player.facing,
      muzzle.y - Math.sin(radians) * 18,
    );
  }

  drawZone(weapon, zoneIndex) {
    const g = this.graphics;
    const width = W / weapon.zones;
    const left = zoneIndex * width;
    const right = left + width;

    g.fillStyle(0xff6a2a, 0.16);
    g.fillRect(left, 0, width, H);
    g.fillStyle(0xffb33c, 0.9);
    for (let y = 0; y < H; y += 16) {
      g.fillRect(left, y, 4, 8);
      g.fillRect(right - 4, y, 4, 8);
    }
    g.fillRect(left, 0, width, 4);
    g.fillRect(left, H - 4, width, 4);
  }

  clear() {
    this.graphics.clear();
  }
}

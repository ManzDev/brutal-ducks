// Apuntado: ángulo, potencia y previsualización de la trayectoria.
import Phaser from 'phaser';
import { W, H, WEAPON } from './config.js';

export class Aim {
  constructor(scene, terrain) {
    this.scene = scene;
    this.terrain = terrain;
    this.graphics = scene.add.graphics().setDepth(8);
    this.reset();
  }

  reset() {
    this.angle = WEAPON.defaultAngle;
    this.power = WEAPON.defaultPower;
  }

  update(input, dt) {
    if (input.up) this.angle += 70 * dt;
    if (input.down) this.angle -= 70 * dt;
    if (input.powerUp) this.power += 55 * dt;
    if (input.powerDown) this.power -= 55 * dt;

    this.angle = Phaser.Math.Clamp(this.angle, WEAPON.angleMin, WEAPON.angleMax);
    this.power = Phaser.Math.Clamp(this.power, WEAPON.powerMin, WEAPON.powerMax);
  }

  velocity(player) {
    const radians = Phaser.Math.DegToRad(this.angle);
    const t = this.power / 100;
    const speed = WEAPON.speedMin + t * (WEAPON.speedMax - WEAPON.speedMin);
    return {
      x: Math.cos(radians) * speed * player.facing,
      y: -Math.sin(radians) * speed,
    };
  }

  draw(player) {
    const g = this.graphics;
    g.clear();
    if (!player) return;

    const muzzle = player.muzzle();
    const v = this.velocity(player);
    let x = muzzle.x;
    let y = muzzle.y;
    let vx = v.x;
    let vy = v.y;
    const dt = 1 / 60;

    for (let i = 0; i < 110; i++) {
      vy += WEAPON.gravity * dt;
      x += vx * dt;
      y += vy * dt;
      if (x < 0 || x > W || y > H || this.terrain.solidAt(x, y)) break;
      if (i % 4 === 0) {
        g.fillStyle(0xffffff, Math.max(0.08, 0.75 - i * 0.006));
        g.fillRect(Math.floor(x / 4) * 4, Math.floor(y / 4) * 4, 4, 4);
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

  clear() {
    this.graphics.clear();
  }
}

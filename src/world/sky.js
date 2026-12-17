// Fondo de cielo con ciclo dinámico de día y noche, sol, luna, nubes y luz volumétrica.
import Phaser from 'phaser';
import { W, H, COLORS } from '../config.js';
import { drawCloud, drawSun, drawMoon } from './pixelCloud.js';

const DAY_TO_NIGHT_MS = 60000;
const CYCLE_MS = DAY_TO_NIGHT_MS * 2;
const HORIZON_Y = H * 0.58;
const ORBIT_X = W * 0.43;
const ORBIT_Y = H * 0.4;

// Claves del ciclo completo (0 = mediodía, 0.5 = medianoche, 1 = mediodía).
const KEYFRAMES = [
  { t: 0.0, top: COLORS.skyTop, bottom: COLORS.skyBottom, cloud: 1, night: 0 },
  { t: 0.2, top: 0x68a8d8, bottom: 0xf0d7a8, cloud: 1, night: 0.02 },
  { t: 0.25, top: 0x5b5fa8, bottom: 0xff9a5a, cloud: 0.45, night: 0.12 },
  { t: 0.33, top: 0x1d2755, bottom: 0x6b4568, cloud: 0.08, night: 0.24 },
  { t: 0.5, top: 0x081226, bottom: 0x152445, cloud: 0, night: 0.3 },
  { t: 0.67, top: 0x152045, bottom: 0x543a5c, cloud: 0.08, night: 0.24 },
  { t: 0.75, top: 0x5b5fa8, bottom: 0xffa36a, cloud: 0.45, night: 0.12 },
  { t: 0.8, top: 0x68a8d8, bottom: 0xf0d7b0, cloud: 1, night: 0.02 },
  { t: 1.0, top: COLORS.skyTop, bottom: COLORS.skyBottom, cloud: 1, night: 0 },
];

function lerp(a, b, f) {
  return a + (b - a) * f;
}

function lerpColor(a, b, f) {
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (Math.round(lerp(ar, br, f)) << 16) | (Math.round(lerp(ag, bg, f)) << 8) | Math.round(lerp(ab, bb, f));
}

function sample(t) {
  let i = 0;
  while (i < KEYFRAMES.length - 2 && t > KEYFRAMES[i + 1].t) i++;
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  const f = (t - a.t) / (b.t - a.t);
  return {
    top: lerpColor(a.top, b.top, f),
    bottom: lerpColor(a.bottom, b.bottom, f),
    cloud: lerp(a.cloud, b.cloud, f),
    night: lerp(a.night, b.night, f),
  };
}

class Sky {
  constructor(scene) {
    this.elapsed = 0;
    this.nightFactor = 0;
    this.bg = scene.add.graphics().setDepth(0);
    this.sun = drawSun(scene, 0, 0);
    this.moon = drawMoon(scene, 0, 0);
    this.clouds = [];
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 240 + Math.random() * 40;
      const y = 44 + Math.random() * 108;
      this.clouds.push(drawCloud(scene, x, y, 0.8 + Math.random() * 0.4));
    }
    // Luz volumétrica suave (no pixel art) por encima del cielo y las nubes.
    this.light = scene.add
      .graphics()
      .setDepth(1.5)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.nightOverlay = scene.add
      .rectangle(W / 2, H / 2, W, H, 0x081226, 1)
      .setDepth(15)
      .setAlpha(0);
    this.render();
  }

  update(delta) {
    this.elapsed = (this.elapsed + delta) % CYCLE_MS;
    this.render();
  }

  render() {
    const t = this.elapsed / CYCLE_MS;
    const sky = sample(t);
    const bg = this.bg;
    bg.clear();
    bg.fillGradientStyle(sky.top, sky.top, sky.bottom, sky.bottom, 1);
    bg.fillRect(0, 0, W, H);

    const angle = Math.PI * 2 * t - Math.PI / 2;
    this.nightFactor = (1 + Math.sin(angle)) / 2;
    const sunX = W * 0.5 + Math.cos(angle) * ORBIT_X;
    const sunY = HORIZON_Y + Math.sin(angle) * ORBIT_Y;
    const moonX = W * 0.5 - Math.cos(angle) * ORBIT_X;
    const moonY = HORIZON_Y - Math.sin(angle) * ORBIT_Y;

    const sunAlpha = this.placeBody(this.sun, sunX, sunY);
    this.placeBody(this.moon, moonX, moonY);
    this.drawSunLight(sunX, sunY, sunAlpha);

    for (const cloud of this.clouds) cloud.setAlpha(sky.cloud);
    this.nightOverlay.setAlpha(sky.night);
  }

  placeBody(body, x, y) {
    const alpha = Math.max(0, Math.min(1, (HORIZON_Y - y) / 28));
    body.setPosition(x, y).setAlpha(alpha).setVisible(alpha > 0.01);
    return alpha;
  }

  // Haces radiales y halo aditivo que siguen al sol y se tiñen al atardecer.
  drawSunLight(x, y, strength) {
    const g = this.light;
    g.clear();
    if (strength <= 0.01) return;

    const height = Math.max(0, Math.min(1, (HORIZON_Y - y) / ORBIT_Y));
    const warmth = 1 - height;
    const rayColor = lerpColor(0xfff1b8, 0xffa45a, warmth);
    const glowColor = lerpColor(0xfff6cc, 0xffb066, warmth);
    const power = strength * (0.55 + warmth * 0.35);
    const time = this.elapsed / 1000;

    for (let i = 1; i <= 12; i++) {
      g.fillStyle(glowColor, 0.022 * power);
      g.fillCircle(x, y, 24 + i * 24);
    }

    const rays = 9;
    const length = 1500;
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2 + 0.35 + Math.sin(time * 0.18 + i * 1.7) * 0.05;
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.13 + i * 2.1);
      for (let layer = 0; layer < 4; layer++) {
        const spread = 0.05 * (1 + layer * 0.8);
        const alpha = 0.03 * power * (0.55 + 0.45 * pulse) * (1 - layer / 5);
        const a1 = angle - spread;
        const a2 = angle + spread;
        g.fillStyle(rayColor, alpha);
        g.fillTriangle(
          x,
          y,
          x + Math.cos(a1) * length,
          y + Math.sin(a1) * length,
          x + Math.cos(a2) * length,
          y + Math.sin(a2) * length,
        );
      }
    }
  }
}

export function drawSky(scene) {
  return new Sky(scene);
}

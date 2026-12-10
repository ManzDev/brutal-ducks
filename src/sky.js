// Fondo de cielo con sol y nubes pixel art.
import { W, H, COLORS } from './config.js';
import { drawCloud, drawSun } from './pixelCloud.js';

export function drawSky(scene) {
  const g = scene.add.graphics().setDepth(0);
  g.fillGradientStyle(COLORS.skyTop, COLORS.skyTop, COLORS.skyBottom, COLORS.skyBottom, 1);
  g.fillRect(0, 0, W, H);

  drawSun(scene, W - 120, 96);

  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 240 + Math.random() * 40;
    const y = 44 + Math.random() * 108;
    drawCloud(scene, x, y, 0.8 + Math.random() * 0.4);
  }
}

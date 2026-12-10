// Fondo de cielo, sol y nubes.
import { W, H, COLORS } from './config.js';

export function drawSky(scene) {
  const g = scene.add.graphics().setDepth(0);
  g.fillGradientStyle(COLORS.skyTop, COLORS.skyTop, COLORS.skyBottom, COLORS.skyBottom, 1);
  g.fillRect(0, 0, W, H);

  scene.add.circle(W - 110, 90, 42, 0xfff2a8, 0.9).setDepth(1);
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 300 + Math.random() * 90;
    const y = 70 + Math.random() * 120;
    scene.add.ellipse(x, y, 130, 28, 0xffffff, 0.5).setDepth(1);
    scene.add.ellipse(x + 34, y - 10, 96, 24, 0xffffff, 0.5).setDepth(1);
  }
}

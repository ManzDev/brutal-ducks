// Animación de muerte: ángel pato semitransparente que asciende a los cielos.
import { drawAngel } from './angelSprite.js';

export { burnFx } from './burnFx.js';

const CELL = 4;

export function angelFx(scene, x, y, bandana) {
  const g = scene.add.graphics().setDepth(6);
  drawAngel(g, bandana);
  const startX = Math.round(x / CELL) * CELL;
  const startY = Math.round(y / CELL) * CELL;
  g.setPosition(startX, startY);
  g.setAlpha(0.82);

  const state = { t: 0 };
  scene.tweens.add({
    targets: state,
    t: 1,
    duration: 1500,
    ease: 'Linear',
    onUpdate: () => {
      const p = state.t;
      g.setPosition(
        startX + Math.sin(p * Math.PI * 3) * CELL,
        startY - 120 * (1 - (1 - p) ** 2),
      );
      g.setAlpha(0.82 * (1 - p));
    },
    onComplete: () => g.destroy(),
  });
}

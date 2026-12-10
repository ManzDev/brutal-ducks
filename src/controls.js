// Leyenda de teclas en un panel vertical a la izquierda.
import { H } from './config.js';
import { textStyle } from './theme.js';

const LINES = [
  ['← →', 'mover'],
  ['ESPACIO', 'saltar'],
  ['↑ ↓', 'ángulo'],
  ['W S', 'potencia'],
  ['ENTER', 'disparar'],
  ['K', 'suicidarse'],
  ['M', 'sonido'],
  ['R', 'reiniciar'],
];

const X = 14;
const WIDTH = 150;
const LINE_H = 22;

export function createControls(scene) {
  const height = LINES.length * LINE_H + 18;
  const y = H - height - 14;

  const g = scene.add.graphics().setDepth(19);
  g.fillStyle(0x0a1a24, 0.55);
  g.fillRoundedRect(X, y, WIDTH, height, 12);
  g.lineStyle(2, 0xffffff, 0.18);
  g.strokeRoundedRect(X, y, WIDTH, height, 12);

  LINES.forEach(([key, action], i) => {
    const rowY = y + 11 + i * LINE_H;
    scene.add.text(X + 12, rowY, key, textStyle(15, '#ffe28a', '700')).setDepth(20);
    scene.add
      .text(X + WIDTH - 12, rowY, action, textStyle(15, '#ffffff', '500'))
      .setOrigin(1, 0)
      .setDepth(20);
  });
}

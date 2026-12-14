// Leyenda de teclas en un panel vertical a la izquierda.
import { H } from './config.js';
import { textStyle, BODY, FONT_BODY } from './theme.js';

const LINES = [
  ['< >', 'mover'],
  ['ESPACIO', 'saltar'],
  ['^ v', 'ángulo'],
  ['W S', 'potencia'],
  ['ENTER', 'disparar'],
  ['K', 'suicidarse'],
  ['I', 'pasar turno'],
  ['M', 'sonido'],
  ['H', 'ocultar menú'],
  ['R', 'reiniciar'],
];

const X = 14;
const WIDTH = 184;
const LINE_H = 36;

export function createControls(scene) {
  const height = LINES.length * LINE_H + 18;
  const y = H - height - 14;

  const objects = [];

  const g = scene.add.graphics().setDepth(19);
  g.fillStyle(0x0a1a24, 0.55);
  g.fillRoundedRect(X, y, WIDTH, height, 12);
  g.lineStyle(2, 0xffffff, 0.18);
  g.strokeRoundedRect(X, y, WIDTH, height, 12);
  objects.push(g);

  LINES.forEach(([key, action], i) => {
    const rowY = y + 11 + i * LINE_H;
    objects.push(
      scene.add
        .text(X + 12, rowY, key, textStyle(BODY, '#ffe28a', '400', FONT_BODY))
        .setDepth(20),
      scene.add
        .text(X + WIDTH - 12, rowY, action, textStyle(BODY, '#ffffff', '400', FONT_BODY))
        .setOrigin(1, 0)
        .setDepth(20),
    );
  });

  let visible = true;
  return {
    toggle() {
      visible = !visible;
      objects.forEach((obj) => obj.setVisible(visible));
    },
  };
}

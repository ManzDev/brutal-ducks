// Superposición de pausa: oscurece la pantalla y muestra el aviso.
import { W, H } from '../config.js';
import { textStyle, GRID, BODY, FONT_BODY } from '../theme.js';

export class PauseOverlay {
  constructor(scene) {
    this.objects = [
      scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45).setDepth(38),
      scene.add
        .text(W / 2, H / 2 - 20, 'PAUSA', textStyle(GRID * 3, '#ffe28a'))
        .setOrigin(0.5)
        .setDepth(39),
      scene.add
        .text(W / 2, H / 2 + 46, 'Pulsa P para continuar', textStyle(BODY, '#ffffff', '400', FONT_BODY))
        .setOrigin(0.5)
        .setDepth(39),
    ];
    this.setVisible(false);
  }

  setVisible(visible) {
    this.objects.forEach((obj) => obj.setVisible(visible));
  }
}

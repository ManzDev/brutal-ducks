// Contador del tiempo restante del turno, visible encima del pato activo.
import { TURN } from '../config.js';
import { textStyle, BODY, FONT_BODY } from '../theme.js';

export class TurnTimer {
  constructor(scene) {
    this.remaining = TURN.time;
    this.text = scene.add
      .text(0, 0, '', textStyle(BODY, '#ffe28a', '400', FONT_BODY))
      .setOrigin(0.5, 1)
      .setDepth(28)
      .setVisible(false);
  }

  reset() {
    this.remaining = TURN.time;
    this.hide();
  }

  update(delta, player) {
    const left = (this.remaining = Math.max(0, this.remaining - delta / 1000));
    if (!player || !player.alive || left > TURN.warning) {
      this.hide();
      return;
    }
    const seconds = Math.ceil(left);
    this.text.setText(`${seconds}s`);
    this.text.setColor(seconds <= 3 ? '#ff6b5e' : '#ffe28a');
    this.text.setPosition(player.x, player.y - 30);
    this.text.setVisible(true);
  }

  hide() {
    this.text.setVisible(false);
  }
}

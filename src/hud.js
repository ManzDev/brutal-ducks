// Interfaz: equipos, vida, turno, ángulo/potencia y resultado final.
import { W, H } from './config.js';

const FONT = 'monospace';

export class Hud {
  constructor(scene, teams) {
    this.scene = scene;
    this.teams = teams;

    this.panels = teams.map((team, index) => {
      const left = index === 0;
      const text = scene.add
        .text(left ? 16 : W - 16, 12, '', {
          fontFamily: FONT,
          fontSize: '15px',
          color: '#ffffff',
          align: left ? 'left' : 'right',
        })
        .setOrigin(left ? 0 : 1, 0)
        .setDepth(20)
        .setShadow(2, 2, '#000000', 3);
      text.setLineSpacing(3);
      return text;
    });

    this.turnText = scene.add
      .text(W / 2, 12, '', {
        fontFamily: FONT,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0)
      .setDepth(20)
      .setShadow(2, 2, '#000000', 3);

    this.aimText = scene.add
      .text(W / 2, H - 40, '', {
        fontFamily: FONT,
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 1)
      .setDepth(20)
      .setShadow(2, 2, '#000000', 3);

    this.powerBg = scene.add
      .rectangle(W / 2 - 90, H - 24, 180, 12, 0x000000, 0.5)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0xffffff, 0.4)
      .setDepth(20);

    this.powerBar = scene.add
      .rectangle(W / 2 - 88, H - 24, 176, 8, 0xf2c230)
      .setOrigin(0, 0.5)
      .setDepth(21);

    this.controls = scene.add
      .text(16, H - 12, '← → mover   ESPACIO saltar   ↑ ↓ ángulo   W S potencia   ENTER disparar   M sonido', {
        fontFamily: FONT,
        fontSize: '13px',
        color: '#ffffff',
      })
      .setOrigin(0, 1)
      .setDepth(20)
      .setShadow(2, 2, '#000000', 3);

    this.refreshTeams();
  }

  refreshTeams() {
    this.teams.forEach((team, index) => {
      const lines = [team.name];
      for (const player of team.players) {
        const state = player.alive ? '' : '  X';
        const name = player.name.padEnd(13, ' ');
        const health = String(player.health).padStart(3, ' ');
        lines.push(`${name}${health}%${state}`);
      }
      this.panels[index].setText(lines.join('\n'));
    });
  }

  setTurn(player) {
    this.turnText.setText(`Turno de ${player.name}`);
    this.turnText.setColor(colorToHex(player.team.color));
  }

  setAim(angle, power) {
    const degrees = Math.round(angle) || 0;
    const percent = Math.round(power);
    this.aimText.setText(`Ángulo ${degrees}°   Potencia ${percent}%`);
    this.powerBar.setDisplaySize(Math.max(0.5, 1.76 * percent), 8);
    this.powerBar.setFillStyle(percent > 75 ? 0xe0483e : percent > 45 ? 0xf2c230 : 0x6fbf4a);
  }

  showResult(title, color) {
    this.scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45).setDepth(29);
    this.scene.add
      .text(W / 2, H / 2 - 20, title, {
        fontFamily: FONT,
        fontSize: '48px',
        fontStyle: 'bold',
        color: colorToHex(color),
      })
      .setOrigin(0.5)
      .setDepth(30)
      .setShadow(3, 3, '#000000', 6);
    this.scene.add
      .text(W / 2, H / 2 + 42, 'Pulsa R para jugar otra vez', {
        fontFamily: FONT,
        fontSize: '18px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(30);
  }
}

function colorToHex(color) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

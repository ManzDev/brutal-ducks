// Interfaz: equipos, vida, turno, ángulo/potencia y resultado final.
import { W, H } from './config.js';
import { textStyle } from './theme.js';
import { createControls } from './controls.js';

export class Hud {
  constructor(scene, teams) {
    this.scene = scene;
    this.teams = teams;

    this.panels = teams.map((team, index) => {
      const left = index === 0;
      const text = scene.add
        .text(left ? 18 : W - 18, 14, '', {
          ...textStyle(16, '#ffffff'),
          align: left ? 'left' : 'right',
        })
        .setOrigin(left ? 0 : 1, 0)
        .setDepth(20);
      text.setLineSpacing(4);
      return text;
    });

    this.turnText = scene.add
      .text(W / 2, 12, '', textStyle(21, '#ffffff', '700'))
      .setOrigin(0.5, 0)
      .setDepth(20);

    this.aimText = scene.add
      .text(W / 2, H - 42, '', textStyle(18, '#ffffff'))
      .setOrigin(0.5, 1)
      .setDepth(20);

    this.powerBg = scene.add
      .rectangle(W / 2 - 90, H - 24, 180, 12, 0x000000, 0.5)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0xffffff, 0.4)
      .setDepth(20);

    this.powerBar = scene.add
      .rectangle(W / 2 - 88, H - 24, 176, 8, 0xf2c230)
      .setOrigin(0, 0.5)
      .setDepth(21);

    createControls(scene);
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
      .text(W / 2, H / 2 - 20, title, textStyle(54, colorToHex(color), '700'))
      .setOrigin(0.5)
      .setDepth(30);
    this.scene.add
      .text(W / 2, H / 2 + 46, 'Pulsa R para jugar otra vez', textStyle(20, '#ffffff'))
      .setOrigin(0.5)
      .setDepth(30);
  }
}

function colorToHex(color) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

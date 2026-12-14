// Interfaz: equipos, vida, turno, ángulo/potencia y resultado final.
import { W, H } from './config.js';
import { textStyle, GRID, BODY, FONT_BODY } from './theme.js';
import { createControls } from './controls.js';

const MARGIN = 18;
const HEALTH_GAP = 250;
const PANEL_Y = 48;

export class Hud {
  constructor(scene, teams) {
    this.scene = scene;
    this.teams = teams;
    this.panels = teams.map((team, index) => this.createPanel(team, index));

    this.turnText = scene.add
      .text(W / 2, 12, '', textStyle(GRID * 2, '#ffffff'))
      .setOrigin(0.5, 0)
      .setDepth(20);

    this.aimText = scene.add
      .text(W / 2, H - 42, '', textStyle(BODY, '#ffffff', '400', FONT_BODY))
      .setOrigin(0.5, 1)
      .setDepth(20);

    this.powerY = H - 28;
    this.powerX = W / 2 - 88;
    this.powerBg = scene.add
      .rectangle(W / 2, this.powerY, 184, 16, 0x000000, 0.55)
      .setDepth(20);

    this.powerBar = scene.add
      .rectangle(this.powerX, this.powerY, 176, 8, 0xf2c230)
      .setOrigin(0, 0.5)
      .setDepth(21);

    this.controls = createControls(scene);
    this.refreshTeams();
  }

  // Cada equipo usa dos columnas: nombres a un lado y vida pegada al centro.
  createPanel(team, index) {
    const left = index === 0;
    const anchorX = left ? MARGIN : W - MARGIN;
    const healthX = left ? HEALTH_GAP : W - HEALTH_GAP;
    const edge = left ? 0 : 1;

    const title = this.scene.add
      .text(anchorX, 14, team.name, textStyle(BODY, colorToHex(team.color), '400', FONT_BODY))
      .setOrigin(edge, 0)
      .setDepth(20);

    const names = this.scene.add
      .text(anchorX, PANEL_Y, '', textStyle(BODY, '#ffffff', '400', FONT_BODY))
      .setOrigin(edge, 0)
      .setDepth(20);
    names.setLineSpacing(6);

    const health = this.scene.add
      .text(healthX, PANEL_Y, '', textStyle(BODY, '#ffffff', '400', FONT_BODY))
      .setOrigin(left ? 1 : 0, 0)
      .setDepth(20);
    health.setLineSpacing(6);

    return { title, names, health };
  }

  refreshTeams() {
    this.teams.forEach((team, index) => {
      const panel = this.panels[index];
      const names = [];
      const health = [];

      for (const player of team.players) {
        if (!player.alive) names.push(`${player.name} X`);
        else names.push(player.zombie ? `${player.name} Z` : player.name);
        health.push(`${player.health}%`);
      }

      panel.names.setText(names.join('\n'));
      panel.health.setText(health.join('\n'));
    });
  }

  setTurn(player) {
    this.turnText.setText(`Turno de ${player.name}`);
    this.turnText.setColor(colorToHex(player.team.color));
  }

  setAim(angle, power) {
    const degrees = Math.round(angle) || 0;
    const percent = Math.round(power);
    const cells = Math.max(percent > 0 ? 1 : 0, Math.round((percent / 100) * 44));

    this.aimText.setText(`Ángulo ${degrees}°   Potencia ${percent}%`);
    this.powerBar.setVisible(cells > 0);
    if (cells > 0) this.powerBar.setDisplaySize(cells * 4, 8);
    this.powerBar.setFillStyle(percent > 75 ? 0xe0483e : percent > 45 ? 0xf2c230 : 0x6fbf4a);
  }

  showResult(title, color) {
    this.scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45).setDepth(29);
    this.scene.add
      .text(W / 2, H / 2 - 20, title, textStyle(GRID * 3, colorToHex(color)))
      .setOrigin(0.5)
      .setDepth(30);
    this.scene.add
      .text(W / 2, H / 2 + 46, 'Pulsa R para jugar otra vez', textStyle(BODY, '#ffffff', '400', FONT_BODY))
      .setOrigin(0.5)
      .setDepth(30);
  }
}

function colorToHex(color) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

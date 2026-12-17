// Interfaz: equipos, vida, turno, ángulo/potencia y resultado final.
import { W, H } from '../config.js';
import { textStyle, GRID, BODY, FONT_BODY } from '../theme.js';
import { createControls } from './controls.js';
import { TeamPanel } from './teamPanel.js';
import {
  drawWeaponSprite,
  getWeaponIconSize,
} from '../weapons/weaponSprites.js';

const MARGIN = 18;

export class Hud {
  constructor(scene, teams) {
    this.scene = scene;
    this.teams = teams;
    this.panels = teams.map((team, index) => this.createPanel(team, index));

    this.turnText = scene.add
      .text(W / 2, 12, '', textStyle(GRID * 2, '#ffffff'))
      .setOrigin(0.5, 0)
      .setDepth(20);

    this.weaponY = 82;
    this.weaponBg = scene.add.graphics().setDepth(19);
    this.weaponIcon = scene.add.graphics().setDepth(20);
    this.weaponText = scene.add
      .text(0, this.weaponY, '', textStyle(BODY, '#ffffff', '400', FONT_BODY))
      .setOrigin(0, 0.5)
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

  createPanel(team, index) {
    const anchorX = index === 0 ? MARGIN : W - MARGIN;
    return new TeamPanel(this.scene, team, index, anchorX);
  }

  refreshTeams() {
    this.panels.forEach((panel) => panel.refresh());
  }

  setTurn(player) {
    const name = player.zombie ? `${player.name} Z` : player.name;
    this.turnText.setText(`Turno de ${name}`);
    this.turnText.setColor(colorToHex(player.team.color));
  }

  setWeapon(weapon, ammo) {
    const count = Number.isFinite(ammo) ? `x${ammo}` : '∞';
    this.weaponText.setText(`${weapon.name}  ${count}`);
    const gap = 12;
    const icon = getWeaponIconSize(weapon.id);
    const total = icon.width + gap + this.weaponText.width;
    const left = W / 2 - total / 2;
    const boxW = total + 28;
    const boxH = 44;
    this.weaponBg.clear();
    this.weaponBg.fillStyle(0x0a1a24, 0.55);
    this.weaponBg.fillRect(W / 2 - boxW / 2, this.weaponY - boxH / 2, boxW, boxH);
    this.weaponIcon.setPosition(left + icon.width / 2, this.weaponY);
    drawWeaponSprite(this.weaponIcon, weapon.id, 0, 0);
    this.weaponText.setX(left + icon.width + gap);
  }

  setAim(angle, power) {
    const degrees = Math.round(angle) || 0;
    const percent = Math.round(power);
    const cells = Math.max(percent > 0 ? 1 : 0, Math.round((percent / 100) * 44));

    this.aimText.setText(`Ángulo ${degrees}°   Potencia ${percent}%`);
    this.powerBg.setVisible(true);
    this.powerBar.setVisible(cells > 0);
    if (cells > 0) this.powerBar.setDisplaySize(cells * 4, 8);
    this.powerBar.setFillStyle(percent > 75 ? 0xe0483e : percent > 45 ? 0xf2c230 : 0x6fbf4a);
  }

  setChicken(seconds) {
    const left = Math.max(0, seconds).toFixed(1);
    this.aimText.setText(`Gallina  ·  ESPACIO saltar / 2× explotar  ·  ${left}s`);
    this.powerBg.setVisible(false);
    this.powerBar.setVisible(false);
  }

  setNapalm(zone, total) {
    this.aimText.setText(`Napalm  ·  Zona ${zone + 1}/${total}  ·  < > zona  ·  ENTER lanzar`);
    this.powerBg.setVisible(false);
    this.powerBar.setVisible(false);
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

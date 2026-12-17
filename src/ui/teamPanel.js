// Panel de equipo: nombre, barras individuales por pato y barra total del equipo.
import { BODY, FONT_BODY, textStyle } from '../theme.js';

const CELL = 4;
const INDIV_CELLS = 20;
const TEAM_CELLS = 60;
const INDIV_W = INDIV_CELLS * CELL;
const TEAM_W = TEAM_CELLS * CELL;
const GAP = 4;
const INDIV_Y = 48;
const TEAM_Y = 64;

export class TeamPanel {
  constructor(scene, team, index, anchorX) {
    this.team = team;
    this.left = index === 0;
    this.anchorX = anchorX;
    this.title = scene.add
      .text(anchorX, 14, team.name, textStyle(BODY, colorToHex(team.color), '400', FONT_BODY))
      .setOrigin(this.left ? 0 : 1, 0)
      .setDepth(20);
    this.graphics = scene.add.graphics().setDepth(19);
    this.refresh();
  }

  refresh() {
    const g = this.graphics;
    g.clear();
    this.drawIndividuals(g);
    this.drawTeamBar(g);
  }

  drawIndividuals(g) {
    const totalW = INDIV_W * 3 + GAP * 2;
    const startX = this.left ? this.anchorX : this.anchorX - totalW;

    this.team.players.forEach((player, i) => {
      const x = startX + i * (INDIV_W + GAP);
      g.fillStyle(0x0a1a24, 0.55);
      g.fillRect(x, INDIV_Y, INDIV_W, 8);
      if (!player.alive) return;

      const health = player.health;
      const baseCells = Math.max(1, Math.round((Math.min(health, 100) / 100) * 16));
      const color = health > 60 ? 0x5fd35f : health > 30 ? 0xf0c020 : 0xe0483e;
      g.fillStyle(color, 1);
      g.fillRect(x, INDIV_Y, baseCells * CELL, 8);

      if (health > 100) {
        const extraCells = Math.min(4, Math.ceil(((health - 100) / 25) * 4));
        g.fillStyle(0xffd24a, 1);
        g.fillRect(x + 16 * CELL, INDIV_Y, extraCells * CELL, 8);
      }
    });
  }

  drawTeamBar(g) {
    const startX = this.left ? this.anchorX : this.anchorX - TEAM_W;
    g.fillStyle(0x0a1a24, 0.55);
    g.fillRect(startX, TEAM_Y, TEAM_W, 12);

    const maxHealth = this.team.players.length * 100;
    const total = this.team.players.reduce(
      (sum, player) => sum + (player.alive ? player.health : 0),
      0,
    );
    const cells = Math.min(TEAM_CELLS, Math.round((total / maxHealth) * TEAM_CELLS));
    if (cells <= 0) return;
    g.fillStyle(this.team.color, 1);
    g.fillRect(startX, TEAM_Y, cells * CELL, 12);
  }
}

function colorToHex(color) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

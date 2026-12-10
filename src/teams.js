// Crea los equipos y reparte a los patos sobre el terreno.
import { W, TEAM_DEFS } from './config.js';
import { Player } from './player.js';

export function createTeams(scene, terrain) {
  const teams = TEAM_DEFS.map((def) => ({ ...def, players: [] }));

  for (const team of teams) {
    team.spawns.forEach((fraction, i) => {
      const jitter = (Math.random() - 0.5) * 34;
      const x = Math.round(W * fraction + jitter);
      const player = new Player(scene, terrain, team, team.names[i], x);
      team.players.push(player);
    });
  }

  return teams;
}

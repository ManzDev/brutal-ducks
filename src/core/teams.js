// Crea los equipos y reparte a los patos sobre el terreno.
import { W, TEAM_DEFS } from '../config.js';
import { Player } from '../duck/player.js';
import { pickDuckNames } from './duckNames.js';
import { initTeamWeapons } from '../weapons/weapons.js';

export function createTeams(scene, terrain) {
  const names = pickDuckNames(TEAM_DEFS.length * 3);
  const teams = TEAM_DEFS.map((def, index) => {
    const team = {
      ...def,
      names: names.slice(index * 3, index * 3 + 3),
      players: [],
    };
    initTeamWeapons(team);
    return team;
  });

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

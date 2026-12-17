// Crea los equipos y reparte a los patos sobre el terreno.
import { W, TEAM_DEFS, SPAWN_FRACTIONS } from '../config.js';
import { Player } from '../duck/player.js';
import { pickDuckNames } from './duckNames.js';
import { initTeamWeapons } from '../weapons/weapons.js';

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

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

  // Baraja las seis posiciones para mezclar equipos por el mapa.
  const fractions = shuffled(SPAWN_FRACTIONS);
  let slot = 0;
  for (const team of teams) {
    team.names.forEach((name) => {
      const jitter = (Math.random() - 0.5) * 34;
      const x = Math.round(W * fractions[slot++] + jitter);
      const player = new Player(scene, terrain, team, name, x);
      team.players.push(player);
    });
  }

  return teams;
}

// Turnos: alterna equipos y, dentro de cada equipo, rota sus patos vivos.
export class TurnManager {
  constructor(teams) {
    this.teams = teams;
    this.teamIndex = -1;
    this.pointers = teams.map(() => -1);
  }

  next() {
    for (let attempt = 0; attempt < this.teams.length; attempt++) {
      this.teamIndex = (this.teamIndex + 1) % this.teams.length;
      const player = this.nextInTeam(this.teamIndex);
      if (player) return player;
    }
    return null;
  }

  nextInTeam(teamIndex) {
    const players = this.teams[teamIndex].players;
    for (let i = 0; i < players.length; i++) {
      this.pointers[teamIndex] = (this.pointers[teamIndex] + 1) % players.length;
      if (players[this.pointers[teamIndex]].alive) return players[this.pointers[teamIndex]];
    }
    return null;
  }
}

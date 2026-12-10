// Gestiona el orden de turnos: rojo 1, azul 1, rojo 2, azul 2, ...
export class TurnManager {
  constructor(teams) {
    this.queue = [];
    const maxPlayers = Math.max(...teams.map((team) => team.players.length));

    for (let i = 0; i < maxPlayers; i++) {
      for (const team of teams) {
        if (team.players[i]) this.queue.push(team.players[i]);
      }
    }

    this.index = -1;
  }

  next() {
    for (let i = 0; i < this.queue.length; i++) {
      this.index = (this.index + 1) % this.queue.length;
      if (this.queue[this.index].alive) return this.queue[this.index];
    }
    return null;
  }

  get current() {
    return this.queue[this.index] ?? null;
  }
}

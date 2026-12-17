// Efectos de sonido gestionados por el SoundManager de Phaser.
const FILES = {
  shot: 'shot.wav',
  away: 'away.wav',
  explosion: 'explosion.wav',
  jump: 'jump.wav',
  hit: 'hit.wav',
  cluck: 'cluck.wav',
  powerup: 'powerup.wav',
  reload: 'reload.wav',
  death: 'death.wav',
  tomb: 'tomb.wav',
  dance1: 'dance1.wav',
  dance2: 'dance2.wav',
  dance3: 'dance3.wav',
  turn: 'turn.wav',
  timeout: 'timeout.wav',
  pause: 'pause.wav',
  unpause: 'unpause.wav',
  win: 'win.wav',
  musicDay: 'music-day.wav',
  musicNight: 'music-night.wav',
};

export function loadSfx(scene) {
  for (const [key, file] of Object.entries(FILES)) {
    scene.load.audio(key, `audio/${file}`);
  }
}

export class Sfx {
  constructor(scene) {
    this.scene = scene;
    this.volume = 0.7;
    this.muted = false;
  }

  play(key, config = {}) {
    return this.scene.sound.play(key, { volume: this.volume, ...config });
  }

  shot() {
    this.play('shot', { rate: 0.94 + Math.random() * 0.12 });
  }

  away() {
    this.play('away', { volume: this.volume * 0.65 });
  }

  explosion() {
    this.play('explosion', { rate: 0.95 + Math.random() * 0.1 });
  }

  jump() {
    this.play('jump', { volume: this.volume * 0.55 });
  }

  hit() {
    this.play('hit', { volume: this.volume * 0.75 });
  }

  swing() {
    this.play('shot', { volume: this.volume * 0.35, rate: 1.8 });
  }

  cluck() {
    this.play('cluck', { volume: this.volume * 0.55, rate: 0.96 + Math.random() * 0.08 });
  }

  powerup() {
    this.play('powerup', { volume: this.volume * 0.5, rate: 0.94 + Math.random() * 0.12 });
  }

  reload() {
    this.play('reload', { volume: this.volume * 0.5, rate: 0.96 + Math.random() * 0.08 });
  }

  death() {
    this.play('death', { volume: this.volume * 0.8 });
  }

  tombstone() {
    this.play('tomb', { volume: this.volume * 0.55, rate: 0.9 + Math.random() * 0.2 });
  }

  turn() {
    this.play('turn', { volume: this.volume * 0.45 });
  }

  timeout() {
    this.play('timeout', { volume: this.volume * 0.6 });
  }

  pause() {
    this.play('pause', { volume: this.volume * 0.55 });
  }

  unpause() {
    this.play('unpause', { volume: this.volume * 0.55 });
  }

  dance() {
    const track = 1 + Math.floor(Math.random() * 3);
    this.play(`dance${track}`, { volume: this.volume * 0.5 });
  }

  win() {
    this.play('win', { volume: this.volume * 0.8 });
  }

  toggleMute() {
    this.muted = !this.muted;
    this.scene.sound.setMute(this.muted);
    return this.muted;
  }
}

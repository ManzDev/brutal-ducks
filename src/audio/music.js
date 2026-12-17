// Música adaptativa de día y noche con dos pistas sincronizadas y crossfade.
const MUSIC_VOLUME = 0.1;
// Cruce adelantado respecto al atardecer (nightFactor 0.5): la noche entra antes.
const FADE_OFFSET = 0.25;

export class Music {
  constructor(scene) {
    this.scene = scene;
    this.started = false;
    this.day = scene.sound.add('musicDay', { loop: true, volume: 0 });
    this.night = scene.sound.add('musicNight', { loop: true, volume: 0 });
    scene.events.once('shutdown', () => this.stop());
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.day.play();
    this.night.play();
  }

  update(nightFactor) {
    if (!this.started) return;
    const n = Math.max(0, Math.min(1, nightFactor));
    // Primero se apaga el día y después entra la noche: nunca suenan a la vez.
    const dayGain = Math.max(0, (FADE_OFFSET - n) / FADE_OFFSET);
    const nightGain = Math.max(0, (n - FADE_OFFSET) / (1 - FADE_OFFSET));
    this.day.setVolume(dayGain * MUSIC_VOLUME);
    this.night.setVolume(nightGain * MUSIC_VOLUME);
  }

  stop() {
    this.started = false;
    this.day?.destroy();
    this.night?.destroy();
    this.day = null;
    this.night = null;
  }
}

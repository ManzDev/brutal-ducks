// Genera los WAV de efectos con síntesis offline. Uso: node scripts/generate-sfx.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { writeDanceJingles } from './dance-jingles.mjs';

const SR = 44100;
const OUT = 'public/audio';
const TAU = Math.PI * 2;

let seed = 1234567;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

function render(duration, fn) {
  const data = new Float32Array(Math.round(duration * SR));
  for (let i = 0; i < data.length; i++) data[i] = fn(i / SR, i);
  return data;
}

function writeWav(name, data) {
  let peak = 0;
  for (const sample of data) peak = Math.max(peak, Math.abs(sample));
  const gain = peak > 0 ? Math.min(1, 0.85 / peak) : 0;

  const buffer = Buffer.alloc(44 + data.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + data.length * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(SR * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(data.length * 2, 40);

  for (let i = 0; i < data.length; i++) {
    const value = Math.max(-1, Math.min(1, data[i] * gain));
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }

  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, name), buffer);
  console.log(`${name}  ${(buffer.length / 1024).toFixed(1)} KB`);
}

const decay = (t, speed) => Math.exp(-t * speed);
const clip = (value) => Math.tanh(value * 1.4) / Math.tanh(1.4);

writeWav(
  'shot.wav',
  render(0.3, (t) => {
    const frequency = 45 + 190 * decay(t, 10);
    const body = Math.sin(TAU * frequency * t) * decay(t, 9);
    const crack = (random() * 2 - 1) * decay(t, 28) * 0.45;
    return clip((body * 0.9 + crack) * 0.8);
  }),
);

// Silbido descendente de 2 s tipo dibujo animado al caer por un precipicio.
const AWAY_TIME = 2;
const AWAY_K = Math.log(1300 / 170) / AWAY_TIME;
let awayWind = 0;
writeWav(
  'away.wav',
  render(AWAY_TIME, (t) => {
    awayWind += ((random() * 2 - 1) - awayWind) * 0.06;
    const glide = (TAU * 1300 * (1 - Math.exp(-AWAY_K * t))) / AWAY_K;
    const tone = Math.sin(glide) * 0.62 + Math.sin(glide * 2) * 0.14;
    const env = Math.min(1, t / 0.04) * Math.min(1, (AWAY_TIME - t) / 0.3);
    return clip((tone + awayWind * 0.1) * env * 0.55);
  }),
);

writeWav(
  'explosion.wav',
  render(0.85, (t) => {
    let filtered = 0;
    const cutoff = 0.02 + 0.35 * decay(t, 4);
    filtered += ((random() * 2 - 1) - filtered) * cutoff;
    const rumble = Math.sin(TAU * (34 + 30 * decay(t, 3)) * t) * decay(t, 4.5);
    const tail = Math.sin(TAU * 70 * t) * decay(t, 3) * 0.2;
    return clip((filtered * 1.8 + rumble * 0.8 + tail) * decay(t, 2.2));
  }),
);

writeWav(
  'jump.wav',
  render(0.13, (t) => {
    const frequency = 380 + 420 * Math.min(1, t / 0.09);
    const tone = Math.sin(TAU * frequency * t) * decay(t, 24);
    return clip(tone * 0.55);
  }),
);

writeWav(
  'hit.wav',
  render(0.18, (t) => {
    const thud = Math.sin(TAU * 120 * t) * decay(t, 18);
    const noise = (random() * 2 - 1) * decay(t, 40) * 0.5;
    return clip((thud * 0.8 + noise) * 0.9);
  }),
);

// Cacareo 8-bit: dos sílabas de onda cuadrada con envolvente rápida.
let cluckPhase = 0;
writeWav(
  'cluck.wav',
  render(0.36, (t) => {
    let frequency = 0;
    let env = 0;
    if (t < 0.12) {
      const u = t / 0.12;
      frequency = 560 + 280 * u;
      env = 1 - u;
    } else if (t > 0.18) {
      const u = (t - 0.18) / 0.18;
      frequency = 760 - 380 * u + Math.sin(TAU * 28 * t) * 35;
      env = (1 - u) * (1 - u);
    }
    if (frequency > 0) cluckPhase += frequency / SR;
    const square = Math.sin(TAU * cluckPhase) >= 0 ? 1 : -1;
    return Math.round(square * env * 0.45 * 12) / 12;
  }),
);

// Recarga 8-bit: doble clic seco de cerrojo con onda cuadrada.
let reloadPhase = 0;
writeWav(
  'reload.wav',
  render(0.24, (t) => {
    let frequency = 0;
    let env = 0;
    if (t < 0.06) {
      const u = t / 0.06;
      frequency = 320 - 90 * u;
      env = 1 - u;
    } else if (t > 0.1 && t < 0.19) {
      const u = (t - 0.1) / 0.09;
      frequency = 480 + 220 * u;
      env = (1 - u) * (1 - u);
    }
    if (frequency > 0) reloadPhase += frequency / SR;
    const square = Math.sin(TAU * reloadPhase) >= 0 ? 1 : -1;
    return Math.round(square * env * 0.42 * 12) / 12;
  }),
);

// Golpecito de madera al caer y rebotar un powerup.
writeWav(
  'powerup.wav',
  render(0.2, (t) => {
    const frequency = 150 + 170 * decay(t, 12);
    const tone = Math.sin(TAU * frequency * t) * decay(t, 16);
    const knock = Math.sin(TAU * frequency * 1.5 * t) * decay(t, 26) * 0.25;
    return clip((tone * 0.8 + knock) * 0.75);
  }),
);

writeWav(
  'death.wav',
  render(0.55, (t) => {
    const frequency = 70 + 280 * decay(t, 5);
    const vibrato = Math.sin(TAU * 14 * t) * 6;
    const phase = TAU * frequency * t + vibrato;
    const tone = Math.sign(Math.sin(phase + vibrato)) * 0.45 + Math.sin(phase) * 0.55;
    return clip(tone * decay(t, 4.2) * 0.7);
  }),
);

writeWav(
  'turn.wav',
  render(0.16, (t) => {
    const notes = t < 0.07 ? 659 : 880;
    const local = t < 0.07 ? t : t - 0.07;
    return clip(Math.sin(TAU * notes * t) * decay(local, 22) * 0.35);
  }),
);

// Sonidito descendente de perder al agotarse el tiempo del turno.
writeWav(
  'timeout.wav',
  render(0.5, (t) => {
    const notes = [440, 349.23, 261.63];
    const index = Math.min(2, Math.floor(t / 0.16));
    const local = t - index * 0.16;
    const phase = TAU * notes[index] * local;
    const square = Math.sin(phase) >= 0 ? 1 : -1;
    const triangle = Math.asin(Math.sin(phase)) * (2 / Math.PI);
    return clip((square * 0.3 + triangle * 0.7) * decay(local, 6) * 0.5);
  }),
);

// Pausa y reanudación: dos notas 8-bit, descendentes al pausar y ascendentes al volver.
function writePauseTone(name, notes) {
  writeWav(
    name,
    render(0.24, (t) => {
      const index = Math.min(notes.length - 1, Math.floor(t / 0.1));
      const local = t - index * 0.1;
      const frequency = notes[index];
      const square = Math.sin(TAU * frequency * t) >= 0 ? 1 : -1;
      const triangle = Math.asin(Math.sin(TAU * frequency * t)) * (2 / Math.PI);
      return clip((square * 0.35 + triangle * 0.65) * decay(local, 14) * 0.55);
    }),
  );
}

writePauseTone('pause.wav', [784, 523.25]);
writePauseTone('unpause.wav', [523.25, 784]);

writeWav(
  'tomb.wav',
  render(0.18, (t) => {
    const frequency = 55 + 150 * decay(t, 9);
    const thud = Math.sin(TAU * frequency * t) * decay(t, 18);
    const noise = (random() * 2 - 1) * decay(t, 45) * 0.25;
    return clip((thud + noise) * 0.8);
  }),
);

// Tres melodías cortas de "baile de victoria"; el juego elige una al azar.
writeDanceJingles(writeWav, render, clip, decay);

writeWav(
  'win.wav',
  render(0.8, (t) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const start = Math.floor(t / 0.16) * 0.16;
    const index = Math.min(3, Math.floor(t / 0.16));
    const local = t - start;
    const tone = Math.sin(TAU * notes[index] * t) + Math.sin(TAU * notes[index] * 2 * t) * 0.25;
    return clip(tone * decay(local, 9) * 0.35);
  }),
);

// Sintetizador 8 bits offline: pulsos, triángulo y ruido con bucle sin cortes.
export const MUSIC_SR = 22050;
const TAU = Math.PI * 2;
const NOTES = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

function noteFreq(name) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`Nota inválida: ${name}`);
  const midi = (Number(m[2]) + 1) * 12 + NOTES[m[1]];
  return 440 * 2 ** ((midi - 69) / 12);
}

function parseBar(bar) {
  const events = [];
  let step = 0;
  for (const token of bar.trim().split(/\s+/)) {
    const [name, len = '1'] = token.split(':');
    const dur = Number(len);
    if (name !== '.' && name !== '-') events.push({ step, dur, name });
    step += dur;
  }
  return events;
}

function addTone(out, total, start, durSamples, freq, channel, waveform, sr) {
  const gate = Math.max(1, Math.round(durSamples * (channel.gate ?? 0.9)));
  const release = Math.max(1, Math.round(0.035 * sr));
  const attack = Math.max(1, Math.round((channel.attack ?? 0.004) * sr));
  const length = gate + release;
  const decay = channel.decay ?? 0;
  const vibrato = channel.vibrato ?? 0;
  const duty = channel.duty ?? 0.5;
  const lowpass = channel.lowpass ?? 0;
  const startIndex = Math.round(start);
  let phase = 0;
  let filtered = 0;

  for (let i = 0; i < length; i++) {
    const t = i / sr;
    let env = Math.min(1, i / attack);
    if (i > gate) env *= Math.max(0, 1 - (i - gate) / release);
    if (decay) env *= Math.exp(-t * decay);
    let f = freq;
    if (vibrato) f *= 1 + vibrato * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.12);
    phase += f / sr;
    phase -= Math.floor(phase);
    let value = waveform === 'pulse' ? (phase < duty ? 1 : -1) : 4 * Math.abs(phase - 0.5) - 1;
    if (lowpass) {
      filtered += (value - filtered) * lowpass;
      value = filtered;
    }
    out[(startIndex + i) % total] += value * env * channel.volume;
  }
}

function renderNotes(out, total, channel, sr, stepSamples) {
  channel.bars.forEach((bar, barIndex) => {
    for (const ev of parseBar(bar)) {
      const start = (barIndex * 16 + ev.step) * stepSamples;
      addTone(out, total, start, ev.dur * stepSamples, noteFreq(ev.name), channel, channel.type, sr);
    }
  });
}

function addDrum(out, total, start, char, volume, sr, rng) {
  let prev = 0;
  const startIndex = Math.round(start);
  const specs = { k: [0.16, 16], s: [0.14, 26], h: [0.05, 90], o: [0.14, 25] };
  const spec = specs[char];
  if (!spec) return;
  const [dur, decay] = spec;
  const length = Math.round(dur * sr);
  let phase = 0;

  for (let i = 0; i < length; i++) {
    const t = i / sr;
    const env = Math.exp(-t * decay);
    const noise = rng() * 2 - 1;
    const high = noise - prev;
    prev = noise;
    let value;
    if (char === 'k') {
      const f = 45 + 145 * Math.exp(-t * 24);
      phase += f / sr;
      value = Math.sin(TAU * phase) * 1.1;
    } else if (char === 's') {
      phase += 180 / sr;
      value = noise * 0.65 + Math.sin(TAU * phase) * 0.25;
    } else {
      value = high * (char === 'o' ? 0.22 : 0.28);
    }
    out[(startIndex + i) % total] += value * env * volume;
  }
}

function renderDrums(out, total, channel, sr, stepSamples, rng) {
  channel.bars.forEach((bar, barIndex) => {
    for (let step = 0; step < bar.length; step++) {
      const char = bar[step];
      if (char === '.') continue;
      addDrum(out, total, (barIndex * 16 + step) * stepSamples, char, channel.volume, sr, rng);
    }
  });
}

export function renderSong(song, sr = MUSIC_SR) {
  const stepSec = 60 / song.bpm / 4;
  const stepSamples = stepSec * sr;
  const total = Math.round(song.bars * 16 * stepSamples);
  const out = new Float32Array(total);
  let seed = 987654321;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (const channel of song.channels) {
    if (channel.type === 'drums') renderDrums(out, total, channel, sr, stepSamples, rng);
    else renderNotes(out, total, channel, sr, stepSamples);
  }

  let peak = 0;
  for (const sample of out) peak = Math.max(peak, Math.abs(sample));
  const gain = peak > 0 ? 0.82 / peak : 0;
  for (let i = 0; i < total; i++) out[i] *= gain;
  return out;
}

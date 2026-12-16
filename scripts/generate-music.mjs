// Genera las música 8 bits de día y noche. Uso: node scripts/generate-music.mjs
import { renderSong, MUSIC_SR } from './music/synth.mjs';
import { writeWav } from './music/wav.mjs';

const repeat = (bars, times) => Array.from({ length: times }, () => bars).flat();
const fill = (value, times) => Array.from({ length: times }, () => value);
const arpSparse = (notes) => notes.map((note) => `${note}:4`).join(' ');
const arpCavern = (notes) =>
  `.:2 ${notes[1]}:2 .:2 ${notes[3]}:2 .:2 ${notes[2]}:2 .:2 ${notes[0]}:2`;

const DAY_LEAD = [
  'E4:4 G4:4 C5:4 B4:2 A4:2',
  'D4:4 G4:4 B4:4 A4:2 G4:2',
  'C4:4 E4:4 A4:4 G4:2 E4:2',
  'F4:4 A4:4 C5:4 A4:2 G4:2',
  'G4:4 E4:4 G4:2 A4:2 G4:4',
  'D4:4 G4:4 B4:4 D5:2 B4:2',
  'C4:4 E4:4 A4:2 G4:2 E4:4',
  'F4:4 A4:4 G4:2 E4:2 D4:4',
];

const DAY_ARP = {
  C: arpSparse(['C3', 'E3', 'G3', 'C4']),
  G: arpSparse(['G3', 'B3', 'D4', 'G4']),
  Am: arpSparse(['A3', 'C4', 'E4', 'A4']),
  F: arpSparse(['F3', 'A3', 'C4', 'F4']),
};

const DAY_BASS = {
  C: 'C2:8 G2:4 C2:4',
  G: 'G2:8 D3:4 G2:4',
  Am: 'A2:8 E3:4 A2:4',
  F: 'F2:8 C3:4 F2:4',
};

// Noche: mood misterioso de nivel subterráneo, con melodía propia en Re menor.
const NIGHT_LEAD = [
  'D4:2 .:2 F4:2 .:2 A4:2 .:2 G4:2 .:2',
  'F4:2 .:2 E4:2 .:2 D4:4 .:4',
  'Bb3:2 .:2 D4:2 .:2 F4:2 .:2 E4:2 .:2',
  'C#4:2 .:2 E4:2 .:2 A4:4 .:4',
  'D4:2 .:2 F4:2 .:2 G4:2 .:2 A4:2 .:2',
  'A3:2 .:2 D4:4 .:2 F4:2 .:2 E4:2',
  'Eb4:2 .:2 G4:2 .:2 Bb4:2 .:2 A4:2 .:2',
  'E4:2 .:2 C#4:2 .:2 A3:4 .:4',
];

const NIGHT_ARP = {
  Dm: arpCavern(['A3', 'D4', 'F4', 'A4']),
  Bb: arpCavern(['Bb3', 'D4', 'F4', 'Bb4']),
  A: arpCavern(['A3', 'C#4', 'E4', 'A4']),
  Eb: arpCavern(['Eb3', 'G3', 'Bb3', 'Eb4']),
};

const NIGHT_BASS = {
  Dm: 'D2:2 D3:2 D2:2 .:2 F2:2 D3:2 F2:2 .:2',
  Bb: 'Bb2:2 Bb3:2 Bb2:2 .:2 D3:2 Bb3:2 D3:2 .:2',
  A: 'A2:2 A3:2 A2:2 .:2 C#3:2 A3:2 C#3:2 .:2',
  Eb: 'Eb2:2 Eb3:2 Eb2:2 .:2 G2:2 Eb3:2 G2:2 .:2',
};

const dayChords = repeat(['C', 'G', 'Am', 'F'], 4);
const nightChords = repeat(['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Dm', 'Eb', 'A'], 2);

const daySong = {
  bpm: 84,
  bars: 16,
  channels: [
    {
      type: 'triangle',
      volume: 0.18,
      vibrato: 0.003,
      bars: repeat(DAY_LEAD, 2),
    },
    {
      type: 'pulse',
      duty: 0.5,
      lowpass: 0.15,
      volume: 0.05,
      decay: 3,
      gate: 0.85,
      bars: dayChords.map((c) => DAY_ARP[c]),
    },
    {
      type: 'triangle',
      volume: 0.22,
      bars: dayChords.map((c) => DAY_BASS[c]),
    },
    {
      type: 'drums',
      volume: 0.26,
      bars: fill('k.......s.......', 16),
    },
    {
      type: 'drums',
      volume: 0.07,
      bars: fill('..h...h...h...h.', 16),
    },
  ],
};

const nightSong = {
  bpm: 96,
  bars: 16,
  channels: [
    {
      type: 'pulse',
      duty: 0.5,
      lowpass: 0.18,
      volume: 0.11,
      vibrato: 0.003,
      bars: repeat(NIGHT_LEAD, 2),
    },
    {
      type: 'pulse',
      duty: 0.5,
      lowpass: 0.12,
      volume: 0.035,
      decay: 3,
      gate: 0.6,
      bars: nightChords.map((c) => NIGHT_ARP[c]),
    },
    {
      type: 'triangle',
      volume: 0.23,
      gate: 0.5,
      bars: nightChords.map((c) => NIGHT_BASS[c]),
    },
    {
      type: 'drums',
      volume: 0.22,
      bars: fill('k.......s.......', 16),
    },
    {
      type: 'drums',
      volume: 0.045,
      bars: fill('..h...h...h...h.', 16),
    },
  ],
};

writeWav('music-day.wav', renderSong(daySong), MUSIC_SR);
writeWav('music-night.wav', renderSong(nightSong), MUSIC_SR);

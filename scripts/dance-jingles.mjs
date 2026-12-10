// Melodías cortas de baile de victoria; el juego elige una al azar.
const TAU = Math.PI * 2;

const JINGLES = [
  { notes: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25, 783.99], step: 0.17 },
  { notes: [587.33, 739.99, 880, 1174.66, 880, 739.99, 587.33, 880], step: 0.18 },
  { notes: [392, 493.88, 587.33, 783.99, 587.33, 493.88, 392, 587.33], step: 0.19 },
];

export function writeDanceJingles(writeWav, render, clip, decay) {
  JINGLES.forEach(({ notes, step }, i) => {
    writeWav(
      `dance${i + 1}.wav`,
      render(notes.length * step, (t) => {
        const index = Math.min(notes.length - 1, Math.floor(t / step));
        const frequency = notes[index];
        const local = t - index * step;
        const square = Math.sign(Math.sin(TAU * frequency * t)) * 0.3;
        const tone = Math.sin(TAU * frequency * t) * 0.5 + Math.sin(TAU * frequency * 2 * t) * 0.15;
        return clip((square + tone) * decay(local, 9) * 0.5);
      }),
    );
  });
}

// Escribe WAV mono 16 bits en public/audio.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export function writeWav(name, data, sr) {
  const buffer = Buffer.alloc(44 + data.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + data.length * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sr, 24);
  buffer.writeUInt32LE(sr * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(data.length * 2, 40);

  for (let i = 0; i < data.length; i++) {
    const value = Math.max(-1, Math.min(1, data[i]));
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }

  mkdirSync('public/audio', { recursive: true });
  writeFileSync(join('public/audio', name), buffer);
  console.log(`${name}  ${(buffer.length / 1024).toFixed(1)} KB`);
}

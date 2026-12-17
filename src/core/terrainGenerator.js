// Genera el perfil del terreno con suma de senos y suavizado.
import { COLS, H } from '../config.js';

export function generateHeightmap(cols = COLS, height = H) {
  const phase = Array.from({ length: 5 }, () => Math.random() * Math.PI * 2);
  const map = new Float32Array(cols);

  for (let i = 0; i < cols; i++) {
    const t = i / (cols - 1);
    let y = height * 0.54;
    y -= Math.sin(t * Math.PI * 2 * 1.15 + phase[0]) * height * 0.11;
    y -= Math.sin(t * Math.PI * 2 * 2.6 + phase[1]) * height * 0.055;
    y -= Math.sin(t * Math.PI * 2 * 4.7 + phase[2]) * height * 0.025;
    y += Math.sin(t * Math.PI + phase[3]) * height * 0.06;
    y += (Math.random() - 0.5) * 8;
    map[i] = Math.max(height * 0.24, Math.min(height * 0.72, y));
  }

  return smooth(map, 4);
}

function smooth(map, passes) {
  let current = map;
  for (let pass = 0; pass < passes; pass++) {
    const next = new Float32Array(current.length);
    for (let i = 0; i < current.length; i++) {
      const a = current[Math.max(0, i - 1)];
      const b = current[i];
      const c = current[Math.min(current.length - 1, i + 1)];
      next[i] = (a + b * 2 + c) / 4;
    }
    current = next;
  }
  return current;
}

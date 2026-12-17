// Fuego de Napalm: llamas pixel art que siguen la superficie y se consumen con dithering.
const CELL = 4;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const levelAt = (gx, gy) => (BAYER[(gy & 3) * 4 + (gx & 3)] + 0.5) / 16;

export function drawNapalmFire(g, terrain, patches, time) {
  g.clear();
  for (const patch of patches) {
    const life = Math.max(0, Math.min(1, patch.remaining / patch.total));
    const radius = patch.radius;
    const c0 = Math.floor((patch.x - radius) / CELL);
    const c1 = Math.ceil((patch.x + radius) / CELL);

    for (let col = c0; col <= c1; col++) {
      const cx = col * CELL + CELL / 2;
      const dx = Math.abs(cx - patch.x) / radius;
      if (dx > 1) continue;

      const surface = terrain.surfaceY(cx);
      if (surface === null) continue;

      const pulse = 0.65 + 0.35 * Math.sin(time * 15 + col * 0.9 + patch.seed);
      const height = (1 - dx * 0.65) * (1.2 + 2.2 * life) * pulse;
      const cells = Math.max(1, Math.round(height));
      const baseRow = Math.floor(surface / CELL) - 1;

      for (let k = 0; k < cells; k++) {
        const row = baseRow - k;
        const level = levelAt(col + 64, row + 64);
        const erosion = (1 - life) * (0.55 + 0.45 * dx);
        if (level < erosion) continue;
        if (k === cells - 1 && level > pulse) continue;

        const color = k === 0 ? 0xfff2a8 : k === 1 ? 0xffb33c : k === 2 ? 0xff6a2a : 0xd93a22;
        g.fillStyle(color, 1);
        g.fillRect(col * CELL, row * CELL, CELL, CELL);
      }
    }
  }
}

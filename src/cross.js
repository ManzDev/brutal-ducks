// Cruz de la lápida dibujada con un bitmap de 3x5 celdas (no es un carácter ASCII).
const CROSS = ['010', '010', '111', '010', '010'];
const COLOR = 0x2f2f2f;

export function drawCross(graphics, x, y, pixel = 4) {
  graphics.fillStyle(COLOR, 1);

  CROSS.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      if (row[rx] === '1') graphics.fillRect(x + rx * pixel, y + ry * pixel, pixel, pixel);
    }
  });
}

export const CROSS_WIDTH = 3;
export const CROSS_HEIGHT = 5;

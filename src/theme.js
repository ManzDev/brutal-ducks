// Tipografía y estilos de texto comunes de la interfaz.
// Jersey 10 (rejilla 56/3 px) para turno y título; Jersey 15 (rejilla 27 px)
// para el cuerpo. Cada familia solo se ve nítida en múltiplos de su rejilla.
export const FONT = '"Jersey 10", "Courier New", monospace';
export const FONT_BODY = '"Jersey 15", "Courier New", monospace';
export const GRID = 56 / 3;
export const BODY = 27;

// Contorno negro tipo Monkey Island: Phaser dibuja el trazo y después el relleno,
// así que solo se ve la mitad exterior y el interior queda blanco.
function outlineWidth(size) {
  if (size >= 46) return 8;
  if (size >= 30) return 6;
  return 4;
}

export function textStyle(size, color = '#ffffff', weight = '400', family = FONT) {
  return {
    fontFamily: family,
    fontSize: `${Number(size.toFixed(4))}px`,
    fontStyle: weight,
    color,
    stroke: '#000000',
    strokeThickness: outlineWidth(size),
  };
}

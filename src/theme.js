// Tipografía y estilos de texto comunes de la interfaz.
export const FONT = '"Fredoka", "Trebuchet MS", sans-serif';

export function textStyle(size, color = '#ffffff', weight = '600') {
  return {
    fontFamily: FONT,
    fontSize: `${size}px`,
    fontStyle: weight,
    color,
    stroke: '#000000',
    strokeThickness: Math.max(3, Math.round(size * 0.16)),
  };
}

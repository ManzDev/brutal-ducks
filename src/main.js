// Punto de entrada: configuración de Phaser 4.
import Phaser from 'phaser';
import { W, H, GRAVITY } from './config.js';
import { GameScene } from './scenes/GameScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#87c9ee',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: GRAVITY },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [GameScene],
};

// Espera a que las Jersey estén listas para que los textos no salgan con la fuente de reserva.
async function waitFont() {
  const end = Date.now() + 2500;
  while (Date.now() < end) {
    const linked = [...document.styleSheets].some((sheet) =>
      (sheet.href || '').includes('fonts.googleapis'),
    );
    if (linked && document.fonts) {
      const faces = ['400 16px "Jersey 10"', '400 16px "Jersey 15"'];
      try {
        await Promise.all(faces.map((face) => document.fonts.load(face)));
      } catch {
        // Sin conexión: se usa la fuente de reserva.
      }
      if (faces.every((face) => document.fonts.check(face))) return;
    }
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
}

function boot() {
  const game = new Phaser.Game(config);
  if (import.meta.env.DEV) window.__game = game;
}

waitFont().then(boot, boot);

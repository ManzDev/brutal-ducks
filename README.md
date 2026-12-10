# Ducks

Juego de artillería por turnos inspirado en Worms, hecho con **Phaser 4** y JavaScript (ESM).
Los personajes son patitos representados como cuadrados de colores.

## Ejecutar

```bash
pnpm install
pnpm dev
```

Abre la URL que muestre Vite.

## Controles

| Tecla | Acción |
| --- | --- |
| ← → | Mover al pato activo |
| Espacio | Saltar |
| ↑ ↓ | Ajustar ángulo (-90° a 90°) |
| W S | Ajustar potencia (0% a 100%) |
| Enter | Disparar el bazooka |
| K | Suicidarse (el pato activo pierde el 100% de vida) |
| M | Silenciar / activar sonido |
| R | Reiniciar al terminar la partida |

## Reglas

- Dos equipos (rojo y azul) con 3 patos cada uno.
- Turnos alternos: rojo 1 → azul 1 → rojo 2 → azul 2 → rojo 3 → azul 3.
- Cada pato empieza con 100% de vida.
- La explosión quita vida según la distancia al impacto y destruye terreno de forma permanente.
- Un pato que cae fuera de la zona visible muere.
- Gana el equipo que deje al otro sin patos vivos.

## Sonido

Los efectos usan el sistema de audio de Phaser: `preload()` carga los WAV con `this.load.audio()` y se reproducen con `this.sound.play()` (`WebAudioSoundManager`). No hay WebAudio directo.

Sonidos: disparo, impacto, explosión, salto, daño, muerte, rebote de tumba, cambio de turno, victoria y tres melodías de baile.

Cuando un pato elimina a un rival, se marca un baile de 1,2 a 1,8 segundos con una de las tres melodías de baile elegida al azar (`dance1.wav`, `dance2.wav`, `dance3.wav`).

Se pueden regenerar con:

```bash
node scripts/generate-sfx.mjs
```

## Fuente

La interfaz usa **Fredoka** desde Google Fonts (cargada en `index.html`). `src/main.js` espera a que la fuente esté lista antes de arrancar Phaser y `src/theme.js` centraliza tamaño, color y contorno negro del texto.

## Estructura

```
src/
  main.js            Configuración de Phaser y espera de la fuente
  config.js          Constantes (tamaño, física, colores, equipos)
  theme.js           Tipografía y estilos de texto
  controls.js        Panel vertical con la leyenda de teclas
  terrainGenerator.js Perfil del terreno
  terrain.js          Rejilla destructible y render del terreno
  teams.js            Creación de equipos y colocación de patos
  turnManager.js      Orden de turnos
  player.js           Movimiento, vida y colisiones del pato
  corpse.js           Física de la tumba al morir
  rip.js              Texto RIP pixel art de la tumba
  dance.js            Baile de victoria y celebración de bajas
  aim.js              Ángulo, potencia y previsualización
  projectile.js       Proyectil balístico
  explosion.js        Daño y destrucción por explosión
  blastFx.js          Efecto visual de la explosión
  sky.js              Cielo
  pixelCloud.js       Sol y nubes pixel art con dithering
  sfx.js              Carga y reproducción de sonidos
  hud.js              Interfaz de la partida
  scenes/GameScene.js Orquestación de la partida
```

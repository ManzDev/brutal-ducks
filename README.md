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

Sonidos: disparo, impacto, explosión, salto, daño, muerte, rebote de tumba, cambio de turno y victoria.

Se pueden regenerar con:

```bash
node scripts/generate-sfx.mjs
```

## Estructura

```
src/
  main.js            Configuración de Phaser
  config.js          Constantes (tamaño, física, colores, equipos)
  terrainGenerator.js Perfil del terreno
  terrain.js          Rejilla destructible y render del terreno
  teams.js            Creación de equipos y colocación de patos
  turnManager.js      Orden de turnos
  player.js           Movimiento, vida y colisiones del pato
  aim.js              Ángulo, potencia y previsualización
  projectile.js       Proyectil balístico
  explosion.js        Daño y destrucción por explosión
  hud.js              Interfaz de la partida
  scenes/GameScene.js Orquestación de la partida
```

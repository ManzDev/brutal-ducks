# Ducks

Juego de artillería por turnos inspirado en Worms, hecho con **Phaser 4** y JavaScript (ESM).
Los personajes son patitos pixel art con bandana de equipo y pueden volver como zombis.

Especificación completa del juego: [`docs/GAME.md`](docs/GAME.md).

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
| I | Saltar el turno y pasar al equipo contrario |
| M | Silenciar / activar sonido |
| H | Mostrar / ocultar la leyenda de teclas |
| R | Reiniciar al terminar la partida |

## Reglas

- Dos equipos (rojo y azul) con 3 patos cada uno.
- Turnos alternos: rojo 1 → azul 1 → rojo 2 → azul 2 → rojo 3 → azul 3.
- Cada pato empieza con 100% de vida.
- La explosión quita vida según la distancia al impacto y destruye terreno de forma permanente.
- Un pato que cae fuera de la zona visible muere.
- Al morir por un rival aparece un ángel pato que asciende; si muere por suicidio o fuego amigo, una llamarada lo consume y quedan sus huesitos carbonizados.
- Una explosión cerca de una tumba tiene un 50% de probabilidad de revivir al pato como zombie por un único turno; al consumirlo explota en píxeles rojos.
- El cielo cambia poco a poco entre día y noche: 60 s para anochecer y 60 s para amanecer, con sol, luna, nubes y luz volumétrica del sol.
- Gana el equipo que deje al otro sin patos vivos.

## Sonido

Los efectos usan el sistema de audio de Phaser: `preload()` carga los WAV con `this.load.audio()` y se reproducen con `this.sound.play()` (`WebAudioSoundManager`). No hay WebAudio directo.

Sonidos: disparo, alejamiento del proyectil, impacto, explosión, salto, daño, muerte, rebote de tumba, cambio de turno, victoria y tres melodías de baile.

Música: dos pistas chiptune (`music-day.wav`, chill de 45,7 s; `music-night.wav`, misteriosa estilo cueva subterránea de 40 s) que se relevan según el ciclo de día y noche, sin solaparse.

Cuando un pato elimina a un rival, se marca un baile de 1,2 a 1,8 segundos con una de las tres melodías de baile elegida al azar (`dance1.wav`, `dance2.wav`, `dance3.wav`).

Se pueden regenerar con:

```bash
node scripts/generate-sfx.mjs
node scripts/generate-music.mjs
```

## Fuente

La interfaz usa **Jersey 10** y **Jersey 15** (Google Fonts, pixel art con acentos en español) desde `index.html`. `src/main.js` espera a que las fuentes estén listas antes de arrancar Phaser y `src/theme.js` centraliza tamaño, familia, color y contorno del texto.

Cada familia solo se rasteriza nítida en múltiplos de su rejilla interna: Jersey 10 en `56/3 ≈ 18,6667 px` y Jersey 15 en `27 px`. El cuerpo del HUD usa Jersey 15 a 27 px; el turno usa Jersey 10 a `GRID * 2` (37,3333 px) y el título de victoria Jersey 10 a `GRID * 3` (56 px). El texto lleva un contorno negro tipo Monkey Island: Phaser dibuja el trazo y después el relleno, así que solo se ve la mitad exterior del trazo. El contorno mide 2 px en el cuerpo, 3 px en el turno y 4 px en el título.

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
  duckSprite.js       Sprite pixel art del pato
  zombieSprite.js     Sprite pixel art del pato zombie
  turnManager.js      Orden de turnos
  player.js           Movimiento, vida y colisiones del pato
  bloodFx.js          Gotas rojas al recibir daño y explosión roja del zombie
  deathFx.js          Animación del ángel pato
  burnFx.js           Cremación, huesitos y caída al suelo
  angelSprite.js      Sprite pixel art del ángel pato
  zombie.js           Revivir y explosionar zombies
  corpse.js           Física de la tumba al morir
  cross.js            Cruz pixel art de la lápida
  dance.js            Baile de victoria y celebración de bajas
  aim.js              Ángulo, potencia y previsualización
  projectile.js       Proyectil balístico
  explosion.js        Daño y destrucción por explosión
  blastFx.js          Efecto visual de la explosión
  debris.js           Escombros de hierba y tierra al impactar
  sky.js              Cielo
  pixelCloud.js       Sol y nubes pixel art con dithering
  sfx.js              Carga y reproducción de sonidos
  music.js            Música adaptativa día/noche con crossfade
  hud.js              Interfaz de la partida
  scenes/GameScene.js Orquestación de la partida
```

# Ducks

Juego de artillería por turnos inspirado en Worms, hecho con **Phaser 4** y JavaScript (ESM).
Los personajes son patitos pixel art con bandana de equipo y pueden volver como zombis.

![Brutal Ducks](brutal-ducks.png)

Especificación completa del juego: [`docs/GAME.md`](docs/GAME.md).

Desarrollado en directo por [ManzDev](https://manz.dev/), utilizando Phaser 4, OpenCode y DeepSeek 4.1 (vía [NaN](https://cloud.nan.builders/r/01QNY1G6)):

- [Directo 1: Core del juego](https://youtube.com/live/9Z1EcE1aUo4)
- [Directo 2: Personajes y música](https://youtube.com/live/2T5L8OmyK6s)
- [Directo 3: Armas y powerups](https://youtube.com/live/wjrqGB5PnvM)
- [Directo 4: Napalm y últimas features](https://youtube.com/live/pVQ9CTiJNuE)

## Ejecutar

```bash
pnpm install
pnpm dev
```

Abre la URL que muestre Vite.

## Controles

| Tecla | Acción |
| --- | --- |
| ← → | Mover al pato activo (con Napalm: elegir zona de bombardeo) |
| Espacio | Saltar (1–4 saltos aleatorios por turno; con la Gallina: saltito; doble pulsación rápida: explotar) |
| ↑ ↓ | Ajustar ángulo (-90° a 90°) |
| W S | Ajustar potencia (0% a 100%; con el Bate es fija) |
| Enter | Disparar el arma seleccionada |
| Q | Cambiar de arma (entre las que tengan munición) |
| K | Suicidarse (el pato activo muere y daña 15 a patos pegados o encima) |
| I | Saltar el turno y pasar al equipo contrario |
| M | Silenciar / activar sonido |
| P | Pausar / reanudar la partida |
| T | Alternar trayectoria corta / completa |
| H | Mostrar / ocultar la leyenda de teclas |
| R | Reiniciar al terminar la partida |

## Detalles

Cada turno dura un máximo de 50 segundos; el contador aparece encima del pato activo durante los últimos 10 segundos y, al agotarse, el turno pasa automáticamente al siguiente.

Los sonidos o música se pueden regenerar con:

```bash
node scripts/generate-sfx.mjs
node scripts/generate-music.mjs
```

## Estructura

```
src/
  main.js            Configuración de Phaser y espera de la fuente
  config.js          Constantes (tamaño, física, colores, equipos)
  theme.js           Tipografía y estilos de texto
  scenes/
    GameScene.js     Orquestación de la partida
  core/
    terrainGenerator.js Perfil del terreno
    terrain.js       Rejilla destructible y render del terreno
    teams.js         Creación de equipos y colocación de patos
    duckNames.js     Bolsa de 50 nombres y sorteo por partida
    turnManager.js   Orden de turnos
  duck/
    player.js        Movimiento, vida y colisiones del pato
    duckSprite.js    Sprite pixel art del pato
    zombie.js        Revivir y explosionar zombies
    zombieSprite.js  Sprite pixel art del pato zombie
    collision.js     Colisión y apoyo entre patos
    knockback.js     Física del pato lanzado por el bate
    corpse.js        Física de la tumba al morir
    cross.js         Cruz pixel art de la lápida
  weapons/
    weapons.js       Catálogo de armas, munición y rotación
    weaponSprites.js Sprites pixel art de las armas para el HUD
    aim.js           Ángulo, potencia y previsualización
    projectile.js    Proyectil balístico
    grenade.js       Granada con rebotes, mecha y explosión
    fragments.js     Fragmentos de la granada de fragmentación
    bat.js           Bate cuerpo a cuerpo y animación de golpe
    chicken.js       Gallina caminante, salto, obstáculos y timeout
    napalm.js        Ataque aéreo Napalm, avión, bombas y fuego
  fx/
    explosion.js     Daño y destrucción por explosión
    blastFx.js       Efecto visual de la explosión
    smokeTrail.js    Estela de humo pixel art del Lanzamigas
    napalmFire.js    Llamas pixel art del Napalm que siguen el terreno
    debris.js        Escombros de hierba y tierra al impactar
    bloodFx.js       Gotas rojas al recibir daño y explosión roja del zombie
    burnFx.js        Cremación, huesitos y caída al suelo
    deathFx.js       Animación del ángel pato
    angelSprite.js   Sprite pixel art del ángel pato
    dance.js         Baile de victoria y celebración de bajas
  world/
    sky.js           Cielo
    pixelCloud.js    Sol y nubes pixel art con dithering
  items/
    powerup.js       Powerups: caída del 35%, física, recogida y textos
    powerupSprites.js Sprites pixel art de caja de madera y botiquín
  ui/
    controls.js      Panel vertical con la leyenda de teclas
    teamPanel.js     Panel de equipo con barras de vida
    hud.js           Interfaz de la partida
    turnTimer.js     Contador de tiempo restante del turno
    pauseOverlay.js  Aviso de pausa
    gameOver.js      Fin de partida
  audio/
    sfx.js           Carga y reproducción de sonidos
    music.js         Música adaptativa día/noche con crossfade
```

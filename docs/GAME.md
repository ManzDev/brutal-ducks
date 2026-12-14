# Ducks — Especificación del juego

## Visión general

Juego de artillería por turnos inspirado en Worms, hecho con **Phaser 4** y JavaScript (ESM) con física Arcade. Los personajes son patos representados como rectángulos de color de 20x24 px.

Resolución lógica: **1280x720**. Toda la estética es pixel art con celdas de **4 px** (rejilla de 320x180).

## Estado de desarrollo

- **FASE 1 — Terreno: completada.** Terreno con curvas, destructible de forma permanente.
- **FASE 2 — Equipos: completada.** Dos equipos de tres patos con nombre y posiciones repartidas.
- Sistema de turnos, disparo, daño, muerte, HUD, sonido y reinicio: implementados.

## Mundo y terreno

- El terreno es un **heightmap** generado con curvas. Cada columna se guarda como una pila de celdas sólidas y se redibuja con Graphics.
- Al destruir terreno se elimina un círculo y se normaliza la columna: lo que queda colgando se derrumba. Los cráteres son permanentes.
- Capas visuales:
  - **Hierba**: solo en columnas cuya cima coincide con la altura original. Fila superior sólida y borde tramado con Bayer 4x4 (78% / 38% / 16% de densidad en las tres filas de transición).
  - **Tierra** y **roca**, con transición tramada a partir del 62% de la altura.
  - **Terreno excavado**: borde gris quemado (`0x3c3c3c`) de dos celdas, sin hierba nueva.
- Los impactos sobre el terreno generan **escombros**: un bloque por columna afectada, lanzado desde el borde que tenía el suelo. Celdas de 4 px (algunos bloques de 2x2 celdas), gravedad real, vida de 0,65 a 1,05 s y desaparición por dithering ordenado Bayer. Colores según la capa: hierba, verde oscuro, tierra, roca o borde quemado.

## Equipos y jugadores

- Dos equipos: **Equipo Rojo** y **Equipo Azul**, con tres patos cada uno.
- Nombres: Pato Brasa / Pato Fuego / Pato Chili y Pato Glacial / Pato Escarcha / Pato Trueno.
- Reparto horizontal: 8%, 21% y 34% del ancho para el rojo; 66%, 79% y 92% para el azul.
- Cada pato empieza con **100% de vida**.
- Barra de vida sobre el pato: 24x8 px con celdas de 4 px (6 celdas), colores verde > 60%, amarillo > 30%, rojo por debajo.
- El pato activo lleva contorno blanco de 4 px; el resto, contorno oscuro.
- Los patos vivos colisionan entre sí: se bloquean al caminar de lado y uno puede saltar y quedarse de pie encima de otro. Si el de abajo se mueve o muere, el de arriba pierde el apoyo y cae.

## Turnos

- Orden estrictamente alterno entre equipos: rojo 1 → azul 1 → rojo 2 → azul 2 → rojo 3 → azul 3 → rojo 1…
- Cada equipo mantiene un puntero circular propio; al llegar su turno rota entre sus patos **vivos**, saltando a los muertos.
- El turno acaba cuando el proyectil impacta: se resuelve el daño, se espera 900 ms (para ver explosión y baile) y se pasa al siguiente pato.

## Acciones durante el turno

- **Mover**: izquierda y derecha a 110 px/s, sin atravesar paredes de más de 14 px de alto. El pato queda confinado entre los bordes visibles.
- **Saltar**: espacio, impulso vertical de 340 px/s; solo si está apoyado.
- **Apuntar**: ángulo de -90° a +90° a 70°/s; potencia de 0% a 100% a 55%/s. Valores iniciales: 45° y 55%.
- **Previsualización**: trayectoria simulada con puntos de 4 px y caña de 4 px en la boca del bazooka.
- **Disparar**: Enter. La velocidad inicial va de 150 a 1150 px/s según la potencia; la gravedad es 900 px/s².
- **Suicidio**: K quita el 100% de vida al pato activo y termina el turno.
- **Pasar turno**: I salta el turno sin daño ni disparo y pasa al siguiente pato vivo del equipo contrario.

## Proyectil e impacto

- El proyectil es una bomba pixel art de 4x4 celdas (16x16 px) con borde oscuro, brillo y rastro de bloques de 4 px.
- Simulación en subpasos de 240 Hz para no atravesar el terreno. Impacta con terreno, jugadores (salvo el dueño) o al salir de la pantalla; se autodestruye a los 10 s.
- Explosión: radio 58 px. Daño = `max(1, round(45 * (1 - distancia / radio)))` para cada pato dentro del radio.
- El impacto destruye terreno, lanza escombros, reproduce el efecto pixel art de 900 ms (núcleo, fuego, humo, chispas y escombros tramados), sacude la cámara y suena.

## Muerte y tumba

- Al llegar a 0% de vida, el pato desaparece y se convierte en tumba de 28x36 px (7x9 celdas) con cruz pixel art de 12x20 px.
- La tumba hereda la física: rebota en el terreno con restitución 0.5, fricción 0.6 y un máximo de 4 rebotes; suena en cada golpe.
- También muere el pato que cae por debajo de la pantalla.
- La tumba se oculta si sale de la pantalla.

## Celebración de baja

- Si el atacante mata a un rival vivo, baila entre 1,2 y 1,8 s y suena una de las tres melodías de baile elegida al azar.

## Fin de partida

- Gana el equipo que conserve algún pato vivo cuando el otro se queda a cero.
- Si caen los dos equipos, se muestra empate.
- Se congela la partida, suena el jingle de victoria y se muestra el resultado. **R** reinicia.

## Interfaz

- Paneles de equipo en las esquinas superiores: nombre, vida en porcentaje y una `X` en los caídos.
- Texto de turno centrado arriba, con el color del equipo activo.
- Ángulo y potencia abajo en el centro, con barra de potencia segmentada en pasos de 4 px (44 celdas) y color según el porcentaje.
- Leyenda de teclas en un panel vertical a la izquierda; **H** lo oculta o lo muestra.
- **M** silencia o activa el audio; **R** reinicia al terminar.

## Presentación pixel art

- Grosor de píxel común de 4 px en terreno, hierba, nubes, sol, patos, barras, proyectil, explosión, tumbas y escombros.
- Dithering ordenado Bayer 4x4 para transiciones, humo, disoluciones y bordes.
- Tipografía **Jersey 10** y **Jersey 15** (Google Fonts). Solo se rasterizan nítidas en múltiplos de su rejilla: 56/3 px para Jersey 10 y 27 px para Jersey 15.
  - Cuerpo del HUD: Jersey 15 a 27 px.
  - Turno: Jersey 10 a 37,3333 px.
  - Título de victoria: Jersey 10 a 56 px.
- Contorno negro tipo Monkey Island de 2 px en el cuerpo, 3 px en el turno y 4 px en el título (Phaser traza y después rellena, así que solo se ve la mitad exterior).

## Audio

- Efectos generados por síntesis offline y guardados como WAV en `public/audio/`.
- Se cargan con `this.load.audio()` y se reproducen con `this.sound.play()`; no hay WebAudio directo.
- Sonidos: disparo, impacto, explosión, salto, daño, muerte, rebote de tumba, cambio de turno, victoria y tres melodías de baile.
- Regeneración: `node scripts/generate-sfx.mjs`.

## Controles

| Tecla | Acción |
| --- | --- |
| ← → | Mover al pato activo |
| Espacio | Saltar |
| ↑ ↓ | Ajustar ángulo (-90° a 90°) |
| W S | Ajustar potencia (0% a 100%) |
| Enter | Disparar |
| K | Suicidarse |
| I | Saltar el turno |
| M | Silenciar / activar sonido |
| H | Mostrar / ocultar la leyenda de teclas |
| R | Reiniciar al terminar |

## Estructura del código

```
src/
  main.js             Configuración de Phaser y espera de fuentes
  config.js           Constantes de tamaño, física, colores y equipos
  theme.js            Tipografía, tamaños de rejilla y contorno
  controls.js         Leyenda de teclas
  terrainGenerator.js Perfil del terreno
  terrain.js          Rejilla destructible y render del terreno
  teams.js            Equipos y colocación de patos
  turnManager.js      Orden de turnos
  player.js           Movimiento, vida, colisiones y barra
  collision.js        Colisión y apoyo entre patos
  corpse.js           Física de la tumba
  cross.js            Cruz pixel art de la lápida
  dance.js            Baile de victoria
  aim.js              Ángulo, potencia y previsualización
  projectile.js       Proyectil balístico pixel art
  explosion.js        Destrucción, daño y escombros
  blastFx.js          Efecto visual de la explosión
  debris.js           Escombros de hierba y tierra
  sky.js              Cielo
  pixelCloud.js       Sol y nubes con dithering
  sfx.js              Carga y reproducción de sonido
  hud.js              Interfaz de la partida
  gameOver.js         Fin de partida
  scenes/GameScene.js Orquestación
```

# Ducks — Especificación del juego

## Visión general

Juego de artillería por turnos inspirado en Worms, hecho con **Phaser 4** y JavaScript (ESM) con física Arcade. Los personajes son patos pixel art blancos de 24x24 px (6x6 celdas de 4 px) con bandana roja o azul, pico plano naranja hacia delante y patas naranjas.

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

## Ciclo de día y noche

- El ciclo completo dura 120 s: 60 s para pasar de día a noche y 60 s para volver de noche a día, con transición gradual del cielo entre azul diurno, atardecer/amanecer cálidos y azul noche.
- El sol recorre un arco por el cielo: se pone por la derecha al atardecer, desaparece tras el horizonte y vuelve a salir por la izquierda al amanecer.
- La luna recorre el arco opuesto: sale por la izquierda al atardecer, se ve alta de noche y se pone por la derecha al amanecer mientras sale el sol.
- Las nubes se desvanecen hasta ser transparentes de noche y recuperan su opacidad de día.
- Luz volumétrica del sol: halo radial y 9 haces aditivos suaves (no pixel art, con mezcla ADD) que siguen al sol, oscilan lentamente y se tiñen de naranja en atardecer/amanecer; desaparecen con el sol de noche.
- Una capa azul oscura semitransparente oscurece el mundo de noche sin afectar al HUD.
- Los impactos sobre el terreno generan **escombros**: un bloque por columna afectada, lanzado desde el borde que tenía el suelo. Celdas de 4 px (algunos bloques de 2x2 celdas), gravedad real, vida de 0,65 a 1,05 s y desaparición por dithering ordenado Bayer. Colores según la capa: hierba, verde oscuro, tierra, roca o borde quemado.
- Las gotas de sangre que caen sobre el terreno dejan manchas rojas permanentes de 4 px en la celda superior de esa columna; si el terreno de esa columna se destruye, la mancha desaparece.

## Equipos y jugadores

- Dos equipos: **Equipo Rojo** y **Equipo Azul**, con tres patos cada uno.
- Nombres: en cada partida se eligen 6 al azar, sin repetir, de una bolsa de 50 científicos famosos con juegos de palabras de pato ("cuac", "pato", "pico"), tres para cada equipo.
- Reparto horizontal: seis posiciones base (8%, 21%, 34%, 66%, 79% y 92% del ancho) asignadas al azar entre los seis patos, con un pequeño margen aleatorio de ±17 px, para mezclar los equipos por el mapa.
- Cada pato empieza con **100% de vida**.
- Animación idle cuando el pato está quieto y apoyado: el cuerpo baja 4 px ocultando las patas y parpadea. Al aterrizar tras un salto o caída muestra ese mismo frame agachado durante 160 ms.
- Barra de vida sobre el pato: 24x8 px con celdas de 4 px (6 celdas), colores verde > 60%, amarillo > 30%, rojo por debajo. Si un botiquín da vida extra por encima del 100%, se añaden hasta 2 celdas doradas de 4x8 px a la derecha de la barra.
- Daño visible en el sprite: cada 20% de vida perdida aparece una mancha roja de 4 px en el cuerpo (hasta 5). Al recibir daño saltan gotas rojas de 4 px con gravedad que caen y quedan esparcidas como manchas permanentes en la celda superior del terreno; si el daño mata al pato saltan más gotas (hasta 22).
- Todos los patos llevan contorno oscuro de 4 px; el pato activo añade un contorno blanco de 4 px por fuera.
- Los patos vivos colisionan entre sí: se bloquean al caminar de lado y uno puede saltar y quedarse de pie encima de otro. Si el de abajo se mueve o muere, el de arriba pierde el apoyo y cae.

## Turnos

- Orden estrictamente alterno entre equipos: rojo 1 → azul 1 → rojo 2 → azul 2 → rojo 3 → azul 3 → rojo 1…
- Cada equipo mantiene un puntero circular propio; al llegar su turno rota entre sus patos **vivos**, saltando a los muertos.
- El turno acaba cuando el proyectil impacta: se resuelve el daño, se espera 900 ms (para ver explosión y baile) y se pasa al siguiente pato. Con el Bate, el turno espera a que el pato lanzado se detenga o caiga fuera de pantalla. Con la Gallina, el turno sigue hasta que explota o cae fuera de pantalla.
- Cada turno tiene un límite de **50 segundos** durante la fase de apuntado. Cuando quedan 10 segundos o menos, se muestra un contador pixel art encima de la barra de vida del pato activo. Si se agota el tiempo sin disparar, el turno termina, suena un tono descendente de tiempo agotado (`timeout.wav`) y se pasa al siguiente turno.

## Acciones durante el turno

- **Mover**: izquierda y derecha a 110 px/s, sin atravesar paredes de más de 14 px de alto, tampoco en pleno salto o caída. El pato queda confinado entre los bordes visibles.
- **Saltar**: espacio, impulso vertical de 340 px/s; solo si está apoyado. Cada pato puede saltar un número aleatorio de veces por turno (entre 1 y 4); al agotar los saltos no puede volver a saltar hasta su siguiente turno y, si lo intenta, aparece un texto flotante «¡Sin saltos!».
- **Apuntar**: ángulo de -90° a +90° a 70°/s; potencia de 0% a 100% a 55%/s. Valores iniciales: 45° y 55%. Con el Bate la potencia es fija al 60% y W/S no la modifican. Con la Gallina el ángulo y la potencia no se usan; solo importa la dirección a la que mira el pato activo.
- **Napalm**: el ancho de pantalla se divide en 8 zonas verticales. Con las flechas ← → se elige la zona (resaltada con una franja naranja tramada) y el pato no se mueve; Enter lanza el ataque aéreo sobre esa zona.
- **Previsualización**: la trayectoria simulada usa puntos de 4 px y la caña de 4 px en la boca del bazooka (línea de ángulo) siempre se dibuja. Por defecto el modo es corto: solo se dibujan los 4 primeros puntos con alfa decreciente (0,9 / 0,7 / 0,5 / 0,3). **T** alterna entre modo corto y trayectoria completa. Con el Bate, la parábola sale del pato adyacente si lo hay. Con la Gallina no se dibuja trayectoria.
- **Disparar**: Enter. La velocidad inicial va de 150 a 1150 px/s según la potencia; la gravedad es 900 px/s². Con el Lanzamigas, el pato recibe un retroceso horizontal proporcional a la potencia (de 12 a 72 px/s, es decir, unos 2 px al 0%, unos 7 px al 50% y unos 12 px al 100%) que se amortigua suavemente hacia atrás. Con el Bate, golpea al pato adyacente y lo lanza a 650 px/s en el ángulo apuntado. Con la Gallina, aparece delante del pato activo en la dirección en la que mira y empieza a caminar.
- **Cambiar arma**: Q rota entre las armas disponibles con munición del equipo activo.
- **Suicidio**: K quita el 100% de vida al pato activo y termina el turno. Si hay otro pato vivo a 28 px o menos, o encima/debajo con solape horizontal, recibe 15 de daño.
- **Pasar turno**: I salta el turno sin daño ni disparo y pasa al siguiente pato vivo del equipo contrario.

## Armas y munición

- El arsenal está definido en `src/weapons/weapons.js` y contiene:
  - **Lanzamigas** (bazooka): proyectil balístico, radio 58 px, daño máximo 35 y munición infinita.
  - **Granada**: granada verde básica de radio 70 px y daño máximo 40, con 3 usos por equipo. Se lanza con velocidad inicial de 180 a 780 px/s según la potencia, rebota en el terreno y explota una sola vez al agotarse su mecha de 2,8 s.
  - **Granada frag.** (fragmentación): granada roja con 1 uso por equipo, radio 70 px y daño máximo 30, con las mismas características de lanzamiento que la Granada. Al explotar libera 6 fragmentos rojos en abanico que rebotan, explotan a los 0,55 s con radio 34 px y daño máximo 10 cada uno.
  - **Bate de béisbol**: arma cuerpo a cuerpo con munición infinita, potencia fija del 60%, velocidad de lanzamiento de 650 px/s y 10 de daño directo. El pato activo debe estar de lado junto a otro pato vivo y mirándolo; al golpear, el objetivo sale despedido en el ángulo apuntado con gravedad de 900 px/s² y desliza al aterrizar. Si sale por los lados o por abajo de la pantalla, muere. Si cae desde una altura muy alta (más de 150 px desde el punto más alto del vuelo hasta el primer aterrizaje), recibe daño extra de `min(20, max(1, round((caída - 150) / 28)))`. Si no hay nadie al lado, el golpe falla y el turno acaba.
  - **Gallina**: arma caminante con munición infinita y explosión de radio 58 px y daño máximo 30. Aparece delante del pato activo mirando hacia donde él mira, camina a 125 px/s por el terreno, salta con espacio, explota con doble pulsación rápida de espacio o a los 8 s de timeout, y cacarea de vez en cuando.
  - **Napalm**: ataque aéreo con 1 uso por equipo. Un avión cruza la zona elegida y suelta 5 bombas; cada bomba explota al tocar el terreno con radio 26 px y daño máximo 14 y deja fuego en el suelo de radio 46 px durante 4 s. El fuego da 5 de daño cada 0,5 s a cualquier pato vivo que esté dentro, sea del mismo equipo o no.
- Cada equipo tiene su propia munición por arma. Se gasta un uso al disparar (impacte o no); el Lanzamigas, el Bate y la Gallina son infinitos, la Granada empieza con 3 y la Granada frag. y el Napalm con 1.
- Al agotarse el arma seleccionada se cambia automáticamente a la primera disponible con munición; las armas sin munición no entran en la rotación.
- Cada arma tiene un sprite pixel art de celdas de 4 px en `src/weapons/weaponSprites.js`. El Lanzamigas mide 20x9 celdas (80x36 px): tubo verde oliva con brillo y sombra, culata de madera, mira superior, empuñadura y boca metálica acampanada. La Granada mide 7x8 celdas (28x32 px) y es verde con brillo y mecha metálica; la Granada frag. usa el mismo mapa en rojo. El Bate mide 16x5 celdas (64x20 px), con mango fino y barril grueso de madera. La Gallina mide 10x8 celdas (40x32 px): cuerpo blanco, cresta roja, ojo oscuro, pico y patas naranjas. El Napalm mide 12x7 celdas (48x28 px): avión verde grisáceo con cabina azul y llamas naranjas. El HUD muestra el icono, el nombre y la munición del arma del pato activo justo debajo de "Turno de …", sobre un panel oscuro semitransparente.

## Proyectil e impacto

- El proyectil es una bomba pixel art de 4x4 celdas (16x16 px) con borde oscuro y brillo. Deja una estela de humo pixel art: celdas grises de 4 px que se desprenden cada 12 px recorridos, ascienden ligeramente y se disipan con el tiempo mediante dithering Bayer, incluso después de impactar o salir de pantalla.
- Simulación en subpasos de 240 Hz para no atravesar el terreno. Impacta con terreno o jugadores (salvo el dueño); se autodestruye a los 10 s.
- Si sale por izquierda, derecha o abajo, desaparece sin explotar y el turno termina tras 900 ms; suena un silbido descendente de 2 s tipo caída de dibujo animado (`away.wav`). Si sale por arriba no suena nada: sigue la trayectoria y puede volver a entrar.
- **Granada**: se simula en subpasos de 240 Hz con gravedad de 900 px/s²; rebota en el terreno con restitución vertical 0,35 y pierde velocidad horizontal en cada bote (factor 0,55). No explosiona al tocar: mantiene una mecha de 2,8 s, con chispa parpadeante en el sprite pixel art de 5x6 celdas (20x24 px), verde o rojo según la variante, y al terminar explota una sola vez.
- **Fragmentos**: la Granada frag. lanza 6 fragmentos rojos de 3x3 celdas (12x12 px) en abanico hacia arriba y los lados, con velocidad 240–420 px/s, gravedad y rebotes con restitución 0,35. Cada uno explota a los 0,55 s con radio 34 px y daño máximo 10 (`max(1, round(10 * (1 - distancia / 34)))`), más débil que la explosión principal. El turno no avanza hasta que terminan todos los fragmentos.
- Explosión: cada arma usa su radio y daño máximo. Daño = `max(1, round(maxDamage * (1 - distancia / radio)))` para cada pato dentro del radio.
- Empuje de explosión: si un pato sobrevive al impacto, la probabilidad de ser desplazado lateralmente es `0,8 * (1 - distancia / radio)` (del 80% en el centro a casi 0% en el borde). La dirección es la horizontal opuesta al punto de impacto (alejándose de él) y la velocidad va de 18 a 48 px/s según la cercanía, amortiguada suavemente (entre 3 y 8 px de desplazamiento).
- El impacto destruye terreno, lanza escombros, reproduce el efecto pixel art de 900 ms (núcleo, fuego, humo, chispas y escombros tramados), sacude la cámara y suena.
- **Bate**: el objetivo se elige entre patos vivos a 32 px o menos en la dirección a la que mira el atacante y con diferencia vertical menor de 22 px. El golpe muestra un bate pixel art que gira desde el pato atacante, suena el impacto y aplica 10 de daño con sangre. El lanzado usa física Arcade con gravedad, se frena contra paredes y otros patos, y al tocar suelo por primera vez aplica el daño de caída si procede; después desliza perdiendo velocidad hasta detenerse. A diferencia de un pato normal, el lanzado no queda confinado a los bordes: si su cuerpo sale por izquierda, derecha o abajo, muere y suena el mismo silbido descendente de caída (`away.wav`) que cuando un proyectil sale de pantalla. El turno espera a que el objetivo aterrice o caiga fuera de pantalla, más 900 ms. Si las heridas del bate, la caída o salir de la pantalla lo matan, la baja cuenta como del atacante para el ángel y el baile.
- **Gallina**: se simula en subpasos de 240 Hz. Caminando sigue la superficie del terreno y sube escalones de hasta 12 px; si encuentra una pared más alta, el borde del mapa u otro pato vivo, invierte la dirección. Si el suelo cae más de 16 px o desaparece, camina hacia el hueco y cae con gravedad de 900 px/s² hasta aterrizar o salir por abajo (en ese caso desaparece sin explotar y el turno acaba como un fallo). Con espacio da un salto de 250 px/s de impulso vertical solo si está apoyada; una segunda pulsación en 300 ms o menos hace que explote al momento, con explosión de radio 58 px y daño máximo 30, con los mismos escombros y sonido que el Lanzamigas. Si pasan 8 s sin explotar, explota sola. Cacarea cada 1,2–2,6 s con un sonido 8 bits (`cluck.wav`). El HUD inferior muestra el tiempo restante y la ayuda de espacio mientras está activa.
- **Napalm**: el avión entra por el lado más cercano a la zona elegida a 520 px/s y suelta 5 bombas pixel art repartidas por la zona, que caen con gravedad de 900 px/s² en subpasos de 240 Hz. Al tocar el terreno cada bomba explota con radio 26 px y daño máximo 14, destruye terreno y lanza escombros, y crea una zona de fuego de radio 46 px durante 4 s. Cada 0,5 s el fuego aplica 5 de daño a todos los patos vivos que estén dentro (aliados incluidos, sin distinguir equipo) y el atacante recibe el crédito de las bajas. Las llamas son celdas de 4 px que siguen la superficie del terreno, parpadean y se consumen con dithering hasta desaparecer. El turno espera a que el avión salga, caigan todas las bombas y se apague el fuego, más 900 ms. El HUD inferior muestra la zona seleccionada y la ayuda de flechas mientras el Napalm está activo.

## Powerups

- Al pasar de un turno a otro (tras resolver una acción y antes de empezar el siguiente turno, nunca en el primer turno de la partida) hay un **35%** de probabilidad de que caiga un powerup desde el cielo. Cae desde `y = -40` en una columna con terreno, con gravedad de 900 px/s² y sin velocidad horizontal; al tocar la superficie rebota con restitución 0,35 mientras el golpe supere 90 px/s y suena un golpecito de madera (`powerup.wav`) en cada rebote. Después se queda apoyado hasta que un pato vivo lo toca. Si el terreno bajo él se destruye, vuelve a caer; si sale por abajo, desaparece.
- Tipos (equiprobables):
  - **Caja de madera con arma limitada**: contiene al azar una Granada, una Granada frag. o un Napalm, pero no se revela hasta recogerla. Al tocarla, el equipo del pato suma la munición por defecto del arma (3 para Granada, 1 para Granada frag. y 1 para Napalm) y aparece un texto flotante con el nombre. Si el arma estaba agotada, vuelve a entrar en la rotación de Q.
  - **Caja de madera con explosivo**: al tocarla, explota en la posición del pato con radio 58 px y daño máximo 35, igual que una explosión del Lanzamigas: destruye terreno, lanza escombros, sacude la cámara y aplica daño por distancia a todos los patos dentro del radio. No tiene atacante, así que las bajas cuentan como fuego propio. Al explotar se pierde el turno en curso: si estaba en fase de apuntado se esperan 900 ms y se pasa al siguiente pato aunque el atacante sobreviva; si ocurre durante una acción en curso, el turno termina cuando esta se resuelve.
  - **Botiquín**: si el pato está por debajo del 100%, recupera 40 puntos de vida sin pasar de 100. Si ya está al 100% o más, gana 25 puntos extra hasta un máximo de 125. El panel de equipo muestra el porcentaje real y la barra sobre el pato añade celdas doradas para la vida extra.
- Las cajas de arma y explosivo comparten el mismo sprite de caja de madera de 8x8 celdas (32x32 px) con una marca amarilla; el botiquín es blanco con cruz roja, también de 8x8 celdas. Los powerups se dibujan con celdas de 4 px y muestran un texto flotante al recogerse.
- Los powerups solo se actualizan durante la partida (no en el fin de partida) y pueden ser recogidos por cualquier pato vivo, no solo el activo.

## Muerte y tumba

- Al llegar a 0% de vida, el pato desaparece y se convierte en tumba de 28x36 px (7x9 celdas) con cruz pixel art de 12x20 px.
- Si lo mata un pato del equipo contrario, aparece un ángel pato semitransparente de 11x8 celdas de 4 px (con alas, aureola dorada y la bandana de su equipo) que asciende y se desvanece durante 1,5 s.
- Si se suicida, lo mata su propia explosión o lo mata un compañero de equipo, aparece una llamarada pixel art desde abajo de 4 px por celda: el pato queda carbonizado, se ven sus huesitos, la llama se apaga y los huesos se rompen en trozos (cráneo, costillas y patas) que caen al suelo y quedan esparcidos como píxeles de hueso carbonizado en la superficie del terreno (desaparecen si se destruye esa columna). Duración total ~2,4 s.
- La tumba cae en vertical desde donde estaba el pato y se queda en la base de esa columna; no se desplaza en horizontal ni escala a cimas cercanas. Rebota solo en vertical con restitución 0.5 y máximo 4 rebotes, y suena en cada rebote. Si el terreno bajo ella se destruye, cae al nuevo fondo.
- También muere el pato que cae por debajo de la pantalla.
- La tumba se oculta si sale de la pantalla y se dibuja por detrás de los patos vivos.

## Zombis

- Si una explosión alcanza una tumba que ya existía antes del impacto (centro dentro del radio de la explosión), hay un 50% de probabilidad de que ese pato reviva como zombie.
- Un pato solo puede revivir una vez: al revivir queda marcado y, si muere después, su tumba ya no revive.
- El zombie usa un sprite pixel art propio de 6x6 celdas de 4 px: piel verde, ojo rojo, pico y patas naranjas y la bandana de su equipo, con la misma animación idle y contorno.
- Al revivir con 100% de vida recibe un turno inmediato: primero dispara (o pasa/suicida) y después el turno continúa por donde iba el orden normal. No consume el puntero de turnos de su equipo. Al consumir ese turno explosiona en 44 píxeles rojos de 4 px con gravedad que caen y quedan esparcidos por el suelo; muere definitivamente y no deja tumba.
- Los disparos de un zombie hacen un 50% más de daño que los de un pato normal (Lanzamigas 53, Granada 60, Granada frag. 45 + 15 por fragmento, Bate 15 directo, Gallina 45, Napalm 21 por bomba + 8 por tick de fuego).
- En el HUD su nombre lleva el sufijo `Z` mientras está vivo como zombie.

## Celebración de baja

- Si el atacante mata a un rival vivo, baila entre 1,2 y 1,8 s y suena una de las tres melodías de baile elegida al azar.

## Fin de partida

- Gana el equipo que conserve algún pato vivo cuando el otro se queda a cero.
- Si caen los dos equipos, se muestra empate.
- Se congela la partida, suena el jingle de victoria y se muestra el resultado. **R** reinicia.

## Interfaz

- Paneles de equipo en las esquinas superiores: nombre del equipo y barra de energía pixelada. Cada panel muestra tres barras individuales (una por pato, con celdas de 4 px y color según su vida; las celdas doradas indican vida extra) y debajo la barra de vida total del equipo, suma de la vida de sus patos vivos (máximo 300, color del equipo). No se muestran nombres de patos ni porcentajes.
- Texto de turno centrado arriba, con el color del equipo activo.
- Justo debajo del turno, icono pixel art, nombre y munición del arma seleccionada por el equipo activo.
- Ángulo y potencia abajo en el centro, con barra de potencia segmentada en pasos de 4 px (44 celdas) y color según el porcentaje. Con la Gallina se sustituyen por la ayuda de espacio y el tiempo restante de la gallina.
- Leyenda de teclas en un panel vertical a la izquierda; **H** lo oculta o lo muestra.
- **M** silencia o activa el audio; **P** pausa o reanuda la partida (congela física, tiempos, tweens y sonido, oscurece la pantalla y muestra «PAUSA»); **R** reinicia al terminar.

## Presentación pixel art

- Grosor de píxel común de 4 px en terreno, hierba, nubes, sol, luna, patos, zombis, gallina, napalm (avión, bombas y fuego), powerups, barras, iconos de armas, proyectil, explosión, tumbas y escombros.
- Dithering ordenado Bayer 4x4 para transiciones, humo, disoluciones y bordes.
- Tipografía **Jersey 10** y **Jersey 15** (Google Fonts). Solo se rasterizan nítidas en múltiplos de su rejilla: 56/3 px para Jersey 10 y 27 px para Jersey 15.
  - Cuerpo del HUD: Jersey 15 a 27 px.
  - Turno: Jersey 10 a 37,3333 px.
  - Título de victoria: Jersey 10 a 56 px.
- Contorno negro tipo Monkey Island de 2 px en el cuerpo, 3 px en el turno y 4 px en el título (Phaser traza y después rellena, así que solo se ve la mitad exterior).

## Audio

- Efectos generados por síntesis offline y guardados como WAV en `public/audio/`.
- Se cargan con `this.load.audio()` y se reproducen con `this.sound.play()`; no hay WebAudio directo.
- Sonidos: disparo, alejamiento del proyectil, impacto, explosión, salto, daño, cacareo 8 bits (`cluck.wav`), caída y rebote de powerup (`powerup.wav`), recarga 8 bits al cambiar de arma (`reload.wav`), pausa (`pause.wav`) y reanudación (`unpause.wav`), muerte, rebote de tumba, cambio de turno, tiempo agotado (`timeout.wav`), victoria y tres melodías de baile.
- Regeneración: `node scripts/generate-sfx.mjs`.

## Música

- Dos pistas chiptune en bucle sin cortes, sintetizadas offline a 22050 Hz mono: `music-day.wav` (45,7 s, 84 BPM) es un tema de día alegre y relajado en Do mayor con lead de triángulo; `music-night.wav` (40 s, 96 BPM) tiene un mood misterioso de nivel subterráneo clásico en Re menor, con melodía propia entrecortada con silencios, bajo grave staccato en saltos de octava, ecos suaves de pulso filtrado y percusión mínima.
- Cada pista tiene su propio tempo y duración; nunca suenan a la vez, así que no necesitan estar sincronizadas entre sí.
- `Music` reproduce ambas con Phaser (`scene.sound.add` con `loop: true`) pero nunca las mezcla: el relevo está adelantado (`FADE_OFFSET = 0,25`), así que el día se apaga antes del atardecer y la noche ya está sonando cuando se pone el sol, subiendo hasta completo a medianoche; al amanecer se invierte. Volumen general 0,10.
- La tecla **M** silencia también la música mediante el mute global de Phaser; al reiniciar la escena se detiene y arranca de nuevo.
- Regeneración: `node scripts/generate-music.mjs`.

## Controles

| Tecla | Acción |
| --- | --- |
| ← → | Mover al pato activo (con Napalm: elegir zona de bombardeo) |
| Espacio | Saltar (con la Gallina: saltito; doble pulsación rápida: explotar) |
| ↑ ↓ | Ajustar ángulo (-90° a 90°) |
| W S | Ajustar potencia (0% a 100%) |
| Enter | Disparar / soltar la Gallina |
| Q | Cambiar de arma |
| K | Suicidarse |
| I | Saltar el turno |
| M | Silenciar / activar sonido |
| P | Pausar / reanudar la partida |
| T | Alternar trayectoria corta / completa |
| H | Mostrar / ocultar la leyenda de teclas |
| R | Reiniciar al terminar |

## Estructura del código

```
src/
  main.js             Configuración de Phaser y espera de fuentes
  config.js           Constantes de tamaño, física, colores y equipos
  theme.js            Tipografía, tamaños de rejilla y contorno
  scenes/
    GameScene.js      Orquestación
  core/
    terrainGenerator.js Perfil del terreno
    terrain.js        Rejilla destructible y render del terreno
    teams.js          Equipos y colocación de patos
    duckNames.js      Bolsa de 50 nombres y sorteo por partida
    turnManager.js    Orden de turnos
  duck/
    player.js         Movimiento, vida, colisiones y barra
    duckSprite.js     Mapa pixel art del pato y su contorno
    zombie.js         Revivir y explosionar zombies
    zombieSprite.js   Sprite pixel art del pato zombie
    collision.js      Colisión y apoyo entre patos
    knockback.js      Física del pato lanzado por el bate
    suicide.js        Suicidio y daño a patos pegados
    corpse.js         Física de la tumba
    cross.js          Cruz pixel art de la lápida
  weapons/
    weapons.js        Catálogo de armas, munición y rotación
    weaponSprites.js  Sprites pixel art de las armas para el HUD
    aim.js            Ángulo, potencia y previsualización
    projectile.js     Proyectil balístico pixel art
    grenade.js        Granada con rebotes, mecha y explosión
    fragments.js      Fragmentos de la granada de fragmentación
    bat.js            Bate: objetivo adyacente, golpe y animación de swing
    chicken.js        Gallina caminante, salto, obstáculos, cacareo y timeout
    napalm.js         Ataque aéreo Napalm, avión, bombas y fuego
  fx/
    explosion.js      Destrucción, daño y escombros
    blastFx.js        Efecto visual de la explosión
    smokeTrail.js     Estela de humo pixel art del Lanzamigas
    napalmFire.js     Llamas pixel art del Napalm que siguen el terreno
    debris.js         Escombros de hierba y tierra
    bloodFx.js        Gotas rojas al recibir daño y explosión roja del zombie
    burnFx.js         Cremación, huesitos y caída al suelo
    deathFx.js        Animación del ángel pato y reexportación de burnFx
    angelSprite.js    Sprite pixel art del ángel pato
    dance.js          Baile de victoria
  world/
    sky.js            Cielo
    pixelCloud.js     Sol y nubes con dithering
  items/
    powerup.js        Powerups: caída del 35%, física, recogida y textos
    powerupSprites.js Sprites pixel art de caja de madera y botiquín
  ui/
    controls.js       Leyenda de teclas
    teamPanel.js      Panel de equipo con barras de vida
    hud.js            Interfaz de la partida
    turnTimer.js      Contador de tiempo restante del turno
    pauseOverlay.js   Aviso de pausa
    gameOver.js       Fin de partida
  audio/
    sfx.js            Carga y reproducción de sonido
    music.js          Música adaptativa día/noche con crossfade
```

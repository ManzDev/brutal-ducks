## Overview

- Vamos a crear un juego que sea del estilo del juego Worms. Se llamará Ducks y los personajes en lugar de gusanos son patitos (en la primera iteración simplemente serán cuadraditos de colores).

- Vamos a utilizar Phaser4 (Javascript) como motor de videojuegos con física tipo Arcade.

## Desarrollo inicial

- FASE 1: Generador de terreno: Debe construir un terreno con curvas para que sea interesante para el juego. El terreno lo podrán ir destruyendo los jugadores.

- FASE 2: Generar equipos (2 equipos: rojo y azul, 3 jugadores en cada equipo). Ponerle nombre a cada personaje. Distribuirlos en el terreno y que estén más o menos separados unos de otros.

## Sistema de juego

- Será un juego por turnos. Empezamos por el miembro 1 del equipo 1, luego saltamos al miembro 1 del equipo 2, luego el miembro 2 del equipo 1, y así hasta terminar los jugadores, entonces volvemos a empezar. Cada jugador debe tener un porcentaje de vida, inicialmente al 100%.

- Los jugadores tendrán un bazooka para disparar. Cuando le toque a un jugador, se debe indicar dos cosas:
  - El ángulo con el que se va a disparar (-90°, +90°)
  - La potencia con la que se va a disparar (0-100%)

- Mientras estás indicando los dos valores anteriores y no los hayas confirmado, el jugador puede moverse durante su turno con las flechas del cursor (izq y der) y saltar con el espacio.

- Una vez indicados esos 3 parámetros, se realiza el disparo con esa configuración y se produce un impacto con un cierto radio. Dependiendo de lo cerca que esté de un jugador, le quitará un cierto porcentaje de vida.

- Si un jugador sale de la región visible del juego, pierde toda la vida (se queda con 0%).

## Fin del juego

- El juego termina cuando todos los jugadores de un equipo se quedan sin vida (0%).

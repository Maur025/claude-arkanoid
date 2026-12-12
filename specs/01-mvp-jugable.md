# SPEC 01 — MVP jugable de Arkanoid

> **Estado:** Implementado
> **Depende de:** Ninguna
> **Fecha:** 2026-12-08
> **Objetivo:** Crear un Arkanoid de un solo nivel en el navegador, con paleta, bola, bloques, vidas, puntos y final de partida.

## Alcance

**Dentro:**

- Archivos `index.html`, `style.css` y `game.js` en la raíz de `04-arkanoid`.
- Canvas fijo de 800x600, centrado en la página.
- Sprites dibujados con `assets/spritesheet.js`.
- Paleta controlada con las flechas izquierda/derecha y con el ratón.
- Bola unida a la paleta hasta que se presiona Espacio.
- Rebote en paredes, techo, bloques y paleta.
- Ángulo de rebote en la paleta según el punto de impacto.
- Velocidad de bola constante.
- Un nivel: rejilla completa, un color por fila, bloques de un solo golpe.
- 3 vidas y 10 puntos por bloque.
- Puntos y vidas visibles durante la partida.
- Mensaje de victoria o derrota y reinicio con Espacio.

**Fuera de alcance (para futuras specs):**

- Sonidos.
- Animación de explosión de los bloques.
- Pausa.
- Pantalla o menú de inicio.
- Lanzar la bola o reiniciar con clic.
- Récord guardado entre sesiones.
- Varios niveles.
- Bloques que requieren más de un golpe.
- Aumento de velocidad de la bola.
- Power-ups.
- Control táctil y canvas adaptable.

## Modelo de datos

Todo vive en `game.js` como scripts globales, sin módulos.

```js
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const PADDLE = { width: 162, height: 14, y: 560, speed: 500 };
const BALL = { size: 16, speed: 400 };
const MAX_BOUNCE_ANGLE = Math.PI / 3; // 60° respecto a la vertical
const LAUNCH_ANGLE = Math.PI / 6; // 30° respecto a la vertical

const BLOCK = { width: 64, height: 32, columns: 10, top: 60, left: 80 };
const ROW_COLORS = ["red", "yellow", "green", "cyan", "magenta", "hotpink"];

const INITIAL_LIVES = 3;
const POINTS_PER_BLOCK = 10;
const MAX_DT = 0.02; // segundos

const state = {
  status: "ready", // 'ready' | 'playing' | 'won' | 'lost'
  score: 0,
  lives: INITIAL_LIVES,
  paddle: { x: 0 },
  ball: { x: 0, y: 0, vx: 0, vy: 0 },
  blocks: [], // { x, y, color, alive }
};

const keys = { left: false, right: false };
```

Convenciones:

- El origen está arriba a la izquierda.
- `x` e `y` indican la esquina superior izquierda de cada objeto.
- Las velocidades están en píxeles por segundo.
- El tiempo entre frames (`dt`) se limita a `MAX_DT` para que la bola no atraviese objetos.

Reglas:

- La paleta nunca sale del canvas.
- El centro de la paleta sigue la posición horizontal del cursor sobre el canvas.
- En `ready`, la bola está centrada sobre la paleta y se mueve con ella.
- Al lanzar, la bola sale hacia arriba con `LAUNCH_ANGLE`, a izquierda o derecha al azar.
- En la paleta, el centro devuelve la bola en vertical y los extremos con `MAX_BOUNCE_ANGLE`.
- La paleta solo rebota la bola cuando esta baja.
- Se rompe como máximo un bloque por frame.
- Si la bola sale por abajo, se resta una vida y se vuelve a `ready`.
- Al perder una vida se conservan los puntos y los bloques rotos.
- Con 0 vidas el estado pasa a `lost`.
- Sin bloques vivos el estado pasa a `won`.
- En `won` y `lost`, la bola y la paleta no se mueven.
- Espacio en `won` o `lost` restaura la partida inicial en `ready`.
- Mantener Espacio presionado cuenta como una sola pulsación.

Textos en pantalla:

- Durante la partida: `Puntos: N` arriba a la izquierda y `Vidas: N` arriba a la derecha.
- Al final: `¡Ganaste!` o `Perdiste`, los puntos y `Presiona Espacio para reiniciar`.

## Plan de implementación

1. Crear `index.html`, `style.css` y `game.js`. El HTML carga `assets/spritesheet.js` antes de `game.js`. Prueba: se ve un canvas de 800x600 centrado y sin errores en consola.
2. Añadir `state`, las constantes y el bucle con `requestAnimationFrame`, iniciado dentro de `loadSpritesheet`. Dibujar la paleta centrada. Prueba: se ve la paleta.
3. Mover la paleta con las flechas y el ratón, limitada al canvas. Prueba: ambos controles funcionan y la paleta no sale.
4. Dibujar la bola unida a la paleta y lanzarla con Espacio. Rebotar en paredes y techo. Si sale por abajo, vuelve a la paleta. Prueba: lanzar y observar los rebotes.
5. Añadir el rebote en la paleta con ángulo según el impacto. Prueba: golpear con el centro y con los extremos.
6. Crear y dibujar la rejilla de 6 filas por 10 columnas. Prueba: se ven 60 bloques, un color por fila.
7. Añadir la colisión entre bola y bloques. El bloque desaparece y la bola rebota por el lado de menor solapamiento. Prueba: romper bloques desde abajo y desde un lado.
8. Añadir puntos y vidas, y mostrarlos en pantalla. Prueba: cada bloque suma 10 y cada caída resta 1 vida.
9. Añadir los estados `won` y `lost`, sus mensajes y el reinicio con Espacio. Prueba: perder las 3 vidas y reiniciar.

## Criterios de aceptación

- [x] El juego abre con doble clic en `index.html`, sin errores en consola.
- [x] El canvas mide 800x600 y está centrado.
- [x] Al cargar se ven 60 bloques, la paleta, la bola sobre ella, `Puntos: 0` y `Vidas: 3`.
- [x] Las flechas izquierda y derecha mueven la paleta.
- [x] El ratón mueve la paleta.
- [x] La paleta no sale del canvas con ninguno de los dos controles.
- [x] Antes de lanzar, la bola se mueve junto con la paleta.
- [x] Espacio lanza la bola.
- [x] El clic no lanza la bola.
- [x] La bola rebota en las paredes y en el techo.
- [x] Un impacto en la mitad izquierda de la paleta envía la bola hacia la izquierda.
- [x] Un impacto en la mitad derecha de la paleta envía la bola hacia la derecha.
- [x] Romper un bloque lo elimina, suma exactamente 10 puntos y hace rebotar la bola.
- [x] Al caer la bola se resta 1 vida y la bola vuelve a la paleta.
- [x] Al caer la bola, los bloques rotos siguen rotos y los puntos se conservan.
- [x] Perder la tercera vida muestra `Perdiste`.
- [x] Romper los 60 bloques muestra `¡Ganaste!` con 600 puntos.
- [x] Espacio en la pantalla final restaura 60 bloques, 3 vidas y 0 puntos, con la bola en la paleta.
- [x] `assets/` no tiene cambios.

## Decisiones

- **Sí:** núcleo jugable sin extras. Permite validar la mecánica antes de añadir presentación.
- **No:** sonidos, explosiones y pausa. Van en otra spec.
- **Sí:** teclado y ratón para mover la paleta.
- **No:** clic para lanzar. Solo Espacio inicia y reinicia.
- **No:** control táctil. Obliga a un canvas adaptable.
- **Sí:** el juego se muestra directamente, sin menú ni texto de inicio. Se evita complejidad.
- **Sí:** ángulo según el impacto. Permite apuntar.
- **Sí:** velocidad constante. Simplifica el ajuste del MVP.
- **Sí:** canvas fijo de 800x600. Simplifica coordenadas y colisiones.
- **Sí:** tres archivos y scripts globales. El juego abre sin servidor.
- **No:** módulos ES. Requieren un servidor local.
- **No:** persistencia. Nada se guarda al recargar.

## Riesgos

| Riesgo                                                          | Mitigación                                |
| --------------------------------------------------------------- | ----------------------------------------- |
| La bola atraviesa un bloque o la paleta tras un salto de tiempo | Limitar `dt` a `MAX_DT`.                  |
| La bola queda atrapada rebotando dentro de la paleta            | Rebotar solo cuando la bola baja.         |
| Espacio o las flechas desplazan la página                       | Llamar a `preventDefault` en esas teclas. |
| La imagen de sprites no ha cargado al empezar                   | Iniciar el bucle desde `loadSpritesheet`. |

## Lo que **no** entra en esta spec

- Sonidos, explosiones, pausa y menú de inicio.
- Niveles adicionales, bloques duros y power-ups.
- Récords, control táctil y canvas adaptable.

Cada uno, si llega, va en su propia spec.

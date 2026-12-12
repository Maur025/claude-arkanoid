# SPEC 03 — Sonidos de rebote y destrucción de bloques

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-12
> **Objetivo:** Reproducir un sonido cuando la bola rebota en la paleta o en las paredes y otro cuando destruye un bloque, sin cambiar la mecánica del juego.

## Alcance

**Dentro:**

- Cambios solo en `game.js`.
- `assets/sounds/ball-bounce.mp3` al rebotar en la paleta, en las paredes laterales y en el techo.
- `assets/sounds/break-sound.mp3` al destruir un bloque, en el mismo frame en que empieza su explosión.
- Los sonidos se superponen: uno nuevo no corta al que ya está sonando.

**Fuera de alcance (para futuras specs):**

- Silenciar el juego o ajustar el volumen.
- Sonido al lanzar la bola.
- Sonidos de pérdida de vida, victoria y derrota.
- Música de fondo.
- Sonidos distintos según el color del bloque.
- Cambios en `index.html`, `style.css` o `assets/`.

## Modelo de datos

Se añaden dos audios precargados como constantes de `game.js`. `state` no cambia.

```js
const SOUNDS = {
  bounce: new Audio("assets/sounds/ball-bounce.mp3"),
  break: new Audio("assets/sounds/break-sound.mp3"),
};

// Reproduce una copia para que los sonidos puedan superponerse
function playSound(sound) {
  sound
    .cloneNode()
    .play()
    .catch(() => {});
}
```

Convenciones:

- Las rutas son relativas a `index.html`.
- Los audios suenan con su volumen original.
- El `catch` vacío evita errores en consola si el navegador bloquea o no puede reproducir un audio.

Reglas:

- Suena `bounce` cuando cambia la dirección de la bola por tocar una pared lateral o el techo.
- Si la bola toca una pared y el techo en el mismo frame (esquina), `bounce` suena una sola vez.
- Suena `bounce` cuando `bounceOnPaddle` rebota la bola, no en cada frame en que la toca.
- Al romper un bloque suena solo `break`, aunque la bola también rebote.
- El sonido no retrasa ni condiciona la puntuación, las colisiones, la explosión ni el cambio de estado.

## Plan de implementación

1. Añadir `SOUNDS` y `playSound` a `game.js`. Prueba: el juego funciona igual que antes, sin errores en consola.
2. En `bounceOnBlocks`, llamar a `playSound(SOUNDS.break)` junto a la creación de la explosión. Prueba: cada bloque roto suena una vez.
3. En `bounceOnPaddle`, llamar a `playSound(SOUNDS.bounce)` después de la condición de salida. Prueba: cada golpe en la paleta suena una vez.
4. En `updateBall`, llamar a `playSound(SOUNDS.bounce)` una vez si la bola rebotó en una pared o en el techo. Prueba: los dos laterales y el techo suenan una vez por rebote.

## Criterios de aceptación

- [x] El juego abre con doble clic en `index.html`, sin errores en consola.
- [x] Al rebotar en la paleta suena `ball-bounce.mp3` una vez.
- [x] Al rebotar en la pared izquierda suena `ball-bounce.mp3` una vez.
- [x] Al rebotar en la pared derecha suena `ball-bounce.mp3` una vez.
- [x] Al rebotar en el techo suena `ball-bounce.mp3` una vez.
- [x] Al romper un bloque suena `break-sound.mp3` y no suena `ball-bounce.mp3`.
- [x] El sonido de rotura empieza cuando aparece la explosión.
- [x] Al romper bloques muy seguidos, cada sonido se oye completo.
- [x] Romper el último bloque suena igual que los demás.
- [x] No suena nada al cargar, al lanzar la bola, al mover la paleta, al perder una vida ni al reiniciar.
- [x] `index.html`, `style.css` y `assets/` no tienen cambios.

## Decisiones

- **Sí:** `Audio` del navegador. Funciona al abrir `index.html` con doble clic.
- **No:** Web Audio API. Cargar los archivos con `fetch` requiere un servidor local, en contra de la SPEC 01.
- **Sí:** copiar el audio con `cloneNode` en cada reproducción. Permite superponer sonidos con muy poco código.
- **No:** reiniciar el mismo audio. Cortaría el sonido anterior.
- **Sí:** el techo cuenta como pared.
- **Sí:** solo sonido de rotura al golpear un bloque.
- **No:** rotura y rebote a la vez. El sonido de bloque identifica ese impacto.
- **No:** sonido al lanzar la bola.
- **No:** control de silencio. Queda para una futura spec.

## Riesgos

| Riesgo                                             | Mitigación                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| El navegador bloquea el audio antes de interactuar | La bola solo se lanza con Espacio, así que ya hubo interacción. `catch` vacío. |
| Un archivo de audio no carga                       | El juego continúa sin ese sonido.                                              |
| El sonido se oye con retraso la primera vez        | Los audios se crean al cargar la página, antes de lanzar la bola.              |

## Lo que **no** entra en esta spec

- Silencio y control de volumen.
- Música de fondo y sonidos de lanzamiento, vida perdida, victoria o derrota.

Cada uno, si llega, va en su propia spec.

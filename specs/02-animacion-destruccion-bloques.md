# SPEC 02 — Animación de destrucción de bloques

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-12
> **Objetivo:** Mostrar una animación de explosión de 4 frames en el lugar de cada bloque destruido, sin cambiar la mecánica del juego.

## Alcance

**Dentro:**

- Cambios solo en `game.js`.
- Animación con `EXPLOSION_FRAMES[color]` de `assets/spritesheet.js`, dibujada con `drawFrame`.
- Duración total de `EXPLOSION_DURATION` (150 ms), repartida en partes iguales entre los 4 frames.
- Tamaño de la explosión igual al del bloque (`BLOCK.width` x `BLOCK.height`).
- La explosión usa el color del bloque destruido.
- El bloque deja de colisionar en el momento del impacto. La animación es solo visual.
- Los puntos se suman y la bola rebota en el momento del impacto, como en la SPEC 01.
- El estado `won` se activa cuando no quedan bloques vivos ni explosiones activas.
- Reiniciar la partida elimina las explosiones activas.

**Fuera de alcance (para futuras specs):**

- Sonido al destruir el bloque (`break-sound.mp3`).
- Partículas, temblor de pantalla u otros efectos propios.
- Animación al perder una vida o al lanzar la bola.
- Bloques que requieren más de un golpe y su animación de daño.
- Pausa del juego (las explosiones no necesitan congelarse).
- Cambios en `index.html`, `style.css` o `assets/`.

## Modelo de datos

Se añade una lista de explosiones activas al estado de `game.js`. `state.blocks` no cambia.

```js
const EXPLOSION_FRAME_COUNT = 4; // igual que EXPLOSION_FRAMES[color].length

const state = {
  // ...campos de la SPEC 01
  explosions: [], // { x, y, color, elapsed } con elapsed en milisegundos
};
```

Convenciones:

- `x`, `y` y `color` se copian del bloque en el momento del impacto.
- `elapsed` empieza en 0 y crece en `dt * 1000` en cada frame.
- El frame mostrado es `Math.floor(elapsed / EXPLOSION_DURATION * EXPLOSION_FRAME_COUNT)`.
- Cuando `elapsed >= EXPLOSION_DURATION`, la explosión se elimina de la lista.
- `EXPLOSION_DURATION` y `EXPLOSION_FRAMES` ya existen en `assets/spritesheet.js` y no se redefinen.

Reglas:

- Al romper un bloque se añade una explosión en el mismo frame en que `alive` pasa a `false`.
- Las explosiones avanzan en cualquier estado salvo `won` y `lost`, donde ya no quedan o no importan.
- Se dibujan debajo de la paleta y la bola, y encima del fondo.
- `resetGame` vacía `state.explosions`.
- La comprobación de victoria sale de `bounceOnBlocks` y pasa a `update`: `won` si no hay bloques vivos y `state.explosions` está vacío.

## Plan de implementación

1. Añadir `explosions: []` a `state`, la constante `EXPLOSION_FRAME_COUNT` y vaciar la lista en `resetGame`. Prueba: el juego funciona igual que antes, sin errores en consola.
2. En `bounceOnBlocks`, añadir una explosión a `state.explosions` al destruir un bloque. Prueba: en la consola, `state.explosions.length` sube en 1 por bloque roto.
3. Añadir `updateExplosions(dt)`, que suma `elapsed` y elimina las terminadas, y llamarla desde `update`. Prueba: `state.explosions` vuelve a quedar vacía unos 150 ms después de romper un bloque.
4. Añadir `drawExplosions()` y llamarla en `draw` antes de la paleta y la bola. Prueba: al romper un bloque se ven los 4 frames de su color en su posición.
5. Mover la condición de victoria de `bounceOnBlocks` a `update`, para que exija cero bloques vivos y cero explosiones. Prueba: al romper el último bloque se ve la explosión completa y luego aparece `¡Ganaste!`.

## Criterios de aceptación

- [x] El juego abre sin errores en consola.
- [x] Al romper un bloque aparece una animación de explosión en su posición.
- [x] La explosión tiene el color del bloque roto, una prueba por cada una de las 6 filas.
- [x] La animación muestra 4 frames distintos en orden.
- [x] La animación dura 150 ms y luego desaparece.
- [x] La explosión mide 64x32, igual que el bloque.
- [x] Los puntos suben 10 en el momento del impacto, no al terminar la animación.
- [x] La bola rebota en el momento del impacto y no choca con la explosión.
- [x] Se pueden ver varias explosiones a la vez si se rompen bloques en frames seguidos.
- [x] Al romper el último bloque se ve la animación completa antes de `¡Ganaste!`.
- [x] `¡Ganaste!` sigue mostrando 600 puntos.
- [x] Reiniciar con Espacio deja `state.explosions` vacío y 60 bloques.
- [x] Si la bola cae mientras hay una explosión activa, se resta 1 vida y no quedan restos visuales tras reiniciar.
- [x] `index.html`, `style.css` y `assets/` no tienen cambios.

## Decisiones

- **Sí:** usar los frames de `EXPLOSION_FRAMES`. Ya existen en el spritesheet y no requieren arte nuevo.
- **No:** efecto propio con partículas. Añade lógica y se puede hacer en otra spec.
- **Sí:** el bloque deja de colisionar al instante. Mantiene la mecánica de un solo golpe de la SPEC 01.
- **No:** bloque sólido durante la animación. Obligaría a evitar dobles puntos y contradice el modelo actual.
- **Sí:** `won` al terminar la última animación. La explosión final se ve completa antes del mensaje.
- **No:** `won` inmediato. El texto de victoria taparía la última explosión.
- **Sí:** lista aparte `state.explosions`. No mezcla estado visual con `state.blocks` y facilita el reinicio.
- **No:** campo `exploding` dentro de cada bloque. Obligaría a revisar `alive` en colisión, dibujo y victoria.
- **Sí:** `elapsed` en milisegundos acumulado con `dt`. Usa el mismo `dt` limitado por `MAX_DT` que el resto del juego.
- **No:** sonido. Queda para una spec de audio.

## Riesgos

| Riesgo                                                    | Mitigación                                                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| El índice de frame llega a 4 y sale del array             | Limitar el índice a `EXPLOSION_FRAME_COUNT - 1` al dibujar.            |
| La partida pasa a `lost` mientras quedan explosiones      | `resetGame` vacía la lista. Las explosiones no se dibujan en `lost`.   |
| `won` nunca llega si una explosión no se elimina          | `updateExplosions` elimina toda explosión con `elapsed >= duración`.   |
| El spritesheet no ha cargado y `drawFrame` no dibuja nada | El bucle empieza dentro de `loadSpritesheet`, igual que en la SPEC 01. |

## Lo que **no** entra en esta spec

- Sonidos de cualquier tipo.
- Partículas y otros efectos visuales.
- Pausa, menú de inicio y niveles adicionales.
- Bloques duros, power-ups y récords.

Cada uno, si llega, va en su propia spec.

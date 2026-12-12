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
const EXPLOSION_FRAME_COUNT = 4; // igual que EXPLOSION_FRAMES[color].length

const SOUNDS = {
  bounce: new Audio("assets/sounds/ball-bounce.mp3"),
  break: new Audio("assets/sounds/break-sound.mp3"),
};

const state = {
  status: "ready", // 'ready' | 'playing' | 'won' | 'lost'
  score: 0,
  lives: INITIAL_LIVES,
  paddle: { x: (CANVAS_WIDTH - PADDLE.width) / 2 },
  ball: { x: 0, y: 0, vx: 0, vy: 0 },
  blocks: [], // { x, y, color, alive }
  explosions: [], // { x, y, color, elapsed } con elapsed en milisegundos
};

const keys = { left: false, right: false };

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let lastTime = null;

function createBlocks() {
  return ROW_COLORS.flatMap((color, row) =>
    Array.from({ length: BLOCK.columns }, (_, column) => ({
      x: BLOCK.left + column * BLOCK.width,
      y: BLOCK.top + row * BLOCK.height,
      color,
      alive: true,
    })),
  );
}

// Reproduce una copia para que los sonidos puedan superponerse
function playSound(sound) {
  sound
    .cloneNode()
    .play()
    .catch(() => {});
}

function isGameOver() {
  return state.status === "won" || state.status === "lost";
}

function movePaddle(x) {
  if (isGameOver()) return;
  state.paddle.x = Math.max(0, Math.min(x, CANVAS_WIDTH - PADDLE.width));
}

function stickBall() {
  state.ball.x = state.paddle.x + (PADDLE.width - BALL.size) / 2;
  state.ball.y = PADDLE.y - BALL.size;
  state.ball.vx = 0;
  state.ball.vy = 0;
}

function resetGame() {
  state.status = "ready";
  state.score = 0;
  state.lives = INITIAL_LIVES;
  state.paddle.x = (CANVAS_WIDTH - PADDLE.width) / 2;
  state.blocks = createBlocks();
  state.explosions = [];
  stickBall();
}

function launchBall() {
  const side = Math.random() < 0.5 ? -1 : 1;
  state.ball.vx = side * BALL.speed * Math.sin(LAUNCH_ANGLE);
  state.ball.vy = -BALL.speed * Math.cos(LAUNCH_ANGLE);
  state.status = "playing";
}

function bounceOnPaddle() {
  const ball = state.ball;
  const paddleX = state.paddle.x;
  const touching =
    ball.x < paddleX + PADDLE.width &&
    ball.x + BALL.size > paddleX &&
    ball.y < PADDLE.y + PADDLE.height &&
    ball.y + BALL.size > PADDLE.y;

  if (ball.vy <= 0 || !touching) return;
  playSound(SOUNDS.bounce);

  // -1 en el extremo izquierdo, 0 en el centro, 1 en el extremo derecho
  const offset = (ball.x + BALL.size / 2 - (paddleX + PADDLE.width / 2)) / (PADDLE.width / 2);
  const angle = Math.max(-1, Math.min(offset, 1)) * MAX_BOUNCE_ANGLE;

  ball.y = PADDLE.y - BALL.size;
  ball.vx = BALL.speed * Math.sin(angle);
  ball.vy = -BALL.speed * Math.cos(angle);
}

// Cuánto se solapan la bola y un bloque en cada eje (0 si no se tocan)
function getOverlap(block) {
  const ball = state.ball;
  const x = Math.min(ball.x + BALL.size, block.x + BLOCK.width) - Math.max(ball.x, block.x);
  const y = Math.min(ball.y + BALL.size, block.y + BLOCK.height) - Math.max(ball.y, block.y);
  return { x: Math.max(0, x), y: Math.max(0, y) };
}

function bounceOnBlocks() {
  // Solo un bloque por frame: el que más superficie comparte con la bola
  let hit = null;
  let hitOverlap = null;
  let hitArea = 0;

  for (const block of state.blocks) {
    if (!block.alive) continue;
    const overlap = getOverlap(block);
    const area = overlap.x * overlap.y;
    if (area > hitArea) {
      hit = block;
      hitOverlap = overlap;
      hitArea = area;
    }
  }

  if (!hit) return;
  hit.alive = false;
  state.explosions.push({ x: hit.x, y: hit.y, color: hit.color, elapsed: 0 });
  playSound(SOUNDS.break);
  state.score += POINTS_PER_BLOCK;

  const ball = state.ball;
  if (hitOverlap.x < hitOverlap.y) {
    const fromLeft = ball.x + BALL.size / 2 < hit.x + BLOCK.width / 2;
    ball.x = fromLeft ? hit.x - BALL.size : hit.x + BLOCK.width;
    ball.vx = Math.abs(ball.vx) * (fromLeft ? -1 : 1);
  } else {
    const fromTop = ball.y + BALL.size / 2 < hit.y + BLOCK.height / 2;
    ball.y = fromTop ? hit.y - BALL.size : hit.y + BLOCK.height;
    ball.vy = Math.abs(ball.vy) * (fromTop ? -1 : 1);
  }
}

function updateBall(dt) {
  const ball = state.ball;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // Un solo sonido aunque toque pared y techo a la vez (esquina)
  const hitWall = ball.x < 0 || ball.x > CANVAS_WIDTH - BALL.size || ball.y < 0;
  if (hitWall) playSound(SOUNDS.bounce);

  if (ball.x < 0) {
    ball.x = 0;
    ball.vx = Math.abs(ball.vx);
  } else if (ball.x > CANVAS_WIDTH - BALL.size) {
    ball.x = CANVAS_WIDTH - BALL.size;
    ball.vx = -Math.abs(ball.vx);
  }

  if (ball.y < 0) {
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
  }

  bounceOnPaddle();
  bounceOnBlocks();

  if (ball.y > CANVAS_HEIGHT) {
    state.lives -= 1;
    if (state.lives === 0) {
      state.status = "lost";
    } else {
      state.status = "ready";
      stickBall();
    }
  }
}

function setKey(event, pressed) {
  if (event.code === "ArrowLeft") keys.left = pressed;
  else if (event.code === "ArrowRight") keys.right = pressed;
  else return;

  event.preventDefault();
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    if (event.repeat) return;
    if (state.status === "ready") launchBall();
    else if (isGameOver()) resetGame();
    return;
  }

  setKey(event, true);
});
document.addEventListener("keyup", (event) => setKey(event, false));

canvas.addEventListener("mousemove", (event) => {
  const mouseX = event.clientX - canvas.getBoundingClientRect().left;
  movePaddle(mouseX - PADDLE.width / 2);
});

function updateExplosions(dt) {
  for (const explosion of state.explosions) explosion.elapsed += dt * 1000;
  state.explosions = state.explosions.filter((explosion) => explosion.elapsed < EXPLOSION_DURATION);
}

function update(dt) {
  const direction = keys.right - keys.left;
  movePaddle(state.paddle.x + direction * PADDLE.speed * dt);

  if (state.status === "ready") stickBall();
  else if (state.status === "playing") updateBall(dt);

  if (!isGameOver()) updateExplosions(dt);

  if (
    state.status === "playing" &&
    state.explosions.length === 0 &&
    state.blocks.every((block) => !block.alive)
  ) {
    state.status = "won";
  }
}

function drawHud() {
  ctx.fillStyle = "#fff";
  ctx.font = "20px monospace";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillText(`Puntos: ${state.score}`, 16, 16);
  drawLives();
}

function drawLives() {
  const size = 18;
  const gap = 6;
  for (let i = 0; i < state.lives; i++) {
    const x = CANVAS_WIDTH - 16 - size - i * (size + gap);
    drawSprite(ctx, "ball", x, 16, size, size);
  }
}

function drawEndScreen() {
  const centerX = CANVAS_WIDTH / 2;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "top";
  ctx.textAlign = "center";
  ctx.font = "48px monospace";
  ctx.fillText(state.status === "won" ? "¡Ganaste!" : "Perdiste", centerX, 310);
  ctx.font = "20px monospace";
  ctx.fillText(`Puntos: ${state.score}`, centerX, 380);
  ctx.fillText("Presiona Espacio para reiniciar", centerX, 420);
}

function drawExplosions() {
  for (const explosion of state.explosions) {
    const index = Math.min(
      Math.floor((explosion.elapsed / EXPLOSION_DURATION) * EXPLOSION_FRAME_COUNT),
      EXPLOSION_FRAME_COUNT - 1,
    );
    drawFrame(ctx, EXPLOSION_FRAMES[explosion.color][index], explosion.x, explosion.y, BLOCK.width, BLOCK.height);
  }
}

function draw() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  for (const block of state.blocks) {
    if (!block.alive) continue;
    drawSprite(ctx, `block_${block.color}`, block.x, block.y, BLOCK.width, BLOCK.height);
  }
  drawExplosions();
  drawSprite(ctx, "paddle", state.paddle.x, PADDLE.y, PADDLE.width, PADDLE.height);
  drawSprite(ctx, "ball", state.ball.x, state.ball.y, BALL.size, BALL.size);

  if (isGameOver()) drawEndScreen();
  else drawHud();
}

function loop(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DT);
  lastTime = time;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

resetGame();
loadSpritesheet(() => requestAnimationFrame(loop));

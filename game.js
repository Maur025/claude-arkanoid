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
  paddle: { x: (CANVAS_WIDTH - PADDLE.width) / 2 },
  ball: { x: 0, y: 0, vx: 0, vy: 0 },
  blocks: [], // { x, y, color, alive }
};

const keys = { left: false, right: false };

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let lastTime = null;

function movePaddle(x) {
  state.paddle.x = Math.max(0, Math.min(x, CANVAS_WIDTH - PADDLE.width));
}

function setKey(event, pressed) {
  if (event.code === "ArrowLeft") keys.left = pressed;
  else if (event.code === "ArrowRight") keys.right = pressed;
  else return;

  event.preventDefault();
}

document.addEventListener("keydown", (event) => setKey(event, true));
document.addEventListener("keyup", (event) => setKey(event, false));

canvas.addEventListener("mousemove", (event) => {
  const mouseX = event.clientX - canvas.getBoundingClientRect().left;
  movePaddle(mouseX - PADDLE.width / 2);
});

function update(dt) {
  const direction = keys.right - keys.left;
  movePaddle(state.paddle.x + direction * PADDLE.speed * dt);
}

function draw() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSprite(ctx, "paddle", state.paddle.x, PADDLE.y, PADDLE.width, PADDLE.height);
}

function loop(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DT);
  lastTime = time;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

loadSpritesheet(() => requestAnimationFrame(loop));

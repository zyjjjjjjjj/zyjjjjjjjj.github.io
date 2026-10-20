// =========================
// 0) Canvas / Context
// =========================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const debugOutput = document.getElementById("debugOutput");

// =========================
// 1) Helpers
// =========================
function img(src) { const i = new Image(); i.src = src; return i; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// tile 坐标转换
const TILE_SIZE = 32;
function toTile(v) { return Math.floor(v / TILE_SIZE); }
function tileX(col) { return col * TILE_SIZE; }
function tileY(row) { return row * TILE_SIZE; }

// =========================
// 2) Assets / Links / Audio
// =========================
const link1 = "project/posts/BProject/index.html";
const link2 = "project/posts/OptiX based path tracing renderer/pathTracing.html";
const link3 = "project/posts/Dynamic Machine/Dynamic Machine.html";

const assets = {
  article1: img("project/posts/Social Agent/socialAgentPage.jpg"),
  article2: img("project/posts/OptiX based path tracing renderer/pathTracing.jpeg"),
  article3: img("project/posts/Dynamic Machine/Dynamic Machine.jpeg"),

  mario: {
    right: img("res/marioRight.png"),
    left: img("res/marioLeft.png"),
    runRight: [img("res/marioRunRight1.png"), img("res/marioRunRight2.png"), img("res/marioRunRight3.png")],
    runLeft:  [img("res/marioRunLeft1.png"),  img("res/marioRunLeft2.png"),  img("res/marioRunLeft3.png")],
    jumpRight: img("res/marioJumpRight.png"),
    jumpLeft:  img("res/marioJumpLeft.png"),
  },

  brick: img("res/brick.png"),
  coinA: img("res/coin.png"),
  coinB: img("res/coin2.png"),
  wall: img("res/wall.png"),
  lucky: img("res/lucky.png"),
  pipe: img("res/pipe.png"),
  cloud1: img("res/cloud1.png"),
  cloud2: img("res/cloud2.png"),
  cloud3: img("res/cloud3.png"),
  yahaha: img("res/yahaha.png"),
};

const audio = {
  yahaha: new Audio("res/yahaha.mp3"),
  bye: new Audio("res/bye.mp3"),
};
let playByeWhenYahahaLeaves = false;

// =========================
// 3) Input Manager
// =========================
const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  jumpPressedThisFrame: false,
};

function resetInput() {
  input.left = input.right = input.up = input.down = false;
  input.jumpPressedThisFrame = false;
}

window.addEventListener("blur", resetInput);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) resetInput();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") input.left = true;
  if (e.key === "ArrowRight") input.right = true;
  if (e.key === "ArrowDown") { e.preventDefault(); input.down = true; }
  if (e.key === " " || e.key === "ArrowUp") {
    e.preventDefault();
    if (!input.up) input.jumpPressedThisFrame = true; // 只在按下瞬间记一次
    input.up = true;
  }
});
window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft") input.left = false;
  if (e.key === "ArrowRight") input.right = false;
  if (e.key === "ArrowDown") input.down = false;
  if (e.key === " " || e.key === "ArrowUp") input.up = false;
});

// touch（保留你原先的音频 load 行为）
function bindTouch(id, onStart, onEnd) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("touchstart", onStart, { passive: true });
  el.addEventListener("touchend", onEnd, { passive: true });
}
bindTouch("right", () => { audio.bye.load(); input.right = true; }, () => input.right = false);
bindTouch("left",  () => { audio.yahaha.load(); input.left = true; }, () => input.left = false);
bindTouch("up",    () => { audio.yahaha.load(); if (!input.up) input.jumpPressedThisFrame = true; input.up = true; }, () => input.up = false);
bindTouch("down",  () => input.down = true, () => input.down = false);

// =========================
// 4) Tiles / Map
// =========================
// 约定：
// 0 empty
// 1 brick
// 2 grassTop
// 3 dirt
// 4 coin
// 5 wall
// 6 lucky
// 7 pipe (2x2)
// 8 seed
// 9 yahaha
// 10 breakable-ish
// 11/12/13 clouds
// 21/22/23 articles
// 31/32/33 pipe targets

// ⚠️ 把你原来的 map 原封不动粘到这里（不要改内容）
const map = [
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 0, 4, 4, 4, 0, 4, 0, 0, 0, 4, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,11, 0, 0, 0, 0,       0, 0, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0],
    [5, 0,12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 0, 4, 0, 0, 0, 4, 0,12, 0, 4, 0, 0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,       0, 0,21, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 23, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 0 , 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,11, 0, 0, 0, 4, 4, 4, 4, 0, 4, 4, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 4, 0, 0, 0, 4, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 0, 4, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 4, 0, 4, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 0, 4, 4, 4, 0, 4, 4, 4, 0, 4, 4, 4, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0 , 4, 0, 4, 0, 4, 0, 4, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 0 , 4, 4, 0, 0, 0, 4, 4, 0, 0, 0, 0],
    [5, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [5, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1,10,10, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0,       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 31,0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 32,0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0 , 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 33,0, 0, 0, 0, 0, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0,       0, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 0,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0,       5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,  0, 0, 0, 0, 0, 0, 0, 0, 0,    5, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,  0, 0, 0, 0, 0, 0, 0, 0, 0,    5, 5, 5 , 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,  0, 0, 0, 0, 0, 0, 0, 0, 0,    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 , 5, 0, 0, 0, 0, 0],
    [5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,       2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  2, 2, 2, 2, 2, 2, 2, 2, 2,    2, 2, 2 , 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  2, 2, 2, 2, 2, 2, 2, 2, 2,    2, 2, 2 , 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,  2, 2, 2, 2, 2, 2, 2, 2, 2,    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2 , 5],
    [5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,       3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,  3, 3, 3, 3, 3, 3, 3, 3, 3,    3, 3, 3 , 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,  3, 3, 3, 3, 3, 3, 3, 3, 3,    3, 3, 3 , 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,  3, 3, 3, 3, 3, 3, 3, 3, 3,    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3 , 5],
];

// tile 行为表（核心：把各种 tile 的绘制/碰撞/事件集中管理）
const tileDefs = {
  0: { solid: false, draw() {} },

  1: { solid: true, draw(x,y) { ctx.drawImage(assets.brick, x, y, TILE_SIZE, TILE_SIZE); } },
  5: { solid: true, draw(x,y) { ctx.drawImage(assets.wall, x, y, TILE_SIZE, TILE_SIZE); } },
  6: { solid: true, draw(x,y) { ctx.drawImage(assets.lucky, x, y, TILE_SIZE, TILE_SIZE); } },

  2: { solid: false, draw(x,y) { ctx.fillStyle = "green"; ctx.fillRect(x, y, TILE_SIZE, 0.5*TILE_SIZE); } },
  3: { solid: false, draw(x,y) { ctx.fillStyle = "rgb(96, 48, 0)"; ctx.fillRect(x, y - 0.5*TILE_SIZE, TILE_SIZE*1.1, 1.5*TILE_SIZE); } },

  4: { // coin：非 solid，overlap 就吃
    solid: false,
    hitboxScale: 0.75,
    draw(x,y, state) {
      // coin 翻转：由 state.coinScale / state.coinBias 控制宽度
      const w = state.coinScale * TILE_SIZE;
      const bx = x + state.coinBias;
      if (state.coinCosRaw > 0) ctx.drawImage(assets.coinA, bx, y, w, TILE_SIZE);
      else ctx.drawImage(assets.coinB, bx, y, w, TILE_SIZE);
    },
  },

  7: { // pipe 2x2 solid
    solid: true,
    size: { w: 2*TILE_SIZE, h: 2*TILE_SIZE },
    draw(x,y) { ctx.drawImage(assets.pipe, x, y, 2*TILE_SIZE, 2*TILE_SIZE); }
  },

  9: { // yahaha（非 solid）
    solid: false,
    size: { w: 2*TILE_SIZE, h: 2*TILE_SIZE },
    draw(x,y, state) {
      ctx.drawImage(assets.yahaha, x, y, 2*TILE_SIZE, 2*TILE_SIZE);
      // 你原来逻辑：当 playAudio && col*tileSize-viewport < 32 播 bye
      if (playByeWhenYahahaLeaves && x < 32) {
        audio.bye.play();
        playByeWhenYahahaLeaves = false;
      }
    }
  },

  10: { // “顶到会变墙”的 tile（保持你原行为：只有从下往上撞才会变 5）
    solid: true,
    draw(x,y) { /* 你原本没画 10（它通常是 1/1/1 的那种），这里保持为空或你可自行补图 */ }
  },

  11: { solid:false, draw(x,y){ ctx.drawImage(assets.cloud1, x, y, 2*TILE_SIZE, 2*TILE_SIZE);} },
  12: { solid:false, draw(x,y){ ctx.drawImage(assets.cloud2, x, y, 4*TILE_SIZE, 2*TILE_SIZE);} },
  13: { solid:false, draw(x,y){ ctx.drawImage(assets.cloud3, x, y, 6*TILE_SIZE, 2*TILE_SIZE);} },

  21: { solid:false, draw(x,y){ ctx.drawImage(assets.article1, x, y, 16*TILE_SIZE, 9*TILE_SIZE);} },
  22: { solid:false, draw(x,y){ ctx.drawImage(assets.article2, x, y, 16*TILE_SIZE, 9*TILE_SIZE);} },
  23: { solid:false, draw(x,y){ ctx.drawImage(assets.article3, x, y, 16*TILE_SIZE, 9*TILE_SIZE);} },

  8:  { solid:false, draw(){} }, // yahaha
  31: { solid:false, draw(){} },
  32: { solid:false, draw(){} },
  33: { solid:false, draw(){} },
};

// 获取 tile 的碰撞盒（用于 solid tile 或 coin overlap 检测）
function getTileRect(row, col, tileId) {
  const def = tileDefs[tileId] || tileDefs[0];
  const x = tileX(col);
  const y = tileY(row);

  let w = TILE_SIZE, h = TILE_SIZE;
  if (def.size) { w = def.size.w; h = def.size.h; }

  // coin hitbox 缩放（保持你原来的 0.75 + 偏移 0.125）
  if (tileId === 4) {
    const scale = def.hitboxScale ?? 1;
    const bias = (1 - scale) * 0.5 * TILE_SIZE;
    return { x: x + bias, y: y + bias, w: TILE_SIZE * scale, h: TILE_SIZE * scale };
  }

  return { x, y, w, h };
}

// =========================
// 5) Mario / Camera State
// =========================
const mario = {
  x: 530,
  y: canvas.height - TILE_SIZE * 5,
  w: 32,
  h: 64,

  dx: 0,
  dy: 0,

  acceleration: 350,
  maxSpeed: 250,
  jumpHeight: 4.5*TILE_SIZE,
  gravity: 1300,
  jumpSpeed:0, // 由跳跃高度和重力计算初速度

  onGround: false,
  onPipe: false,
  underCeiling: false,

  crouched: false,
  isJumping: false,
  facing: "right",

  runFrameTime: 0, // 用时间累计控制跑步帧
};
mario.jumpSpeed = -Math.sqrt(2 * mario.gravity * mario.jumpHeight);

const camera = {
  viewport: 320,
  speed: 0,
};

// =========================
// 6) Gameplay Logic
// =========================
let pipeLink = undefined;

function tryJump() {
  if (input.jumpPressedThisFrame && mario.onGround && !mario.underCeiling) {
    mario.dy = mario.jumpSpeed;
    mario.onGround = false;
    mario.onPipe = false;
    mario.isJumping = true;
  }
}

function updateHorizontal(dt) {
  const movingRight = input.right && !input.left;
  const movingLeft  = input.left && !input.right;

  if (movingRight) {
    mario.facing = "right";
    mario.dx += (mario.dx < 0 ? 2 : 1) * mario.acceleration * dt;
  } else if (movingLeft) {
    mario.facing = "left";
    mario.dx -= (mario.dx > 0 ? 2 : 1) * mario.acceleration * dt;
  } else {
    // friction（原逻辑等价：减速到 0）
    if (mario.dx > 0) mario.dx = Math.max(0, mario.dx - mario.acceleration * dt);
    else if (mario.dx < 0) mario.dx = Math.min(0, mario.dx + mario.acceleration * dt);
  }

  mario.dx = clamp(mario.dx, -mario.maxSpeed, mario.maxSpeed);
}

function updateCrouch() {
  // 下蹲：保持你原表现：高度变 32，并把 y 往下挪 32
  if (input.down && !mario.onPipe) {
    if (!mario.crouched) {
      mario.crouched = true;
      mario.h = 32;
      mario.y += 32;
    }
    return;
  }

  // ✅ 这里是“新站起逻辑”：松开↓后，如果头顶没有实心块则站起
  if (!input.down && mario.crouched) {
    // 试着把身体恢复成 64，高度增加 32，y 往上挪 32
    // 先检测上方是否会撞到 solid
    const testY = mario.y - 32;
    const pts = getMarioPointsAt(mario.x, testY, mario.w, 64);
    const headHit = hitAtPoint(pts.head.x, pts.head.y, "headUp");
    if (!headHit) {
      // 没撞到实心块，可以站起
      mario.crouched = false;
      mario.h = 64;
      mario.y = testY;
    }
    else {
      // 撞到实心块，保持下蹲状态
      mario.underCeiling = true;
    }
  }
}

// =========================
// 7) Collision (Axis-separated)
// =========================
const EPS = 0.0001;

// --------已弃用--------
/*
function tileRangeForRect(x, y, w, h) {
  const r0 = clamp(toTile(y) - 1, 0, map.length - 1);
  const r1 = clamp(toTile(y + h) + 2, 0, map.length - 1);
  const c0 = clamp(toTile(x) - 1, 0, map[0].length - 1);
  const c1 = clamp(toTile(x + w) + 2, 0, map[0].length - 1);
  return { r0, r1, c0, c1 };
}

function wouldCollideAt(x, y, w, h) {
  const { r0, r1, c0, c1 } = tileRangeForRect(x, y, w, h);
  for (let row = r0; row <= r1; row++) {
    for (let col = c0; col <= c1; col++) {
      const id = map[row][col];
      const def = tileDefs[id] || tileDefs[0];
      if (!def.solid) continue;
      if (id > 10) continue; // 保持你原逻辑：>10 不参与碰撞
      const t = getTileRect(row, col, id);
      if (aabb(x, y, w, h, t.x, t.y, t.w, t.h)) return true;
    }
  }
  return false;
}

function collectOverlaps() {
  // coin overlap -> eat (保持原行为)
  const { r0, r1, c0, c1 } = tileRangeForRect(mario.x, mario.y, mario.w, mario.h);
  for (let row = r0; row <= r1; row++) {
    for (let col = c0; col <= c1; col++) {
      const id = map[row][col];
      if (id !== 4) continue;
      const t = getTileRect(row, col, id);
      if (aabb(mario.x, mario.y, mario.w, mario.h, t.x, t.y, t.w, t.h)) {
        map[row][col] = 0;
      }
    }
  }
}

function resolveX(nextX) {
  const { r0, r1, c0, c1 } = tileRangeForRect(nextX, mario.y, mario.w, mario.h);

  for (let row = r0; row <= r1; row++) {
    for (let col = c0; col <= c1; col++) {
      const id = map[row][col];
      const def = tileDefs[id] || tileDefs[0];
      if (!def.solid) continue;
      if (id > 10) continue;
      if (id === 10) continue; // 保持你原：10 在侧面/落地等很多情况直接 continue

      const t = getTileRect(row, col, id);
      if (!aabb(nextX, mario.y, mario.w, mario.h, t.x, t.y, t.w, t.h)) continue;

      if (mario.dx > 0) {
        nextX = t.x - mario.w;
      } else if (mario.dx < 0) {
        nextX = t.x + t.w;
      }
      mario.dx = 0; // 更稳定：撞墙就停（你原来会 next_x 卡住但 dx 不一定归零）
    }
  }

  return nextX;
}

function resolveY(nextY) {
  mario.onGround = false;
  mario.onPipe = false;
  mario.underCeiling = false;

  const { r0, r1, c0, c1 } = tileRangeForRect(mario.x, nextY, mario.w, mario.h);

  for (let row = r0; row <= r1; row++) {
    for (let col = c0; col <= c1; col++) {
      const id = map[row][col];
      const def = tileDefs[id] || tileDefs[0];
      if (!def.solid) continue;
      if (id > 10) continue;

      const t = getTileRect(row, col, id);
      if (!aabb(mario.x, nextY, mario.w, mario.h, t.x, t.y, t.w, t.h)) continue;

      // 下落撞到地面
      if (mario.dy >= 0) {
        if (id === 10) continue; // 保持你原逻辑：10 在 bottomCollision 分支会 continue
        nextY = t.y - mario.h;
        mario.dy = 0;
        mario.onGround = true;
        mario.isJumping = false;

        // pipe 顶部：允许下去跳转
        if (id === 7) {
          mario.onPipe = true;
          // pipeLink：保持你原规则（看 pipe 下方一格）
          const below = map[row + 1]?.[col];
          if (below === 0) pipeLink = "trap.html";
          else if (below === 31) pipeLink = link1;
          else if (below === 32) pipeLink = link2;
          else if (below === 33) pipeLink = link3;
        }
      }
      // 上升撞到天花板（顶砖）
      else {
        // 顶到：保持你原的特殊行为：10 会变 5；6 会触发 yahaha
        if (id === 10) map[row][col] = 5;
        if (id === 6 && map[row - 2]?.[col] === 8) {
          audio.yahaha.play();
          playByeWhenYahahaLeaves = true;
          map[row - 2][col] = 9;
        }

        nextY = t.y + t.h;
        mario.dy = 0;
        mario.underCeiling = true;
      }
    }
  }

  // 稳定落地判定：避免浮点误差
  if (mario.onGround && mario.dy === 0) {
    // nothing
  }

  return nextY;
}
*/

// 五点式碰撞参数（可微调）
const INSET_X = 1/8;           // 脚/肩距离左右边界的内缩
const SHOULDER_INSET_Y = 7/16;

function getMarioPointsAt(x, y, w, h) {
  const head = { x: x + w * 0.5, y: y + EPS };

  // 肩点：放在上半身偏上位置（蹲下时也会自动降低）
  const shoulderY = y + h * SHOULDER_INSET_Y;

  const shoulderL = { x: x + w * INSET_X,       y: shoulderY };
  const shoulderR = { x: x + w - w * INSET_X,   y: shoulderY };

  const footY = y + h - EPS;
  const footL = { x: x + w * INSET_X,       y: footY };
  const footR = { x: x + w - w * INSET_X,   y: footY };
  return { head, shoulderL, shoulderR, footL, footR };
}

/**
 * 在一个点上找“实心砖”的碰撞信息。
 */
function hitAtPoint(px, py, invokeHidden=false, solidOnly = true) {
  const row = toTile(py);
  const col = toTile(px);

  // pipe 是 2x2，但 map 里通常只有左上角一个 7。
  // 所以要向左/上回溯检查 4 个候选左上角，确认点是否落在 pipe 的 2x2 范围内。
  const pipeCandidates = [
    [row, col],
    [row - 1, col],
    [row, col - 1],
    [row - 1, col - 1],
  ];

  for (const [r, c] of pipeCandidates) {
    if (r < 0 || c < 0 || r >= map.length || c >= map[0].length) continue;
    if (map[r][c] !== 7) continue;

    const rect = { x: tileX(c), y: tileY(r), w: 2 * TILE_SIZE, h: 2 * TILE_SIZE };
    if (px >= rect.x && px < rect.x + rect.w && py >= rect.y && py < rect.y + rect.h) {
      return { id: 7, row: r, col: c, rect };
    }
  }

  // 普通 tile（1 tile）
  if (row < 0 || col < 0 || row >= map.length || col >= map[0].length) return null;

  const id = map[row][col];
  const def = tileDefs[id] || tileDefs[0];
  if (solidOnly && !def.solid) return null;

  // 10：保持你原逻辑 —— 只有“向上顶到”才算碰撞（并且会变 5）
  if (id === 10 && !invokeHidden) return null;

  const rect = getTileRect(row, col, id);
  if (px >= rect.x && px < rect.x + rect.w && py >= rect.y && py < rect.y + rect.h) {
    return { id, row, col, rect };
  }
  return null;
}

// 顶到砖块时的副作用（保持你原逻辑）
function onHitFromBelow(tileId, row, col) {
  if (tileId === 10) {
    map[row][col] = 5;
  }
  if (tileId === 6 && map[row - 2]?.[col] === 8) {
    audio.yahaha.play();
    playByeWhenYahahaLeaves = true;
    map[row - 2][col] = 9;
  }
}

function updatePipeLink(pipeTopLeftRow, pipeTopLeftCol) {
  const below = map[pipeTopLeftRow + 1]?.[pipeTopLeftCol];
  if (below === 0) pipeLink = "trap.html";
  else if (below === 31) pipeLink = link1;
  else if (below === 32) pipeLink = link2;
  else if (below === 33) pipeLink = link3;
}

/**
 * 五点式移动与碰撞解算：
 * - 头点/脚点：绝不允许进入砖（会直接“卡在边界上”）
 * - 肩点：在 dy<0 上升时如果撞到砖 -> 给横向挤出速度，并把肩点推出砖外
 */
function moveAndCollide(dt) {
  mario.onGround = false;
  mario.onPipe = false;
  mario.underCeiling = false;

  // 预测位置
  let nextX = mario.x + mario.dx * dt;
  let nextY = mario.y + mario.dy * dt;

  // --- 1) 先处理水平（用“肩+脚”点做 side 碰撞） ---
  if (mario.dx !== 0) {
    const pts = getMarioPointsAt(nextX, mario.y, mario.w, mario.h);
    // Braking can change facing before horizontal velocity reverses.
    const movingRight = mario.dx > 0;

    const p1 = movingRight ? pts.shoulderR : pts.shoulderL;
    const p2 = movingRight ? pts.footR     : pts.footL;

    const hit1 = hitAtPoint(p1.x, p1.y);
    const hit2 = hitAtPoint(p2.x, p2.y);

    if (hit2) {
      if (movingRight) nextX = hit2.rect.x - mario.w - EPS + mario.w * INSET_X;
      else nextX = hit2.rect.x + hit2.rect.w + EPS - mario.w * INSET_X;
      mario.dx = 0;
    }
    else if (hit1) {
      if (movingRight) 
        nextX = Math.max((hit1.rect.x) - (mario.w - INSET_X) - EPS, nextX - mario.maxSpeed*dt);
      else 
        nextX = Math.min((hit1.rect.x + hit1.rect.w) - INSET_X + EPS, nextX + mario.maxSpeed*dt);
        
      mario.dx = 0;
    }
  }
  else
  {
    // 静止时只检查肩
    const pts = getMarioPointsAt(nextX, mario.y, mario.w, mario.h);
    const hitL = hitAtPoint(pts.shoulderL.x, pts.shoulderL.y);
    const hitR = hitAtPoint(pts.shoulderR.x, pts.shoulderR.y);
    if (hitL) 
        nextX = Math.min((hitL.rect.x + hitL.rect.w) - INSET_X + EPS, nextX + mario.maxSpeed*dt);
    else if (hitR) 
        nextX = Math.max((hitR.rect.x) - (mario.w - INSET_X) - EPS, nextX - mario.maxSpeed*dt);

  }

  // --- 2) 再处理垂直：落地（脚点）/顶砖（头点） ---
  // 先用更新后的 nextX 来算垂直
  if (mario.dy >= 0) {
    // 下落：脚点不能进入砖
    const pts = getMarioPointsAt(nextX, nextY, mario.w, mario.h);
    const hitL = hitAtPoint(pts.footL.x, pts.footL.y);
    const hitR = hitAtPoint(pts.footR.x, pts.footR.y);
    const hit = hitL || hitR;

    if (hit) {
      nextY = hit.rect.y - mario.h - EPS;  // 脚点卡在砖顶
      mario.dy = 0;
      mario.onGround = true;
      mario.isJumping = false;

      if (hit.id === 7 && hitL && hitR) {
        mario.onPipe = true;
        updatePipeLink(hit.row, hit.col); // hit.row/col 是 pipe 左上角
      }
    }
  } else {
    // 上升：头点不能进入砖（并触发 10/6 的事件）
    const pts = getMarioPointsAt(nextX, nextY, mario.w, mario.h);

    const headHit = hitAtPoint(pts.head.x, pts.head.y, true);
    if (headHit) {
      // 头点卡在砖底
      nextY = headHit.rect.y + headHit.rect.h + EPS;
      mario.dy = 0;
      mario.underCeiling = true;

      onHitFromBelow(headHit.id, headHit.row, headHit.col);
    }

  }

  // 应用
  mario.x = nextX;
  mario.y = nextY;
}

function collectOverlaps() {
    const pts = getMarioPointsAt(mario.x, mario.y, mario.w, mario.h);
    for(const p of [pts.head, pts.shoulderL, pts.shoulderR, pts.footL, pts.footR]) {
        const hit = hitAtPoint(p.x, p.y, false, false);
        if (hit && hit.id === 4) {
          map[hit.row][hit.col] = 0;
        }
    }
}

// =========================
// 8) Rendering
// =========================
let angle = 0;

function computeCoinAnim(dt) {
  angle += Math.PI / 180 * 90 * dt;
  const cosRaw = Math.cos(angle);
  const coinScale = 0.8 * Math.abs(cosRaw) + 0.2;    // 等价于你原分段写法
  const coinBias  = 0.5 * (1 - coinScale) * TILE_SIZE;
  return { coinScale, coinBias, coinCosRaw: cosRaw };
}

function drawMap(state) {
  // 按相机裁剪列（沿用你原来的思路）
  const vp = camera.viewport;
  const colStart = Math.max(0, Math.floor((vp - 16 * TILE_SIZE) / TILE_SIZE));
  const colEnd = Math.min(map[0].length, Math.ceil((vp + canvas.width + 5 * TILE_SIZE) / TILE_SIZE));

  for (let row = 0; row < map.length; row++) {
    for (let col = colStart; col < colEnd; col++) {
      const id = map[row][col];
      if (id === 0) continue;
      const def = tileDefs[id] || tileDefs[0];

      const x = tileX(col) - vp;
      const y = tileY(row);

      def.draw?.(x, y, state);
    }
  }
}

function drawMario(dt) {
  const moving = Math.abs(mario.dx) > 0.5 || input.left || input.right;
  const jumping = mario.isJumping;

  let sprite;
  if (jumping) {
    sprite = (mario.facing === "right") ? assets.mario.jumpRight : assets.mario.jumpLeft;
  } else if (moving) {
    // Scale animation progress by actual speed; full speed keeps 10 frame changes/sec.
    mario.runFrameTime += dt * clamp(Math.abs(mario.dx) / mario.maxSpeed, 0, 1);
    // 三帧顺序循环：1 → 2 → 3 → 1。
    const idx = Math.floor(mario.runFrameTime * 10) % 3;
    sprite = (mario.facing === "right") ? assets.mario.runRight[idx] : assets.mario.runLeft[idx];
  } else {
    mario.runFrameTime = 0;
    sprite = (mario.facing === "right") ? assets.mario.right : assets.mario.left;
  }

  ctx.drawImage(sprite, mario.x - camera.viewport, mario.y, mario.w, mario.h);
}

function updateCamera(dt) {
  // 沿用你原规则：mario 在 viewport+400 右侧/左侧才移动
  const targetEdge = camera.viewport + 400;

  if (mario.dx < 0 && mario.x < targetEdge) camera.speed = mario.dx;
  else if (mario.dx > 0 && mario.x > targetEdge) camera.speed = mario.dx;
  else camera.speed = 0;

  camera.viewport += camera.speed * dt;
  camera.viewport = Math.max(0, camera.viewport);
}

// =========================
// 9) Main Loop
// =========================
let lastTime = 0;

function loop(now) {
    if (!lastTime) lastTime = now;
    let dt = (now - lastTime) / 1000;
    lastTime = now;

    // 防止标签页切回来 dt 巨大导致穿墙
    dt = clamp(dt, 0, 1 / 30);

    // Clear
    ctx.fillStyle = "rgb(86, 121, 186)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const coinAnim = computeCoinAnim(dt);

    updateCrouch();
    tryJump();
    updateHorizontal(dt);

    // pipe：按下 ↓ 且在 pipe 上 -> 跳转（保留你原行为）
    if (input.down && mario.onPipe && pipeLink) {
    console.log("enter pipe to", pipeLink);
    input.down = false;
    input.left = input.right = input.up = false;
    window.location.href = pipeLink;
    return;
    }

    // 物理积分 + 五点式碰撞
    mario.dy += mario.gravity * dt;
    moveAndCollide(dt);

    // 边界（保留你原限制：底部 canvas.height-64）
    mario.x = Math.max(0, mario.x);
    if (mario.y + mario.h > canvas.height - 64) {
    mario.y = canvas.height - 64 - mario.h;
    mario.dy = 0;
    mario.onGround = true;
    mario.isJumping = false;
    }

    // overlap 事件（coin）
    collectOverlaps();

    // 渲染
    drawMap(coinAnim);
    drawMario(dt);

    updateCamera(dt);

    // reset one-shot
    input.jumpPressedThisFrame = false;

    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

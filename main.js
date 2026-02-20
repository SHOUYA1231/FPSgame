// main.js
import { drawItemWheel, drawItem, checkItemPickup, usePickaxe, useTotem, useShovel, useGasMask, updateGasMask, drawGasMaskHint } from "/GoodGame/FPSGame/sword.js";
import { updateEnemies } from "/GoodGame/FPSGame/enemy.js";
import { drawMiniMap } from "/GoodGame/FPSGame/drawMiniMap.js";
import {MAP_W, MAP_H, BASE_FOV, MAP, ITEMS, player, setVisited} from "/GoodGame/FPSGame/shared.js";
import { generateMap, isWall } from "/GoodGame/FPSGame/MapGenerator.js";
import { resumeAudio,SFX, stopAllSounds, isWalking } from "/GoodGame/FPSGame/sound.js";
import { GameState, gameState, setGameClear, setPlaying } from "/GoodGame/FPSGame/GameState.js";
import { updateGas, drawGasOverlay, drawGasGauge,updateTotemHealing } from "/GoodGame/FPSGame/Gas/toxicGas.js";
import { updateGasSound } from "/GoodGame/FPSGame/Gas/GasSound.js";
import { drawGameOver } from "/GoodGame/FPSGame/GameOver.js";
import { drawGameClear } from "/GoodGame/FPSGame/GameClear.js"
import { drawTitle, restartGame, updatePanel } from "/GoodGame/FPSGame/settings.js";
import { tryInstallDoor, drawDoorMaterialHUD, isClear } from "/GoodGame/FPSGame/door.js";
import { ENEMIES, drawChaser } from "/GoodGame/FPSGame/enemy.js";

/* =====================
   Canvas 初期化
===================== */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function resize() {
  const dpr = window.devicePixelRatio || 1;

  const rect = canvas.getBoundingClientRect();
  canvas.width  = rect.width  * dpr;
  canvas.height = rect.height * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resize);
requestAnimationFrame(resize);

canvas.addEventListener("click", () => {
  canvas.requestPointerLock();
});

/* =====================
   BSP マップ生成
===================== */

let prevWallType = null;
const safeRoom = generateMap(MAP_W, MAP_H).safeRoom;

/* =====================
   プレイヤー
===================== */
let inventory=[], equipped=0;
const zBuffer = new Array(canvas.width);

// 疑似上下視点
let pitch = 0;
const PITCH_LIMIT = 300;
let ONCE = true;

const MOVE_SPEED = 0.03;
const MOUSE_SENS = 0.002;

/* =====================
   レイキャスト
===================== */
const MAX_DEPTH = 20;

let shrink = 0;
const SHRINK_SPEED = 0.002;
const MAX_SHRINK = 0.3;

const keys = {};
window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

/* =====================
   角判定
===================== */
function isCorner(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);

  const up    = MAP[iy - 2]?.[ix] === "#";
  const down  = MAP[iy + 2]?.[ix] === "#";
  const left  = MAP[iy]?.[ix - 2] === "#";
  const right = MAP[iy]?.[ix + 2] === "#";

  // 縦と横の壁が同時にある → 角
  return (up || down) && (left || right);
}

/* =====================
   初期位置判定
===================== */
player.px = Math.floor(MAP_W / 2) + 0.5;
player.py = Math.floor(MAP_H / 2) + 0.5;


/* =====================
   Items
===================== */
let itemAngle = 0;        // 現在の回転角
let targetAngle = 0;     // 目標角（ホイールで変える）

function placeItems() {
  for (const it of ITEMS) {
    while (true) {
      const x = 45;//rand(1, MAP_W - 2);
      const y = 45;//rand(1, MAP_H - 2);
      if (MAP[y][x] === " ") {
        it.x = x + 0.5;
        it.y = y + 0.5;
        break;
      }
    }
  }
}
//placeItems();

/* =====================
   Input
===================== */
let selectedItemIndex = 0;
let lastWheelTime = 0;
const WHEEL_COOLDOWN = 250; // ms

const usableItems = [
  "sword",
  "pickaxe",
  "shovel",
  "gasmask",
  "totem",
];

window.addEventListener("wheel", e => {
  if (gameState !== GameState.PLAYING) return;
  const now = performance.now();
  if (now - lastWheelTime < WHEEL_COOLDOWN) return;

  lastWheelTime = now;
  const step = (Math.PI * 2) / usableItems.length;

  if (e.deltaY > 0) {
    selectedItemIndex =
      (selectedItemIndex + 1) % usableItems.length;
  } else {
    selectedItemIndex =
      (selectedItemIndex - 1 + usableItems.length) % usableItems.length;
  }

  targetAngle = -selectedItemIndex * step;

});
window.addEventListener("mousedown", e => {
  if (e.button === 0) { // 左クリック
    const item = usableItems[selectedItemIndex];

    if (item === "totem")   useTotem(player, MAP);
    if (item === "pickaxe") usePickaxe(player, MAP);
    if (item === "shovel")  useShovel(player);
    if (item === "gasmask") useGasMask(player);
  } else if (e.button === 2) { // 右クリック
    e.preventDefault(); // メニュー殺す

    if (gameState !== GameState.PLAYING) return;

    tryInstallDoor(player, safeRoom);
  }
});

/* =====================
   メインループ
===================== */
function loop(time) {
  player.isMoving = false;
  let nx = player.px, ny = player.py;

  if (keys["w"]) { nx += Math.cos(player.angle) * MOVE_SPEED; ny += Math.sin(player.angle) * MOVE_SPEED; player.isMoving = true; }
  if (keys["s"]) { nx -= Math.cos(player.angle) * MOVE_SPEED; ny -= Math.sin(player.angle) * MOVE_SPEED; player.isMoving = true; }
  if (keys["a"]) { nx += Math.cos(player.angle - Math.PI / 2) * MOVE_SPEED; ny += Math.sin(player.angle - Math.PI / 2) * MOVE_SPEED; player.isMoving = true; }
  if (keys["d"]) { nx += Math.cos(player.angle + Math.PI / 2) * MOVE_SPEED; ny += Math.sin(player.angle + Math.PI / 2) * MOVE_SPEED; player.isMoving = true; }

  if (!isWall(nx, ny)) {
    player.px = nx; player.py = ny;
  }

  itemAngle += (targetAngle - itemAngle) * 0.1;

  //shrink = moving ? Math.min(MAX_SHRINK, shrink + SHRINK_SPEED) : 0;
  const scale = 1.0 - shrink;
  const fov = BASE_FOV * scale;

  ctx.fillStyle = "rgb(30,30,30)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const centerY = canvas.height / 2 + pitch;

  for (let col = 0; col < canvas.width; col++) {
    const rayangle = player.angle - fov / 2 + fov * col / canvas.width;
    let dist = 0;
    let hitX = 0, hitY = 0;

    while (dist < MAX_DEPTH) {
      dist += 0.01;
      hitX = player.px + Math.cos(rayangle) * dist;
      hitY = player.py + Math.sin(rayangle) * dist;
      if (isWall(hitX, hitY)) break;
    }

    const tile = MAP[Math.floor(hitY)][Math.floor(hitX)];
    const isDoor = tile === "D";

    const wallH = (canvas.height / (dist + 0.0001)) * scale;
    const centerY = canvas.height / 2 + pitch;
    const top = centerY - wallH / 2;
    const bottom = centerY + wallH / 2;

    const angleDiff = rayangle - player.angle;
    const correctedDist = dist * Math.cos(angleDiff);
    zBuffer[col] = correctedDist;

    setVisited(player.px, player.py);

    /* 壁の向き判定 */
    const fx = hitX - Math.floor(hitX);
    const fy = hitY - Math.floor(hitY);

    // セル境界までの距離
    const dx = Math.min(fx, 1 - fx);
    const dy = Math.min(fy, 1 - fy);

    // 近いほうが「当たった面」
    const wallType = dx < dy ? "V" : "H";

    /* 通常の壁描画（少し色を変えると尚良い） */
    const shade = Math.max(5, 255 - dist * 35);
    if (isDoor) {
      ctx.strokeStyle = `rgb(${shade},${shade*0.6},0)`; // 木っぽい
    } else {
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      if (gameState == GameState.UNDERGROUND) {
        ctx.strokeStyle = "rgba(30,30,30,0.9)";
      }
    }

    ctx.beginPath();
    ctx.moveTo(col, top);
    ctx.lineTo(col, bottom);
    ctx.stroke();

    /* ==== 角ハイライト ==== */
    if (prevWallType !== null && wallType !== prevWallType && isCorner(hitX, hitY)) {
      ctx.strokeStyle =`rgb(255-${shade},255-${shade},255-${shade})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(col, top);
      ctx.lineTo(col, bottom);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    prevWallType = wallType;
  }

  /* === クリア条件 === */
  if (isClear(safeRoom) && ONCE) {
    stopAllSounds();
    setGameClear();
    SFX.clear.audio.play();
    ONCE = false
  }

  if (gameState === GameState.TITLE) {
    drawTitle(canvas, ctx);
  } else if (gameState === GameState.PLAYING || gameState == GameState.UNDERGROUND) {
    drawItemWheel(usableItems, itemAngle, canvas, ctx);
    drawItem(canvas, ctx, pitch, zBuffer);
    drawMiniMap(canvas,ctx);
    isWalking(player);
    updatePanel(canvas, ctx, pitch, zBuffer);


    updateGas(player, safeRoom);
    updateGasSound(player, safeRoom);
    drawGasOverlay(ctx, player.gasLevel);
    drawGasGauge(ctx, player);
    updateTotemHealing(player);
    drawDoorMaterialHUD(canvas, ctx, player);
    checkItemPickup();
    updateGasMask();
    drawGasMaskHint(ctx, canvas);

    updateEnemies();
    drawChaser(ctx, ENEMIES, zBuffer, time * 0.001);
  } else if (gameState === GameState.GAME_OVER) {
    stopAllSounds();
    drawGameOver(ctx, canvas);
  } else if (gameState === GameState.GAME_CLEAR) {
    drawGameClear(ctx, canvas);
  }

  requestAnimationFrame(loop);
}

document.addEventListener("mousemove", e => {
  if (document.pointerLockElement === canvas) {
    player.angle += e.movementX * MOUSE_SENS;
    pitch -= e.movementY * 0.5;
    pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitch));
  }
});
document.addEventListener("click", () => {
  resumeAudio();
}, { once: true });

window.addEventListener("keydown", (e) => {
  if (gameState === GameState.TITLE) {
    if (e.code === "Space") {
      restartGame();
    }
    return;
  }
  if (gameState === GameState.GAME_OVER) {
    if (e.key === "r" || e.key === "R") {
      restartGame();
    }
    return;
  }
  if (gameState === GameState.GAME_CLEAR) {
    if (e.key) {
      setPlaying()
      restartGame();
    }
    return;
  }

  // 通常時の入力
  keys[e.key] = true;
});

loop();
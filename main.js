// main.js
import { drawItem, checkItemPickup, drawHeldSword, drawHeldPickaxe, drawHeldTotem, usePickaxe, useTotem } from "/GoodGame/FPSGame/sword.js";
import { rand } from "/GoodGame/FPSGame/GenLeaflet.js";
import { drawMiniMap } from "/GoodGame/FPSGame/drawMiniMap.js";
import {MAP_W, MAP_H, BASE_FOV, MAP, ITEMS, player, setVisited} from "/GoodGame/FPSGame/shared.js";
import { generateMap } from "/GoodGame/FPSGame/MapGenerator.js";
import { resumeAudio,SFX, stopAllSounds } from "/GoodGame/FPSGame/sound.js";
import { GameState, gameState } from "/GoodGame/FPSGame/GameState.js";
import { updateGas, drawGasOverlay, drawGasGauge,updateTotemHealing } from "/GoodGame/FPSGame/Gas/toxicGas.js";
import { updateGasSound } from "/GoodGame/FPSGame/Gas/GasSound.js";
import { drawGameOver } from "/GoodGame/FPSGame/GameOver.js";
import { drawTitle, restartGame } from "/GoodGame/FPSGame/restart.js";

/* =====================
   Canvas 初期化
===================== */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function resize() {
  (canvas).width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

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
let ITEM_MAP = Array.from({length:MAP_H},()=>Array(MAP_W).fill(null));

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
addEventListener("keydown",e=>{
  keys[e.key]=true;
  if(e.key==="1") useTotem(player, MAP);
  if(e.key==="2") usePickaxe(player, MAP);
});
addEventListener("keyup",e=>keys[e.key]=false);

function pickup(){
  for (let i = ITEMS.length - 1; i >= 0; i--) {
    const it = ITEMS[i];
    const dx = it.x - player.px;
    const dy = it.y - player.py;
    if (Math.sqrt(dx*dx + dy*dy) < 0.6) {
      inventory.push(it.type);
      ITEMS.splice(i, 1); // ワールドから消える
      break;
    }
  }
}

/* =====================
   メインループ
===================== */
function loop() {
  let moving = false;
  let nx = player.px, ny = player.py;

  if (keys["w"]) { nx += Math.cos(player.angle) * MOVE_SPEED; ny += Math.sin(player.angle) * MOVE_SPEED; moving = true; }
  if (keys["s"]) { nx -= Math.cos(player.angle) * MOVE_SPEED; ny -= Math.sin(player.angle) * MOVE_SPEED; moving = true; }
  if (keys["a"]) { nx += Math.cos(player.angle - Math.PI / 2) * MOVE_SPEED; ny += Math.sin(player.angle - Math.PI / 2) * MOVE_SPEED; moving = true; }
  if (keys["d"]) { nx += Math.cos(player.angle + Math.PI / 2) * MOVE_SPEED; ny += Math.sin(player.angle + Math.PI / 2) * MOVE_SPEED; moving = true; }

  if (MAP[Math.floor(ny)][Math.floor(nx)] === " ") {
    player.px = nx; player.py = ny;
  }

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
      if (MAP[Math.floor(hitY)][Math.floor(hitX)] === "#") break;// || MAP[Math.floor(hitY)][Math.floor(hitX)] === "d") break;
    }

    const tile = MAP[Math.floor(hitY)][Math.floor(hitX)];
    const isDoor = tile === "d";

    const wallH = (canvas.height / (dist + 0.0001)) * scale;
    const centerY = canvas.height / 2 + pitch;
    const top = centerY - wallH / 2;
    const bottom = centerY + wallH / 2;
    zBuffer[col] = dist;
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
    }

    ctx.beginPath();
    ctx.moveTo(col, top);
    ctx.lineTo(col, bottom);
    ctx.stroke();

    for (const item of ITEMS) {
      const dx = item.x - player.px;
      const dy = item.y - player.py;
      const dist = Math.sqrt(dx*dx + dy*dy);

      const angleToItem = Math.atan2(dy, dx) - player.angle;
      const normangle = ((player.angleToItem + Math.PI) % (2*Math.PI)) - Math.PI;

      if (Math.abs(normangle) < fov / 2 && dist > 0.3) {
        const screenX = Math.floor(
          (0.5 + normangle / fov) * canvas.width
        );

        if (zBuffer[screenX] && dist > zBuffer[screenX]) continue;

        const size = canvas.height / dist * 0.3;
        const y = canvas.height / 2 - size / 2 + pitch;

        ctx.fillStyle = item.type === "hammer" ? "orange" : "cyan";
        ctx.fillRect(
          screenX - size / 2,
          y,
          size,
          size
        );
      }
    }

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

  if (gameState === GameState.TITLE) {
    drawTitle(canvas, ctx);
  }else if (gameState === GameState.PLAYING) {
    drawItem(canvas, ctx, pitch);
    drawMiniMap(canvas,ctx);

    updateGas(player, safeRoom);
    updateGasSound(player, safeRoom);
    drawGasOverlay(ctx, player.gasLevel);
    drawGasGauge(ctx, player);
    updateTotemHealing(player);
    checkItemPickup();
    drawHeldSword(canvas, ctx);
    drawHeldPickaxe(canvas,ctx);
    drawHeldTotem(canvas,ctx);


  } else if (gameState === GameState.GAME_OVER) {
    stopAllSounds();
    drawGameOver(ctx, canvas);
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

  // 通常時の入力
  keys[e.key] = true;
});

loop();
import {player, BASE_FOV, ITEMS} from "/GoodGame/FPSGame/shared.js";
import { digFromDoor } from "/GoodGame/FPSGame/GenLeaflet.js";

// yは 0〜1（上→下）
// 戻り値は「その高さでの半幅」
export function swordProfile(y) {
  // 刃
  if (y < 0.7) return 0.03;
  // 鍔
  if (y < 0.75) return 0.16;
  // 柄
  return 0.05;
}

// y: 0〜1（上→下）
export function pickaxeProfile(y) {
  // ヘッド（横に広い）
  if (y < 0.25) return 0.35;

  // 首
  if (y < 0.35) return 0.12;

  // 柄
  return 0.06;
}

function drawSwordIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // ===== 刃 =====
  ctx.fillStyle = "#ddd";
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(14, 0);
  ctx.lineTo(13, 18);
  ctx.lineTo(11, 18);
  ctx.closePath();
  ctx.fill();

  // 刃先
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(12, -4);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();

  // ===== 鍔 =====
  ctx.fillStyle = "#aa8844";
  ctx.fillRect(6, 18, 12, 3);

  // ===== 柄 =====
  ctx.fillStyle = "#663300";
  ctx.fillRect(11, 21, 2, 6);

  // ===== 柄頭 =====
  ctx.fillStyle = "#444";
  ctx.fillRect(10, 27, 4, 3);

  // 縁取り（全体）
  ctx.strokeStyle = "black";
  ctx.lineWidth = 1;
  ctx.strokeRect(9, -4, 6, 34);

  ctx.restore();
}

function drawPickaxeIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 柄
  ctx.fillStyle = "#5b3a1e";
  ctx.fillRect(10, 8, 4, 22);

  // ヘッド（左）
  ctx.fillStyle = "#aaa";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(10, 12);
  ctx.lineTo(10, 8);
  ctx.closePath();
  ctx.fill();

  // ヘッド（右）
  ctx.beginPath();
  ctx.moveTo(24, 8);
  ctx.lineTo(14, 12);
  ctx.lineTo(14, 8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawHeldSword(canvas,ctx) {
  if (!player.has("sword")) return;

  ctx.save();

  // 背景プレート
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(10, 10, 110, 44);

  // 剣アイコン
  drawSwordIcon(ctx, 20, 16, 1);

  // 文字
  ctx.fillStyle = "white";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("剣", 64, 40);

  ctx.restore();
}

export function drawHeldPickaxe(canvas,ctx) {
  if (!player.has("pickaxe")) return;

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(10, 64, 160, 48);

  drawPickaxeIcon(ctx, 20, 70, 1);

  ctx.fillStyle = "white";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("ピッケル", 64, 98);

  ctx.restore();
}

export function drawSword(screenX, centerY, dist, canvas, ctx) {
  const height = canvas.height / dist * 0.8;
  const steps = 40; // 縦分割数
  const dy = height / steps;

  const g = ctx.createLinearGradient(0, ITEMS[1].y, 0, ITEMS[1].y + dy);
  g.addColorStop(0, "#222");
  g.addColorStop(1, "#aaa");
  ctx.fillStyle = g;

  for (let i = 0; i < steps; i++) {
    const yNorm = i / steps;
    const halfW = swordProfile(yNorm) * height;

    if (yNorm > 0.6 && yNorm < 0.65) ctx.fillStyle = "#884";

    const y = centerY - height / 2 + i * dy;
    ctx.fillRect(
      screenX - halfW,
      y,
      halfW * 2,
      dy + 1
    );
  }
}

export function drawPickaxe(screenX, centerY, dist, canvas, ctx) {
  const height = canvas.height / dist * 0.9;
  const steps = 40;
  const dy = height / steps;

  for (let i = 0; i < steps; i++) {
    const yNorm = i / steps;
    const halfW = pickaxeProfile(yNorm) * height;

    // 色分け
    if (yNorm < 0.25) {
      ctx.fillStyle = "#bbb"; // 金属ヘッド
    } else if (yNorm < 0.35) {
      ctx.fillStyle = "#888"; // 首
    } else {
      ctx.fillStyle = "#5b3a1e"; // 木の柄
    }

    const y = centerY - height / 2 + i * dy;

    ctx.fillRect(
      screenX - halfW,
      y,
      halfW * 2,
      dy + 1
    );
  }
}

function getFacingDir(angle) {
  const a = (angle + Math.PI * 2) % (Math.PI * 2);

  if (a < Math.PI / 4 || a >= Math.PI * 7 / 4) return { x: 1, y: 0 };   // →
  if (a < Math.PI * 3 / 4)               return { x: 0, y: 1 };   // ↓
  if (a < Math.PI * 5 / 4)               return { x: -1, y: 0 };  // ←
  return { x: 0, y: -1 };                                       // ↑
}

export function usePickaxe(player, map) {
  if (!player.has("pickaxe")) return;

  const dir = getFacingDir(player.angle);

  // プレイヤーのいるマスを「ドア扱い」
  const door = {
    x: Math.floor(player.px),
    y: Math.floor(player.py)
  };

  digFromDoor(map, door, dir);
}

function pickupItem(item) {
  item.taken = true;
  player.inventory[item.type] = true;
}

export function checkItemPickup() {
  for (const item of ITEMS) {
    if (item.taken) continue;

    const dx = item.x - player.px;
    const dy = item.y - player.py;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.6) {
      console.log("hello!!!")
      pickupItem(item);
    }
  }
}

export function drawItem(canvas, ctx, pitch) {
  for (const item of ITEMS) {
    if (item.taken) return;

    const dx = item.x - player.px;
    const dy = item.y - player.py;
    const dist = Math.hypot(dx, dy);

    const angleTo = Math.atan2(dy, dx) - player.angle;
    if (Math.abs(angleTo) > BASE_FOV / 2) return;

    const screenX =
      (0.5 + angleTo / BASE_FOV) * canvas.width;
    
    drawSword(screenX, canvas.height / 2 + pitch, dist, canvas, ctx);
    drawPickaxe(screenX, canvas.height / 2 + pitch, dist, canvas, ctx);
  }
}

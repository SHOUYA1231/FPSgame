import { MAP, MAP_W, MAP_H, player, BASE_FOV, ITEMS, prepareText } from "/GoodGame/FPSGame/shared.js";
import { digFromDoor } from "/GoodGame/FPSGame/GenLeaflet.js";
import { SFX } from "/GoodGame/FPSGame/sound.js";
import { gameState, GameState, setPlaying, setUnder } from "/GoodGame/FPSGame/GameState.js";

export let usingShovel = 1.0; // ショベルを使って地下にいるとガス増加量が1.5倍！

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

function drawSwordIcon(ctx, x, y, scale = 30) {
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

function drawPickaxeIcon(ctx, x, y, scale = 30) {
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

function drawTotemIcon(ctx, x, y, scale = 30) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // ===== 台座 =====
  ctx.fillStyle = "#555";
  ctx.fillRect(6, 28, 12, 4);

  // ===== 本体（石柱） =====
  ctx.fillStyle = "#777";
  ctx.fillRect(8, 8, 8, 20);

  // 石の陰影
  ctx.fillStyle = "#666";
  ctx.fillRect(8, 8, 3, 20);

  // ===== 顔の彫刻 =====
  // 目
  ctx.fillStyle = "#222";
  ctx.fillRect(10, 12, 1, 1);
  ctx.fillRect(13, 12, 1, 1);

  // 口
  ctx.fillRect(11, 16, 2, 1);

  // ===== 回復コア（発光部分） =====
  ctx.fillStyle = "#55ff88";
  ctx.beginPath();
  ctx.arc(12, 4, 3, 0, Math.PI * 2);
  ctx.fill();

  // コアの縁
  ctx.strokeStyle = "#2aa85f";
  ctx.lineWidth = 1;
  ctx.stroke();

  // ===== 装飾ライン =====
  ctx.strokeStyle = "#444";
  ctx.beginPath();
  ctx.moveTo(8, 20);
  ctx.lineTo(16, 20);
  ctx.stroke();

  // ===== 全体の縁取り =====
  ctx.strokeStyle = "black";
  ctx.lineWidth = 1;
  ctx.strokeRect(7, 3, 10, 29);

  ctx.restore();
}

function drawShovelIcon(ctx, x, y, scale = 30) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // ===== 柄（木）=====
  ctx.fillStyle = "#7a4a1a";
  ctx.fillRect(11, 4, 2, 18);

  // 木目アクセント
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(11, 10, 2, 2);

  // ===== グリップ（持ち手）=====
  ctx.fillStyle = "#5a2f10";
  ctx.beginPath();
  ctx.moveTo(8, 2);
  ctx.lineTo(16, 2);
  ctx.lineTo(15, 5);
  ctx.lineTo(9, 5);
  ctx.closePath();
  ctx.fill();

  // ===== 金属接合部 =====
  ctx.fillStyle = "#666";
  ctx.fillRect(10, 22, 4, 3);

  // ===== スコップ刃（先端）=====
  ctx.fillStyle = "#bfc4c9";
  ctx.beginPath();
  ctx.moveTo(6, 25);
  ctx.lineTo(18, 25);
  ctx.lineTo(15, 33);
  ctx.lineTo(9, 33);
  ctx.closePath();
  ctx.fill();

  // 中央の折り目（立体感）
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.moveTo(12, 25);
  ctx.lineTo(12, 33);
  ctx.stroke();

  // ===== 縁取り（全体）=====
  ctx.strokeStyle = "black";
  ctx.lineWidth = 1;
  ctx.strokeRect(5, 1, 14, 33);

  ctx.restore();
}

function drawGasMaskIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // ===== マスク本体 =====
  ctx.fillStyle = "#444";
  ctx.beginPath();
  ctx.ellipse(20, 18, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // ===== 左レンズ =====
  ctx.fillStyle = "#88ccff";
  ctx.beginPath();
  ctx.arc(14, 16, 4, 0, Math.PI * 2);
  ctx.fill();

  // ===== 右レンズ =====
  ctx.beginPath();
  ctx.arc(26, 16, 4, 0, Math.PI * 2);
  ctx.fill();

  // ===== フィルター =====
  ctx.fillStyle = "#666";
  ctx.beginPath();
  ctx.arc(20, 26, 5, 0, Math.PI * 2);
  ctx.fill();

  // フィルター穴
  ctx.fillStyle = "#333";
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(20 + i * 2, 26, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // ===== 縁取り =====
  ctx.strokeStyle = "black";
  ctx.lineWidth = 1;
  ctx.strokeRect(4, 4, 32, 32);

  ctx.restore();
}

export function drawHeldTotem(canvas,ctx) {
  if (!player.has("totem")) return;

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.9)";
  ctx.fillRect(10, 10, 200, 80);

  drawTotemIcon(ctx, 20, 16, 2);

  prepareText(ctx);
  ctx.fillStyle = "white";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("トーテム", 80, 35);

  ctx.restore();
}

export function drawHeldPickaxe(canvas,ctx) {
  if (!player.has("pickaxe")) return;

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.9)";
  ctx.fillRect(10, 10, 200, 80);

  drawPickaxeIcon(ctx, 20, 16, 2);

  prepareText(ctx);
  ctx.fillStyle = "white";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("ピッケル", 80, 35);

  ctx.restore();
}

export function drawHeldSword(canvas,ctx) {
  if (!player.has("sword")) return;

  ctx.save();

  // 背景プレート
  ctx.fillStyle = "rgba(0,0,0,0.9)";
  ctx.fillRect(10, 10, 200, 80);

  // 剣アイコン
  drawSwordIcon(ctx, 20, 16, 2);

  // 文字
  prepareText(ctx);
  ctx.fillStyle = "white";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("ソード", 80, 35);

  ctx.restore();
}

export function drawHeldShovel(canvas, ctx) {
  if (!player.has("shovel")) return;

  ctx.save();

  // 背景プレート
  ctx.fillStyle = "rgba(0,0,0,0.9)";
  ctx.fillRect(10, 10, 200, 80);

  // ショベルアイコン
  drawShovelIcon(ctx, 20, 16, 2);

  // 文字
  prepareText(ctx);
  ctx.fillStyle = "white";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("ショベル", 80, 35);

  ctx.restore();
}

export function drawHeldGasMask(canvas, ctx) {
  if (!player.has("gasmask")) return;

  ctx.save();

  // 背景プレート（少し横長・医療感）
  ctx.fillStyle = "rgba(0,0,0,0.9)";
  ctx.fillRect(10, 10, 220, 80);

  // ガスマスクアイコン
  drawGasMaskIcon(ctx, 22, 16, 2);

  // テキスト
  prepareText(ctx);
  ctx.fillStyle = "white";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("ガスマスク", 80, 35);

  // 使用中インジケータ
  if (gasMaskActive) {
    ctx.fillStyle = "rgba(255,255,0,0.8)";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("作動中", 120, 70);
  }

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

export function drawTotem(screenX, centerY, dist, canvas, ctx) {
  const item = ITEMS.find(i => i.type === "totem");
  if (!item.placed) return;

  const h = canvas.height / dist / 2.0;
  const y = centerY;

  ctx.fillStyle = "#3fa";
  ctx.fillRect(screenX - h * 0.1, y, h * 0.2, h);

  // 上の光
  ctx.beginPath();
  ctx.arc(screenX, y, h * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(100,255,200,0.8)";
  ctx.fill();
}

export function drawDoorMaterial(screenX, centerY, dist, canvas, ctx) {
  const h = canvas.height / dist * 0.35;
  const w = h * 0.6;
  console.log("a");

  const y = centerY;
  const size = canvas.height / dist * 0.15;
  const baseY = centerY - size * 2.5;

  ctx.save();

  ctx.fillStyle = "#ffcc00";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(screenX, baseY);        // 上
  ctx.lineTo(screenX - size * 0.6, baseY - size); // 左下
  ctx.lineTo(screenX + size * 0.6, baseY - size); // 右下
  ctx.closePath();

  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // 木材の板
  ctx.fillStyle = "#8b5a2b";
  ctx.fillRect(screenX - w / 2, y, w, h);

  // 金属バンド
  ctx.fillStyle = "#444";
  ctx.fillRect(screenX - w / 2, y + h * 0.4, w, h * 0.1);

  // 縁取り
  ctx.strokeStyle = "black";
  ctx.strokeRect(screenX - w / 2, y, w, h);
}

export function getFacingDir(angle) {
  const a = (angle + Math.PI * 2) % (Math.PI * 2);

  if (a < Math.PI / 4 || a >= Math.PI * 7 / 4) return { x: 1, y: 0 };   // →
  if (a < Math.PI * 3 / 4)               return { x: 0, y: 1 };   // ↓
  if (a < Math.PI * 5 / 4)               return { x: -1, y: 0 };  // ←
  return { x: 0, y: -1 };                                       // ↑
}

export function useTotem(player, map) {
  if (!player.has("totem") || gameState!=GameState.PLAYING) return;

  const item = ITEMS.find(i => i.type === "totem");
  if (!item || item.placed) return;

  // 設置位置：プレイヤー足元
  const x = Math.floor(player.px);
  const y = Math.floor(player.py);

  // 壁の上には置けない
  if (map[y][x] === "#") return;

  item.x = x + 0.5;
  item.y = y + 0.5;
  item.placed = true;

  // インベントリから消す
  player.inventory.totem = false;
}

export function useShovel(player) {
  if (!player.has("shovel")) return;

  if (gameState == GameState.PLAYING) {
    setUnder();
    usingShovel = 2.0;
    SFX.dig.audio.play();
  } else {
    returnToGround(player, MAP);
    setPlaying();
    usingShovel = 1.0;
    SFX.pop.audio.play();
    // インベントリから消す
    player.inventory.shovel = false;
  }
}

function returnToGround(player, map) {
  const cx = Math.floor(player.px);
  const cy = Math.floor(player.py);

  if (map[cy][cx] === " ") {
    player.px = cx + 0.5;
    player.py = cy + 0.5;
    return;
  }

  for (let r = 1; r <= 6; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;

        const x = cx + dx;
        const y = cy + dy;

        if (
          x <= 0 || x >= MAP_W - 1 ||
          y <= 0 || y >= MAP_H - 1
        ) continue;

        if (map[y][x] === " ") {
          player.px = x + 0.5;
          player.py = y + 0.5;
          return; 
        }
      }
    }
  }

  // 最悪：元の位置（安全装置）
  player.px = cx;
  player.py = cy;
}

export function usePickaxe(player, map) {
  if (!player.has("pickaxe") || gameState!=GameState.PLAYING) return;

  const dir = getFacingDir(player.angle);

  const door = {
    x: Math.floor(player.px),
    y: Math.floor(player.py)
  };

  const count = digFromDoor(map, door, dir);
  if (count) {
    player.inventory["pickaxe"] = false;
    SFX.brokenwall.audio.play();
  }
}

let gasMaskActive = false;
let gasMaskTimer = 0;
const GASMASK_DURATION = 30000; // ms

export function useGasMask(player) {
  if (!player.has("gasmask")) return;
  if (gasMaskActive) return;

  gasMaskActive = true;
  gasMaskTimer = performance.now();

  SFX.mask_on.audio.play();
}

export function updateGasMask() {
  if (!gasMaskActive) return;

  if (performance.now() - gasMaskTimer > GASMASK_DURATION) {
    gasMaskActive = false;
    player.inventory["gasmask"] = false;
    SFX.mask_off.audio.play();
  }
}

function getNearestDoorMaterialAngle() {
  let bestDist = Infinity;
  let bestAngle = null;

  for (const item of ITEMS) {
    if (item.type !== "door_material") continue;
    if (item.taken) continue;

    const dx = item.x - player.px;
    const dy = item.y - player.py;
    const dist = Math.hypot(dx, dy);

    if (dist < bestDist) {
      bestDist = dist;
      bestAngle = Math.atan2(dy, dx);
    }
  }

  return bestAngle; // world angle
}

export function drawGasMaskHint(ctx, canvas) {
  if (!gasMaskActive) return;

  const targetAngle = getNearestDoorMaterialAngle();
  if (targetAngle == null) return;

  let diff =
    ((targetAngle - player.angle + Math.PI) % (Math.PI * 2)) - Math.PI;

  const strength = Math.max(0, 1 - Math.abs(diff) / (Math.PI / 3));

  if (strength <= 0) return;

  ctx.save();
  ctx.globalAlpha = 0.15 + strength * 0.4;
  ctx.strokeStyle = "yellow";
  ctx.lineWidth = 6;

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  ctx.beginPath();
  ctx.arc(cx, cy, 40, -0.3, 0.3);
  ctx.stroke();

  ctx.restore();
}

function pickupItem(item) {
  item.taken = true;
  player.inventory[item.type] = true;
  if (item.type === "door_material") {
    if (player.carrydoor) return; // すでに持ってる
    const x = Math.floor(player.px);
    const y = Math.floor(player.py);

    player.carrydoor = true;
    MAP[y][x] = " ";

    SFX.pickup.audio.play();
  }
}

export function checkItemPickup() {
  for (const item of ITEMS) {
    if (item.taken) continue;

    const dx = item.x - player.px;
    const dy = item.y - player.py;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.6) {
      pickupItem(item);
    }
  }
}

export function drawItemIcon(canvas, ctx, item) {
  if (item === "sword")   drawHeldSword(canvas, ctx);
  else if (item === "pickaxe") drawHeldPickaxe(canvas, ctx);
  else if (item === "shovel")  drawHeldShovel(canvas, ctx);
  else if (item === "totem")   drawHeldTotem(canvas, ctx);
  else if (item === "gasmask")   drawHeldGasMask(canvas, ctx);
}

export function drawItemWheel(usableItems, itemAngle, canvas, ctx) {
  const cx = 20;
  const cy = 16;
  const radius = 40;

  const step = (Math.PI * 2) / usableItems.length;

  for (let i = 0; i < usableItems.length; i++) {
    const angle = itemAngle + i * step;

    const x = cx;
    const y = cy + Math.sin(angle) * radius * 0.2; // 楕円にすると奥行き感

    const depth = Math.cos(angle); // 手前ほど大きく

    const scale = 0.1 + depth * 0.9;
    const alpha = depth;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    drawItemIcon(canvas, ctx, usableItems[i]);
    ctx.restore();
  }
}

export function drawItem(canvas, ctx, pitch, zBuffer) {
  for (const item of ITEMS) {
    if (item.taken && !item.placed) continue;

    const dx = item.x - player.px;
    const dy = item.y - player.py;
    const dist = Math.hypot(dx, dy);

    let angleTo = Math.atan2(dy, dx) - player.angle;
    angleTo = ((angleTo + Math.PI) % (2 * Math.PI)) - Math.PI;

    if (Math.abs(angleTo) > BASE_FOV / 2) continue;

    const screenX = (0.5 + angleTo / BASE_FOV) * canvas.width;

    const size = canvas.height / dist * 0.3;
    const halfW = size / 2;

    const leftCol  = Math.floor(screenX - halfW);
    const rightCol = Math.floor(screenX + halfW);

    // 遮蔽判定
    let occluded = true;
    for (let c = leftCol; c <= rightCol; c++) {
      if (c < 0 || c >= canvas.width) continue;
      if (!zBuffer[c] || dist < zBuffer[c]) {
        occluded = false;
        break;
      }
    }
    if (occluded) continue;

    const centerY = canvas.height / 2 + pitch;

    if (item.type === "sword") {
      drawSword(screenX, centerY, dist, canvas, ctx);
    }
    if (item.type === "pickaxe") {
      drawPickaxe(screenX, centerY, dist, canvas, ctx);
    }
    if (item.type === "totem") {
      drawTotem(screenX, centerY, dist, canvas, ctx);
    }
    if (item.type === "door_material") {
      drawDoorMaterial(screenX, centerY, dist, canvas, ctx);
    }
  }
}

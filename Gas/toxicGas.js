import { setGameOver } from "/GoodGame/FPSGame/GameState.js";
import { ITEMS } from "/GoodGame/FPSGame/shared.js";
import { SFX } from "/GoodGame/FPSGame/sound.js";
import { usingShovel } from "/GoodGame/FPSGame/sword.js";

export const GAS_MAX = 100;
export const GAS_INC_RATE = 0.02;   // 毎フレーム増加0.02?
export const GAS_DEC_RATE = 2.0;    // 安全部屋での減少

export function isInStartRoom(px, py, safeRoom) {
  return (
    px >= safeRoom.x &&
    px < safeRoom.x + safeRoom.w &&
    py >= safeRoom.y &&
    py < safeRoom.y + safeRoom.h
  );
}

export function updateGas(player, startRoom) {
  if (isInStartRoom(Math.floor(player.px), Math.floor(player.py), startRoom)) {
    player.gasLevel -= GAS_DEC_RATE;
  } else {
    player.gasLevel += GAS_INC_RATE * usingShovel;
  }
  player.gasLevel = Math.max(0, Math.min(GAS_MAX, player.gasLevel));
  if (player.gasLevel >= GAS_MAX) {
    player.gasLevel = GAS_MAX;
    setGameOver();
  }
}

export function updateTotemHealing(player) {
  for (const item of ITEMS) {
    if (item.type !== "totem") continue;
    if (!item.placed) continue;

    const d = Math.hypot(player.px - item.x, player.py - item.y);

    if (d <= item.radius) {
      player.gasLevel = Math.max(
        0,
        player.gasLevel - item.healRate
      );
      SFX.healing.audio.loop = true;
      SFX.healing.audio.play();
    } else {
      SFX.healing.audio.pause();
    }
  }
}

export function gasStage(gas) {
  if (gas < 30) return 0;   // 安全
  if (gas < 60) return 1;   // 違和感
  if (gas < 85) return 2;   // 危険
  return 3;                // 致死
}

export function drawGasOverlay(ctx, gas) {
  const a = gas / GAS_MAX;
  ctx.fillStyle = `rgba(80, 120, 80, ${a * 0.4})`;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

export function drawGasGauge(ctx, player) {
  const W = 160;
  const H = 14;
  const P = 20;

  const x = ctx.canvas.width - W - P;
  const y = P;

  const ratio = player.gasLevel / GAS_MAX;

  // 背景
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(x - 4, y - 4, W + 8, H + 8);

  // 枠
  ctx.strokeStyle = "#666";
  ctx.strokeRect(x, y, W, H);

  // 色変化
  let color = "#4caf50";      // 緑
  if (ratio > 0.6) color = "#ff9800"; // 橙
  if (ratio > 0.85) color = "#f44336"; // 赤

  ctx.fillStyle = color;
  ctx.fillRect(x, y, W * ratio, H);

  // 危険域の鼓動
  if (ratio > 0.85) {
    ctx.strokeStyle = `rgba(255,0,0,${0.5 + Math.sin(performance.now() * 0.01) * 0.5})`;
    ctx.strokeRect(x - 2, y - 2, W + 4, H + 4);
  }
}
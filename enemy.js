import { player } from "/GoodGame/FPSGame/shared.js"
import { isWall } from "/GoodGame/FPSGame/MapGenerator.js";
import { gameState, GameState } from "/GoodGame/FPSGame/GameState.js"

export const ENEMIES = [];

function spawnChaser(x, y) {
  ENEMIES.push({
    type: "chaser",
    x,
    y,
    vx: 0,
    vy: 0,
    screenX: 0,   // 毎フレーム計算
    screenY: 0,
    speed: 0.027,     // プレイヤーより少し遅い
    active: true,
    lostTimer: 0
  });
}
spawnChaser(40,40);

function canSeePlayer(enemy) {
  const dx = player.px - enemy.x;
  const dy = player.py - enemy.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 8) return false; // 視認距離

  return true;
}

function updateChaser(enemy) {
  if (gameState !== GameState.PLAYING) return;

  if (!enemy.active) return;

  if (canSeePlayer(enemy)) {
    enemy.lostTimer = 0;

    const dx = player.px - enemy.x;
    const dy = player.py - enemy.y;
    const len = Math.hypot(dx, dy) || 1;

    enemy.vx = dx / len * enemy.speed;
    enemy.vy = dy / len * enemy.speed;
  } else {
    enemy.lostTimer++;
    if (enemy.lostTimer > 120) {
      enemy.vx *= 0.95;
      enemy.vy *= 0.95;
    }
  }
  const nx = enemy.x + enemy.vx;
  const ny = enemy.y + enemy.vy;

  if (!isWall(nx, enemy.y)) enemy.x = nx;
  else enemy.vx *= -0.3;

  if (!isWall(enemy.x, ny)) enemy.y = ny;
  else enemy.vy *= -0.3;
}

export function updateEnemies() {
  for (const e of ENEMIES) {
    if (e.type === "chaser") {
      updateChaser(e);
    }
  }
}

export function drawChaser(ctx, enemy, time) {
  ctx.save();  
  const flicker = 0.6 + Math.sin(time * 6) * 0.2;
  const drift = Math.sin(time * 1.3) * 1.5;

  ctx.translate(enemy.screenX, enemy.screenY);

  // ====== 本体シルエット ======
  ctx.fillStyle = "rgb(18,20,22)"; // 完全黒を避ける
  ctx.beginPath();

  // 頭〜胴（溶けた人型）
  ctx.moveTo(-10, -28);
  ctx.quadraticCurveTo(-22, -10, -16, 16);
  ctx.quadraticCurveTo(-12, 36, 0, 44);
  ctx.quadraticCurveTo(12, 36, 16, 16);
  ctx.quadraticCurveTo(22, -10, 10, -28);
  ctx.closePath();
  ctx.fill();

  // ====== 下半身（境界を曖昧に） ======
  ctx.beginPath();
  ctx.moveTo(-12, 40);
  ctx.quadraticCurveTo(-18, 64, -8, 88);
  ctx.quadraticCurveTo(0, 96, 8, 88);
  ctx.quadraticCurveTo(18, 64, 12, 40);
  ctx.closePath();
  ctx.fill();

  // ====== 目（不安定・非対称・にじみ） ======
  ctx.globalAlpha = 0.8 * flicker;
  ctx.fillStyle = "rgb(180,140,60)"; // 紫・白は使わない

  // 左目（縦裂け）
  ctx.beginPath();
  ctx.ellipse(-4, -14 + drift, 1.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // 右目（高さズレ）
  ctx.beginPath();
  ctx.ellipse(6, -11 - drift, 1.2, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // にじみ（光漏れ）
  ctx.globalAlpha = 0.25 * flicker;
  ctx.beginPath();
  ctx.ellipse(0, -12, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1.0;
}


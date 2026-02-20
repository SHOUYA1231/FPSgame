/* =====================
   ミニマップ
===================== */
import { GameState, gameState } from "/GoodGame/FPSGame/GameState.js";
import {MAP_W, MAP_H, MAP, player, visited} from "/GoodGame/FPSGame/shared.js";

const MINI_SCALE = 6;
const MINI_PADDING = 20;
const MINI_VIEW = 24;   // 表示するマス数（正方形）
const MINI_HALF = MINI_VIEW / 2;

export function drawMiniMap(canvas, ctx) {
  const viewW = MINI_VIEW * MINI_SCALE;
  const viewH = MINI_VIEW * MINI_SCALE;

  const ox = canvas.width - viewW - MINI_PADDING;
  const oy = canvas.height - viewH - MINI_PADDING;

  // プレイヤー中心の左上セル
  let startX = Math.floor(player.px - MINI_HALF);
  let startY = Math.floor(player.py - MINI_HALF);

  // マップ端でクランプ
  startX = Math.max(0, Math.min(MAP_W - MINI_VIEW, startX));
  startY = Math.max(0, Math.min(MAP_H - MINI_VIEW, startY));

  ctx.save();
  ctx.translate(ox, oy);

  // 背景
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(-5, -5, viewW + 10, viewH + 10);

  if (gameState == GameState.PLAYING){
    // マップ描画（24×24 だけ）
    for (let y = 0; y < MINI_VIEW; y++) {
      for (let x = 0; x < MINI_VIEW; x++) {
        const mx = startX + x;
        const my = startY + y;

        if (MAP[my][mx] === "#") {
          ctx.fillStyle = "#555";
        } else if (MAP[my][mx] === "D") {
          ctx.fillStyle = "#A50";
        } else if (visited[my][mx]) {
          ctx.fillStyle = "#900"; // 通過済み
        } else {
          ctx.fillStyle = "#111"; // 未探索
        }
        ctx.fillRect(
          x * MINI_SCALE,
          y * MINI_SCALE,
          MINI_SCALE,
          MINI_SCALE
        );
      }
    }
  }

  // プレイヤー位置（常に中央寄り）
  const pxMini = (player.px - startX) * MINI_SCALE;
  const pyMini = (player.py - startY) * MINI_SCALE;

  ctx.fillStyle = "red";
  ctx.beginPath();
  ctx.arc(pxMini, pyMini, MINI_SCALE / 2, 0, Math.PI * 2);
  ctx.fill();

  // 向き
  ctx.strokeStyle = "red";
  ctx.beginPath();
  ctx.moveTo(pxMini, pyMini);
  ctx.lineTo(
    pxMini + Math.cos(player.angle) * MINI_SCALE * 1.5,
    pyMini + Math.sin(player.angle) * MINI_SCALE * 1.5
  );
  ctx.stroke();

  const sx = Math.floor(MAP_W / 2) + 0.5;
  const sy = Math.floor(MAP_H / 2) + 0.5;

  const inView =
    sx >= startX &&
    sx < startX + MINI_VIEW &&
    sy >= startY &&
    sy < startY + MINI_VIEW;

  if (inView) {
    const mx = (sx - startX) * MINI_SCALE;
    const my = (sy - startY) * MINI_SCALE;

    drawStar(ctx, mx, my, MINI_SCALE * 0.8);
  } else {
  // ミニマップ中心（プレイヤー）
  const cx = MINI_VIEW / 2;
  const cy = MINI_VIEW / 2;

  const dx = sx - player.px;
  const dy = sy - player.py;
  const ang = Math.atan2(dy, dx);

  // ミニマップ円周上に配置
  const r = MINI_VIEW / 2 - 1;
  const ix = cx + Math.cos(ang) * r;
  const iy = cy + Math.sin(ang) * r;

  ctx.save();
  ctx.translate(
    ix * MINI_SCALE,
    iy * MINI_SCALE
  );

  // 吹き出し
  ctx.fillStyle = "rgba(47, 154, 37, 0.7)";
  ctx.beginPath();
  ctx.arc(0, 0, MINI_SCALE * 1.4, 0, Math.PI * 2);
  ctx.fill();

  // === しっぽ ===
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(MINI_SCALE * 1.4 * 1.6, 0);
  ctx.lineTo(MINI_SCALE * 1.4 * 0.6, MINI_SCALE * 1.4 * 0.5);
  ctx.lineTo(MINI_SCALE * 1.4 * 0.6, -MINI_SCALE * 1.4 * 0.5);
  ctx.closePath();
  ctx.fill();

  drawStar(ctx, 0, 0, MINI_SCALE * 0.6);
  ctx.restore();
}

  ctx.restore();
}

function drawStar(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "gold";
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    ctx.lineTo(
      Math.cos((18 + i * 72) * Math.PI / 180) * r,
      -Math.sin((18 + i * 72) * Math.PI / 180) * r
    );
    ctx.lineTo(
      Math.cos((54 + i * 72) * Math.PI / 180) * r * 0.5,
      -Math.sin((54 + i * 72) * Math.PI / 180) * r * 0.5
    );
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}


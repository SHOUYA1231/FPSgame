import { setPlaying } from "/GoodGame/FPSGame/GameState.js";
import { MAP_W, MAP_H, BASE_FOV, player, PANELS, prepareText } from "/GoodGame/FPSGame/shared.js";
import { generateMap } from "/GoodGame/FPSGame/MapGenerator.js";
import { resetGameOverFade } from "/GoodGame/FPSGame/GameOver.js";
import { resumeAudio, SFX } from "/GoodGame/FPSGame/sound.js";

export function drawTitle(canvas, ctx) {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  ctx.font = "64px SHIFT-JIS";
  ctx.fillText("おうちに帰ろう", canvas.width / 2, canvas.height / 2 - 80);

  ctx.font = "20px sans-serif";
  ctx.fillText(
    "Press SPACE to start",
    canvas.width / 2,
    canvas.height / 2 + 40
  );
}

export function restartGame() {
  // マップ再生成
  const safeRoom = generateMap(MAP_W, MAP_H).safeRoom;

  // プレイヤー初期化
  player.px = Math.floor(MAP_W / 2) + 0.5;
  player.py = Math.floor(MAP_H / 2) + 0.5;
  player.angle = 0;
  player.pitch = 0;

  player.gasLevel = 0;

  // 状態戻す
  setPlaying();

  // フェード初期化
  resetGameOverFade();

  // 音再開
  resumeAudio();
  SFX.bgm.audio.play();
}

export function updatePanel(canvas, ctx, pitch, zBuffer) {
  for (const panel of PANELS) {
    const dx = panel.x - player.px;
    const dy = panel.y - player.py;
    const dist = Math.hypot(dx, dy);
    panel.visible = true;

    if (dist < 0.2 || dist > 1.0) panel.visible = false;

    const angleTo = Math.atan2(dy, dx) - player.angle;

    // 視野外カット
    if (Math.abs(angleTo) > BASE_FOV / 2) continue;

    const screenX =
      (0.5 + angleTo / BASE_FOV) * canvas.width;

    const col = Math.floor(screenX);
    if (col < 0 || col >= canvas.width) continue;

    // 壁に隠れるなら描かない
    if (zBuffer[col] && dist > zBuffer[col]) continue;

    drawPanelSprite(ctx, screenX, dist, canvas, pitch);
    drawPanel(canvas, ctx);
  }
}

function drawPanel(canvas, ctx) {
  for (const panel of PANELS) {
    if (!panel.visible) continue;

    ctx.save();

    const x = canvas.width / 2 - panel.width / 2;
    const y = 5;
    const w = panel.width;
    const h = panel.height;
    const r = 12; // 角丸半径

    ctx.beginPath();

    // ===== 角丸矩形 =====
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + w / 2 + 10, y + h);

    // ===== 吹き出しのしっぽ =====
    ctx.lineTo(x + w / 2, y + h + 16);
    ctx.lineTo(x + w / 2 - 10, y + h);

    // ===== 左側 =====
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    // 背景
    ctx.fillStyle = "rgba(100, 100, 100, 0.75)";
    ctx.fill();

    // 枠線
    ctx.strokeStyle = "#aaa";
    ctx.lineWidth = 2;
    ctx.stroke();

    // ===== テキスト =====
    prepareText(ctx);
    ctx.fillStyle = "#fff";
    ctx.font = "20px sans-serif";

    panel.text.forEach((line, i) => {
      ctx.fillText(
        line,
        canvas.width / 2 - panel.width / 2 + 14,
        y + 10 + i * 25
      );
    });

    ctx.restore();
  }
}

function drawPanelSprite(ctx, screenX, dist, canvas, pitch) {
  const scale = canvas.height / dist / 2.0;
  const h = scale;
  const w = h * 0.65;

  const centerY = canvas.height / 2 + pitch;

  ctx.save();
  ctx.translate(screenX, centerY);

  /* ===== 木板（歪みあり） ===== */
  ctx.fillStyle = "rgb(55,45,32)";
  ctx.beginPath();
  ctx.moveTo(-w*0.55, -h*0.45);
  ctx.lineTo( w*0.50, -h*0.48);
  ctx.lineTo( w*0.45,  h*0.10);
  ctx.lineTo(-w*0.50,  h*0.15);
  ctx.closePath();
  ctx.fill();

  /* 木目っぽい傷 */
  ctx.strokeStyle = "rgba(80,70,50,0.6)";
  for (let i = 0; i < 5; i++) {
    const y = -h*0.35 + i * (h*0.15);
    ctx.beginPath();
    ctx.moveTo(-w*0.45, y);
    ctx.lineTo(w*0.4, y + Math.sin(i)*3);
    ctx.stroke();
  }

  /* ===== 金属留め（四隅） ===== */
  ctx.fillStyle = "rgb(90,90,90)";
  const rivet = (x,y) => {
    ctx.beginPath();
    ctx.arc(x,y,3,0,Math.PI*2);
    ctx.fill();
  };
  rivet(-w*0.48, -h*0.42);
  rivet( w*0.43, -h*0.44);
  rivet(-w*0.46,  h*0.12);
  rivet( w*0.42,  h*0.08);

  /* ===== 支柱（下から支える棒） ===== */
  ctx.fillStyle = "rgb(70,60,45)"; // 木 or 鉄どっちでも通る色

  const poleWidth = w * 0.06;
  const poleHeight = h * 0.6;

  ctx.fillRect(
    -poleWidth,
    h * 0.125,
    poleWidth * 1.5,
    poleHeight * 2.0
  );

  /* 亀裂・木の節 */
  ctx.strokeStyle = "rgba(90,75,55,0.6)";
  ctx.beginPath();
  ctx.moveTo(0, h*0.85);
  ctx.lineTo(-2, h*1.25);
  ctx.stroke();

  /* ===== 下に垂れた布 or 紙 ===== */
  ctx.fillStyle = "rgba(120,115,100,0.85)";
  ctx.beginPath();
  ctx.moveTo(-w*0.3, h*0.15);
  ctx.quadraticCurveTo(-w*0.4, h*0.5, -w*0.1, h*0.7);
  ctx.quadraticCurveTo( 0, h*0.75, w*0.1, h*0.7);
  ctx.quadraticCurveTo( w*0.4, h*0.45, w*0.3, h*0.15);
  ctx.closePath();
  ctx.fill();

  /* ===== 文字っぽい“痕跡” ===== */
  ctx.strokeStyle = "rgba(70,60,50,0.6)";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-w*0.2, -h*0.2 + i*18);
    ctx.lineTo(w*0.2, -h*0.2 + i*18);
    ctx.stroke();
  }

  ctx.restore();
}

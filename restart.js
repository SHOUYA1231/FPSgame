import { setPlaying } from "/GoodGame/FPSGame/GameState.js";
import { MAP_W, MAP_H, player } from "/GoodGame/FPSGame/shared.js";
import { generateMap } from "/GoodGame/FPSGame/MapGenerator.js";
import { resetGameOverFade } from "/GoodGame/FPSGame/GameOver.js";
import { resumeAudio, SFX } from "/GoodGame/FPSGame/sound.js";

export function drawTitle(canvas, ctx) {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  ctx.font = "64px SHIFT-JIS";
  ctx.fillText("帰宅劇", canvas.width / 2, canvas.height / 2 - 80);

  ctx.font = "20px sans-serif";
  ctx.fillText(
    "Press SPACE to start",
    canvas.width / 2,
    canvas.height / 2 + 40
  );
}

export function restartGame() {
  // マップ再生成
  const safeRoom = generateMap(MAP_W, MAP_H);

  // プレイヤー初期化
  player.px = Math.floor(MAP_W / 2) + 0.5;
  player.py = Math.floor(MAP_H / 2) + 0.5;
  player.angle = 0;
  player.pitch = 0;

  player.gasLevel = 0;

  // 状態戻す
  setPlaying();

  // フェード初期化（忘れがち）
  resetGameOverFade();

  // 音再開
  resumeAudio();
  SFX.bgm.audio.play();
}

import { SFX } from "/GoodGame/FPSGame/sound.js";

let fade = 0;
const FADE_SPEED = 0.01;

export function drawGameClear(ctx, canvas) {
  fade = Math.min(1, fade + FADE_SPEED);

  ctx.fillStyle = `rgba(120,200,255,${fade})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (fade < 0.8) return;

  ctx.save();
  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  ctx.font = "bold 48px sans-serif";
  ctx.fillText("SAFE", canvas.width / 2, canvas.height / 2 - 20);

  ctx.font = "20px sans-serif";
  ctx.fillText(
    "All doors sealed.",
    canvas.width / 2,
    canvas.height / 2 + 20
  );
  ctx.font = "24px sans-serif";
  ctx.fillText(
    "Press to restart",
    canvas.width / 2,
    canvas.height / 2 + 80
  );

  ctx.restore();
}

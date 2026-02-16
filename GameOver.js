let fade = 0;
const FADE_SPEED = 0.01;

export function drawGameOver(ctx, canvas) {
  fade = Math.min(1, fade + FADE_SPEED);

  ctx.fillStyle = `rgba(0,0,0,${fade})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (fade < 0.8) return;

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.textAlign = "center";

  ctx.font = "bold 64px sans-serif";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);

  ctx.font = "20px sans-serif";
  ctx.fillText(
    "You suffocated.",
    canvas.width / 2,
    canvas.height / 2 + 30
  );

  ctx.font = "24px sans-serif";
  ctx.fillText(
    "Press R to restart",
    canvas.width / 2,
    canvas.height / 2 + 80
  );

}

export function resetGameOverFade() {
  fade = 0;
}

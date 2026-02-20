import { MAP, MAP_H, MAP_W, ITEMS, prepareText } from "/GoodGame/FPSGame/shared.js";
import { isInStartRoom } from "/GoodGame/FPSGame/Gas/toxicGas.js";
import { getFacingDir } from "/GoodGame/FPSGame/sword.js";
import { SFX } from "/GoodGame/FPSGame/sound.js";

export function placeDoorMaterials(map, safeRoom, count = 4) {
  const tiles = [];

  for (let y = 1; y < MAP_H - 1; y++) {
    for (let x = 1; x < MAP_W - 1; x++) {
      if (map[y][x] === " " && !isInStartRoom(x, y, safeRoom)) {
        tiles.push({ x, y });
      }
    }
  }

  shuffleArray(tiles);

  for (let i = 0; i < count; i++) {
    const p = tiles[i];
    ITEMS.push({
      type: "door_material",
      x: p.x + 0.5,
      y: p.y + 0.5,
      taken: false
    });
  }
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

export function tryInstallDoor(player, safeRoom) {
  if (!player.carrydoor) return;

  const px = Math.floor(player.px);
  const py = Math.floor(player.py);

  const dir = getFacingDir(player.angle);

  const tx = px + dir.x;
  const ty = py + dir.y;

  for (const door of safeRoom.doors) {
    if (door.closed) continue;

    if (door.x === tx && door.y === ty) {
        door.closed = true;
        player.carrydoor = false;

        MAP[ty][tx] = "D"; // 物理的に封鎖

        SFX.install.audio.play();
        
        for (const item of ITEMS) {
            if (item.type === "door_material") {
                item.taken = false;
                player.inventory[item.type] = false;
            }
        }
        return;
    }
  }
}

export function drawDoorMaterialHUD(canvas, ctx, player) {
  const hasDoorMat = player.has("door_material");

  ctx.save();

  const padding = 10;
  const boxW = 140;
  const boxH = 40;

  const x = padding;
  const y = canvas.height - boxH - padding;

  // 背景
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x, y, boxW, boxH);

  prepareText(ctx);

  // テキスト
  ctx.font = "bold 20px sans-serif";
  ctx.fillStyle = hasDoorMat ? "#ffd800" : "#aaa";
  ctx.textBaseline = "middle";

  const text = `扉　${hasDoorMat ? 1 : 0} / 1`;
  ctx.fillText(text, x + 24, y + boxH / 2);

  ctx.restore();
}

export function isClear(safeRoom) {
  return safeRoom.doors.every(d => d.closed);
}


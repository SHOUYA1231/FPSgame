import { Leaf, MIN_LEAF_SIZE, carveSafeRoom, connectSafeRoom } from "/GoodGame/FPSGame/GenLeaflet.js";
import { MAP, player } from "/GoodGame/FPSGame/shared.js";
import { gameState, GameState } from "/GoodGame/FPSGame/GameState.js"
import { placeDoorMaterials } from "/GoodGame/FPSGame/door.js";

export function generateMap(width, height) {
  // =====================
  // BSP生成
  // =====================
  const root = new Leaf(1, 1, width - 2, height - 2);
  const leaves = [root];
  let didSplit = true;

  while (didSplit) {
    didSplit = false;
    for (const leaf of [...leaves]) {
      if (!leaf.left && !leaf.right) {
        if (leaf.w > MIN_LEAF_SIZE || leaf.h > MIN_LEAF_SIZE) {
          if (leaf.split()) {
            leaves.push(leaf.left, leaf.right);
            didSplit = true;
          }
        }
      }
    }
  }

  root.createRooms(MAP);

  // =====================
  // 安全部屋生成
  // =====================
  const safeRoom = carveSafeRoom(MAP, width, height);

  // =====================
  // 安全部屋と既存マップを接続
  // =====================
  connectSafeRoom(MAP, safeRoom);
  placeDoorMaterials(MAP, safeRoom, 6);

  return { safeRoom };
}

export function isWall(x, y) {
  if (gameState == GameState.UNDERGROUND) {
    const px = Math.floor(player.px);
    const py = Math.floor(player.py);
    const R = 5;

    if (Math.abs(x - px) > R || Math.abs(y - py) > R)
      return true;

    return false;
  }

  return MAP[Math.floor(y)][Math.floor(x)] === "#" || MAP[Math.floor(y)][Math.floor(x)] === "D";
}

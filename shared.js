export const MAP_W = 96;
export const MAP_H = 96;
export const BASE_FOV = Math.PI / 3;

export const MAP = Array.from({ length: MAP_H }, () =>
  Array.from({ length: MAP_W }, () => "#")
);
export let visited = Array.from({ length: MAP.length }, () =>
  Array(MAP[0].length).fill(false)
);

export function setVisited(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (!visited[iy]) return;
  visited[iy][ix] = true;
}

export const ITEMS = [
  { type: "pickaxe",
    taken: true,
     x: 10, y: 10 },
  { type: "sword",
    taken: true,
    x: 0, y: 0 },
  { type: "shovel",
    taken: true,
    x: 0, y: 0 },
  { type: "gasmask",
    taken: true,
    x: 0, y: 0 },
  { type: "totem",
    x: 20,
    y: 20,
    taken: true,
    placed: false,
    radius: 3,
    healRate: 0.06} // 1フレームあたり
];

export const PANELS = [
  {
    x: 51.5,
    y: 51.5,
    visible: false,
    width: 520,
    height: 320,
    text: [
      "【操作説明】",
      "ＷＡＳＤ　：移動",
      "ホイール　：アイテム切替",
      "左クリック：選択したアイテム使用(一度だけ利用可能)",
      "右クリック：(各通路の前で)ドア設置",
      "",
      "【各アイテムの効果】",
      "ソード　　：敵を倒す",
      "ピッケル　：目の前の壁を壊す",
      "ショベル　：地下に移動する，戻る",
      "ガスマスク：扉素材に近づくと位置を知らせる(30秒)",
      "トーテム　：近くにいると毒ガスの進行度を減らせる"
    ]
  }
];

// =====================
// Game State
// =====================
export const game = {
  time: 0,
  isDead: false,
  isSealed: false
};

// =====================
// Player
// =====================
export const player = {
  px: 0,
  py: 0,
  angle: 0,
  gasLevel: 0,
  carrydoor: false,
  isMoving: false,
  inventory: {
    "sword": true,
    "pickaxe": true,
    "shovel": true,
    "gasmask": true,
    "totem": true,
  },
  has(item) {
    return this.inventory[item];
  }
};

export function prepareText(ctx) {
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
}
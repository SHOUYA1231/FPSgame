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
    taken: false,
     x: 10, y: 10 },
  { type: "sword",
    taken: false,
    x: 0, y: 0 }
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
  inventory: {
    "sword": false,
    "pickaxe": false,
    "shovel": false,
    "gasMask": false
  },
  has(item) {
    return this.inventory[item];
  }
};

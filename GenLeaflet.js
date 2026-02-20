// GenLeaflet.js
export const MIN_LEAF_SIZE = 6;

export class Leaf {
  constructor(x, y, w, h) {
    this.x = x; this.y = y;
    this.w = w; this.h = h;
    this.left = null;
    this.right = null;
    this.room = null;
  }
  split() {
    if (this.left || this.right) return false;
    let splitH = Math.random() < 0.5;
    if (this.w > this.h && this.w / this.h >= 1.25) splitH = false;
    else if (this.h > this.w && this.h / this.w >= 1.25) splitH = true;

    const maxSplit = (splitH ? this.h : this.w) - MIN_LEAF_SIZE;
    if (maxSplit <= MIN_LEAF_SIZE) return false;

    const split = rand(MIN_LEAF_SIZE, maxSplit);
    if (splitH) {
      this.left = new Leaf(this.x, this.y, this.w, split);
      this.right = new Leaf(this.x, this.y + split, this.w, this.h - split);
    } else {
      this.left = new Leaf(this.x, this.y, split, this.h);
      this.right = new Leaf(this.x + split, this.y, this.w - split, this.h);
    }
    return true;
  }

  createRooms(map) {
    if (this.left || this.right) {
      this.left?.createRooms(map);
      this.right?.createRooms(map);
      if (this.left && this.right)
        this.createCorridor(this.left.getRoom(), this.right.getRoom(), map);
    } else {
      const rw = rand(3, this.w - 2);
      const rh = rand(3, this.h - 2);
      const rx = rand(this.x + 1, this.x + this.w - rw - 1);
      const ry = rand(this.y + 1, this.y + this.h - rh - 1);
      this.room = [rx, ry, rw, rh];
      for (let y = ry; y < ry + rh; y++)
        for (let x = rx; x < rx + rw; x++)
          map[y][x] = " ";
    }
  }

  getRoom() {
    if (this.room) return this.room;
    return this.left?.getRoom() || this.right?.getRoom();
  }

  createCorridor(r1, r2, map) {
    const x1 = rand(r1[0], r1[0] + r1[2] - 1);
    const y1 = rand(r1[1], r1[1] + r1[3] - 1);
    const x2 = rand(r2[0], r2[0] + r2[2] - 1);
    const y2 = rand(r2[1], r2[1] + r2[3] - 1);

    if (Math.random() < 0.5) {
      this.hCorridor(x1, x2, y1, map);
      this.vCorridor(y1, y2, x2, map);
    } else {
      this.vCorridor(y1, y2, x1, map);
      this.hCorridor(x1, x2, y2, map);
    }
  }

  hCorridor(x1, x2, y, map) {
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++)
      map[y][x] = " ";
  }

  vCorridor(y1, y2, x, map) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++)
      map[y][x] = " ";
  }
}

export function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function carveSafeRoom(map, width, height) {
  const outerW = 11;
  const outerH = 11;
  const innerW = 5;
  const innerH = 5;

  const cx = Math.floor(width / 2);
  const cy = Math.floor(height / 2);

  const ox = cx - Math.floor(outerW / 2);
  const oy = cy - Math.floor(outerH / 2);

  // 外枠を壁で埋める
  for (let y = oy; y < oy + outerH; y++) {
    for (let x = ox; x < ox + outerW; x++) {
      map[y][x] = "#";
    }
  }

  // 内部を空間に
  for (let y = oy + 1; y < oy + outerH - 1; y++) {
    for (let x = ox + 1; x < ox + outerW - 1; x++) {
      map[y][x] = " ";
    }
  }

  // 内部の小部屋
  const ix = cx - Math.floor(innerW / 2);
  const iy = cy - Math.floor(innerH / 2);

  for (let y = iy; y < iy + innerH; y++) {
    for (let x = ix; x < ix + innerW; x++) {
      map[y][x] = " ";
    }
  }

  // 扉（上下左右）
  map[oy][cx] = " ";
  map[oy + outerH - 1][cx] = " ";
  map[cy][ox] = " ";
  map[cy][ox + outerW - 1] = " ";

  return {
    x: ox,
    y: oy,
    w: outerW,
    h: outerH,
    doors: [
      { x: cx, y: oy,               closed: false },
      { x: cx, y: oy + outerH - 1,  closed: false },
      { x: ox, y: cy,               closed: false },
      { x: ox + outerW - 1, y: cy,  closed: false }
    ]
  };
}

export function digFromDoor(map, door, dir) {
  const dx = dir.x;
  const dy = dir.y;
  let t = 0;

  let x = door.x + dx;
  let y = door.y + dy;

  while (
    y > 0 &&
    y < map.length - 1 &&
    x > 0 &&
    x < map[0].length - 1
  ) {
    // 既存の部屋 or 通路に当たったら終了
    if (map[y][x] === " " || map[y][x] === "D") {
      return t;
    }

    // 掘る
    map[y][x] = " ";

    x += dx;
    y += dy;
    t += 1;
  }
}

export function connectSafeRoom(map, startRoom) {
  const cx = startRoom.x + Math.floor(startRoom.w / 2);
  const cy = startRoom.y + Math.floor(startRoom.h / 2);

  for (const door of startRoom.doors) {
    let dir;

    if (door.x === cx && door.y < cy) dir = { x: 0, y: -1 }; // 上
    else if (door.x === cx && door.y > cy) dir = { x: 0, y: 1 }; // 下
    else if (door.y === cy && door.x < cx) dir = { x: -1, y: 0 }; // 左
    else if (door.y === cy && door.x > cx) dir = { x: 1, y: 0 }; // 右
    else continue;

    digFromDoor(map, door, dir);
  }
}

export function insideSafeRoom(x, y, r) {
  return (
    x >= r.x &&
    x < r.x + r.w &&
    y >= r.y &&
    y < r.y + r.h
  );
}


import type { CharId, RoomId } from "./types";

/** Pixel-art room renderer. Colours are literal because canvas cannot read Tailwind tokens. */
export const W = 144;
export const WALL = 92;

type Ctx = CanvasRenderingContext2D;

export type ObjKind =
  | "sofa" | "tv" | "vase" | "piano" | "fridge" | "stove" | "recipe" | "table" | "bed" | "desk"
  | "easel" | "sewing" | "bookshelf" | "medcab" | "wardrobe" | "plant" | "window" | "picture" | "rug";

export interface SceneObj {
  id: string;
  kind: ObjKind;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  tappable?: boolean;
  tint?: string;
}

export interface Scene {
  wall: string;
  wallStripe: string;
  trim: string;
  floorA: string;
  floorB: string;
  objects: SceneObj[];
}

const SIZE: Record<ObjKind, [number, number]> = {
  sofa: [50, 28], tv: [34, 32], vase: [14, 26], piano: [40, 30], fridge: [28, 50], stove: [44, 30],
  recipe: [20, 26], table: [36, 24], bed: [46, 36], desk: [34, 26], easel: [22, 36], sewing: [30, 28],
  bookshelf: [30, 46], medcab: [26, 42], wardrobe: [28, 46], plant: [14, 24], window: [36, 30],
  picture: [18, 16], rug: [84, 44],
};

const o = (id: string, kind: ObjKind, x: number, y: number, extra: Partial<SceneObj> = {}): SceneObj => ({
  id, kind, x, y, w: SIZE[kind][0], h: SIZE[kind][1], ...extra,
});

const BED_TINT: Record<string, string> = {
  me: "#ff9fb8", rafayel: "#a77bf0", mitsuya: "#cfc6ea", danheng: "#3fa59c", zayne: "#9cc4ee",
};
const SPECIAL: Record<string, [ObjKind, string]> = {
  me: ["wardrobe", "Tủ đồ"], rafayel: ["easel", "Giá vẽ"], mitsuya: ["sewing", "Bàn may"],
  danheng: ["bookshelf", "Kệ sách"], zayne: ["medcab", "Tủ thuốc"],
};
const BED_WALL: Record<string, [string, string]> = {
  me: ["#7a4468", "#864c72"], rafayel: ["#4b3f86", "#554892"], mitsuya: ["#6a5f8a", "#746896"],
  danheng: ["#27504f", "#2d5a58"], zayne: ["#44608a", "#4c6a96"],
};

export function getScene(room: RoomId): Scene {
  if (room === "living") {
    return {
      wall: "#5b4a86", wallStripe: "#65528f", trim: "#3b2f5c", floorA: "#b98a66", floorB: "#ad7f5c",
      objects: [
        o("rug", "rug", 30, 138),
        o("window", "window", 54, 16),
        o("picture", "picture", 14, 26),
        o("tv", "tv", 6, 78, { label: "Tivi", tappable: true }),
        o("sofa", "sofa", 48, 84, { label: "Sofa", tappable: true }),
        o("vase", "vase", 106, 86, { label: "Bình hoa", tappable: true }),
        o("piano", "piano", 100, 122, { label: "Piano", tappable: true }),
        o("plant", "plant", 126, 88),
      ],
    };
  }
  if (room === "kitchen") {
    return {
      wall: "#d9c9a8", wallStripe: "#e2d3b3", trim: "#8a6b4f", floorA: "#e9e2d3", floorB: "#c9d6d2",
      objects: [
        o("window", "window", 46, 14),
        o("recipe", "recipe", 96, 26, { label: "Công thức", tappable: true }),
        o("fridge", "fridge", 6, 62, { label: "Tủ lạnh", tappable: true }),
        o("stove", "stove", 42, 82, { label: "Bếp", tappable: true }),
        o("plant", "plant", 124, 88),
        o("table", "table", 92, 130, { label: "Khay đồ ăn", tappable: true }),
      ],
    };
  }
  const who = room.replace("bed_", "");
  const [wall, stripe] = BED_WALL[who] ?? ["#5b4a86", "#65528f"];
  const [kind, label] = SPECIAL[who] ?? ["wardrobe", "Tủ đồ"];
  return {
    wall, wallStripe: stripe, trim: "#2a2340", floorA: "#a98466", floorB: "#9d795c",
    objects: [
      o("rug", "rug", 34, 144),
      o("window", "window", 58, 16),
      o("bed", "bed", 6, 82, { label: "Giường", tappable: true, tint: BED_TINT[who] ?? "#ff9fb8" }),
      o("desk", "desk", 62, 90, { label: "Bàn", tappable: true }),
      o("special", kind, 106, 116 - SIZE[kind][1], { label, tappable: true }),
      o("plant", "plant", 126, 124),
    ],
  };
}

const r = (c: Ctx, col: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

export function drawRoom(c: Ctx, scene: Scene, H: number) {
  r(c, scene.wall, 0, 0, W, WALL);
  for (let x = 0; x < W; x += 16) r(c, scene.wallStripe, x, 0, 8, WALL);
  r(c, scene.trim, 0, WALL - 5, W, 5);
  for (let y = WALL, row = 0; y < H; y += 10, row++) {
    r(c, row % 2 ? scene.floorA : scene.floorB, 0, y, W, 10);
    for (let x = (row % 2) * 12; x < W; x += 24) r(c, "rgba(0,0,0,0.08)", x, y, 1, 10);
    r(c, "rgba(0,0,0,0.06)", 0, y + 9, W, 1);
  }
  r(c, "rgba(0,0,0,0.18)", 0, WALL, W, 3);
}

export function drawObject(c: Ctx, ob: SceneObj, t: number, night: boolean) {
  const { x, y } = ob;
  switch (ob.kind) {
    case "rug":
      r(c, "#e7a3b5", x + 4, y, ob.w - 8, ob.h);
      r(c, "#e7a3b5", x, y + 4, ob.w, ob.h - 8);
      r(c, "#f6d0c4", x + 6, y + 5, ob.w - 12, ob.h - 10);
      r(c, "#e7a3b5", x + 12, y + 10, ob.w - 24, ob.h - 20);
      break;
    case "window": {
      r(c, "#f3e6d0", x, y, 36, 30);
      r(c, night ? "#1d2a5c" : "#8fd3ff", x + 3, y + 3, 30, 24);
      if (night) {
        r(c, "#fff3b0", x + 22, y + 6, 5, 5);
        r(c, "#1d2a5c", x + 24, y + 5, 4, 4);
        [[7, 8], [14, 18], [27, 20], [10, 22]].forEach(([a, b], i) => {
          if (Math.floor(t / 700 + i) % 3) r(c, "#ffffff", x + (a ?? 0), y + (b ?? 0), 1, 1);
        });
      } else {
        r(c, "#ffffff", x + 8, y + 9, 10, 3);
        r(c, "#ffffff", x + 11, y + 7, 5, 2);
        r(c, "#ffe27a", x + 24, y + 6, 5, 5);
      }
      r(c, "#f3e6d0", x + 17, y + 3, 2, 24);
      r(c, "#f3e6d0", x + 3, y + 14, 30, 2);
      r(c, "#ff9fb8", x - 2, y - 2, 6, 30);
      r(c, "#ff9fb8", x + 32, y - 2, 6, 30);
      r(c, "#d8738f", x - 3, y - 4, 42, 3);
      break;
    }
    case "picture":
      r(c, "#e9c46a", x, y, 18, 16);
      r(c, "#3f7cac", x + 2, y + 2, 14, 12);
      r(c, "#f4a261", x + 4, y + 8, 4, 3);
      r(c, "#ffffff", x + 10, y + 5, 3, 1);
      break;
    case "sofa":
      r(c, "#c96f8a", x, y, 50, 15);
      r(c, "#b55c78", x, y + 8, 7, 18);
      r(c, "#b55c78", x + 43, y + 8, 7, 18);
      r(c, "#e08aa2", x + 7, y + 13, 36, 10);
      r(c, "#c96f8a", x + 24, y + 13, 1, 10);
      r(c, "#8a4660", x + 2, y + 24, 46, 4);
      r(c, "#ffe2a8", x + 10, y + 7, 8, 7);
      r(c, "#9be0d4", x + 32, y + 7, 8, 7);
      break;
    case "tv": {
      r(c, "#6b4a3a", x + 2, y + 22, 30, 8);
      r(c, "#4f3529", x + 4, y + 30, 3, 2);
      r(c, "#4f3529", x + 27, y + 30, 3, 2);
      r(c, "#2a2438", x + 3, y, 28, 21);
      const cols = ["#6fd3ff", "#ffd36f", "#ff8fb3"];
      r(c, cols[Math.floor(t / 600) % 3] ?? "#6fd3ff", x + 5, y + 2, 24, 16);
      r(c, "rgba(255,255,255,0.35)", x + 7, y + 4, 6, 2);
      r(c, "#2a2438", x + 15, y + 21, 4, 2);
      break;
    }
    case "vase":
      r(c, "#7a5642", x, y + 18, 14, 3);
      r(c, "#5f4232", x + 1, y + 21, 2, 5);
      r(c, "#5f4232", x + 11, y + 21, 2, 5);
      r(c, "#7fd6d0", x + 4, y + 11, 6, 7);
      r(c, "#5fb8b2", x + 5, y + 9, 4, 2);
      r(c, "#4c9a5a", x + 6, y + 3, 1, 6);
      r(c, "#4c9a5a", x + 8, y + 4, 1, 5);
      r(c, "#ff8fb3", x + 4, y + 1, 4, 4);
      r(c, "#ffd36f", x + 8, y + 2, 3, 3);
      r(c, "#ffffff", x + 2, y + 5, 3, 3);
      break;
    case "piano":
      r(c, "#3d3148", x, y, 40, 7);
      r(c, "#2b2233", x, y + 6, 40, 16);
      r(c, "#f6efe6", x + 3, y + 13, 34, 5);
      for (let k = 0; k < 8; k++) r(c, "#2b2233", x + 6 + k * 4, y + 13, 2, 3);
      r(c, "#1e1826", x + 2, y + 22, 3, 7);
      r(c, "#1e1826", x + 35, y + 22, 3, 7);
      r(c, "#c96f8a", x + 13, y + 24, 14, 4);
      r(c, "#8a4660", x + 15, y + 28, 2, 2);
      r(c, "#8a4660", x + 23, y + 28, 2, 2);
      break;
    case "fridge":
      r(c, "#c2cfdb", x, y, 28, 50);
      r(c, "#e6eef5", x + 1, y + 1, 25, 18);
      r(c, "#e6eef5", x + 1, y + 21, 25, 27);
      r(c, "#8fa2b5", x + 21, y + 6, 2, 9);
      r(c, "#8fa2b5", x + 21, y + 25, 2, 12);
      r(c, "#ff8fb3", x + 5, y + 6, 4, 4);
      r(c, "#ffd36f", x + 11, y + 9, 3, 3);
      r(c, "#7fd6d0", x + 6, y + 27, 5, 4);
      break;
    case "stove": {
      r(c, "#b98b62", x, y + 10, 44, 20);
      r(c, "#efe4d2", x, y + 7, 44, 4);
      r(c, "#3a3440", x + 4, y + 6, 14, 2);
      r(c, "#3a3440", x + 24, y + 6, 14, 2);
      r(c, "#8b93a8", x + 5, y, 12, 6);
      r(c, "#6e7589", x + 3, y + 1, 2, 2);
      r(c, "#6e7589", x + 17, y + 1, 2, 2);
      const f = Math.floor(t / 180) % 2;
      r(c, "#ff9f43", x + 7 + f, y + 5, 3, 2);
      r(c, "#ffd36f", x + 12 - f, y + 5, 2, 2);
      r(c, "#8a6748", x + 4, y + 14, 16, 12);
      r(c, "#2a2438", x + 6, y + 16, 12, 7);
      r(c, "#8a6748", x + 24, y + 14, 16, 5);
      r(c, "#8a6748", x + 24, y + 21, 16, 5);
      r(c, "#efe4d2", x + 30, y + 16, 4, 1);
      r(c, "#efe4d2", x + 30, y + 23, 4, 1);
      break;
    }
    case "recipe":
      r(c, "#fff4d6", x, y, 20, 26);
      r(c, "#e9d9a8", x, y + 24, 20, 2);
      r(c, "#ff5d73", x + 9, y - 1, 3, 3);
      r(c, "#5aa9e6", x + 3, y + 6, 4, 3);
      r(c, "#ff6b4a", x + 9, y + 6, 3, 3);
      r(c, "#6a5a4a", x + 14, y + 6, 3, 3);
      r(c, "#b9a77f", x + 3, y + 12, 14, 1);
      r(c, "#b9a77f", x + 3, y + 15, 11, 1);
      r(c, "#b9a77f", x + 3, y + 18, 13, 1);
      break;
    case "table":
      r(c, "#c99a6b", x, y + 6, 36, 6);
      r(c, "#a87c52", x, y + 11, 36, 2);
      r(c, "#8a6748", x + 3, y + 13, 3, 11);
      r(c, "#8a6748", x + 30, y + 13, 3, 11);
      r(c, "#ffffff", x + 8, y + 3, 9, 3);
      r(c, "#ff9f43", x + 10, y + 1, 5, 2);
      r(c, "#ffffff", x + 21, y + 3, 9, 3);
      break;
    case "bed":
      r(c, "#7a5642", x, y, 46, 12);
      r(c, "#f6efe6", x + 2, y + 8, 42, 22);
      r(c, "#ffffff", x + 5, y + 10, 14, 7);
      r(c, ob.tint ?? "#ff9fb8", x + 2, y + 18, 42, 14);
      r(c, "rgba(255,255,255,0.25)", x + 2, y + 18, 42, 2);
      r(c, "#5f4232", x + 1, y + 32, 44, 4);
      break;
    case "desk":
      r(c, "#c99a6b", x, y + 8, 34, 5);
      r(c, "#8a6748", x + 2, y + 13, 3, 13);
      r(c, "#8a6748", x + 29, y + 13, 3, 13);
      r(c, "#a87c52", x + 20, y + 13, 9, 8);
      r(c, "#3a3440", x + 5, y + 1, 12, 7);
      r(c, "#9be0d4", x + 6, y + 2, 10, 5);
      r(c, "#ffd36f", x + 24, y + 2, 5, 3);
      r(c, "#6e7589", x + 26, y + 5, 1, 3);
      break;
    case "easel":
      r(c, "#8a6748", x + 2, y + 4, 2, 32);
      r(c, "#8a6748", x + 18, y + 4, 2, 32);
      r(c, "#8a6748", x + 10, y, 2, 30);
      r(c, "#ffffff", x + 1, y + 4, 20, 18);
      r(c, "#3f7cac", x + 3, y + 12, 16, 8);
      r(c, "#7fd6d0", x + 5, y + 9, 8, 4);
      r(c, "#ff9f43", x + 13, y + 14, 4, 2);
      r(c, "#8a6748", x, y + 22, 22, 2);
      break;
    case "sewing":
      r(c, "#c99a6b", x, y + 12, 30, 5);
      r(c, "#8a6748", x + 2, y + 17, 3, 11);
      r(c, "#8a6748", x + 25, y + 17, 3, 11);
      r(c, "#f6efe6", x + 4, y + 2, 16, 5);
      r(c, "#f6efe6", x + 16, y + 2, 5, 10);
      r(c, "#f6efe6", x + 4, y + 2, 4, 8);
      r(c, "#6e7589", x + 5, y + 10, 1, 2);
      r(c, "#cfc6ea", x + 20, y + 9, 10, 4);
      r(c, "#b3a6dc", x + 22, y + 13, 8, 6);
      break;
    case "bookshelf": {
      r(c, "#6b4a3a", x, y, 30, 46);
      const cols = ["#ff8fb3", "#7fd6d0", "#ffd36f", "#9b8cf0", "#f4a261"];
      for (let s = 0; s < 4; s++) {
        r(c, "#4a3226", x + 2, y + 2 + s * 11, 26, 9);
        for (let b = 0; b < 7; b++)
          r(c, cols[(b + s * 2) % cols.length] ?? "#fff", x + 3 + b * 3 + (b > 4 ? 2 : 0), y + 3 + s * 11 + (b % 3 === 0 ? 1 : 0), 2, 8 - (b % 3 === 0 ? 1 : 0));
      }
      break;
    }
    case "medcab":
      r(c, "#c2cfdb", x, y, 26, 42);
      r(c, "#f2f6fb", x + 1, y + 1, 24, 19);
      r(c, "#f2f6fb", x + 1, y + 22, 24, 18);
      r(c, "#56c7a6", x + 11, y + 5, 4, 10);
      r(c, "#56c7a6", x + 8, y + 8, 10, 4);
      r(c, "#8fa2b5", x + 12, y + 28, 2, 6);
      break;
    case "wardrobe":
      r(c, "#c96f8a", x, y, 28, 46);
      r(c, "#e08aa2", x + 2, y + 2, 11, 38);
      r(c, "#e08aa2", x + 15, y + 2, 11, 38);
      r(c, "#bfe9ff", x + 4, y + 5, 7, 20);
      r(c, "#ffffff", x + 5, y + 7, 2, 6);
      r(c, "#ffe2a8", x + 12, y + 20, 1, 4);
      r(c, "#ffe2a8", x + 15, y + 20, 1, 4);
      r(c, "#8a4660", x + 2, y + 42, 4, 4);
      r(c, "#8a4660", x + 22, y + 42, 4, 4);
      break;
    case "plant":
      r(c, "#d98a5f", x + 3, y + 16, 8, 8);
      r(c, "#b96d45", x + 2, y + 15, 10, 2);
      r(c, "#4c9a5a", x + 6, y + 4, 2, 12);
      r(c, "#5fb86e", x + 1, y + 6, 5, 4);
      r(c, "#5fb86e", x + 8, y + 3, 5, 4);
      r(c, "#6fd07e", x + 4, y, 5, 5);
      r(c, "#5fb86e", x + 9, y + 9, 4, 3);
      break;
  }
}

export interface SpritePalette {
  hair: string;
  shirt: string;
  pants: string;
  glasses: boolean;
  bow?: boolean;
}

export const PLAYER_SPRITE: SpritePalette = { hair: "#8b5a3c", shirt: "#ff9fb8", pants: "#7a5ea8", glasses: false, bow: true };

/** A tiny chibi: x is the centre, y the feet. */
export function drawChibi(c: Ctx, x: number, y: number, p: SpritePalette, t: number, moving: boolean, dir: number, asleep = false) {
  const step = moving ? Math.floor(t / 130) % 2 : 0;
  const bob = moving ? step : Math.floor(t / 700) % 2;
  const X = Math.round(x);
  const Y = Math.round(y) - (moving ? 0 : 0);
  r(c, "rgba(0,0,0,0.22)", X - 5, Y - 1, 10, 2);
  r(c, p.pants, X - 3, Y - 4 + step, 2, 3 - step);
  r(c, p.pants, X + 1, Y - 4 + (1 - step) * (moving ? 1 : 0), 2, 3 - (moving ? 1 - step : 0));
  r(c, p.shirt, X - 4, Y - 10 + bob, 8, 6);
  r(c, "rgba(0,0,0,0.12)", X - 4, Y - 5 + bob, 8, 1);
  r(c, "#ffd9c2", X - 5, Y - 9 + bob, 1, 3);
  r(c, "#ffd9c2", X + 4, Y - 9 + bob, 1, 3);
  r(c, "#ffd9c2", X - 5, Y - 18 + bob, 10, 8);
  r(c, p.hair, X - 6, Y - 20 + bob, 12, 4);
  r(c, p.hair, X - 6, Y - 17 + bob, 2, 5);
  r(c, p.hair, X + 4, Y - 17 + bob, 2, 5);
  r(c, p.hair, X - 4 + (dir > 0 ? 0 : 3), Y - 16 + bob, 5, 1);
  if (p.bow) {
    r(c, "#ff5d8f", X - 4, Y - 22 + bob, 3, 2);
    r(c, "#ff5d8f", X + 1, Y - 22 + bob, 3, 2);
  }
  if (asleep) {
    r(c, "#3a2a3a", X - 3, Y - 13 + bob, 2, 1);
    r(c, "#3a2a3a", X + 1, Y - 13 + bob, 2, 1);
  } else {
    const ex = dir > 0 ? 1 : 0;
    r(c, "#3a2a3a", X - 3 + ex, Y - 14 + bob, 1, 2);
    r(c, "#3a2a3a", X + 1 + ex, Y - 14 + bob, 1, 2);
  }
  r(c, "#ff9aa8", X - 4, Y - 12 + bob, 1, 1);
  r(c, "#ff9aa8", X + 3, Y - 12 + bob, 1, 1);
  if (p.glasses) {
    r(c, "#c9d6e6", X - 4, Y - 15 + bob, 3, 1);
    r(c, "#c9d6e6", X + 1, Y - 15 + bob, 3, 1);
    r(c, "#c9d6e6", X - 1, Y - 14 + bob, 2, 1);
  }
}

export const ownerOf = (room: RoomId): CharId | "me" | null =>
  room.startsWith("bed_") ? (room.replace("bed_", "") as CharId | "me") : null;

import { CHARACTERS, type CharacterDef } from "./data/characters";
import { RECIPES, type Recipe } from "./data/items";
import type { CharId, CharState, Dish, Doneness, Mood, RoomId, Stats, Tool } from "./types";

export const START_MINUTES = 19 * 60 + 30;
export const TICK_MINUTES = 10;

export const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

/* ---------- Clock ---------- */

const START_DATE = Date.UTC(2026, 11, 24);

export function clock(minutes: number) {
  const day = Math.floor(minutes / 1440);
  const mod = minutes % 1440;
  const hh = Math.floor(mod / 60);
  const mm = mod % 60;
  const d = new Date(START_DATE + day * 86400000);
  return {
    day,
    mod,
    time: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
    date: `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`,
    night: hh >= 18 || hh < 6,
  };
}

export function weatherOf(minutes: number) {
  const { day, night, mod } = clock(minutes);
  const kinds = [
    { icon: "❄️", label: "Tuyết nhẹ" },
    { icon: "⛅", label: "Nhiều mây" },
    { icon: "☀️", label: "Nắng đẹp" },
    { icon: "🌧️", label: "Mưa rào" },
  ] as const;
  const k = kinds[(day + Math.floor(mod / 720)) % kinds.length] ?? kinds[0];
  if (night && k.icon !== "❄️" && k.icon !== "🌧️") return { icon: "🌙", label: "Trời quang" };
  return k;
}

/* ---------- Where is everyone ---------- */

export function isAway(def: CharacterDef, mod: number) {
  return mod >= def.work.from && mod < def.work.to;
}

export function roomOfChar(id: CharId, mod: number): RoomId | null {
  const def = CHARACTERS[id];
  if (isAway(def, mod)) return null;
  if (mod >= 22 * 60 + 30 || mod < 6 * 60 + 30) return `bed_${id}`;
  if (id === "danheng" && mod >= 15 * 60 && mod < 18 * 60 + 30) return "bed_danheng";
  if (id === "mitsuya" && mod >= 6 * 60 + 30 && mod < 8 * 60) return "kitchen";
  return "living";
}

export function locationLabel(id: CharId, mod: number) {
  const def = CHARACTERS[id];
  return isAway(def, mod) ? `${def.work.icon} ${def.work.label}` : "🏠 Ở nhà";
}

export function moodOf(stats: Stats): Mood {
  if (stats.comfort < 30 || stats.full < 20) return "annoyed";
  if (stats.comfort >= 70 && stats.full >= 40) return "happy";
  return "neutral";
}

export function statusOf(id: CharId, state: CharState, minutes: number): { icon: string; text: string } {
  const def = CHARACTERS[id];
  const mod = minutes % 1440;
  if (state.flash && state.flash.until > minutes) return state.flash;
  if (isAway(def, mod)) return { icon: def.work.icon, text: def.work.status };
  if (roomOfChar(id, mod) === `bed_${id}` && (mod >= 22 * 60 + 30 || mod < 6 * 60 + 30))
    return { icon: "😴", text: "Đang ngủ" };
  if (state.stats.full < 20) return { icon: "🍽️", text: "Đói bụng lắm rồi" };
  const mood = moodOf(state.stats);
  if (mood === "annoyed") return { icon: "😤", text: "Hơi khó chịu" };
  if (mood === "happy") return { icon: "😊", text: "Đang vui vẻ" };
  return def.homeStatus;
}

export function harmony(chars: Record<CharId, CharState>) {
  const list = Object.values(chars);
  const sum = list.reduce((a, c) => a + c.stats.love * 0.6 + c.stats.comfort * 0.4, 0);
  return Math.round(sum / list.length);
}

/** Stat drift for one clock tick; characters keep changing while away. */
export function tickStats(id: CharId, stats: Stats, mod: number): Stats {
  const def = CHARACTERS[id];
  const away = isAway(def, mod);
  let { comfort, full } = stats;
  full -= 0.7;
  if (away) {
    comfort -= 0.35;
    // Lunch and dinner at work.
    if (mod === 12 * 60 || mod === 18 * 60 + 30) full += 35;
  } else if (roomOfChar(id, mod) === `bed_${id}`) {
    comfort += 0.8;
  } else {
    comfort += comfort < 55 ? 0.3 : -0.1;
  }
  if (full < 20) comfort -= 0.5;
  return { comfort: clamp(comfort), full: clamp(full), love: stats.love };
}

/* ---------- Cooking ---------- */

export const COOK_ZONES = { goodFrom: 55, burntFrom: 75 } as const;

/** Where the timing marker stopped (0–100) decides how the dish turned out. */
export function judgeCooking(position: number): Doneness {
  if (position >= COOK_ZONES.burntFrom) return "burnt";
  if (position >= COOK_ZONES.goodFrom) return "good";
  return "raw";
}

export const DONENESS: Record<Doneness, { label: string; icon: string }> = {
  raw: { label: "Sống", icon: "🟦" },
  good: { label: "Chín ngon", icon: "🟩" },
  burnt: { label: "Cháy", icon: "🟥" },
};

export function matchRecipe(ingredients: string[], tool: Tool): Recipe | null {
  const key = [...ingredients].sort().join("+");
  return RECIPES.find((r) => r.tool === tool && [...r.ingredients].sort().join("+") === key) ?? null;
}

export interface FeedResult {
  full: number;
  comfort: number;
  love: number;
  mood: "happy" | "annoyed";
  line: string;
}

/** How a dish lands with one character: doneness first, then their taste. */
export function feedEffect(id: CharId, dish: Pick<Dish, "recipeId" | "doneness" | "source" | "spicy">): FeedResult {
  const def = CHARACTERS[id];
  let full = 0;
  let comfort = 0;
  let love = 0;
  if (dish.source === "ordered") {
    full = 30;
    comfort = 5;
    love = 3;
  } else if (dish.doneness === "good") {
    full = 35;
    comfort = 8;
    love = 6;
  } else if (dish.doneness === "raw") {
    full = 15;
    comfort = -8;
    love = -2;
  } else {
    full = 10;
    comfort = -12;
    love = -4;
  }
  const loved = dish.recipeId !== null && def.loves.includes(dish.recipeId);
  const hated =
    (dish.recipeId !== null && def.hates.includes(dish.recipeId)) || (dish.spicy && !def.likesSpicy);
  if (dish.source === "cooked" && dish.recipeId === null) {
    full = 8;
    comfort -= 10;
    love -= 2;
  } else if (hated) {
    comfort -= 8;
    love -= 3;
  } else if (loved) {
    comfort += 6;
    love += dish.doneness === "good" ? 6 : 1;
  }
  const mood = comfort > 0 && love > 0 ? "happy" : "annoyed";
  let line: string;
  if (mood === "happy") line = loved ? "Đúng món tủ luôn! Ngon lắm 😋" : "Ngon đấy, cảm ơn nhé.";
  else if (hated && dish.spicy) line = "Cay quá… không ăn nổi 🥵";
  else if (dish.doneness === "burnt") line = "Cái này… cháy đen rồi 😖";
  else if (dish.doneness === "raw") line = "Hình như còn sống thì phải 😰";
  else line = "Ừm… món này không hợp lắm.";
  return { full, comfort, love, mood, line };
}

/* ---------- Living-room furniture ---------- */

export const OBJECT_EFFECTS: Record<string, { icon: string; text: string; comfort: Record<CharId, number> }> = {
  sofa: {
    icon: "🛋️",
    text: "Cả nhà ngả lưng trên sofa",
    comfort: { rafayel: 6, mitsuya: 5, danheng: 5, zayne: 7 },
  },
  tv: {
    icon: "📺",
    text: "Bật tivi xem show giải trí",
    comfort: { rafayel: 8, mitsuya: 4, danheng: -4, zayne: 2 },
  },
  vase: {
    icon: "💐",
    text: "Cắm lại bình hoa cho tươi",
    comfort: { rafayel: 3, mitsuya: 6, danheng: 2, zayne: 6 },
  },
  piano: {
    icon: "🎹",
    text: "Đàn một khúc nhẹ nhàng",
    comfort: { rafayel: 7, mitsuya: 3, danheng: 8, zayne: 5 },
  },
};

/* ---------- Board game (cờ ca-rô 3×3) ---------- */

export type Cell = "X" | "O" | null;
const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

export function boardWinner(b: Cell[]): "X" | "O" | "draw" | null {
  for (const [a, c, d] of LINES) {
    const v = b[a];
    if (v && v === b[c] && v === b[d]) return v;
  }
  return b.every(Boolean) ? "draw" : null;
}

/** The character plays O. `roll` (0–1) below skill means they play the smart move. */
export function pickBoardMove(b: Cell[], skill: number, roll: number, pick: number): number {
  const empty = b.flatMap((v, i) => (v ? [] : [i]));
  const finishing = (mark: "X" | "O") =>
    empty.find((i) => {
      const next = [...b];
      next[i] = mark;
      return boardWinner(next) === mark;
    });
  if (roll < skill) {
    const win = finishing("O");
    if (win !== undefined) return win;
    const block = finishing("X");
    if (block !== undefined) return block;
    if (!b[4]) return 4;
  }
  return empty[Math.floor(pick * empty.length)] ?? empty[0] ?? -1;
}

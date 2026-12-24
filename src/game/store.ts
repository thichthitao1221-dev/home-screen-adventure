import { create } from "zustand";
import { CHARACTERS, CHAR_IDS } from "./data/characters";
import { FOODS, GIFTS, INGREDIENTS, money } from "./data/items";
import {
  OBJECT_EFFECTS,
  START_MINUTES,
  TICK_MINUTES,
  clamp,
  clock,
  feedEffect,
  roomOfChar,
  tickStats,
} from "./logic";
import type { CharId, CharState, ChatCard, ChatMessage, Dish, RoomId, Stats, Tx } from "./types";

type Screen = "home" | "phone";

interface Fx {
  id: number;
  text: string;
}

interface GameState {
  screen: Screen;
  room: RoomId;
  minutes: number;
  money: number;
  txs: Tx[];
  chars: Record<CharId, CharState>;
  inventory: Record<string, number>;
  gifts: Record<string, number>;
  dishes: Dish[];
  wardrobe: string[];
  chats: Record<CharId, ChatMessage[]>;
  unread: Record<CharId, number>;
  charSearches: Record<CharId, string[]>;
  mySearches: string[];
  notes: string[];
  liked: Record<string, boolean>;
  myComments: Record<string, string[]>;
  following: Record<CharId, boolean>;
  cooldowns: Record<string, number>;
  fx: Fx[];
  seq: number;

  setScreen: (s: Screen) => void;
  setRoom: (r: RoomId) => void;
  tick: () => void;
  pushFx: (text: string) => void;
  dropFx: (id: number) => void;
  useObject: (kind: string) => string;
  sleep: () => void;
  charAction: (id: CharId, kind: "talk" | "annoy") => string;
  giveGift: (id: CharId, giftId: string) => string;
  feed: (id: CharId, uid: number) => string;
  cook: (ingredients: string[], dish: Omit<Dish, "uid">) => void;
  buy: (itemId: string) => boolean;
  orderFood: (foodId: string) => boolean;
  addMessage: (id: CharId, from: "me" | "them", text: string, card?: ChatCard | null) => void;
  applyCard: (id: CharId, card: ChatCard) => void;
  markRead: (id: CharId) => void;
  nudge: (id: CharId, d: Partial<Stats>) => void;
  pushSearch: (id: CharId, q: string) => void;
  addMySearch: (q: string) => void;
  addNote: (text: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  toggleFollow: (id: CharId) => void;
  boardResult: (id: CharId, outcome: "win" | "lose" | "draw" | "declined") => void;
}

const initialChars = (): Record<CharId, CharState> => ({
  rafayel: { stats: { comfort: 62, full: 38, love: 32 }, flash: null },
  mitsuya: { stats: { comfort: 74, full: 66, love: 40 }, flash: null },
  danheng: { stats: { comfort: 58, full: 52, love: 22 }, flash: null },
  zayne: { stats: { comfort: 41, full: 30, love: 36 }, flash: null },
});

const firstChats = (): Record<CharId, ChatMessage[]> => {
  const out = {} as Record<CharId, ChatMessage[]>;
  CHAR_IDS.forEach((id, i) => {
    out[id] = [{ id: i + 1, from: "them", text: CHARACTERS[id].firstMessage, card: null, time: "19:1" + i }];
  });
  return out;
};

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

function bump(chars: Record<CharId, CharState>, id: CharId, d: Partial<Stats>, flash?: CharState["flash"]) {
  const c = chars[id];
  return {
    ...chars,
    [id]: {
      stats: {
        comfort: clamp(c.stats.comfort + (d.comfort ?? 0)),
        full: clamp(c.stats.full + (d.full ?? 0)),
        love: clamp(c.stats.love + (d.love ?? 0)),
      },
      flash: flash === undefined ? c.flash : flash,
    },
  };
}

export const useGame = create<GameState>()((set, get) => ({
  screen: "home",
  room: "living",
  minutes: START_MINUTES,
  money: 500000,
  txs: [{ id: 0, label: "Tiền tiêu vặt tháng 12", amount: 500000, time: "24/12 08:00" }],
  chars: initialChars(),
  inventory: { fish: 1, chili: 1, egg: 2, rice: 1, milk: 1 },
  gifts: { bouquet: 1 },
  dishes: [],
  wardrobe: [],
  chats: firstChats(),
  unread: { rafayel: 1, mitsuya: 1, danheng: 0, zayne: 1 },
  charSearches: {
    rafayel: CHARACTERS.rafayel.phone.searches,
    mitsuya: CHARACTERS.mitsuya.phone.searches,
    danheng: CHARACTERS.danheng.phone.searches,
    zayne: CHARACTERS.zayne.phone.searches,
  },
  mySearches: ["Rafayel thích ăn gì"],
  notes: ["Nấu món tủ cho từng người 🍳", "Mua quà sinh nhật cho Mitsuya", "Zayne về lúc 20:30"],
  liked: {},
  myComments: {},
  following: { rafayel: false, mitsuya: true, danheng: false, zayne: false },
  cooldowns: {},
  fx: [],
  seq: 100,

  setScreen: (screen) => set({ screen }),
  setRoom: (room) => set({ room }),

  tick: () =>
    set((s) => {
      const minutes = s.minutes + TICK_MINUTES;
      const mod = minutes % 1440;
      const chars = { ...s.chars };
      for (const id of CHAR_IDS) {
        const c = chars[id];
        chars[id] = {
          stats: tickStats(id, c.stats, mod),
          flash: c.flash && c.flash.until > minutes ? c.flash : null,
        };
      }
      return { minutes, chars };
    }),

  pushFx: (text) => {
    const id = get().seq + 1;
    set((s) => ({ seq: id, fx: [...s.fx.slice(-3), { id, text }] }));
  },
  dropFx: (id) => set((s) => ({ fx: s.fx.filter((f) => f.id !== id) })),

  useObject: (kind) => {
    const s = get();
    const effect = OBJECT_EFFECTS[kind];
    if (!effect) return "";
    const until = s.cooldowns[kind] ?? 0;
    if (until > s.minutes) return "Vừa dùng xong, đợi một lát nhé ⏳";
    const mod = s.minutes % 1440;
    const present = CHAR_IDS.filter((id) => roomOfChar(id, mod) === s.room);
    let chars = s.chars;
    const parts: string[] = [];
    for (const id of present) {
      const d = effect.comfort[id];
      chars = bump(chars, id, { comfort: d });
      parts.push(`${CHARACTERS[id].name} ${signed(d)}`);
    }
    set({ chars, cooldowns: { ...s.cooldowns, [kind]: s.minutes + 60 } });
    get().pushFx(
      parts.length ? `${effect.icon} Thoải mái: ${parts.join(" · ")}` : `${effect.icon} Không có ai trong phòng`,
    );
    return `${effect.icon} ${effect.text}`;
  },

  sleep: () => {
    const s = get();
    const mod = s.minutes % 1440;
    const wake = 7 * 60;
    const skip = mod < wake ? wake - mod : 1440 - mod + wake;
    let chars = s.chars;
    let minutes = s.minutes;
    for (let i = 0; i < skip / TICK_MINUTES; i++) {
      minutes += TICK_MINUTES;
      const next = { ...chars };
      for (const id of CHAR_IDS) next[id] = { stats: tickStats(id, chars[id].stats, minutes % 1440), flash: null };
      chars = next;
    }
    set({ chars, minutes });
    get().pushFx("😴 Ngủ một giấc tới 07:00 sáng");
  },

  charAction: (id, kind) => {
    const s = get();
    const def = CHARACTERS[id];
    const roll = s.seq + s.minutes;
    if (kind === "talk") {
      const key = `talk_${id}`;
      if ((s.cooldowns[key] ?? 0) > s.minutes) return "Mình vừa nói chuyện xong mà…";
      set({
        chars: bump(s.chars, id, { love: 2, comfort: 2 }),
        cooldowns: { ...s.cooldowns, [key]: s.minutes + 30 },
      });
      get().pushFx(`💬 ${def.name}: Thiện cảm +2 · Thoải mái +2`);
      return def.talkLines[roll % def.talkLines.length] ?? "…";
    }
    set({
      chars: bump(s.chars, id, def.annoy, {
        icon: def.annoy.love > 0 ? "😏" : "😤",
        text: def.annoy.love > 0 ? "Bị trêu mà khoái" : "Vừa bị làm phiền",
        until: s.minutes + 60,
      }),
    });
    get().pushFx(`😈 ${def.name}: Thoải mái ${signed(def.annoy.comfort)} · Thiện cảm ${signed(def.annoy.love)}`);
    get().pushSearch(id, def.annoy.love > 0 ? "bị trêu mà thấy vui là sao" : "bạn cùng nhà hay làm phiền phải làm sao");
    return def.annoy.lines[roll % def.annoy.lines.length] ?? "…";
  },

  giveGift: (id, giftId) => {
    const s = get();
    const gift = GIFTS.find((g) => g.id === giftId);
    if (!gift || (s.gifts[giftId] ?? 0) < 1) return "";
    const def = CHARACTERS[id];
    const fav = def.favGift === giftId;
    const love = fav ? 10 : giftId === "bouquet" ? 5 : 3;
    set({
      gifts: { ...s.gifts, [giftId]: (s.gifts[giftId] ?? 0) - 1 },
      chars: bump(s.chars, id, { love, comfort: 4 }, {
        icon: "🎁",
        text: fav ? "Mê món quà vừa nhận" : "Vừa được tặng quà",
        until: s.minutes + 120,
      }),
    });
    get().pushFx(`🎁 ${def.name}: Thiện cảm +${love} · Thoải mái +4`);
    get().pushSearch(id, `${gift.name.toLowerCase()} đáp lễ thế nào cho phải`);
    const [you, i] = id === "danheng" ? ["cô", "tôi"] : ["em", "anh"];
    return fav ? `Sao ${you} biết ${i} thích cái này? 💕` : "Cảm ơn nhé, quý lắm.";
  },

  feed: (id, uid) => {
    const s = get();
    const dish = s.dishes.find((d) => d.uid === uid);
    if (!dish) return "";
    const def = CHARACTERS[id];
    const r = feedEffect(id, dish);
    set({
      dishes: s.dishes.filter((d) => d.uid !== uid),
      chars: bump(s.chars, id, r, {
        icon: r.mood === "happy" ? "😋" : "😖",
        text: r.mood === "happy" ? "Vui vẻ sau bữa ngon" : "Khó chịu vì món ăn",
        until: s.minutes + 120,
      }),
    });
    get().pushFx(
      `${dish.icon} ${def.name}: No ${signed(r.full)} · Thoải mái ${signed(r.comfort)} · Thiện cảm ${signed(r.love)}`,
    );
    get().pushSearch(
      id,
      r.mood === "happy" ? `cách nấu ${dish.name.toLowerCase()} để nấu lại cho người ta` : `lỡ ăn ${dish.name.toLowerCase()} ${dish.doneness === "burnt" ? "bị cháy" : dish.doneness === "raw" ? "còn sống" : "không hợp"} có sao không`,
    );
    return r.line;
  },

  cook: (ingredients, dish) =>
    set((s) => {
      const inventory = { ...s.inventory };
      for (const i of ingredients) inventory[i] = Math.max(0, (inventory[i] ?? 0) - 1);
      const uid = s.seq + 1;
      return { inventory, seq: uid, dishes: [...s.dishes, { ...dish, uid }] };
    }),

  buy: (itemId) => {
    const s = get();
    const ing = INGREDIENTS.find((i) => i.id === itemId);
    const gift = GIFTS.find((g) => g.id === itemId);
    const item = ing ?? gift;
    if (!item) return false;
    if (s.money < item.price) {
      get().pushFx("💸 Không đủ tiền rồi");
      return false;
    }
    const id = s.seq + 1;
    const { date, time } = clock(s.minutes);
    set({
      seq: id,
      money: s.money - item.price,
      txs: [{ id, label: `Mua ${item.name}`, amount: -item.price, time: `${date} ${time}` }, ...s.txs],
      ...(ing
        ? { inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] ?? 0) + 1 } }
        : { gifts: { ...s.gifts, [itemId]: (s.gifts[itemId] ?? 0) + 1 } }),
    });
    get().pushFx(ing ? `${item.icon} Đã cất ${item.name} vào tủ lạnh` : `${item.icon} Đã mua ${item.name}`);
    return true;
  },

  orderFood: (foodId) => {
    const s = get();
    const food = FOODS.find((f) => f.id === foodId);
    if (!food) return false;
    if (s.money < food.price) {
      get().pushFx("💸 Không đủ tiền rồi");
      return false;
    }
    const id = s.seq + 1;
    const { date, time } = clock(s.minutes);
    set({
      seq: id,
      money: s.money - food.price,
      txs: [{ id, label: `Đặt ${food.name}`, amount: -food.price, time: `${date} ${time}` }, ...s.txs],
      dishes: [
        ...s.dishes,
        { uid: id, name: food.name, icon: food.icon, source: "ordered", recipeId: null, doneness: "good", spicy: food.spicy },
      ],
    });
    get().pushFx(`🛵 ${food.name} đã giao tới bàn bếp`);
    return true;
  },

  addMessage: (id, from, text, card = null) =>
    set((s) => {
      const mid = s.seq + 1;
      const msg: ChatMessage = { id: mid, from, text, card, time: clock(s.minutes).time };
      return { seq: mid, chats: { ...s.chats, [id]: [...s.chats[id], msg] } };
    }),

  applyCard: (id, card) => {
    const s = get();
    const def = CHARACTERS[id];
    const tid = s.seq + 1;
    const { date, time } = clock(s.minutes);
    if (card.type === "transfer") {
      set({
        seq: tid,
        money: s.money + card.amount,
        txs: [{ id: tid, label: `${def.name} chuyển tiền`, amount: card.amount, time: `${date} ${time}` }, ...s.txs],
      });
      get().pushFx(`💸 Nhận ${money(card.amount)} từ ${def.name}`);
    } else if (card.type === "food") {
      set({
        seq: tid,
        dishes: [
          ...s.dishes,
          { uid: tid, name: card.item, icon: "🍱", source: "ordered", recipeId: null, doneness: "good", spicy: false },
        ],
      });
      get().pushFx(`🛵 ${def.name} đặt ${card.item} cho bạn`);
    } else {
      set({ wardrobe: [...s.wardrobe, `${card.item} (từ ${def.name})`] });
      get().pushFx(`👗 ${def.name} tặng bạn ${card.item}`);
    }
  },

  nudge: (id, d) => set((s) => ({ chars: bump(s.chars, id, d) })),
  markRead: (id) => set((s) => ({ unread: { ...s.unread, [id]: 0 } })),

  pushSearch: (id, q) =>
    set((s) => ({
      charSearches: { ...s.charSearches, [id]: [q, ...s.charSearches[id].filter((x) => x !== q)].slice(0, 12) },
    })),

  addMySearch: (q) => set((s) => ({ mySearches: [q, ...s.mySearches.filter((x) => x !== q)].slice(0, 8) })),
  addNote: (text) => set((s) => ({ notes: [text, ...s.notes] })),
  toggleLike: (postId) => set((s) => ({ liked: { ...s.liked, [postId]: !s.liked[postId] } })),
  addComment: (postId, text) =>
    set((s) => ({ myComments: { ...s.myComments, [postId]: [...(s.myComments[postId] ?? []), text] } })),
  toggleFollow: (id) => set((s) => ({ following: { ...s.following, [id]: !s.following[id] } })),

  boardResult: (id, outcome) => {
    const s = get();
    const def = CHARACTERS[id];
    const d =
      outcome === "declined"
        ? { love: 0, comfort: -1 }
        : outcome === "win"
          ? { love: 3, comfort: 3 }
          : outcome === "lose"
            ? { love: 4, comfort: 6 }
            : { love: 3, comfort: 4 };
    set({ chars: bump(s.chars, id, d) });
    if (outcome !== "declined") {
      get().pushFx(`🎲 ${def.name}: Thiện cảm +${d.love} · Thoải mái +${d.comfort}`);
      get().pushSearch(id, outcome === "win" ? "mẹo thắng cờ ca-rô 3x3" : "chơi cờ với người mình thích nên nhường không");
    }
  },
}));

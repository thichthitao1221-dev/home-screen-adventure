import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/shared/Modal";
import { Avatar } from "@/components/shared/bits";
import { localBoardDecision } from "@/game/ai";
import { CHARACTERS } from "@/game/data/characters";
import { GIFTS, INGREDIENTS, RECIPES, TOOLS } from "@/game/data/items";
import {
  COOK_ZONES,
  DONENESS,
  boardWinner,
  judgeCooking,
  matchRecipe,
  pickBoardMove,
  type Cell,
} from "@/game/logic";
import { useGame } from "@/game/store";
import type { CharId, Dish, Doneness, Tool } from "@/game/types";
import { cn } from "@/lib/utils";

const ing = (id: string) => INGREDIENTS.find((i) => i.id === id);

export function FridgeModal({ onClose }: { onClose: () => void }) {
  const inventory = useGame((s) => s.inventory);
  const setScreen = useGame((s) => s.setScreen);
  const have = INGREDIENTS.filter((i) => (inventory[i.id] ?? 0) > 0);
  return (
    <Modal title="🧊 Tủ lạnh" onClose={onClose}>
      {have.length ? (
        <div className="grid grid-cols-4 gap-2">
          {have.map((i) => (
            <div key={i.id} className="bg-secondary relative flex flex-col items-center rounded-2xl p-2">
              <span className="text-3xl">{i.icon}</span>
              <span className="w-full truncate text-center text-[10px]">{i.name}</span>
              <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 grid size-5 place-items-center rounded-full text-[10px] font-bold">
                {inventory[i.id]}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground py-6 text-center text-sm">Tủ lạnh trống trơn 🥲</p>
      )}
      <button
        onClick={() => setScreen("phone")}
        className="bg-primary text-primary-foreground font-display mt-4 w-full rounded-2xl py-2.5 text-sm font-bold active:scale-95"
      >
        📱 Mua thêm ở Shop
      </button>
    </Modal>
  );
}

export function RecipeModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="📜 Công thức" onClose={onClose}>
      <ul className="flex flex-col gap-2">
        {RECIPES.map((r) => (
          <li key={r.id} className="bg-accent text-accent-foreground flex items-center gap-1.5 rounded-2xl px-3 py-2">
            {r.ingredients.map((id) => (
              <span key={id} className="text-2xl" title={ing(id)?.name}>
                {ing(id)?.icon}
              </span>
            ))}
            <span className="font-bold">+</span>
            <span className="text-2xl" title={TOOLS[r.tool].name}>
              {TOOLS[r.tool].icon}
            </span>
            <span className="font-bold">=</span>
            <span className="text-2xl">{r.icon}</span>
            <span className="font-display min-w-0 flex-1 truncate text-right text-sm font-bold">{r.name}</span>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-3 text-center text-[11px]">🍲 Nồi · 📻 Lò vi sóng</p>
    </Modal>
  );
}

export function CookingModal({ onClose }: { onClose: () => void }) {
  const inventory = useGame((s) => s.inventory);
  const cook = useGame((s) => s.cook);
  const pushFx = useGame((s) => s.pushFx);
  const [tool, setTool] = useState<Tool>("pot");
  const [pot, setPot] = useState<string[]>([]);
  const [phase, setPhase] = useState<"prep" | "timing" | "done">("prep");
  const [pos, setPos] = useState(0);
  const [result, setResult] = useState<{ dish: Omit<Dish, "uid">; doneness: Doneness } | null>(null);
  const posRef = useRef(0);

  const left = (id: string) => (inventory[id] ?? 0) - pot.filter((p) => p === id).length;

  const finish = (at: number) => {
    const doneness = judgeCooking(at);
    const recipe = matchRecipe(pot, tool);
    const dish: Omit<Dish, "uid"> = {
      name: recipe ? recipe.name : "Món lạ",
      icon: recipe ? recipe.icon : "🤢",
      source: "cooked",
      recipeId: recipe ? recipe.id : null,
      doneness,
      spicy: recipe ? recipe.spicy : pot.includes("chili"),
    };
    cook(pot, dish);
    setResult({ dish, doneness });
    setPhase("done");
    pushFx(`${dish.icon} ${dish.name} – ${DONENESS[doneness].label} đã vào khay`);
  };

  useEffect(() => {
    if (phase !== "timing") return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      posRef.current = Math.min(100, posRef.current + ((now - last) / 1000) * 30);
      last = now;
      setPos(posRef.current);
      if (posRef.current >= 100) finish(100);
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // finish reads the pot chosen before the timer started
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <Modal title="🔥 Nấu ăn" onClose={onClose}>
      {phase === "prep" && (
        <>
          <div className="mb-3 grid grid-cols-2 gap-2">
            {(Object.keys(TOOLS) as Tool[]).map((t) => (
              <button
                key={t}
                aria-pressed={tool === t}
                onClick={() => setTool(t)}
                className={cn(
                  "font-display rounded-2xl border-2 py-2 text-sm font-bold",
                  tool === t ? "border-primary bg-primary/20" : "bg-secondary border-transparent",
                )}
              >
                {TOOLS[t].icon} {TOOLS[t].name}
              </button>
            ))}
          </div>
          <div className="bg-ink/60 border-border relative mx-auto flex h-28 w-44 items-center justify-center gap-1 rounded-b-[3rem] rounded-t-xl border-4">
            {pot.length === 0 && <span className="text-muted-foreground text-xs">Chạm nguyên liệu để bỏ vào</span>}
            {pot.map((id, i) => (
              <button
                key={`${id}${i}`}
                aria-label={`Lấy ${ing(id)?.name} ra`}
                onClick={() => setPot(pot.filter((_, j) => j !== i))}
                className="animate-pop text-4xl active:scale-90"
              >
                {ing(id)?.icon}
              </button>
            ))}
            <span className="absolute -top-5 text-2xl">{TOOLS[tool].icon}</span>
          </div>
          <div className="mt-3 flex min-h-16 flex-wrap justify-center gap-2">
            {INGREDIENTS.filter((i) => left(i.id) > 0).map((i) => (
              <button
                key={i.id}
                aria-label={`Bỏ ${i.name} vào`}
                disabled={pot.length >= 3}
                onClick={() => setPot([...pot, i.id])}
                className="bg-secondary relative grid size-14 place-items-center rounded-2xl text-3xl active:scale-90 disabled:opacity-40"
              >
                {i.icon}
                <span className="bg-accent text-accent-foreground absolute -top-1 -right-1 grid size-5 place-items-center rounded-full text-[10px] font-bold">
                  {left(i.id)}
                </span>
              </button>
            ))}
            {INGREDIENTS.every((i) => (inventory[i.id] ?? 0) < 1) && (
              <p className="text-muted-foreground text-sm">Hết nguyên liệu – mua ở Shop nhé</p>
            )}
          </div>
          <button
            disabled={pot.length === 0}
            onClick={() => {
              posRef.current = 0;
              setPos(0);
              setPhase("timing");
            }}
            className="bg-primary text-primary-foreground font-display mt-3 w-full rounded-2xl py-3 text-base font-extrabold active:scale-95 disabled:opacity-40"
          >
            🔥 Nấu
          </button>
        </>
      )}

      {phase === "timing" && (
        <div className="py-2 text-center">
          <div className="mb-4 text-6xl">{TOOLS[tool].icon}</div>
          <div className="relative h-9 overflow-hidden rounded-full">
            <div className="flex h-full">
              <div className="bg-cook-raw h-full" style={{ width: `${COOK_ZONES.goodFrom}%` }} />
              <div
                className="bg-cook-good h-full"
                style={{ width: `${COOK_ZONES.burntFrom - COOK_ZONES.goodFrom}%` }}
              />
              <div className="bg-cook-burnt h-full flex-1" />
            </div>
            <div
              className="bg-foreground border-ink absolute top-0 h-full w-2 -translate-x-1/2 rounded-full border"
              style={{ left: `${pos}%` }}
            />
          </div>
          <div className="mt-1 flex text-[11px] font-bold">
            <span style={{ width: `${COOK_ZONES.goodFrom}%` }}>🟦 Sống</span>
            <span style={{ width: `${COOK_ZONES.burntFrom - COOK_ZONES.goodFrom}%` }}>🟩 Ngon</span>
            <span className="flex-1">🟥 Cháy</span>
          </div>
          <button
            onClick={() => finish(posRef.current)}
            className="bg-accent text-accent-foreground font-display mt-5 w-full rounded-2xl py-4 text-lg font-extrabold active:scale-95"
          >
            ✋ Tắt bếp!
          </button>
        </div>
      )}

      {phase === "done" && result && (
        <div className="py-2 text-center">
          <div className="animate-pop text-7xl">{result.dish.icon}</div>
          <p className="font-display mt-2 text-xl font-extrabold">{result.dish.name}</p>
          <p
            className={cn(
              "font-display mx-auto mt-1 inline-block rounded-full px-4 py-1 text-sm font-bold text-ink",
              result.doneness === "good" ? "bg-cook-good" : result.doneness === "raw" ? "bg-cook-raw" : "bg-cook-burnt",
            )}
          >
            {DONENESS[result.doneness].icon} {DONENESS[result.doneness].label}
          </p>
          <p className="text-muted-foreground mt-3 text-xs">Lại gần ai đó → 🎁 Tặng đồ để mời ăn</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setPot([]);
                setResult(null);
                setPhase("prep");
              }}
              className="bg-secondary font-display rounded-2xl py-2.5 text-sm font-bold active:scale-95"
            >
              Nấu tiếp
            </button>
            <button
              onClick={onClose}
              className="bg-primary text-primary-foreground font-display rounded-2xl py-2.5 text-sm font-bold active:scale-95"
            >
              Xong
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function DishChip({ dish }: { dish: Dish }) {
  return (
    <>
      <span className="text-3xl">{dish.icon}</span>
      <span className="w-full truncate text-center text-[10px] font-semibold">{dish.name}</span>
      <span className="text-[9px]">
        {dish.source === "ordered" ? "🛵 Đặt về" : `${DONENESS[dish.doneness].icon} ${DONENESS[dish.doneness].label}`}
      </span>
    </>
  );
}

export function TrayModal({ onClose }: { onClose: () => void }) {
  const dishes = useGame((s) => s.dishes);
  return (
    <Modal title="🍱 Khay đồ ăn" onClose={onClose}>
      {dishes.length ? (
        <div className="grid grid-cols-3 gap-2">
          {dishes.map((d) => (
            <div key={d.uid} className="bg-secondary flex flex-col items-center rounded-2xl p-2">
              <DishChip dish={d} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground py-6 text-center text-sm">Chưa có món nào. Nấu hoặc đặt đồ ăn nhé!</p>
      )}
    </Modal>
  );
}

export function GiveModal({ id, onClose, onGiven }: { id: CharId; onClose: () => void; onGiven: (line: string) => void }) {
  const dishes = useGame((s) => s.dishes);
  const gifts = useGame((s) => s.gifts);
  const feed = useGame((s) => s.feed);
  const giveGift = useGame((s) => s.giveGift);
  const def = CHARACTERS[id];
  const myGifts = GIFTS.filter((g) => (gifts[g.id] ?? 0) > 0);
  return (
    <Modal title={`🎁 Tặng ${def.name}`} onClose={onClose} variant="sheet">
      <h3 className="font-display mb-1.5 text-sm font-bold">🍽️ Món ăn</h3>
      {dishes.length ? (
        <div className="grid grid-cols-3 gap-2">
          {dishes.map((d) => (
            <button
              key={d.uid}
              aria-label={`Mời ${def.name} ăn ${d.name}`}
              onClick={() => onGiven(feed(id, d.uid))}
              className="bg-secondary flex flex-col items-center rounded-2xl p-2 active:scale-95"
            >
              <DishChip dish={d} />
            </button>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-xs">Chưa có món – vào bếp nấu hoặc đặt đồ ăn.</p>
      )}
      <h3 className="font-display mt-4 mb-1.5 text-sm font-bold">💝 Quà</h3>
      {myGifts.length ? (
        <div className="grid grid-cols-3 gap-2">
          {myGifts.map((g) => (
            <button
              key={g.id}
              aria-label={`Tặng ${g.name}`}
              onClick={() => onGiven(giveGift(id, g.id))}
              className="bg-secondary flex flex-col items-center rounded-2xl p-2 active:scale-95"
            >
              <span className="text-3xl">{g.icon}</span>
              <span className="w-full truncate text-center text-[10px] font-semibold">{g.name}</span>
              <span className="text-[9px]">×{gifts[g.id]}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-xs">Chưa có quà – mua ở Shop trên điện thoại.</p>
      )}
    </Modal>
  );
}

type Decide = (id: CharId) => Promise<boolean>;

export function BoardGameModal({ id, onClose, decide }: { id: CharId; onClose: () => void; decide?: Decide }) {
  const def = CHARACTERS[id];
  const boardResult = useGame((s) => s.boardResult);
  const [phase, setPhase] = useState<"asking" | "declined" | "play" | "over">("asking");
  const [board, setBoard] = useState<Cell[]>(() => Array<Cell>(9).fill(null));
  const [thinking, setThinking] = useState(false);
  const [outcome, setOutcome] = useState<"win" | "lose" | "draw" | null>(null);

  useEffect(() => {
    let alive = true;
    const local = () => localBoardDecision(useGame.getState().chars[id].stats);
    (decide ? decide(id).catch(local) : Promise.resolve(local())).then((yes) => {
      if (!alive) return;
      if (yes) setPhase("play");
      else {
        setPhase("declined");
        boardResult(id, "declined");
      }
    });
    return () => {
      alive = false;
    };
  }, [id, decide, boardResult]);

  const settle = (b: Cell[]) => {
    const w = boardWinner(b);
    if (!w) return false;
    const o = w === "X" ? "win" : w === "O" ? "lose" : "draw";
    setOutcome(o);
    setPhase("over");
    boardResult(id, o);
    return true;
  };

  const play = (i: number) => {
    if (phase !== "play" || thinking || board[i]) return;
    const next = [...board];
    next[i] = "X";
    setBoard(next);
    if (settle(next)) return;
    setThinking(true);
    setTimeout(() => {
      const after = [...next];
      const move = pickBoardMove(after, def.boardSkill, Math.random(), Math.random());
      if (move >= 0) after[move] = "O";
      setBoard(after);
      setThinking(false);
      settle(after);
    }, 550);
  };

  const you = id === "danheng" ? "cô" : "em";
  return (
    <Modal title={`🎲 Cờ ca-rô với ${def.name}`} onClose={onClose}>
      <div className="mb-3 flex items-center gap-3">
        <Avatar id={id} size="md" />
        <p className="bg-secondary min-w-0 flex-1 rounded-2xl rounded-tl-sm px-3 py-2 text-sm">
          {phase === "asking" && "Để xem nào… 🤔"}
          {phase === "declined" && `Giờ thì không. Để lúc khác nhé, ${you}.`}
          {phase === "play" && (thinking ? "Hmm…" : `Được. ${you[0]?.toUpperCase()}${you.slice(1)} đi trước đi.`)}
          {phase === "over" &&
            (outcome === "win" ? "…Thua rồi. Ván nữa!" : outcome === "lose" ? "Thắng rồi nhé 😌" : "Hoà. Cũng khá đấy.")}
        </p>
      </div>
      {(phase === "play" || phase === "over") && (
        <div className="mx-auto grid w-56 grid-cols-3 gap-2">
          {board.map((c, i) => (
            <button
              key={i}
              aria-label={`Ô ${i + 1}${c ? `: ${c}` : ""}`}
              onClick={() => play(i)}
              className={cn(
                "bg-secondary font-display grid aspect-square place-items-center rounded-2xl text-4xl font-extrabold active:scale-95",
                c === "X" ? "text-primary" : def.tone.text,
              )}
            >
              {c === "X" ? "✕" : c === "O" ? "◯" : ""}
            </button>
          ))}
        </div>
      )}
      {(phase === "over" || phase === "declined") && (
        <button
          onClick={onClose}
          className="bg-primary text-primary-foreground font-display mt-4 w-full rounded-2xl py-2.5 text-sm font-bold active:scale-95"
        >
          Xong
        </button>
      )}
    </Modal>
  );
}

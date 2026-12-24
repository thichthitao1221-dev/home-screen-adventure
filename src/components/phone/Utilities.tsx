import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/shared/bits";
import { CHARACTERS, CHAR_IDS } from "@/game/data/characters";
import { GIFTS, INGREDIENTS, RECIPES, TOOLS, money } from "@/game/data/items";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AppFrame } from "./AppFrame";

export function WalletApp({ onBack }: { onBack: () => void }) {
  const cash = useGame((s) => s.money);
  const txs = useGame((s) => s.txs);
  const wardrobe = useGame((s) => s.wardrobe);
  return (
    <AppFrame title="💰 Ví tiền" onBack={onBack}>
      <div className="rounded-3xl p-5 shadow-(--shadow-pop)" style={{ backgroundImage: "var(--gradient-primary)" }}>
        <p className="text-primary-foreground text-xs font-bold opacity-80">Số dư</p>
        <p className="font-display text-primary-foreground text-4xl font-extrabold tabular-nums">{money(cash)}</p>
      </div>
      {wardrobe.length > 0 && (
        <>
          <h2 className="font-display mt-4 mb-1.5 text-sm font-bold">👗 Đồ được tặng</h2>
          <ul className="flex flex-wrap gap-1.5">
            {wardrobe.map((w, i) => (
              <li key={i} className="bg-accent text-accent-foreground rounded-full px-2.5 py-1 text-[11px] font-semibold">
                {w}
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 className="font-display mt-4 mb-1.5 text-sm font-bold">Giao dịch</h2>
      <ul className="flex flex-col gap-1.5">
        {txs.map((t) => (
          <li key={t.id} className="bg-card flex items-center gap-2 rounded-2xl px-3 py-2.5">
            <span className="text-xl">{t.amount > 0 ? "📥" : "📤"}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{t.label}</span>
              <span className="text-muted-foreground block text-[10px]">{t.time}</span>
            </span>
            <span className={cn("shrink-0 text-sm font-bold tabular-nums", t.amount > 0 ? "text-stat-comfort" : "text-stat-love")}>
              {t.amount > 0 ? "+" : ""}
              {money(t.amount)}
            </span>
          </li>
        ))}
      </ul>
    </AppFrame>
  );
}

export function NotesApp({ onBack }: { onBack: () => void }) {
  const notes = useGame((s) => s.notes);
  const addNote = useGame((s) => s.addNote);
  const [text, setText] = useState("");
  return (
    <AppFrame title="📝 Ghi chú" onBack={onBack}>
      <form
        className="mb-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          addNote(text.trim());
          setText("");
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={80}
          aria-label="Ghi chú mới"
          placeholder="Ghi chú mới…"
          className="bg-card placeholder:text-muted-foreground min-w-0 flex-1 rounded-full px-4 py-2.5 text-sm outline-hidden"
        />
        <button type="submit" aria-label="Thêm ghi chú" className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-full">
          <Plus className="size-5" />
        </button>
      </form>
      <ul className="grid grid-cols-2 gap-2">
        {notes.map((n, i) => (
          <li
            key={`${n}${i}`}
            className={cn(
              "text-ink min-h-20 rounded-2xl p-3 text-sm font-semibold",
              ["bg-accent", "bg-stat-comfort", "bg-char-mitsuya", "bg-stat-love"][i % 4],
            )}
          >
            {n}
          </li>
        ))}
      </ul>
    </AppFrame>
  );
}

const ing = (id: string) => INGREDIENTS.find((i) => i.id === id);
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export function SearchApp({ onBack }: { onBack: () => void }) {
  const history = useGame((s) => s.mySearches);
  const addMySearch = useGame((s) => s.addMySearch);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const people = q ? CHAR_IDS.filter((id) => q.includes(CHARACTERS[id].name.toLowerCase())) : [];
  const recipes = q
    ? RECIPES.filter(
        (r) => q.includes(r.name.toLowerCase()) || r.ingredients.some((i) => q.includes((ing(i)?.name ?? "").toLowerCase())),
      )
    : [];
  const run = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setDraft(t);
    setQuery(t);
    addMySearch(t);
  };
  return (
    <AppFrame title="🔍 Tìm kiếm" onBack={onBack}>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(draft);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={60}
          aria-label="Từ khoá"
          placeholder="Tên nhân vật, món ăn…"
          className="bg-card placeholder:text-muted-foreground min-w-0 flex-1 rounded-full px-4 py-2.5 text-sm outline-hidden"
        />
        <button type="submit" aria-label="Tìm" className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-full">
          <Search className="size-4" />
        </button>
      </form>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {history.map((h) => (
          <button key={h} onClick={() => run(h)} className="bg-secondary rounded-full px-2.5 py-1 text-[11px] font-semibold">
            🕘 {h}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {people.map((id) => {
          const d = CHARACTERS[id];
          const loves = d.loves.map((r) => RECIPES.find((x) => x.id === r)).filter(Boolean);
          const gift = GIFTS.find((g) => g.id === d.favGift);
          return (
            <article key={id} className="bg-card flex gap-3 rounded-2xl p-3">
              <Avatar id={id} />
              <div className="min-w-0 flex-1 text-xs">
                <strong className={cn("font-display block text-sm font-extrabold", d.tone.text)}>
                  {d.name} · {d.job}
                </strong>
                <p>😋 Món tủ: {loves.map((r) => `${r?.icon} ${r?.name}`).join(", ")}</p>
                <p>{d.likesSpicy ? "🌶️ Ăn cay tốt" : "🚫🌶️ Không ăn được cay"}</p>
                <p>
                  🎁 Thích: {gift?.icon} {gift?.name}
                </p>
                <p>
                  {d.work.icon} {d.work.label}: {hhmm(d.work.from)}–{hhmm(d.work.to)}
                </p>
              </div>
            </article>
          );
        })}
        {recipes.map((r) => (
          <article key={r.id} className="bg-card flex items-center gap-2 rounded-2xl p-3">
            <span className="text-3xl">{r.icon}</span>
            <div className="min-w-0 flex-1 text-xs">
              <strong className="font-display block text-sm font-extrabold">{r.name}</strong>
              {r.ingredients.map((i) => `${ing(i)?.icon} ${ing(i)?.name}`).join(" + ")} + {TOOLS[r.tool].icon} {TOOLS[r.tool].name}
            </div>
          </article>
        ))}
        {query && people.length + recipes.length === 0 && (
          <p className="text-muted-foreground py-6 text-center text-sm">
            Không thấy gì cho «{query}». Thử tên nhân vật hoặc món ăn nhé.
          </p>
        )}
      </div>
    </AppFrame>
  );
}

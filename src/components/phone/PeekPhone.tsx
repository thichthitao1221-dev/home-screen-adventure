import { NotebookPen, Search, UtensilsCrossed, Wallet } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/shared/Modal";
import { CHARACTERS } from "@/game/data/characters";
import { money } from "@/game/data/items";
import { clock } from "@/game/logic";
import { useGame } from "@/game/store";
import type { CharId } from "@/game/types";
import { cn } from "@/lib/utils";
import { StatusBar } from "./PhoneOS";

type Peek = "wallet" | "notes" | "food" | "search";
const PEEK_APPS = [
  { id: "wallet", name: "Ví tiền", icon: Wallet },
  { id: "notes", name: "Ghi chú", icon: NotebookPen },
  { id: "food", name: "Đặt đồ ăn", icon: UtensilsCrossed },
  { id: "search", name: "Tìm kiếm", icon: Search },
] as const;

/** Someone else's phone: own wallpaper, battery and icon theme. */
export function PeekPhone({ id, onClose }: { id: CharId; onClose: () => void }) {
  const def = CHARACTERS[id];
  const [app, setApp] = useState<Peek | null>(null);
  const minutes = useGame((s) => s.minutes);
  const searches = useGame((s) => s.charSearches[id]);
  const { time } = clock(minutes);
  const p = def.phone;

  return (
    <div
      role="dialog"
      aria-label={`Điện thoại của ${def.name}`}
      className="animate-pop absolute inset-0 z-30 flex flex-col"
      style={{ backgroundImage: p.wallpaper }}
    >
      <StatusBar time={time} battery={p.battery} />
      <div className="mt-6 flex flex-col items-center gap-2">
        <img src={def.avatar} alt="" className={cn("size-24 border-4 object-cover shadow-(--shadow-pop)", p.iconShape, def.tone.border)} />
        <p className="font-display text-xl font-extrabold">Điện thoại của {def.name}</p>
        <p className="glass rounded-full px-3 py-0.5 text-[11px] font-semibold">👀 Đang xem trộm… suỵt!</p>
      </div>
      <nav aria-label={`Ứng dụng của ${def.name}`} className="mt-8 grid grid-cols-4 gap-3 px-5">
        {PEEK_APPS.map((a) => (
          <button key={a.id} onClick={() => setApp(a.id)} className="flex flex-col items-center gap-1.5 active:scale-90">
            <span className={cn("text-ink grid size-14 place-items-center shadow-(--shadow-pop)", p.iconShape, def.tone.bg)}>
              <a.icon className="size-7" />
            </span>
            <span className="text-[11px] font-semibold">{a.name}</span>
          </button>
        ))}
      </nav>
      <button
        onClick={onClose}
        className="glass font-display mx-auto mt-auto mb-8 rounded-full px-6 py-2.5 text-sm font-bold active:scale-95"
      >
        🤫 Trả lại máy
      </button>

      {app === "wallet" && (
        <Modal title={`💰 Ví của ${def.name}`} onClose={() => setApp(null)} variant="sheet">
          <p className="font-display text-money text-3xl font-extrabold">{money(p.wallet.balance)}</p>
          <ul className="mt-3 flex flex-col gap-1.5">
            {p.wallet.tx.map((t) => (
              <li key={t.label} className="bg-secondary flex items-center gap-2 rounded-xl px-3 py-2 text-xs">
                <span className="min-w-0 flex-1 truncate">{t.label}</span>
                <span className={cn("shrink-0 font-bold", t.amount > 0 ? "text-stat-comfort" : "text-stat-love")}>
                  {t.amount > 0 ? "+" : ""}
                  {money(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {app === "notes" && (
        <Modal title={`📝 Ghi chú của ${def.name}`} onClose={() => setApp(null)} variant="sheet">
          <ul className="flex flex-col gap-2">
            {p.notes.map((n) => (
              <li key={n} className="bg-accent text-accent-foreground rounded-xl px-3 py-2 text-sm font-medium">
                {n}
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {app === "food" && (
        <Modal title={`🛵 Đơn đồ ăn của ${def.name}`} onClose={() => setApp(null)} variant="sheet">
          <ul className="flex flex-col gap-2">
            {p.foodOrders.map((f) => (
              <li key={f.name} className="bg-secondary flex items-center gap-3 rounded-xl px-3 py-2">
                <span className="text-3xl">{f.icon}</span>
                <span className="min-w-0">
                  <strong className="block truncate text-sm">{f.name}</strong>
                  <span className="text-muted-foreground block truncate text-xs">{f.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {app === "search" && (
        <Modal title={`🔍 Lịch sử tìm kiếm`} onClose={() => setApp(null)} variant="sheet">
          <ul className="flex flex-col gap-1.5">
            {searches.map((q, i) => (
              <li key={q} className="bg-secondary flex items-center gap-2 rounded-xl px-3 py-2 text-sm">
                <Search className="text-muted-foreground size-3.5 shrink-0" />
                <span className="min-w-0 flex-1">{q}</span>
                {i === 0 && <span className="bg-primary text-primary-foreground shrink-0 rounded-full px-1.5 text-[9px] font-bold">MỚI</span>}
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  );
}

import { useState } from "react";
import { Modal } from "@/components/shared/Modal";
import { FOODS, GIFTS, INGREDIENTS, money } from "@/game/data/items";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AppFrame } from "./AppFrame";

interface Item {
  id: string;
  name: string;
  icon: string;
  price: number;
  desc: string;
}

function Balance() {
  const cash = useGame((s) => s.money);
  return (
    <span className="bg-secondary text-money shrink-0 rounded-full px-3 py-1 text-xs font-bold tabular-nums">
      {money(cash)}
    </span>
  );
}

function Tile({ item, count, onOpen }: { item: Item; count?: number; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      aria-label={`${item.name}, ${money(item.price)}`}
      className="bg-card relative flex flex-col items-center gap-0.5 rounded-2xl p-2.5 active:scale-95"
    >
      <span className="bg-secondary grid aspect-square w-full place-items-center rounded-xl text-5xl">{item.icon}</span>
      <span className="font-display w-full truncate text-center text-xs font-bold">{item.name}</span>
      <span className="text-money text-[11px] font-bold">{money(item.price)}</span>
      {count ? (
        <span className="bg-primary text-primary-foreground absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full text-[10px] font-bold">
          {count}
        </span>
      ) : null}
    </button>
  );
}

function BuyPopup({ item, verb, note, onBuy, onClose }: { item: Item; verb: string; note: string; onBuy: () => void; onClose: () => void }) {
  const cash = useGame((s) => s.money);
  const short = cash < item.price;
  return (
    <Modal title={item.name} onClose={onClose}>
      <div className="text-center">
        <div className="bg-secondary mx-auto grid size-28 place-items-center rounded-3xl text-7xl">{item.icon}</div>
        <p className="mt-3 text-sm">{item.desc}</p>
        <p className="text-muted-foreground mt-1 text-[11px]">{note}</p>
        <p className="font-display text-money mt-2 text-2xl font-extrabold">{money(item.price)}</p>
        <button
          onClick={onBuy}
          disabled={short}
          className="bg-primary text-primary-foreground font-display mt-3 w-full rounded-2xl py-3 text-base font-extrabold active:scale-95 disabled:opacity-40"
        >
          {short ? "Không đủ tiền" : verb}
        </button>
      </div>
    </Modal>
  );
}

export function ShopApp({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<"ing" | "gift">("ing");
  const [open, setOpen] = useState<Item | null>(null);
  const inventory = useGame((s) => s.inventory);
  const gifts = useGame((s) => s.gifts);
  const buy = useGame((s) => s.buy);
  const list: Item[] = tab === "ing" ? INGREDIENTS : GIFTS;
  return (
    <AppFrame title="🛍️ Mua sắm" onBack={onBack} right={<Balance />}>
      <div role="tablist" className="bg-card mb-3 grid grid-cols-2 rounded-2xl p-1">
        {(["ing", "gift"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn("font-display rounded-xl py-1.5 text-sm font-bold", tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
          >
            {t === "ing" ? "🥬 Nguyên liệu" : "🎁 Quà tặng"}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {list.map((i) => (
          <Tile key={i.id} item={i} count={(tab === "ing" ? inventory[i.id] : gifts[i.id]) ?? 0} onOpen={() => setOpen(i)} />
        ))}
      </div>
      {open && (
        <BuyPopup
          item={open}
          verb="Mua"
          note={tab === "ing" ? "🧊 Tự động cất vào Tủ lạnh ở Nhà" : "🎁 Lại gần ai đó ở Nhà để tặng"}
          onBuy={() => {
            buy(open.id);
            setOpen(null);
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </AppFrame>
  );
}

export function FoodApp({ onBack }: { onBack: () => void }) {
  const [open, setOpen] = useState<Item | null>(null);
  const orderFood = useGame((s) => s.orderFood);
  return (
    <AppFrame title="🛵 Đặt đồ ăn" onBack={onBack} right={<Balance />}>
      <div className="grid grid-cols-2 gap-2.5">
        {FOODS.map((f) => (
          <Tile key={f.id} item={f} onOpen={() => setOpen(f)} />
        ))}
      </div>
      {open && (
        <BuyPopup
          item={open}
          verb="Đặt"
          note="🍱 Giao tới Khay đồ ăn trong bếp"
          onBuy={() => {
            orderFood(open.id);
            setOpen(null);
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </AppFrame>
  );
}

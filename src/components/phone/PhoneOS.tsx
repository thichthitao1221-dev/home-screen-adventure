import { BatteryMedium, Camera, MessageCircle, NotebookPen, Search, ShoppingBag, Signal, UtensilsCrossed, Wallet, Wifi } from "lucide-react";
import { useState, type ComponentType } from "react";
import { clock } from "@/game/logic";
import { useGame } from "@/game/store";
import type { CharId, ChatReply } from "@/game/types";
import { cn } from "@/lib/utils";
import { Messages } from "./Messages";
import { Social } from "./Social";
import { FoodApp, ShopApp } from "./Stores";
import { NotesApp, SearchApp, WalletApp } from "./Utilities";

export type AppId = "messages" | "social" | "food" | "shop" | "wallet" | "notes" | "search";
export type AskReply = (id: CharId, text: string) => Promise<ChatReply>;

export const APPS: { id: AppId; name: string; icon: ComponentType<{ className?: string }>; tint: string }[] = [
  { id: "messages", name: "Tin nhắn", icon: MessageCircle, tint: "bg-stat-comfort" },
  { id: "social", name: "Mạng xã hội", icon: Camera, tint: "bg-stat-love" },
  { id: "food", name: "Đặt đồ ăn", icon: UtensilsCrossed, tint: "bg-stat-full" },
  { id: "shop", name: "Mua sắm", icon: ShoppingBag, tint: "bg-char-rafayel" },
  { id: "wallet", name: "Ví tiền", icon: Wallet, tint: "bg-money" },
  { id: "notes", name: "Ghi chú", icon: NotebookPen, tint: "bg-accent" },
  { id: "search", name: "Tìm kiếm", icon: Search, tint: "bg-char-zayne" },
];

export function StatusBar({ time, battery }: { time: string; battery: number }) {
  return (
    <div className="flex items-center justify-between px-5 pt-2.5 text-xs font-bold">
      <span className="tabular-nums">{time}</span>
      <span className="flex items-center gap-1.5">
        <Signal className="size-3.5" />
        <Wifi className="size-3.5" />
        <span className="tabular-nums">{battery}%</span>
        <BatteryMedium className="size-4" />
      </span>
    </div>
  );
}

export function PhoneOS({ ask }: { ask?: AskReply }) {
  const [app, setApp] = useState<AppId | null>(null);
  const minutes = useGame((s) => s.minutes);
  const unread = useGame((s) => s.unread);
  const { time, date } = clock(minutes);
  const badge = Object.values(unread).reduce((a, b) => a + b, 0);
  const back = () => setApp(null);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ backgroundImage: "var(--wall-me)" }}>
      <StatusBar time={time} battery={82} />
      <div className="font-display mt-8 text-center">
        <p className="text-6xl leading-none font-extrabold tabular-nums">{time}</p>
        <p className="text-sm font-semibold opacity-80">Ngày {date}</p>
      </div>
      <nav aria-label="Ứng dụng" className="mt-10 grid grid-cols-4 gap-x-3 gap-y-5 px-5">
        {APPS.map((a) => (
          <button key={a.id} onClick={() => setApp(a.id)} className="flex flex-col items-center gap-1.5 active:scale-90">
            <span className={cn("text-ink relative grid size-14 place-items-center rounded-2xl shadow-(--shadow-pop)", a.tint)}>
              <a.icon className="size-7" />
              {a.id === "messages" && badge > 0 && (
                <span className="bg-destructive text-destructive-foreground absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-[10px] font-bold">
                  {badge}
                </span>
              )}
            </span>
            <span className="text-[11px] font-semibold">{a.name}</span>
          </button>
        ))}
      </nav>

      {app === "messages" && <Messages onBack={back} {...(ask ? { ask } : {})} />}
      {app === "social" && <Social onBack={back} />}
      {app === "food" && <FoodApp onBack={back} />}
      {app === "shop" && <ShopApp onBack={back} />}
      {app === "wallet" && <WalletApp onBack={back} />}
      {app === "notes" && <NotesApp onBack={back} />}
      {app === "search" && <SearchApp onBack={back} />}
    </div>
  );
}

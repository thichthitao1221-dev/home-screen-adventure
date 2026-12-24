import { Menu } from "lucide-react";
import { roomName } from "@/game/data/characters";
import { clock, harmony, weatherOf } from "@/game/logic";
import { useGame } from "@/game/store";

export function Hud({ onMenu }: { onMenu: () => void }) {
  const minutes = useGame((s) => s.minutes);
  const chars = useGame((s) => s.chars);
  const room = useGame((s) => s.room);
  const { date, time } = clock(minutes);
  const weather = weatherOf(minutes);
  return (
    <header className="absolute inset-x-0 top-0 z-20 p-2.5">
      <div className="glass font-display flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold shadow-(--shadow-pop)">
        <span aria-label="Ngày" className="tabular-nums">📅 {date}</span>
        <span role="img" aria-label={`Thời tiết: ${weather.label}`} className="text-base">
          {weather.icon}
        </span>
        <span aria-label="Giờ" className="text-accent tabular-nums">{time}</span>
        <span aria-label="Độ hòa hợp chung" className="text-stat-love ml-auto tabular-nums">
          💕 {harmony(chars)}%
        </span>
        <button
          type="button"
          aria-label="Mở menu"
          onClick={onMenu}
          className="bg-primary text-primary-foreground grid size-9 shrink-0 place-items-center rounded-xl active:scale-90"
        >
          <Menu className="size-5" />
        </button>
      </div>
      <div className="glass font-display mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold">
        {roomName(room)}
      </div>
    </header>
  );
}

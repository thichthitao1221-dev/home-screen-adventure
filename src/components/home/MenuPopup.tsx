import { useState } from "react";
import { Modal } from "@/components/shared/Modal";
import { Avatar, StatBar } from "@/components/shared/bits";
import { CHARACTERS, CHAR_IDS, ROOMS } from "@/game/data/characters";
import { isAway, locationLabel, roomOfChar, statusOf } from "@/game/logic";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";

export function MenuPopup({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"rooms" | "status">("rooms");
  const minutes = useGame((s) => s.minutes);
  const chars = useGame((s) => s.chars);
  const room = useGame((s) => s.room);
  const setRoom = useGame((s) => s.setRoom);
  const mod = minutes % 1440;

  return (
    <Modal title="Menu" onClose={onClose}>
      <div role="tablist" className="bg-ink/50 mb-3 grid grid-cols-2 rounded-2xl p-1">
        {(["rooms", "status"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              "font-display rounded-xl py-2 text-sm font-bold transition-colors",
              tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {t === "rooms" ? "🚪 Phòng" : "💗 Trạng thái"}
          </button>
        ))}
      </div>

      {tab === "rooms" ? (
        <div className="grid grid-cols-2 gap-2.5">
          {ROOMS.map((r) => {
            const inside = CHAR_IDS.filter((id) => roomOfChar(id, mod) === r.id);
            return (
              <button
                key={r.id}
                onClick={() => {
                  setRoom(r.id);
                  onClose();
                }}
                className={cn(
                  "bg-secondary flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left active:scale-95",
                  room === r.id ? "border-primary" : "border-transparent",
                  r.id === "living" && "col-span-2",
                )}
              >
                <span className="text-2xl">{r.icon}</span>
                <span className="font-display text-sm font-bold">{r.name}</span>
                <span className="flex h-6 items-center gap-1">
                  {inside.length ? (
                    inside.map((id) => <Avatar key={id} id={id} size="xs" />)
                  ) : (
                    <span className="text-muted-foreground text-[11px]">Trống</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {CHAR_IDS.map((id) => {
            const def = CHARACTERS[id];
            const st = chars[id];
            const status = statusOf(id, st, minutes);
            const away = isAway(def, mod);
            return (
              <article key={id} className="bg-secondary flex gap-3 rounded-2xl p-3">
                <div className="flex w-[72px] shrink-0 flex-col items-center gap-1">
                  <Avatar id={id} size="lg" className={away ? "opacity-70 grayscale-[35%]" : ""} />
                  <strong className={cn("font-display text-sm leading-tight font-extrabold", def.tone.text)}>
                    {def.name}
                  </strong>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-bold",
                        away ? "bg-accent text-accent-foreground" : "bg-stat-comfort text-ink",
                      )}
                    >
                      {locationLabel(id, mod)}
                    </span>
                  </div>
                  <p className="text-muted-foreground truncate text-xs">
                    {status.icon} {status.text}
                  </p>
                  <StatBar kind="comfort" value={st.stats.comfort} />
                  <StatBar kind="full" value={st.stats.full} />
                  <StatBar kind="love" value={st.stats.love} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

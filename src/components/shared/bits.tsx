import { useEffect } from "react";
import { CHARACTERS } from "@/game/data/characters";
import { useGame } from "@/game/store";
import type { CharId } from "@/game/types";
import { cn } from "@/lib/utils";

export function Avatar({ id, size = "md", className }: { id: CharId; size?: "xs" | "sm" | "md" | "lg" | "xl"; className?: string }) {
  const def = CHARACTERS[id];
  const sizes = { xs: "size-6", sm: "size-9", md: "size-12", lg: "size-16", xl: "size-24" };
  return (
    <img
      src={def.avatar}
      alt={def.name}
      draggable={false}
      className={cn("shrink-0 rounded-full border-2 object-cover", def.tone.border, sizes[size], className)}
    />
  );
}

const BAR = {
  comfort: { label: "Thoải mái", icon: "🛋️", fill: "bg-stat-comfort" },
  full: { label: "No", icon: "🍚", fill: "bg-stat-full" },
  love: { label: "Thiện cảm", icon: "💕", fill: "bg-stat-love" },
} as const;

export function StatBar({ kind, value }: { kind: keyof typeof BAR; value: number }) {
  const b = BAR[kind];
  const v = Math.round(value);
  return (
    <div className="flex items-center gap-1.5 text-[11px]">
      <span className="w-[74px] shrink-0 truncate font-medium">
        {b.icon} {b.label}
      </span>
      <div
        role="progressbar"
        aria-label={b.label}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        className="bg-ink/60 h-2.5 min-w-0 flex-1 overflow-hidden rounded-full"
      >
        <div className={cn("h-full rounded-full transition-all duration-500", b.fill)} style={{ width: `${v}%` }} />
      </div>
      <span className="w-6 shrink-0 text-right font-bold tabular-nums">{v}</span>
    </div>
  );
}

/** Floating "+5 💕" style feedback pills. */
export function FxLayer() {
  const fx = useGame((s) => s.fx);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-16 z-50 flex flex-col items-center gap-1.5 px-4" aria-live="polite">
      {fx.map((f) => (
        <FxPill key={f.id} id={f.id} text={f.text} />
      ))}
    </div>
  );
}

function FxPill({ id, text }: { id: number; text: string }) {
  const dropFx = useGame((s) => s.dropFx);
  useEffect(() => {
    const t = setTimeout(() => dropFx(id), 2400);
    return () => clearTimeout(t);
  }, [id, dropFx]);
  return (
    <div className="glass animate-float-up max-w-full rounded-full px-3.5 py-1.5 text-center text-xs font-semibold shadow-(--shadow-pop)">
      {text}
    </div>
  );
}

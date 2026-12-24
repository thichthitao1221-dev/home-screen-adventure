import { Home, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { Hud } from "@/components/home/Hud";
import { MenuPopup } from "@/components/home/MenuPopup";
import { RoomScene } from "@/components/home/RoomScene";
import { PhoneOS, type AskReply } from "@/components/phone/PhoneOS";
import { FxLayer } from "@/components/shared/bits";
import { useGame } from "@/game/store";
import type { CharId } from "@/game/types";
import { cn } from "@/lib/utils";

interface Props {
  ask?: AskReply;
  decideBoard?: (id: CharId) => Promise<boolean>;
}

export function GameShell({ ask, decideBoard }: Props) {
  const screen = useGame((s) => s.screen);
  const setScreen = useGame((s) => s.setScreen);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const t = setInterval(() => useGame.getState().tick(), 3000);
    return () => clearInterval(t);
  }, []);

  const tabs = [
    { id: "home", label: "Nhà", icon: Home },
    { id: "phone", label: "Điện thoại", icon: Smartphone },
  ] as const;

  return (
    <div className="bg-frame flex h-dvh w-full justify-center overflow-hidden">
      <main className="bg-background relative flex h-dvh w-full max-w-[430px] flex-col overflow-hidden">
        <h1 className="sr-only">Nhà Chung – game hẹn hò và đời sống</h1>
        <div className="relative min-h-0 flex-1">
          {screen === "home" ? (
            <>
              <RoomScene {...(decideBoard ? { decideBoard } : {})} />
              <Hud onMenu={() => setMenu(true)} />
              {menu && <MenuPopup onClose={() => setMenu(false)} />}
            </>
          ) : (
            <PhoneOS {...(ask ? { ask } : {})} />
          )}
          <FxLayer />
        </div>
        <nav aria-label="Điều hướng chính" className="bg-card border-border grid shrink-0 grid-cols-2 gap-2.5 border-t p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          {tabs.map((t) => (
            <button
              key={t.id}
              aria-current={screen === t.id ? "page" : undefined}
              onClick={() => setScreen(t.id)}
              className={cn(
                "font-display flex items-center justify-center gap-2 rounded-2xl py-3 text-base font-extrabold transition-all active:scale-95",
                screen === t.id
                  ? "bg-primary text-primary-foreground shadow-(--shadow-glow)"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              <t.icon className="size-5" />
              {t.label}
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
}

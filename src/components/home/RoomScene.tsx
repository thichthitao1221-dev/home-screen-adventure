import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Avatar, StatBar } from "@/components/shared/bits";
import { CHARACTERS, CHAR_IDS } from "@/game/data/characters";
import { clamp, clock, roomOfChar } from "@/game/logic";
import { PLAYER_SPRITE, W, WALL, drawChibi, drawObject, drawRoom, getScene, ownerOf, type SceneObj } from "@/game/scene";
import { useGame } from "@/game/store";
import type { CharId } from "@/game/types";
import { cn } from "@/lib/utils";
import { BoardGameModal, CookingModal, FridgeModal, GiveModal, RecipeModal, TrayModal } from "./HomeModals";

type ActorId = "me" | CharId;
interface Actor {
  id: ActorId;
  x: number;
  y: number;
  tx: number;
  ty: number;
  dir: number;
  moving: boolean;
  wanderAt: number;
}
type Pending = { kind: "char"; id: CharId } | { kind: "obj"; obj: SceneObj } | null;
type ModalState =
  | null
  | { k: "fridge" | "recipe" | "cook" | "tray" }
  | { k: "give"; id: CharId }
  | { k: "board"; id: CharId };

const SPOTS: Record<CharId, [number, number]> = {
  rafayel: [36, 150],
  mitsuya: [80, 172],
  danheng: [116, 168],
  zayne: [56, 186],
};
const isSleepTime = (mod: number) => mod >= 22 * 60 + 30 || mod < 6 * 60 + 30;

export function RoomScene({ decideBoard }: { decideBoard?: (id: CharId) => Promise<boolean> }) {
  const room = useGame((s) => s.room);
  const minutes = useGame((s) => s.minutes);
  const chars = useGame((s) => s.chars);
  const { mod, night } = clock(minutes);
  const present = CHAR_IDS.filter((id) => roomOfChar(id, mod) === room);
  const presentKey = present.join(",");
  const asleep = isSleepTime(mod) && room.startsWith("bed_");
  const scene = useMemo(() => getScene(room), [room]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const actors = useRef<Actor[]>([{ id: "me", x: 72, y: 196, tx: 72, ty: 196, dir: 1, moving: false, wanderAt: 0 }]);
  const tags = useRef<Record<string, HTMLDivElement | null>>({});
  const pending = useRef<Pending>(null);
  const live = useRef({ night, asleep, menu: null as CharId | null });
  const arrive = useRef<(p: Pending) => void>(() => {});

  const [menu, setMenu] = useState<CharId | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [bubbles, setBubbles] = useState<Record<string, string>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  live.current = { night, asleep, menu };

  const say = useCallback((who: ActorId, text: string) => {
    if (!text) return;
    setBubbles((b) => ({ ...b, [who]: text }));
    clearTimeout(timers.current[who]);
    timers.current[who] = setTimeout(() => setBubbles((b) => ({ ...b, [who]: "" })), 3200);
  }, []);

  // Keep the cast of the room in sync with the clock; entering a room puts the player by the door.
  const lastRoom = useRef(room);
  useEffect(() => {
    const me = actors.current.find((a) => a.id === "me");
    const changed = lastRoom.current !== room;
    lastRoom.current = room;
    if (changed) {
      if (me) Object.assign(me, { x: 72, y: 196, tx: 72, ty: 196, moving: false });
      pending.current = null;
    }
    const ids = presentKey ? (presentKey.split(",") as CharId[]) : [];
    const next: Actor[] = me ? [me] : [];
    for (const id of ids) {
      const old = changed ? undefined : actors.current.find((a) => a.id === id);
      if (old) next.push(old);
      else {
        const [x, y] = asleep ? [26, 110] : SPOTS[id];
        next.push({ id, x, y, tx: x, ty: y, dir: 1, moving: false, wanderAt: 0 });
      }
    }
    actors.current = next;
    setMenu((m) => (m && !changed && ids.includes(m) ? m : null));
  }, [presentKey, room, asleep]);

  arrive.current = (p) => {
    if (!p) return;
    if (p.kind === "char") {
      if (live.current.asleep) say(p.id, "💤 Zzz…");
      else setMenu(p.id);
      return;
    }
    const st = useGame.getState();
    const owner = ownerOf(room);
    switch (p.obj.kind) {
      case "fridge":
        return setModal({ k: "fridge" });
      case "recipe":
        return setModal({ k: "recipe" });
      case "stove":
        return setModal({ k: "cook" });
      case "table":
        return setModal({ k: "tray" });
      case "bed":
        if (owner === "me") {
          st.sleep();
          return say("me", "😴 Ngủ ngon quá!");
        }
        return say("me", "Giường người ta mà… 😳");
      case "desk":
        return say("me", owner === "me" ? "📔 Viết vài dòng nhật ký" : "Bàn gọn gàng ghê.");
      default:
        if (p.obj.id === "special") {
          if (owner === "me" || owner === null)
            return say("me", st.wardrobe.length ? `👗 ${st.wardrobe.length} món đồ được tặng` : "👗 Tủ đồ còn trống");
          return say("me", `🔍 ${CHARACTERS[owner].roomSecret}`);
        }
        return say("me", st.useObject(p.obj.kind));
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !wrap || !ctx) return;
    let H = 256;
    const resize = () => {
      const b = wrap.getBoundingClientRect();
      if (!b.width) return;
      H = clamp(Math.round((W * b.height) / b.width), 210, 330);
      canvas.width = W;
      canvas.height = H;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;
    let last = performance.now();
    const place = (key: string, x: number, y: number) => {
      const el = tags.current[key];
      if (!el) return;
      el.style.left = `${(x / W) * 100}%`;
      el.style.top = `${(y / H) * 100}%`;
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { night: isNight, asleep: sleeping, menu: frozen } = live.current;
      for (const a of actors.current) {
        const npc = a.id !== "me";
        if (npc && !sleeping && a.id !== frozen && now > a.wanderAt) {
          const [sx, sy] = SPOTS[a.id as CharId];
          a.tx = clamp(sx + (Math.random() - 0.5) * 44, 10, W - 10);
          a.ty = clamp(sy + (Math.random() - 0.5) * 30, WALL + 34, H - 8);
          a.wanderAt = now + 3500 + Math.random() * 5000;
        }
        if (npc && (a.id === frozen || sleeping)) {
          a.tx = a.x;
          a.ty = a.y;
        }
        const dx = a.tx - a.x;
        const dy = a.ty - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1) {
          const sp = (npc ? 14 : 62) * dt;
          a.x += (dx / dist) * Math.min(sp, dist);
          a.y += (dy / dist) * Math.min(sp, dist);
          if (Math.abs(dx) > 0.5) a.dir = dx > 0 ? 1 : -1;
          a.moving = true;
        } else {
          if (a.moving && a.id === "me" && pending.current) {
            const p = pending.current;
            pending.current = null;
            arrive.current(p);
          }
          a.moving = false;
        }
      }

      drawRoom(ctx, scene, H);
      const flat = scene.objects.filter((ob) => ob.kind === "rug" || ob.y + ob.h <= WALL);
      for (const ob of flat) drawObject(ctx, ob, now, isNight);
      const solid = scene.objects
        .filter((ob) => !flat.includes(ob))
        .map((ob) => ({ z: ob.y + ob.h, draw: () => drawObject(ctx, ob, now, isNight) }));
      const people = actors.current.map((a) => ({
        z: a.y,
        draw: () =>
          drawChibi(
            ctx,
            a.x,
            a.y,
            a.id === "me" ? PLAYER_SPRITE : CHARACTERS[a.id].sprite,
            now,
            a.moving,
            a.dir,
            a.id !== "me" && sleeping,
          ),
      }));
      [...solid, ...people].sort((p, q) => p.z - q.z).forEach((d) => d.draw());

      for (const a of actors.current) place(a.id, a.x, a.y - 24);
      for (const ob of scene.objects) if (ob.tappable) place(`o_${ob.id}`, ob.x + ob.w / 2, ob.y - 1);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [scene]);

  const onTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const me = actors.current.find((a) => a.id === "me");
    if (!canvas || !me) return;
    const b = canvas.getBoundingClientRect();
    const H = canvas.height;
    const lx = ((e.clientX - b.left) / b.width) * W;
    const ly = ((e.clientY - b.top) / b.height) * H;
    setMenu(null);
    const hit = actors.current.find((a) => a.id !== "me" && Math.abs(lx - a.x) < 10 && ly > a.y - 26 && ly < a.y + 5);
    if (hit) {
      me.tx = clamp(hit.x + (me.x < hit.x ? -13 : 13), 8, W - 8);
      me.ty = hit.y + 1;
      hit.wanderAt = performance.now() + 6000;
      hit.tx = hit.x;
      hit.ty = hit.y;
      pending.current = { kind: "char", id: hit.id as CharId };
    } else {
      const ob = [...scene.objects]
        .reverse()
        .find((x) => x.tappable && lx > x.x - 3 && lx < x.x + x.w + 3 && ly > x.y - 8 && ly < x.y + x.h + 3);
      if (ob) {
        me.tx = clamp(ob.x + ob.w / 2, 10, W - 10);
        me.ty = clamp(Math.max(ob.y + ob.h + 7, WALL + 30), WALL + 30, H - 6);
        pending.current = { kind: "obj", obj: ob };
      } else {
        me.tx = clamp(lx, 8, W - 8);
        me.ty = clamp(ly, WALL + 26, H - 6);
        pending.current = null;
      }
    }
    // Already standing there: fire straight away.
    if (pending.current && Math.hypot(me.tx - me.x, me.ty - me.y) <= 1) {
      const p = pending.current;
      pending.current = null;
      arrive.current(p);
    }
  };

  const menuDef = menu ? CHARACTERS[menu] : null;
  const act = (kind: "talk" | "annoy") => {
    if (!menu) return;
    say(menu, useGame.getState().charAction(menu, kind));
  };

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas
        ref={canvasRef}
        onPointerDown={onTap}
        aria-label="Căn phòng – chạm để di chuyển"
        className="pixelated block size-full touch-none"
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {scene.objects
          .filter((ob) => ob.tappable)
          .map((ob) => (
            <div
              key={ob.id}
              ref={(el) => {
                tags.current[`o_${ob.id}`] = el;
              }}
              className="bg-ink/70 text-foreground absolute -translate-x-1/2 -translate-y-full rounded-full px-1.5 py-px text-[9px] font-semibold whitespace-nowrap"
            >
              {ob.label}
            </div>
          ))}
        {(["me", ...present] as ActorId[]).map((id) => (
          <div
            key={id}
            ref={(el) => {
              tags.current[id] = el;
            }}
            className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center gap-0.5"
          >
            {bubbles[id] ? (
              <div className="bg-foreground text-ink animate-pop w-max max-w-[170px] rounded-2xl px-2.5 py-1.5 text-center text-[11px] leading-snug font-semibold shadow-(--shadow-pop)">
                {bubbles[id]}
              </div>
            ) : null}
            <span
              className={cn(
                "bg-ink/80 font-display rounded-full px-1.5 text-[10px] font-bold whitespace-nowrap",
                id === "me" ? "text-char-me" : CHARACTERS[id].tone.text,
              )}
            >
              {id === "me" ? "Tôi" : CHARACTERS[id].name}
            </span>
          </div>
        ))}
      </div>

      {present.length === 0 && room !== "kitchen" && room !== "bed_me" && (
        <p className="glass text-muted-foreground pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] whitespace-nowrap">
          Không có ai ở đây
        </p>
      )}

      {menu && menuDef && (
        <div className="glass animate-pop absolute inset-x-3 bottom-3 z-10 rounded-3xl p-3 shadow-(--shadow-pop)">
          <div className="mb-2 flex items-center gap-2.5">
            <Avatar id={menu} size="sm" />
            <div className="min-w-0 flex-1">
              <strong className={cn("font-display block text-sm font-extrabold", menuDef.tone.text)}>
                {menuDef.name}
              </strong>
              <StatBar kind="love" value={chars[menu].stats.love} />
            </div>
            <button
              aria-label="Đóng tương tác"
              onClick={() => setMenu(null)}
              className="bg-secondary grid size-7 shrink-0 place-items-center rounded-full"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: "😈", label: "Làm phiền", run: () => act("annoy") },
              { icon: "💬", label: "Nói chuyện", run: () => act("talk") },
              { icon: "🎁", label: "Tặng đồ", run: () => setModal({ k: "give", id: menu }) },
              { icon: "🎲", label: "Board game", run: () => setModal({ k: "board", id: menu }) },
            ].map((a) => (
              <button
                key={a.label}
                onClick={a.run}
                className="bg-secondary flex flex-col items-center gap-0.5 rounded-2xl py-2 active:scale-90"
              >
                <span className="text-2xl">{a.icon}</span>
                <span className="text-[10px] font-semibold">{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {modal?.k === "fridge" && <FridgeModal onClose={() => setModal(null)} />}
      {modal?.k === "recipe" && <RecipeModal onClose={() => setModal(null)} />}
      {modal?.k === "cook" && <CookingModal onClose={() => setModal(null)} />}
      {modal?.k === "tray" && <TrayModal onClose={() => setModal(null)} />}
      {modal?.k === "give" && (
        <GiveModal
          id={modal.id}
          onClose={() => setModal(null)}
          onGiven={(line) => {
            say(modal.id, line);
            setModal(null);
          }}
        />
      )}
      {modal?.k === "board" && (
        <BoardGameModal id={modal.id} onClose={() => setModal(null)} {...(decideBoard ? { decide: decideBoard } : {})} />
      )}
    </div>
  );
}

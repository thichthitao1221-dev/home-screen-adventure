import { EllipsisVertical, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/shared/bits";
import { localReply } from "@/game/ai";
import { CHARACTERS, CHAR_IDS } from "@/game/data/characters";
import { money } from "@/game/data/items";
import { locationLabel } from "@/game/logic";
import { useGame } from "@/game/store";
import type { CharId, ChatCard, ChatReply } from "@/game/types";
import { cn } from "@/lib/utils";
import { AppFrame } from "./AppFrame";
import { PeekPhone } from "./PeekPhone";
import type { AskReply } from "./PhoneOS";

export function Messages({ onBack, ask }: { onBack: () => void; ask?: AskReply }) {
  const [open, setOpen] = useState<CharId | null>(null);
  const chats = useGame((s) => s.chats);
  const unread = useGame((s) => s.unread);
  if (open) return <Chat id={open} onBack={() => setOpen(null)} {...(ask ? { ask } : {})} />;
  return (
    <AppFrame title="💬 Tin nhắn" onBack={onBack}>
      <ul className="flex flex-col gap-2">
        {CHAR_IDS.map((id) => {
          const def = CHARACTERS[id];
          const last = chats[id].at(-1);
          return (
            <li key={id}>
              <button
                onClick={() => setOpen(id)}
                className="bg-card flex w-full items-center gap-3 rounded-2xl p-3 text-left active:scale-[0.98]"
              >
                <Avatar id={id} />
                <span className="min-w-0 flex-1">
                  <strong className={cn("font-display block text-sm font-extrabold", def.tone.text)}>{def.name}</strong>
                  <span className="text-muted-foreground block truncate text-xs">
                    {last?.from === "me" ? "Bạn: " : ""}
                    {last?.text}
                  </span>
                </span>
                {unread[id] > 0 && (
                  <span className="bg-primary text-primary-foreground grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold">
                    {unread[id]}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </AppFrame>
  );
}

const CARD = {
  transfer: { icon: "💸", title: "Chuyển tiền", done: "Đã vào Ví của bạn" },
  food: { icon: "🛵", title: "Đặt đồ ăn cho bạn", done: "Đã giao tới Khay đồ ăn" },
  clothes: { icon: "👗", title: "Mua tặng quần áo", done: "Đã cất vào Tủ đồ" },
} as const;

function ActionCard({ card }: { card: ChatCard }) {
  const c = CARD[card.type];
  return (
    <div className="bg-accent text-accent-foreground mt-1.5 w-52 rounded-2xl p-3">
      <p className="text-[11px] font-bold uppercase opacity-70">
        {c.icon} {c.title}
      </p>
      <p className="font-display text-lg leading-tight font-extrabold">
        {card.type === "transfer" ? money(card.amount) : card.item}
      </p>
      <p className="mt-1 text-[11px] font-semibold">✓ {c.done}</p>
    </div>
  );
}

function Chat({ id, onBack, ask }: { id: CharId; onBack: () => void; ask?: AskReply }) {
  const def = CHARACTERS[id];
  const messages = useGame((s) => s.chats[id]);
  const minutes = useGame((s) => s.minutes);
  const addMessage = useGame((s) => s.addMessage);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [menu, setMenu] = useState(false);
  const [peek, setPeek] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    useGame.getState().markRead(id);
  }, [id]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length, typing]);

  const send = async () => {
    const text = draft.trim();
    if (!text || typing) return;
    addMessage(id, "me", text);
    setDraft("");
    setTyping(true);
    let reply: ChatReply;
    try {
      if (!ask) throw new Error("offline");
      reply = await ask(id, text);
    } catch {
      await new Promise((r) => setTimeout(r, 700));
      reply = localReply(id, text, Math.random());
    }
    const st = useGame.getState();
    st.addMessage(id, "them", reply.text, reply.card);
    if (reply.card) st.applyCard(id, reply.card);
    reply.searches.forEach((q) => st.pushSearch(id, q));
    st.nudge(id, { love: 1 });
    setTyping(false);
  };

  return (
    <AppFrame
      onBack={onBack}
      title={
        <>
          <Avatar id={id} size="sm" />
          <span className="min-w-0">
            <span className={cn("block truncate leading-tight", def.tone.text)}>{def.name}</span>
            <span className="text-muted-foreground block text-[10px] font-medium">
              {locationLabel(id, minutes % 1440)}
            </span>
          </span>
        </>
      }
      right={
        <div className="relative shrink-0">
          <button
            aria-label="Tuỳ chọn"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
            className="bg-secondary grid size-9 place-items-center rounded-full active:scale-90"
          >
            <EllipsisVertical className="size-5" />
          </button>
          {menu && (
            <div className="glass animate-pop absolute top-11 right-0 z-20 w-56 rounded-2xl p-1.5 shadow-(--shadow-pop)">
              <button
                onClick={() => {
                  setMenu(false);
                  setPeek(true);
                }}
                className="hover:bg-secondary w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold"
              >
                👀 Xem trộm điện thoại
              </button>
            </div>
          )}
        </div>
      }
      bodyClass="flex flex-col gap-2"
      footer={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="bg-card flex shrink-0 items-center gap-2 p-2"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={300}
            aria-label="Soạn tin nhắn"
            placeholder={`Nhắn cho ${def.name}…`}
            className="bg-secondary placeholder:text-muted-foreground min-w-0 flex-1 rounded-full px-4 py-2.5 text-sm outline-hidden"
          />
          <button
            type="submit"
            aria-label="Gửi"
            disabled={!draft.trim() || typing}
            className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-full active:scale-90 disabled:opacity-40"
          >
            <Send className="size-4" />
          </button>
        </form>
      }
    >
      {messages.map((m) => (
        <div key={m.id} className={cn("flex flex-col", m.from === "me" ? "items-end" : "items-start")}>
          <p
            className={cn(
              "max-w-[78%] rounded-2xl px-3.5 py-2 text-sm leading-snug",
              m.from === "me" ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-card rounded-bl-sm",
            )}
          >
            {m.text}
          </p>
          {m.card && <ActionCard card={m.card} />}
          <span className="text-muted-foreground mt-0.5 px-1 text-[9px]">{m.time}</span>
        </div>
      ))}
      {typing && (
        <p role="status" className="bg-card text-muted-foreground w-fit rounded-2xl rounded-bl-sm px-3.5 py-2 text-sm">
          {def.name} đang nhập…
        </p>
      )}
      <div ref={end} />
      {peek && <PeekPhone id={id} onClose={() => setPeek(false)} />}
    </AppFrame>
  );
}

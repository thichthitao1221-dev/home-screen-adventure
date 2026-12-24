import { Heart, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/shared/Modal";
import { Avatar } from "@/components/shared/bits";
import { CHARACTERS } from "@/game/data/characters";
import { POSTS, type Post } from "@/game/data/social";
import { useGame } from "@/game/store";
import type { CharId } from "@/game/types";
import { cn } from "@/lib/utils";
import { AppFrame } from "./AppFrame";

const compact = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(".", ",")}K` : `${n}`;

export function Social({ onBack }: { onBack: () => void }) {
  const [profile, setProfile] = useState<CharId | null>(null);
  const [comments, setComments] = useState<Post | null>(null);

  if (profile) return <Profile id={profile} onBack={() => setProfile(null)} />;
  return (
    <AppFrame title="📸 Bảng tin" onBack={onBack} bodyClass="p-0">
      {POSTS.map((p, i) => (
        <PostCard key={p.id} post={p} eager={i === 0} onProfile={setProfile} onComments={() => setComments(p)} />
      ))}
      {comments && <CommentSheet post={comments} onClose={() => setComments(null)} />}
    </AppFrame>
  );
}

function PostCard({ post, eager, onProfile, onComments }: { post: Post; eager: boolean; onProfile: (id: CharId) => void; onComments: () => void }) {
  const def = CHARACTERS[post.author];
  const liked = useGame((s) => !!s.liked[post.id]);
  const mine = useGame((s) => s.myComments[post.id]?.length ?? 0);
  const toggleLike = useGame((s) => s.toggleLike);
  return (
    <article className="border-border border-b pb-2">
      <button onClick={() => onProfile(post.author)} className="flex w-full items-center gap-2 px-3 py-2 text-left">
        <Avatar id={post.author} size="sm" />
        <strong className={cn("font-display text-sm font-bold", def.tone.text)}>{def.ig.handle}</strong>
      </button>
      <img
        src={post.image}
        alt={post.alt}
        width={640}
        height={640}
        loading={eager ? "eager" : "lazy"}
        onDoubleClick={() => !liked && toggleLike(post.id)}
        className="aspect-square w-full object-cover"
      />
      <div className="flex items-center gap-1 px-2 pt-2">
        <button
          aria-label={liked ? "Bỏ tim" : "Thả tim"}
          aria-pressed={liked}
          onClick={() => toggleLike(post.id)}
          className="grid size-10 place-items-center active:scale-125"
        >
          <Heart className={cn("size-6 transition-colors", liked && "fill-stat-love text-stat-love")} />
        </button>
        <button aria-label="Bình luận" onClick={onComments} className="grid size-10 place-items-center active:scale-110">
          <MessageCircle className="size-6" />
        </button>
        <span className="ml-auto pr-2 text-xs font-bold tabular-nums">
          ❤️ {compact(post.likes + (liked ? 1 : 0))} · 💬 {post.comments.length + mine}
        </span>
      </div>
      <p className="px-3 text-sm">
        <strong className="mr-1.5">{def.ig.handle}</strong>
        {post.caption}
      </p>
    </article>
  );
}

function CommentSheet({ post, onClose }: { post: Post; onClose: () => void }) {
  const mine = useGame((s) => s.myComments[post.id]);
  const addComment = useGame((s) => s.addComment);
  const [text, setText] = useState("");
  const all = [...post.comments, ...(mine ?? []).map((t) => ({ who: "toi.day", text: t }))];
  return (
    <Modal title="💬 Bình luận" onClose={onClose} variant="sheet">
      <ul className="flex min-h-16 flex-col gap-2">
        {all.length === 0 && <li className="text-muted-foreground text-sm">Chưa có bình luận nào.</li>}
        {all.map((c, i) => (
          <li key={i} className="text-sm">
            <strong className="mr-1.5">{c.who}</strong>
            {c.text}
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          addComment(post.id, text.trim());
          setText("");
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={120}
          aria-label="Viết bình luận"
          placeholder="Viết bình luận…"
          className="bg-secondary placeholder:text-muted-foreground min-w-0 flex-1 rounded-full px-4 py-2 text-sm outline-hidden"
        />
        <button
          type="submit"
          aria-label="Đăng bình luận"
          className="bg-primary text-primary-foreground grid size-9 shrink-0 place-items-center rounded-full"
        >
          <Send className="size-4" />
        </button>
      </form>
    </Modal>
  );
}

function Profile({ id, onBack }: { id: CharId; onBack: () => void }) {
  const def = CHARACTERS[id];
  const iFollow = useGame((s) => s.following[id]);
  const love = useGame((s) => s.chars[id].stats.love);
  const toggleFollow = useGame((s) => s.toggleFollow);
  const followsMe = love >= def.ig.unlockLove;
  const posts = POSTS.filter((p) => p.author === id);
  const stats = [
    { n: `${posts.length}`, l: "Bài viết" },
    { n: compact(def.ig.followers + (iFollow ? 1 : 0)), l: "Người theo dõi" },
    { n: compact(def.ig.following + (followsMe ? 1 : 0)), l: "Đang theo dõi" },
  ];
  return (
    <AppFrame title={def.ig.handle} onBack={onBack}>
      <div className="flex items-center gap-4">
        <Avatar id={id} size="xl" />
        <dl className="grid min-w-0 flex-1 grid-cols-3 text-center">
          {stats.map((s) => (
            <div key={s.l}>
              <dd className="font-display text-lg font-extrabold">{s.n}</dd>
              <dt className="text-muted-foreground text-[10px] leading-tight">{s.l}</dt>
            </div>
          ))}
        </dl>
      </div>
      <h2 className={cn("font-display mt-2 text-base font-extrabold", def.tone.text)}>{def.name}</h2>
      <p className="text-sm">{def.ig.bio}</p>
      <p
        className={cn(
          "mt-2 w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold",
          followsMe ? "bg-stat-comfort text-ink" : "bg-secondary text-muted-foreground",
        )}
      >
        {followsMe ? "✓ Đang theo dõi bạn" : `🔒 Thiện cảm ${def.ig.unlockLove}% để được theo dõi lại`}
      </p>
      <button
        onClick={() => toggleFollow(id)}
        aria-pressed={iFollow}
        className={cn(
          "font-display mt-3 w-full rounded-xl py-2.5 text-sm font-bold active:scale-95",
          iFollow ? "bg-secondary" : "bg-primary text-primary-foreground",
        )}
      >
        {iFollow ? "Đang theo dõi" : followsMe ? "Theo dõi lại" : "Theo dõi"}
      </button>
      <div className="mt-4 grid grid-cols-3 gap-1">
        {posts.map((p) => (
          <img key={p.id} src={p.image} alt={p.alt} loading="lazy" className="aspect-square w-full rounded-md object-cover" />
        ))}
      </div>
    </AppFrame>
  );
}

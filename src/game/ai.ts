import { CHARACTERS } from "./data/characters";
import type { CharId, ChatCard, ChatReply, Stats } from "./types";

/** Scripted reply used when the AI is unreachable, so chat never dead-ends. */
export function localReply(id: CharId, text: string, roll: number): ChatReply {
  const def = CHARACTERS[id];
  const t = text.toLowerCase();
  let card: ChatCard | null = null;
  let line = def.fallbackReplies[Math.floor(roll * def.fallbackReplies.length)] ?? "…";
  const searches: string[] = [];
  if (/đói|ăn gì|bụng|chưa ăn/.test(t)) {
    card = { type: "food", item: def.foodGift };
    line = id === "danheng" ? "Tôi đặt rồi. Cô ăn đi." : "Đợi chút, anh đặt đồ ăn cho em rồi đấy.";
    searches.push("quán ăn giao nhanh gần nhà");
  } else if (/tiền|nghèo|hết xu|cháy túi/.test(t)) {
    card = { type: "transfer", amount: id === "zayne" ? 2000000 : id === "rafayel" ? 1000000 : 300000 };
    line = id === "danheng" ? "Cầm tạm. Không cần trả." : "Cầm lấy mà tiêu, đừng nhịn ăn.";
    searches.push("chuyển tiền cho người ta có bị coi là sến không");
  } else if (/lạnh|áo|váy|quần áo|mặc gì/.test(t)) {
    card = { type: "clothes", item: def.clothesGift };
    line = id === "danheng" ? "Thấy hợp với cô nên mua." : "Anh mua cho em rồi, mai mặc thử nhé.";
    searches.push(`${def.clothesGift.toLowerCase()} size nữ`);
  } else {
    searches.push(`"${text.slice(0, 28)}" nghĩa là gì`);
  }
  return { text: line, card, searches };
}

/** Local stand-in for the AI decision: relaxed, fond characters say yes. */
export function localBoardDecision(stats: Stats) {
  return stats.comfort >= 35 && stats.full >= 15;
}

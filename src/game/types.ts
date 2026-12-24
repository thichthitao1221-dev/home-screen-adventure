export type CharId = "rafayel" | "mitsuya" | "danheng" | "zayne";
export type RoomId = "living" | "kitchen" | "bed_me" | `bed_${CharId}`;
export type Doneness = "raw" | "good" | "burnt";
export type Tool = "pot" | "microwave";
export type Mood = "happy" | "neutral" | "annoyed";

export interface Stats {
  comfort: number;
  full: number;
  love: number;
}

export interface CharState {
  stats: Stats;
  /** Short-lived status shown after an event (gift, meal, prank). */
  flash: { icon: string; text: string; until: number } | null;
}

export interface Dish {
  uid: number;
  name: string;
  icon: string;
  source: "cooked" | "ordered";
  recipeId: string | null;
  doneness: Doneness;
  spicy: boolean;
}

export type ChatCard =
  | { type: "transfer"; amount: number }
  | { type: "food"; item: string }
  | { type: "clothes"; item: string };

export interface ChatMessage {
  id: number;
  from: "me" | "them";
  text: string;
  card: ChatCard | null;
  time: string;
}

export interface Tx {
  id: number;
  label: string;
  amount: number;
  time: string;
}

export interface ChatReply {
  text: string;
  card: ChatCard | null;
  searches: string[];
}

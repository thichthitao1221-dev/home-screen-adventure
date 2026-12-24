import type { Tool } from "../types";

export interface Ingredient {
  id: string;
  name: string;
  icon: string;
  price: number;
  desc: string;
}

export const INGREDIENTS: Ingredient[] = [
  { id: "fish", name: "Cá tươi", icon: "🐟", price: 25000, desc: "Cá biển mới về sáng nay." },
  { id: "chili", name: "Ớt", icon: "🌶️", price: 5000, desc: "Cay xé lưỡi, dùng cẩn thận." },
  { id: "egg", name: "Trứng", icon: "🥚", price: 10000, desc: "Trứng gà ta, lòng đỏ cam." },
  { id: "rice", name: "Gạo", icon: "🍚", price: 15000, desc: "Gạo thơm dẻo." },
  { id: "beef", name: "Thịt bò", icon: "🥩", price: 60000, desc: "Bò thăn mềm." },
  { id: "noodle", name: "Mì", icon: "🍜", price: 12000, desc: "Mì sợi tươi." },
  { id: "tomato", name: "Cà chua", icon: "🍅", price: 8000, desc: "Chín mọng, hơi chua." },
  { id: "cheese", name: "Phô mai", icon: "🧀", price: 30000, desc: "Kéo sợi cực đã." },
  { id: "shrimp", name: "Tôm", icon: "🦐", price: 45000, desc: "Tôm sú còn nhảy." },
  { id: "milk", name: "Sữa", icon: "🥛", price: 20000, desc: "Sữa tươi nguyên kem." },
];

export interface Recipe {
  id: string;
  name: string;
  icon: string;
  tool: Tool;
  ingredients: string[];
  spicy: boolean;
}

export const TOOLS: Record<Tool, { name: string; icon: string }> = {
  pot: { name: "Nồi", icon: "🍲" },
  microwave: { name: "Lò vi sóng", icon: "📻" },
};

export const RECIPES: Recipe[] = [
  { id: "spicy_fish", name: "Cá cay", icon: "🥘", tool: "pot", ingredients: ["fish", "chili"], spicy: true },
  { id: "egg_rice", name: "Cơm trứng", icon: "🍳", tool: "pot", ingredients: ["rice", "egg"], spicy: false },
  { id: "beef_noodle", name: "Mì bò", icon: "🍜", tool: "pot", ingredients: ["noodle", "beef"], spicy: false },
  { id: "shrimp_soup", name: "Súp tôm cà chua", icon: "🍲", tool: "pot", ingredients: ["shrimp", "tomato"], spicy: false },
  { id: "pizza", name: "Pizza phô mai", icon: "🍕", tool: "microwave", ingredients: ["cheese", "tomato"], spicy: false },
  { id: "pudding", name: "Pudding sữa trứng", icon: "🍮", tool: "microwave", ingredients: ["milk", "egg"], spicy: false },
];

export interface Gift {
  id: string;
  name: string;
  icon: string;
  price: number;
  desc: string;
}

export const GIFTS: Gift[] = [
  { id: "paint", name: "Bộ màu vẽ", icon: "🎨", price: 120000, desc: "Màu dầu nhập khẩu, 24 tuýp." },
  { id: "silk", name: "Cuộn vải lụa", icon: "🧵", price: 90000, desc: "Lụa tím nhạt, mềm như mây." },
  { id: "book", name: "Sách cổ", icon: "📖", price: 80000, desc: "Bìa da, giấy ngả vàng." },
  { id: "mint", name: "Kẹo bạc hà", icon: "🍬", price: 30000, desc: "Ngọt mát, tỉnh cả người." },
  { id: "bouquet", name: "Bó hoa", icon: "💐", price: 50000, desc: "Ai nhận cũng thấy vui." },
];

export interface Food {
  id: string;
  name: string;
  icon: string;
  price: number;
  desc: string;
  spicy: boolean;
}

export const FOODS: Food[] = [
  { id: "milktea", name: "Trà sữa", icon: "🧋", price: 45000, desc: "Trân châu đường đen, 50% đá.", spicy: false },
  { id: "pho", name: "Phở bò", icon: "🍲", price: 55000, desc: "Nước dùng ninh 12 tiếng.", spicy: false },
  { id: "banhmi", name: "Bánh mì", icon: "🥖", price: 25000, desc: "Giòn rụm, đầy đủ topping.", spicy: false },
  { id: "pizza_d", name: "Pizza hải sản", icon: "🍕", price: 120000, desc: "Size vừa, viền phô mai.", spicy: false },
  { id: "sushi", name: "Sushi set", icon: "🍣", price: 150000, desc: "12 miếng cá hồi và lươn.", spicy: false },
  { id: "chicken", name: "Gà rán cay", icon: "🍗", price: 89000, desc: "6 miếng sốt cay Hàn.", spicy: true },
];

export const money = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

import { describe, expect, it } from "vitest";
import { feedEffect, judgeCooking, matchRecipe, roomOfChar, tickStats } from "./logic";

describe("nấu ăn", () => {
  it("Cá + Ớt + Nồi = Cá cay", () => {
    expect(matchRecipe(["chili", "fish"], "pot")?.name).toBe("Cá cay");
    expect(matchRecipe(["fish", "chili"], "microwave")).toBeNull();
  });

  it("thanh thời gian: Sống → Chín ngon → Cháy", () => {
    expect(judgeCooking(20)).toBe("raw");
    expect(judgeCooking(65)).toBe("good");
    expect(judgeCooking(90)).toBe("burnt");
  });
});

describe("cho nhân vật ăn", () => {
  it("món tủ chín ngon làm tăng No, Thoải mái, Thiện cảm và Vui vẻ", () => {
    const r = feedEffect("rafayel", { recipeId: "spicy_fish", doneness: "good", source: "cooked", spicy: true });
    expect(r.full).toBeGreaterThan(0);
    expect(r.comfort).toBeGreaterThan(0);
    expect(r.love).toBeGreaterThan(0);
    expect(r.mood).toBe("happy");
  });

  it("món cháy làm Khó chịu", () => {
    const r = feedEffect("mitsuya", { recipeId: "egg_rice", doneness: "burnt", source: "cooked", spicy: false });
    expect(r.comfort).toBeLessThan(0);
    expect(r.love).toBeLessThan(0);
    expect(r.mood).toBe("annoyed");
  });

  it("khẩu vị riêng: Dan Heng không ăn được cay dù chín ngon", () => {
    const r = feedEffect("danheng", { recipeId: "spicy_fish", doneness: "good", source: "cooked", spicy: true });
    expect(r.mood).toBe("annoyed");
  });
});

describe("vắng nhà", () => {
  it("chỉ số vẫn biến động khi nhân vật đang đi làm", () => {
    const noon = 11 * 60;
    expect(roomOfChar("zayne", noon)).toBeNull();
    const next = tickStats("zayne", { comfort: 60, full: 60, love: 30 }, noon);
    expect(next.full).toBeLessThan(60);
    expect(next.comfort).toBeLessThan(60);
  });
});

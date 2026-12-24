import rafayelAvatar from "@/assets/avatar-rafayel.jpg.asset.json";
import mitsuyaAvatar from "@/assets/avatar-mitsuya.jpg.asset.json";
import danhengAvatar from "@/assets/avatar-danheng.jpg.asset.json";
import zayneAvatar from "@/assets/avatar-zayne.jpg.asset.json";
import type { CharId, RoomId } from "../types";

export const CHAR_IDS: readonly CharId[] = ["rafayel", "mitsuya", "danheng", "zayne"];

export interface CharacterDef {
  id: CharId;
  name: string;
  avatar: string;
  /** Static Tailwind classes for this character's colour. */
  tone: { text: string; bg: string; border: string };
  sprite: { hair: string; shirt: string; pants: string; glasses: boolean };
  job: string;
  /** Personality brief used for AI chat. */
  persona: string;
  work: { icon: string; label: string; status: string; from: number; to: number };
  homeStatus: { icon: string; text: string };
  loves: string[];
  hates: string[];
  likesSpicy: boolean;
  favGift: string;
  talkLines: string[];
  annoy: { comfort: number; love: number; lines: string[] };
  boardSkill: number;
  roomSecret: string;
  ig: { handle: string; bio: string; followers: number; following: number; unlockLove: number };
  phone: {
    wallpaper: string;
    battery: number;
    iconShape: string;
    wallet: { balance: number; tx: { label: string; amount: number }[] };
    notes: string[];
    foodOrders: { icon: string; name: string; note: string }[];
    searches: string[];
  };
  firstMessage: string;
  fallbackReplies: string[];
  clothesGift: string;
  foodGift: string;
}

const h = (hour: number, min = 0) => hour * 60 + min;

export const CHARACTERS: Record<CharId, CharacterDef> = {
  rafayel: {
    id: "rafayel",
    name: "Rafayel",
    avatar: rafayelAvatar.url,
    tone: { text: "text-char-rafayel", bg: "bg-char-rafayel", border: "border-char-rafayel" },
    sprite: { hair: "#9b5de5", shirt: "#f4f1ff", pants: "#4a4e8a", glasses: false },
    job: "Họa sĩ",
    persona:
      "Rafayel, 24 tuổi, họa sĩ thiên tài kiêu kỳ, mê biển và cá. Hay trêu chọc, nhõng nhẽo, thích được chú ý, dễ dỗi nhưng mau lành. Xưng 'anh', gọi người chơi là 'em' hoặc 'vệ sĩ nhỏ'. Giọng đùa cợt, lười biếng, thỉnh thoảng lộ ra sự dịu dàng.",
    work: { icon: "🎨", label: "Studio", status: "Đang vẽ tranh biển", from: h(9), to: h(16) },
    homeStatus: { icon: "🖌️", text: "Phác thảo vu vơ" },
    loves: ["spicy_fish", "shrimp_soup"],
    hates: ["egg_rice"],
    likesSpicy: true,
    favGift: "paint",
    talkLines: [
      "Em nhìn anh lâu thế, định trả tiền mẫu vẽ à?",
      "Biển hôm nay màu gì nhỉ… chắc là màu mắt em.",
      "Anh đói. Em là người chịu trách nhiệm đấy.",
      "Đừng động vào tranh, nhưng động vào anh thì được.",
    ],
    annoy: {
      comfort: -4,
      love: 1,
      lines: ["Này! …Làm lại lần nữa xem?", "Phiền quá đi~ (thật ra đang cười)", "Em rảnh ghê, vậy ngồi đây làm mẫu đi."],
    },
    boardSkill: 0.45,
    roomSecret: "Dưới gầm giá vẽ có một bức phác hoạ… ai đó trông rất giống bạn.",
    ig: {
      handle: "rafayel.art",
      bio: "🎨 Vẽ biển · 🐟 Đừng hỏi giá tranh",
      followers: 128400,
      following: 12,
      unlockLove: 45,
    },
    phone: {
      wallpaper: "var(--wall-rafayel)",
      battery: 23,
      iconShape: "rounded-full",
      wallet: {
        balance: 86500000,
        tx: [
          { label: "Bán tranh «Biển sâu»", amount: 45000000 },
          { label: "Màu dầu nhập khẩu", amount: -3200000 },
          { label: "Hải sản nướng ×2", amount: -780000 },
        ],
      },
      notes: ["Deadline triển lãm: thứ Sáu (kệ đi)", "Mua màu xanh coban", "Em ấy thích màu gì nhỉ?"],
      foodOrders: [
        { icon: "🦐", name: "Tôm nướng muối ớt", note: "2 phần – một cho em ấy" },
        { icon: "🍧", name: "Đá bào dâu", note: "Ít đá" },
      ],
      searches: ["cách làm ai đó chú ý mình hơn", "cá cay ăn với gì ngon", "triển lãm trễ hạn có sao không"],
    },
    firstMessage: "Vệ sĩ nhỏ, anh chán quá. Qua phòng khách chơi với anh đi 🐟",
    fallbackReplies: [
      "Hừm… em nói tiếp đi, anh đang nghe đây (một nửa).",
      "Em nhắn thế này là nhớ anh rồi đúng không? 😏",
      "Anh đang vẽ dở, nhưng em thì được ưu tiên.",
      "Lát về nhà nấu gì cho anh ăn đi~",
    ],
    clothesGift: "Áo khoác xanh biển",
    foodGift: "Tôm nướng muối ớt",
  },
  mitsuya: {
    id: "mitsuya",
    name: "Mitsuya",
    avatar: mitsuyaAvatar.url,
    tone: { text: "text-char-mitsuya", bg: "bg-char-mitsuya", border: "border-char-mitsuya" },
    sprite: { hair: "#cfc6ea", shirt: "#2b2b33", pants: "#55506b", glasses: false },
    job: "Nhà thiết kế",
    persona:
      "Mitsuya, 22 tuổi, nhà thiết kế thời trang khéo tay, chu đáo như anh cả, đảm đang, bình tĩnh và ấm áp. Thích may đồ cho người mình quý, hay nhắc ăn uống ngủ nghỉ. Xưng 'anh', gọi người chơi là 'em'. Giọng nhẹ nhàng, thực tế, thỉnh thoảng trêu nhẹ.",
    work: { icon: "🧵", label: "Xưởng may", status: "Đang cắt rập mẫu mới", from: h(10), to: h(18) },
    homeStatus: { icon: "🪡", text: "Đang khâu tay" },
    loves: ["egg_rice", "pudding"],
    hates: [],
    likesSpicy: true,
    favGift: "silk",
    talkLines: [
      "Em ăn gì chưa? Chưa thì để anh nấu.",
      "Đứng yên nào, anh đo vai em chút… chuẩn rồi.",
      "Áo em sứt chỉ kìa. Cởi ra anh khâu lại cho.",
      "Hôm nay anh hoàn thành mẫu mới, em mặc thử nhé?",
    ],
    annoy: {
      comfort: -6,
      love: -1,
      lines: ["Ơ kìa, kim đâm vào tay anh bây giờ.", "Em nghịch quá… lát anh may mồm em lại đấy.", "Thôi nào, anh đang đếm mũi khâu."],
    },
    boardSkill: 0.6,
    roomSecret: "Trên bàn may có một chiếc áo khoác nhỏ, cỡ vừa đúng với bạn.",
    ig: {
      handle: "mitsuya.atelier",
      bio: "🧵 May đo thủ công · 💜 Đồ đẹp cho người thương",
      followers: 54200,
      following: 180,
      unlockLove: 35,
    },
    phone: {
      wallpaper: "var(--wall-mitsuya)",
      battery: 78,
      iconShape: "rounded-2xl",
      wallet: {
        balance: 12400000,
        tx: [
          { label: "Đơn may váy cưới", amount: 8000000 },
          { label: "Vải lụa 5m", amount: -1500000 },
          { label: "Đi chợ cho cả nhà", amount: -420000 },
        ],
      },
      notes: ["Số đo của em ấy: vai 36, eo 62", "Mua trứng + sữa", "Nhắc cả nhà ngủ trước 12h"],
      foodOrders: [
        { icon: "🍱", name: "Cơm hộp 5 phần", note: "Cho cả nhà" },
        { icon: "🧋", name: "Trà sữa ít đường", note: "Của em ấy" },
      ],
      searches: ["mẫu áo khoác nữ mùa đông", "cách nấu pudding không bị rỗ", "quà tặng ý nghĩa tự làm"],
    },
    firstMessage: "Em về chưa? Anh để phần cơm trong bếp nhé 💜",
    fallbackReplies: [
      "Ừ, anh nghe này. Em kể tiếp đi.",
      "Nhớ mặc ấm vào, tối nay trở lạnh đấy.",
      "Để anh lo, em đừng nghĩ nhiều.",
      "Cuối tuần anh may cho em cái mới nhé?",
    ],
    clothesGift: "Váy lụa tím may tay",
    foodGift: "Cơm hộp trứng cuộn",
  },
  danheng: {
    id: "danheng",
    name: "Dan Heng",
    avatar: danhengAvatar.url,
    tone: { text: "text-char-danheng", bg: "bg-char-danheng", border: "border-char-danheng" },
    sprite: { hair: "#22262e", shirt: "#1f6f6b", pants: "#2c2f3a", glasses: false },
    job: "Thủ thư",
    persona:
      "Dan Heng, 23 tuổi, thủ thư lưu trữ ít nói, điềm tĩnh, lạnh lùng bên ngoài nhưng âm thầm quan tâm. Thích sách, trà và sự yên tĩnh, không ăn được cay. Xưng 'tôi', gọi người chơi là 'cô'. Câu ngắn, thẳng, hiếm khi đùa nhưng đôi lúc lúng túng dễ thương.",
    work: { icon: "📚", label: "Thư viện", status: "Đang sắp xếp kho lưu trữ", from: h(8), to: h(15) },
    homeStatus: { icon: "📖", text: "Đang đọc sách" },
    loves: ["beef_noodle"],
    hates: ["spicy_fish"],
    likesSpicy: false,
    favGift: "book",
    talkLines: [
      "…Cô cần gì à?",
      "Cuốn này hay. Đọc xong tôi cho cô mượn.",
      "Yên tĩnh thế này là tốt rồi.",
      "Trà còn nóng. Cô uống một tách không?",
    ],
    annoy: {
      comfort: -9,
      love: -2,
      lines: ["…Làm ơn.", "Tôi mất dấu trang rồi.", "Cô không có việc gì khác sao."],
    },
    boardSkill: 0.85,
    roomSecret: "Giữa hai cuốn sách dày có một mẩu giấy: «Hỏi cô ấy thích đọc gì».",
    ig: {
      handle: "danheng.archive",
      bio: "📚 Lưu trữ · 🍵 Ít nói",
      followers: 8900,
      following: 4,
      unlockLove: 55,
    },
    phone: {
      wallpaper: "var(--wall-danheng)",
      battery: 96,
      iconShape: "rounded-md",
      wallet: {
        balance: 9800000,
        tx: [
          { label: "Lương thư viện", amount: 9000000 },
          { label: "Sách cổ (3 cuốn)", amount: -1250000 },
          { label: "Trà ô long", amount: -180000 },
        ],
      },
      notes: ["Trả sách: thứ Tư", "Cô ấy không thích ồn → tắt chuông", "Mì bò: không hành"],
      foodOrders: [{ icon: "🍜", name: "Mì bò không cay", note: "Không hành, thêm trứng" }],
      searches: ["cách bắt chuyện tự nhiên", "sách hay cho người mới đọc", "ăn cay bị đau bụng phải làm sao"],
    },
    firstMessage: "Tôi về muộn một chút. Không cần đợi cửa.",
    fallbackReplies: ["Ừ.", "Tôi hiểu rồi.", "…Cô ngủ sớm đi.", "Để tôi xem lại rồi trả lời cô."],
    clothesGift: "Khăn len xanh ngọc",
    foodGift: "Mì bò không cay",
  },
  zayne: {
    id: "zayne",
    name: "Zayne",
    avatar: zayneAvatar.url,
    tone: { text: "text-char-zayne", bg: "bg-char-zayne", border: "border-char-zayne" },
    sprite: { hair: "#1c1d24", shirt: "#f2f6fb", pants: "#30364a", glasses: true },
    job: "Bác sĩ tim mạch",
    persona:
      "Zayne, 27 tuổi, bác sĩ phẫu thuật tim nghiêm túc, lạnh lùng, kỷ luật nhưng cực kỳ chiều người mình thương. Hảo ngọt bí mật, hay nhắc về sức khoẻ, đùa rất tỉnh. Xưng 'anh', gọi người chơi là 'em'. Câu gọn, điềm đạm, quan tâm bằng hành động.",
    work: { icon: "🏥", label: "Bệnh viện", status: "Đang trong ca mổ", from: h(7), to: h(20, 30) },
    homeStatus: { icon: "🩺", text: "Đọc hồ sơ bệnh án" },
    loves: ["pudding", "shrimp_soup"],
    hates: ["spicy_fish"],
    likesSpicy: false,
    favGift: "mint",
    talkLines: [
      "Hôm nay em uống đủ nước chưa?",
      "Nhịp tim em hơi nhanh. …Vì anh à?",
      "Ngủ trước 11 giờ. Đây là y lệnh.",
      "Kẹo trong túi áo anh. Lấy một viên thôi.",
    ],
    annoy: {
      comfort: -7,
      love: -1,
      lines: ["Em bao nhiêu tuổi rồi?", "…Anh sẽ ghi vào bệnh án: nghịch ngợm mãn tính.", "Đừng. Anh mới trực 14 tiếng."],
    },
    boardSkill: 0.95,
    roomSecret: "Trong tủ thuốc, sau lọ vitamin là cả một hộp kẹo và bánh ngọt giấu kỹ.",
    ig: {
      handle: "dr.zayne",
      bio: "🩺 Tim mạch · ❄️ Không tư vấn qua tin nhắn",
      followers: 31700,
      following: 9,
      unlockLove: 50,
    },
    phone: {
      wallpaper: "var(--wall-zayne)",
      battery: 54,
      iconShape: "rounded-xl",
      wallet: {
        balance: 245000000,
        tx: [
          { label: "Lương tháng 12", amount: 95000000 },
          { label: "Bánh ngọt (bí mật)", amount: -350000 },
          { label: "Chuyển cho em ấy", amount: -2000000 },
        ],
      },
      notes: ["07:00 hội chẩn · 13:00 ca mổ", "Nhắc em ấy khám định kỳ", "Tiệm pudding mới mở – đi thử"],
      foodOrders: [
        { icon: "🍮", name: "Pudding caramel ×3", note: "Giao lúc không ai ở nhà" },
        { icon: "☕", name: "Cà phê đen", note: "Không đường" },
      ],
      searches: ["tiệm bánh ngọt gần bệnh viện", "người yêu hay thức khuya phải làm sao", "ngủ 4 tiếng một ngày có ổn không"],
    },
    firstMessage: "Anh còn một ca mổ. Em ăn tối trước, đừng bỏ bữa.",
    fallbackReplies: [
      "Anh đọc rồi. Em nghỉ ngơi đi.",
      "Ừ. Tan ca anh gọi.",
      "Uống nước ấm vào.",
      "Em nói tiếp đi, anh đang nghe.",
    ],
    clothesGift: "Áo len cổ lọ trắng",
    foodGift: "Pudding caramel",
  },
};

export const charList = () => CHAR_IDS.map((id) => CHARACTERS[id]);

export const ROOMS: { id: RoomId; name: string; icon: string; owner: CharId | null }[] = [
  { id: "living", name: "Phòng khách", icon: "🛋️", owner: null },
  { id: "kitchen", name: "Phòng bếp", icon: "🍳", owner: null },
  { id: "bed_me", name: "Phòng của tôi", icon: "🎀", owner: null },
  { id: "bed_rafayel", name: "Phòng Rafayel", icon: "🎨", owner: "rafayel" },
  { id: "bed_mitsuya", name: "Phòng Mitsuya", icon: "🧵", owner: "mitsuya" },
  { id: "bed_danheng", name: "Phòng Dan Heng", icon: "📚", owner: "danheng" },
  { id: "bed_zayne", name: "Phòng Zayne", icon: "🩺", owner: "zayne" },
];

export const roomName = (id: RoomId) => ROOMS.find((r) => r.id === id)?.name ?? "";

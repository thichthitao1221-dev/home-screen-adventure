import painting from "@/assets/post-painting.jpg.asset.json";
import beach from "@/assets/post-beach.jpg.asset.json";
import sewing from "@/assets/post-sewing.jpg.asset.json";
import dress from "@/assets/post-dress.jpg.asset.json";
import books from "@/assets/post-books.jpg.asset.json";
import noodles from "@/assets/post-noodles.jpg.asset.json";
import hospital from "@/assets/post-hospital.jpg.asset.json";
import pudding from "@/assets/post-pudding.jpg.asset.json";
import type { CharId } from "../types";

export interface Post {
  id: string;
  author: CharId;
  image: string;
  alt: string;
  caption: string;
  likes: number;
  comments: { who: string; text: string }[];
}

export const POSTS: Post[] = [
  {
    id: "p1",
    author: "rafayel",
    image: painting.url,
    alt: "Bức tranh sơn dầu vẽ đàn cá phát sáng dưới biển sâu",
    caption: "Chưa xong. Đừng hỏi. 🐟",
    likes: 12840,
    comments: [{ who: "mitsuya.atelier", text: "Đẹp đấy, nhớ dọn màu trên sàn 🙂" }],
  },
  {
    id: "p2",
    author: "mitsuya",
    image: sewing.url,
    alt: "Bàn may với máy khâu cổ và vải tím",
    caption: "Áo mới cho một người đặc biệt 💜",
    likes: 5310,
    comments: [{ who: "rafayel.art", text: "Cho anh à?" }],
  },
  {
    id: "p3",
    author: "zayne",
    image: hospital.url,
    alt: "Bàn làm việc ở bệnh viện, ngoài cửa sổ tuyết rơi",
    caption: "Ca thứ 3. ❄️",
    likes: 3920,
    comments: [{ who: "danheng.archive", text: "Về sớm." }],
  },
  {
    id: "p4",
    author: "danheng",
    image: books.url,
    alt: "Chồng sách và tách trà bên cửa sổ tàu đêm",
    caption: "📖🍵",
    likes: 980,
    comments: [],
  },
  {
    id: "p5",
    author: "rafayel",
    image: beach.url,
    alt: "Bãi biển hoàng hôn với vỏ sò xếp hình trái tim",
    caption: "Ai xếp cái này thế nhỉ~",
    likes: 20110,
    comments: [{ who: "dr.zayne", text: "Trẻ con." }],
  },
  {
    id: "p6",
    author: "mitsuya",
    image: dress.url,
    alt: "Ma-nơ-canh mặc váy tím nhạt may thủ công",
    caption: "Xong mẫu số 12 ✂️",
    likes: 7645,
    comments: [],
  },
  {
    id: "p7",
    author: "zayne",
    image: pudding.url,
    alt: "Bánh pudding caramel cạnh chậu hoa nhỏ",
    caption: "Không phải của anh.",
    likes: 6230,
    comments: [{ who: "rafayel.art", text: "Tin thế nào được 😏" }],
  },
  {
    id: "p8",
    author: "danheng",
    image: noodles.url,
    alt: "Tô mì bò nóng trên bàn gỗ",
    caption: "Không cay. 🍜",
    likes: 1204,
    comments: [],
  },
];

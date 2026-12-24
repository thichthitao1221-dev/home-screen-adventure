import { createFileRoute } from "@tanstack/react-router";
import { GameShell } from "@/components/GameShell";

const title = "Nhà Chung – Game hẹn hò & đời sống";
const description =
  "Sống chung nhà với Rafayel, Mitsuya, Dan Heng và Zayne: nấu ăn, tặng quà, nhắn tin và chăm từng chỉ số thiện cảm.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <GameShell />;
}

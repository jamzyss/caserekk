import type { Metadata } from "next";
import { LeaderboardView } from "./LeaderboardView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Ranking — dane demonstracyjne",
  path: "/leaderboard",
  description:
    "Demonstracyjny ranking symulatora caserek. Sprawdź swoje lokalne statystyki otwarć i porównaj je z przykładowymi wynikami graczy.",
});

export default function LeaderboardPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Ranking", path: "/leaderboard" },
        ])}
      />
      <LeaderboardView />
    </>
  );
}

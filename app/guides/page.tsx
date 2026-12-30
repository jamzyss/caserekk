import type { Metadata } from "next";
import { GuidesView } from "./GuidesView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Poradniki",
  path: "/guides",
  description:
    "Poradniki caserek: jak działają szanse w skrzynkach, float i stan zużycia, StatTrak, kontrakty Trade Up oraz kalkulator wartości oczekiwanej.",
});

export default function GuidesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Poradniki", path: "/guides" },
        ])}
      />
      <GuidesView />
    </>
  );
}

import type { Metadata } from "next";
import { OddsView } from "./OddsView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Szanse w skrzynkach CS2",
  path: "/odds",
  description:
    "Szanse w symulatorze caserek: Mil-Spec 79,92%, Ograniczony 15,98%, Klasyfikowany 3,20%, Utajniony 0,64%, Specjalny 0,26% i 10% na StatTrak.",
});

export default function OddsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Szanse", path: "/odds" },
        ])}
      />
      <OddsView />
    </>
  );
}

import type { Metadata } from "next";
import { GlossaryView } from "./GlossaryView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Słownik pojęć",
  path: "/glossary",
  description:
    "Słownik pojęć caserek: skrzynka, drop, rzadkość, float, wear, StatTrak, Trade Up, RNG, wartość oczekiwana i pity timer.",
});

export default function GlossaryPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Słownik", path: "/glossary" },
        ])}
      />
      <GlossaryView />
    </>
  );
}

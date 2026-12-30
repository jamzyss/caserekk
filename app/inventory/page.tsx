import type { Metadata } from "next";
import { InventoryView } from "./InventoryView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Ekwipunek",
  path: "/inventory",
  description:
    "Twój lokalny ekwipunek w symulatorze caserek: przeglądaj wylosowane przedmioty, filtruj według rzadkości, sprzedawaj wirtualnie i resetuj dane.",
});

export default function InventoryPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Ekwipunek", path: "/inventory" },
        ])}
      />
      <InventoryView />
    </>
  );
}

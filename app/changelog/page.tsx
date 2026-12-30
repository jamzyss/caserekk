import type { Metadata } from "next";
import { ChangelogView } from "./ChangelogView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Dziennik zmian",
  path: "/changelog",
  description:
    "Dziennik zmian serwisu caserek: historia wersji, nowości w symulatorze, poprawki dostępności i zmiany w danych.",
});

export default function ChangelogPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Dziennik zmian", path: "/changelog" },
        ])}
      />
      <ChangelogView />
    </>
  );
}

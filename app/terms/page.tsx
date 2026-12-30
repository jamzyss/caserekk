import type { Metadata } from "next";
import { TermsView } from "./TermsView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Regulamin",
  path: "/terms",
  description:
    "Regulamin serwisu caserek (casersim.eu): charakter usługi, wirtualne przedmioty, brak powiązania z Valve, wiek i zasady korzystania.",
});

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Regulamin", path: "/terms" },
        ])}
      />
      <TermsView />
    </>
  );
}

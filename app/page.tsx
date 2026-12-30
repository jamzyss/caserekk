import type { Metadata } from "next";
import { HomeView } from "./HomeView";
import { JsonLd } from "@/components/JsonLd";
import { parseCatalogFilter } from "@/lib/cases";
import { messages } from "@/lib/i18n";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Symulator skrzynek CS2 — caserek",
  withSuffix: false,
  path: "/",
  description:
    "Darmowy symulator skrzynek CS2: otwieraj fikcyjne skrzynki według jawnych szans, zbieraj wirtualne skiny w lokalnym ekwipunku i testuj kontrakty Trade Up.",
});

/**
 * Strona główna renderowana na serwerze (SSR): katalog skrzynek, tabela szans,
 * przykładowe przedmioty i FAQ są w HTML bez JavaScriptu. Filtry ?cat= to zwykłe
 * linki, a canonical zawsze wskazuje na „/”.
 */
export default function HomePage({ searchParams }: { searchParams: { cat?: string | string[] } }) {
  const filter = parseCatalogFilter(searchParams?.cat);
  const structuredData = [
    websiteJsonLd(),
    breadcrumbJsonLd([{ name: messages.pl.home, path: "/" }]),
    faqJsonLd(messages.pl.faq),
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <HomeView filter={filter} />
    </>
  );
}

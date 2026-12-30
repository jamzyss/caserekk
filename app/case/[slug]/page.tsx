import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseView } from "./CaseView";
import { JsonLd } from "@/components/JsonLd";
import { CASES, getCaseBySlug } from "@/lib/cases";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

interface CasePageProps {
  params: { slug: string };
}

/** Wszystkie skrzynki są statyczne (generowane w buildzie); nieznany slug → 404. */
export function generateStaticParams() {
  return CASES.map((c) => ({ slug: c.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: CasePageProps): Metadata {
  const c = getCaseBySlug(params.slug);
  if (!c) {
    return pageMetadata({
      title: "Nie znaleziono skrzynki",
      description: "Wybrana skrzynka nie istnieje w katalogu symulatora caserek. Wróć do listy skrzynek i wybierz inną.",
      path: `/case/${params.slug}`,
    });
  }
  return pageMetadata({
    title: `${c.name} — otwórz skrzynkę`,
    description: `Skrzynka ${c.name} w symulatorze caserek: 14 fikcyjnych przedmiotów, stałe szanse i lokalny ekwipunek. Otwórz ją i wylosuj wirtualny skin.`,
    path: `/case/${c.slug}`,
  });
}

export default function CasePage({ params }: CasePageProps) {
  const c = getCaseBySlug(params.slug);
  if (!c) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Skrzynki", path: "/?cat=items" },
          { name: c.name, path: `/case/${c.slug}` },
        ])}
      />
      <CaseView caseDef={c} />
    </>
  );
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCaseBySlug, allCaseSlugs } from "@/lib/cases";
import { CaseOpener } from "./CaseOpener";

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return allCaseSlugs().map((slug) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const c = getCaseBySlug(params.slug);
  if (!c) return { title: "Skrzynka nie znaleziona — caserek" };
  return {
    title: `${c.name} — Otwórz skrzynkę | caserek`,
    description: `Otwórz ${c.name} w symulatorze caserek. Sprawdź zawartość, szanse i wylosuj wirtualne skiny CS2 za darmo.`,
  };
}

export default function CasePage({ params }: Props) {
  const caseDef = getCaseBySlug(params.slug);
  if (!caseDef) notFound();
  return <CaseOpener caseDef={caseDef} />;
}

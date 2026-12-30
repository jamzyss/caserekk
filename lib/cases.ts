import casesData from "@/data/cases.json";
import type { CaseDef, Skin } from "./types";

export const CASES: CaseDef[] = casesData as CaseDef[];

export type CatalogFilter = "popular" | "items" | "best";

/** Dozwolone wartości ?cat= (wszystko inne sprowadzamy do „popular”). */
export function parseCatalogFilter(value: string | string[] | undefined): CatalogFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "items" || raw === "best" || raw === "popular") return raw;
  return "popular";
}

export function getCaseBySlug(slug: string): CaseDef | undefined {
  return CASES.find((c) => c.slug === slug);
}

export function getPopularCases(): CaseDef[] {
  return CASES.filter((c) => c.popular);
}

export function getFeaturedCases(): CaseDef[] {
  return CASES.filter((c) => c.featured);
}

/** „Najlepsze” = wyróżnione skrzynki, od najdroższej (najwyższa cena otwarcia). */
export function getBestCases(): CaseDef[] {
  return [...getFeaturedCases()].sort((a, b) => b.price - a.price);
}

export function getCasesForFilter(filter: CatalogFilter): CaseDef[] {
  if (filter === "popular") return getPopularCases();
  if (filter === "best") return getBestCases();
  return CASES;
}

export function allCaseSlugs(): string[] {
  return CASES.map((c) => c.slug);
}

export function totalItemCount(): number {
  return CASES.reduce((sum, c) => sum + c.items.length, 0);
}

/** Unikalne przedmioty w całym katalogu (po nazwie skina). */
export function allUniqueSkins(): Skin[] {
  const seen = new Map<string, Skin>();
  for (const c of CASES) {
    for (const item of c.items) {
      if (!seen.has(item.name)) seen.set(item.name, item);
    }
  }
  return [...seen.values()];
}

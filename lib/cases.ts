import casesData from "@/data/cases.json";
import type { CaseDef } from "./types";

export const CASES: CaseDef[] = casesData as CaseDef[];

export function getCaseBySlug(slug: string): CaseDef | undefined {
  return CASES.find((c) => c.slug === slug);
}

export function getPopularCases(): CaseDef[] {
  return CASES.filter((c) => c.popular);
}

export function getFeaturedCases(): CaseDef[] {
  return CASES.filter((c) => c.featured);
}

export function getCasesByCategory(cat: CaseDef["category"]): CaseDef[] {
  return CASES.filter((c) => c.category === cat);
}

export function allCaseSlugs(): string[] {
  return CASES.map((c) => c.slug);
}

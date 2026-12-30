import type { MetadataRoute } from "next";
import { CASES } from "@/lib/cases";
import { SITE_UPDATED, SITE_URL } from "@/lib/seo";

interface RouteDef {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
}

/** Wszystkie statyczne trasy serwisu (łącznie z /changelog i /odds). */
const STATIC_ROUTES: RouteDef[] = [
  { path: "", priority: 1, changeFrequency: "daily" },
  { path: "/odds", priority: 0.9, changeFrequency: "weekly" },
  { path: "/calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/trade-up", priority: 0.8, changeFrequency: "monthly" },
  { path: "/inventory", priority: 0.5, changeFrequency: "monthly" },
  { path: "/leaderboard", priority: 0.5, changeFrequency: "weekly" },
  { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
  { path: "/guides", priority: 0.7, changeFrequency: "monthly" },
  { path: "/news", priority: 0.6, changeFrequency: "weekly" },
  { path: "/methodology", priority: 0.6, changeFrequency: "monthly" },
  { path: "/glossary", priority: 0.5, changeFrequency: "monthly" },
  { path: "/changelog", priority: 0.4, changeFrequency: "weekly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.4, changeFrequency: "yearly" },
];

/** sitemap.xml: wszystkie podstrony + skrzynki, z alternatywami językowymi pl/en. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${SITE_UPDATED}T00:00:00.000Z`);
  const abs = (path: string) => (path === "" ? SITE_URL : `${SITE_URL}${path}`);
  const languages = (path: string) => ({
    pl: abs(path),
    en: `${abs(path)}?lang=en`,
  });

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: abs(r.path),
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
    alternates: { languages: languages(r.path) },
  }));

  const caseEntries: MetadataRoute.Sitemap = CASES.map((c) => ({
    url: `${SITE_URL}/case/${c.slug}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.8,
    alternates: { languages: languages(`/case/${c.slug}`) },
  }));

  return [...staticEntries, ...caseEntries];
}

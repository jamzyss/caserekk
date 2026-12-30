import type { MetadataRoute } from "next";
import { allCaseSlugs } from "@/lib/cases";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://caserek.app";
  const staticRoutes = ["", "/inventory", "/trade-up", "/calculator", "/leaderboard", "/odds", "/guides", "/news", "/faq", "/methodology", "/glossary", "/terms", "/privacy", "/contact", "/changelog"].map((p) => ({
    url: base + p,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const caseRoutes = allCaseSlugs().map((slug) => ({
    url: `${base}/case/${slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));
  return [...staticRoutes, ...caseRoutes];
}

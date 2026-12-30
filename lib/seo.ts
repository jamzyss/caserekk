import type { Metadata } from "next";

export const SITE_URL = "https://casersim.eu";
export const SITE_NAME = "caserek";
export const SITE_TAGLINE = "Symulator skrzynek CS2";
export const SITE_VERSION = "2.0.0";
export const SITE_UPDATED = "2026-12-30";

export const OG_IMAGE = {
  url: `${SITE_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: "caserek — darmowy symulator skrzynek CS2",
};

export interface PageMetaInput {
  /** Tytuł podstrony (bez sufiksu „| caserek”), maks. ok. 48 znaków. */
  title: string;
  /** Opis, ok. 140–160 znaków. */
  description: string;
  /** Ścieżka bez domeny, np. "/calculator". */
  path: string;
  /** Czy dodać suffix „| caserek” (domyślnie tak). */
  withSuffix?: boolean;
}

function alternateUrls(path: string) {
  const base = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const sep = base.includes("?") ? "&" : "?";
  return {
    pl: base,
    en: `${base}${sep}lang=en`,
    "x-default": base,
  };
}

/**
 * Jedno źródło metadanych SEO dla każdej trasy:
 * unikalny title/description, canonical, og:url, og:image 1200x630, twitter, hreflang pl/en.
 */
export function pageMetadata({ title, description, path, withSuffix = true }: PageMetaInput): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const fullTitle = withSuffix ? `${title} | ${SITE_NAME}` : title;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: url,
      languages: alternateUrls(path),
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: "pl_PL",
      alternateLocale: ["en_US"],
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

/** JSON-LD BreadcrumbList (ścieżka bez domeny → pełne URL-e). */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.path === "/" ? SITE_URL : `${SITE_URL}${c.path}`,
    })),
  };
}

export interface QA {
  q: string;
  a: string;
}

/** JSON-LD FAQPage z pełnymi odpowiedziami (zgodny z widoczną treścią akordeonu). */
export function faqJsonLd(items: readonly QA[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** JSON-LD WebSite (strona główna). */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "casersim.eu",
    url: SITE_URL,
    inLanguage: ["pl-PL", "en-US"],
    description:
      "Darmowy symulator otwierania skrzynek Counter-Strike 2 z jawnymi szansami i lokalnym ekwipunkiem.",
  };
}

import type { Lang } from "./i18n";

export type Currency = "USD" | "PLN";

/** Orientacyjny kurs przeliczeniowy prezentacyjny (nie jest kursem rynkowym). */
export const USD_TO_PLN = 4.0;

const LOCALES: Record<Lang, string> = { pl: "pl-PL", en: "en-US" };

export function formatNumber(n: number, lang: Lang, opts?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(LOCALES[lang], opts).format(n);
}

export function formatPercent(fraction: number, lang: Lang, digits = 2): string {
  return new Intl.NumberFormat(LOCALES[lang], {
    style: "percent",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(fraction);
}

/**
 * Jeden format waluty w całym serwisie.
 * Ceny bazowe w danych są w USD; PLN to przeliczenie po stałym kursie orientacyjnym.
 */
export function formatMoney(n: number, lang: Lang = "pl", currency: Currency = "USD"): string {
  const value = currency === "PLN" ? n * USD_TO_PLN : n;
  return new Intl.NumberFormat(LOCALES[lang], {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Data w formacie języka interfejsu (np. „30 grudnia 2026” / „December 30, 2026”). */
export function formatDate(isoDate: string, lang: Lang, opts?: Intl.DateTimeFormatOptions): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    ...opts,
  }).format(date);
}

export function formatFloat(n: number): string {
  return n.toFixed(5);
}

export function wearShort(wear: string): string {
  const map: Record<string, string> = {
    "Factory New": "FN",
    "Minimal Wear": "MW",
    "Field-Tested": "FT",
    "Well-Worn": "WW",
    "Battle-Scarred": "BS",
  };
  return map[wear] || wear;
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

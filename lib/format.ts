export function formatMoney(n: number): string {
  return "$" + n.toFixed(2);
}

export function formatFloat(n: number): string {
  return n.toFixed(5);
}

export function shortName(name: string): string {
  // "AK-47 | Redline" -> ["AK-47", "Redline"]
  return name;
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

export function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h`;
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

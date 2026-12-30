export type Rarity = "milspec" | "restricted" | "classified" | "covert" | "gold";

export type Wear = "Factory New" | "Minimal Wear" | "Field-Tested" | "Well-Worn" | "Battle-Scarred";

export interface Skin {
  id: string;
  name: string;      // e.g. "AK-47 | Redline"
  weapon: string;
  finish: string;
  rarity: Rarity;
  minFloat: number;
  maxFloat: number;
  price: number;     // base market value USD (reference)
  image: string;     // /images/skins/...
  statTrak?: boolean; // whether StatTrak exists for this skin
}

export interface CaseDef {
  slug: string;
  name: string;
  price: number;     // key/case price
  image: string;
  category: "case" | "souvenir" | "sticker" | "autograph";
  featured?: boolean;
  popular?: boolean;
  items: Skin[];
}

export interface InventoryItem {
  uid: string;
  caseSlug: string;
  caseName: string;
  skinId: string;
  name: string;
  weapon: string;
  finish: string;
  rarity: Rarity;
  wear: Wear;
  float: number;
  price: number;
  image: string;
  statTrak: boolean;
  wonAt: number;
}

export const RARITY_ORDER: Rarity[] = ["milspec", "restricted", "classified", "covert", "gold"];

  /** Kolory zsynchronizowane z tokenami --rarity-* w app/globals.css. */
export const RARITY_LABELS: Record<Rarity, { pl: string; en: string; color: string }> = {
  milspec:    { pl: "Mil-Spec",      en: "Mil-Spec",    color: "#5b7cfa" },
  restricted: { pl: "Ograniczony",   en: "Restricted",  color: "#9b6bff" },
  classified: { pl: "Klasyfikowany", en: "Classified",  color: "#c857db" },
  covert:     { pl: "Utajniony",     en: "Covert",      color: "#e25c5c" },
  gold:       { pl: "Specjalny",     en: "Special",     color: "#d9a441" },
};

export const WEAR_RANGES: { name: Wear; min: number; max: number; short: string }[] = [
  { name: "Factory New",    min: 0.0,  max: 0.07, short: "FN" },
  { name: "Minimal Wear",   min: 0.07, max: 0.15, short: "MW" },
  { name: "Field-Tested",   min: 0.15, max: 0.38, short: "FT" },
  { name: "Well-Worn",      min: 0.38, max: 0.45, short: "WW" },
  { name: "Battle-Scarred", min: 0.45, max: 1.0,  short: "BS" },
];

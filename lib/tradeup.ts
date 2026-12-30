import type { CaseDef, InventoryItem, Rarity, Skin } from "./types";
import { RARITY_ORDER } from "./types";
import { priceForWear, rollWear, secureRandom, type Rng } from "./draw";

export const TRADE_UP_COUNT = 10;

/** Następny poziom rzadkości w kontrakcie Trade Up. */
export const TRADE_UP_NEXT: Partial<Record<Rarity, Rarity>> = {
  milspec: "restricted",
  restricted: "classified",
  classified: "covert",
  covert: "gold",
};

export type TradeUpError = "empty" | "count" | "mixed" | "gold";

/** Sprawdza poprawność wyboru; zwraca kod błędu lub null, gdy kontrakt jest możliwy. */
export function validateTradeUp(items: Pick<InventoryItem, "rarity">[]): TradeUpError | null {
  if (items.length === 0) return "empty";
  if (items.some((i) => i.rarity === "gold")) return "gold";
  const first = items[0].rarity;
  if (items.some((i) => i.rarity !== first)) return "mixed";
  if (items.length !== TRADE_UP_COUNT) return "count";
  return null;
}

/** Pula możliwych wyników: wszystkie przedmioty z wszystkich skrzynek o podanej rzadkości. */
export function tradeUpPool(cases: CaseDef[], rarity: Rarity): Skin[] {
  return cases.flatMap((c) => c.items.filter((i) => i.rarity === rarity));
}

/**
 * Wykonuje kontrakt Trade Up: 10 przedmiotów tej samej rzadkości → 1 losowy przedmiot
 * z następnego poziomu. Wynik nie może być StatTrak. Zwraca null dla niepoprawnego wyboru.
 */
export function executeTradeUp(
  cases: CaseDef[],
  items: InventoryItem[],
  rng: Rng = secureRandom
): InventoryItem | null {
  if (validateTradeUp(items) !== null) return null;
  const rarity = items[0].rarity;
  const next = TRADE_UP_NEXT[rarity];
  if (!next) return null;
  const pool = tradeUpPool(cases, next);
  if (pool.length === 0) return null;

  const base = pool[Math.floor(rng() * pool.length)];
  const { float, wear } = rollWear(base.minFloat, base.maxFloat, rng);
  const uid =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? `${Date.now()}-${globalThis.crypto.randomUUID().slice(0, 8)}`
      : `${Date.now()}-${Math.floor(rng() * 0xffffffff).toString(36)}`;

  return {
    uid,
    caseSlug: "trade-up",
    caseName: "Trade Up Contract",
    skinId: base.id,
    name: base.name,
    weapon: base.weapon,
    finish: base.finish,
    rarity: base.rarity,
    wear,
    float,
    price: priceForWear(base.price, wear, false),
    image: base.image,
    statTrak: false,
    wonAt: Date.now(),
  };
}

/** Kolejność rzadkości od najczęstszej do najrzadszej (do UI). */
export const TRADE_UP_RARITIES = RARITY_ORDER;

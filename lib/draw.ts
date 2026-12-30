import type { CaseDef, InventoryItem, Rarity, Skin, Wear } from "./types";
import { WEAR_RANGES } from "./types";

/**
 * Official-like CS2 case rarity odds (sum = 100%).
 * These are used for the SIMULATOR ONLY.
 */
export const RARITY_ODDS: Record<Rarity, number> = {
  milspec: 79.92,
  restricted: 15.98,
  classified: 3.2,
  covert: 0.64,
  gold: 0.26,
};

export const STATTRAK_CHANCE = 0.1; // 10%

/** Pick a rarity based on the configured odds. */
export function rollRarity(): Rarity {
  const roll = Math.random() * 100;
  let acc = 0;
  for (const [rarity, chance] of Object.entries(RARITY_ODDS) as [Rarity, number][]) {
    acc += chance;
    if (roll < acc) return rarity;
  }
  return "milspec";
}

/** Pick a random element from an array. */
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Generate a float within [min, max) and map it to a wear name. */
export function rollWear(minFloat: number, maxFloat: number): { float: number; wear: Wear } {
  // Float is drawn within the skin's possible range.
  const float = minFloat + Math.random() * (maxFloat - minFloat);
  const wear = floatToWear(float);
  return { float: clampFloat(float), wear };
}

export function floatToWear(float: number): Wear {
  for (const r of WEAR_RANGES) {
    if (float < r.max || (r.name === "Battle-Scarred" && float <= 1)) return r.name;
  }
  return "Battle-Scarred";
}

function clampFloat(n: number): number {
  // Keep a realistic 5-decimal representation.
  return Math.round(n * 100000) / 100000;
}

/** Simple wear price multiplier so the economy feels alive. */
export function priceForWear(base: number, wear: Wear, statTrak: boolean): number {
  const wearMult: Record<Wear, number> = {
    "Factory New": 1.8,
    "Minimal Wear": 1.25,
    "Field-Tested": 1.0,
    "Well-Worn": 0.85,
    "Battle-Scarred": 0.7,
  };
  const stMult = statTrak ? 2.2 : 1;
  const value = base * (wearMult[wear] ?? 1) * stMult;
  return Math.round(value * 100) / 100;
}

export function rollStatTrak(skin: Skin): boolean {
  if (skin.statTrak === false) return false;
  // Gold (knives/gloves) in real CS2 cannot be StatTrak in the usual way; we keep it off.
  if (skin.rarity === "gold") return false;
  return Math.random() < STATTRAK_CHANCE;
}

/**
 * Open a case: roll rarity, pick an item of that rarity from the case,
 * roll wear + StatTrak, compute price. Falls back gracefully if a rarity
 * tier is empty (picks from the closest available tier).
 */
export function openCase(caseDef: CaseDef): InventoryItem {
  const rarity = rollRarity();
  const skin = pickSkinOfRarity(caseDef, rarity);
  const { float, wear } = rollWear(skin.minFloat, skin.maxFloat);
  const statTrak = rollStatTrak(skin);
  const price = priceForWear(skin.price, wear, statTrak);

  return {
    uid: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    caseSlug: caseDef.slug,
    caseName: caseDef.name,
    skinId: skin.id,
    name: skin.name,
    weapon: skin.weapon,
    finish: skin.finish,
    rarity: skin.rarity,
    wear,
    float,
    price,
    image: skin.image,
    statTrak,
    wonAt: Date.now(),
  };
}

function pickSkinOfRarity(caseDef: CaseDef, rarity: Rarity): Skin {
  const pool = caseDef.items.filter((i) => i.rarity === rarity);
  if (pool.length > 0) return pick(pool);
  // Fallback: pick from any lower tier available (shouldn't happen with proper data).
  const order: Rarity[] = ["milspec", "restricted", "classified", "covert", "gold"];
  const idx = order.indexOf(rarity);
  for (let d = 1; d < order.length; d++) {
    const down = order[idx - d];
    const up = order[idx + d];
    if (down) {
      const p = caseDef.items.filter((i) => i.rarity === down);
      if (p.length) return pick(p);
    }
    if (up) {
      const p = caseDef.items.filter((i) => i.rarity === up);
      if (p.length) return pick(p);
    }
  }
  return caseDef.items[0];
}

/** Build the visual roller strip: many random items + the winner at a fixed index. */
export function buildRollerStrip(caseDef: CaseDef, winner: InventoryItem, length = 60, winnerIndex = 50): Skin[] {
  const strip: Skin[] = [];
  for (let i = 0; i < length; i++) {
    if (i === winnerIndex) {
      // Use a skin object matching the winner for the tile.
      strip.push({
        id: winner.skinId,
        name: winner.name,
        weapon: winner.weapon,
        finish: winner.finish,
        rarity: winner.rarity,
        minFloat: 0,
        maxFloat: 1,
        price: winner.price,
        image: winner.image,
      });
    } else {
      // Bias the strip visually toward common items, like real cases feel.
      const r = rollRarity();
      strip.push(pickSkinOfRarity(caseDef, r));
    }
  }
  return strip;
}

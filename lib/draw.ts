import type { CaseDef, InventoryItem, Rarity, Skin, Wear } from "./types";
import { WEAR_RANGES } from "./types";

/**
 * Oficjalnie brzmiące szanse rzadkości w CS2 (suma = 100%).
 * Używane WYŁĄCZNIE w symulatorze. Wartości są stałe — nie modyfikować.
 */
export const RARITY_ODDS: Record<Rarity, number> = {
  milspec: 79.92,
  restricted: 15.98,
  classified: 3.2,
  covert: 0.64,
  gold: 0.26,
};

export const STATTRAK_CHANCE = 0.1; // 10%

/** Funkcja losująca zwracająca liczbę z przedziału [0, 1). */
export type Rng = () => number;

let cryptoBuffer: Uint32Array | null = null;

/**
 * Domyślne źródło losowości: kryptograficzny generator przeglądarki
 * (Web Crypto, crypto.getRandomValues). Poza przeglądarką (SSR, testy
 * w środowisku Node bez Web Crypto) następuje bezpieczny fallback do Math.random.
 * Rozkład i logika losowania pozostają bez zmian.
 */
export function secureRandom(): number {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
    if (!cryptoBuffer) cryptoBuffer = new Uint32Array(1);
    globalThis.crypto.getRandomValues(cryptoBuffer);
    return cryptoBuffer[0] / 4294967296;
  }
  return Math.random();
}

/**
 * Losuje rzadkość według skonfigurowanych szans.
 * Logika: skumulowane przedziały [0, 79.92), [79.92, 95.90), [95.90, 99.10),
 * [99.10, 99.74), [99.74, 100).
 */
export function rollRarity(rng: Rng = secureRandom): Rarity {
  const roll = rng() * 100;
  let acc = 0;
  for (const [rarity, chance] of Object.entries(RARITY_ODDS) as [Rarity, number][]) {
    acc += chance;
    if (roll < acc) return rarity;
  }
  return "milspec";
}

/** Wybiera losowy element z tablicy. */
function pick<T>(arr: T[], rng: Rng = secureRandom): T {
  return arr[Math.floor(rng() * arr.length)];
}

/** Losuje float z przedziału [minFloat, maxFloat) i mapuje go na nazwę stanu zużycia. */
export function rollWear(minFloat: number, maxFloat: number, rng: Rng = secureRandom): { float: number; wear: Wear } {
  const float = minFloat + rng() * (maxFloat - minFloat);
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
  // Zachowujemy realistyczną reprezentację z 5 miejscami po przecinku.
  return Math.round(n * 100000) / 100000;
}

/** Prosty mnożnik ceny za stan zużycia i StatTrak. */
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

export function rollStatTrak(skin: Skin, rng: Rng = secureRandom): boolean {
  if (skin.statTrak === false) return false;
  // Przedmioty Specjalne (nóż/rękawice) nie otrzymują StatTrak w tym symulatorze.
  if (skin.rarity === "gold") return false;
  return rng() < STATTRAK_CHANCE;
}

function makeUid(rng: Rng): string {
  const rand =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID().slice(0, 8)
      : Math.floor(rng() * 0xffffffff).toString(36);
  return `${Date.now()}-${rand}`;
}

/**
 * Otwiera skrzynkę: losuje rzadkość, przedmiot z tej rzadkości, float, StatTrak i cenę.
 * Gdyby poziom rzadkości był pusty, wybiera z najbliższego dostępnego poziomu.
 */
export function openCase(caseDef: CaseDef, rng: Rng = secureRandom): InventoryItem {
  const rarity = rollRarity(rng);
  const skin = pickSkinOfRarity(caseDef, rarity, rng);
  const { float, wear } = rollWear(skin.minFloat, skin.maxFloat, rng);
  const statTrak = rollStatTrak(skin, rng);
  const price = priceForWear(skin.price, wear, statTrak);
  const now = Date.now();

  return {
    uid: makeUid(rng),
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
    wonAt: now,
  };
}

function pickSkinOfRarity(caseDef: CaseDef, rarity: Rarity, rng: Rng = secureRandom): Skin {
  const pool = caseDef.items.filter((i) => i.rarity === rarity);
  if (pool.length > 0) return pick(pool, rng);
  // Fallback: najbliższy dostępny poziom (nie powinien wystąpić przy poprawnych danych).
  const order: Rarity[] = ["milspec", "restricted", "classified", "covert", "gold"];
  const idx = order.indexOf(rarity);
  for (let d = 1; d < order.length; d++) {
    const down = order[idx - d];
    const up = order[idx + d];
    if (down) {
      const p = caseDef.items.filter((i) => i.rarity === down);
      if (p.length) return pick(p, rng);
    }
    if (up) {
      const p = caseDef.items.filter((i) => i.rarity === up);
      if (p.length) return pick(p, rng);
    }
  }
  return caseDef.items[0];
}

/** Buduje wizualny pasek rolki: losowe przedmioty + zwycięzca pod stałym indeksem. */
export function buildRollerStrip(
  caseDef: CaseDef,
  winner: InventoryItem,
  length = 60,
  winnerIndex = 50,
  rng: Rng = secureRandom
): Skin[] {
  const strip: Skin[] = [];
  for (let i = 0; i < length; i++) {
    if (i === winnerIndex) {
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
      // Wizualnie pasek jest przechylony w stronę częstszych przedmiotów.
      const r = rollRarity(rng);
      strip.push(pickSkinOfRarity(caseDef, r, rng));
    }
  }
  return strip;
}

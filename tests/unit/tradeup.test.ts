import { describe, expect, test } from "bun:test";
import { CASES, getCaseBySlug } from "@/lib/cases";
import { openCase, priceForWear } from "@/lib/draw";
import {
  executeTradeUp,
  TRADE_UP_COUNT,
  TRADE_UP_NEXT,
  tradeUpPool,
  validateTradeUp,
} from "@/lib/tradeup";
import type { InventoryItem, Rarity } from "@/lib/types";
import { constantRng, seededRng } from "./helpers";

const CASE = getCaseBySlug("neon-drift")!;

function makeItems(rarity: Rarity, count = TRADE_UP_COUNT): InventoryItem[] {
  return Array.from({ length: count }, (_, i) => ({
    uid: `uid-${rarity}-${i}`,
    caseSlug: CASE.slug,
    caseName: CASE.name,
    skinId: `skin-${i}`,
    name: `Test | ${i}`,
    weapon: "Test",
    finish: String(i),
    rarity,
    wear: "Field-Tested",
    float: 0.2,
    price: 1,
    image: "/images/skins/skin-1.png",
    statTrak: false,
    wonAt: Date.now(),
  }));
}

describe("zasady kontraktu Trade Up", () => {
  test("stałe: 10 przedmiotów i mapa następnego poziomu", () => {
    expect(TRADE_UP_COUNT).toBe(10);
    expect(TRADE_UP_NEXT).toEqual({
      milspec: "restricted",
      restricted: "classified",
      classified: "covert",
      covert: "gold",
    });
  });

  test("validateTradeUp: pusta lista → empty", () => {
    expect(validateTradeUp([])).toBe("empty");
  });

  test("validateTradeUp: przedmiot Specjalny → gold", () => {
    const items = [...makeItems("milspec", 9), ...makeItems("gold", 1)];
    expect(validateTradeUp(items)).toBe("gold");
  });

  test("validateTradeUp: mieszane rzadkości → mixed", () => {
    const items = [...makeItems("milspec", 9), ...makeItems("restricted", 1)];
    expect(validateTradeUp(items)).toBe("mixed");
  });

  test("validateTradeUp: zła liczba przedmiotów → count", () => {
    expect(validateTradeUp(makeItems("milspec", 9))).toBe("count");
    expect(validateTradeUp(makeItems("milspec", 11))).toBe("count");
    expect(validateTradeUp(makeItems("milspec", 1))).toBe("count");
  });

  test("validateTradeUp: 10 przedmiotów tej samej rzadkości (bez gold) → null", () => {
    for (const rarity of ["milspec", "restricted", "classified", "covert"] as Rarity[]) {
      expect(validateTradeUp(makeItems(rarity, 10))).toBeNull();
    }
  });

  test("pula wyników obejmuje wszystkie skrzynki i właściwą rzadkość", () => {
    const perCase: Record<Rarity, number> = { milspec: 5, restricted: 3, classified: 2, covert: 2, gold: 2 };
    for (const rarity of ["milspec", "restricted", "classified", "covert", "gold"] as Rarity[]) {
      const pool = tradeUpPool(CASES, rarity);
      expect(pool.length).toBe(CASES.length * perCase[rarity]);
      expect(pool.every((s) => s.rarity === rarity)).toBe(true);
    }
  });
});

describe("executeTradeUp", () => {
  test("niepoprawny wybór zwraca null (brak zmian w ekwipunku)", () => {
    expect(executeTradeUp(CASES, [])).toBeNull();
    expect(executeTradeUp(CASES, makeItems("milspec", 9))).toBeNull();
    expect(executeTradeUp(CASES, [...makeItems("milspec", 9), ...makeItems("gold", 1)])).toBeNull();
    expect(executeTradeUp(CASES, [...makeItems("milspec", 9), ...makeItems("covert", 1)])).toBeNull();
  });

  test("10 Mil-Spec → jeden Restricted, bez StatTrak, cena wg wzoru", () => {
    const rng = seededRng(10);
    const pool = tradeUpPool(CASES, "restricted");
    const poolIds = new Set(pool.map((s) => s.id));
    // rng: [wybór z puli, float] — dla każdego wywołania
    for (let i = 0; i < 100; i++) {
      const out = executeTradeUp(CASES, makeItems("milspec"), rng)!;
      expect(out).not.toBeNull();
      expect(out.rarity).toBe("restricted");
      expect(out.statTrak).toBe(false);
      expect(out.caseSlug).toBe("trade-up");
      expect(poolIds.has(out.skinId)).toBe(true);
      const base = pool.find((s) => s.id === out.skinId)!;
      expect(out.price).toBe(priceForWear(base.price, out.wear, false));
      expect(out.float).toBeGreaterThanOrEqual(base.minFloat);
      expect(out.float).toBeLessThan(base.maxFloat);
      expect(out.uid.length).toBeGreaterThan(4);
    }
  });

  test("mapowanie poziomów: restricted → classified, classified → covert, covert → gold", () => {
    const rng = seededRng(20);
    expect(executeTradeUp(CASES, makeItems("restricted"), rng)!.rarity).toBe("classified");
    expect(executeTradeUp(CASES, makeItems("classified"), rng)!.rarity).toBe("covert");
    const gold = executeTradeUp(CASES, makeItems("covert"), rng)!;
    expect(gold.rarity).toBe("gold");
    expect(gold.statTrak).toBe(false);
  });

  test("wynik nigdy nie jest StatTrak, nawet gdy rng sprzyjałby StatTrak", () => {
    // rng = 0 → pierwszy przedmiot z puli, float minimalny, ewentualny StatTrak spełniony
    const out = executeTradeUp(CASES, makeItems("milspec"), constantRng(0))!;
    expect(out.statTrak).toBe(false);
    expect(out.rarity).toBe("restricted");
    expect(out.float).toBe(0);
    expect(out.wear).toBe("Factory New");
    const first = tradeUpPool(CASES, "restricted")[0];
    expect(out.skinId).toBe(first.id);
    expect(out.price).toBe(priceForWear(first.price, "Factory New", false));
  });

  test("przedmioty z różnych skrzynek tej samej rzadkości są dozwolone", () => {
    const items = [
      ...Array.from({ length: 5 }, () => openCase(CASES[0], constantRng(0.1))),
      ...Array.from({ length: 5 }, () => openCase(CASES[1], constantRng(0.1))),
    ];
    // constantRng(0.1) → rzadkość milspec (0.1*100 = 10 < 79.92)
    expect(items.every((i) => i.rarity === "milspec")).toBe(true);
    expect(validateTradeUp(items)).toBeNull();
    const out = executeTradeUp(CASES, items, seededRng(3));
    expect(out).not.toBeNull();
    expect(out!.rarity).toBe("restricted");
  });

  test("rozkład wyników jest zbliżony do równomiernego w puli", () => {
    const pool = tradeUpPool(CASES, "restricted");
    const counts = new Map<string, number>();
    const rng = seededRng(4242);
    const runs = 4000;
    for (let i = 0; i < runs; i++) {
      const out = executeTradeUp(CASES, makeItems("milspec"), rng)!;
      counts.set(out.skinId, (counts.get(out.skinId) ?? 0) + 1);
    }
    expect(counts.size).toBe(pool.length);
    const expected = runs / pool.length;
    for (const c of counts.values()) {
      // 4 sigma dla rozkładu dwumianowego (n=4000, p=1/24)
      const sd = Math.sqrt(runs * (1 / pool.length) * (1 - 1 / pool.length));
      expect(Math.abs(c - expected)).toBeLessThan(4.5 * sd);
    }
  });
});

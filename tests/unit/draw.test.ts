import { describe, expect, test } from "bun:test";
import {
  buildRollerStrip,
  floatToWear,
  openCase,
  priceForWear,
  RARITY_ODDS,
  rollRarity,
  rollStatTrak,
  rollWear,
  secureRandom,
  STATTRAK_CHANCE,
} from "@/lib/draw";
import { CASES, getCaseBySlug } from "@/lib/cases";
import { RARITY_ORDER, type Rarity } from "@/lib/types";
import { constantRng, proportionSd, seededRng, sequenceRng } from "./helpers";

const CASE = getCaseBySlug("neon-drift")!;

describe("szanse rzadkości (bez zmian względem oryginału)", () => {
  test("wartości są dokładnie takie jak w specyfikacji", () => {
    expect(RARITY_ODDS).toEqual({
      milspec: 79.92,
      restricted: 15.98,
      classified: 3.2,
      covert: 0.64,
      gold: 0.26,
    });
    expect(STATTRAK_CHANCE).toBe(0.1);
  });

  test("suma szans wynosi 100%", () => {
    const sum = RARITY_ORDER.reduce((acc, r) => acc + RARITY_ODDS[r], 0);
    expect(sum).toBeCloseTo(100, 10);
  });

  test("katalog ma 8 skrzynek, każda po 14 przedmiotów w 5 poziomach", () => {
    expect(CASES.length).toBe(8);
    for (const c of CASES) {
      expect(c.items.length).toBe(14);
      const counts: Record<Rarity, number> = { milspec: 0, restricted: 0, classified: 0, covert: 0, gold: 0 };
      for (const item of c.items) counts[item.rarity] += 1;
      expect(counts).toEqual({ milspec: 5, restricted: 3, classified: 2, covert: 2, gold: 2 });
    }
  });
});

describe("rollRarity — granice przedziałów", () => {
  // roll = rng() * 100; przedziały: [0, 79.92), [79.92, 95.90), [95.90, 99.10), [99.10, 99.74), [99.74, 100)
  const cases: [number, Rarity][] = [
    [0, "milspec"],
    [0.5, "milspec"],
    [0.7991, "milspec"],
    [0.7993, "restricted"],
    [0.85, "restricted"],
    [0.9589, "restricted"],
    [0.9592, "classified"],
    [0.97, "classified"],
    [0.9909, "classified"],
    [0.9912, "covert"],
    [0.9973, "covert"],
    [0.9976, "gold"],
    [0.999999, "gold"],
  ];

  for (const [value, expected] of cases) {
    test(`rng=${value} → ${expected}`, () => {
      expect(rollRarity(constantRng(value))).toBe(expected);
    });
  }
});

describe("floatToWear i rollWear", () => {
  test("progi stanu zużycia", () => {
    expect(floatToWear(0)).toBe("Factory New");
    expect(floatToWear(0.069999)).toBe("Factory New");
    expect(floatToWear(0.07)).toBe("Minimal Wear");
    expect(floatToWear(0.149999)).toBe("Minimal Wear");
    expect(floatToWear(0.15)).toBe("Field-Tested");
    expect(floatToWear(0.379999)).toBe("Field-Tested");
    expect(floatToWear(0.38)).toBe("Well-Worn");
    expect(floatToWear(0.449999)).toBe("Well-Worn");
    expect(floatToWear(0.45)).toBe("Battle-Scarred");
    expect(floatToWear(1)).toBe("Battle-Scarred");
  });

  test("rollWear mapuje rng na zakres [minFloat, maxFloat) i zaokrągla do 5 miejsc", () => {
    const r = rollWear(0.1, 0.3, constantRng(0.5));
    expect(r.float).toBe(0.2);
    expect(r.wear).toBe("Field-Tested");
    expect(rollWear(0, 1, constantRng(0.2499)).wear).toBe("Field-Tested");
    expect(rollWear(0, 1, constantRng(0.9)).wear).toBe("Battle-Scarred");
  });
});

describe("priceForWear", () => {
  test("mnożniki stanu zużycia i StatTrak", () => {
    expect(priceForWear(10, "Factory New", false)).toBe(18);
    expect(priceForWear(10, "Minimal Wear", false)).toBe(12.5);
    expect(priceForWear(10, "Field-Tested", false)).toBe(10);
    expect(priceForWear(10, "Well-Worn", false)).toBe(8.5);
    expect(priceForWear(10, "Battle-Scarred", false)).toBe(7);
    expect(priceForWear(10, "Field-Tested", true)).toBe(22);
    expect(priceForWear(0.18, "Factory New", true)).toBe(0.71); // 0.18 * 1.8 * 2.2 = 0.7128 → 0.71
  });
});

describe("rollStatTrak", () => {
  const normalSkin = CASE.items.find((i) => i.rarity === "milspec" && i.statTrak !== false)!;
  const goldSkin = CASE.items.find((i) => i.rarity === "gold")!;

  test("10% progu: rng < 0.1 daje StatTrak", () => {
    expect(rollStatTrak(normalSkin, constantRng(0.0999))).toBe(true);
    expect(rollStatTrak(normalSkin, constantRng(0.1))).toBe(false);
    expect(rollStatTrak(normalSkin, constantRng(0.5))).toBe(false);
  });

  test("przedmioty Specjalne nigdy nie dostają StatTrak", () => {
    expect(rollStatTrak(goldSkin, constantRng(0))).toBe(false);
    expect(rollStatTrak({ ...goldSkin, statTrak: true }, constantRng(0))).toBe(false);
  });

  test("statTrak: false blokuje wariant", () => {
    expect(rollStatTrak({ ...normalSkin, statTrak: false }, constantRng(0))).toBe(false);
  });
});

describe("openCase", () => {
  test("zwraca kompletny przedmiot zgodny z rzadkością i ceną", () => {
    const rng = seededRng(42);
    for (let i = 0; i < 300; i++) {
      const item = openCase(CASE, rng);
      expect(item.caseSlug).toBe(CASE.slug);
      expect(item.caseName).toBe(CASE.name);
      expect(CASE.items.some((s) => s.id === item.skinId)).toBe(true);
      const skin = CASE.items.find((s) => s.id === item.skinId)!;
      expect(item.rarity).toBe(skin.rarity);
      expect(item.name).toBe(skin.name);
      expect(item.price).toBe(priceForWear(skin.price, item.wear, item.statTrak));
      expect(item.float).toBeGreaterThanOrEqual(skin.minFloat);
      expect(item.float).toBeLessThan(skin.maxFloat);
      expect(item.wear).toBe(floatToWear(item.float));
      expect(item.uid.length).toBeGreaterThan(4);
      expect(item.wonAt).toBeGreaterThan(0);
      if (skin.rarity === "gold") expect(item.statTrak).toBe(false);
    }
  });

  test("deterministyczny rng daje deterministyczny wynik (poza uid/wonAt)", () => {
    const a = openCase(CASE, sequenceRng([0.05, 0.3, 0.9, 0.05]));
    const b = openCase(CASE, sequenceRng([0.05, 0.3, 0.9, 0.05]));
    expect(a.skinId).toBe(b.skinId);
    expect(a.rarity).toBe(b.rarity);
    expect(a.float).toBe(b.float);
    expect(a.price).toBe(b.price);
    expect(a.statTrak).toBe(b.statTrak);
  });
});

describe("rozkład losowania (test statystyczny, 200 000 otwarć)", () => {
  const N = 200_000;
  const counts: Record<Rarity, number> = { milspec: 0, restricted: 0, classified: 0, covert: 0, gold: 0 };
  let nonGold = 0;
  let statTrak = 0;
  const rng = seededRng(20261230);
  for (let i = 0; i < N; i++) {
    const item = openCase(CASE, rng);
    counts[item.rarity] += 1;
    if (item.rarity !== "gold") {
      nonGold += 1;
      if (item.statTrak) statTrak += 1;
    }
  }

  for (const rarity of RARITY_ORDER) {
    test(`częstość ${rarity} zgadza się z RARITY_ODDS (${RARITY_ODDS[rarity]}%)`, () => {
      const p = RARITY_ODDS[rarity] / 100;
      const observed = counts[rarity] / N;
      const tolerance = 4.5 * proportionSd(p, N);
      expect(Math.abs(observed - p)).toBeLessThan(tolerance);
    });
  }

  test("StatTrak trafia się w ok. 10% przypadków (poza Specjalnymi)", () => {
    const rate = statTrak / nonGold;
    const tolerance = 4.5 * proportionSd(0.1, nonGold);
    expect(Math.abs(rate - STATTRAK_CHANCE)).toBeLessThan(tolerance);
  });
});

describe("buildRollerStrip", () => {
  test("ma zadaną długość, zwycięzcę pod wskazanym indeksem i przedmioty z tej skrzynki", () => {
    const winner = openCase(CASE, seededRng(7));
    const strip = buildRollerStrip(CASE, winner, 48, 36, seededRng(99));
    expect(strip.length).toBe(48);
    expect(strip[36].id).toBe(winner.skinId);
    expect(strip[36].price).toBe(winner.price);
    expect(strip[36].rarity).toBe(winner.rarity);
    const validIds = new Set(CASE.items.map((i) => i.id));
    strip.forEach((skin, i) => {
      if (i !== 36) expect(validIds.has(skin.id)).toBe(true);
    });
  });
});

describe("secureRandom", () => {
  test("zwraca liczby z przedziału [0, 1)", () => {
    for (let i = 0; i < 1000; i++) {
      const v = secureRandom();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  test("w środowisku z Web Crypto korzysta z crypto.getRandomValues", () => {
    let calls = 0;
    const original = globalThis.crypto.getRandomValues;
    // Podmieniamy na chwilę funkcję, żeby potwierdzić użycie Web Crypto.
    (globalThis.crypto as { getRandomValues: typeof original }).getRandomValues = ((arr: Uint32Array) => {
      calls += 1;
      arr[0] = 0x80000000;
      return arr;
    }) as typeof original;
    try {
      const v = secureRandom();
      expect(calls).toBe(1);
      expect(v).toBe(0.5);
    } finally {
      (globalThis.crypto as { getRandomValues: typeof original }).getRandomValues = original;
    }
  });
});

import { describe, expect, test } from "bun:test";
import {
  accumulate,
  createAccumulator,
  distribution,
  estimate,
  finalize,
  simulateOpens,
} from "@/lib/calc";
import { RARITY_ODDS, openCase } from "@/lib/draw";
import { CASES, getCaseBySlug } from "@/lib/cases";
import { RARITY_ORDER, type Rarity } from "@/lib/types";
import { proportionSd, seededRng } from "./helpers";

const CASE = getCaseBySlug("neon-drift")!;

describe("estimate — szacunek matematyczny zgodny z /odds", () => {
  test("cel Specjalny (nóż/rękawice): p = 0,26% → średnio 1/p otwarć", () => {
    const e = estimate(10, "gold");
    expect(e.probability).toBeCloseTo(RARITY_ODDS.gold / 100, 12);
    expect(e.probability).toBeCloseTo(0.0026, 12);
    expect(e.avgOpens).toBeCloseTo(1 / 0.0026, 8); // 384,615...
    expect(e.avgOpens).toBeCloseTo(384.615384615, 6);
    expect(e.avgCost).toBeCloseTo(10 / 0.0026, 6); // 3846,15...
    expect(e.avgCost).toBeCloseTo(3846.153846, 4);
  });

  test("cel Utajniony: p = 0,64% → średnio 156,25 otwarć", () => {
    const e = estimate(10, "covert");
    expect(e.probability).toBeCloseTo(RARITY_ODDS.covert / 100, 12);
    expect(e.probability).toBeCloseTo(0.0064, 12);
    expect(e.avgOpens).toBeCloseTo(156.25, 10);
    expect(e.avgCost).toBeCloseTo(1562.5, 10);
  });

  test("koszt skaluje się liniowo z ceną skrzynki", () => {
    const cheap = estimate(CASES[0].price, "gold");
    const doubled = estimate(CASES[0].price * 2, "gold");
    expect(doubled.avgCost).toBeCloseTo(cheap.avgCost * 2, 8);
    expect(doubled.avgOpens).toBeCloseTo(cheap.avgOpens, 12);
  });
});

describe("symulacja 10 000 otwarć", () => {
  test("wynik jest kompletny i spójny arytmetycznie", () => {
    const r = simulateOpens(CASE, "gold", 10_000, seededRng(1));
    expect(r.opens).toBe(10_000);
    expect(r.target).toBe("gold");
    expect(r.spent).toBe(24_900); // 2.49 USD × 10 000
    expect(r.balance).toBeCloseTo(r.value - r.spent, 2);
    expect(r.hitRate).toBeCloseTo(r.hits / 10_000, 12);
    expect(r.counts.gold).toBe(r.hits);
    expect(r.hits).toBeGreaterThanOrEqual(0);
    expect(r.hits).toBeLessThanOrEqual(10_000);
    if (r.hits > 0) {
      expect(r.avgOpensPerHit).toBeCloseTo(10_000 / r.hits, 10);
      expect(r.avgCostPerHit).toBeCloseTo(r.spent / r.hits, 8);
    } else {
      expect(r.avgOpensPerHit).toBeNull();
      expect(r.avgCostPerHit).toBeNull();
    }
    if (r.hits === 0) expect(r.best).not.toBeNull();
  });

  test("rozkład rzadkości sumuje się do 100% i pokrywa wszystkie poziomy", () => {
    const r = simulateOpens(CASE, "covert", 10_000, seededRng(2));
    expect(r.counts.covert).toBe(r.hits);
    const dist = distribution(r);
    expect(dist.map((d) => d.rarity)).toEqual(RARITY_ORDER);
    const totalShare = dist.reduce((acc, d) => acc + d.share, 0);
    expect(totalShare).toBeCloseTo(1, 10);
    const totalCount = dist.reduce((acc, d) => acc + d.count, 0);
    expect(totalCount).toBe(10_000);
    for (const d of dist) expect(d.share).toBeCloseTo(d.count / 10_000, 12);
  });

  test("częstość trafień w 100 000 otwarć jest zgodna z /odds dla każdego celu", () => {
    const N = 100_000;
    const targets: { target: "gold" | "covert"; p: number }[] = [
      { target: "gold", p: RARITY_ODDS.gold / 100 },
      { target: "covert", p: RARITY_ODDS.covert / 100 },
    ];
    for (const { target, p } of targets) {
      const r = simulateOpens(CASE, target, N, seededRng(1234 + (target === "gold" ? 0 : 1)));
      expect(r.hits).toBe(r.counts[target]);
      const tolerance = 4.5 * proportionSd(p, N);
      expect(Math.abs(r.hitRate - p)).toBeLessThan(tolerance);
    }
  });
});

describe("accumulate / finalize — porcje symulacji (postęp w UI)", () => {
  test("20 porcji po 500 otwarć daje identyczny wynik jak jedno wywołanie", () => {
    const whole = simulateOpens(CASE, "gold", 10_000, seededRng(555));

    const acc = createAccumulator("gold");
    const rng = seededRng(555);
    for (let i = 0; i < 20; i++) accumulate(acc, CASE, 500, rng);
    const chunked = finalize(acc);

    expect(chunked.opens).toBe(whole.opens);
    expect(chunked.hits).toBe(whole.hits);
    expect(chunked.spent).toBe(whole.spent);
    expect(chunked.value).toBe(whole.value);
    expect(chunked.balance).toBe(whole.balance);
    expect(chunked.counts).toEqual(whole.counts);
    expect(chunked.best?.skinId).toBe(whole.best?.skinId);
    expect(chunked.best?.price).toBe(whole.best?.price);
    expect(chunked.best?.float).toBe(whole.best?.float);
  });

  test("akumulator zlicza wartość, najlepszy przedmiot i najlepszy w każdej rzadkości", () => {
    const acc = createAccumulator("gold");
    accumulate(acc, CASE, 2_000, seededRng(77));
    const accChunk = createAccumulator("gold");
    const itemsRng = seededRng(77);
    const items = Array.from({ length: 2_000 }, () => openCase(CASE, itemsRng));
    accumulate(accChunk, CASE, 2_000, seededRng(77));
    const r = finalize(acc);
    expect(r.value).toBeGreaterThan(0);
    expect(r.spent).toBeCloseTo(2_000 * CASE.price, 2);
    expect(r.best).not.toBeNull();
    // Najlepszy przedmiot to faktycznie najdroższy z wylosowanych.
    const maxPrice = Math.max(...items.map((i) => i.price));
    expect(r.best!.price).toBe(maxPrice);
    for (const rarity of RARITY_ORDER) {
      if (r.counts[rarity] > 0) {
        const best = r.bestByRarity[rarity];
        expect(best).toBeDefined();
        expect(best!.rarity).toBe(rarity as Rarity);
        const maxOfRarity = Math.max(...items.filter((i) => i.rarity === rarity).map((i) => i.price));
        expect(best!.price).toBe(maxOfRarity);
      }
    }
    const sumCounts = RARITY_ORDER.reduce((s, rarity) => s + r.counts[rarity], 0);
    expect(sumCounts).toBe(2_000);
    // Suma wartości to suma cen wszystkich wylosowanych przedmiotów.
    const expectedValue = Math.round(items.reduce((s, i) => s + i.price, 0) * 100) / 100;
    expect(r.value).toBeCloseTo(expectedValue, 2);
    expect(finalize(accChunk).value).toBeCloseTo(expectedValue, 2);
  });

  test("pusty akumulator finalizuje się bez błędów", () => {
    const r = finalize(createAccumulator("covert"));
    expect(r.opens).toBe(0);
    expect(r.hits).toBe(0);
    expect(r.hitRate).toBe(0);
    expect(r.avgOpensPerHit).toBeNull();
    expect(r.best).toBeNull();
    expect(r.balance).toBe(0);
  });
});

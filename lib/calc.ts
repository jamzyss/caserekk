import type { CaseDef, InventoryItem, Rarity } from "./types";
import { RARITY_ORDER } from "./types";
import { openCase, RARITY_ODDS, secureRandom, type Rng } from "./draw";

export type CalcTarget = "gold" | "covert";

export interface CalcEstimate {
  /** Prawdopodobieństwo trafienia w pojedynczym otwarciu (0–1). */
  probability: number;
  /** Oczekiwana liczba otwarć do pierwszego trafienia (1 / p). */
  avgOpens: number;
  /** Oczekiwany koszt (avgOpens × cena skrzynki). */
  avgCost: number;
}

/** Matematyczny szacunek: średnia liczba otwarć i koszt trafienia w cel. */
export function estimate(casePrice: number, target: CalcTarget): CalcEstimate {
  const probability = RARITY_ODDS[target] / 100;
  const avgOpens = 1 / probability;
  return { probability, avgOpens, avgCost: avgOpens * casePrice };
}

export interface SimResult {
  opens: number;
  target: CalcTarget;
  hits: number;
  spent: number;
  value: number;
  balance: number;
  hitRate: number;
  avgOpensPerHit: number | null;
  avgCostPerHit: number | null;
  best: InventoryItem | null;
  counts: Record<Rarity, number>;
  /** Najlepszy przedmiot w każdej rzadkości (do podglądu). */
  bestByRarity: Partial<Record<Rarity, InventoryItem>>;
}

export interface SimAccumulator {
  target: CalcTarget;
  opens: number;
  hits: number;
  spent: number;
  value: number;
  best: InventoryItem | null;
  bestByRarity: Partial<Record<Rarity, InventoryItem>>;
  counts: Record<Rarity, number>;
}

export function createAccumulator(target: CalcTarget): SimAccumulator {
  return {
    target,
    opens: 0,
    hits: 0,
    spent: 0,
    value: 0,
    best: null,
    bestByRarity: {},
    counts: { milspec: 0, restricted: 0, classified: 0, covert: 0, gold: 0 },
  };
}

/** Dodaje do akumulatora `count` kolejnych otwarć (używane też przez UI do progresu). */
export function accumulate(acc: SimAccumulator, caseDef: CaseDef, count: number, rng: Rng = secureRandom): void {
  for (let i = 0; i < count; i++) {
    const item = openCase(caseDef, rng);
    acc.opens += 1;
    acc.spent += caseDef.price;
    acc.value += item.price;
    acc.counts[item.rarity] += 1;
    if (item.rarity === acc.target) acc.hits += 1;
    if (!acc.best || item.price > acc.best.price) acc.best = item;
    const prev = acc.bestByRarity[item.rarity];
    if (!prev || item.price > prev.price) acc.bestByRarity[item.rarity] = item;
  }
}

/** Zamienia akumulator na kompletny, sformatowalny wynik symulacji. */
export function finalize(acc: SimAccumulator): SimResult {
  const spent = Math.round(acc.spent * 100) / 100;
  const value = Math.round(acc.value * 100) / 100;
  return {
    opens: acc.opens,
    target: acc.target,
    hits: acc.hits,
    spent,
    value,
    balance: Math.round((value - spent) * 100) / 100,
    hitRate: acc.opens > 0 ? acc.hits / acc.opens : 0,
    avgOpensPerHit: acc.hits > 0 ? acc.opens / acc.hits : null,
    avgCostPerHit: acc.hits > 0 ? spent / acc.hits : null,
    best: acc.best,
    counts: { ...acc.counts },
    bestByRarity: { ...acc.bestByRarity },
  };
}

/** Synchroniczna symulacja N otwarć (używana w testach i w kodzie poza UI). */
export function simulateOpens(
  caseDef: CaseDef,
  target: CalcTarget,
  opens = 10000,
  rng: Rng = secureRandom
): SimResult {
  const acc = createAccumulator(target);
  accumulate(acc, caseDef, opens, rng);
  return finalize(acc);
}

/** Rozkład rzadkości w próbie jako procenty (sumują się do 100%). */
export function distribution(result: SimResult): { rarity: Rarity; count: number; share: number }[] {
  return RARITY_ORDER.map((rarity) => ({
    rarity,
    count: result.counts[rarity],
    share: result.opens > 0 ? result.counts[rarity] / result.opens : 0,
  }));
}

import type { Rng } from "@/lib/draw";

/**
 * Deterministyczny generator pseudolosowy (mulberry32) do testów.
 * Zwraca liczby z przedziału [0, 1) — takie samo kontraktowe API jak secureRandom.
 */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generator zwracający stałą wartość (do testów granic). */
export function constantRng(value: number): Rng {
  return () => value;
}

/** Generator zwracający kolejne wartości z listy (cyklicznie). */
export function sequenceRng(values: number[]): Rng {
  let i = 0;
  return () => {
    const v = values[i % values.length];
    i += 1;
    return v;
  };
}

/** Wariancja próbki proporcji: odchylenie standardowe dla p i n. */
export function proportionSd(p: number, n: number): number {
  return Math.sqrt((p * (1 - p)) / n);
}

import type { InventoryItem } from "./types";

const KEY = "caserek_inventory_v1";
const STATS_KEY = "caserek_stats_v1";

export interface Stats {
  casesOpened: number;
  totalValueWon: number;
}

export function loadInventory(): InventoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInventory(items: InventoryItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function loadStats(): Stats {
  if (typeof window === "undefined") return { casesOpened: 0, totalValueWon: 0 };
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { casesOpened: 0, totalValueWon: 0 };
    return { casesOpened: 0, totalValueWon: 0, ...JSON.parse(raw) };
  } catch {
    return { casesOpened: 0, totalValueWon: 0 };
  }
}

export function saveStats(stats: Stats) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function addToInventory(item: InventoryItem): { items: InventoryItem[]; stats: Stats } {
  const items = [item, ...loadInventory()];
  const stats = loadStats();
  stats.casesOpened += 1;
  stats.totalValueWon = Math.round((stats.totalValueWon + item.price) * 100) / 100;
  saveInventory(items);
  saveStats(stats);
  return { items, stats };
}

export function removeFromInventory(uid: string): InventoryItem[] {
  const items = loadInventory().filter((i) => i.uid !== uid);
  saveInventory(items);
  return items;
}

export function clearInventory(): InventoryItem[] {
  saveInventory([]);
  return [];
}

export function inventoryTotal(items: InventoryItem[]): number {
  return Math.round(items.reduce((s, i) => s + i.price, 0) * 100) / 100;
}

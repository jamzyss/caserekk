import type { InventoryItem, Rarity, Wear } from "./types";

/**
 * Trwałość danych w przeglądarce.
 * Jedno konto danych = jeden klucz z wersją schematu. Odczyt jest zawsze
 * zabezpieczony (uszkodzony JSON, brakujące pola, zły typ → bezpieczny fallback).
 */
export const STORAGE_KEY = "caserek_state";
export const SCHEMA_VERSION = 2 as const;

/** Klucze z wersji 1.0/1.1 — czytane tylko raz, przy migracji. */
export const LEGACY_INVENTORY_KEY = "caserek_inventory_v1";
export const LEGACY_STATS_KEY = "caserek_stats_v1";
export const LEGACY_PREFS = {
  lang: "caserek_lang",
  cashMode: "caserek_cashmode",
  currency: "caserek_currency",
  sound: "caserek_sound",
  fastMode: "caserek_fastmode",
} as const;

export interface Stats {
  casesOpened: number;
  totalValueWon: number;
}

export interface PersistedState {
  version: typeof SCHEMA_VERSION;
  inventory: InventoryItem[];
  stats: Stats;
}

export const EMPTY_STATS: Stats = { casesOpened: 0, totalValueWon: 0 };

const RARITIES: Rarity[] = ["milspec", "restricted", "classified", "covert", "gold"];
const WEARS: Wear[] = ["Factory New", "Minimal Wear", "Field-Tested", "Well-Worn", "Battle-Scarred"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Sprawdza kompletność i typy zapisanego przedmiotu. */
export function isValidItem(v: unknown): v is InventoryItem {
  if (!isRecord(v)) return false;
  return (
    typeof v.uid === "string" &&
    v.uid.length > 0 &&
    typeof v.caseSlug === "string" &&
    typeof v.caseName === "string" &&
    typeof v.skinId === "string" &&
    typeof v.name === "string" &&
    typeof v.weapon === "string" &&
    typeof v.finish === "string" &&
    typeof v.rarity === "string" &&
    (RARITIES as string[]).includes(v.rarity) &&
    typeof v.wear === "string" &&
    (WEARS as string[]).includes(v.wear) &&
    typeof v.float === "number" &&
    Number.isFinite(v.float) &&
    typeof v.price === "number" &&
    Number.isFinite(v.price) &&
    typeof v.image === "string" &&
    typeof v.statTrak === "boolean" &&
    typeof v.wonAt === "number" &&
    Number.isFinite(v.wonAt)
  );
}

function sanitizeStats(v: unknown): Stats {
  if (!isRecord(v)) return { ...EMPTY_STATS };
  const opened = Number(v.casesOpened);
  const won = Number(v.totalValueWon);
  return {
    casesOpened: Number.isFinite(opened) && opened > 0 ? Math.floor(opened) : 0,
    totalValueWon: Number.isFinite(won) && won > 0 ? Math.round(won * 100) / 100 : 0,
  };
}

function readJSON(key: string): unknown {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): boolean {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    // Prywatny tryb / brak miejsca / zablokowane ciasteczka — działamy dalej w pamięci.
    return false;
  }
}

/**
 * Wczytuje stan z localStorage.
 * 1. Aktualny schemat (version: 2).
 * 2. Migracja z kluczy v1 (caserek_inventory_v1 / caserek_stats_v1).
 * 3. Wszystko inne → pusty, bezpieczny stan.
 */
export function loadState(): { inventory: InventoryItem[]; stats: Stats } {
  const current = readJSON(STORAGE_KEY);
  if (isRecord(current) && current.version === SCHEMA_VERSION) {
    const inventory = Array.isArray(current.inventory) ? current.inventory.filter(isValidItem) : [];
    return { inventory, stats: sanitizeStats(current.stats) };
  }

  // Migracja v1 → v2 (stare dane nie miały wersji ani walidacji).
  const legacyInventory = readJSON(LEGACY_INVENTORY_KEY);
  const legacyStats = readJSON(LEGACY_STATS_KEY);
  if (Array.isArray(legacyInventory) || isRecord(legacyStats)) {
    const inventory = Array.isArray(legacyInventory) ? legacyInventory.filter(isValidItem) : [];
    return { inventory, stats: sanitizeStats(legacyStats) };
  }

  return { inventory: [], stats: { ...EMPTY_STATS } };
}

/** Zapisuje stan; nigdy nie rzuca wyjątku (np. przekroczony limit localStorage). */
export function saveState(state: { inventory: InventoryItem[]; stats: Stats }): boolean {
  const payload: PersistedState = {
    version: SCHEMA_VERSION,
    inventory: state.inventory,
    stats: state.stats,
  };
  try {
    return safeSet(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    return false;
  }
}

/** Usuwa dane bieżące i legacy (reset z potwierdzeniem w UI). */
export function clearState(): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    for (const key of [STORAGE_KEY, LEGACY_INVENTORY_KEY, LEGACY_STATS_KEY]) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignorujemy — stan w pamięci i tak zostanie wyczyszczony przez provider
  }
}

export function inventoryTotal(items: InventoryItem[]): number {
  return Math.round(items.reduce((s, i) => s + i.price, 0) * 100) / 100;
}

import { afterEach, describe, expect, test } from "bun:test";
import {
  clearState,
  EMPTY_STATS,
  inventoryTotal,
  isValidItem,
  LEGACY_INVENTORY_KEY,
  LEGACY_STATS_KEY,
  loadState,
  saveState,
  SCHEMA_VERSION,
  STORAGE_KEY,
} from "@/lib/inventory";
import type { InventoryItem } from "@/lib/types";

function validItem(overrides: Partial<InventoryItem> = {}): InventoryItem {
  return {
    uid: "123-abc",
    caseSlug: "neon-drift",
    caseName: "Neon Drift Case",
    skinId: "neon-drift-ms-0",
    name: "MP9 | Storm",
    weapon: "MP9",
    finish: "Storm",
    rarity: "milspec",
    wear: "Field-Tested",
    float: 0.21,
    price: 0.18,
    image: "/images/skins/skin-1.png",
    statTrak: false,
    wonAt: 1700000000000,
    ...overrides,
  };
}

/** Minimalny mock localStorage dla środowiska testowego Bun (bez DOM). */
function installLocalStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  const mock = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  };
  (globalThis as unknown as { window?: unknown }).window = { localStorage: mock };
  return store;
}

afterEach(() => {
  delete (globalThis as unknown as { window?: unknown }).window;
});

describe("isValidItem", () => {
  test("akceptuje poprawny przedmiot", () => {
    expect(isValidItem(validItem())).toBe(true);
  });

  test("odrzuca brakujące pola, złe typy i nieznane wartości", () => {
    expect(isValidItem(null)).toBe(false);
    expect(isValidItem("x")).toBe(false);
    expect(isValidItem([])).toBe(false);
    expect(isValidItem(validItem({ uid: "" }))).toBe(false);
    expect(isValidItem({ ...validItem(), rarity: "legendary" })).toBe(false);
    expect(isValidItem({ ...validItem(), wear: "Broken" })).toBe(false);
    expect(isValidItem({ ...validItem(), price: Number.NaN })).toBe(false);
    expect(isValidItem({ ...validItem(), float: Number.POSITIVE_INFINITY })).toBe(false);
    expect(isValidItem({ ...validItem(), statTrak: "false" })).toBe(false);
    const { name: _name, ...withoutName } = validItem();
    expect(isValidItem(withoutName)).toBe(false);
  });
});

describe("loadState / saveState / clearState", () => {
  test("bez localStorage zwraca pusty, bezpieczny stan", () => {
    const s = loadState();
    expect(s.inventory).toEqual([]);
    expect(s.stats).toEqual(EMPTY_STATS);
  });

  test("zapisuje stan z wersją schematu i odczytuje go z powrotem", () => {
    const store = installLocalStorage();
    const item = validItem();
    const ok = saveState({ inventory: [item], stats: { casesOpened: 3, totalValueWon: 0.54 } });
    expect(ok).toBe(true);
    expect(store.has(STORAGE_KEY)).toBe(true);
    const raw = JSON.parse(store.get(STORAGE_KEY)!);
    expect(raw.version).toBe(SCHEMA_VERSION);
    expect(raw.inventory).toHaveLength(1);

    const loaded = loadState();
    expect(loaded.inventory).toEqual([item]);
    expect(loaded.stats).toEqual({ casesOpened: 3, totalValueWon: 0.54 });
  });

  test("uszkodzony JSON nie wyrzuca wyjątku — zwraca stan pusty", () => {
    installLocalStorage({ [STORAGE_KEY]: "{to nie jest json" });
    const s = loadState();
    expect(s.inventory).toEqual([]);
    expect(s.stats).toEqual(EMPTY_STATS);
  });

  test("filtruje uszkodzone przedmioty i sanityzuje statystyki", () => {
    installLocalStorage({
      [STORAGE_KEY]: JSON.stringify({
        version: SCHEMA_VERSION,
        inventory: [validItem(), { foo: "bar" }, null, 42, validItem({ uid: "u2", price: 5 })],
        stats: { casesOpened: -5, totalValueWon: "abc" },
      }),
    });
    const s = loadState();
    expect(s.inventory.map((i) => i.uid)).toEqual(["123-abc", "u2"]);
    expect(s.stats).toEqual(EMPTY_STATS);
  });

  test("stan z inną wersją schematu nie jest czytany jako aktualny", () => {
    installLocalStorage({
      [STORAGE_KEY]: JSON.stringify({ version: 1, inventory: [validItem()], stats: { casesOpened: 9, totalValueWon: 9 } }),
    });
    const s = loadState();
    expect(s.inventory).toEqual([]);
    expect(s.stats).toEqual(EMPTY_STATS);
  });

  test("migruje dane z kluczy v1 (legacy) do nowego odczytu", () => {
    installLocalStorage({
      [LEGACY_INVENTORY_KEY]: JSON.stringify([validItem({ uid: "legacy-1" }), { broken: true }]),
      [LEGACY_STATS_KEY]: JSON.stringify({ casesOpened: 12, totalValueWon: 3.5 }),
    });
    const s = loadState();
    expect(s.inventory.map((i) => i.uid)).toEqual(["legacy-1"]);
    expect(s.stats).toEqual({ casesOpened: 12, totalValueWon: 3.5 });
  });

  test("saveState nie rzuca, gdy localStorage jest zablokowane (przekroczony limit)", () => {
    installLocalStorage();
    (window as unknown as { localStorage: { setItem: () => void } }).localStorage.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    expect(saveState({ inventory: [validItem()], stats: EMPTY_STATS })).toBe(false);
  });

  test("clearState usuwa dane bieżące i legacy", () => {
    const store = installLocalStorage({
      [STORAGE_KEY]: "{}",
      [LEGACY_INVENTORY_KEY]: "[]",
      [LEGACY_STATS_KEY]: "{}",
      other: "keep",
    });
    clearState();
    expect(store.has(STORAGE_KEY)).toBe(false);
    expect(store.has(LEGACY_INVENTORY_KEY)).toBe(false);
    expect(store.has(LEGACY_STATS_KEY)).toBe(false);
    expect(store.get("other")).toBe("keep");
  });
});

describe("inventoryTotal", () => {
  test("sumuje ceny z dokładnością do groszy", () => {
    expect(inventoryTotal([])).toBe(0);
    expect(
      inventoryTotal([
        validItem({ uid: "a", price: 0.1 }),
        validItem({ uid: "b", price: 0.2 }),
        validItem({ uid: "c", price: 1.25 }),
      ])
    ).toBe(1.55);
  });
});

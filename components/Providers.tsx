"use client";

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { messages, type Lang } from "@/lib/i18n";
import type { InventoryItem } from "@/lib/types";
import { loadInventory, loadStats, saveInventory, saveStats, type Stats } from "@/lib/inventory";

interface AppCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof typeof messages.pl) => any;
  inventory: InventoryItem[];
  stats: Stats;
  addItem: (item: InventoryItem) => void;
  sellItem: (uid: string) => InventoryItem | null;
  cashMode: boolean;
  setCashMode: (v: boolean) => void;
  mounted: boolean;
}

const Ctx = createContext<AppCtx | null>(null);

const LANG_KEY = "caserek_lang";
const CASH_KEY = "caserek_cashmode";

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("pl");
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<Stats>({ casesOpened: 0, totalValueWon: 0 });
  const [cashMode, setCashModeState] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLang = (localStorage.getItem(LANG_KEY) as Lang) || "pl";
    setLangState(savedLang === "en" ? "en" : "pl");
    setInventory(loadInventory());
    const s = loadStats();
    // Seed a community-feeling counter if fresh.
    if (s.casesOpened === 0) {
      const seeded = { casesOpened: 128473, totalValueWon: 0 };
      saveStats(seeded);
      setStats(seeded);
    } else {
      setStats(s);
    }
    setCashModeState(localStorage.getItem(CASH_KEY) === "1");
    setMounted(true);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
  }, []);

  const setCashMode = useCallback((v: boolean) => {
    setCashModeState(v);
    localStorage.setItem(CASH_KEY, v ? "1" : "0");
  }, []);

  const t = useCallback((key: keyof typeof messages.pl) => {
    return messages[lang][key] ?? messages.pl[key];
  }, [lang]);

  const addItem = useCallback((item: InventoryItem) => {
    setInventory((prev) => {
      const next = [item, ...prev];
      saveInventory(next);
      return next;
    });
    setStats((prev) => {
      const next = {
        casesOpened: prev.casesOpened + 1,
        totalValueWon: Math.round((prev.totalValueWon + item.price) * 100) / 100,
      };
      saveStats(next);
      return next;
    });
  }, []);

  const sellItem = useCallback((uid: string) => {
    let sold: InventoryItem | null = null;
    setInventory((prev) => {
      const found = prev.find((i) => i.uid === uid) || null;
      sold = found;
      const next = prev.filter((i) => i.uid !== uid);
      saveInventory(next);
      return next;
    });
    return sold;
  }, []);

  const value = useMemo(() => ({ lang, setLang, t, inventory, stats, addItem, sellItem, cashMode, setCashMode, mounted }), [lang, setLang, t, inventory, stats, addItem, sellItem, cashMode, setCashMode, mounted]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within Providers");
  return ctx;
}

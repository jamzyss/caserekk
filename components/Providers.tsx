"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { flushPendingTransition } from "@/lib/viewTransition";
import { messages, type Lang, type Messages, type MsgKey } from "@/lib/i18n";
import type { InventoryItem } from "@/lib/types";
import { clearState, EMPTY_STATS, LEGACY_PREFS, loadState, saveState, type Stats } from "@/lib/inventory";
import { formatMoney, type Currency } from "@/lib/format";
import { ToastViewport, type ToastItem, type ToastTone } from "@/components/ui/Toast";

export type Translate = <K extends MsgKey>(key: K) => Messages[K];

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Czas wyświetlania w ms (domyślnie 4200). */
  duration?: number;
}

interface AppCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translate;
  /** True po odczycie localStorage (pierwszy render serwerowy i kliencki są identyczne). */
  ready: boolean;
  inventory: InventoryItem[];
  stats: Stats;
  addItem: (item: InventoryItem) => void;
  /** Dodaje wynik kontraktu Trade Up (nie zwiększa licznika otwartych skrzynek). */
  addContractResult: (item: InventoryItem) => void;
  removeItems: (uids: string[]) => void;
  resetAll: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  /** Formatuje kwotę w USD (ceny bazowe) w wybranej walucie i języku. */
  money: (usd: number) => string;
  toasts: ToastItem[];
  toast: (input: ToastInput) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<AppCtx | null>(null);

function readPref(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writePref(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Brak dostępu do localStorage — preferencja działa tylko w pamięci sesji.
  }
}

function initialLang(): Lang {
  if (typeof window === "undefined") return "pl";
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl === "en" || fromUrl === "pl") return fromUrl;
    return readPref(LEGACY_PREFS.lang) === "en" ? "en" : "pl";
  } catch {
    return "pl";
  }
}

function initialCurrency(): Currency {
  return readPref(LEGACY_PREFS.currency) === "PLN" ? "PLN" : "USD";
}

function setUrlLang(lang: Lang): void {
  try {
    const url = new URL(window.location.href);
    if (lang === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // historia niedostępna — ignorujemy
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("pl");
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<Stats>({ ...EMPTY_STATS });
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(0);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const pathname = usePathname();

  // Zakończ oczekującą tranzycję widoku po zatwierdzeniu nowej trasy.
  useEffect(() => {
    flushPendingTransition();
  }, [pathname]);

  // Odczyt preferencji i danych dopiero po zamontowaniu (spójny SSR + brak hydration mismatch).
  useEffect(() => {
    const langFromUrl = (() => {
      try {
        return new URLSearchParams(window.location.search).get("lang");
      } catch {
        return null;
      }
    })();
    const nextLang = initialLang();
    setLangState(nextLang);
    if (langFromUrl === "en" || langFromUrl === "pl") writePref(LEGACY_PREFS.lang, nextLang);
    setCurrencyState(initialCurrency());
    const loaded = loadState();
    setInventory(loaded.inventory);
    setStats(loaded.stats);
    setReady(true);
  }, []);

  // Język dokumentu dla czytników ekranu i wyszukiwarek.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Zapis stanu (z wersją schematu) po każdej zmianie; saveState nigdy nie rzuca.
  useEffect(() => {
    if (!ready) return;
    saveState({ inventory, stats });
  }, [inventory, stats, ready]);

  // Czyszczenie timerów toastów przy odmontowaniu.
  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    writePref(LEGACY_PREFS.lang, l);
    setUrlLang(l);
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    writePref(LEGACY_PREFS.currency, c);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      toastSeq.current += 1;
      const id = toastSeq.current;
      const item: ToastItem = { id, title: input.title, description: input.description, tone: input.tone };
      setToasts((prev) => [...prev.slice(-2), item]);
      const timer = setTimeout(() => dismissToast(id), input.duration ?? 4200);
      timers.current.set(id, timer);
    },
    [dismissToast]
  );

  const addItem = useCallback((item: InventoryItem) => {
    setInventory((prev) => [item, ...prev]);
    setStats((prev) => ({
      casesOpened: prev.casesOpened + 1,
      totalValueWon: Math.round((prev.totalValueWon + item.price) * 100) / 100,
    }));
  }, []);

  const addContractResult = useCallback((item: InventoryItem) => {
    setInventory((prev) => [item, ...prev]);
  }, []);

  const removeItems = useCallback((uids: string[]) => {
    if (uids.length === 0) return;
    const remove = new Set(uids);
    setInventory((prev) => prev.filter((item) => !remove.has(item.uid)));
  }, []);

  const resetAll = useCallback(() => {
    setInventory([]);
    setStats({ ...EMPTY_STATS });
    clearState();
  }, []);

  const t = useCallback(<K extends MsgKey>(key: K) => messages[lang][key] as Messages[K], [lang]);

  const money = useCallback((usd: number) => formatMoney(usd, lang, currency), [lang, currency]);

  const value = useMemo<AppCtx>(
    () => ({
      lang,
      setLang,
      t,
      ready,
      inventory,
      stats,
      addItem,
      addContractResult,
      removeItems,
      resetAll,
      currency,
      setCurrency,
      money,
      toasts,
      toast,
      dismissToast,
    }),
    [lang, setLang, t, ready, inventory, stats, addItem, addContractResult, removeItems, resetAll, currency, setCurrency, money, toasts, toast, dismissToast]
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} dismissLabel={t("close")} regionLabel={t("notifications")} />
    </Ctx.Provider>
  );
}

export function useApp(): AppCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within Providers");
  return ctx;
}

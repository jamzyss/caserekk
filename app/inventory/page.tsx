"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Providers";
import { RARITY_LABELS, RARITY_ORDER, type Rarity } from "@/lib/types";
import { formatMoney, formatFloat, cn } from "@/lib/format";

type SortKey = "newest" | "price_desc" | "price_asc" | "rarity";

export default function InventoryPage() {
  const { t, inventory, sellItem, lang } = useApp();
  const [sort, setSort] = useState<SortKey>("newest");
  const [filter, setFilter] = useState<Rarity | "all">("all");
  const [q, setQ] = useState("");

  const total = useMemo(() => inventory.reduce((a, i) => a + i.price, 0), [inventory]);

  const items = useMemo(() => {
    let list = [...inventory];
    if (filter !== "all") list = list.filter((i) => i.rarity === filter);
    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter((i) => i.name.toLowerCase().includes(s) || i.caseName.toLowerCase().includes(s));
    }
    switch (sort) {
      case "price_desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "price_asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "rarity":
        list.sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity));
        break;
      default:
        list.sort((a, b) => b.wonAt - a.wonAt);
    }
    return list;
  }, [inventory, filter, sort, q]);

  const sellAllVisible = () => {
    // Sell visible items (filtered view) for convenience.
    for (const item of items) sellItem(item.uid);
  };

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{t("inventory")}</h1>
          <p className="mt-2 text-gray-400">
            {lang === "pl"
              ? "Twoje wirtualne przedmioty wylosowane w symulatorze. Zapisane lokalnie w przeglądarce."
              : "Your virtual items won in the simulator. Saved locally in your browser."}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="panel px-5 py-4 min-w-[140px]">
            <div className="text-xs text-gray-400 uppercase tracking-wider">{t("items")}</div>
            <div className="mt-1 text-2xl font-bold text-white">{inventory.length}</div>
          </div>
          <div className="panel px-5 py-4 min-w-[160px]">
            <div className="text-xs text-gray-400 uppercase tracking-wider">{t("totalValue")}</div>
            <div className="mt-1 text-2xl font-bold text-green-400">{formatMoney(total)}</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="panel p-4 mb-6 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("all")}
            className={cn("chip text-xs", filter === "all" && "border-accent/50 text-accent bg-accent/10")}
          >
            {t("filterAll")}
          </button>
          {RARITY_ORDER.map((r) => (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={cn("chip text-xs", filter === r && "bg-white/10")}
              style={filter === r ? { borderColor: RARITY_LABELS[r].color, color: RARITY_LABELS[r].color } : undefined}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: RARITY_LABELS[r].color }} />
              {lang === "pl" ? RARITY_LABELS[r].pl : RARITY_LABELS[r].en}
            </button>
          ))}
        </div>
        <div className="flex gap-3 flex-wrap">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={lang === "pl" ? "Szukaj w ekwipunku..." : "Search inventory..."}
            className="rounded-xl border border-white/10 bg-white/5 py-2 px-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-accent/50 min-w-[220px]"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-xl border border-white/10 bg-[#121b31] py-2 px-3 text-sm text-white outline-none focus:border-accent/50"
          >
            <option value="newest">{t("sortNewest")}</option>
            <option value="price_desc">{t("sortPriceDesc")}</option>
            <option value="price_asc">{t("sortPriceAsc")}</option>
            <option value="rarity">{t("sortRarity")}</option>
          </select>
          {items.length > 0 && (
            <button onClick={sellAllVisible} className="btn-secondary !py-2 !px-4 text-sm">
              {lang === "pl" ? "Sprzedaj widoczne" : "Sell visible"}
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="panel p-12 text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center text-gray-400">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M4 7h16v11a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" stroke="currentColor" strokeWidth="2"/><path d="M9 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="2"/></svg>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">{t("inventoryEmpty")}</h2>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            {lang === "pl" ? "Wylosuj coś w skrzynce, a pojawi się tutaj." : "Unbox something and it will appear here."}
          </p>
          <Link href="/" className="btn-primary">{t("openCase")}</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {items.map((item) => (
            <div
              key={item.uid}
              className="panel panel-hover p-3 flex flex-col border-b-2"
              style={{ borderBottomColor: RARITY_LABELS[item.rarity].color }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] uppercase tracking-wide font-semibold" style={{ color: RARITY_LABELS[item.rarity].color }}>
                  {lang === "pl" ? RARITY_LABELS[item.rarity].pl : RARITY_LABELS[item.rarity].en}
                </span>
                {item.statTrak && <span className="text-[10px] font-bold text-[#cf6a32]">ST</span>}
              </div>
              <div className="h-24 flex items-center justify-center">
                <img src={item.image} alt={item.name} className="max-h-full w-auto object-contain" loading="lazy" />
              </div>
              <div className="mt-2 min-w-0">
                <div className="text-[11px] text-gray-400 truncate">{item.weapon}</div>
                <div className="text-sm text-white font-medium truncate">
                  {item.statTrak ? <span className="text-[#cf6a32]">StatTrak™ </span> : null}
                  {item.finish}
                </div>
              </div>
              <div className="mt-2 text-[11px] text-gray-500 flex items-center justify-between gap-2">
                <span>{item.wear}</span>
                <span className="font-mono">{formatFloat(item.float)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-green-400">{formatMoney(item.price)}</span>
                <button
                  onClick={() => sellItem(item.uid)}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/5 text-gray-200 hover:bg-red-500/15 hover:border-red-500/40 hover:text-red-300 transition"
                >
                  {t("sell")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

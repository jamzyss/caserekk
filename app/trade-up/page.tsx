"use client";
import { useMemo, useState } from "react";
import { useApp } from "@/components/Providers";
import { CASES } from "@/lib/cases";
import { RARITY_LABELS, RARITY_ORDER, type InventoryItem, type Rarity } from "@/lib/types";
import { formatMoney, formatFloat, cn } from "@/lib/format";
import { rollWear, priceForWear } from "@/lib/draw";

const NEXT: Partial<Record<Rarity, Rarity>> = {
  milspec: "restricted",
  restricted: "classified",
  classified: "covert",
  covert: "gold",
};

export default function TradeUpPage() {
  const { t, inventory, addItem, sellItem, lang } = useApp();
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<InventoryItem | null>(null);

  const selectable = useMemo(() => inventory.filter((i) => i.rarity !== "gold"), [inventory]);
  const selectedItems = useMemo(() => selectable.filter((i) => selected.includes(i.uid)), [selectable, selected]);
  const selectedRarity = selectedItems[0]?.rarity || null;
  const canPick = (item: InventoryItem) => {
    if (selected.includes(item.uid)) return true;
    if (selected.length >= 10) return false;
    if (!selectedRarity) return item.rarity !== "gold";
    return item.rarity === selectedRarity;
  };

  const toggle = (uid: string) => {
    setResult(null);
    setSelected((prev) => prev.includes(uid) ? prev.filter((x) => x !== uid) : (prev.length < 10 ? [...prev, uid] : prev));
  };

  const doContract = () => {
    if (selectedItems.length !== 10 || !selectedRarity) return;
    const nextRarity = NEXT[selectedRarity];
    if (!nextRarity) return;
    // Pool of possible outcomes from all cases.
    const pool = CASES.flatMap((c) => c.items.filter((i) => i.rarity === nextRarity));
    if (pool.length === 0) return;
    const base = pool[Math.floor(Math.random() * pool.length)];
    const { float, wear } = rollWear(base.minFloat, base.maxFloat);
    const out: InventoryItem = {
      uid: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      caseSlug: "trade-up",
      caseName: "Trade Up Contract",
      skinId: base.id,
      name: base.name,
      weapon: base.weapon,
      finish: base.finish,
      rarity: base.rarity,
      wear,
      float,
      price: priceForWear(base.price, wear, false),
      image: base.image,
      statTrak: false,
      wonAt: Date.now(),
    };
    // Remove selected items.
    for (const it of selectedItems) sellItem(it.uid); // sellItem removes from inventory; we don't credit cash, but simplest. Better: remove directly.
    // Actually sellItem just removes - fine for sim (no balance system). But semantically it's "used". We'll accept it.
    addItem(out);
    setResult(out);
    setSelected([]);
  };

  // Fix: we used sellItem which is fine (removes). But we also need a remove without "sell" semantics; inventory context only exposes sellItem which removes. Good enough.

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">{t("tradeUpTitle")}</h1>
      <p className="text-gray-400 mb-8 max-w-2xl">{t("tradeUpDesc")}</p>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 panel p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-semibold text-white">{t("tradeUpPick")}</h2>
            <span className={cn("text-sm font-medium", selected.length === 10 ? "text-green-400" : "text-gray-400")}>{selected.length} / 10</span>
          </div>
          {selectable.length === 0 ? (
            <p className="text-gray-400">{t("inventoryEmpty")}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[560px] overflow-auto pr-1">
              {selectable.map((item) => {
                const active = selected.includes(item.uid);
                const disabled = !canPick(item);
                return (
                  <button
                    key={item.uid}
                    onClick={() => toggle(item.uid)}
                    disabled={disabled}
                    className={cn(
                      "text-left rounded-xl border p-3 transition border-b-2",
                      active ? "bg-accent/10 border-accent/60" : "bg-[#121b31] border-white/5 hover:border-white/20",
                      disabled && "opacity-35 cursor-not-allowed"
                    )}
                    style={{ borderBottomColor: RARITY_LABELS[item.rarity].color }}
                  >
                    <div className="h-20 flex items-center justify-center">
                      <img src={item.image} alt={item.name} className="max-h-full w-auto object-contain" />
                    </div>
                    <div className="mt-2 text-[10px] text-gray-400 truncate">{item.weapon}</div>
                    <div className="text-xs text-white truncate">{item.finish}</div>
                    <div className="mt-1 text-[10px]" style={{ color: RARITY_LABELS[item.rarity].color }}>{formatMoney(item.price)}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel p-6">
          <h2 className="font-semibold text-white mb-4">{lang === "pl" ? "Kontrakt" : "Contract"}</h2>
          <div className="space-y-3 text-sm text-gray-300 mb-6">
            <div className="flex justify-between"><span>{lang === "pl" ? "Wybrane" : "Selected"}</span><span className="text-white">{selected.length}/10</span></div>
            <div className="flex justify-between"><span>{lang === "pl" ? "Rzadkość" : "Rarity"}</span><span className="text-white">{selectedRarity ? (lang === "pl" ? RARITY_LABELS[selectedRarity].pl : RARITY_LABELS[selectedRarity].en) : "—"}</span></div>
            <div className="flex justify-between"><span>{lang === "pl" ? "Wynik" : "Outcome"}</span><span className="text-white">{selectedRarity && NEXT[selectedRarity] ? (lang === "pl" ? RARITY_LABELS[NEXT[selectedRarity]!].pl : RARITY_LABELS[NEXT[selectedRarity]!].en) : "—"}</span></div>
          </div>
          <button onClick={doContract} disabled={selected.length !== 10} className="btn-primary w-full disabled:opacity-40">{t("tradeUpDo")}</button>
          {selected.length > 0 && selected.length < 10 && <p className="mt-3 text-xs text-amber-300">{t("tradeUpNeed")}</p>}

          {result && (
            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-sm text-gray-400 mb-3">{t("tradeUpResult")}</p>
              <div className="rounded-xl border p-4 bg-white/5" style={{ borderColor: RARITY_LABELS[result.rarity].color + "66" }}>
                <div className="h-28 flex items-center justify-center">
                  <img src={result.image} alt={result.name} className="max-h-full w-auto object-contain" />
                </div>
                <div className="mt-2 text-xs" style={{ color: RARITY_LABELS[result.rarity].color }}>{lang === "pl" ? RARITY_LABELS[result.rarity].pl : RARITY_LABELS[result.rarity].en}</div>
                <div className="text-white font-semibold">{result.name}</div>
                <div className="text-sm text-gray-400 mt-1">{result.wear} · {formatFloat(result.float)}</div>
                <div className="text-green-400 font-bold mt-2">{formatMoney(result.price)}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

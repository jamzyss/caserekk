"use client";

import Image from "next/image";
import { useDeferredValue, useMemo, useState } from "react";
import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { Modal, Select, Skeleton } from "@/components/ui";
import { useApp } from "@/components/Providers";
import { inventoryTotal } from "@/lib/inventory";
import { formatFloat, formatNumber, wearShort, cn } from "@/lib/format";
import { RARITY_LABELS, RARITY_ORDER, type InventoryItem, type Rarity } from "@/lib/types";

type SortKey = "newest" | "priceDesc" | "priceAsc" | "rarity";
type RarityFilter = Rarity | "all";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");
}

/**
 * InventoryView — lokalny ekwipunek:
 * podsumowanie wartości, wyszukiwanie, filtr rzadkości, sortowanie, sprzedaż wirtualna
 * (pojedyncza i widocznych), reset z potwierdzeniem w dostępnym modalu oraz stany puste.
 */
export function InventoryView() {
  const { t, lang, ready, inventory, stats, money, removeItems, resetAll, toast } = useApp();
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState<RarityFilter>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [resetOpen, setResetOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);

  const total = useMemo(() => inventoryTotal(inventory), [inventory]);
  const hasData = inventory.length > 0 || stats.casesOpened > 0;

  const counts = useMemo(() => {
    const map: Record<Rarity, number> = { milspec: 0, restricted: 0, classified: 0, covert: 0, gold: 0 };
    for (const item of inventory) map[item.rarity] += 1;
    return map;
  }, [inventory]);

  const filtered = useMemo(() => {
    const q = normalize(deferredQuery.trim());
    const list = inventory.filter((item) => {
      if (rarity !== "all" && item.rarity !== rarity) return false;
      if (!q) return true;
      const haystack = normalize(`${item.weapon} ${item.finish} ${item.name} ${item.caseName} ${item.wear}`);
      return haystack.includes(q);
    });
    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "priceDesc") return b.price - a.price;
      if (sort === "priceAsc") return a.price - b.price;
      if (sort === "rarity") {
        const diff = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
        return diff !== 0 ? diff : b.price - a.price;
      }
      return b.wonAt - a.wonAt;
    });
    return sorted;
  }, [inventory, rarity, deferredQuery, sort]);

  const filtersActive = query.trim() !== "" || rarity !== "all";

  const rarityLabel = (r: Rarity) => (lang === "pl" ? RARITY_LABELS[r].pl : RARITY_LABELS[r].en);

  const sellOne = (item: InventoryItem) => {
    removeItems([item.uid]);
    toast({
      title: t("soldToast"),
      description: `${item.statTrak ? "StatTrak™ " : ""}${item.name} · ${money(item.price)}`,
      tone: "success",
    });
  };

  const sellVisible = () => {
    if (filtered.length === 0) return;
    const sum = filtered.reduce((acc, i) => acc + i.price, 0);
    removeItems(filtered.map((i) => i.uid));
    toast({
      title: t("sellAllSold"),
      description: `${formatNumber(filtered.length, lang)} × · ${money(sum)}`,
      tone: "success",
    });
  };

  const confirmReset = () => {
    resetAll();
    setResetOpen(false);
    setQuery("");
    setRarity("all");
    setSort("newest");
    toast({ title: t("resetToast"), tone: "success" });
  };

  return (
    <PageShell
      eyebrow={t("navTools")}
      title={t("inventoryTitle")}
      lead={t("inventoryDesc")}
      crumbs={[{ label: t("inventory") }]}
    >
      <div className="space-y-6">
        {/* ============ Podsumowanie ============ */}
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3" data-testid="inv-summary">
          <div className="card p-4 sm:p-5">
            <dt className="text-xs text-secondary">{t("items")}</dt>
            <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary">
              {ready ? formatNumber(inventory.length, lang) : "—"}
            </dd>
          </div>
          <div className="card p-4 sm:p-5">
            <dt className="text-xs text-secondary">{t("totalValue")}</dt>
            <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary">
              {ready ? money(total) : "—"}
            </dd>
          </div>
          <div className="card p-4 sm:p-5">
            <dt className="text-xs text-secondary">{t("statYourOpens")}</dt>
            <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary">
              {ready ? formatNumber(stats.casesOpened, lang) : "—"}
            </dd>
          </div>
        </dl>

        {/* ============ Ładowanie (odczyt localStorage) ============ */}
        {!ready && (
          <div aria-busy="true">
            <Skeleton className="h-24 w-full" />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-[268px] w-full" />
              ))}
            </div>
          </div>
        )}

        {/* ============ Pusty ekwipunek ============ */}
        {ready && inventory.length === 0 && (
          <div className="card flex flex-col items-start gap-4 p-6 sm:p-8" data-testid="inv-empty">
            <span className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-accent-2">
              <Icon name="inbox" size={20} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-primary">{t("inventoryEmptyTitle")}</h2>
              <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-secondary">
                {t("inventoryEmptyDesc")} {t("statYourValue")}: {money(0)}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/" className="btn-primary">
                {t("emptyCta")}
                <Icon name="arrowRight" size={16} />
              </Link>
              {hasData && (
                <button type="button" className="btn-danger" onClick={() => setResetOpen(true)}>
                  <Icon name="trash" size={16} />
                  {t("resetInventory")}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ============ Filtry + lista ============ */}
        {ready && inventory.length > 0 && (
          <>
            <section className="card p-4 sm:p-5" aria-label={`${t("filterAll")} / ${t("sort")}`}>
              <div className="grid gap-3 md:grid-cols-12 md:items-end">
                <div className="md:col-span-5">
                  <label htmlFor="inv-search" className="mb-1.5 block text-xs font-medium text-secondary">
                    {t("search")}
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-meta">
                      <Icon name="search" size={16} />
                    </span>
                    <input
                      id="inv-search"
                      type="search"
                      inputMode="search"
                      autoComplete="off"
                      className="input pl-9"
                      placeholder={t("searchInventory")}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      data-testid="inv-search"
                    />
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label htmlFor="inv-rarity" className="mb-1.5 block text-xs font-medium text-secondary">
                    {t("rarity")}
                  </label>
                  <select
                    id="inv-rarity"
                    className="select"
                    value={rarity}
                    onChange={(e) => setRarity(e.target.value as RarityFilter)}
                  >
                    <option value="all">
                      {t("filterAll")} ({formatNumber(inventory.length, lang)})
                    </option>
                    {[...RARITY_ORDER].reverse().map((r) => (
                      <option key={r} value={r} disabled={counts[r] === 0}>
                        {rarityLabel(r)} ({formatNumber(counts[r], lang)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <label htmlFor="inv-sort" className="mb-1.5 block text-xs font-medium text-secondary">
                    {t("sort")}
                  </label>
                  <select
                    id="inv-sort"
                    className="select"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                  >
                    <option value="newest">{t("sortNewest")}</option>
                    <option value="priceDesc">{t("sortPriceDesc")}</option>
                    <option value="priceAsc">{t("sortPriceAsc")}</option>
                    <option value="rarity">{t("sortRarity")}</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-xs tabular text-meta" role="status" aria-live="polite">
                  {formatNumber(filtered.length, lang)} / {formatNumber(inventory.length, lang)} · {money(total)}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={sellVisible}
                    disabled={filtered.length === 0}
                    data-testid="inv-sell-visible"
                  >
                    <Icon name="coins" size={16} />
                    {t("sellAll")}
                  </button>
                  <button type="button" className="btn-danger" onClick={() => setResetOpen(true)} data-testid="inv-reset">
                    <Icon name="trash" size={16} />
                    {t("resetInventory")}
                  </button>
                </div>
              </div>
            </section>

            {filtered.length === 0 ? (
              <div className="card flex flex-col items-start gap-3 p-6" data-testid="inv-no-matches">
                <span className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-meta">
                  <Icon name="search" size={18} />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-primary">{t("noMatchesTitle")}</h2>
                  <p className="mt-1 text-sm text-secondary">{t("noMatchesDesc")}</p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setQuery("");
                    setRarity("all");
                  }}
                >
                  {t("clearFilters")}
                </button>
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5" data-testid="inv-grid">
                {filtered.map((item) => {
                  const label = RARITY_LABELS[item.rarity];
                  return (
                    <li key={item.uid} className="min-w-0">
                      <article
                        className="card flex h-full flex-col overflow-hidden"
                        data-testid="inv-item"
                        data-uid={item.uid}
                        data-rarity={item.rarity}
                      >
                        <span aria-hidden="true" className="block h-[3px] w-full shrink-0" style={{ backgroundColor: label.color }} />
                        <div className="relative flex aspect-[4/3] items-center justify-center bg-base/40 p-2.5">
                          <Image
                            src={item.image}
                            alt={`${item.statTrak ? "StatTrak™ " : ""}${item.name} — ${item.wear}`}
                            width={512}
                            height={384}
                            sizes="(min-width: 1280px) 228px, (min-width: 1024px) 22vw, (min-width: 768px) 28vw, 44vw"
                            className="h-full w-full object-contain"
                          />
                          {item.statTrak && (
                            <span className="badge absolute left-2 top-2 bg-base/85 text-[#e8a33d] ring-1 ring-[rgba(232,163,61,0.35)]">
                              StatTrak™
                            </span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                          <p className="truncate text-[11px] text-meta">{item.weapon}</p>
                          <h3 className="truncate text-sm font-semibold text-primary sm:text-[15px]" title={item.name}>
                            {item.finish}
                          </h3>
                          <p className="mt-0.5 truncate text-[11px] text-meta" title={item.caseName}>
                            {item.caseName}
                          </p>
                          <p
                            className="mt-2 text-[11px] font-medium"
                            style={{ color: label.color }}
                          >
                            {rarityLabel(item.rarity)}
                          </p>
                          <dl className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                            <dt className="text-meta">{t("wear")}</dt>
                            <dd className="font-mono tabular text-secondary">
                              {wearShort(item.wear)} · {formatFloat(item.float)}
                            </dd>
                          </dl>
                          <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2.5">
                            <span className="font-mono text-sm font-semibold tabular text-primary">{money(item.price)}</span>
                            <button
                              type="button"
                              className={cn("btn-secondary btn-sm h-9 px-3")}
                              onClick={() => sellOne(item)}
                              data-testid="inv-sell"
                              aria-label={`${t("sell")}: ${item.name} — ${money(item.price)}`}
                            >
                              {t("sell")}
                            </button>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}

            {filtersActive && filtered.length > 0 && (
              <p className="text-xs text-meta">
                {t("search")}: „{query.trim() || t("filterAll")}”
              </p>
            )}
          </>
        )}
      </div>

      {/* ============ Modal resetu (potwierdzenie) ============ */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t("resetTitle")}
        description={t("resetBody")}
        closeLabel={t("close")}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setResetOpen(false)} data-autofocus>
              {t("cancel")}
            </button>
            <button type="button" className="btn-danger" onClick={confirmReset} data-testid="inv-reset-confirm">
              <Icon name="trash" size={16} />
              {t("resetConfirm")}
            </button>
          </>
        }
      >
        <p className="flex items-start gap-2 rounded-[6px] border border-line bg-surface-2 p-3 text-xs leading-relaxed text-meta">
          <Icon name="alert" size={15} className="mt-0.5 shrink-0 text-[var(--warning)]" />
          {t("resetBody")}
        </p>
      </Modal>
    </PageShell>
  );
}

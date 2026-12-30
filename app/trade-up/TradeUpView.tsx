"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { CountUp } from "@/components/CountUp";
import { Icon } from "@/components/icons";
import { Button, Skeleton } from "@/components/ui";
import { useApp } from "@/components/Providers";
import { CASES } from "@/lib/cases";
import { RARITY_ODDS, secureRandom } from "@/lib/draw";
import { executeTradeUp, TRADE_UP_COUNT, TRADE_UP_NEXT, tradeUpPool, validateTradeUp } from "@/lib/tradeup";
import { formatFloat, formatNumber, formatPercent, wearShort, cn } from "@/lib/format";
import { RARITY_LABELS, RARITY_ORDER, type InventoryItem, type Rarity } from "@/lib/types";

const COMBINE_MS = 400;
const RARITIES_DESC: Rarity[] = [...RARITY_ORDER].reverse();

interface PendingFlip {
  rect: DOMRect;
  item: InventoryItem;
}

/**
 * TradeUpView — kontrakt Trade Up:
 * 10 widocznych slotów, wybór z lokalnego ekwipunku, animacja FLIP 250 ms (kafelek leci do slotu),
 * wykonanie: 400 ms łączenia → losowanie wyniku → reveal z licznikiem wartości.
 * Przycisk „Wykonaj kontrakt” jest zablokowany, dopóki nie ma 10 poprawnych przedmiotów,
 * a obok zawsze widnieje przyczyna blokady.
 */
export function TradeUpView() {
  const { t, lang, ready, inventory, money, removeItems, addContractResult, toast } = useApp();
  const [selected, setSelected] = useState<string[]>([]);
  const [phase, setPhase] = useState<"idle" | "combining">("idle");
  const [result, setResult] = useState<InventoryItem | null>(null);

  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFlip = useRef<PendingFlip | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const runSeq = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      runSeq.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Fokus na panelu wyniku po zakończeniu kontraktu.
  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  // Usuń z wyboru przedmioty, których już nie ma w ekwipunku (np. po sprzedaży w innej karcie).
  useEffect(() => {
    if (!ready) return;
    const present = new Set(inventory.map((i) => i.uid));
    setSelected((prev) => {
      const next = prev.filter((uid) => present.has(uid));
      return next.length === prev.length ? prev : next;
    });
  }, [inventory, ready]);

  const selectedItems = useMemo(
    () =>
      selected
        .map((uid) => inventory.find((i) => i.uid === uid))
        .filter((i): i is InventoryItem => Boolean(i)),
    [selected, inventory]
  );

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const raritiesChosen = useMemo(() => new Set(selectedItems.map((i) => i.rarity)), [selectedItems]);
  const isMixed = raritiesChosen.size > 1;
  const hasGold = selectedItems.some((i) => i.rarity === "gold");
  const uniformRarity: Rarity | null = selectedItems.length > 0 && raritiesChosen.size === 1 ? selectedItems[0].rarity : null;
  const nextRarity: Rarity | null = uniformRarity ? TRADE_UP_NEXT[uniformRarity] ?? null : null;
  const pool = useMemo(() => (nextRarity ? tradeUpPool(CASES, nextRarity) : []), [nextRarity]);

  const usableCount = inventory.filter((i) => i.rarity !== "gold").length;
  const isEmptyInventory = ready && inventory.length === 0;

  // Przyczyna blokady przycisku (pusta, gdy kontrakt można wykonać).
  let blockReason = "";
  if (!ready) blockReason = t("loading");
  else if (hasGold) blockReason = t("tradeUpDisabledMax");
  else if (isMixed) blockReason = t("tradeUpDisabledRarity");
  else if (selectedItems.length < TRADE_UP_COUNT) blockReason = t("tradeUpNeed");

  const canExecute =
    ready && phase === "idle" && blockReason === "" && validateTradeUp(selectedItems) === null;

  const rarityLabel = (r: Rarity) => (lang === "pl" ? RARITY_LABELS[r].pl : RARITY_LABELS[r].en);

  const statusText = canExecute
    ? `${rarityLabel(uniformRarity as Rarity)} → ${rarityLabel(nextRarity as Rarity)} · ${t("tradeUpPoolInfo").replace(
        "{n}",
        formatNumber(pool.length, lang)
      )}`
    : blockReason;

  // FLIP: nowy kafelek leci z listy ekwipunku do pierwszego wolnego slotu (250 ms, WAAPI).
  useEffect(() => {
    const pending = pendingFlip.current;
    pendingFlip.current = null;
    if (!pending) return;
    const index = selected.indexOf(pending.item.uid);
    const slot = index >= 0 ? slotRefs.current[index] : null;
    if (!slot) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof Element.prototype.animate !== "function") return;

    const from = pending.rect;
    const to = slot.getBoundingClientRect();
    if (from.width === 0 || to.width === 0) return;

    const clone = document.createElement("div");
    clone.setAttribute("aria-hidden", "true");
    clone.style.cssText = [
      "position:fixed",
      `left:${from.left}px`,
      `top:${from.top}px`,
      `width:${from.width}px`,
      `height:${from.height}px`,
      "z-index:70",
      "pointer-events:none",
      "border-radius:8px",
      "border:1px solid var(--accent-border)",
      "background:var(--bg-surface-3)",
      "overflow:hidden",
      "display:flex",
      "flex-direction:column",
      "box-shadow:var(--shadow-pop)",
    ].join(";");
    const bar = document.createElement("span");
    bar.style.cssText = `display:block;height:3px;flex:none;background:${RARITY_LABELS[pending.item.rarity].color}`;
    const img = document.createElement("img");
    img.src = pending.item.image;
    img.alt = "";
    img.style.cssText = "flex:1;min-height:0;width:100%;object-fit:contain;padding:4px";
    clone.append(bar, img);
    document.body.appendChild(clone);

    const dx = to.left - from.left + (to.width - from.width) / 2;
    const dy = to.top - from.top + (to.height - from.height) / 2;
    const sx = to.width / from.width;
    const sy = to.height / from.height;
    const animation = clone.animate(
      [{ transform: "translate(0, 0) scale(1)" }, { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }],
      { duration: 250, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" }
    );
    const cleanup = () => clone.remove();
    animation.onfinish = cleanup;
    animation.oncancel = cleanup;
  }, [selected]);

  const toggle = (item: InventoryItem, el: HTMLButtonElement) => {
    if (phase !== "idle") return;
    if (selectedSet.has(item.uid)) {
      setSelected((prev) => prev.filter((uid) => uid !== item.uid));
      return;
    }
    if (selected.length >= TRADE_UP_COUNT) return;
    pendingFlip.current = { rect: el.getBoundingClientRect(), item };
    setSelected((prev) => [...prev, item.uid]);
  };

  const removeFromSlot = (uid: string) => {
    if (phase !== "idle") return;
    setSelected((prev) => prev.filter((x) => x !== uid));
  };

  const clearSelection = () => {
    if (phase !== "idle") return;
    setSelected([]);
  };

  const execute = () => {
    if (!canExecute) return;
    const items = selectedItems;
    setPhase("combining");
    runSeq.current += 1;
    const myRun = runSeq.current;
    timerRef.current = setTimeout(() => {
      if (runSeq.current !== myRun) return;
      const out = executeTradeUp(CASES, items, secureRandom);
      if (!out) {
        setPhase("idle");
        return;
      }
      removeItems(items.map((i) => i.uid));
      addContractResult(out);
      setSelected([]);
      setPhase("idle");
      setResult(out);
      toast({
        title: t("tradeUpResult"),
        description: `${out.name} · ${money(out.price)}`,
        tone: out.rarity === "gold" || out.rarity === "covert" ? "success" : "default",
      });
    }, COMBINE_MS);
  };

  return (
    <PageShell
      eyebrow={t("navTools")}
      title={t("tradeUpTitle")}
      lead={t("tradeUpDesc")}
      crumbs={[{ label: t("navTradeUp") }]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ============ Lewa kolumna: sloty, wynik, wybór przedmiotów ============ */}
        <div className="min-w-0 space-y-8 lg:col-span-8">
          <section className="card p-4 sm:p-6" aria-labelledby="tu-slots-title" data-phase={phase}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="tu-slots-title" className="text-lg font-semibold text-primary">
                  {t("tradeUpSlots")}
                </h2>
                <p className="mt-1 font-mono text-xs tabular text-meta">
                  {t("tradeUpProgress")}:{" "}
                  <span className="font-semibold text-primary">
                    {formatNumber(selectedItems.length, lang)} / {formatNumber(TRADE_UP_COUNT, lang)}
                  </span>
                  {uniformRarity && nextRarity && !isMixed && (
                    <span className="ml-2 hidden sm:inline">
                      · {rarityLabel(uniformRarity)} → {rarityLabel(nextRarity)}
                    </span>
                  )}
                </p>
              </div>
              {selected.length > 0 && phase === "idle" && (
                <button type="button" className="btn-ghost btn-sm h-11" onClick={clearSelection}>
                  <Icon name="x" size={16} />
                  {t("tradeUpClear")}
                </button>
              )}
            </div>

            {/* 10 wizualnych slotów kontraktu */}
            <ol
              className={cn(
                "mt-4 grid grid-cols-5 gap-2 sm:gap-2.5 xl:grid-cols-10",
                phase === "combining" && "[&_li]:scale-95 [&_li]:opacity-35"
              )}
              data-testid="tu-slots"
              aria-label={t("tradeUpSlots")}
            >
              {Array.from({ length: TRADE_UP_COUNT }).map((_, i) => {
                const uid = selected[i];
                const item = uid ? selectedItems.find((it) => it.uid === uid) : undefined;
                const indexLabel = String(i + 1).padStart(2, "0");
                return (
                  <li key={i} className="min-w-0 transition-[opacity,transform] duration-[var(--dur-slow)] ease-[var(--ease-out)]">
                    {item ? (
                      <button
                        ref={(el) => {
                          slotRefs.current[i] = el;
                        }}
                        type="button"
                        onClick={() => removeFromSlot(item.uid)}
                        disabled={phase !== "idle"}
                        data-testid="tu-slot"
                        data-uid={item.uid}
                        aria-label={`${t("tradeUpSlot")} ${i + 1}: ${item.name} — ${t("tradeUpRemove")}`}
                        className="group relative flex h-[104px] w-full flex-col overflow-hidden rounded-[8px] border border-accent-border bg-surface-2 text-left transition-colors hover:border-strong focus-visible:outline-offset-2 sm:h-[124px]"
                      >
                        <span
                          aria-hidden="true"
                          className="block h-[3px] w-full shrink-0"
                          style={{ backgroundColor: RARITY_LABELS[item.rarity].color }}
                        />
                        <span className="flex min-h-0 flex-1 items-center justify-center p-1.5">
                          <Image
                            src={item.image}
                            alt=""
                            width={512}
                            height={384}
                            sizes="(min-width: 1280px) 110px, (min-width: 640px) 120px, 62px"
                            className="h-full w-full object-contain"
                          />
                        </span>
                        <span className="block shrink-0 border-t border-line bg-surface-1 px-1.5 py-1">
                          <span className="block truncate text-[10px] font-medium leading-tight text-primary">{item.finish}</span>
                          <span className="block truncate font-mono text-[10px] leading-tight tabular text-meta">{money(item.price)}</span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="absolute right-1 top-2 flex h-5 w-5 items-center justify-center rounded-[4px] bg-base/85 text-meta opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                        >
                          <Icon name="x" size={12} />
                        </span>
                      </button>
                    ) : (
                      <div className="flex h-[104px] w-full flex-col items-center justify-center gap-1 rounded-[8px] border border-dashed border-line bg-base/40 px-1 text-center sm:h-[124px]">
                        <span className="font-mono text-[11px] font-semibold tabular text-muted">{indexLabel}</span>
                        <Icon name="plus" size={16} className="text-muted" />
                        <span className="hidden text-[10px] leading-tight text-meta sm:block">{t("tradeUpSlotEmpty")}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>

            {/* Panel wyniku kontraktu */}
            {result && (
              <div
                ref={resultRef}
                tabIndex={-1}
                data-testid="tu-result"
                aria-labelledby="tu-result-title"
                className="anim-pop mt-5 overflow-hidden rounded-[8px] border border-line bg-surface-2 outline-none"
              >
                <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[148px_minmax(0,1fr)_auto] md:items-center md:gap-6">
                  <div className="relative mx-auto w-full max-w-[200px] overflow-hidden rounded-[8px] border border-line bg-base/60 md:mx-0">
                    <div className="flex aspect-[4/3] items-center justify-center p-2">
                      <Image
                        src={result.image}
                        alt={result.name}
                        width={512}
                        height={384}
                        sizes="(min-width: 768px) 148px, 58vw"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className="anim-bar-rise absolute inset-x-0 bottom-0 h-1"
                      style={{ backgroundColor: RARITY_LABELS[result.rarity].color }}
                    />
                  </div>

                  <div className="min-w-0 text-center md:text-left">
                    <p
                      className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
                      style={{ color: RARITY_LABELS[result.rarity].color }}
                    >
                      {t("tradeUpResult")} · {rarityLabel(result.rarity)}
                    </p>
                    <h3 id="tu-result-title" className="mt-1.5 break-words text-xl font-bold leading-tight text-primary sm:text-2xl">
                      {result.name}
                    </h3>
                    <dl className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-secondary md:justify-start">
                      <div className="inline-flex items-center gap-1.5">
                        <dt className="text-meta">{t("wear")}:</dt>
                        <dd className="font-medium text-primary">{result.wear}</dd>
                      </div>
                      <div className="inline-flex items-center gap-1.5">
                        <dt className="text-meta">{t("float")}:</dt>
                        <dd className="font-mono tabular text-primary">{formatFloat(result.float)}</dd>
                      </div>
                    </dl>
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-meta">
                      <Icon name="checkCircle" size={14} className="text-[var(--success)]" />
                      {t("tradeUpResultKept")}
                    </p>
                  </div>

                  <div className="flex flex-col items-stretch gap-2.5 md:min-w-[200px] md:items-end">
                    <p className="text-center font-mono text-2xl font-semibold tabular text-primary md:text-right">
                      <span className="sr-only">{t("value")}: </span>
                      <CountUp value={result.price} format={(n) => money(n)} duration={500} />
                    </p>
                    <button type="button" className="btn-secondary w-full" onClick={() => setResult(null)}>
                      {t("tradeUpAnother")}
                    </button>
                    <Link href="/" className="btn-primary w-full">
                      {t("tradeUpOpenCase")}
                      <Icon name="arrowRight" size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Akcje: przyczyna blokady + przycisk wykonania */}
            <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p
                id="tu-reason"
                className={cn(
                  "flex items-start gap-2 text-sm leading-snug",
                  canExecute ? "text-secondary" : "text-meta",
                  phase === "combining" && "text-accent-2"
                )}
                role="status"
                data-testid="tu-reason"
              >
                <Icon
                  name={canExecute || phase === "combining" ? "checkCircle" : "info"}
                  size={16}
                  className={cn("mt-0.5 shrink-0", canExecute ? "text-[var(--success)]" : "text-meta")}
                />
                <span>{phase === "combining" ? t("tradeUpContracting") : statusText}</span>
              </p>
              <Button
                variant="primary"
                size="lg"
                className="w-full shrink-0 sm:w-auto"
                onClick={execute}
                disabled={!canExecute}
                loading={phase === "combining"}
                loadingText={t("tradeUpContracting")}
                aria-describedby="tu-reason"
                data-testid="tu-execute"
              >
                <Icon name="repeat" size={18} />
                {t("tradeUpDo")}
              </Button>
            </div>
          </section>

          {/* ============ Wybór przedmiotów z ekwipunku ============ */}
          <section aria-labelledby="tu-pick-title">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow mb-2">{t("inventory")}</p>
                <h2 id="tu-pick-title" className="h2 text-primary">
                  {t("tradeUpPick")}
                </h2>
                <p className="mt-2 max-w-[62ch] text-sm text-secondary">{t("tradeUpNeedMore")}</p>
              </div>
              {ready && usableCount > 0 && (
                <p className="shrink-0 font-mono text-xs tabular text-meta">
                  {formatNumber(usableCount, lang)} {t("caseItemsLabel")}
                </p>
              )}
            </div>

            {!ready ? (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-busy="true">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-[176px] w-full" />
                ))}
              </div>
            ) : isEmptyInventory ? (
              <div className="card mt-5 flex flex-col items-start gap-4 p-6" data-testid="tu-empty">
                <span className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-accent-2">
                  <Icon name="inbox" size={20} />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-primary">{t("tradeUpDisabledEmpty")}</h3>
                  <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-secondary">{t("inventoryEmptyDesc")}</p>
                </div>
                <Link href="/" className="btn-primary">
                  {t("tradeUpOpenCase")}
                  <Icon name="arrowRight" size={16} />
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-7">
                {RARITIES_DESC.filter((r) => r !== "gold").map((rarity) => {
                  const items = inventory.filter((i) => i.rarity === rarity);
                  if (items.length === 0) return null;
                  const label = RARITY_LABELS[rarity];
                  const chosenHere = items.filter((i) => selectedSet.has(i.uid)).length;
                  const next = TRADE_UP_NEXT[rarity];
                  return (
                    <div key={rarity}>
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line pb-2.5">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
                          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: label.color }} />
                          {rarityLabel(rarity)}
                          <span className="font-mono text-xs font-normal text-meta">×{formatNumber(items.length, lang)}</span>
                        </h3>
                        <p className="font-mono text-[11px] text-meta">
                          {formatPercent(RARITY_ODDS[rarity] / 100, lang, 2)}
                          {next ? ` → ${rarityLabel(next)}` : ""} · {chosenHere}/{TRADE_UP_COUNT}
                        </p>
                      </div>
                      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {items.map((item) => {
                          const isSelected = selectedSet.has(item.uid);
                          const order = selected.indexOf(item.uid);
                          const full = selected.length >= TRADE_UP_COUNT && !isSelected;
                          return (
                            <li key={item.uid} className="min-w-0">
                              <button
                                type="button"
                                onClick={(e) => toggle(item, e.currentTarget)}
                                disabled={full || phase !== "idle"}
                                aria-pressed={isSelected}
                                data-testid="tu-pick"
                                data-rarity={item.rarity}
                                data-uid={item.uid}
                                className={cn(
                                  "group relative flex h-full w-full flex-col overflow-hidden rounded-[8px] border p-2.5 text-left transition-[border-color,background-color,opacity] duration-[var(--dur-fast)]",
                                  "disabled:cursor-not-allowed disabled:opacity-40",
                                  isSelected
                                    ? "border-accent-border bg-accent-soft"
                                    : "border-line bg-surface-2 hover:border-strong hover:bg-surface-3"
                                )}
                              >
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-x-0 top-0 h-[3px]"
                                  style={{ backgroundColor: label.color }}
                                />
                                <span className="relative mt-1 flex aspect-[4/3] items-center justify-center rounded-[6px] bg-base/50 p-1.5">
                                  <Image
                                    src={item.image}
                                    alt={`${item.statTrak ? "StatTrak™ " : ""}${item.name}`}
                                    width={512}
                                    height={384}
                                    sizes="(min-width: 1280px) 150px, (min-width: 640px) 26vw, 42vw"
                                    className="h-full w-full object-contain"
                                  />
                                  {isSelected && order >= 0 && (
                                    <span
                                      aria-hidden="true"
                                      className="absolute right-1 top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-[4px] bg-accent px-1 font-mono text-[10px] font-semibold tabular text-white"
                                    >
                                      {order + 1}
                                    </span>
                                  )}
                                </span>
                                <span className="mt-2.5 block truncate text-[11px] text-meta">
                                  {item.weapon}
                                  {item.statTrak && <span className="ml-1 font-mono text-[#e8a33d]">ST™</span>}
                                </span>
                                <span className="block truncate text-sm font-medium text-primary">{item.finish}</span>
                                <span className="mt-1 block font-mono text-[11px] text-meta">
                                  {wearShort(item.wear)} · {formatFloat(item.float)}
                                </span>
                                <span className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2">
                                  <span className="font-mono text-xs font-semibold tabular text-primary">{money(item.price)}</span>
                                  <span
                                    className={cn(
                                      "inline-flex h-6 w-6 items-center justify-center rounded-[4px] border",
                                      isSelected ? "border-accent-2 bg-accent-2 text-base" : "border-line text-meta"
                                    )}
                                  >
                                    <Icon name={isSelected ? "check" : "plus"} size={14} />
                                  </span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}

                {/* Przedmioty Specjalne — widoczne, ale zablokowane w kontrakcie */}
                {inventory.some((i) => i.rarity === "gold") && (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line pb-2.5">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
                        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: RARITY_LABELS.gold.color }} />
                        {rarityLabel("gold")}
                        <span className="font-mono text-xs font-normal text-meta">
                          ×{formatNumber(inventory.filter((i) => i.rarity === "gold").length, lang)}
                        </span>
                      </h3>
                      <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-meta">
                        <Icon name="lock" size={12} />
                        {t("tradeUpDisabledMax")}
                      </p>
                    </div>
                    <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                      {inventory
                        .filter((i) => i.rarity === "gold")
                        .map((item) => (
                          <li key={item.uid} className="min-w-0">
                            <div
                              className="flex h-full flex-col overflow-hidden rounded-[8px] border border-line bg-surface-2/50 p-2.5 opacity-60"
                              aria-label={`${item.name} — ${t("tradeUpDisabledMax")}`}
                            >
                              <span className="relative mt-1 flex aspect-[4/3] items-center justify-center rounded-[6px] bg-base/50 p-1.5">
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  width={512}
                                  height={384}
                                  sizes="(min-width: 1280px) 150px, (min-width: 640px) 26vw, 42vw"
                                  className="h-full w-full object-contain"
                                />
                                <span className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-[4px] border border-line bg-base/80 text-meta">
                                  <Icon name="lock" size={13} />
                                </span>
                              </span>
                              <span className="mt-2.5 block truncate text-[11px] text-meta">{item.weapon}</span>
                              <span className="block truncate text-sm font-medium text-primary">{item.finish}</span>
                              <span className="mt-2 block border-t border-line pt-2 font-mono text-xs font-semibold tabular text-primary">
                                {money(item.price)}
                              </span>
                            </div>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {usableCount === 0 && (
                  <p className="flex items-start gap-2 text-sm text-meta">
                    <Icon name="info" size={16} className="mt-0.5 shrink-0" />
                    {t("tradeUpNeedMore")}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* ============ Prawa kolumna: zasady i pula wyniku ============ */}
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-28 lg:col-span-4 lg:h-fit">
          <section className="card p-4 sm:p-6" aria-labelledby="tu-rules-title">
            <h2 id="tu-rules-title" className="text-base font-semibold text-primary">
              {t("tradeUpRulesTitle")}
            </h2>
            <ul className="mt-4 space-y-3">
              {t("tradeUpRules").map((rule, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-secondary">
                  <span className="mt-0.5 font-mono text-xs font-semibold tabular text-accent-2">0{i + 1}</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            <Link href="/odds" className="btn-secondary mt-5 w-full">
              <Icon name="barChart" size={16} />
              {t("tradeUpOddsLink")}
            </Link>
          </section>

          <section className="card p-4 sm:p-6" aria-labelledby="tu-pool-title">
            <h2 id="tu-pool-title" className="text-base font-semibold text-primary">
              {t("tradeUpOutcome")}
            </h2>
            {nextRarity && pool.length > 0 ? (
              <>
                <p className="mt-2 font-mono text-xs text-meta">
                  {t("tradeUpPoolInfo").replace("{n}", formatNumber(pool.length, lang))} · {rarityLabel(nextRarity)}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {pool.map((skin) => (
                    <li key={skin.id} className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5 text-xs last:border-0">
                      <span className="inline-flex min-w-0 items-center gap-2 text-secondary">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: RARITY_LABELS[skin.rarity].color }}
                        />
                        <span className="truncate">
                          {skin.weapon} | {skin.finish}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono tabular text-primary">
                        {formatPercent(1 / pool.length, lang, 1)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-meta">{t("tradeUpResultKept")}</p>
              </>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-secondary">{t("tradeUpNeed")}</p>
            )}
          </section>
        </aside>
      </div>

      {/* Komunikat dla czytników ekranu */}
      <p className="sr-only" role="status" aria-live="polite">
        {result ? `${t("tradeUpResult")}: ${result.name} — ${money(result.price)}` : ""}
      </p>
    </PageShell>
  );
}

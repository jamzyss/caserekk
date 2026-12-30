"use client";

import { useApp } from "./Providers";
import { RARITY_LABELS, RARITY_ORDER } from "@/lib/types";
import { RARITY_ODDS, STATTRAK_CHANCE } from "@/lib/draw";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/format";

/**
 * Tabela szans: pasek szerokości dokładnie proporcjonalnej do szansy,
 * wiersz sumy 100% oraz osobny wiersz StatTrak™ 10% z poprawnymi odstępami.
 * Kolumna paska jest ukryta na najwęższych ekranach (zostają nazwa i procent).
 */
export function OddsTable({ compact = false }: { compact?: boolean }) {
  const { t, lang } = useApp();
  const sum = RARITY_ORDER.reduce((acc, r) => acc + RARITY_ODDS[r], 0);
  const cellPad = compact ? "px-4 py-2.5" : "px-4 py-3.5";

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="table-base" style={{ minWidth: compact ? 300 : 420 }}>
          <caption className="sr-only">{t("oddsTitle")}</caption>
          <thead>
            <tr>
              <th scope="col" className={cellPad}>
                {t("rarity")}
              </th>
              <th scope="col" className={cn(cellPad, "hidden sm:table-cell")} aria-hidden="true">
                <span className="sr-only">{t("chance")}</span>
              </th>
              <th scope="col" className={cn(cellPad, "text-right")}>
                {t("chance")}
              </th>
            </tr>
          </thead>
          <tbody>
            {RARITY_ORDER.map((rarity) => {
              const odds = RARITY_ODDS[rarity];
              const label = RARITY_LABELS[rarity];
              return (
                <tr key={rarity}>
                  <th scope="row" className={cn(cellPad, "text-left font-medium text-primary")}>
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: label.color }}
                      />
                      <span className="whitespace-nowrap">{lang === "pl" ? label.pl : label.en}</span>
                    </span>
                  </th>
                  <td className={cn(cellPad, "hidden w-[45%] sm:table-cell")} aria-hidden="true">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-3">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${odds}%`, minWidth: odds > 0 ? 2 : 0, backgroundColor: label.color }}
                      />
                    </div>
                  </td>
                  <td className={cn(cellPad, "text-right font-mono font-semibold tabular text-primary")}>
                    {formatPercent(odds / 100, lang, 2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-surface-2/70">
              <th scope="row" className={cn(cellPad, "text-left text-xs font-semibold uppercase tracking-wide text-secondary")}>
                {t("sumLabel")}
              </th>
              <td className={cn(cellPad, "hidden sm:table-cell")} aria-hidden="true" />
              <td className={cn(cellPad, "text-right font-mono font-semibold tabular text-primary")}>
                {formatPercent(sum / 100, lang, 2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line bg-surface-2/40 px-4 py-3.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-primary">
            <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-strong bg-surface-3" />
            {t("statTrak")}
          </span>
          <span className="text-meta">{t("statTrakOdds")}</span>
        </div>
        <span className="font-mono font-semibold tabular text-primary">{formatPercent(STATTRAK_CHANCE, lang, 2)}</span>
      </div>
    </div>
  );
}

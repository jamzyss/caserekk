"use client";

import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { OddsTable } from "@/components/OddsTable";
import { Icon } from "@/components/icons";
import { Table } from "@/components/ui";
import { useApp } from "@/components/Providers";
import { CASES } from "@/lib/cases";
import { RARITY_ODDS } from "@/lib/draw";
import { formatNumber, formatPercent } from "@/lib/format";
import { RARITY_LABELS, RARITY_ORDER, type Rarity } from "@/lib/types";

/** Liczba przedmiotów danego poziomu w jednej skrzynce (na podstawie danych katalogu). */
const ITEMS_PER_CASE: Record<Rarity, number> = CASES[0].items.reduce(
  (acc, item) => {
    acc[item.rarity] += 1;
    return acc;
  },
  { milspec: 0, restricted: 0, classified: 0, covert: 0, gold: 0 } as Record<Rarity, number>
);

const TOTAL_ITEMS = RARITY_ORDER.reduce((sum, r) => sum + ITEMS_PER_CASE[r], 0);

/**
 * OddsView — szanse w liczbach:
 * główna tabela z paskami proporcjonalnymi do szansy i sumą 100%,
 * tabela szansy na konkretny przedmiot (0,13% dla noża/rękawic) oraz wyjaśnienie RNG.
 */
export function OddsView() {
  const { t, lang, money } = useApp();
  const rarityLabel = (r: Rarity) => (lang === "pl" ? RARITY_LABELS[r].pl : RARITY_LABELS[r].en);
  const cheapest = [...CASES].sort((a, b) => a.price - b.price)[0];

  return (
    <PageShell
      eyebrow={t("oddsEyebrow")}
      title={t("oddsTitle")}
      lead={t("oddsDesc")}
      crumbs={[{ label: t("navOdds") }]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ============ Główna tabela szans ============ */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <OddsTable />

          <p className="flex items-start gap-2 text-xs leading-relaxed text-meta">
            <Icon name="info" size={15} className="mt-0.5 shrink-0" />
            <span>{t("oddsFootnote")}</span>
          </p>

          <p className="max-w-[62ch] rounded-[8px] border border-line bg-surface-1 p-4 text-sm leading-relaxed text-secondary">
            <span className="font-medium text-primary">{t("oddsExampleTitle")}: </span>
            {t("oddsExampleBody")}{" "}
            <span className="font-mono text-xs tabular text-meta">
              ({formatPercent(RARITY_ODDS.gold / 100 / ITEMS_PER_CASE.gold, lang, 2)})
            </span>
          </p>
        </div>

        {/* ============ Wyjaśnienia ============ */}
        <aside className="min-w-0 space-y-4 lg:col-span-5">
          <section className="card p-4 sm:p-6" aria-labelledby="odds-how-title">
            <h2 id="odds-how-title" className="text-base font-semibold text-primary">
              {t("oddsHowTitle")}
            </h2>
            <ul className="mt-4 space-y-3">
              {[t("oddsPoint1"), t("oddsPoint2"), t("oddsPoint3"), t("oddsPoint4")].map((point, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-secondary">
                  <span className="mt-0.5 font-mono text-xs font-semibold tabular text-accent-2">0{i + 1}</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-4 sm:p-6" aria-labelledby="odds-rng-title">
            <h2 id="odds-rng-title" className="flex items-center gap-2 text-base font-semibold text-primary">
              <Icon name="shield" size={18} className="text-accent-2" />
              Web Crypto
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary">{t("oddsRng")}</p>
            <Link href="/methodology" className="link mt-4 inline-flex min-h-[36px] items-center gap-1.5 text-sm">
              {t("oddsMethodology")}
              <Icon name="arrowRight" size={14} />
            </Link>
          </section>

          <section className="card p-4 sm:p-6">
            <p className="text-xs leading-relaxed text-meta">
              {t("calcDesc")}{" "}
              <Link href="/calculator" className="link">
                {t("navCalculator")}
              </Link>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-meta">
              {t("oddsNote")} {t("footerRateNote")}
            </p>
          </section>
        </aside>
      </div>

      {/* ============ Szansa na konkretny przedmiot ============ */}
      <section className="mt-10" aria-labelledby="odds-per-item-title">
        <div className="max-w-[64ch]">
          <p className="eyebrow mb-2">{t("rarity")}</p>
          <h2 id="odds-per-item-title" className="h2 text-primary">
            {t("oddsPerItemTitle")}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-secondary">{t("oddsPerItemLead")}</p>
        </div>

        <div className="mt-5">
          <Table caption={`${t("oddsPerItemTitle")} — ${t("oddsTitle")}`} minWidth={520}>
            <thead>
              <tr>
                <th scope="col">{t("oddsTier")}</th>
                <th scope="col" className="text-right">
                  {t("chance")}
                </th>
                <th scope="col" className="text-right">
                  {t("oddsItemsPerCase")}
                </th>
                <th scope="col" className="text-right">
                  {t("oddsChancePerItem")}
                </th>
              </tr>
            </thead>
            <tbody>
              {[...RARITY_ORDER].reverse().map((rarity) => {
                const label = RARITY_LABELS[rarity];
                const odds = RARITY_ODDS[rarity];
                const count = ITEMS_PER_CASE[rarity];
                return (
                  <tr key={rarity}>
                    <th scope="row" className="text-left font-medium text-primary">
                      <span className="flex items-center gap-2.5">
                        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: label.color }} />
                        {rarityLabel(rarity)}
                      </span>
                    </th>
                    <td className="text-right font-mono tabular text-primary">{formatPercent(odds / 100, lang, 2)}</td>
                    <td className="text-right font-mono tabular text-secondary">{formatNumber(count, lang)}</td>
                    <td className="text-right font-mono font-semibold tabular text-primary">
                      {formatPercent(odds / 100 / count, lang, 2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-surface-2/70">
                <th scope="row" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-secondary">
                  {t("sumLabel")}
                </th>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular text-primary">{formatPercent(1, lang, 2)}</td>
                <td className="px-4 py-3 text-right font-mono tabular text-secondary">{formatNumber(TOTAL_ITEMS, lang)}</td>
                <td className="px-4 py-3 text-right font-mono text-xs text-meta">—</td>
              </tr>
            </tfoot>
          </Table>
        </div>

        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-secondary">
          <span>
            {t("statTrak")} {t("statTrakOdds")}:{" "}
            <span className="font-mono font-semibold tabular text-primary">{t("statTrakOddsValue")}</span>.
          </span>
          <span className="text-meta">
            {cheapest.name}: {money(cheapest.price)} · {t("ageNotice")}
          </span>
        </p>
      </section>
    </PageShell>
  );
}

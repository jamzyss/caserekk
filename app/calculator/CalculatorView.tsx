"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { CountUp } from "@/components/CountUp";
import { Icon } from "@/components/icons";
import { Select } from "@/components/ui/Select";
import { useApp } from "@/components/Providers";
import { CASES } from "@/lib/cases";
import {
  accumulate,
  createAccumulator,
  distribution,
  estimate as calcEstimate,
  finalize,
  type CalcTarget,
  type SimResult,
} from "@/lib/calc";
import { formatNumber, formatPercent, wearShort } from "@/lib/format";
import { RARITY_LABELS, type Rarity } from "@/lib/types";
import { cn } from "@/lib/format";

const SIM_OPENS = 10_000;
const CHUNK = 500;

interface EstimateView {
  caseName: string;
  target: CalcTarget;
  probability: number;
  avgOpens: number;
  avgCost: number;
}

const TARGETS: { value: CalcTarget; labelKey: "calcTargetGold" | "calcTargetCovert"; oddsKey: "calcTargetGoldOdds" | "calcTargetCovertOdds" }[] = [
  { value: "gold", labelKey: "calcTargetGold", oddsKey: "calcTargetGoldOdds" },
  { value: "covert", labelKey: "calcTargetCovert", oddsKey: "calcTargetCovertOdds" },
];

/**
 * Kalkulator skrzynek:
 * - Stan początkowy to pusty formularz z placeholderem wyniku (żadnych liczb przed obliczeniem).
 * - Dwa osobne pola: skrzynka (select) i cel (grupa radiowa), oba wymagane (*).
 * - Szacunek matematyczny (1/p) oraz symulacja 10 000 otwarć w porcjach z paskiem postępu.
 */
export function CalculatorView() {
  const { t, lang, money } = useApp();
  const [caseSlug, setCaseSlug] = useState("");
  const [target, setTarget] = useState<CalcTarget | "">("");
  const [estimate, setEstimate] = useState<EstimateView | null>(null);
  const [sim, setSim] = useState<{ result: SimResult; caseName: string; target: CalcTarget } | null>(null);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const runId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      runId.current += 1;
      list.forEach((id) => clearTimeout(id));
      list.length = 0;
    };
  }, []);

  const caseDef = useMemo(() => CASES.find((c) => c.slug === caseSlug), [caseSlug]);
  const valid = Boolean(caseDef && target);
  const hasResult = Boolean(estimate || sim || running);

  const targetLabel = (value: CalcTarget) => (value === "gold" ? t("calcTargetGold") : t("calcTargetCovert"));
  const rarityLabel = (rarity: Rarity) => (lang === "pl" ? RARITY_LABELS[rarity].pl : RARITY_LABELS[rarity].en);

  const computeEstimate = () => {
    if (!caseDef || !target) return;
    const est = calcEstimate(caseDef.price, target);
    setEstimate({
      caseName: caseDef.name,
      target,
      probability: est.probability,
      avgOpens: est.avgOpens,
      avgCost: est.avgCost,
    });
  };

  const runSimulation = () => {
    if (!caseDef || !target || running) return;
    runId.current += 1;
    const myRun = runId.current;
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];

    setSim(null);
    setRunning(true);
    setProgress(0);

    const def = caseDef;
    const chosenTarget = target;
    const acc = createAccumulator(chosenTarget);
    let done = 0;

    const step = () => {
      if (runId.current !== myRun) return;
      const count = Math.min(CHUNK, SIM_OPENS - done);
      accumulate(acc, def, count);
      done += count;
      setProgress(Math.round((done / SIM_OPENS) * 100));
      if (done < SIM_OPENS) {
        timers.current.push(setTimeout(step, 0));
      } else {
        setSim({ result: finalize(acc), caseName: def.name, target: chosenTarget });
        setRunning(false);
      }
    };

    timers.current.push(setTimeout(step, 30));
  };

  const resetResults = () => {
    runId.current += 1;
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
    setRunning(false);
    setProgress(0);
    setEstimate(null);
    setSim(null);
  };

  const liveSummary =
    sim && !running
      ? `${t("calcSimResult")}: ${t("calcHits")} ${formatNumber(sim.result.hits, lang)} / ${formatNumber(sim.result.opens, lang)}`
      : "";

  return (
    <PageShell
      eyebrow={t("navTools")}
      title={t("calcTitle")}
      lead={t("calcDesc")}
      crumbs={[{ label: t("navCalculator") }]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ============ Formularz ============ */}
        <form
          className="card h-fit p-4 sm:p-6 lg:col-span-5"
          onSubmit={(e) => {
            e.preventDefault();
            computeEstimate();
          }}
          aria-label={t("calcTitle")}
        >
          <Select
            id="calc-case"
            label={t("calcCase")}
            required
            requiredLabel={t("required")}
            value={caseSlug}
            onChange={(e) => setCaseSlug(e.target.value)}
            disabled={running}
          >
            <option value="">{t("calcPickCase")}</option>
            {CASES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} — {money(c.price)}
              </option>
            ))}
          </Select>

          <fieldset className="mt-5" disabled={running}>
            <legend className="text-sm font-medium text-primary">
              {t("calcTarget")}
              <span className="ml-0.5 text-accent-2" aria-hidden="true">
                *
              </span>
              <span className="sr-only"> ({t("required")})</span>
            </legend>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {TARGETS.map((opt) => {
                const checked = target === opt.value;
                return (
                  <label key={opt.value} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name="calc-target"
                      value={opt.value}
                      checked={checked}
                      onChange={() => setTarget(opt.value)}
                      required
                      className="peer sr-only"
                      disabled={running}
                    />
                    <span
                      className={cn(
                        "flex h-full items-start gap-3 rounded-[8px] border p-3.5 transition-colors duration-[var(--dur-fast)]",
                        "peer-focus-visible:[outline:2px_solid_var(--accent-2)] peer-focus-visible:[outline-offset:2px]",
                        checked ? "border-accent-border bg-accent-soft" : "border-line bg-surface-2 hover:border-strong"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                          checked ? "border-accent-2" : "border-strong"
                        )}
                      >
                        {checked && <span className="h-2 w-2 rounded-full bg-accent-2" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                          <span className="text-sm font-medium text-primary">{t(opt.labelKey)}</span>
                          <span className="font-mono text-xs font-semibold tabular text-accent-2">{t(opt.oddsKey)}</span>
                        </span>
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <p className="mt-4 text-xs text-meta">{t("requiredNote")}</p>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <button
              type="submit"
              className="btn-secondary flex-1"
              disabled={!valid || running}
              data-testid="calc-estimate"
            >
              <Icon name="calculator" size={16} />
              {t("calcCompute")}
            </button>
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={runSimulation}
              disabled={!valid || running}
              data-testid="calc-simulate"
            >
              <Icon name="zap" size={16} />
              {t("calcSimulate")}
            </button>
          </div>

          {hasResult && (
            <button type="button" className="btn-ghost mt-2.5 w-full" onClick={resetResults}>
              <Icon name="rotateCcw" size={16} />
              {t("calcReset")}
            </button>
          )}

          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-meta">
            <Icon name="info" size={15} className="mt-0.5 shrink-0" />
            <span>{t("calcFictionalNote")}</span>
          </p>
        </form>

        {/* ============ Wyniki ============ */}
        <div className="space-y-4 lg:col-span-7" data-testid="calc-results">
          {/* Stan początkowy / placeholder */}
          {!hasResult && (
            <div className="card flex flex-col items-start gap-3 p-5 sm:p-6" data-testid="calc-placeholder">
              <span className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-accent-2">
                <Icon name="calculator" size={20} />
              </span>
              <p className="max-w-[52ch] text-sm leading-relaxed text-secondary">{t("calcInitial")}</p>
            </div>
          )}

          {/* Szacunek matematyczny */}
          {estimate && (
            <section className="card overflow-hidden" data-testid="calc-estimate-result" aria-labelledby="calc-est-title">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-6">
                <div>
                  <p className="eyebrow">{t("calcEstimated")}</p>
                  <h2 id="calc-est-title" className="mt-1 text-base font-semibold text-primary">
                    {estimate.caseName} · {targetLabel(estimate.target)}
                  </h2>
                </div>
                <span className="rounded-[4px] border border-line bg-surface-2 px-2 py-1 font-mono text-[11px] text-secondary">
                  p = {formatPercent(estimate.probability, lang, 2)}
                </span>
              </div>
              <dl className="grid gap-px bg-line sm:grid-cols-2">
                <div className="bg-surface-1 p-4 sm:p-6">
                  <dt className="text-xs text-secondary">{t("calcAvgOpens")}</dt>
                  <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary sm:text-[40px]">
                    <CountUp
                      value={estimate.avgOpens}
                      format={(n) => formatNumber(Math.round(n), lang)}
                      duration={500}
                    />
                  </dd>
                </div>
                <div className="bg-surface-1 p-4 sm:p-6">
                  <dt className="text-xs text-secondary">{t("calcAvgCost")}</dt>
                  <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary sm:text-[40px]">
                    <CountUp value={estimate.avgCost} format={(n) => money(n)} duration={500} />
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {/* Symulacja: pasek postępu */}
          {running && (
            <section className="card p-4 sm:p-6" aria-label={t("calcSimulating")}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="inline-flex items-center gap-2 text-secondary">
                  <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-2" />
                  {t("calcSimulating")}
                </span>
                <span className="font-mono text-xs font-semibold tabular text-primary">
                  {formatNumber(progress, lang)}%
                </span>
              </div>
              <div
                className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-3"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                aria-valuetext={`${formatNumber(progress, lang)}%`}
                aria-label={t("calcSimulate")}
                data-testid="calc-progress"
              >
                <div
                  className="h-full w-full origin-left rounded-full bg-accent-2 transition-transform duration-150 ease-linear"
                  style={{ transform: `scaleX(${progress / 100})` }}
                />
              </div>
              <p className="mt-3 font-mono text-[11px] text-meta">
                {formatNumber(SIM_OPENS, lang)} {t("opened")} · {formatNumber(Math.round((progress / 100) * SIM_OPENS), lang)} /{" "}
                {formatNumber(SIM_OPENS, lang)}
              </p>
            </section>
          )}

          {/* Symulacja: wynik */}
          {sim && (
            <section className="card overflow-hidden" data-testid="calc-sim-result" aria-labelledby="calc-sim-title">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-6">
                <div>
                  <p className="eyebrow">{t("calcSimResult")}</p>
                  <h2 id="calc-sim-title" className="mt-1 text-base font-semibold text-primary">
                    {sim.caseName} · {targetLabel(sim.target)}
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-meta">
                  {formatNumber(sim.result.opens, lang)} {t("opened")}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-px bg-line">
                <div className="bg-surface-1 p-4 sm:p-5">
                  <dt className="text-xs text-secondary">{t("calcHits")}</dt>
                  <dd className="mt-2 font-mono text-xl font-semibold leading-none tabular text-primary sm:text-[28px]">
                    {formatNumber(sim.result.hits, lang)}
                  </dd>
                  <dd className="mt-1.5 font-mono text-[11px] text-meta">
                    {formatPercent(sim.result.hitRate, lang, 2)}
                  </dd>
                </div>
                <div className="bg-surface-1 p-4 sm:p-5">
                  <dt className="text-xs text-secondary">{t("calcSpent")}</dt>
                  <dd className="mt-2 font-mono text-xl font-semibold leading-none tabular text-primary sm:text-[28px]">
                    {money(sim.result.spent)}
                  </dd>
                  <dd className="mt-1.5 font-mono text-[11px] text-meta">
                    {t("value")}: {money(sim.result.value)}
                  </dd>
                </div>
                <div className="bg-surface-1 p-4 sm:p-5">
                  <dt className="text-xs text-secondary">{t("calcBest")}</dt>
                  {sim.result.best ? (
                    <>
                      <dd className="mt-2 text-sm font-semibold leading-snug text-primary sm:text-base">
                        {sim.result.best.statTrak && <span className="mr-1 font-mono text-xs text-[#e8a33d]">StatTrak™</span>}
                        {sim.result.best.name}
                      </dd>
                      <dd className="mt-1.5 font-mono text-[11px] text-meta">
                        {wearShort(sim.result.best.wear)} · {money(sim.result.best.price)}
                      </dd>
                    </>
                  ) : (
                    <dd className="mt-2 text-sm text-meta">{t("calcNoBest")}</dd>
                  )}
                </div>
                <div className="bg-surface-1 p-4 sm:p-5">
                  <dt className="text-xs text-secondary">{t("calcBalance")}</dt>
                  <dd
                    className={cn(
                      "mt-2 font-mono text-xl font-semibold leading-none tabular sm:text-[28px]",
                      sim.result.balance >= 0 ? "text-[var(--success)]" : "text-[var(--danger)]"
                    )}
                  >
                    {sim.result.balance > 0 ? "+" : ""}
                    {money(sim.result.balance)}
                  </dd>
                  <dd className="mt-1.5 font-mono text-[11px] text-meta">
                    {sim.result.hits === 0
                      ? t("calcNoHits")
                      : sim.result.avgOpensPerHit !== null
                        ? `${t("calcAvgOpens")}: ${formatNumber(Math.round(sim.result.avgOpensPerHit), lang)}`
                        : ""}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-line p-4 sm:p-6">
                <h3 className="text-sm font-semibold text-primary">{t("calcDistribution")}</h3>
                <ul className="mt-4 space-y-3">
                  {distribution(sim.result).map((row, i) => {
                    const label = RARITY_LABELS[row.rarity];
                    return (
                      <li key={row.rarity}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="inline-flex items-center gap-2 text-secondary">
                            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: label.color }} />
                            {rarityLabel(row.rarity)}
                          </span>
                          <span className="font-mono tabular text-primary">
                            {formatNumber(row.count, lang)}{" "}
                            <span className="text-meta">({formatPercent(row.share, lang, 2)})</span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
                          <div
                            className="anim-bar-grow h-full rounded-full"
                            style={{
                              width: `${Math.max(0.4, row.share * 100)}%`,
                              backgroundColor: label.color,
                              ["--bar-delay" as string]: `${i * 40}ms`,
                            }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 font-mono text-[11px] text-meta">
                  {t("calcDistribution")}: {formatPercent(1, lang, 2)} · {formatNumber(sim.result.opens, lang)} {t("opened")}
                </p>
              </div>
            </section>
          )}

          {/* Komunikat dla czytników ekranu po zakończeniu symulacji */}
          <p className="sr-only" role="status" aria-live="polite">
            {liveSummary}
          </p>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-meta">
            <Icon name="info" size={15} className="mt-0.5 shrink-0" />
            <span>
              {t("calcLocalNote")} {t("oddsNote")}{" "}
              <Link href="/odds" className="link">
                {t("viewOdds")}
              </Link>
            </span>
          </p>
        </div>
      </div>
    </PageShell>
  );
}

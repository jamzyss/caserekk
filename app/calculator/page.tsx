"use client";
import { useMemo, useState } from "react";
import { CASES } from "@/lib/cases";
import { useApp } from "@/components/Providers";
import { formatMoney } from "@/lib/format";
import { openCase, RARITY_ODDS } from "@/lib/draw";

export default function CalculatorPage() {
  const { t, lang } = useApp();
  const [slug, setSlug] = useState(CASES[0].slug);
  const [target, setTarget] = useState<"gold" | "covert">("gold");
  const [sim, setSim] = useState<{ opens: number; hits: number; spent: number } | null>(null);
  const caseDef = CASES.find((c) => c.slug === slug) || CASES[0];

  const prob = target === "gold" ? RARITY_ODDS.gold / 100 : RARITY_ODDS.covert / 100;
  const avgOpens = Math.round(1 / prob);
  const avgCost = avgOpens * caseDef.price;

  const runSim = () => {
    const N = 10000;
    let hits = 0;
    let spent = 0;
    for (let i = 0; i < N; i++) {
      spent += caseDef.price;
      const r = openCase(caseDef);
      if (target === "gold" && r.rarity === "gold") hits++;
      if (target === "covert" && r.rarity === "covert") hits++;
    }
    setSim({ opens: N, hits, spent });
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">{t("calculatorTitle")}</h1>
      <p className="text-gray-400 mb-8 max-w-2xl">{t("calculatorDesc")}</p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="panel p-6 space-y-5">
          <div>
            <label className="block text-sm text-gray-300 mb-2">{t("calcCase")}</label>
            <select value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#121b31] py-3 px-3 text-white outline-none focus:border-accent/50">
              {CASES.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({formatMoney(c.price)})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-2">{t("calcTarget")}</label>
            <div className="flex gap-3 flex-wrap">
              <button onClick={() => setTarget("gold")} className={`chip ${target === "gold" ? "border-yellow-400/60 text-yellow-300 bg-yellow-400/10" : ""}`}>{t("calcKnife")}</button>
              <button onClick={() => setTarget("covert")} className={`chip ${target === "covert" ? "border-red-400/60 text-red-300 bg-red-400/10" : ""}`}>{t("calcCovert")}</button>
            </div>
          </div>
          <button onClick={runSim} className="btn-primary w-full sm:w-auto">{t("calcSimulate")}</button>
          <p className="text-xs text-gray-500">
            {lang === "pl" ? "Symulacja jest lokalna i służy tylko celom edukacyjnym. Nie odzwierciedla prawdziwych dropów." : "Simulation runs locally and is for educational purposes only. It does not reflect real drops."}
          </p>
        </div>

        <div className="panel p-6">
          <h2 className="text-lg font-semibold text-white mb-4">{t("calcEstimated")}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/5 border border-white/5 p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wider">{t("calcAvgOpens")}</div>
              <div className="mt-2 text-2xl font-bold text-white">{avgOpens.toLocaleString("pl-PL")}</div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/5 p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wider">{t("calcAvgCost")}</div>
              <div className="mt-2 text-2xl font-bold text-green-400">{formatMoney(avgCost)}</div>
            </div>
          </div>

          {sim && (
            <div className="mt-6 pt-5 border-t border-white/10">
              <h3 className="text-sm font-semibold text-gray-200 mb-3">{lang === "pl" ? "Wynik symulacji (10 000 otwarć)" : "Simulation result (10,000 opens)"}</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="text-gray-400">{lang === "pl" ? "Trafienia" : "Hits"}</div>
                  <div className="text-white font-bold text-xl mt-1">{sim.hits}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="text-gray-400">{lang === "pl" ? "Wydano (wirtualnie)" : "Spent (virtual)"}</div>
                  <div className="text-green-400 font-bold text-xl mt-1">{formatMoney(sim.spent)}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="text-gray-400">{lang === "pl" ? "Śr. otwarć / trafienie" : "Avg opens / hit"}</div>
                  <div className="text-white font-bold text-xl mt-1">{sim.hits ? Math.round(sim.opens / sim.hits).toLocaleString("pl-PL") : "—"}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="text-gray-400">{lang === "pl" ? "Śr. koszt / trafienie" : "Avg cost / hit"}</div>
                  <div className="text-green-400 font-bold text-xl mt-1">{sim.hits ? formatMoney(sim.spent / sim.hits) : "—"}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

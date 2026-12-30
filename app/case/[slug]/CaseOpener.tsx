"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CaseDef, InventoryItem } from "@/lib/types";
import { RARITY_LABELS, RARITY_ORDER } from "@/lib/types";
import { openCase, RARITY_ODDS } from "@/lib/draw";
import { useApp } from "@/components/Providers";
import { CaseRoller } from "@/components/CaseRoller";
import { formatMoney, formatFloat, cn } from "@/lib/format";

export function CaseOpener({ caseDef }: { caseDef: CaseDef }) {
  const { t, addItem, sellItem, lang } = useApp();
  const [phase, setPhase] = useState<"idle" | "rolling" | "result">("idle");
  const [winner, setWinner] = useState<InventoryItem | null>(null);
  const [kept, setKept] = useState<boolean | null>(null);
  const [lastSold, setLastSold] = useState<number | null>(null);

  const grouped = useMemo(() => {
    return RARITY_ORDER.map((r) => ({
      rarity: r,
      items: caseDef.items.filter((i) => i.rarity === r),
    })).filter((g) => g.items.length > 0);
  }, [caseDef]);

  const handleOpen = () => {
    if (phase === "rolling") return;
    const result = openCase(caseDef);
    setWinner(result);
    setKept(null);
    setLastSold(null);
    setPhase("rolling");
  };

  const handleDone = () => {
    if (!winner) return;
    // Add to inventory on reveal.
    addItem(winner);
    setKept(true);
    setPhase("result");
  };

  const handleSell = () => {
    if (!winner) return;
    sellItem(winner.uid);
    setLastSold(winner.price);
    setKept(false);
  };

  const handleOpenAnother = () => {
    setPhase("idle");
    setWinner(null);
    setKept(null);
    setLastSold(null);
    // small delay feel is natural; user clicks again
  };

  const oddsLabel = (r: string) => {
    const v = RARITY_ODDS[r as keyof typeof RARITY_ODDS];
    return v ? `${v}%` : "";
  };

  return (
    <div className="container-page py-8 sm:py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-white transition">{t("home")}</Link>
        <span>/</span>
        <span className="text-gray-200">{caseDef.name}</span>
      </div>

      {/* Header */}
      <div className="panel p-6 sm:p-8 mb-8">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="relative w-full max-w-[280px] shrink-0">
            <div className="absolute inset-0 bg-accent/10 blur-3xl rounded-full" />
            <img src={caseDef.image} alt={caseDef.name} className="relative w-full h-auto object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]" />
          </div>
          <div className="flex-1 text-center lg:text-left">
            <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">Case Opening</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{caseDef.name}</h1>
            <p className="mt-3 text-gray-400 max-w-2xl">
              {lang === "pl"
                ? "Otwórz wirtualną skrzynkę i sprawdź, co wylosujesz. To tylko symulator — żadne prawdziwe przedmioty nie są przyznawane."
                : "Open a virtual case and see what you get. This is a simulator only — no real items are awarded."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#0a1022] border border-white/10 px-4 py-2">
                <span className="text-sm text-gray-400">{t("price")}</span>
                <span className="text-xl font-bold text-green-400">{formatMoney(caseDef.price)}</span>
              </div>
              <div className="text-sm text-gray-400">{caseDef.items.length} {t("items").toLowerCase()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Roller / Action */}
      <div className="panel p-4 sm:p-6 mb-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-white">{t("openCase")}</h2>
          {phase === "result" && winner && (
            <span className="text-sm text-gray-400">{t("youWon")}</span>
          )}
        </div>

        {winner ? (
          <CaseRoller caseDef={caseDef} winner={winner} rolling={phase === "rolling"} onDone={handleDone} />
        ) : (
          <div className="roller-mask overflow-hidden rounded-2xl border border-white/10 bg-[#0b1224]">
            <div className="flex items-center gap-3 py-4 px-4 overflow-hidden">
              {caseDef.items.concat(caseDef.items).slice(0, 12).map((s, i) => (
                <div key={i} className="shrink-0 w-[150px] h-[150px] rounded-xl border border-white/5 bg-[#121b31] flex flex-col items-center justify-between p-2 border-b-4" style={{ borderBottomColor: RARITY_LABELS[s.rarity].color }}>
                  <div className="flex-1 flex items-center justify-center w-full">
                    <img src={s.image} alt={s.name} className="max-h-[90px] w-auto object-contain" />
                  </div>
                  <div className="w-full text-center mt-1">
                    <div className="text-[10px] text-gray-400 truncate">{s.weapon}</div>
                    <div className="text-[11px] text-white font-medium truncate">{s.finish}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {phase !== "rolling" && (
            <button onClick={handleOpen} className="btn-primary text-base px-8 py-3.5 min-w-[220px]">
              {phase === "result" ? t("openAnother") : t("openCase")}
              <span className="ml-1 text-[#06122a]/70">{formatMoney(caseDef.price)}</span>
            </button>
          )}
          {phase === "rolling" && (
            <button disabled className="btn-primary text-base px-8 py-3.5 min-w-[220px]">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" strokeOpacity=".25"/><path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              {lang === "pl" ? "Losowanie..." : "Rolling..."}
            </button>
          )}
        </div>
      </div>

      {/* Result */}
      {phase === "result" && winner && (
        <div
          className="panel p-6 sm:p-8 mb-8 animate-pop border"
          style={{ borderColor: RARITY_LABELS[winner.rarity].color + "66", boxShadow: `0 0 0 1px ${RARITY_LABELS[winner.rarity].color}44, 0 20px 60px rgba(0,0,0,0.4)` }}
        >
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="relative w-full max-w-[260px] shrink-0">
              <div className="absolute inset-0 blur-3xl rounded-full opacity-30" style={{ background: RARITY_LABELS[winner.rarity].color }} />
              <img src={winner.image} alt={winner.name} className="relative w-full h-auto object-contain drop-shadow-[0_15px_35px_rgba(0,0,0,0.7)]" />
            </div>
            <div className="flex-1 text-center lg:text-left">
              <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: RARITY_LABELS[winner.rarity].color }}>
                {t("youWon")} — {lang === "pl" ? RARITY_LABELS[winner.rarity].pl : RARITY_LABELS[winner.rarity].en}
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                {winner.statTrak && <span className="text-[#cf6a32]">StatTrak™ </span>}
                {winner.name}
              </h3>
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto lg:mx-0">
                <div className="rounded-xl bg-white/5 border border-white/5 px-4 py-3">
                  <div className="text-xs text-gray-400">{t("wear")}</div>
                  <div className="mt-1 font-semibold text-white text-sm">{winner.wear}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/5 px-4 py-3">
                  <div className="text-xs text-gray-400">{t("float")}</div>
                  <div className="mt-1 font-semibold text-white text-sm font-mono">{formatFloat(winner.float)}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/5 px-4 py-3">
                  <div className="text-xs text-gray-400">{t("value")}</div>
                  <div className="mt-1 font-semibold text-green-400 text-sm">{formatMoney(winner.price)}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/5 px-4 py-3">
                  <div className="text-xs text-gray-400">StatTrak</div>
                  <div className={cn("mt-1 font-semibold text-sm", winner.statTrak ? "text-[#cf6a32]" : "text-gray-400")}>
                    {winner.statTrak ? (lang === "pl" ? "Tak" : "Yes") : (lang === "pl" ? "Nie" : "No")}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                {kept ? (
                  <button onClick={handleSell} className="btn-secondary">
                    {t("sellFor")} {formatMoney(winner.price)}
                  </button>
                ) : (
                  <span className="text-sm text-gray-400">
                    {lastSold !== null ? `${t("sold")}: ${formatMoney(lastSold)}` : ""}
                  </span>
                )}
                <button onClick={handleOpenAnother} className="btn-primary">
                  {t("openAnother")}
                </button>
                <Link href="/inventory" className="btn-secondary">{t("inventory")}</Link>
              </div>
              {kept && <p className="mt-3 text-sm text-green-400">{t("resultKept")}</p>}
              {kept === false && <p className="mt-3 text-sm text-amber-300">{t("resultSold")}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Case contents */}
      <div className="panel p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <h2 className="text-2xl font-bold text-white">{t("contains")}</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {RARITY_ORDER.map((r) => (
              <span key={r} className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/5 px-3 py-1.5 text-gray-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: RARITY_LABELS[r].color }} />
                {lang === "pl" ? RARITY_LABELS[r].pl : RARITY_LABELS[r].en} <span className="text-gray-500">{oddsLabel(r)}</span>
              </span>
            ))}
            <span className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/5 px-3 py-1.5 text-gray-300">
              <span className="h-2.5 w-2.5 rounded-full bg-[#cf6a32]" />StatTrak 10%
            </span>
          </div>
        </div>

        <div className="space-y-8">
          {grouped.map((g) => (
            <div key={g.rarity}>
              <div className="flex items-center gap-3 mb-4">
                <span className="h-3 w-3 rounded-full" style={{ background: RARITY_LABELS[g.rarity].color }} />
                <h3 className="font-semibold text-white">
                  {lang === "pl" ? RARITY_LABELS[g.rarity].pl : RARITY_LABELS[g.rarity].en}
                </h3>
                <span className="text-sm text-gray-500">{oddsLabel(g.rarity)}</span>
                <span className="flex-1 h-px bg-white/5" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {g.items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/5 bg-[#121b31] p-3 hover:border-white/15 transition border-b-2"
                    style={{ borderBottomColor: RARITY_LABELS[item.rarity].color }}
                  >
                    <div className="h-24 flex items-center justify-center">
                      <img src={item.image} alt={item.name} className="max-h-full w-auto object-contain" loading="lazy" />
                    </div>
                    <div className="mt-2 text-[11px] text-gray-400 truncate">{item.weapon}</div>
                    <div className="text-sm text-white font-medium truncate">{item.finish}</div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-gray-500">{t("from")}</span>
                      <span className="text-xs font-semibold text-green-400">{formatMoney(item.price)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

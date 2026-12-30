"use client";
import { useApp } from "@/components/Providers";
import { RARITY_LABELS, RARITY_ORDER } from "@/lib/types";
import { RARITY_ODDS, STATTRAK_CHANCE } from "@/lib/draw";

export default function OddsPage() {
  const { lang, t } = useApp();
  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">{t("oddsTitle")}</h1>
      <p className="text-gray-400 mb-8 max-w-2xl">{t("oddsDesc")}</p>
      <div className="panel p-6 max-w-3xl">
        <div className="space-y-4">
          {RARITY_ORDER.map((r) => (
            <div key={r}>
              <div className="flex items-center justify-between text-sm mb-2">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ background: RARITY_LABELS[r].color }} />
                  <span className="text-white font-medium">{lang === "pl" ? RARITY_LABELS[r].pl : RARITY_LABELS[r].en}</span>
                </div>
                <span className="text-gray-200 font-semibold">{RARITY_ODDS[r]}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${Math.max(RARITY_ODDS[r], 0.5)}%`, background: RARITY_LABELS[r].color }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-sm">
          <span className="text-gray-300">StatTrak™</span>
          <span className="text-white font-semibold">{STATTRAK_CHANCE * 100}%</span>
        </div>
        <p className="mt-6 text-xs text-gray-500 leading-relaxed">
          {lang === "pl"
            ? "Szanse są stałe i nie zależą od historii otwarć. Wyniki są losowe. To symulator — nie odzwierciedla gwarantowanych wyników w prawdziwej grze."
            : "Odds are fixed and do not depend on opening history. Results are random. This is a simulator — it does not reflect guaranteed outcomes in the real game."}
        </p>
      </div>
    </div>
  );
}

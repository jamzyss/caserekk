"use client";
import { useMemo } from "react";
import { useApp } from "@/components/Providers";
import { formatMoney, cn } from "@/lib/format";

const FAKE = [
  { name: "Niko777", opened: 18420, value: 12430.5 },
  { name: "RavenCS", opened: 15310, value: 9872.1 },
  { name: "BlazePL", opened: 12990, value: 8450.0 },
  { name: "FrostByte", opened: 11200, value: 7621.33 },
  { name: "PixelDrop", opened: 9800, value: 6102.9 },
  { name: "LunaGG", opened: 8740, value: 5580.0 },
  { name: "ZedMaster", opened: 7600, value: 4901.4 },
  { name: "Kosa", opened: 6420, value: 4100.25 },
  { name: "MatiX", opened: 5300, value: 3550.0 },
];

export default function LeaderboardPage() {
  const { t, stats, inventory, lang } = useApp();
  const myValue = inventory.reduce((a, i) => a + i.price, 0);
  const me = { name: t("you") as string, opened: Math.max(0, stats.casesOpened - 128473), value: myValue, isYou: true };

  const rows = useMemo(() => {
    const all = [...FAKE.map((f) => ({ ...f, isYou: false })), me];
    all.sort((a, b) => b.value - a.value || b.opened - a.opened);
    return all.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [me.opened, me.value, t]);

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">{t("leaderboardTitle")}</h1>
      <p className="text-gray-400 mb-8 max-w-2xl">{t("leaderboardDesc")}</p>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-white/5 text-gray-400">
              <tr>
                <th className="text-left px-5 py-4 font-medium">{t("rank")}</th>
                <th className="text-left px-5 py-4 font-medium">{t("player")}</th>
                <th className="text-right px-5 py-4 font-medium">{t("opened")}</th>
                <th className="text-right px-5 py-4 font-medium">{t("invValue")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name + r.rank} className={cn("border-t border-white/5", r.isYou && "bg-accent/10")}>
                  <td className="px-5 py-4">
                    <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-lg font-bold",
                      r.rank === 1 ? "bg-yellow-400/20 text-yellow-300" :
                      r.rank === 2 ? "bg-gray-300/15 text-gray-200" :
                      r.rank === 3 ? "bg-orange-400/15 text-orange-300" : "bg-white/5 text-gray-400"
                    )}>{r.rank}</span>
                  </td>
                  <td className="px-5 py-4 font-medium text-white">
                    {r.name} {r.isYou && <span className="ml-2 text-xs text-accent">({lang === "pl" ? "to Ty" : "you"})</span>}
                  </td>
                  <td className="px-5 py-4 text-right text-gray-300 tabular-nums">{r.opened.toLocaleString("pl-PL")}</td>
                  <td className="px-5 py-4 text-right text-green-400 font-semibold tabular-nums">{formatMoney(r.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-4 text-xs text-gray-500">
        {lang === "pl" ? "* Ranking demonstracyjny. Wyniki społeczności są symulowane, Twój wynik jest lokalny." : "* Demo leaderboard. Community results are simulated, your result is local."}
      </p>
    </div>
  );
}

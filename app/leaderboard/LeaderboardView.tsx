"use client";

import { useEffect, useMemo, useState } from "react";
import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { Badge, Skeleton, Table } from "@/components/ui";
import { useApp } from "@/components/Providers";
import { inventoryTotal } from "@/lib/inventory";
import { formatNumber } from "@/lib/format";

/** Fikcyjne wpisy demonstracyjne (wyłącznie prezentacja tabeli). */
const DEMO_PLAYERS: { name: string; opened: number; invValue: number }[] = [
  { name: "Nokturn", opened: 1840, invValue: 12486.4 },
  { name: "Kaszmir", opened: 1420, invValue: 8930.15 },
  { name: "Zorza", opened: 965, invValue: 5412.8 },
  { name: "Kobalt", opened: 610, invValue: 2987.35 },
  { name: "Orbit", opened: 388, invValue: 1740.2 },
  { name: "Miedziak", opened: 214, invValue: 612.45 },
  { name: "Vela", opened: 97, invValue: 288.1 },
  { name: "Piksel", opened: 41, invValue: 96.75 },
];

interface Row {
  key: string;
  name: string;
  opened: number;
  invValue: number;
  isYou: boolean;
}

/**
 * LeaderboardView — ranking demonstracyjny:
 * plakietka „Dane demonstracyjne” nad tabelą, wiersz „Ty” z lokalnych statystyk
 * (podświetlony fioletem) oraz sensowny stan pusty, gdy nie ma jeszcze otwarć.
 */
export function LeaderboardView() {
  const { t, lang, ready, stats, inventory, money } = useApp();
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (ready) setAnimate(true);
  }, [ready]);

  const invValue = useMemo(() => inventoryTotal(inventory), [inventory]);
  const hasUserRow = stats.casesOpened > 0 || inventory.length > 0;

  const rows: Row[] = useMemo(() => {
    const demo: Row[] = DEMO_PLAYERS.map((p) => ({
      key: p.name,
      name: p.name,
      opened: p.opened,
      invValue: p.invValue,
      isYou: false,
    }));
    if (hasUserRow) {
      demo.push({ key: "__you__", name: t("you"), opened: stats.casesOpened, invValue, isYou: true });
    }
    return demo.sort((a, b) => b.opened - a.opened || b.invValue - a.invValue);
  }, [hasUserRow, invValue, stats.casesOpened, t]);

  // Pozycja użytkownika w tabeli (do wyróżnienia i podsumowania).
  const yourRank = rows.findIndex((r) => r.isYou) + 1;

  return (
    <PageShell
      eyebrow={t("navResources")}
      title={t("leaderboardTitle")}
      lead={t("leaderboardDesc")}
      crumbs={[{ label: t("navLeaderboard") }]}
    >
      <div className="space-y-6">
        {/* Oznaczenie danych demonstracyjnych — nad tabelą, nie do przeoczenia */}
        <div
          className="flex flex-col gap-3 rounded-[8px] border border-[rgba(227,179,65,0.35)] bg-[rgba(227,179,65,0.07)] p-4 sm:flex-row sm:items-start"
          role="note"
          data-testid="leaderboard-demo-badge"
        >
          <Badge tone="warn" className="h-7 w-fit shrink-0">
            <Icon name="info" size={13} />
            {t("leaderboardDemoBadge")}
          </Badge>
          <p className="text-sm leading-relaxed text-secondary">{t("leaderboardDemoNote")}</p>
        </div>

        {/* Twój lokalny wynik — stan pusty lub pozycja w tabeli */}
        {!ready ? (
          <div className="card p-4 sm:p-5" aria-busy="true">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="mt-3 h-8 w-64 max-w-full" />
          </div>
        ) : hasUserRow ? (
          <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-accent-border bg-accent-soft font-mono text-sm font-semibold tabular text-[#b9a2ff]">
                #{formatNumber(yourRank, lang)}
              </span>
              <div>
                <p className="eyebrow">{t("leaderboardYourStats")}</p>
                <p className="mt-1 text-sm text-secondary">
                  {t("you")}:{" "}
                  <span className="font-mono font-semibold tabular text-primary">{formatNumber(stats.casesOpened, lang)}</span>{" "}
                  {t("opened").toLowerCase()} ·{" "}
                  <span className="font-mono font-semibold tabular text-primary">{money(invValue)}</span>
                </p>
              </div>
            </div>
            <Link href="/" className="btn-secondary shrink-0 self-start sm:self-auto">
              {t("leaderboardCta")}
              <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        ) : (
          <div className="card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" data-testid="leaderboard-empty">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-accent-2">
                <Icon name="trophy" size={20} />
              </span>
              <div>
                <p className="eyebrow">{t("leaderboardYourStats")}</p>
                <h2 className="mt-1 text-base font-semibold text-primary">{t("leaderboardYourEmpty")}</h2>
                <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-secondary">{t("inventoryEmptyDesc")}</p>
              </div>
            </div>
            <Link href="/" className="btn-primary shrink-0 self-start sm:self-auto">
              {t("leaderboardCta")}
              <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        )}

        {/* Tabela rankingu */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="h2 text-primary">{t("leaderboardTitle")}</h2>
            <Badge tone="warn" dot>
              {t("leaderboardDemoBadge")}
            </Badge>
          </div>

          {!ready ? (
            <div className="card space-y-3 p-4" aria-busy="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <Table caption={`${t("leaderboardTitle")} — ${t("leaderboardDemoBadge")}`} minWidth={560}>
              <thead>
                <tr>
                  <th scope="col" className="w-20">
                    {t("rank")}
                  </th>
                  <th scope="col">{t("player")}</th>
                  <th scope="col" className="text-right">
                    {t("opened")}
                  </th>
                  <th scope="col" className="text-right">
                    {t("invValue")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={row.key}
                    data-testid={row.isYou ? "leaderboard-you" : undefined}
                    className={
                      row.isYou
                        ? "bg-accent-soft shadow-[inset_2px_0_0_var(--accent)]"
                        : animate
                          ? "anim-row"
                          : undefined
                    }
                    style={row.isYou ? undefined : ({ "--row-delay": `${Math.min(i, 9) * 40}ms` } as React.CSSProperties)}
                  >
                    <td className="font-mono text-sm font-semibold tabular text-secondary">
                      <span className={row.isYou ? "text-[#b9a2ff]" : i < 3 ? "text-primary" : undefined}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </td>
                    <td>
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={row.isYou ? "font-semibold text-primary" : "font-medium text-primary"}>
                          {row.name}
                        </span>
                        {row.isYou && (
                          <Badge tone="accent" data-testid="leaderboard-you-badge">
                            {t("you")}
                          </Badge>
                        )}
                      </span>
                    </td>
                    <td className="text-right font-mono text-sm tabular text-primary">
                      {formatNumber(row.opened, lang)}
                    </td>
                    <td className="text-right font-mono text-sm tabular text-primary">{money(row.invValue)}</td>
                  </tr>
                ))}
                {!hasUserRow && (
                  <tr>
                    <td colSpan={4} className="bg-surface-2/30 text-center text-sm text-meta">
                      {t("leaderboardYourEmpty")} — {t("leaderboardCta")}
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}

          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-meta">
            <Icon name="info" size={15} className="mt-0.5 shrink-0" />
            {t("leaderboardDemoNote")}
          </p>
        </div>
      </div>
    </PageShell>
  );
}

"use client";

import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { METHODOLOGY } from "@/lib/content";
import { RARITY_ODDS } from "@/lib/draw";
import { formatPercent } from "@/lib/format";
import { RARITY_LABELS, RARITY_ORDER } from "@/lib/types";

/** MethodologyView — pełny opis losowania, wyceny i kontraktów (zgodny z lib/draw.ts). */
export function MethodologyView() {
  const { t, lang } = useApp();
  const sections = METHODOLOGY[lang];

  return (
    <PageShell
      eyebrow={t("navResources")}
      title={t("methodologyTitle")}
      lead={t("methodologyDesc")}
      crumbs={[{ label: t("navMethodology") }]}
      width="narrow"
    >
      {/* Skrót: tabela wag rzadkości */}
      <div className="card mb-6 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-primary">{t("oddsTitle")}</h2>
        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {RARITY_ORDER.map((rarity) => {
            const label = RARITY_LABELS[rarity];
            return (
              <div key={rarity} className="inline-flex items-center gap-2 text-sm">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: label.color }} />
                <dt className="text-secondary">{lang === "pl" ? label.pl : label.en}</dt>
                <dd className="font-mono font-semibold tabular text-primary">
                  {formatPercent(RARITY_ODDS[rarity] / 100, lang, 2)}
                </dd>
              </div>
            );
          })}
          <div className="inline-flex items-center gap-2 text-sm">
            <dt className="text-secondary">{t("statTrak")}</dt>
            <dd className="font-mono font-semibold tabular text-primary">{t("statTrakOddsValue")}</dd>
          </div>
        </dl>
      </div>

      <ol className="space-y-4">
        {sections.map((section) => (
          <li key={section.title}>
            <section className="card p-4 sm:p-6">
              <h2 className="text-base font-semibold text-primary sm:text-lg">{section.title}</h2>
              <div className="prose-caserek mt-2 max-w-none">
                {section.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {section.bullets && (
                  <ul>
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Link href="/odds" className="link inline-flex items-center gap-1.5">
          {t("homeOddsLink")}
          <Icon name="arrowRight" size={14} />
        </Link>
        <Link href="/changelog" className="link inline-flex items-center gap-1.5">
          {t("navChangelog")}
          <Icon name="arrowRight" size={14} />
        </Link>
        <Link href="/guides" className="link inline-flex items-center gap-1.5">
          {t("navGuides")}
          <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    </PageShell>
  );
}

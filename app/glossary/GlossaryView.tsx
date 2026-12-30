"use client";

import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { GLOSSARY } from "@/lib/content";

/** GlossaryView — słownik pojęć (lista definicji dt/dd w wybranym języku). */
export function GlossaryView() {
  const { t, lang } = useApp();
  const terms = GLOSSARY[lang];

  return (
    <PageShell
      eyebrow={t("navResources")}
      title={t("glossaryTitle")}
      lead={t("glossaryDesc")}
      crumbs={[{ label: t("navGlossary") }]}
    >
      <dl className="grid gap-3 sm:grid-cols-2">
        {terms.map((item, i) => (
          <div key={item.term} className="card p-4 sm:p-5">
            <dt className="flex items-baseline gap-2.5 text-base font-semibold text-primary">
              <span aria-hidden="true" className="font-mono text-xs font-semibold tabular text-accent-2">
                {String(i + 1).padStart(2, "0")}
              </span>
              {item.term}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-secondary">{item.def}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Link href="/methodology" className="link inline-flex items-center gap-1.5">
          {t("navMethodology")}
          <Icon name="arrowRight" size={14} />
        </Link>
        <Link href="/odds" className="link inline-flex items-center gap-1.5">
          {t("homeOddsLink")}
          <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    </PageShell>
  );
}

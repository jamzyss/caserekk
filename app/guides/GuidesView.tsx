"use client";

import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { GUIDES } from "@/lib/content";

/** GuidesView — poradniki w wybranym języku (pełne wersje PL i EN). */
export function GuidesView() {
  const { t, lang } = useApp();
  const guides = GUIDES[lang];

  return (
    <PageShell
      eyebrow={t("navResources")}
      title={t("guidesTitle")}
      lead={t("guidesDesc")}
      crumbs={[{ label: t("navGuides") }]}
      width="narrow"
    >
      <div className="space-y-6">
        {guides.map((guide, i) => (
          <article key={guide.id} id={guide.id} className="card scroll-mt-28 p-4 sm:p-6">
            <p className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="tabular">{String(i + 1).padStart(2, "0")}</span>
              <span aria-hidden="true">·</span>
              <span className="normal-case tracking-normal text-meta">{t("readTime").replace("{n}", String(guide.readMins))}</span>
            </p>
            <h2 className="mt-2 text-xl font-bold leading-tight text-primary sm:text-2xl">{guide.title}</h2>
            <p className="mt-2 max-w-[65ch] text-secondary">{guide.lead}</p>

            <div className="prose-caserek mt-4 max-w-none">
              {guide.sections.map((section) => (
                <section key={section.title}>
                  <h3>{section.title}</h3>
                  {section.paragraphs.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                  {section.bullets && (
                    <ul>
                      {section.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Link href="/odds" className="link inline-flex items-center gap-1.5">
          {t("homeOddsLink")}
          <Icon name="arrowRight" size={14} />
        </Link>
        <Link href="/methodology" className="link inline-flex items-center gap-1.5">
          {t("navMethodology")}
          <Icon name="arrowRight" size={14} />
        </Link>
        <Link href="/glossary" className="link inline-flex items-center gap-1.5">
          {t("navGlossary")}
          <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    </PageShell>
  );
}

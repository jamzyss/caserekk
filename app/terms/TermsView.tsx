"use client";

import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { TERMS } from "@/lib/content";
import { SITE_UPDATED } from "@/lib/seo";
import { formatDate } from "@/lib/format";

/** TermsView — regulamin (pełne wersje PL/EN). */
export function TermsView() {
  const { t, lang } = useApp();

  return (
    <PageShell
      eyebrow={t("navLegal")}
      title={t("termsTitle")}
      lead={t("termsDesc")}
      crumbs={[{ label: t("navTerms") }]}
      width="prose"
    >
      <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-meta">
        <Icon name="fileText" size={14} />
        {t("lastUpdated")}: {formatDate(SITE_UPDATED, lang)}
      </p>
      <div className="prose-caserek mt-6">
        {TERMS[lang].map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
      </div>
    </PageShell>
  );
}

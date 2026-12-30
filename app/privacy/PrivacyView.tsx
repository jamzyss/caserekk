"use client";

import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { PRIVACY } from "@/lib/content";
import { SITE_UPDATED } from "@/lib/seo";
import { formatDate } from "@/lib/format";

/** PrivacyView — polityka prywatności (pełne wersje PL/EN). */
export function PrivacyView() {
  const { t, lang } = useApp();

  return (
    <PageShell
      eyebrow={t("navLegal")}
      title={t("privacyTitle")}
      lead={t("privacyDesc")}
      crumbs={[{ label: t("navPrivacy") }]}
      width="prose"
    >
      <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-meta">
        <Icon name="shield" size={14} />
        {t("lastUpdated")}: {formatDate(SITE_UPDATED, lang)}
      </p>
      <div className="prose-caserek mt-6">
        {PRIVACY[lang].map((section) => (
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

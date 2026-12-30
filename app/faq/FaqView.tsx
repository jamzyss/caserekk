"use client";

import { Link } from "@/components/TransitionLink";
import { PageShell } from "@/components/PageShell";
import { Accordion } from "@/components/ui/Accordion";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";

/**
 * FaqView — wszystkie pytania i odpowiedzi (8 pozycji) w natywnym akordeonie
 * <details>/<summary> (działa bez JS, obsługuje klawiaturę). To samo źródło
 * zasila JSON-LD FAQPage renderowany po stronie serwera.
 */
export function FaqView() {
  const { t } = useApp();

  return (
    <PageShell
      eyebrow={t("faqEyebrow")}
      title={t("faqTitle")}
      lead={t("faqDesc")}
      crumbs={[{ label: t("navFaq") }]}
      width="narrow"
    >
      <Accordion items={t("faq")} defaultOpen={0} />

      <div className="card mt-8 flex flex-col items-start gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-accent-2">
            <Icon name="mail" size={18} />
          </span>
          <div>
            <h2 className="text-base font-semibold text-primary">{t("contactTitle")}</h2>
            <p className="mt-1 max-w-[52ch] text-sm leading-relaxed text-secondary">{t("contactDesc")}</p>
          </div>
        </div>
        <Link href="/contact" className="btn-secondary shrink-0">
          {t("navContact")}
          <Icon name="arrowRight" size={16} />
        </Link>
      </div>

      <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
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
      </p>
    </PageShell>
  );
}

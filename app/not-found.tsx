"use client";

import { Link } from "@/components/TransitionLink";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";

/**
 * 404 — spójny z systemem projektowym, dwujęzyczny (PL/EN), z linkami do
 * katalogu skrzynek, szans i FAQ. Rendered dla nieznanych ścieżek oraz
 * nieznanych slugów skrzynek (dynamicParams = false).
 */
export default function NotFound() {
  const { t } = useApp();

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="mx-auto max-w-[640px]">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent-2">404</p>
        <h1 className="h1 mt-3 text-primary">{t("notFoundTitle")}</h1>
        <p className="lead mt-3 max-w-[58ch]">{t("notFoundDesc")}</p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">
            {t("backHome")}
            <Icon name="arrowRight" size={16} />
          </Link>
          <Link href="/?cat=items" className="btn-secondary">
            {t("navCases")}
          </Link>
          <Link href="/odds" className="btn-secondary">
            {t("navOdds")}
          </Link>
          <Link href="/faq" className="btn-text">
            {t("navFaq")}
          </Link>
        </div>

        <div className="mt-10 rounded-[8px] border border-line bg-surface-1 p-4 text-sm leading-relaxed text-secondary">
          <p className="flex items-start gap-2.5">
            <Icon name="info" size={17} className="mt-0.5 shrink-0 text-accent-2" />
            <span>{t("ageNotice")}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { Link } from "@/components/TransitionLink";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";

/**
 * Granica błędu segmentu (error.tsx): łapie błędy renderowania podstron,
 * pokazuje komunikat PL/EN, przycisk ponowienia i powrót do strony głównej.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useApp();

  useEffect(() => {
    // Log tylko w konsoli deweloperskiej — bez wysyłania danych na zewnątrz.
    if (process.env.NODE_ENV !== "production") console.error(error);
  }, [error]);

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="mx-auto max-w-[640px]">
        <span className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-[var(--danger)]">
          <Icon name="alert" size={20} />
        </span>
        <h1 className="h1 mt-4 text-primary">{t("errorTitle")}</h1>
        <p className="lead mt-3 max-w-[58ch]">{t("errorBody")}</p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" className="btn-primary" onClick={reset}>
            <Icon name="rotateCcw" size={16} />
            {t("retry")}
          </button>
          <Link href="/" className="btn-secondary">
            {t("backHome")}
          </Link>
        </div>

        {error.digest && (
          <p className="mt-6 font-mono text-[11px] text-meta">
            ID: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}

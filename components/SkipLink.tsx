"use client";

import { useApp } from "./Providers";

/** Skip link — pierwszy fokusowalny element strony; pojawia się po naciśnięciu Tab. */
export function SkipLink() {
  const { t } = useApp();
  return (
    <a href="#tresc" className="skip-link">
      {t("skipToContent")}
    </a>
  );
}

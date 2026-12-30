"use client";

import { PageShell } from "@/components/PageShell";
import { CaseOpener } from "./CaseOpener";
import { useApp } from "@/components/Providers";
import type { CaseDef } from "@/lib/types";

/** Widok podstrony skrzynki (klient): nagłówek z okruszkami + panel otwierania. */
export function CaseView({ caseDef }: { caseDef: CaseDef }) {
  const { t } = useApp();

  return (
    <PageShell
      eyebrow={t("caseEyebrow")}
      title={caseDef.name}
      lead={t("caseDesc")}
      crumbs={[{ href: "/?cat=items", label: t("navCases") }, { label: caseDef.name }]}
    >
      <CaseOpener caseDef={caseDef} />
    </PageShell>
  );
}

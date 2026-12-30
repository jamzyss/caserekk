"use client";

import { PageShell } from "@/components/PageShell";
import { Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { CHANGELOG } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { SITE_UPDATED, SITE_VERSION } from "@/lib/seo";

/** ChangelogView — historia wersji z datami i znacznikiem wersji bieżącej. */
export function ChangelogView() {
  const { t, lang } = useApp();
  const entries = CHANGELOG[lang];

  return (
    <PageShell
      eyebrow={t("navResources")}
      title={t("changelogTitle")}
      lead={t("changelogDesc")}
      crumbs={[{ label: t("navChangelog") }]}
      width="narrow"
      aside={
        <p className="inline-flex items-center gap-2 rounded-[8px] border border-line bg-surface-1 px-3 py-2 font-mono text-xs text-meta">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-2" />
          {t("footerVersion")} {SITE_VERSION} · {formatDate(SITE_UPDATED, lang)}
        </p>
      }
    >
      <ol className="space-y-4">
        {entries.map((entry) => {
          const current = entry.version === SITE_VERSION;
          return (
            <li key={entry.version}>
              <article className="card p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Badge tone={current ? "accent" : "neutral"}>v{entry.version}</Badge>
                  <time dateTime={entry.date} className="font-mono text-xs text-meta">
                    {formatDate(entry.date, lang)}
                  </time>
                  {current && <Badge tone="info">{lang === "pl" ? "Aktualna" : "Current"}</Badge>}
                </div>
                <h2 className="mt-2.5 text-lg font-semibold leading-snug text-primary sm:text-xl">{entry.title}</h2>
                <ul className="mt-3 space-y-2">
                  {entry.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-secondary">
                      <Icon name="check" size={15} className="mt-1 shrink-0 text-accent-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          );
        })}
      </ol>
    </PageShell>
  );
}

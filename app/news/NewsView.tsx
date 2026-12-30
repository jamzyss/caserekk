"use client";

import { PageShell } from "@/components/PageShell";
import { Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { NEWS } from "@/lib/content";
import { formatDate } from "@/lib/format";

/** NewsView — lista aktualności (PL/EN) z datami formatowanymi przez Intl. */
export function NewsView() {
  const { t, lang } = useApp();
  const items = NEWS[lang];

  return (
    <PageShell
      eyebrow={t("navResources")}
      title={t("newsTitle")}
      lead={t("newsDesc")}
      crumbs={[{ label: t("navNews") }]}
      width="narrow"
    >
      <ol className="space-y-4">
        {items.map((item) => (
          <li key={`${item.date}-${item.title}`}>
            <article className="card p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <time dateTime={item.date} className="font-mono text-xs text-meta">
                  {formatDate(item.date, lang)}
                </time>
                <Badge tone="accent">{item.tag}</Badge>
              </div>
              <h2 className="mt-2.5 text-lg font-semibold leading-snug text-primary sm:text-xl">{item.title}</h2>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-secondary sm:text-[15px]">{item.body}</p>
            </article>
          </li>
        ))}
      </ol>

      <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-meta">
        <Icon name="history" size={15} className="mt-0.5 shrink-0" />
        {t("changelogDesc")}
      </p>
    </PageShell>
  );
}

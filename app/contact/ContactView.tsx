"use client";

import { PageShell } from "@/components/PageShell";
import { Icon } from "@/components/icons";
import { useApp } from "@/components/Providers";
import { CONTACT, CONTACT_EMAIL } from "@/lib/content";

/** ContactView — dane kontaktowe i tematy wiadomości (PL/EN). */
export function ContactView() {
  const { t, lang } = useApp();
  const c = CONTACT[lang];

  return (
    <PageShell
      eyebrow={t("navResources")}
      title={t("contactTitle")}
      lead={t("contactDesc")}
      crumbs={[{ label: t("navContact") }]}
      width="narrow"
    >
      <p className="max-w-[65ch] text-[15px] leading-relaxed text-secondary sm:text-base">{c.intro}</p>

      {/* Adres e-mail — jedyny kanał kontaktu */}
      <div className="card mt-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-accent-border bg-accent-soft text-[#b9a2ff]">
            <Icon name="mail" size={20} />
          </span>
          <div className="min-w-0">
            <p className="eyebrow">{t("navContact")}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-1 inline-block break-all font-mono text-base font-semibold text-primary underline decoration-accent/50 underline-offset-4 transition-colors hover:text-white sm:text-lg"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <a href={`mailto:${CONTACT_EMAIL}`} className="btn-primary shrink-0">
          <Icon name="external" size={16} />
          {lang === "pl" ? "Napisz wiadomość" : "Send an email"}
        </a>
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {c.topics.map((topic, i) => (
          <li key={topic.title} className="card h-full p-4 sm:p-5">
            <span className="font-mono text-xs font-semibold tabular text-accent-2">0{i + 1}</span>
            <h2 className="mt-2 text-base font-semibold leading-snug text-primary">{topic.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary">{topic.body}</p>
          </li>
        ))}
      </ul>

      <p className="mt-6 flex items-start gap-2 rounded-[8px] border border-line bg-surface-1 p-4 text-sm leading-relaxed text-secondary">
        <Icon name="info" size={16} className="mt-0.5 shrink-0 text-accent-2" />
        <span>{c.note}</span>
      </p>
    </PageShell>
  );
}

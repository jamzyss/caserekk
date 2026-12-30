"use client";

import { Link } from "@/components/TransitionLink";
import { Logo } from "./Logo";
import { useApp, type Translate } from "./Providers";
import { SITE_UPDATED, SITE_VERSION } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import type { StringKey } from "@/lib/i18n";

interface FooterLink {
  href: string;
  key: StringKey;
}

const TOOLS: FooterLink[] = [
  { href: "/", key: "navCases" },
  { href: "/odds", key: "navOdds" },
  { href: "/calculator", key: "navCalculator" },
  { href: "/trade-up", key: "navTradeUp" },
  { href: "/leaderboard", key: "navLeaderboard" },
  { href: "/inventory", key: "inventory" },
];

const INFO: FooterLink[] = [
  { href: "/faq", key: "navFaq" },
  { href: "/guides", key: "navGuides" },
  { href: "/news", key: "navNews" },
  { href: "/methodology", key: "navMethodology" },
  { href: "/glossary", key: "navGlossary" },
  { href: "/changelog", key: "navChangelog" },
  { href: "/contact", key: "navContact" },
];

const LEGAL: FooterLink[] = [
  { href: "/terms", key: "navTerms" },
  { href: "/privacy", key: "navPrivacy" },
];

function FooterColumn({ title, links, t }: { title: string; links: FooterLink[]; t: Translate }) {
  return (
    <div>
      <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-meta">{title}</h2>
      <ul className="mt-3 space-y-0">
        {links.map((l) => (
          <li key={`${l.href}-${l.key}`}>
            <Link
              href={l.href}
              className="inline-flex min-h-[44px] items-center text-sm text-secondary transition-colors duration-[var(--dur-fast)] hover:text-primary"
            >
              {t(l.key)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const { t, lang } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line bg-surface-1">
      <div className="container-page py-12 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex rounded-[6px]" aria-label={`${t("brand")} — ${t("home")}`}>
              <Logo />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-secondary">{t("footerAbout")}</p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-[6px] border border-line bg-surface-2 px-2.5 py-1.5 font-mono text-[11px] text-meta">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-2" />
              {t("tagline")} · {t("ageNotice")}
            </p>
          </div>

          <div className="lg:col-span-3">
            <FooterColumn title={t("footerTools")} links={TOOLS} t={t} />
          </div>
          <div className="lg:col-span-3">
            <FooterColumn title={t("footerResources")} links={INFO} t={t} />
          </div>
          <div className="lg:col-span-2">
            <FooterColumn title={t("footerLegal")} links={LEGAL} t={t} />
          </div>
        </div>

        <div className="mt-10 space-y-3 border-t border-line pt-6 text-xs leading-relaxed text-meta">
          <p>{t("footerDisclaimer")}</p>
          <p>{t("footerResponsible")}</p>
          <p>{t("footerRateNote")}</p>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6 text-xs text-meta sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} caserek · casersim.eu. {t("allRights")}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 font-mono">
            <span>
              {t("footerVersion")} {SITE_VERSION} ·{" "}
              <time dateTime={SITE_UPDATED}>{formatDate(SITE_UPDATED, lang)}</time>
            </span>
            <span aria-hidden="true">·</span>
            <Link
              href="/changelog"
              className="inline-flex min-h-[44px] items-center text-secondary underline decoration-line underline-offset-4 transition-colors hover:text-primary"
            >
              {t("navChangelog")}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

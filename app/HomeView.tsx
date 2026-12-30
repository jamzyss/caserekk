"use client";

import Image from "next/image";
import { Link } from "@/components/TransitionLink";
import { CaseCard } from "@/components/CaseCard";
import { Reveal } from "@/components/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { Icon } from "@/components/icons";
import { OddsTable } from "@/components/OddsTable";
import { useApp } from "@/components/Providers";
import { CASES, getBestCases, getCasesForFilter, getPopularCases, totalItemCount, type CatalogFilter } from "@/lib/cases";
import { RARITY_LABELS, type Rarity, type Skin } from "@/lib/types";
import { RARITY_ODDS } from "@/lib/draw";
import { formatNumber, formatPercent } from "@/lib/format";
import { itemsWord } from "@/lib/i18n";
import { cn } from "@/lib/format";

const RARE_CHANCE = (RARITY_ODDS.classified + RARITY_ODDS.covert + RARITY_ODDS.gold) / 100;

function buildShowcase(): Skin[] {
  const wanted: [Rarity, number][] = [
    ["gold", 2],
    ["covert", 1],
    ["classified", 1],
    ["restricted", 1],
    ["milspec", 1],
  ];
  const out: Skin[] = [];
  const seen = new Set<string>();
  for (const [rarity, count] of wanted) {
    let got = 0;
    for (const c of CASES) {
      for (const item of c.items) {
        if (item.rarity === rarity && !seen.has(item.name)) {
          out.push(item);
          seen.add(item.name);
          got += 1;
          if (got === count) break;
        }
      }
      if (got === count) break;
    }
  }
  return out;
}

const SHOWCASE = buildShowcase();

export function HomeView({ filter }: { filter: CatalogFilter }) {
  const { t, lang, ready, inventory, stats, money } = useApp();
  const cases = getCasesForFilter(filter);
  const invValue = inventory.reduce((sum, item) => sum + item.price, 0);

  const tabs: { value: CatalogFilter; href: string; label: string; count: number }[] = [
    { value: "popular", href: "/", label: t("tabPopular"), count: getPopularCases().length },
    { value: "items", href: "/?cat=items", label: t("tabItems"), count: CASES.length },
    { value: "best", href: "/?cat=best", label: t("tabBest"), count: getBestCases().length },
  ];

  const faq = t("faq").slice(0, 5);

  return (
    <div>
      {/* ============ HERO (left-aligned, bez gradientów i blurów) ============ */}
      <section className="border-b border-line">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-2" />
                {t("heroEyebrow")}
              </p>
              <h1 className="mt-4 max-w-[20ch] text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em] text-primary sm:text-[40px]">
                {t("heroTitle")}
              </h1>
              <p className="lead mt-5 max-w-[62ch]">{t("heroLead")}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="#katalog" className="btn-primary btn-lg">
                  {t("ctaBrowse")}
                  <Icon name="arrowRight" size={18} />
                </a>
                <Link href="/odds" className="btn-secondary btn-lg">
                  {t("ctaOdds")}
                </Link>
              </div>
            </div>

            <Reveal delay={1} className="lg:col-span-5">
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-meta">{t("heroEyebrow")}</span>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] text-meta">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-2" />
                    {t("ageNotice")}
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-px bg-line">
                  <div className="bg-surface-1 p-4 sm:p-5">
                    <dt className="text-xs text-secondary">{t("statCases")}</dt>
                    <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary">
                      {formatNumber(CASES.length, lang)}
                    </dd>
                  </div>
                  <div className="bg-surface-1 p-4 sm:p-5">
                    <dt className="text-xs text-secondary">{t("statItems")}</dt>
                    <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary">
                      {formatNumber(totalItemCount(), lang)}
                    </dd>
                  </div>
                  <div className="bg-surface-1 p-4 sm:p-5">
                    <dt className="text-xs text-secondary">{t("statRare")}</dt>
                    <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary">
                      {formatPercent(RARE_CHANCE, lang, 2)}
                    </dd>
                  </div>
                  <div className="bg-surface-1 p-4 sm:p-5">
                    <dt className="text-xs text-secondary">{t("statYourOpens")}</dt>
                    <dd className="mt-2 font-mono text-[28px] font-semibold leading-none tabular text-primary">
                      {ready ? formatNumber(stats.casesOpened, lang) : "—"}
                    </dd>
                  </div>
                </dl>
                <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-2/50 px-4 py-3 sm:px-5">
                  <span className="text-xs text-secondary">
                    {t("statYourValue")}:{" "}
                    <span className="font-mono text-[13px] font-semibold tabular text-primary">
                      {ready ? money(invValue) : "—"}
                    </span>
                  </span>
                  <Link href="/inventory" className="inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-secondary transition-colors hover:text-primary">
                    {t("inventory")}
                    <Icon name="arrowRight" size={13} />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ Nota o fikcyjnych skrzynkach ============ */}
      <aside className="border-b border-line bg-surface-1">
        <div className="container-page flex items-start gap-3 py-3.5">
          <Icon name="info" size={18} className="mt-0.5 shrink-0 text-accent-2" />
          <p className="max-w-[95ch] text-sm leading-relaxed text-secondary">{t("fictionalNotice")}</p>
        </div>
      </aside>

      {/* ============ KATALOG (SSR, filtry jako linki) ============ */}
      <section id="katalog" className="container-page scroll-mt-32 py-12 sm:py-16">
        <Reveal>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[58ch]">
              <p className="eyebrow mb-2.5">{t("catalogEyebrow")}</p>
              <h2 className="h2 text-primary">{t("catalogTitle")}</h2>
              <p className="mt-2.5 text-secondary">{t("catalogLead")}</p>
            </div>
            <nav aria-label={t("catalogTitle")} className="min-w-0">
              <ul className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-line">
                {tabs.map((tab) => {
                  const active = filter === tab.value;
                  return (
                    <li key={tab.value} className="shrink-0">
                      <Link
                        href={tab.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "-mb-px inline-flex h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors duration-[var(--dur-fast)]",
                          active
                            ? "border-accent-2 text-primary"
                            : "border-transparent text-secondary hover:border-strong hover:text-primary"
                        )}
                      >
                        {tab.label}
                        <span className="font-mono text-[11px] tabular text-meta">{tab.count}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </Reveal>

        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {cases.map((c, i) => (
            <Reveal key={c.slug} delay={Math.min(i, 7)} className="h-full">
              <CaseCard c={c} badge={filter === "popular" ? "popular" : c.featured ? "featured" : undefined} />
            </Reveal>
          ))}
        </div>

        <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-secondary">
          <span className="inline-flex items-center gap-2">
            <Icon name="barChart" size={16} className="text-meta" />
            {t("oddsNote")}
          </span>
          <Link href="/odds" className="link inline-flex items-center gap-1 text-sm">
            {t("homeOddsLink")}
            <Icon name="arrowRight" size={14} />
          </Link>
        </p>
      </section>

      {/* ============ JAK DZIAŁA SYMULATOR ============ */}
      <section className="border-y border-line bg-surface-1">
        <div className="container-page py-12 sm:py-16">
          <Reveal>
            <p className="eyebrow mb-2.5">{t("howEyebrow")}</p>
            <h2 className="h2 text-primary">{t("howTitle")}</h2>
          </Reveal>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {t("howSteps").map((step, i) => (
              <li key={step.title}>
                <Reveal delay={i} className="border-t border-line pt-5">
                  <span className="font-mono text-xs font-semibold tabular text-accent-2">0{i + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-primary">{step.title}</h3>
                  <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-secondary">{step.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            <Link href="/methodology" className="link inline-flex items-center gap-1.5 text-sm">
              {t("navMethodology")}
              <Icon name="arrowRight" size={14} />
            </Link>
          </p>
        </div>
      </section>

      {/* ============ SZANSE ============ */}
      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow mb-2.5">{t("oddsEyebrow")}</p>
            <h2 className="h2 text-primary">{t("homeOddsTitle")}</h2>
            <p className="mt-3 max-w-[52ch] text-secondary">{t("homeOddsLead")}</p>
            <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-meta">{t("oddsRng")}</p>
            <Link href="/odds" className="btn-secondary mt-6">
              {t("homeOddsLink")}
              <Icon name="arrowRight" size={16} />
            </Link>
          </Reveal>
          <Reveal delay={1} className="lg:col-span-7">
            <OddsTable compact />
          </Reveal>
        </div>
      </section>

      {/* ============ PRZYKŁADOWE PRZEDMIOTY ============ */}
      <section className="border-y border-line bg-surface-1">
        <div className="container-page py-12 sm:py-16">
          <Reveal>
            <div className="max-w-[62ch]">
              <p className="eyebrow mb-2.5">{t("items")}</p>
              <h2 className="h2 text-primary">{t("itemsShowcaseTitle")}</h2>
              <p className="mt-2.5 text-secondary">{t("itemsShowcaseLead")}</p>
            </div>
          </Reveal>
          <ul className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
            {SHOWCASE.map((item, i) => {
              const label = RARITY_LABELS[item.rarity];
              return (
                <li key={item.name}>
                  <Reveal delay={Math.min(i, 7)} className="h-full">
                    <div className="card flex h-full flex-col p-3">
                      <span aria-hidden="true" className="mb-3 block h-[3px] w-full rounded-full" style={{ backgroundColor: label.color }} />
                      <div className="flex aspect-[4/3] items-center justify-center">
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={512}
                          height={384}
                          sizes="(min-width: 1024px) 180px, (min-width: 768px) 30vw, 42vw"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="mt-3 min-w-0">
                        <p className="truncate text-xs text-meta">{item.weapon}</p>
                        <p className="truncate text-sm font-medium text-primary">{item.finish}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
                        <span className="truncate text-[11px] font-medium" style={{ color: label.color }}>
                          {lang === "pl" ? label.pl : label.en}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-semibold tabular text-primary">{money(item.price)}</span>
                      </div>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============ FAQ (details/summary — działa bez JS) ============ */}
      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow mb-2.5">{t("faqEyebrow")}</p>
            <h2 className="h2 text-primary">{t("homeFaqTitle")}</h2>
            <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-secondary">{t("faqDesc")}</p>
            <Link href="/faq" className="link mt-4 inline-flex items-center gap-1.5 text-sm">
              {t("homeFaqMore")}
              <Icon name="arrowRight" size={14} />
            </Link>
          </Reveal>
          <Reveal delay={1} className="lg:col-span-8">
            <Accordion items={faq} defaultOpen={0} />
          </Reveal>
        </div>
      </section>

      {/* ============ CTA końcowe ============ */}
      <section className="border-t border-line bg-surface-1">
        <div className="container-page flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="h3 text-primary">{t("ctaBrowse")}</h2>
            <p className="mt-1.5 max-w-[60ch] text-sm text-secondary">
              {CASES.length} {itemsWord(CASES.length, lang)} · {t("tagline")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="#katalog" className="btn-primary">
              {t("ctaBrowse")}
              <Icon name="arrowRight" size={16} />
            </a>
            <Link href="/calculator" className="btn-secondary">
              {t("navCalculator")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

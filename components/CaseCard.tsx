"use client";

import Image from "next/image";
import { Link } from "@/components/TransitionLink";
import type { CaseDef } from "@/lib/types";
import { useApp } from "./Providers";
import { Icon } from "./icons";
import { itemsWord } from "@/lib/i18n";
import { Badge } from "./ui/Badge";

/**
 * Karta skrzynki: cała powierzchnia jest linkiem do /case/[slug] (rozciągnięty link),
 * a link „Szanse” obok karty prowadzi do /odds. Hover: obraz unosi się o 3 px,
 * krawędź jaśnieje — bez cienia i bez skalowania całej karty.
 */
export function CaseCard({ c, badge }: { c: CaseDef; badge?: "popular" | "featured" }) {
  const { t, lang, money } = useApp();

  return (
    <article className="group relative flex h-full flex-col rounded-[8px] border border-line bg-surface-1 p-3.5 transition-[border-color,background-color] duration-[var(--dur-med)] ease-[var(--ease-out)] hover:border-strong hover:bg-surface-2 sm:p-4">
      <Link
        href={`/case/${c.slug}`}
        className="absolute inset-0 z-0 rounded-[8px] focus-visible:outline-offset-4"
        aria-label={`${c.name} — ${t("openCase")}`}
      />

      <div className="pointer-events-none relative z-10 mb-3 flex min-h-[24px] items-start justify-between gap-2">
        {badge === "popular" ? (
          <Badge tone="info" dot>
            {t("badgePopular")}
          </Badge>
        ) : badge === "featured" ? (
          <Badge tone="accent">{t("badgeFeatured")}</Badge>
        ) : (
          <span />
        )}
      </div>

      <div className="pointer-events-none relative z-10 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[6px] bg-base/40">
        <Image
          src={c.image}
          alt={c.name}
          width={512}
          height={384}
          sizes="(min-width: 1280px) 230px, (min-width: 1024px) 22vw, (min-width: 768px) 28vw, 44vw"
          className="h-full w-full object-contain transition-transform duration-[var(--dur-med)] ease-[var(--ease-out)] group-hover:-translate-y-[3px]"
        />
      </div>

      <div className="pointer-events-none relative z-10 mt-3.5 flex flex-1 flex-col">
        <h3 className="text-[15px] font-semibold leading-snug text-primary sm:text-base">{c.name}</h3>
        <p className="mt-1 font-mono text-[11px] text-meta">
          {c.items.length} {itemsWord(c.items.length, lang)}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="font-mono text-sm font-semibold tabular text-primary">{money(c.price)}</span>
          <Link
            href="/odds"
            className="pointer-events-auto relative z-20 inline-flex min-h-[32px] items-center gap-1 rounded-[6px] px-1.5 text-xs font-medium text-secondary transition-colors hover:text-primary"
            aria-label={`${t("viewOdds")} — ${c.name}`}
          >
            {t("odds")}
            <Icon name="arrowUpRight" size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}

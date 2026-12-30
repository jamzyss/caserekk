"use client";

import { Link } from "@/components/TransitionLink";
import { useApp } from "./Providers";
import { Icon } from "./icons";
import { cn } from "@/lib/format";

export interface Crumb {
  href?: string;
  label: string;
}

/** Okruszki nawigacyjne (dostępna lista ol + aria-current na bieżącej stronie). */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const { t } = useApp();
  return (
    <nav aria-label={t("breadcrumb")} className={cn("text-xs text-meta", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="inline-flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="inline-flex min-h-[28px] items-center rounded-[4px] text-secondary transition-colors hover:text-primary">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="text-secondary">
                  {item.label}
                </span>
              )}
              {!last && <Icon name="chevronRight" size={12} className="text-muted" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

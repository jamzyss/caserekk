"use client";

import { useApp } from "./Providers";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { Reveal } from "./Reveal";
import { cn } from "@/lib/format";

/**
 * PageShell — wspólny szkielet podstron: okruszki, eyebrow, pojedynczy H1, lead i treść.
 * width: "default" (do 1280 px), "narrow" (do 880 px), "prose" (do 760 px).
 */
export function PageShell({
  eyebrow,
  title,
  lead,
  crumbs,
  children,
  aside,
  width = "default",
  className,
}: {
  eyebrow?: string;
  title: string;
  lead?: React.ReactNode;
  /** Okruszki bez strony głównej (dodawana automatycznie). */
  crumbs: { href?: string; label: string }[];
  children: React.ReactNode;
  /** Opcjonalna kolumna obok nagłówka (np. akcje, przełączniki). */
  aside?: React.ReactNode;
  width?: "default" | "narrow" | "prose";
  className?: string;
}) {
  const { t } = useApp();
  const allCrumbs: Crumb[] = [{ href: "/", label: t("home") }, ...crumbs];

  return (
    <div className={cn("container-page py-6 sm:py-10", className)}>
      <Breadcrumbs items={allCrumbs} />
      <Reveal className="mt-5">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className={cn("min-w-0", width === "narrow" && "max-w-[880px]", width === "prose" && "max-w-[760px]")}>
            {eyebrow && <p className="eyebrow mb-2.5">{eyebrow}</p>}
            <h1 className="h1 text-primary">{title}</h1>
            {lead && <p className="lead mt-3 max-w-[65ch]">{lead}</p>}
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      </Reveal>
      <div className={cn("mt-8", width === "narrow" && "max-w-[880px]", width === "prose" && "max-w-[760px]")}>{children}</div>
    </div>
  );
}

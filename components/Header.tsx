"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Link } from "@/components/TransitionLink";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { useApp } from "./Providers";
import { Icon, type IconName } from "./icons";
import { Segmented, type SegOption } from "./ui/Segmented";
import { cn } from "@/lib/format";
import type { StringKey } from "@/lib/i18n";

interface NavItem {
  href: string;
  key: StringKey;
  icon: IconName;
}

const PRIMARY: NavItem[] = [
  { href: "/", key: "navCases", icon: "package" },
  { href: "/odds", key: "navOdds", icon: "barChart" },
  { href: "/calculator", key: "navCalculator", icon: "calculator" },
  { href: "/trade-up", key: "navTradeUp", icon: "repeat" },
  { href: "/leaderboard", key: "navLeaderboard", icon: "trophy" },
];

const MORE: NavItem[] = [
  { href: "/faq", key: "navFaq", icon: "helpCircle" },
  { href: "/guides", key: "navGuides", icon: "bookOpen" },
  { href: "/news", key: "navNews", icon: "newspaper" },
  { href: "/methodology", key: "navMethodology", icon: "flask" },
  { href: "/glossary", key: "navGlossary", icon: "bookA" },
  { href: "/changelog", key: "navChangelog", icon: "history" },
  { href: "/contact", key: "navContact", icon: "mail" },
];

const LEGAL: NavItem[] = [
  { href: "/terms", key: "navTerms", icon: "fileText" },
  { href: "/privacy", key: "navPrivacy", icon: "shield" },
];

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isPathActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const { t, lang, setLang, currency, setCurrency, inventory, money } = useApp();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const invValue = useMemo(() => inventory.reduce((sum, item) => sum + item.price, 0), [inventory]);
  const moreActive = MORE.some((m) => isPathActive(pathname, m.href));

  const currencyOptions: readonly SegOption<"USD" | "PLN">[] = useMemo(
    () => [
      { value: "USD", label: t("currencyUsd"), ariaLabel: "USD" },
      { value: "PLN", label: t("currencyPln"), ariaLabel: "PLN" },
    ],
    [t]
  );

  const langOptions: readonly SegOption<"pl" | "en">[] = useMemo(
    () => [
      { value: "pl", label: t("langPl"), ariaLabel: t("switchToPl") },
      { value: "en", label: t("langEn"), ariaLabel: t("switchToEn") },
    ],
    [t]
  );

  // Zamknij menu po zmianie trasy.
  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  // Menu „Więcej”: zamknięcie kliknięciem poza obszarem.
  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [moreOpen]);

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    setMobileOpen(false);
    if (restoreFocus) {
      window.setTimeout(() => {
        (openerRef.current ?? menuBtnRef.current)?.focus?.();
      }, 0);
    }
  }, []);

  // Drawer mobilny: blokada przewijania tła, Escape, pułapka fokusu, przywrócenie fokusu.
  useEffect(() => {
    if (!mobileOpen) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      drawerRef.current?.querySelector<HTMLElement>("[data-drawer-close]")?.focus();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const nodes = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !drawerRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !drawerRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen, closeDrawer]);

  const onMoreButtonKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setMoreOpen(true);
      window.setTimeout(() => {
        const items = moreRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
        if (!items || items.length === 0) return;
        (event.key === "ArrowDown" ? items[0] : items[items.length - 1]).focus();
      }, 0);
    }
  };

  const onMoreKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!moreOpen) return;
    const items = Array.from(moreRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    if (event.key === "Escape") {
      event.preventDefault();
      setMoreOpen(false);
      moreBtnRef.current?.focus();
      return;
    }
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(current + 1 + items.length) % items.length].focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[current <= 0 ? items.length - 1 : current - 1].focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1].focus();
    } else if (event.key === "Tab" && !event.shiftKey && current === items.length - 1) {
      setMoreOpen(false);
    }
  };

  const navLinkClass = (active: boolean) =>
    cn(
      "relative inline-flex h-11 items-center rounded-[6px] px-2.5 text-sm font-medium transition-colors duration-[var(--dur-fast)] hover:text-primary",
      "after:absolute after:inset-x-2.5 after:bottom-[7px] after:h-[2px] after:origin-left after:rounded-full after:bg-accent-2 after:transition-transform after:duration-[var(--dur-med)] after:ease-[var(--ease-out)]",
      active ? "text-primary after:scale-x-100" : "text-secondary after:scale-x-0"
    );

  const drawerLinkClass = (active: boolean) =>
    cn(
      "flex h-11 items-center gap-3 rounded-[6px] border-l-2 px-3 text-[15px] transition-colors",
      active
        ? "border-accent-2 bg-accent-soft font-medium text-primary"
        : "border-transparent text-secondary hover:bg-white/[0.04] hover:text-primary"
    );

  return (
    <header className="site-header sticky top-0 z-[var(--z-header)] border-b border-line bg-base">
      {/* Stały pasek informacyjny: symulator bez prawdziwych pieniędzy */}
      <div className="border-b border-line bg-surface-1">
        <p className="container-page flex h-7 items-center justify-center gap-2 text-center font-mono text-[11px] tracking-[0.03em] text-meta">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-2" />
          <span className="truncate">{t("simNotice")}</span>
        </p>
      </div>

      <div className="container-page">
        <div className="flex h-16 flex-nowrap items-center justify-between gap-3">
          <Link href="/" className="shrink-0 rounded-[6px] py-1" aria-label={`${t("brand")} — ${t("home")}`}>
            <Logo />
          </Link>

          {/* Nawigacja desktop (xl+): pełne menu bez zawijania */}
          <nav aria-label={t("menuLabel")} className="hidden xl:flex xl:items-center xl:gap-0.5">
            {PRIMARY.map((item) => {
              const active = isPathActive(pathname, item.href);
              return (
                <Link key={item.href} href={item.href} className={navLinkClass(active)} aria-current={active ? "page" : undefined}>
                  {t(item.key)}
                </Link>
              );
            })}
            <div ref={moreRef} className="relative" onKeyDown={onMoreKeyDown}>
              <button
                ref={moreBtnRef}
                type="button"
                className={navLinkClass(moreActive && !moreOpen)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                aria-controls="more-menu"
                onClick={() => setMoreOpen((v) => !v)}
                onKeyDown={onMoreButtonKeyDown}
              >
                {t("more")}
                <Icon name="chevronDown" size={14} className={cn("ml-1 transition-transform duration-[var(--dur-med)]", moreOpen && "rotate-180")} />
              </button>
              {moreOpen && (
                <div
                  id="more-menu"
                  role="menu"
                  aria-label={t("more")}
                  className="anim-pop absolute left-0 top-[calc(100%+4px)] z-[var(--z-dropdown)] w-60 rounded-[8px] border border-strong bg-surface-2 p-1.5 shadow-[var(--shadow-pop)]"
                >
                  {MORE.map((m) => {
                    const active = isPathActive(pathname, m.href);
                    return (
                      <Link
                        key={m.href}
                        href={m.href}
                        role="menuitem"
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMoreOpen(false)}
                        className={cn(
                          "flex h-10 items-center gap-2.5 rounded-[6px] px-2.5 text-sm transition-colors hover:bg-white/[0.05] hover:text-primary",
                          active ? "text-primary" : "text-secondary"
                        )}
                      >
                        <Icon name={m.icon} size={16} className={active ? "text-accent-2" : "text-meta"} />
                        {t(m.key)}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Przełączniki waluty i języka (md+): osobne kontrolki */}
            <div className="hidden items-center gap-2 md:flex">
              <Segmented options={currencyOptions} value={currency} onChange={setCurrency} label={t("currency")} className="h-11" />
              <Segmented options={langOptions} value={lang} onChange={setLang} label={t("language")} className="h-11" />
            </div>

            <Link
              href="/inventory"
              className="btn btn-secondary btn-sm hidden h-11 md:inline-flex"
              aria-label={`${t("inventory")}: ${inventory.length}`}
            >
              <Icon name="package" size={16} />
              <span className="hidden lg:inline">{t("inventory")}</span>
              <span className="rounded-[4px] bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular text-[#b9a2ff]">
                {inventory.length}
              </span>
              <span className="hidden font-mono text-[11px] font-normal tabular text-meta xl:inline">{money(invValue)}</span>
            </Link>

            <Link
              href="/inventory"
              className="btn btn-ghost btn-icon relative md:hidden"
              aria-label={`${t("inventory")} (${inventory.length})`}
            >
              <Icon name="package" size={20} />
              <span
                aria-hidden="true"
                className="absolute right-1 top-1 min-w-[18px] rounded-full bg-accent px-1 text-center font-mono text-[10px] font-semibold leading-[18px] text-white"
              >
                {inventory.length > 99 ? "99+" : inventory.length}
              </span>
            </Link>

            <button
              ref={menuBtnRef}
              type="button"
              className="btn btn-secondary btn-icon xl:hidden"
              aria-label={t("openMenu")}
              aria-expanded={mobileOpen}
              aria-controls="mobile-drawer"
              aria-haspopup="dialog"
              onClick={() => setMobileOpen(true)}
            >
              <Icon name="menu" size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Drawer mobilny / tabletowy (< xl) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[var(--z-drawer)] xl:hidden">
          <div className="anim-fade absolute inset-0 bg-black/70" aria-hidden="true" onClick={() => closeDrawer(true)} />
          <aside
            ref={drawerRef}
            id="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t("menuLabel")}
            className="anim-drawer absolute inset-y-0 right-0 flex w-[min(380px,92vw)] flex-col border-l border-line bg-surface-1 shadow-[var(--shadow-pop)]"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
              <Logo />
              <button
                type="button"
                data-drawer-close
                onClick={() => closeDrawer(true)}
                className="btn btn-ghost btn-icon"
                aria-label={t("closeMenu")}
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <Link
                href="/inventory"
                onClick={() => closeDrawer(false)}
                aria-current={isPathActive(pathname, "/inventory") ? "page" : undefined}
                className="mb-4 flex items-center justify-between gap-3 rounded-[8px] border border-line bg-surface-2 px-3 py-2.5 transition-colors hover:border-strong"
              >
                <span className="flex items-center gap-2.5 text-sm text-secondary">
                  <Icon name="package" size={16} className="text-meta" />
                  {t("inventory")}
                </span>
                <span className="font-mono text-xs tabular text-primary">
                  {inventory.length} · {money(invValue)}
                </span>
              </Link>

              <p className="eyebrow mb-1.5 px-3">{t("navTools")}</p>
              <nav aria-label={t("navTools")}>
                <ul className="space-y-0.5">
                  {PRIMARY.map((item) => {
                    const active = isPathActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => closeDrawer(false)}
                          aria-current={active ? "page" : undefined}
                          className={drawerLinkClass(active)}
                        >
                          <Icon name={item.icon} size={18} className={active ? "text-accent-2" : "text-meta"} />
                          {t(item.key)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <p className="eyebrow mb-1.5 mt-5 px-3">{t("navResources")}</p>
              <nav aria-label={t("navResources")}>
                <ul className="space-y-0.5">
                  {MORE.map((item) => {
                    const active = isPathActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => closeDrawer(false)}
                          aria-current={active ? "page" : undefined}
                          className={drawerLinkClass(active)}
                        >
                          <Icon name={item.icon} size={18} className={active ? "text-accent-2" : "text-meta"} />
                          {t(item.key)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <p className="eyebrow mb-1.5 mt-5 px-3">{t("navLegal")}</p>
              <nav aria-label={t("navLegal")}>
                <ul className="space-y-0.5">
                  {LEGAL.map((item) => {
                    const active = isPathActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => closeDrawer(false)}
                          aria-current={active ? "page" : undefined}
                          className={drawerLinkClass(active)}
                        >
                          <Icon name={item.icon} size={18} className={active ? "text-accent-2" : "text-meta"} />
                          {t(item.key)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="shrink-0 space-y-3 border-t border-line px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-meta">{t("currency")}</span>
                <Segmented options={currencyOptions} value={currency} onChange={setCurrency} label={t("currency")} className="h-11" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-meta">{t("language")}</span>
                <Segmented options={langOptions} value={lang} onChange={setLang} label={t("language")} className="h-11" />
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}

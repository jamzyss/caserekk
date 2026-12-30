"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useMemo } from "react";
import { Logo } from "./Logo";
import { useApp } from "./Providers";
import { CASES } from "@/lib/cases";
import { formatMoney, cn } from "@/lib/format";

export function Header() {
  const { t, lang, setLang, inventory, cashMode, setCashMode } = useApp();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const nav = [
    { href: "/", label: t("cases") },
    { href: "/?cat=popular", label: t("popular") },
    { href: "/?cat=items", label: t("itemsNav") },
    { href: "/?cat=best", label: t("bestCases") },
    { href: "/calculator", label: t("caseCalculator") },
    { href: "/trade-up", label: t("tradeUp") },
    { href: "/leaderboard", label: t("leaderboard") },
  ];

  const more = [
    { href: "/odds", label: t("caseOdds") },
    { href: "/guides", label: t("guides") },
    { href: "/news", label: t("news") },
    { href: "/faq", label: t("faqPageTitle") },
    { href: "/methodology", label: t("methodology") },
    { href: "/glossary", label: t("glossary") },
    { href: "/changelog", label: t("changelog") },
  ];

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return CASES.filter((c) => c.name.toLowerCase().includes(s)).slice(0, 6);
  }, [q]);

  const invValue = inventory.reduce((a, i) => a + i.price, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0a0f1e]/85 backdrop-blur-xl">
      <div className="container-page">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="shrink-0" aria-label="caserek home">
            <Logo />
          </Link>

          <nav className="hidden xl:flex items-center gap-1">
            {nav.map((n) => (
              <Link
                key={n.href + n.label}
                href={n.href}
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-lg transition hover:text-white hover:bg-white/5",
                  pathname === n.href ? "text-white bg-white/5" : "text-gray-300"
                )}
              >
                {n.label}
              </Link>
            ))}
            <div className="relative">
              <button
                onClick={() => setMoreOpen((v) => !v)}
                className="px-3 py-2 text-sm font-medium rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition inline-flex items-center gap-1"
              >
                {t("more")}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={cn("transition", moreOpen && "rotate-180")}><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-white/10 bg-[#10182b] p-2 shadow-xl" onMouseLeave={() => setMoreOpen(false)}>
                  {more.map((m) => (
                    <Link key={m.href} href={m.href} onClick={() => setMoreOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-gray-200 hover:bg-white/5 hover:text-white">
                      {m.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="hidden lg:flex items-center gap-3 flex-1 max-w-md">
            <div className="relative w-full">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </span>
              <input
                value={q}
                onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                placeholder={t("search")}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-accent/50"
              />
              {searchOpen && results.length > 0 && (
                <div className="absolute mt-2 w-full rounded-xl border border-white/10 bg-[#10182b] p-2 shadow-xl">
                  {results.map((c) => (
                    <Link key={c.slug} href={`/case/${c.slug}`} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-white/5">
                      <img src={c.image} alt="" className="h-10 w-10 object-contain" />
                      <div className="min-w-0">
                        <div className="text-sm text-white truncate">{c.name}</div>
                        <div className="text-xs text-accent">{formatMoney(c.price)}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setCashMode(!cashMode)}
              className={cn("chip text-xs", cashMode && "border-accent/50 text-accent")}
              title="Cash Mode"
            >
              <span className={cn("h-2 w-2 rounded-full", cashMode ? "bg-green-400" : "bg-gray-500")} />
              {t("cashMode")}
            </button>
            <button onClick={() => setLang(lang === "pl" ? "en" : "pl")} className="chip text-xs font-semibold">
              {lang === "pl" ? "PL / EN" : "EN / PL"}
            </button>
            <Link href="/inventory" className="chip">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 7h16v11a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" stroke="currentColor" strokeWidth="2"/><path d="M9 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="2"/></svg>
              <span className="text-sm">{t("inventory")}</span>
              <span className="ml-1 rounded-md bg-accent/15 px-1.5 py-0.5 text-xs text-accent">{inventory.length}</span>
              {cashMode && <span className="text-xs text-green-400">{formatMoney(invValue)}</span>}
            </Link>
            <a href="https://discord.com" target="_blank" rel="noreferrer" className="chip" aria-label="Discord">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[#7289da]"><path d="M20 5.5A16.4 16.4 0 0015.9 4l-.2.4a13.3 13.3 0 00-7.4 0L8.1 4A16.4 16.4 0 004 5.5C1.5 9.2.8 12.9 1.1 16.5A16.7 16.7 0 006.2 19l1.1-1.8c-.6-.2-1.2-.5-1.7-.9l.4-.3c3.3 1.6 7 1.6 10.3 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.8a16.7 16.7 0 005.1-2.5c.4-4.2-.7-7.8-3.2-11zM8.5 14.3c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/></svg>
            </a>
            <button className="btn-primary !py-2 !px-4 text-sm">{t("signIn")}</button>
          </div>

          <button className="md:hidden p-2 text-gray-200" onClick={() => setMobileOpen((v) => !v)} aria-label="Menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/5 py-4 space-y-3">
            <div className="px-1">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("search")}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 px-3 text-sm text-white placeholder:text-gray-500 outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2 px-1">
              {nav.map((n) => (
                <Link key={n.href + n.label} href={n.href} onClick={() => setMobileOpen(false)} className="chip">{n.label}</Link>
              ))}
              {more.map((n) => (
                <Link key={n.href} href={n.href} onClick={() => setMobileOpen(false)} className="chip">{n.label}</Link>
              ))}
            </div>
            <div className="flex items-center gap-2 px-1 pt-2">
              <button onClick={() => setLang(lang === "pl" ? "en" : "pl")} className="chip text-xs font-semibold">{lang.toUpperCase()}</button>
              <Link href="/inventory" onClick={() => setMobileOpen(false)} className="chip">{t("inventory")} ({inventory.length})</Link>
              <button className="btn-primary !py-2 !px-4 text-sm ml-auto">{t("signIn")}</button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

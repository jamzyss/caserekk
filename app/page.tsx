"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/components/Providers";
import { CaseCard } from "@/components/CaseCard";
import { CASES, getPopularCases, getFeaturedCases } from "@/lib/cases";
import { RARITY_LABELS, type Rarity, type Skin } from "@/lib/types";
import { formatMoney, cn } from "@/lib/format";

interface LiveDrop {
  id: string;
  player: string;
  skin: Skin;
  caseName: string;
  price: number;
}

const NAMES = ["Kuba", "Mati", "Oskar", "Neo", "Raven", "Blaze", "Frost", "Pixel", "Niko", "Zed", "Luna", "Axel"];

function randomDrop(): LiveDrop {
  const c = CASES[Math.floor(Math.random() * CASES.length)];
  const pool = c.items.filter((i) => i.rarity !== "milspec");
  const skin = (pool.length ? pool : c.items)[Math.floor(Math.random() * (pool.length ? pool : c.items).length)];
  const name = NAMES[Math.floor(Math.random() * NAMES.length)] + Math.floor(Math.random() * 999);
  return { id: Math.random().toString(36).slice(2), player: name, skin, caseName: c.name, price: skin.price };
}

function HomeBody() {
  const { t, stats } = useApp();
  const searchParams = useSearchParams();
  const cat = searchParams.get("cat") ?? "popular";
  const [drops, setDrops] = useState<LiveDrop[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeCat, setActiveCat] = useState(cat);

  useEffect(() => {
    setActiveCat(cat);
  }, [cat]);

  useEffect(() => {
    setDrops(Array.from({ length: 14 }, randomDrop));
    const iv = setInterval(() => {
      setDrops((prev) => [randomDrop(), ...prev].slice(0, 18));
    }, 2800);
    return () => clearInterval(iv);
  }, []);

  const popular = useMemo(() => getPopularCases(), []);
  const featured = useMemo(() => getFeaturedCases(), []);
  const all = CASES;

  const cats = [
    { id: "popular", label: t("popular") },
    { id: "cases", label: t("cases") },
    { id: "items", label: t("itemsNav") },
    { id: "armory", label: t("armory") },
    { id: "terminals", label: t("terminals") },
    { id: "souvenirs", label: t("souvenirs") },
    { id: "stickers", label: t("stickers") },
    { id: "autographs", label: t("autographs") },
    { id: "collections", label: t("collections") },
    { id: "pins", label: t("pins") },
    { id: "patches", label: t("patches") },
    { id: "music", label: t("musicKits") },
    { id: "graffiti", label: t("graffiti") },
  ];

  const visibleCases = useMemo(() => {
    if (activeCat === "popular") return popular;
    if (activeCat === "cases" || activeCat === "all") return all;
    if (activeCat === "items") return all;
    return all;
  }, [activeCat, popular, all]);

  const counter = stats.casesOpened ?? 128473;
  const faq = t("faq") as { q: string; a: string }[];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[900px] rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute top-10 right-[10%] h-40 w-40 rounded-full bg-[#092067]/80 blur-2xl" />
        </div>
        <div className="container-page relative py-16 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-sm text-accent mb-6">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              {t("tagline")}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
              <span className="text-white">{t("heroTitle")}</span>
              <br />
              <span className="bg-gradient-to-r from-accent to-[#a7d8ff] bg-clip-text text-transparent">{t("heroTitle2")}</span>
            </h1>
            <p className="mt-6 text-lg text-gray-300 max-w-2xl leading-relaxed">
              {t("heroDesc")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#popular" className="btn-primary text-base px-7 py-3.5">
                {t("openCase")}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </a>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3">
                <div className="text-2xl font-extrabold text-white tabular-nums">{counter.toLocaleString("pl-PL")}</div>
                <div className="text-sm text-gray-400 leading-tight max-w-[160px]">{t("casesOpened")}</div>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl">
            {[
              { k: "79.92%", v: "Mil-Spec", c: "text-[#4b69ff]" },
              { k: "15.98%", v: "Restricted", c: "text-[#8847ff]" },
              { k: "3.20%", v: "Classified", c: "text-[#d32ce6]" },
              { k: "0.26%", v: "Gold", c: "text-[#ffd700]" },
            ].map((s) => (
              <div key={s.v} className="panel px-4 py-3">
                <div className={cn("text-xl font-bold", s.c)}>{s.k}</div>
                <div className="text-xs text-gray-400 mt-1">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORY BAR */}
      <section className="border-b border-white/5 bg-[#0c1326]/60 sticky top-16 z-30 backdrop-blur">
        <div className="container-page">
          <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar">
            {cats.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCat(c.id)}
                className={cn(
                  "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition border",
                  activeCat === c.id
                    ? "bg-accent text-[#06122a] border-accent"
                    : "bg-white/5 text-gray-300 border-white/5 hover:border-accent/40 hover:text-white"
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE DROPS */}
      <section className="container-page py-10">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <h2 className="section-title">{t("liveDrops")}</h2>
          </div>
          <span className="text-sm text-gray-500 hidden sm:block">Symulacja na żywo</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
          {drops.map((d) => (
            <div
              key={d.id}
              className="shrink-0 w-[150px] panel p-3 border-b-2"
              style={{ borderBottomColor: RARITY_LABELS[d.skin.rarity].color }}
            >
              <div className="flex items-center justify-between text-[10px] text-gray-400 mb-2">
                <span className="truncate max-w-[80px]">{d.player}</span>
                <span style={{ color: RARITY_LABELS[d.skin.rarity].color }}>●</span>
              </div>
              <div className="h-20 flex items-center justify-center">
                <img src={d.skin.image} alt={d.skin.name} className="max-h-full w-auto object-contain" loading="lazy" />
              </div>
              <div className="mt-2 text-[11px] text-white truncate">{d.skin.weapon}</div>
              <div className="text-[10px] text-gray-400 truncate">{d.skin.finish}</div>
              <div className="mt-1 text-xs font-semibold text-green-400">{formatMoney(d.price)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR / FILTERED CASES */}
      <section id="popular" className="container-page py-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-wider mb-2">Top</p>
            <h2 className="section-title">{activeCat === "popular" ? t("popularCases") : (cats.find((c) => c.id === activeCat)?.label ?? t("cases"))}</h2>
          </div>
          <button onClick={() => setActiveCat("cases")} className="text-sm text-gray-400 hover:text-white transition">{t("seeAll")} →</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {visibleCases.map((c) => (
            <CaseCard key={c.slug} c={c} label={activeCat === "popular" ? "HOT" : undefined} />
          ))}
        </div>
      </section>

      {/* CS2 ITEMS (showcase) */}
      <section className="container-page py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-wider mb-2">Dropy</p>
            <h2 className="section-title">{t("cs2Items")}</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {all[0].items.slice(0, 6).map((item) => (
            <div key={item.id} className="panel panel-hover p-3 border-b-2" style={{ borderBottomColor: RARITY_LABELS[item.rarity].color }}>
              <div className="h-24 flex items-center justify-center">
                <img src={item.image} alt={item.name} className="max-h-full w-auto object-contain" loading="lazy" />
              </div>
              <div className="mt-2 text-xs text-gray-400 truncate">{item.weapon}</div>
              <div className="text-sm text-white font-medium truncate">{item.finish}</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wide" style={{ color: RARITY_LABELS[item.rarity].color }}>{RARITY_LABELS[item.rarity].pl}</span>
                <span className="text-xs text-green-400 font-semibold">{formatMoney(item.price)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED CASES */}
      <section className="container-page py-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-wider mb-2">Featured</p>
            <h2 className="section-title">{t("featuredCases")}</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {featured.map((c) => (
            <CaseCard key={c.slug} c={c} />
          ))}
        </div>
      </section>

      {/* SOUVENIR / AUTOGRAPH / STICKER (reuse cases as showcase categories) */}
      <section className="container-page py-10">
        <div className="grid lg:grid-cols-3 gap-8">
          {[
            { title: t("souvenirPackages"), items: all.slice(0, 3) },
            { title: t("autographCapsules"), items: all.slice(3, 6) },
            { title: t("stickerCapsules"), items: all.slice(5, 8) },
          ].map((block) => (
            <div key={block.title}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">{block.title}</h3>
                <span className="text-xs text-gray-500">{t("seeAll")}</span>
              </div>
              <div className="space-y-3">
                {block.items.map((c) => (
                  <Link key={c.slug + block.title} href={`/case/${c.slug}`} className="panel panel-hover flex items-center gap-4 p-3">
                    <img src={c.image} alt={c.name} className="h-16 w-16 object-contain" loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-white truncate">{c.name}</div>
                      <div className="text-xs text-gray-400 mt-1">{c.items.length} {t("items").toLowerCase()}</div>
                    </div>
                    <div className="text-sm font-semibold text-green-400">{formatMoney(c.price)}</div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DISCORD CTA */}
      <section className="container-page py-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#5865F2]/30 bg-gradient-to-r from-[#1a1f4a] to-[#101a3a] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#5865F2]/20 blur-3xl" />
          <div>
            <p className="text-[#8ea1ff] font-semibold mb-2">Community</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">{t("joinDiscord")}</h2>
            <p className="mt-2 text-gray-300 max-w-xl">{t("joinDiscordDesc")}</p>
          </div>
          <a href="https://discord.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 rounded-xl bg-[#5865F2] px-6 py-3.5 font-semibold text-white hover:bg-[#4752c4] transition shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20 5.5A16.4 16.4 0 0015.9 4l-.2.4a13.3 13.3 0 00-7.4 0L8.1 4A16.4 16.4 0 004 5.5C1.5 9.2.8 12.9 1.1 16.5A16.7 16.7 0 006.2 19l1.1-1.8c-.6-.2-1.2-.5-1.7-.9l.4-.3c3.3 1.6 7 1.6 10.3 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.8a16.7 16.7 0 005.1-2.5c.4-4.2-.7-7.8-3.2-11zM8.5 14.3c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/></svg>
            {t("joinNow")}
          </a>
        </div>
      </section>

      {/* SEO + FAQ */}
      <section className="container-page py-14">
        <div className="grid lg:grid-cols-2 gap-10">
          <div>
            <p className="text-accent text-sm font-semibold uppercase tracking-wider mb-2">caserek</p>
            <h2 className="section-title mb-5">{t("seoTitle")}</h2>
            <div className="space-y-4 text-gray-300 leading-relaxed">
              <p>{t("seoP1")}</p>
              <p>{t("seoP2")}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {["CS2", "Case Opening", "Simulator", "Skins", "Free", "No Risk"].map((tag) => (
                <span key={tag} className="chip text-xs">{tag}</span>
              ))}
            </div>
          </div>
          <div>
            <h2 className="section-title mb-5">{t("faqTitle")}</h2>
            <div className="space-y-3">
              {faq.map((item, i) => (
                <div key={i} className="panel overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="font-medium text-white">{item.q}</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className={cn("shrink-0 text-gray-400 transition", openFaq === i && "rotate-180")}><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5 text-sm text-gray-300 leading-relaxed border-t border-white/5 pt-4">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="container-page py-14"><div className="max-w-3xl"><div className="h-10 w-2/5 animate-pulse rounded bg-white/5 mb-6" /><div className="h-8 w-3/5 animate-pulse rounded bg-white/5 mb-4" /><div className="h-4 w-full animate-pulse rounded bg-white/5 mb-8" /></div></div>}>
      <HomeBody />
    </Suspense>
  );
}

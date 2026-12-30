"use client";
import { useState } from "react";
import { useApp } from "@/components/Providers";
import { cn } from "@/lib/format";

export default function FAQPage() {
  const { t } = useApp();
  const [open, setOpen] = useState<number | null>(0);
  const faq = t("faq") as { q: string; a: string }[];
  const all = [...faq,
    { q: "Czy ceny skinów są prawdziwe? / Are skin prices real?", a: "Ceny są przykładowe (demo) i służą wyłącznie do symulacji. W produkcji można je podpiąć do API cen rynkowych." },
    { q: "Czy mogę zresetować ekwipunek? / Can I reset inventory?", a: "Tak — wyczyść dane strony (localStorage) w przeglądarce lub usuń przedmioty sprzedając je w ekwipunku." },
  ];
  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-accent font-semibold uppercase tracking-wider text-sm mb-2">caserek</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-8">{t("faqPageTitle")}</h1>
      <div className="max-w-3xl space-y-3">
        {all.map((item, i) => (
          <div key={i} className="panel overflow-hidden">
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
              <span className="font-medium text-white">{item.q}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className={cn("shrink-0 text-gray-400 transition", open === i && "rotate-180")}><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
            {open === i && <div className="px-5 pb-5 text-sm text-gray-300 leading-relaxed border-t border-white/5 pt-4">{item.a}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

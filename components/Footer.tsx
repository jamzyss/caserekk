"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { useApp } from "./Providers";

export function Footer() {
  const { t } = useApp();
  return (
    <footer className="relative z-10 border-t border-white/5 bg-[#070b16] mt-16">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-gray-400 max-w-sm leading-relaxed">
              {t("heroDesc")}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a href="https://discord.com" target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-gray-300 hover:bg-[#5865F2] hover:text-white transition" aria-label="Discord">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 5.5A16.4 16.4 0 0015.9 4l-.2.4a13.3 13.3 0 00-7.4 0L8.1 4A16.4 16.4 0 004 5.5C1.5 9.2.8 12.9 1.1 16.5A16.7 16.7 0 006.2 19l1.1-1.8c-.6-.2-1.2-.5-1.7-.9l.4-.3c3.3 1.6 7 1.6 10.3 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.8a16.7 16.7 0 005.1-2.5c.4-4.2-.7-7.8-3.2-11zM8.5 14.3c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/></svg>
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-gray-300 hover:bg-white/15 hover:text-white transition" aria-label="X">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-gray-300 hover:bg-red-600 hover:text-white transition" aria-label="YouTube">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 00.5 6.2 31 31 0 000 12a31 31 0 00.6 5.8 3 3 0 002.1 2.1c1.9.5 9.3.5 9.3.5s7.5 0 9.4-.5a3 3 0 002.1-2.1A31 31 0 0024 12a31 31 0 00-.5-5.8zM9.6 15.5v-7l6.3 3.5-6.3 3.5z"/></svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">{t("footerResources")}</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/guides" className="hover:text-white transition">{t("guides")}</Link></li>
              <li><Link href="/news" className="hover:text-white transition">{t("news")}</Link></li>
              <li><Link href="/faq" className="hover:text-white transition">{t("faqPageTitle")}</Link></li>
              <li><Link href="/methodology" className="hover:text-white transition">{t("methodology")}</Link></li>
              <li><Link href="/glossary" className="hover:text-white transition">{t("glossary")}</Link></li>
              <li><Link href="/changelog" className="hover:text-white transition">{t("changelog")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">{t("footerTools")}</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/calculator" className="hover:text-white transition">{t("caseCalculator")}</Link></li>
              <li><Link href="/trade-up" className="hover:text-white transition">{t("tradeUp")}</Link></li>
              <li><Link href="/odds" className="hover:text-white transition">{t("caseOdds")}</Link></li>
              <li><Link href="/leaderboard" className="hover:text-white transition">{t("leaderboard")}</Link></li>
              <li><Link href="/inventory" className="hover:text-white transition">{t("inventory")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">{t("footerLegal")}</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/terms" className="hover:text-white transition">{t("terms")}</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition">{t("privacy")}</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">{t("contact")}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/5 pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-xs text-gray-500 max-w-2xl leading-relaxed">
            {t("footerDisclaimer")}
          </p>
          <p className="text-xs text-gray-500">© {new Date().getFullYear()} caserek. {t("allRights")}</p>
        </div>
      </div>
    </footer>
  );
}

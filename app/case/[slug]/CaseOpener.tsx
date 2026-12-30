"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/components/TransitionLink";
import { CaseRoller, makeSpin, type Spin } from "@/components/CaseRoller";
import { CountUp } from "@/components/CountUp";
import { Icon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { useApp } from "@/components/Providers";
import { openCase, RARITY_ODDS, STATTRAK_CHANCE } from "@/lib/draw";
import { LEGACY_PREFS } from "@/lib/inventory";
import { formatFloat, formatPercent } from "@/lib/format";
import { RARITY_LABELS, RARITY_ORDER, type CaseDef, type InventoryItem, type Rarity } from "@/lib/types";
import { cn } from "@/lib/format";

const SLOW_MS = 5400;
const FAST_MS = 1300;

function readPref(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writePref(key: string, on: boolean): void {
  try {
    window.localStorage.setItem(key, on ? "1" : "0");
  } catch {
    // brak dostępu do localStorage — ustawienie działa tylko w tej sesji
  }
}

const GROUPED: { rarity: Rarity; items: CaseDef["items"] }[] = [...RARITY_ORDER]
  .reverse()
  .map((rarity) => ({ rarity, items: [] as CaseDef["items"] }));

/**
 * CaseOpener — pełny przepływ otwierania skrzynki:
 * stan bezczynności → rolka (rAF) → reveal wyniku (+4% zwycięzca, reszta 40%) →
 * panel wyniku z licznikiem wartości, sprzedażą wirtualną i „Otwórz kolejną”.
 * Obsługa klawiatury: Enter/Spacja na przyciskach, Spacja pomija animację.
 */
export function CaseOpener({ caseDef }: { caseDef: CaseDef }) {
  const { t, lang, money, addItem, removeItems, toast } = useApp();
  const [spin, setSpin] = useState<Spin | null>(null);
  const [phase, setPhase] = useState<"idle" | "rolling" | "revealed">("idle");
  const [result, setResult] = useState<InventoryItem | null>(null);
  const [sold, setSold] = useState(false);
  const [skipToken, setSkipToken] = useState(0);
  const [fastMode, setFastMode] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [prefsReady, setPrefsReady] = useState(false);

  const seq = useRef(0);
  const winnerRef = useRef<InventoryItem | null>(null);
  const handledRef = useRef<Set<number>>(new Set());
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  // Preferencje (szybkie otwarcie, dźwięk) — domyślnie wyłączone, zapis lokalny.
  useEffect(() => {
    setFastMode(readPref(LEGACY_PREFS.fastMode));
    setSoundOn(readPref(LEGACY_PREFS.sound));
    setPrefsReady(true);
  }, []);

  const toggleFast = () => {
    setFastMode((v) => {
      writePref(LEGACY_PREFS.fastMode, !v);
      return !v;
    });
  };
  const toggleSound = () => {
    setSoundOn((v) => {
      writePref(LEGACY_PREFS.sound, !v);
      return !v;
    });
  };

  const finishSpin = useCallback(
    (id: number) => {
      if (handledRef.current.has(id)) return;
      handledRef.current.add(id);
      const winner = winnerRef.current;
      if (!winner) return;
      addItem(winner);
      setResult(winner);
      setSold(false);
      setPhase("revealed");
      toast({
        title: t("youWon"),
        description: `${winner.statTrak ? "StatTrak™ " : ""}${winner.name} · ${money(winner.price)}`,
        tone: winner.rarity === "gold" || winner.rarity === "covert" ? "success" : "default",
      });
      // Fokus na głównym przycisku kontynuacji — wygodne otwieranie z klawiatury.
      window.setTimeout(() => nextBtnRef.current?.focus({ preventScroll: true }), 0);
    },
    [addItem, money, t, toast]
  );

  const startOpen = () => {
    if (phase === "rolling") return;
    const winner = openCase(caseDef);
    const reduce =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const durationMs = reduce ? 0 : fastMode ? FAST_MS : SLOW_MS;
    seq.current += 1;
    const id = seq.current;
    winnerRef.current = winner;
    setResult(null);
    setSold(false);
    setSkipToken(0);
    setSpin(makeSpin(caseDef, winner, durationMs, id));
    setPhase("rolling");
  };

  const skip = useCallback(() => setSkipToken((v) => v + 1), []);

  // Spacja pomija animację (poza polami formularzy).
  useEffect(() => {
    if (phase !== "rolling") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" && event.key !== " ") return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      event.preventDefault();
      skip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, skip]);

  const sell = () => {
    if (!result || sold) return;
    removeItems([result.uid]);
    setSold(true);
    toast({
      title: t("soldToast"),
      description: `${result.statTrak ? "StatTrak™ " : ""}${result.name} · ${money(result.price)}`,
      tone: "success",
    });
  };

  // Zawartość skrzynki pogrupowana od najrzadszej do najczęstszej.
  const grouped = GROUPED.map((g) => ({
    rarity: g.rarity,
    items: caseDef.items.filter((i) => i.rarity === g.rarity),
  })).filter((g) => g.items.length > 0);

  const resultTone = result ? RARITY_LABELS[result.rarity] : null;

  return (
    <div className="space-y-10">
      {/* ============ Panel otwierania ============ */}
      <section className="card overflow-hidden" aria-labelledby="open-panel-title">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2/40 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Image
              src={caseDef.image}
              alt=""
              width={512}
              height={384}
              sizes="48px"
              className="h-10 w-12 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="eyebrow">{t("caseEyebrow")}</p>
              <h2 id="open-panel-title" className="truncate text-base font-semibold text-primary">
                {caseDef.name}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-meta">
            <span>{t("casePriceLabel")}</span>
            <span className="font-mono text-sm font-semibold tabular text-primary">{money(caseDef.price)}</span>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {phase === "idle" && (
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-8">
              <div className="relative flex aspect-[4/3] items-center justify-center rounded-[8px] border border-line bg-base/60 p-4">
                <Image
                  src={caseDef.image}
                  alt={caseDef.name}
                  width={512}
                  height={384}
                  sizes="(min-width: 768px) 420px, 92vw"
                  priority
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <p className="body-copy max-w-[58ch]">{t("caseDesc")}</p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button type="button" className="btn-primary btn-lg" onClick={startOpen} data-testid="open-case">
                    <Icon name="package" size={20} />
                    {t("openCase")}
                    <span className="rounded-[4px] bg-black/20 px-1.5 py-0.5 font-mono text-xs font-semibold tabular">
                      {money(caseDef.price)}
                    </span>
                  </button>
                  <Link href="/odds" className="btn-secondary btn-lg">
                    <Icon name="barChart" size={18} />
                    {t("viewOdds")}
                  </Link>
                </div>

                {/* Przełączniki opcji otwierania (aria-pressed, zapis w localStorage) */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className={cn("btn btn-sm h-11 border", fastMode ? "border-accent-border bg-accent-soft text-primary" : "border-line bg-surface-2 text-secondary hover:text-primary")}
                    aria-pressed={fastMode}
                    onClick={toggleFast}
                    disabled={!prefsReady}
                  >
                    <Icon name="zap" size={16} />
                    {t("fastMode")}
                  </button>
                  <button
                    type="button"
                    className={cn("btn btn-sm h-11 border", soundOn ? "border-accent-border bg-accent-soft text-primary" : "border-line bg-surface-2 text-secondary hover:text-primary")}
                    aria-pressed={soundOn}
                    onClick={toggleSound}
                    disabled={!prefsReady}
                    aria-label={soundOn ? t("soundOn") : t("soundOff")}
                  >
                    <Icon name={soundOn ? "volume" : "volumeX"} size={16} />
                    {t("soundLabel")}
                  </button>
                </div>

                <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-meta">
                  <Icon name="info" size={15} className="mt-0.5 shrink-0" />
                  <span>{t("caseFictionalNote")}</span>
                </p>
              </div>
            </div>
          )}

          {phase !== "idle" && spin && (
            <div>
              <CaseRoller
                key={spin.id}
                spin={spin}
                soundOn={soundOn}
                skipToken={skipToken}
                onFinish={() => finishSpin(spin.id)}
              />

              {/* Pasek statusu: trwa losowanie */}
              <div className="mt-4 min-h-[44px]" role="status" aria-live="polite">
                {phase === "rolling" && (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-secondary">
                      {t("rolling")} <span className="ml-1 hidden text-meta sm:inline">{t("rollingHint")}</span>
                    </p>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={skip}
                      data-testid="skip-animation"
                    >
                      <Icon name="skipForward" size={16} />
                      {t("skipAnimation")}
                      <kbd className="ml-1 hidden rounded-[4px] border border-line bg-surface-1 px-1.5 py-0.5 font-mono text-[10px] text-meta sm:inline">
                        Space
                      </kbd>
                    </button>
                  </div>
                )}
              </div>

              {/* ============ Panel wyniku ============ */}
              {phase === "revealed" && result && resultTone && (
                <div
                  className="anim-pop relative mt-4 overflow-hidden rounded-[8px] border border-line bg-surface-2"
                  data-testid="open-result"
                >
                  <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[168px_minmax(0,1fr)_auto] md:items-center md:gap-6">
                    <div className="relative mx-auto w-full max-w-[220px] overflow-hidden rounded-[8px] border border-line bg-base/60 md:mx-0">
                      <div className="flex aspect-[4/3] items-center justify-center p-2">
                        <Image
                          src={result.image}
                          alt={result.name}
                          width={512}
                          height={384}
                          sizes="(min-width: 768px) 168px, 60vw"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      {/* Pasek rzadkości wjeżdżający od dołu (transform) */}
                      <span
                        aria-hidden="true"
                        className="anim-bar-rise absolute inset-x-0 bottom-0 h-1"
                        style={{ backgroundColor: resultTone.color }}
                      />
                    </div>

                    <div className="min-w-0 text-center md:text-left">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: resultTone.color }}>
                        {lang === "pl" ? resultTone.pl : resultTone.en} · {t("youWon")}
                      </p>
                      <h3 className="mt-1.5 break-words text-xl font-bold leading-tight text-primary sm:text-2xl">
                        {result.statTrak && (
                          <span className="mr-1.5 inline-block align-middle font-mono text-sm font-semibold text-[#e8a33d]">
                            StatTrak™
                          </span>
                        )}
                        {result.name}
                      </h3>
                      <dl className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-secondary md:justify-start">
                        <div className="inline-flex items-center gap-1.5">
                          <dt className="text-meta">{t("wear")}:</dt>
                          <dd className="font-medium text-primary">{result.wear}</dd>
                        </div>
                        <div className="inline-flex items-center gap-1.5">
                          <dt className="text-meta">{t("float")}:</dt>
                          <dd className="font-mono tabular text-primary">{formatFloat(result.float)}</dd>
                        </div>
                        <div className="inline-flex items-center gap-1.5">
                          <dt className="text-meta">{t("caseLabel")}:</dt>
                          <dd className="text-primary">{result.caseName}</dd>
                        </div>
                      </dl>
                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-meta">
                        <Icon name="checkCircle" size={14} className="text-[var(--success)]" />
                        {sold ? t("resultSold") : t("resultKept")}
                      </p>
                    </div>

                    <div className="flex flex-col items-stretch gap-2.5 md:min-w-[212px] md:items-end">
                      <p className="text-center font-mono text-2xl font-semibold tabular text-primary md:text-right">
                        <span className="sr-only">{t("value")}: </span>
                        <CountUp value={result.price} format={(n) => money(n)} duration={500} />
                      </p>
                      <button
                        ref={nextBtnRef}
                        type="button"
                        className="btn-primary w-full"
                        onClick={startOpen}
                        data-testid="open-another"
                      >
                        {t("openAnother")}
                        <Icon name="rotateCcw" size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-secondary w-full"
                        onClick={sell}
                        disabled={sold}
                        data-testid="sell-result"
                      >
                        {sold ? t("resultSold") : `${t("sellFor")} ${money(result.price)}`}
                      </button>
                      <Link href="/inventory" className="link inline-flex min-h-[36px] items-center justify-center gap-1 text-xs">
                        {t("inventory")}
                        <Icon name="arrowRight" size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ============ Zawartość skrzynki ============ */}
      <section aria-labelledby="case-contents-title">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-2">{t("odds")}</p>
            <h2 id="case-contents-title" className="h2 text-primary">
              {t("contains")}
            </h2>
            <p className="mt-2 max-w-[64ch] text-sm text-secondary">
              {t("oddsNote")} {t("statTrak")} {formatPercent(STATTRAK_CHANCE, lang, 0)} {t("statTrakOdds")}.
            </p>
          </div>
          <Link href="/odds" className="btn-secondary shrink-0 self-start sm:self-auto">
            <Icon name="barChart" size={16} />
            {t("viewOdds")}
          </Link>
        </div>

        <div className="mt-6 space-y-3">
          {grouped.map((group) => {
            const label = RARITY_LABELS[group.rarity];
            const odds = RARITY_ODDS[group.rarity];
            const perItem = odds / 100 / group.items.length;
            return (
              <details key={group.rarity} className="faq-item card" open>
                <summary className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-3 sm:px-5">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-[3px]" style={{ backgroundColor: label.color }} />
                    <span className="text-[15px] font-semibold text-primary">{lang === "pl" ? label.pl : label.en}</span>
                    <span className="font-mono text-xs text-meta">×{group.items.length}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="hidden font-mono text-[11px] text-meta sm:inline">
                      {lang === "pl" ? "za przedmiot" : "per item"}: {formatPercent(perItem, lang, 3)}
                    </span>
                    <span className="font-mono text-sm font-semibold tabular text-primary">{formatPercent(odds / 100, lang, 2)}</span>
                    <Icon name="chevronDown" size={16} className="faq-chevron text-meta" />
                  </span>
                </summary>
                <div className="faq-body">
                  <div>
                    <ul className="grid grid-cols-2 gap-3 border-t border-line p-4 sm:grid-cols-3 sm:p-5 lg:grid-cols-4 xl:grid-cols-5">
                      {group.items.map((item) => (
                        <li key={item.id} className="flex flex-col rounded-[8px] border border-line bg-surface-2/60 p-2.5">
                          <div className="flex aspect-[4/3] items-center justify-center rounded-[6px] bg-base/50 p-1.5">
                            <Image
                              src={item.image}
                              alt={`${item.name} — ${lang === "pl" ? label.pl : label.en}`}
                              width={512}
                              height={384}
                              sizes="(min-width: 1280px) 190px, (min-width: 1024px) 22vw, (min-width: 640px) 28vw, 42vw"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <p className="mt-2.5 truncate text-xs text-meta">{item.weapon}</p>
                          <p className="truncate text-sm font-medium text-primary">{item.finish}</p>
                          <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2">
                            <span className="truncate text-[11px] text-meta">{t("from")}</span>
                            <span className="shrink-0 font-mono text-xs font-semibold tabular text-primary">
                              {money(item.price)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </details>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link href="/odds" className="link inline-flex items-center gap-1.5">
            {t("homeOddsLink")}
            <Icon name="arrowRight" size={14} />
          </Link>
          <Link href="/methodology" className="link inline-flex items-center gap-1.5">
            {t("navMethodology")}
            <Icon name="arrowRight" size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}

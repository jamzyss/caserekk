"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CaseDef, InventoryItem, Skin } from "@/lib/types";
import { RARITY_LABELS } from "@/lib/types";
import { buildRollerStrip, secureRandom } from "@/lib/draw";
import { cn } from "@/lib/format";
import { useApp } from "@/components/Providers";

/** Wymiary kafelka i paska (px). Stałe, żeby matematyka pozycji była przewidywalna. */
const TILE = 132;
const GAP = 8;
const STEP = TILE + GAP;
const STRIP_LEN = 48;
const WINNER_INDEX = 36;

/** Ogon animacji: im większy wykładnik, tym dłuższe i wolniejsze wyhamowanie. */
const TAIL_POWER = 3.2;

export interface Spin {
  /** Unikalny identyfikator obrotu (klucz komponentu). */
  id: number;
  winner: InventoryItem;
  strip: Skin[];
  durationMs: number;
}

export function makeSpin(caseDef: CaseDef, winner: InventoryItem, durationMs: number, id: number): Spin {
  const strip = buildRollerStrip(caseDef, winner, STRIP_LEN, WINNER_INDEX, secureRandom);
  return { id, winner, strip, durationMs };
}

function createAudio(): AudioContext | null {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    return Ctor ? new Ctor() : null;
  } catch {
    return null;
  }
}

function playTick(ctx: AudioContext) {
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(760 + secureRandom() * 120, now);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Dźwięk jest opcjonalny — błąd audio nie może przerwać animacji.
  }
}

function playLand(ctx: AudioContext) {
  try {
    const now = ctx.currentTime;
    for (const [freq, delay, peak] of [
      [880, 0, 0.07],
      [1320, 0.07, 0.06],
    ] as const) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(peak, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.3);
    }
  } catch {
    // ignorujemy
  }
}

/**
 * CaseRoller — pozioma rolka otwierania skrzynki.
 * - Sterowana przez requestAnimationFrame (wyłącznie transform: translate3d na pasku).
 * - Zwycięzca ląduje na cienkiej niebieskiej linii z losowym przesunięciem w obrębie kafelka.
 * - Po zatrzymaniu: kafelek zwycięzcy +4%, pozostałe przygaszone do 40% (opacity).
 * - Pomiń: przycisk lub Spacja (skipToken). Reduced motion: od razu wynik.
 */
export function CaseRoller({
  spin,
  soundOn,
  skipToken,
  onFinish,
}: {
  spin: Spin;
  soundOn: boolean;
  skipToken: number;
  onFinish: () => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const finishRef = useRef<(() => void) | null>(null);
  const onFinishRef = useRef(onFinish);
  const [revealed, setRevealed] = useState(false);
  const { money } = useApp();

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const vw = viewport.clientWidth || 960;
    const center = WINNER_INDEX * STEP + TILE / 2;
    // Losowe przesunięcie w obrębie kafelka: ±0.32 szerokości (zwycięzca zawsze pod linią).
    const offset = (secureRandom() * 2 - 1) * TILE * 0.32;
    const endX = vw / 2 - center + offset;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduce ? 0 : Math.max(0, spin.durationMs);

    const audio = soundOn && total > 0 ? createAudio() : null;
    if (audio && audio.state === "suspended") void audio.resume().catch(() => undefined);

    let raf = 0;
    let done = false;
    let lastTickAt = 0;
    let lastIndex = -1;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      track.style.transform = `translate3d(${endX}px, 0, 0)`;
      if (audio) {
        playLand(audio);
        window.setTimeout(() => void audio.close().catch(() => undefined), 500);
      }
      setRevealed(true);
      onFinishRef.current();
    };
    finishRef.current = finish;

    const start = performance.now();
    const step = (now: number) => {
      if (done) return;
      const p = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - p, TAIL_POWER);
      const x = endX * eased;
      track.style.transform = `translate3d(${x}px, 0, 0)`;

      if (audio) {
        const idx = Math.floor((vw / 2 - x) / STEP);
        if (idx !== lastIndex) {
          lastIndex = idx;
          if (now - lastTickAt > 26 && Math.abs(x - endX) > 3) {
            playTick(audio);
            lastTickAt = now;
          }
        }
      }

      if (p < 1) raf = requestAnimationFrame(step);
      else finish();
    };

    track.style.transform = "translate3d(0, 0, 0)";
    if (total <= 0) finish();
    else raf = requestAnimationFrame(step);

    return () => {
      done = true;
      cancelAnimationFrame(raf);
      finishRef.current = null;
      if (audio && audio.state !== "closed") void audio.close().catch(() => undefined);
    };
    // spin.id jest kluczem komponentu — efekt celowo działa raz na obrót.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin.id]);

  // Pomiń animację (przycisk / Spacja): natychmiastowe zakończenie z tym samym wynikiem.
  useEffect(() => {
    if (skipToken > 0) finishRef.current?.();
  }, [skipToken]);

  return (
    <div
      ref={viewportRef}
      className={cn("roller-mask relative select-none overflow-hidden border-y border-line bg-surface-1 py-4", revealed && "roller-revealed")}
      aria-hidden="true"
    >
      {/* Cienka niebieska linia, na której zatrzymuje się zwycięzca */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-accent-2" />
      <div ref={trackRef} className="flex gap-2 will-change-transform">
        {spin.strip.map((skin, i) => {
          const label = RARITY_LABELS[skin.rarity];
          const isWinner = i === WINNER_INDEX;
          return (
            <div
              key={i}
              data-winner={isWinner ? "true" : undefined}
              className="roller-tile relative flex shrink-0 flex-col overflow-hidden rounded-[8px] border border-line bg-surface-2"
              style={{ width: TILE }}
            >
              <span aria-hidden="true" className="block h-[3px] w-full" style={{ backgroundColor: label.color }} />
              <div className="flex h-[88px] items-center justify-center px-2 pt-1">
                <Image
                  src={skin.image}
                  alt=""
                  width={512}
                  height={384}
                  sizes="132px"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="border-t border-line/70 bg-surface-1 px-2 py-1.5">
                <p className="truncate text-[11px] font-medium leading-tight text-primary">{skin.finish}</p>
                <p className="truncate font-mono text-[10px] leading-tight text-meta">{skin.weapon}</p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold leading-tight tabular text-primary">
                  {money(skin.price)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

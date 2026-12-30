"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseDef, InventoryItem, Skin } from "@/lib/types";
import { buildRollerStrip } from "@/lib/draw";
import { RARITY_LABELS } from "@/lib/types";
import { cn } from "@/lib/format";

interface Props {
  caseDef: CaseDef;
  winner: InventoryItem;
  rolling: boolean;
  onDone: () => void;
}

const ITEM_W = 150; // px
const GAP = 12; // px
const WINNER_INDEX = 52;
const STRIP_LEN = 65;

export function CaseRoller({ caseDef, winner, rolling, onDone }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [transition, setTransition] = useState("none");
  const [strip, setStrip] = useState<Skin[]>([]);

  // Build strip when winner changes.
  useEffect(() => {
    setStrip(buildRollerStrip(caseDef, winner, STRIP_LEN, WINNER_INDEX));
    setTransition("none");
    setOffset(0);
  }, [caseDef, winner]);

  // Start roll when `rolling` becomes true.
  useEffect(() => {
    if (!rolling) return;
    const container = containerRef.current;
    if (!container) return;

    // Reset to start.
    setTransition("none");
    setOffset(0);

    // Next frames: compute target and animate.
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
        const containerW = container.offsetWidth;
        const itemTotal = ITEM_W + GAP;
        // Center of winner item relative to track start.
        const winnerCenter = WINNER_INDEX * itemTotal + ITEM_W / 2;
        // Small random jitter so it doesn't always land dead-center.
        const jitter = (Math.random() - 0.5) * (ITEM_W * 0.55);
        const target = winnerCenter - containerW / 2 + jitter;
        setTransition("transform 6.5s cubic-bezier(0.08, 0.8, 0.1, 1)");
        setOffset(target);
      });
      return () => cancelAnimationFrame(raf2);
    });
    return () => cancelAnimationFrame(raf1);
  }, [rolling, winner]);

  const handleTransitionEnd = () => {
    if (rolling) onDone();
  };

  const rarityGlow: Record<string, string> = {
    milspec: "border-b-[#4b69ff]",
    restricted: "border-b-[#8847ff]",
    classified: "border-b-[#d32ce6]",
    covert: "border-b-[#eb4b4b]",
    gold: "border-b-[#ffd700]",
  };

  return (
    <div className="relative w-full">
      {/* Marker */}
      <div className="pointer-events-none absolute left-1/2 top-0 bottom-0 z-20 -translate-x-1/2 flex flex-col items-center">
        <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[14px] border-l-transparent border-r-transparent border-t-accent drop-shadow-[0_0_8px_rgba(78,161,255,0.9)]" />
        <div className="flex-1 w-[3px] bg-accent/80 shadow-[0_0_12px_rgba(78,161,255,0.9)]" />
        <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-b-[14px] border-l-transparent border-r-transparent border-b-accent drop-shadow-[0_0_8px_rgba(78,161,255,0.9)]" />
      </div>

      <div ref={containerRef} className="roller-mask overflow-hidden rounded-2xl border border-white/10 bg-[#0b1224]">
        <div
          ref={trackRef}
          className="flex items-stretch py-4"
          style={{
            gap: `${GAP}px`,
            transform: `translateX(-${offset}px)`,
            transition,
            willChange: "transform",
            paddingLeft: GAP,
            paddingRight: GAP,
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {strip.map((s, i) => (
            <div
              key={i}
              className={cn(
                "shrink-0 rounded-xl border border-white/5 bg-[#121b31] flex flex-col items-center justify-between p-2 border-b-4",
                rarityGlow[s.rarity] || "border-b-gray-500"
              )}
              style={{ width: ITEM_W, height: 150 }}
            >
              <div className="flex-1 flex items-center justify-center w-full">
                <img src={s.image} alt={s.name} className="max-h-[90px] w-auto object-contain" draggable={false} />
              </div>
              <div className="w-full text-center mt-1">
                <div className="text-[10px] text-gray-400 truncate">{s.weapon}</div>
                <div className="text-[11px] text-white font-medium truncate">{s.finish}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex justify-between text-xs text-gray-500 px-2">
        <span>{RARITY_LABELS.milspec.pl}</span>
        <span className="text-accent">▼</span>
        <span>{RARITY_LABELS.gold.pl}</span>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

/**
 * Reveal — jednorazowe wejście sekcji: opacity 0→1 + translateY 8px→0 (600 ms).
 * Ukrycie działa tylko gdy JS jest aktywny (klasa .js na <html>), więc bez JS
 * treść pozostaje widoczna. IntersectionObserver odpala animację raz i się rozłącza.
 * Opóźnienie w grupie: delay × 40 ms, maksymalnie 8 elementów (280 ms).
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const step = Math.max(0, Math.min(7, Math.round(delay)));

  return (
    <div
      ref={ref}
      className={cn("reveal", className)}
      data-visible={visible ? "true" : "false"}
      style={{ "--reveal-delay": `${step * 40}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

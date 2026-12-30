import type { HTMLAttributes } from "react";
import { cn } from "@/lib/format";

export type BadgeTone = "neutral" | "accent" | "info" | "success" | "warn";

const TONE: Record<BadgeTone, string> = {
  neutral: "badge-neutral",
  accent: "badge-accent",
  info: "badge-info",
  success: "badge-success",
  warn: "badge-warn",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** Kropka statusu (np. akcent w kolorze accent-2). */
  dot?: boolean;
}

/** Badge — mała etykieta mono. Warianty: neutral / accent / info / success / warn. */
export function Badge({ tone = "neutral", dot = false, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cn(TONE[tone], className)} {...rest}>
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-2" />}
      {children}
    </span>
  );
}

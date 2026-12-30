import type { HTMLAttributes } from "react";
import { cn } from "@/lib/format";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Padding: none (0), sm (16px), md (24px). */
  padding?: "none" | "sm" | "md";
  /** Delikatne podniesienie krawędzi na hover (bez cienia). */
  interactive?: boolean;
}

/** Card — powierzchnia surface-1 z 1 px obramowaniem, promień 8 px, bez cienia. */
export function Card({ padding = "md", interactive = false, className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "card",
        padding === "sm" && "p-4",
        padding === "md" && "p-4 sm:p-6",
        interactive && "transition-colors duration-[var(--dur-med)] ease-[var(--ease-out)] hover:border-strong hover:bg-surface-2",
        className
      )}
      {...rest}
    />
  );
}

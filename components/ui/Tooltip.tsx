import type { ReactNode } from "react";
import { cn } from "@/lib/format";

/**
 * Tooltip — podpowiedź CSS oparta na data-tip (pojawia się na hover i focus-visible).
 * Treść tooltipa nie jest jedynym nośnikiem informacji: element zwykle ma też aria-label.
 */
export function Tooltip({ tip, children, className }: { tip: string; children: ReactNode; className?: string }) {
  return (
    <span className={cn("tip inline-flex", className)} data-tip={tip}>
      {children}
    </span>
  );
}

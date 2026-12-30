import { cn } from "@/lib/format";

/**
 * Logo caserek — znak (skrzynka z zatrzaskiem) + wordmark.
 * Monochromatyczny obrys + pojedynczy fioletowy akcent (bez gradientów).
 */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-primary", className)}>
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false" className="shrink-0">
        <rect x="3" y="9" width="26" height="19" rx="3.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3 14.5h26" stroke="currentColor" strokeWidth="1.8" />
        <rect x="12.5" y="12" width="7" height="5" rx="1.2" fill="var(--accent)" />
        <path d="M10 9V7.5A2.5 2.5 0 0 1 12.5 5h7A2.5 2.5 0 0 1 22 7.5V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className="text-[19px] font-bold leading-none tracking-[-0.02em]">
          case<span className="text-accent">rek</span>
        </span>
      )}
    </span>
  );
}

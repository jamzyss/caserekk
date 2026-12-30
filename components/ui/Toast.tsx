"use client";

import { cn } from "@/lib/format";
import { Icon, type IconName } from "@/components/icons";

export type ToastTone = "default" | "success" | "danger";

export interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone?: ToastTone;
}

const TONE_ICON: Record<ToastTone, IconName> = {
  default: "info",
  success: "checkCircle",
  danger: "alert",
};

const TONE_COLOR: Record<ToastTone, string> = {
  default: "text-accent-2",
  success: "text-[var(--success)]",
  danger: "text-[var(--danger)]",
};

/**
 * ToastViewport — stos powiadomień w prawym dolnym rogu (nad paskiem mobilnym).
 * Kontener ma aria-live="polite", pojedyncze toasty są tylko opisywane (bez podwójnego odczytu).
 */
export function ToastViewport({
  toasts,
  onDismiss,
  dismissLabel,
  regionLabel,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
  dismissLabel: string;
  regionLabel: string;
}) {
  return (
    <div
      role="region"
      aria-label={regionLabel}
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[var(--z-toast)] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2 sm:bottom-6 sm:right-6"
    >
      {toasts.map((toast) => {
        const tone = toast.tone ?? "default";
        return (
          <div key={toast.id} className="anim-toast pointer-events-auto card flex items-start gap-3 bg-surface-2 p-3.5 shadow-[var(--shadow-pop)]">
            <Icon name={TONE_ICON[tone]} className={cn("mt-0.5 shrink-0", TONE_COLOR[tone])} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug text-primary">{toast.title}</p>
              {toast.description && <p className="mt-0.5 text-xs leading-relaxed text-meta">{toast.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={dismissLabel}
              className="-m-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-meta transition-colors hover:bg-white/[0.06] hover:text-primary"
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

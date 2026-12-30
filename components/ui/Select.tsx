import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/format";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  /** Pokazuje znacznik „*” i ustawia aria-required. */
  required?: boolean;
  /** Czytelny opis znacznika „*” dla czytników (np. „wymagane”). */
  requiredLabel?: string;
  className?: string;
  children: ReactNode;
}

/** Select — natywny select z etykietą, podpowiedzią i obsługą pola wymaganego. */
export function Select({ id, label, hint, required = false, requiredLabel, className, children, ...rest }: SelectProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className={cn("space-y-2", className)}>
      <label htmlFor={id} className="block text-sm font-medium text-primary">
        {label}
        {required && (
          <span className="ml-0.5 text-accent-2" aria-hidden="true">
            *
          </span>
        )}
        {required && requiredLabel && <span className="sr-only"> ({requiredLabel})</span>}
      </label>
      <select id={id} className="select" required={required} aria-required={required || undefined} aria-describedby={hintId} {...rest}>
        {children}
      </select>
      {hint && (
        <p id={hintId} className="text-xs leading-relaxed text-meta">
          {hint}
        </p>
      )}
    </div>
  );
}

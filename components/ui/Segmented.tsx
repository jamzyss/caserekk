import type { CSSProperties } from "react";
import { cn } from "@/lib/format";

export interface SegOption<T extends string> {
  value: T;
  /** Widoczna etykieta (krótka, np. „PL”, „USD”). */
  label: string;
  /** Pełna nazwa dla czytników (np. „Polski”). */
  ariaLabel?: string;
}

interface SegmentedProps<T extends string> {
  options: readonly SegOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name dla grupy przycisków. */
  label: string;
  className?: string;
  /** Rozciągnij na pełną szerokość kontenera. */
  block?: boolean;
}

/**
 * Segmented — segmentowany przełącznik z przesuwanym tłem (transform, 180 ms).
 * Stan aktywny: aria-pressed="true". Klawiatura: Tab + Enter/Spacja (natywne buttony).
 */
export function Segmented<T extends string>({ options, value, onChange, label, className, block = false }: SegmentedProps<T>) {
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("seg", block && "flex w-full", className)}
      style={{ "--seg-index": index, "--seg-count": options.length } as CSSProperties}
    >
      <span
        aria-hidden="true"
        className="seg-thumb"
        style={{
          width: `calc((100% - 4px) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={cn("seg-btn", block && "flex-1")}
          aria-pressed={value === o.value}
          aria-label={o.ariaLabel}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/format";

/**
 * Table — opakowanie na tabelę danych: 1 px linie, nagłówki mono,
 * przewijanie w poziomie na wąskich ekranach. Liczby wyrównuj do prawej
 * i nadawaj im klasę „tabular”.
 */
export function Table({
  children,
  caption,
  className,
  minWidth = 640,
}: {
  children: ReactNode;
  /** Podpis dostępny dla czytników ekranu. */
  caption: string;
  className?: string;
  minWidth?: number;
}) {
  return (
    <div className={cn("card overflow-hidden", className)}>
      <div className="overflow-x-auto">
        <table className="table-base" style={{ minWidth }}>
          <caption className="sr-only">{caption}</caption>
          {children}
        </table>
      </div>
    </div>
  );
}

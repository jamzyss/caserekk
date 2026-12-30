import { cn } from "@/lib/format";
import { Icon } from "@/components/icons";

export interface AccordionItemDef {
  q: string;
  a: string;
}

/**
 * Accordion — natywne <details>/<summary>: działa bez JavaScriptu,
 * odpowiada na klawiaturę (Enter/Spacja) i jest indeksowalne.
 * Animacja rozwinięcia: grid-template-rows 0fr → 1fr (240 ms).
 */
export function Accordion({
  items,
  defaultOpen = 0,
  className,
}: {
  items: readonly AccordionItemDef[];
  /** Indeks pozycji otwartej domyślnie; null = wszystkie zwinięte. */
  defaultOpen?: number | null;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item, i) => (
        <details key={item.q} className="faq-item card" open={defaultOpen === i ? true : undefined}>
          <summary className="flex min-h-[56px] items-center justify-between gap-4 px-4 py-4 text-left sm:px-5">
            <span className="text-[15px] font-medium leading-snug text-primary">{item.q}</span>
            <Icon name="chevronDown" className="faq-chevron shrink-0 text-meta" />
          </summary>
          <div className="faq-body">
            <div>
              <p className="px-4 pb-5 text-sm leading-relaxed text-secondary sm:px-5">{item.a}</p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

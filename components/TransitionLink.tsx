"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, type ComponentProps, type MouseEvent } from "react";
import { beginPendingTransition } from "@/lib/viewTransition";

type TransitionDocument = Document & {
  startViewTransition?: (callback: () => Promise<void> | void) => unknown;
};

type LinkProps = ComponentProps<typeof NextLink>;

/**
 * Link z progresywnym View Transitions API.
 * - Gdy przeglądarka wspiera document.startViewTransition i użytkownik nie ogranicza ruchu,
 *   nawigacja odbywa się w tranzycji (nowy DOM jest przechwytywany po zmianie pathname).
 * - W pozostałych przypadkach (Firefox bez flagi, reduced motion, linki zewnętrzne,
 *   linki tylko z inną query/hashem) działa zwykły <Link> Next.js — pełny fallback.
 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ href, onClick, replace, scroll, ...rest }, ref) {
  const router = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (rest.target && rest.target !== "_self") return;

    const hrefString = typeof href === "string" ? href : href.pathname ?? "";
    if (!hrefString || hrefString.startsWith("#") || /^(https?:|mailto:|tel:)/.test(hrefString)) return;

    const doc = document as TransitionDocument;
    if (typeof doc.startViewTransition !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let url: URL;
    try {
      url = new URL(hrefString, window.location.href);
    } catch {
      return;
    }
    // Tylko nawigacja zmieniająca ścieżkę; zmiana ?cat= / ?lang= działa natychmiast, bez tranzycji.
    if (url.pathname === window.location.pathname) return;

    event.preventDefault();

    doc.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            resolve();
          };
          beginPendingTransition(done);
          // Zabezpieczenie: jeśli nawigacja się nie powiedzie, nie blokujemy UI na dłużej niż 2,5 s.
          window.setTimeout(done, 2500);
          if (replace) router.replace(hrefString, { scroll: scroll ?? true });
          else router.push(hrefString, { scroll: scroll ?? true });
        })
    );
  };

  return <NextLink ref={ref} href={href} replace={replace} scroll={scroll} onClick={handleClick} {...rest} />;
});

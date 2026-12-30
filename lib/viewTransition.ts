/**
 * Most między wywołaniem document.startViewTransition() a zakończeniem nawigacji Next.js.
 * TransitionLink rejestruje funkcję resolve; Providers wywołuje flush po zmianie pathname
 * (czyli po zatwierdzeniu nowego DOM). Gdy View Transitions API nie jest dostępne,
 * kod w ogóle nie jest używany, a nawigacja działa jak zwykły <Link>.
 */
let pendingResolve: (() => void) | null = null;

export function beginPendingTransition(resolve: () => void): void {
  pendingResolve = resolve;
}

export function flushPendingTransition(): void {
  const resolve = pendingResolve;
  pendingResolve = null;
  resolve?.();
}

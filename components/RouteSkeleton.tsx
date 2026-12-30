import { Skeleton, SkeletonPage } from "@/components/ui/Skeleton";

/**
 * RouteSkeleton — szkielet ładowania podstron (pliki loading.tsx).
 * Renderowany po stronie serwera jako natychmiastowa odpowiedź Suspense,
 * o dokładnych wymiarach docelowej treści (brak CLS). Shimmer: tylko opacity.
 */
export default function RouteSkeleton() {
  return (
    <div data-testid="route-skeleton">
      <SkeletonPage />
      <div className="container-page -mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    </div>
  );
}

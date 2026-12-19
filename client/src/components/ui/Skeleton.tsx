interface SkeletonProps {
  className?: string;
}

/**
 * Base shimmer placeholder used while async content loads.
 */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-zinc-200/80 ${className}`}
    />
  );
}

/**
 * Card-shaped loading placeholder matching the ProductCard layout.
 */
export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4">
      <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      <div className="mt-4 space-y-2.5">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-5 w-4/5" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

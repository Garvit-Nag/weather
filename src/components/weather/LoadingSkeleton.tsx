import { Skeleton } from '@/src/components/ui/skeleton';

export function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      {/* Hero skeleton */}
      <div className="border border-border bg-card p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="flex items-center gap-4">
            <Skeleton className="w-16 h-16 sm:w-20 sm:h-20" />
            <div className="space-y-2">
              <Skeleton className="h-12 sm:h-16 w-28 sm:w-36" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <div className="sm:ml-auto space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-2.5 w-16" />
            <Skeleton className="h-2.5 w-28 mt-2" />
          </div>
        </div>
      </div>

      {/* Freshness skeleton */}
      <Skeleton className="h-7 w-full" />

      {/* Details grid skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-border">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-14 sm:h-16 bg-card" />
        ))}
      </div>

      {/* Hourly skeleton */}
      <div className="space-y-2.5">
        <Skeleton className="h-2.5 w-20" />
        <div className="border border-border bg-card">
          <div className="flex">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className={`h-20 sm:h-24 min-w-[72px] sm:min-w-[80px] ${i > 0 ? 'border-l border-border' : ''}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Daily skeleton */}
      <div className="space-y-2.5">
        <Skeleton className="h-2.5 w-24" />
        <div className="border border-border bg-card divide-y divide-border">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-11 sm:h-12" />
          ))}
        </div>
      </div>

      {/* Air quality skeleton */}
      <div className="space-y-2.5">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="h-36 sm:h-40 border border-border" />
      </div>
    </div>
  );
}

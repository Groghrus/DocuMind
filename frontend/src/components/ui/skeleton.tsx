import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-accent', className)} />;
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-card bg-card p-6 space-y-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-4 w-1/3" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-6 w-24 rounded-pill" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-card bg-card p-7 space-y-4">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonMessages({ label }: { label?: string }) {
  return (
    <div className="flex-1 p-8 space-y-5" aria-busy="true" aria-label={label || 'Loading'}>
      <div className="flex justify-end"><Skeleton className="h-12 w-2/5 rounded-panel" /></div>
      <div className="flex justify-start"><Skeleton className="h-20 w-3/5 rounded-panel" /></div>
      <div className="flex justify-end"><Skeleton className="h-10 w-1/3 rounded-panel" /></div>
      {label && (
        <p className="pt-2 text-center text-xs text-muted-foreground" aria-live="polite">
          {label}
        </p>
      )}
    </div>
  );
}

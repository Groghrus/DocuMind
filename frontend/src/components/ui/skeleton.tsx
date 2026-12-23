'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-accent', className)} />;
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  const t = useTranslations('common');
  return (
    <div className="rounded-card bg-card p-6 space-y-4" aria-busy="true" aria-label={t('loading')}>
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
  const t = useTranslations('common');
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label={t('loading')}>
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

export function DashboardSkeleton() {
  const t = useTranslations('common');
  return (
    <div aria-busy="true" aria-label={t('loading')}>
      {/* 4 stat-карточки */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-card bg-card p-7 space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-9 w-9 rounded-lg" />
            </div>
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-[34px] w-full" />
          </div>
        ))}
      </div>
      {/* Блок-схема */}
      <div className="rounded-card bg-card p-7 mb-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/4" />
        </div>
        <Skeleton className="h-48 md:h-64 w-full rounded-panel" />
      </div>
      {/* Графики */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 mb-6">
        <div className="rounded-card bg-card p-7 space-y-5">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-48 w-full rounded-panel" />
        </div>
        <div className="rounded-card bg-card p-7 space-y-5">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-36 w-36 rounded-full mx-auto" />
        </div>
      </div>
      {/* Бары */}
      <div className="rounded-card bg-card p-7 space-y-4">
        <Skeleton className="h-5 w-1/2" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-2.5 w-full rounded-pill" />
        ))}
      </div>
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

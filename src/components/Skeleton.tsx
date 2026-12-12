import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded-xl bg-[#EFE9E1] ${className}`}
  />
);

export const AuthCardSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div role="status" className="space-y-4">
    <span className="sr-only">Loading...</span>
    <Skeleton className="h-9 w-full rounded-xl" />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="space-y-1.5">
        <Skeleton className="h-3 w-3/4 rounded" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    ))}
    <Skeleton className="h-11 w-full rounded-xl mt-2" />
  </div>
);

export const OlapCubeSkeleton: React.FC = () => (
  <div role="status" className="space-y-6">
    <span className="sr-only">Loading OLAP Cube data...</span>

    {/* Pivot Matrix Skeleton */}
    <div className="bg-white rounded-2xl border border-[#EBE5DF] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-64" />
        </div>
        <Skeleton className="h-7 w-28" />
      </div>
      <div className="space-y-2.5 pt-2">
        <Skeleton className="h-9 w-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
        <Skeleton className="h-9 w-full" />
      </div>
    </div>

    {/* Charts Skeleton */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-[#EBE5DF] p-5 space-y-3">
        <Skeleton className="h-4 w-40" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 flex-1 rounded-full" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-[#EBE5DF] p-5 space-y-3">
        <Skeleton className="h-4 w-40" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 flex-1 rounded-full" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

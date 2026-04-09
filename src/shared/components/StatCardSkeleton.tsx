import type { FC } from 'react';
import { Skeleton } from './Skeleton';

export const StatCardSkeleton: FC = () => (
  <div className="card">
    <Skeleton className="h-4 w-24 mb-3" />
    <Skeleton className="h-8 w-32 mb-2" />
    <Skeleton className="h-3 w-20" />
  </div>
);

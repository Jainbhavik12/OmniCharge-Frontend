import type { FC } from 'react';

type SkeletonProps = {
  className?: string;
};

export const Skeleton: FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`shimmer-bg rounded-xl ${className}`} />
);

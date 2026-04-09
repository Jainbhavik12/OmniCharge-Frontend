import { Loader2 } from 'lucide-react';
import type { FC } from 'react';

type SpinnerProps = {
  size?: number;
  className?: string;
};

export const Spinner: FC<SpinnerProps> = ({ size = 20, className = '' }) => (
  <Loader2 size={size} className={`animate-spin text-brand ${className}`} />
);

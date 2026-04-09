import type { FC } from 'react';

type ErrorStateProps = {
  message: string;
  onRetry?: () => void;
};

export const ErrorState: FC<ErrorStateProps> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 rounded-full bg-accent-red/10 flex items-center justify-center mb-4">
      <span className="text-2xl">{'\u26A0\uFE0F'}</span>
    </div>
    <p className="text-slate-400 mb-4">{message}</p>
    {onRetry && (
      <button onClick={onRetry} className="btn-primary text-sm px-4 py-2">
        Try Again
      </button>
    )}
  </div>
);

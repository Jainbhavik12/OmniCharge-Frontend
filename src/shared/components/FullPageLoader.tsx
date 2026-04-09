import type { FC } from 'react';

export const FullPageLoader: FC = () => (
  <div className="fixed inset-0 bg-surface/80 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-full border-2 border-brand border-t-transparent animate-spin" />
      <p className="text-slate-400 text-sm">Loading{'\u2026'}</p>
    </div>
  </div>
);

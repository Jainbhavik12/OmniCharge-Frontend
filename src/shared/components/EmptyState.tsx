import type { FC } from 'react';

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: string;
};

export const EmptyState: FC<EmptyStateProps> = ({ title, description, icon = '\uD83D\uDDED' }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 rounded-full bg-surface-elevated flex items-center justify-center mb-4 text-2xl">
      {icon}
    </div>
    <h3 className="text-slate-200 font-semibold mb-1">{title}</h3>
    {description && <p className="text-slate-500 text-sm">{description}</p>}
  </div>
);

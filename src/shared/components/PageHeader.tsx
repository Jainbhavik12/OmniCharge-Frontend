import type { FC, ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
};

export const PageHeader: FC<PageHeaderProps> = ({ title, subtitle, action }) => (
  <div className="page-shell mb-8">
    <div className="relative z-10 grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="min-w-0 space-y-3">
        <div className="section-kicker">OmniCharge</div>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-white break-words">{title}</h1>
          {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex w-full items-start lg:w-auto lg:justify-end">{action}</div>}
    </div>
  </div>
);

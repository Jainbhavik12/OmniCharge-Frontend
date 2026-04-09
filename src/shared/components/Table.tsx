import type { FC, ReactNode } from 'react';
import { Skeleton } from './Skeleton';

type TableColumn = {
  key: string;
  label: string;
  className?: string;
};

type TableProps = {
  columns: TableColumn[];
  children: ReactNode;
  loading?: boolean;
};

export const Table: FC<TableProps> = ({ columns, children, loading }) => (
  <div className="overflow-x-auto rounded-[28px] border border-white/10 bg-slate-950/20 shadow-[0_18px_45px_rgba(2,6,23,0.2)]">
    <table className="w-full text-sm">
      <thead>
        <tr className="bg-sky-500/10">
          {columns.map((col) => (
            <th key={col.key} className={`px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider ${col.className || ''}`}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="table-row">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <Skeleton className="h-4 w-full" />
                  </td>
                ))}
              </tr>
            ))
          : children}
      </tbody>
    </table>
  </div>
);

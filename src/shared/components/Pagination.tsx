import type { FC } from 'react';

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
};

export const Pagination: FC<PaginationProps> = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 0}
        className="px-3 py-1.5 rounded-lg bg-surface-elevated text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
      >
        {'\u2039'} Prev
      </button>
      <span className="text-slate-400 text-sm">
        Page {page + 1} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
        className="px-3 py-1.5 rounded-lg bg-surface-elevated text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
      >
        Next {'\u203A'}
      </button>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { transactionApi } from '../../../core/api/services';
import type { TransactionResponse } from '../../../types';
import { PageHeader, StatusBadge, EmptyState, Pagination, Skeleton } from '../../../shared/components';
import { CreditCard } from 'lucide-react';

const PAGE_SIZE = 6;
const formatCurrency = (amount: number) =>
  `\u20B9${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const MyTransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    transactionApi.getMyTransactions()
      .then((r) => setTransactions(r.data))
      .finally(() => setLoading(false));
  }, []);

  const totalPages = Math.ceil(transactions.length / PAGE_SIZE);
  const paginatedTransactions = transactions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="animate-fade-in">
      <PageHeader title="My Transactions" subtitle="All payment records" />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card flex items-center gap-4">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-20 rounded-lg" />
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="card">
          <EmptyState title="No transactions yet" description="Completed payment records will appear here" icon="💳" />
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {paginatedTransactions.map((t) => (
              <div key={t.id} className="card flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent-purple/10 flex items-center justify-center flex-shrink-0">
                  <CreditCard size={18} className="text-accent-purple" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-semibold text-white text-sm font-mono">
                      Txn #{t.id}
                    </p>
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Recharge #{t.rechargeId}</span>
                    {t.paymentMethod && <span>{t.paymentMethod}</span>}
                    {t.createdAt && <span>{new Date(t.createdAt).toLocaleString()}</span>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-white text-lg">{formatCurrency(t.amount)}</p>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default MyTransactionsPage;

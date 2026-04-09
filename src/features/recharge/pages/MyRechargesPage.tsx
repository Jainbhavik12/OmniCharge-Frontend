import React, { useEffect, useState } from 'react';
import { rechargeApi } from '../../../core/api/services';
import type { RechargeResponse } from '../../../types';
import { PageHeader, StatusBadge, EmptyState, Pagination, Skeleton } from '../../../shared/components';
import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const PAGE_SIZE = 6;
const formatCurrency = (amount: number) =>
  `\u20B9${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const MyRechargesPage: React.FC = () => {
  const [recharges, setRecharges] = useState<RechargeResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    rechargeApi.getMyRecharges()
      .then((r) => setRecharges(r.data))
      .finally(() => setLoading(false));
  }, []);

  const totalPages = Math.ceil(recharges.length / PAGE_SIZE);
  const paginatedRecharges = recharges.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="My Recharges"
        subtitle="All your recharge history"
        action={(
          <Link to="/recharge" className="btn-primary flex items-center gap-2">
            <Zap size={15} /> New Recharge
          </Link>
        )}
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card flex items-center gap-4">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-20 rounded-lg" />
              <Skeleton className="h-6 w-14 rounded-lg" />
            </div>
          ))}
        </div>
      ) : recharges.length === 0 ? (
        <div className="card">
          <EmptyState title="No recharges yet" description="Your recharge history will appear here" icon="📱" />
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {paginatedRecharges.map((r) => (
              <div key={r.id} className="card flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-card-hover transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center flex-shrink-0">
                  <Zap size={18} className="text-brand" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-semibold text-white text-sm">Recharge #{r.id}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Plan #{r.planId}</span>
                    <span>Mobile: {r.mobileNumber || 'N/A'}</span>
                    <span>Transaction: {r.transactionStatus || 'N/A'}</span>
                    <span>User #{r.userId}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-white text-lg">{formatCurrency(r.amount)}</p>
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

export default MyRechargesPage;

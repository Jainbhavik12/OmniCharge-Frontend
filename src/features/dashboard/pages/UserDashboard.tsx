import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, CreditCard, TrendingUp, ArrowRight, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useAppSelector } from '../../../shared/hooks/redux';
import { rechargeApi, transactionApi } from '../../../core/api/services';
import type { RechargeResponse, TransactionResponse } from '../../../types';
import { StatusBadge, Skeleton } from '../../../shared/components';

const StatCard: React.FC<{
  title: string; value: string | number; icon: React.ReactNode;
  color: string; subtitle?: string;
}> = ({ title, value, icon, color, subtitle }) => (
  <div className="card relative overflow-hidden group">
    <div className={`absolute top-0 left-0 right-0 h-0.5 ${color}`} />
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-white mt-1 font-display">{value}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color.replace('bg-', 'bg-').replace('-500', '/15')}`}>
        {icon}
      </div>
    </div>
  </div>
);

const UserDashboard: React.FC = () => {
  const { user } = useAppSelector((s) => s.auth);
  const [recharges, setRecharges] = useState<RechargeResponse[]>([]);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [rRes, tRes] = await Promise.all([
          rechargeApi.getMyRecharges(),
          transactionApi.getMyTransactions(),
        ]);
        setRecharges(rRes.data);
        setTransactions(tRes.data);
      } catch {
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalSpent = transactions
    .filter((t) => t.status === 'SUCCESS')
    .reduce((sum, t) => sum + t.amount, 0);

  const successCount = recharges.filter((r) => r.status === 'SUCCESS').length;
  const recentRecharges = recharges.slice(0, 5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            {greeting()}, {user?.firstName || user?.fullName}
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Here's what's happening with your account.</p>
        </div>
        <Link to="/recharge" className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <Zap size={16} /> Recharge Now
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-20 mb-2" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))
        ) : (
          <>
            <StatCard title="Total Recharges" value={recharges.length} icon={<Zap size={18} className="text-brand" />} color="bg-brand-500" subtitle="All time" />
            <StatCard title="Successful" value={successCount} icon={<CheckCircle size={18} className="text-accent-green" />} color="bg-green-500" subtitle={`${recharges.length ? Math.round((successCount / recharges.length) * 100) : 0}% success rate`} />
            <StatCard title="Total Spent" value={`₹${totalSpent.toLocaleString()}`} icon={<CreditCard size={18} className="text-accent-purple" />} color="bg-purple-500" subtitle="Successful payments" />
            <StatCard title="Transactions" value={transactions.length} icon={<TrendingUp size={18} className="text-accent-amber" />} color="bg-amber-500" subtitle="All time" />
          </>
        )}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-white">Recent Recharges</h2>
          <Link to="/my-recharges" className="text-sm text-brand hover:text-brand-light flex items-center gap-1 transition-colors">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-20 rounded-lg" />
              </div>
            ))}
          </div>
        ) : recentRecharges.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-4xl mb-3">📱</div>
            <p className="text-slate-400 mb-4">No recharges yet</p>
            <Link to="/recharge" className="btn-primary text-sm px-5 py-2 inline-flex items-center gap-2">
              <Zap size={14} /> Make your first recharge
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentRecharges.map((r) => (
              <div key={r.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-elevated transition-colors">
                <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center flex-shrink-0">
                  {r.status === 'SUCCESS' ? <CheckCircle size={18} className="text-accent-green" /> :
                   r.status === 'PENDING' ? <Clock size={18} className="text-accent-amber" /> :
                   <XCircle size={18} className="text-accent-red" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    Recharge #{r.id}
                  </p>
                  <p className="text-xs text-slate-500">Plan #{r.planId} · Txn {r.transactionStatus || 'N/A'}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold text-white">₹{r.amount}</span>
                  <StatusBadge status={r.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;

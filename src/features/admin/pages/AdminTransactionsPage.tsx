import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { transactionApi, usersApi } from '../../../core/api/services';
import type { TransactionResponse } from '../../../types';
import { PageHeader, Pagination, StatusBadge, Table, Spinner } from '../../../shared/components';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import toast from 'react-hot-toast';

type TransactionRow = TransactionResponse & {
  userId: number;
  userName: string;
  userEmail: string;
};

const PAGE_SIZE = 10;
const formatCurrency = (amount: number) =>
  `\u20B9${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const AdminTransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(search, 300);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const usersRes = await usersApi.getAllUsers();
      const allTxns = await Promise.all(
        usersRes.data.map(async (u) => {
          try {
            const txRes = await transactionApi.getByUserId(u.userId);
            const userName = u.fullName || `${u.firstName} ${u.lastName}`.trim() || `User #${u.userId}`;
            return txRes.data.map((t) => ({
              ...t,
              userId: u.userId,
              userName,
              userEmail: u.email,
            }));
          } catch {
            return [] as TransactionRow[];
          }
        }),
      );

      const flattened = allTxns
        .flat()
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      setTransactions(flattened);
    } catch {
      toast.error('Failed to load transactions');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const columns = [
    { key: 'txn', label: 'Transaction' },
    { key: 'user', label: 'User' },
    { key: 'recharge', label: 'Recharge' },
    { key: 'amount', label: 'Amount' },
    { key: 'method', label: 'Method' },
    { key: 'status', label: 'Status' },
    { key: 'date', label: 'Date' },
  ];

  const filteredTransactions = transactions.filter((t) => {
    if (!debouncedSearch) {
      return true;
    }
    const q = debouncedSearch.toLowerCase();
    return (
      String(t.id).includes(q) ||
      String(t.rechargeId).includes(q) ||
      String(t.userId).includes(q) ||
      String(t.amount).includes(q) ||
      (t.userName || '').toLowerCase().includes(q) ||
      (t.userEmail || '').toLowerCase().includes(q) ||
      (t.paymentMethod || '').toLowerCase().includes(q) ||
      (t.status || '').toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  const totalPages = Math.ceil(filteredTransactions.length / PAGE_SIZE);
  const paginatedTransactions = filteredTransactions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="All Transactions"
        subtitle={`${transactions.length} total transactions`}
        action={(
          <button onClick={load} className="btn-ghost flex items-center gap-2">
            <RefreshCw size={15} />
            Refresh
          </button>
        )}
      />

      <div className="mb-4 relative max-w-sm">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by txn, user, method, or status..."
          className="input-field pl-11"
        />
      </div>

      <div className="md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-center justify-center py-2">
                <Spinner size={16} />
              </div>
            </div>
          ))
        ) : filteredTransactions.length === 0 ? (
          <div className="card text-center text-slate-500 py-10">No transactions found</div>
        ) : (
          paginatedTransactions.map((t) => (
            <div key={`${t.userId}-${t.id}`} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-white font-semibold text-sm">Txn #{t.id}</p>
                  <p className="text-xs text-slate-500 mt-1">Recharge #{t.rechargeId}</p>
                </div>
                <p className="text-white font-bold text-sm whitespace-nowrap">{formatCurrency(t.amount)}</p>
              </div>
              <div className="mt-3">
                <p className="text-sm text-white font-medium">{t.userName}</p>
                <p className="text-xs text-slate-500 break-all">{t.userEmail}</p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-sm text-slate-400">{t.paymentMethod || 'N/A'}</p>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-2 text-xs text-slate-500">{t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A'}</p>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block">
        <Table columns={columns} loading={loading}>
          {filteredTransactions.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-12 text-center text-slate-500">No transactions found</td>
            </tr>
          ) : (
            paginatedTransactions.map((t) => (
              <tr key={`${t.userId}-${t.id}`} className="table-row">
                <td className="px-4 py-3 text-slate-500 font-mono text-xs">{t.id}</td>
                <td className="px-4 py-3">
                  <div className="text-sm text-white font-medium">{t.userName}</div>
                  <div className="text-xs text-slate-500">{t.userEmail}</div>
                </td>
                <td className="px-4 py-3 text-slate-400 text-sm">#{t.rechargeId}</td>
                <td className="px-4 py-3 text-white font-semibold">{formatCurrency(t.amount)}</td>
                <td className="px-4 py-3 text-slate-400 text-sm">{t.paymentMethod || 'N/A'}</td>
                <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                <td className="px-4 py-3 text-slate-500 text-xs">{t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A'}</td>
              </tr>
            ))
          )}
        </Table>
      </div>

      {!loading && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
    </div>
  );
};

export default AdminTransactionsPage;

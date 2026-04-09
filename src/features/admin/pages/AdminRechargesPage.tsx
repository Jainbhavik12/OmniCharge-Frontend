import React, { useEffect, useState, useCallback } from 'react';
import { rechargeApi } from '../../../core/api/services';
import type { RechargeResponse } from '../../../types';
import { PageHeader, Table, StatusBadge, Pagination, ConfirmDialog, Modal, Spinner } from '../../../shared/components';
import { Trash2, Eye, RefreshCw, Search } from 'lucide-react';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import toast from 'react-hot-toast';

const AdminRechargesPage: React.FC = () => {
  const [recharges, setRecharges] = useState<RechargeResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewItem, setViewItem] = useState<RechargeResponse | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, statusFilter]);

  const load = useCallback(async (p = 0) => {
    setLoading(true);
    try {
      const { data } = await rechargeApi.getAll(p, 10);
      setRecharges(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setPage(data.number);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(0);
  }, [load]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await rechargeApi.delete(deleteId);
      toast.success('Recharge deleted');
      setDeleteId(null);
      load(page);
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await rechargeApi.updateStatus(id, status);
      toast.success(`Status updated to ${status}`);
      load(page);
    } catch {
      toast.error('Status update failed');
    }
  };

  const filtered = recharges.filter((r) => {
    if (statusFilter && r.status !== statusFilter) {
      return false;
    }
    if (!debouncedSearch) {
      return true;
    }

    const q = debouncedSearch.toLowerCase();
    return (
      String(r.id).includes(q) ||
      String(r.userId).includes(q) ||
      (r.mobileNumber || '').toLowerCase().includes(q) ||
      String(r.planId).includes(q) ||
      String(r.amount).includes(q) ||
      (r.status || '').toLowerCase().includes(q) ||
      (r.transactionStatus || '').toLowerCase().includes(q)
    );
  });

  const cols = [
    { key: 'id', label: '#' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'plan', label: 'Plan' },
    { key: 'amount', label: 'Amount' },
    { key: 'status', label: 'Status' },
    { key: 'txn', label: 'Txn' },
    { key: 'actions', label: 'Actions' },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="All Recharges"
        subtitle={`${totalElements} total recharges`}
        action={(
          <button onClick={() => load(page)} className="btn-ghost flex items-center gap-2">
            <RefreshCw size={15} /> Refresh
          </button>
        )}
      />

      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative w-full sm:max-w-sm">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by id, user, plan, amount, or status..."
            className="input-field pl-11"
          />
        </div>
        {['', 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
              statusFilter === s
                ? 'bg-brand text-white border-brand'
                : 'bg-surface-card border-surface-border text-slate-400 hover:border-slate-500'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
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
        ) : filtered.length === 0 ? (
          <div className="card text-center text-slate-500 py-10">No recharges found</div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-white font-semibold text-sm">Recharge #{r.id}</p>
                  <p className="text-xs text-slate-500 mt-1">Plan #{r.planId} • User #{r.userId}</p>
                  <p className="text-xs text-slate-500 mt-1">Mobile: {r.mobileNumber || 'N/A'}</p>
                </div>
                <p className="text-white font-bold text-sm whitespace-nowrap">₹{r.amount}</p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <StatusBadge status={r.status} />
                <p className="text-xs text-slate-500">{r.transactionStatus || 'N/A'}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-surface-border flex gap-2">
                <button
                  onClick={() => setViewItem(r)}
                  className="flex-1 p-2 rounded-lg text-slate-300 bg-surface-elevated hover:text-brand hover:bg-brand/10 transition-colors flex items-center justify-center gap-1.5"
                  title="View"
                >
                  <Eye size={14} /> View
                </button>
                <button
                  onClick={() => setDeleteId(r.id)}
                  className="flex-1 p-2 rounded-lg text-slate-300 bg-surface-elevated hover:text-accent-red hover:bg-accent-red/10 transition-colors flex items-center justify-center gap-1.5"
                  title="Delete"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block">
        <Table columns={cols} loading={loading}>
          {filtered.length === 0 ? (
            <tr><td colSpan={7} className="py-12 text-center text-slate-500">No recharges found</td></tr>
          ) : filtered.map((r) => (
            <tr key={r.id} className="table-row">
              <td className="px-4 py-3 text-slate-500 font-mono text-xs">#{r.id}</td>
              <td className="px-4 py-3 text-slate-300 text-sm">{r.mobileNumber || 'N/A'}</td>
              <td className="px-4 py-3 text-slate-400 text-sm">#{r.planId}</td>
              <td className="px-4 py-3 text-white font-bold">₹{r.amount}</td>
              <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
              <td className="px-4 py-3 text-slate-500 text-xs">{r.transactionStatus || 'N/A'}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                  <button onClick={() => setViewItem(r)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand hover:bg-brand/10 transition-colors" title="View">
                    <Eye size={14} />
                  </button>
                  <button onClick={() => setDeleteId(r.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-accent-red hover:bg-accent-red/10 transition-colors" title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </div>

      {!loading && <Pagination page={page} totalPages={totalPages} onPageChange={(p) => load(p)} />}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Recharge"
        message="This recharge record will be permanently deleted."
        loading={deleteLoading}
      />

      <Modal isOpen={!!viewItem} onClose={() => setViewItem(null)} title="Recharge Details" size="sm">
        {viewItem && (
          <div className="space-y-3">
            {[
              { label: 'Recharge ID', value: `#${viewItem.id}` },
              { label: 'Mobile Number', value: viewItem.mobileNumber || 'N/A' },
              { label: 'Plan ID', value: `#${viewItem.planId}` },
              { label: 'Amount', value: `₹${viewItem.amount}` },
              { label: 'Status', value: viewItem.status },
              { label: 'Transaction', value: viewItem.transactionStatus || 'N/A' },
              { label: 'User ID', value: `#${viewItem.userId}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-surface-border last:border-0">
                <span className="text-slate-400 text-sm">{label}</span>
                <span className="text-white text-sm font-medium">{value}</span>
              </div>
            ))}

            <div className="pt-3">
              <label className="label">Update Status</label>
              <div className="flex flex-wrap gap-2">
                {['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'].map((s) => (
                  <button
                    key={s}
                    onClick={() => { handleStatusChange(viewItem.id, s); setViewItem(null); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      viewItem.status === s
                        ? 'bg-brand text-white border-brand'
                        : 'border-surface-border text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminRechargesPage;

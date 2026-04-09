import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { plansApi, operatorsApi } from '../../../core/api/services';
import type { PlanResponse, OperatorResponse } from '../../../types';
import { PageHeader, Table, ConfirmDialog, Modal, FormField, Pagination, Spinner, EmptyState } from '../../../shared/components';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';

const PAGE_SIZE = 10;
const formatCurrency = (amount: number) =>
  `\u20B9${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const schema = z.object({
  price: z.string().min(1, 'Price required'),
  validity: z.string().min(1, 'Validity required'),
  description: z.string().min(1, 'Description required'),
  operatorId: z.string().min(1, 'Select an operator'),
});

type FormData = z.infer<typeof schema>;

const AdminPlansPage: React.FC = () => {
  const [plans, setPlans] = useState<PlanResponse[]>([]);
  const [operators, setOperators] = useState<OperatorResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<PlanResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [filterOp, setFilterOp] = useState<string>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, oRes] = await Promise.all([plansApi.getAll(), operatorsApi.getAll()]);
      setPlans(pRes.data);
      setOperators(oRes.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditItem(null);
    reset({ price: '', validity: '', description: '', operatorId: '' });
    setModalOpen(true);
  };

  const openEdit = (plan: PlanResponse) => {
    setEditItem(plan);
    reset({
      price: String(plan.price),
      validity: plan.validity,
      description: plan.description || '',
      operatorId: String(plan.operatorId),
    });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    const payload = {
      price: parseFloat(data.price),
      validity: data.validity,
      description: data.description,
      operatorId: parseInt(data.operatorId, 10),
    };

    try {
      if (editItem) {
        await plansApi.update(editItem.id, payload);
        toast.success('Plan updated');
      } else {
        await plansApi.create(payload);
        toast.success('Plan created');
      }
      setModalOpen(false);
      load();
    } catch {
      toast.error('Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await plansApi.delete(deleteId);
      toast.success('Plan deleted');
      setDeleteId(null);
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  const filtered = plans.filter((plan) => {
    if (filterOp && plan.operatorId !== Number(filterOp)) {
      return false;
    }
    if (!debouncedSearch) {
      return true;
    }

    const q = debouncedSearch.toLowerCase();
    const operatorName = operators.find((o) => o.id === plan.operatorId)?.name.toLowerCase() || '';
    return (
      String(plan.id).includes(q) ||
      String(plan.operatorId).includes(q) ||
      String(plan.price).includes(q) ||
      plan.validity.toLowerCase().includes(q) ||
      (plan.description || '').toLowerCase().includes(q) ||
      operatorName.includes(q)
    );
  });

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, filterOp]);

  const cols = [
    { key: 'description', label: 'Plan' },
    { key: 'op', label: 'Operator' },
    { key: 'price', label: 'Price' },
    { key: 'validity', label: 'Validity' },
    { key: 'actions', label: 'Actions' },
  ];

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginatedPlans = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Plans"
        subtitle={`${plans.length} total plans`}
        action={(
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Plan
          </button>
        )}
      />

      <div className="mb-4 flex gap-3 flex-wrap">
        <div className="relative w-full sm:max-w-sm">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by plan, operator, validity, or price..."
            className="input-field pl-11"
          />
        </div>
        <select value={filterOp} onChange={(e) => setFilterOp(e.target.value)} className="input-field w-full sm:w-auto max-w-xs">
          <option value="">All Operators</option>
          {operators.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </div>

      {!loading && filtered.length === 0 ? (
        <div className="card"><EmptyState title="No plans found" icon="📋" /></div>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card p-4">
                  <div className="flex items-center justify-center py-2">
                    <Spinner size={16} />
                  </div>
                </div>
              ))
            ) : (
              paginatedPlans.map((plan) => (
                <div key={plan.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-white font-semibold text-sm break-words">{plan.description || `Plan #${plan.id}`}</p>
                      <p className="text-xs text-slate-500 mt-1">ID: #{plan.id}</p>
                    </div>
                    <p className="text-white font-bold text-sm whitespace-nowrap">{formatCurrency(plan.price)}</p>
                  </div>
                  <div className="mt-3 space-y-1 text-sm">
                    <p className="text-slate-400">Operator: {operators.find((o) => o.id === plan.operatorId)?.name || `#${plan.operatorId}`}</p>
                    <p className="text-slate-400">Validity: {plan.validity}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-surface-border flex gap-2">
                    <button
                      onClick={() => openEdit(plan)}
                      className="flex-1 p-2 rounded-lg text-slate-300 bg-surface-elevated hover:text-brand hover:bg-brand/10 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteId(plan.id)}
                      className="flex-1 p-2 rounded-lg text-slate-300 bg-surface-elevated hover:text-accent-red hover:bg-accent-red/10 transition-colors flex items-center justify-center gap-1.5"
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
              {paginatedPlans.map((plan) => (
                <tr key={plan.id} className="table-row">
                  <td className="px-4 py-3">
                    <p className="text-white font-medium text-sm">{plan.description || `Plan #${plan.id}`}</p>
                    <p className="text-xs text-slate-500">ID: #{plan.id}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-sm">
                    {operators.find((o) => o.id === plan.operatorId)?.name || `#${plan.operatorId}`}
                  </td>
                  <td className="px-4 py-3 text-white font-bold">{formatCurrency(plan.price)}</td>
                  <td className="px-4 py-3 text-slate-400 text-sm">{plan.validity}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(plan)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand hover:bg-brand/10 transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => setDeleteId(plan.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-accent-red hover:bg-accent-red/10 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          </div>

          {!loading && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
        </>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Plan' : 'Add Plan'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Operator" error={errors.operatorId?.message}>
              <select {...register('operatorId')} className="input-field">
                <option value="">Select operator...</option>
                {operators.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </FormField>
            <FormField label={`Price (\u20B9)`} error={errors.price?.message}>
              <input {...register('price')} type="number" step="0.01" className="input-field" placeholder="299" />
            </FormField>
            <FormField label="Validity" error={errors.validity?.message}>
              <input {...register('validity')} className="input-field" placeholder="28 days" />
            </FormField>
          </div>
          <FormField label="Description" error={errors.description?.message}>
            <textarea {...register('description')} rows={3} className="input-field resize-none" placeholder="Plan benefits..." />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <Spinner size={14} />} {editItem ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Plan"
        message="This plan will be permanently deleted."
        loading={deleteLoading}
      />
    </div>
  );
};

export default AdminPlansPage;

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { operatorsApi } from '../../../core/api/services';
import type { OperatorResponse, OperatorRequest } from '../../../types';
import { PageHeader, Modal, FormField, Spinner, ConfirmDialog, EmptyState, Skeleton } from '../../../shared/components';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
});
type FormData = z.infer<typeof schema>;

const AdminOperatorsPage: React.FC = () => {
  const [operators, setOperators] = useState<OperatorResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<OperatorResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await operatorsApi.getAll();
      setOperators(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setEditItem(null);
    reset({ name: '' });
    setModalOpen(true);
  };

  const openEdit = (op: OperatorResponse) => {
    setEditItem(op);
    reset({ name: op.name });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    const payload: OperatorRequest = { name: data.name };
    try {
      if (editItem) {
        await operatorsApi.update(editItem.id, payload);
        toast.success('Operator updated');
      } else {
        await operatorsApi.create(payload);
        toast.success('Operator created');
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
      await operatorsApi.delete(deleteId);
      toast.success('Operator deleted');
      setDeleteId(null);
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Operators"
        subtitle={`${operators.length} operators registered`}
        action={(
          <button onClick={openAdd} className="btn-primary w-full sm:w-auto justify-center flex items-center gap-2 whitespace-nowrap">
            <Plus size={16} /> Add Operator
          </button>
        )}
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : operators.length === 0 ? (
        <div className="card"><EmptyState title="No operators yet" description="Add your first operator to get started" icon="📡" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {operators.map((op) => (
            <div key={op.id} className="card group hover:shadow-card-hover transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                  {op.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white">{op.name}</p>
                  <p className="text-xs text-brand mt-1.5">ID: #{op.id}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4 pt-4 border-t border-surface-border">
                <button onClick={() => openEdit(op)} className="flex-1 flex items-center justify-center gap-1.5 text-sm py-2 rounded-lg bg-surface-elevated hover:bg-slate-600 text-slate-300 transition-colors">
                  <Edit2 size={13} /> Edit
                </button>
                <button onClick={() => setDeleteId(op.id)} className="flex-1 flex items-center justify-center gap-1.5 text-sm py-2 rounded-lg bg-accent-red/10 hover:bg-accent-red/20 text-accent-red transition-colors">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Operator' : 'Add Operator'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Operator Name" error={errors.name?.message}>
            <input {...register('name')} className="input-field" placeholder="e.g. Airtel" />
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
        title="Delete Operator"
        message="All plans under this operator will also be affected. Continue?"
        loading={deleteLoading}
      />
    </div>
  );
};

export default AdminOperatorsPage;

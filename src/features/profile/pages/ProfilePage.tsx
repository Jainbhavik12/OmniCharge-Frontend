import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Phone, Shield, Edit3, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersApi } from '../../../core/api/services';
import { PageHeader, FormField, Spinner } from '../../../shared/components';
import { useAppDispatch, useAppSelector } from '../../../shared/hooks/redux';
import { fetchProfileThunk } from '../../../store/slices/authSlice';

const schema = z.object({
  firstName: z.string().min(2),
  lastName: z.string(),
  email: z.string().email(),
  phone: z.string().min(10),
});

type FormData = z.infer<typeof schema>;

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await usersApi.updateProfile(data);
      await dispatch(fetchProfileThunk());
      toast.success('Profile updated!');
      setEditing(false);
    } catch {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    setEditing(false);
  };

  const profileItems = [
    { icon: User, label: 'Full name', value: user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() },
    { icon: Mail, label: 'Email', value: user?.email },
    { icon: Phone, label: 'Phone', value: user?.phone },
    { icon: Shield, label: 'Role', value: user?.role?.replace('ROLE_', '') },
  ];

  return (
    <div className="max-w-2xl animate-fade-in">
      <PageHeader title="Profile" subtitle="Manage your account information" />

      <div className="card">
        <div className="mb-8 flex flex-col gap-4 border-b border-surface-border pb-6 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-2xl font-bold text-white shadow-glow">
            {user?.firstName?.[0]?.toUpperCase()}
            {user?.lastName?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-white break-words">
              {user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()}
            </h2>
            <p className="text-sm text-slate-400 break-all">{user?.email}</p>
            <span className={`badge mt-1 ${user?.role === 'ROLE_ADMIN' ? 'badge-warning' : 'badge-info'}`}>
              {user?.role === 'ROLE_ADMIN' ? 'Administrator' : 'User'}
            </span>
          </div>
          {!editing && (
            <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
              <button
                onClick={() => setEditing(true)}
                className="btn-ghost flex w-full items-center justify-center gap-2 text-sm sm:w-auto"
              >
                <Edit3 size={15} />
                Edit
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="First name" error={errors.firstName?.message}>
                <input {...register('firstName')} className="input-field" />
              </FormField>
              <FormField label="Last name" error={errors.lastName?.message}>
                <input {...register('lastName')} className="input-field" />
              </FormField>
            </div>
            <FormField label="Email" error={errors.email?.message}>
              <input {...register('email')} type="email" className="input-field" />
            </FormField>
            <FormField label="Phone" error={errors.phone?.message}>
              <input {...register('phone')} className="input-field" />
            </FormField>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center gap-2 sm:w-auto">
                {loading ? <Spinner size={15} /> : <Check size={15} />}
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" onClick={handleCancel} className="btn-ghost flex w-full items-center justify-center gap-2 sm:w-auto">
                <X size={15} />
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {profileItems.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-4 rounded-xl bg-surface-elevated p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-card">
                  <Icon size={16} className="text-brand" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="font-medium text-white break-words">{value || '-'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;

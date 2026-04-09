import React, { useEffect, useState, useCallback } from 'react';
import { Search, Trash2, Shield, User } from 'lucide-react';
import { usersApi } from '../../../core/api/services';
import type { UserResponse, Role } from '../../../types';
import { PageHeader, Table, StatusBadge, ConfirmDialog, Modal, FormField, Pagination, Spinner } from '../../../shared/components';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import toast from 'react-hot-toast';

const PAGE_SIZE = 10;
const getDisplayName = (user: UserResponse) => user.fullName || `${user.firstName} ${user.lastName}`.trim();

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [filtered, setFiltered] = useState<UserResponse[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [roleModal, setRoleModal] = useState<UserResponse | null>(null);
  const [newRole, setNewRole] = useState<Role>('ROLE_USER');
  const [roleLoading, setRoleLoading] = useState(false);
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(search, 300);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersApi.getAllUsers();
      setUsers(data);
      setFiltered(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const q = debouncedSearch.toLowerCase();
    setFiltered(
      !q
        ? users
        : users.filter((u) =>
            getDisplayName(u).toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phone.includes(q),
          ),
    );
    setPage(0);
  }, [debouncedSearch, users]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await usersApi.deleteUser(deleteId);
      toast.success('User deleted');
      setDeleteId(null);
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleRoleUpdate = async () => {
    if (!roleModal) return;
    setRoleLoading(true);
    try {
      await usersApi.updateRole(roleModal.userId, { role: newRole });
      toast.success('Role updated');
      setRoleModal(null);
      load();
    } catch {
      toast.error('Role update failed');
    } finally {
      setRoleLoading(false);
    }
  };

  const cols = [
    { key: 'id', label: '#' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role' },
    { key: 'actions', label: 'Actions' },
  ];

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginatedUsers = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Users" subtitle={`${users.length} total users`} />

      <div className="mb-4 relative max-w-sm">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or phone..."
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
        ) : filtered.length === 0 ? (
          <div className="card text-center text-slate-500 py-10">No users found</div>
        ) : (
          paginatedUsers.map((u) => (
            <div key={u.userId} className="card p-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-brand/15 flex items-center justify-center text-xs font-bold text-brand flex-shrink-0">
                  {getDisplayName(u)[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white font-semibold text-sm leading-5">{getDisplayName(u)}</p>
                  <p className="text-slate-400 text-xs mt-1 font-mono">ID: #{u.userId}</p>
                </div>
                <StatusBadge status={u.role} />
              </div>

              <div className="mt-3 space-y-2 text-sm">
                <p className="text-slate-300 break-all">{u.email}</p>
                <p className="text-slate-400">{u.phone || '-'}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-surface-border flex gap-2">
                <button
                  onClick={() => {
                    setRoleModal(u);
                    setNewRole(u.role);
                  }}
                  className="flex-1 p-2 rounded-lg text-slate-300 bg-surface-elevated hover:text-accent-amber hover:bg-accent-amber/10 transition-colors flex items-center justify-center gap-1.5"
                  title="Change role"
                >
                  <Shield size={15} /> Role
                </button>
                <button
                  onClick={() => setDeleteId(u.userId)}
                  className="flex-1 p-2 rounded-lg text-slate-300 bg-surface-elevated hover:text-accent-red hover:bg-accent-red/10 transition-colors flex items-center justify-center gap-1.5"
                  title="Delete user"
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block">
        <Table columns={cols} loading={loading}>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-slate-500">No users found</td>
            </tr>
          ) : (
            paginatedUsers.map((u) => (
              <tr key={u.userId} className="table-row">
                <td className="px-4 py-3 text-slate-500 font-mono text-xs">#{u.userId}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand/15 flex items-center justify-center text-xs font-bold text-brand">
                      {getDisplayName(u)[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{getDisplayName(u)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 text-sm">{u.email}</td>
                <td className="px-4 py-3 text-slate-400 text-sm">{u.phone || '-'}</td>
                <td className="px-4 py-3"><StatusBadge status={u.role} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setRoleModal(u);
                        setNewRole(u.role);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-accent-amber hover:bg-accent-amber/10 transition-colors"
                      title="Change role"
                    >
                      <Shield size={15} />
                    </button>
                    <button
                      onClick={() => setDeleteId(u.userId)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-accent-red hover:bg-accent-red/10 transition-colors"
                      title="Delete user"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </Table>
      </div>

      {!loading && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message="This action cannot be undone. The user and all associated data will be permanently removed."
        loading={deleteLoading}
      />

      <Modal isOpen={!!roleModal} onClose={() => setRoleModal(null)} title="Update User Role" size="sm">
        {roleModal && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm">
              Changing role for <strong className="text-white">{getDisplayName(roleModal)}</strong>
            </p>
            <FormField label="New Role">
              <div className="space-y-2">
                {(['ROLE_USER', 'ROLE_ADMIN'] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewRole(r)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      newRole === r ? 'border-brand/40 bg-brand/10 text-white' : 'border-surface-border text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {r === 'ROLE_ADMIN' ? <Shield size={16} className="text-accent-amber" /> : <User size={16} className="text-brand" />}
                    <span className="font-medium">{r.replace('ROLE_', '')}</span>
                  </button>
                ))}
              </div>
            </FormField>
            <div className="flex gap-3 pt-2">
              <button onClick={handleRoleUpdate} disabled={roleLoading} className="btn-primary flex items-center gap-2">
                {roleLoading && <Spinner size={14} />} Update Role
              </button>
              <button onClick={() => setRoleModal(null)} className="btn-ghost">Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminUsersPage;

import type { FC } from 'react';

type StatusBadgeProps = {
  status: string;
};

export const StatusBadge: FC<StatusBadgeProps> = ({ status }) => {
  const map: Record<string, string> = {
    SUCCESS: 'badge-success',
    CAPTURED: 'badge-success',
    ACTIVE: 'badge-success',
    PENDING: 'badge-warning',
    CREATED: 'badge-warning',
    FAILED: 'badge-danger',
    REFUNDED: 'badge-info',
    ROLE_ADMIN: 'badge-warning',
    ROLE_USER: 'badge-info',
  };

  return (
    <span className={map[status] || 'badge bg-surface-elevated text-slate-400'}>
      {status.replace('ROLE_', '')}
    </span>
  );
};

import type { FC } from 'react';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

type ConfirmDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  loading?: boolean;
  confirmText?: string;
  cancelText?: string;
  backdropClassName?: string;
  hideBackgroundContent?: boolean;
};

export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  loading,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  backdropClassName,
  hideBackgroundContent,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={title}
    size="sm"
    backdropClassName={backdropClassName}
    hideBackgroundContent={hideBackgroundContent}
  >
    <p className="text-slate-400 mb-6">{message}</p>
    <div className="flex gap-3 justify-end">
      <button onClick={onClose} className="btn-ghost">
        {cancelText}
      </button>
      <button onClick={onConfirm} disabled={loading} className="btn-danger flex items-center gap-2">
        {loading && <Spinner size={14} />} {confirmText}
      </button>
    </div>
  </Modal>
);

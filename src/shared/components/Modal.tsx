import type { FC, ReactNode } from 'react';
import { createPortal } from 'react-dom';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  backdropClassName?: string;
  hideBackgroundContent?: boolean;
};

export const Modal: FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  backdropClassName = 'bg-black/60 backdrop-blur-sm',
  hideBackgroundContent = false,
}) => {
  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' };

  return createPortal(
    <div
      className={`fixed inset-0 z-[1000] flex items-center justify-center p-4 ${hideBackgroundContent ? 'bg-surface' : ''}`}
      onClick={onClose}
    >
      <div className={`absolute inset-0 ${backdropClassName}`} />
      <div
        className={`relative bg-surface-card border border-surface-border rounded-2xl shadow-card w-full ${widths[size]} animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-surface-border">
          <h2 className="font-display text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-surface-elevated">
            {'\u2715'}
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
};

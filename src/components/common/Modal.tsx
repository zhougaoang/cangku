import type { ReactNode } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export default function Modal({ title, onClose, children, footer }: ModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-6 backdrop-blur-md dark:bg-black/60"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-edge bg-raised shadow-2xl shadow-black/20">
        <div className="h-1 bg-linear-to-r from-brand-500 via-violet-500 to-fuchsia-500" />
        <div className="flex items-center justify-between border-b border-edge px-6 py-4">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink-1">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-edge-soft hover:text-ink-1"
            aria-label="关闭"
          >
            ✕
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-edge bg-surface/60 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

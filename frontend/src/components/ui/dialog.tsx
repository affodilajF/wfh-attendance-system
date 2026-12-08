import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

type DialogSize = 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<DialogSize, string> = {
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: DialogSize;
  children: ReactNode;
}

const CLOSE_MS = 180;

export function Dialog({ open, onClose, title, size = 'md', children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPressRef = useRef(false);
  const titleId = useId();
  const [contentMounted, setContentMounted] = useState(open);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  if (open && !contentMounted) setContentMounted(true);

  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setContentMounted(false), CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onPointerDown={(e) => {
        backdropPressRef.current = e.target === ref.current;
      }}
      onClick={(e) => {
        if (backdropPressRef.current && e.target === ref.current) {
          onClose();
        }
        backdropPressRef.current = false;
      }}
      aria-labelledby={titleId}
      className={`modal m-auto max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto rounded-card border border-accent/40 bg-surface p-0 shadow-overlay ${SIZE_CLASSES[size]}`}
    >
      {(open || contentMounted) && (
        <>
          <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
            <h2 id={titleId} className="text-lg font-semibold tracking-tight text-text">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-text-muted hover:bg-surface-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </>
      )}
    </dialog>
  );
}

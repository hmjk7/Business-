import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X } from 'lucide-react';

export function Modal({ open, onClose, title, children, wide = false }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    setVisible(true);
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    const focusable = () => Array.from(panelRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]') ?? []);
    const frame = requestAnimationFrame(() => focusable()[0]?.focus());
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
      if (event.key !== 'Tab') return;
      const elements = focusable();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', handleKey);
      previousFocus?.focus();
      setVisible(false);
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className={`modal-backdrop ${visible ? 'is-visible' : ''}`} role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section ref={panelRef} className={`modal-panel ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-heading"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>
        {children}
      </section>
    </div>, document.body,
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Remove', onConfirm, onClose }: {
  open: boolean; title: string; message: string; confirmLabel?: string; onConfirm: () => void; onClose: () => void;
}) {
  return <Modal open={open} onClose={onClose} title={title}>
    <div className="confirm-content"><AlertTriangle size={28} /><p>{message}</p><div className="modal-actions"><button className="btn btn-outline" onClick={onClose}>Keep it</button><button className="btn btn-navy" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button></div></div>
  </Modal>;
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h2>{title}</h2><p>{description}</p>{action}</div>;
}

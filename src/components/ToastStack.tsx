import { useEffect, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ToastMessage } from '../types';

export default function ToastStack() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string; type: ToastMessage['type'] }>).detail;
      const id = Date.now() + Math.random();
      setToasts((current) => [...current.slice(-2), { id, ...detail }]);
      window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3600);
    };
    window.addEventListener('tempo-toast', handler);
    return () => window.removeEventListener('tempo-toast', handler);
  }, []);
  return <div className="toast-stack" aria-live="polite">{toasts.map((toast) => <div className={`toast toast-${toast.type}`} key={toast.id}>
    {toast.type === 'success' ? <CheckCircle2 size={19} /> : toast.type === 'error' ? <XCircle size={19} /> : <Info size={19} />}
    <span>{toast.message}</span><button onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} aria-label="Dismiss notification"><X size={16} /></button>
  </div>)}</div>;
}

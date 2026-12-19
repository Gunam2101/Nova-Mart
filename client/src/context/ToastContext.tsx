import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import type { ToastMessage, ToastVariant } from '../types';
import { ToastContext } from './toastContextObject';

/**
 * Provides global toast notification state for user feedback across the app.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, options?: { description?: string; variant?: ToastVariant }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const nextToast: ToastMessage = {
        id,
        title,
        description: options?.description,
        variant: options?.variant ?? 'info',
      };

      setToasts((prev) => [...prev.slice(-2), nextToast]);

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, 3500);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  );
}

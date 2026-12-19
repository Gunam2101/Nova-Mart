import { createContext } from 'react';
import type { ToastMessage, ToastVariant } from '../types';

export interface ToastContextValue {
  toasts: ToastMessage[];
  showToast: (title: string, options?: { description?: string; variant?: ToastVariant }) => void;
  dismissToast: (id: string) => void;
}

export const ToastContext = createContext<ToastContextValue | undefined>(undefined);

import { create } from 'zustand';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  duration?: number;
}

export interface AppDialogButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface AppDialogConfig {
  id: string;
  title: string;
  message?: string;
  buttons?: AppDialogButton[];
  cancelable?: boolean;
}

interface UIState {
  globalLoading: boolean;
  toasts: ToastMessage[];
  dialogs: AppDialogConfig[];

  setGlobalLoading: (loading: boolean) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  hideToast: (id: string) => void;
  clearToasts: () => void;
  showDialog: (dialog: Omit<AppDialogConfig, 'id'>) => void;
  hideDialog: (id: string) => void;
  clearDialogs: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  globalLoading: false,
  toasts: [],
  dialogs: [],

  setGlobalLoading: (globalLoading) => set({ globalLoading }),

  showToast: (toast) => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    const newToast: ToastMessage = { ...toast, id, duration: toast.duration || 4000 };

    set((state) => ({ toasts: [...state.toasts, newToast] }));

    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, newToast.duration);
  },

  hideToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  clearToasts: () => set({ toasts: [] }),

  showDialog: (dialog) => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    set((state) => ({
      dialogs: [...state.dialogs, { ...dialog, id }],
    }));
  },

  hideDialog: (id) =>
    set((state) => ({
      dialogs: state.dialogs.filter((d) => d.id !== id),
    })),

  clearDialogs: () => set({ dialogs: [] }),
}));

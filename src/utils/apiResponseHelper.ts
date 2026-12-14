import { useUIStore } from '../store/useUIStore';

export const getErrorMessage = (
  error: any,
  fallback = 'Something went wrong. Please try again.',
): string => {
  if (!error) return fallback;

  if (typeof error === 'string') {
    const trimmed = error.trim();
    if (
      trimmed.startsWith('Request failed with status code') ||
      trimmed.includes('AxiosError')
    ) {
      return fallback;
    }
    return trimmed;
  }

  if (typeof error === 'object') {
    const raw = error.rawResponse || error.response?.data || error.data || error;

    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed.startsWith('<html') && !trimmed.startsWith('<!DOCTYPE')) {
        return trimmed;
      }
      return fallback;
    }

    if (raw && typeof raw === 'object') {
      if (typeof raw.message === 'string' && raw.message.trim()) {
        const msg = raw.message.trim();
        if (!msg.startsWith('Request failed with status code')) return msg;
      }
      if (typeof raw.error === 'string' && raw.error.trim()) return raw.error.trim();
      if (typeof raw.msg === 'string' && raw.msg.trim()) return raw.msg.trim();
      if (typeof raw.detail === 'string' && raw.detail.trim()) return raw.detail.trim();
      if (typeof raw.description === 'string' && raw.description.trim()) return raw.description.trim();

      if (Array.isArray(raw.message) && raw.message.length > 0) {
        return raw.message
          .map((m: any) => (typeof m === 'string' ? m.trim() : m?.message || String(m)))
          .filter(Boolean)
          .join(', ');
      }

      if (raw.error && typeof raw.error === 'object') {
        if (typeof raw.error.message === 'string' && raw.error.message.trim()) return raw.error.message.trim();
        if (typeof raw.error.error === 'string' && raw.error.error.trim()) return raw.error.error.trim();
        if (typeof raw.error.msg === 'string' && raw.error.msg.trim()) return raw.error.msg.trim();
        if (typeof raw.error.detail === 'string' && raw.error.detail.trim()) return raw.error.detail.trim();
      }

      if (raw.data && typeof raw.data === 'object') {
        if (typeof raw.data.message === 'string' && raw.data.message.trim()) return raw.data.message.trim();
        if (typeof raw.data.msg === 'string' && raw.data.msg.trim()) return raw.data.msg.trim();
        if (typeof raw.data.error === 'string' && raw.data.error.trim()) return raw.data.error.trim();
        if (typeof raw.data.detail === 'string' && raw.data.detail.trim()) return raw.data.detail.trim();
      }

      if (Array.isArray(raw.errors) && raw.errors.length > 0) {
        const msgs = raw.errors
          .map((item: any) => {
            if (typeof item === 'string') return item.trim();
            if (item?.message && typeof item.message === 'string') return item.message.trim();
            if (item?.msg && typeof item.msg === 'string') return item.msg.trim();
            return null;
          })
          .filter(Boolean);
        if (msgs.length > 0) return msgs.join(', ');
      }

      if (raw.errors && typeof raw.errors === 'object' && !Array.isArray(raw.errors)) {
        const fieldMsgs = Object.values(raw.errors)
          .flat()
          .map((item: any) => (typeof item === 'string' ? item : item?.message || String(item)))
          .filter(Boolean);
        if (fieldMsgs.length > 0) return fieldMsgs.join(', ');
      }
    }

    if (typeof error.message === 'string' && error.message.trim()) {
      const msg = error.message.trim();
      if (
        !msg.startsWith('Request failed with status code') &&
        !msg.includes('AxiosError') &&
        !msg.includes('Network Error')
      ) {
        return msg;
      }
    }
  }

  return fallback;
};

export const getSuccessMessage = (data: any, fallback = ''): string => {
  if (!data) return fallback;
  if (typeof data === 'string') return data.trim();

  if (typeof data === 'object') {
    const raw = data.rawResponse || data.data || data;

    if (typeof raw === 'string') return raw.trim();
    if (raw && typeof raw === 'object') {
      if (typeof raw.message === 'string' && raw.message.trim()) return raw.message.trim();
      if (typeof raw.msg === 'string' && raw.msg.trim()) return raw.msg.trim();
      if (typeof raw.detail === 'string' && raw.detail.trim()) return raw.detail.trim();
      if (raw.data && typeof raw.data === 'object') {
        if (typeof raw.data.message === 'string' && raw.data.message.trim()) return raw.data.message.trim();
        if (typeof raw.data.msg === 'string' && raw.data.msg.trim()) return raw.data.msg.trim();
      }
    }
    if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
    if (typeof data.msg === 'string' && data.msg.trim()) return data.msg.trim();
  }

  return fallback;
};

export const getApiErrorMessage = getErrorMessage;
export const getApiSuccessMessage = getSuccessMessage;

export const throwApiErrorIfFailed = (resData: any): void => {
  if (resData && resData.success === false) {
    const errorMsg = getErrorMessage(resData);
    const err: any = new Error(errorMsg);
    err.rawResponse = resData;
    throw err;
  }
};

export const showApiToast = (
  type: 'success' | 'error' | 'info' | 'warning',
  message?: string,
  title?: string,
): void => {
  if (!message || typeof message !== 'string' || !message.trim()) return;
  useUIStore.getState().showToast({
    type,
    title,
    message: message.trim(),
  });
};

export const handleMutationError = (error: any, fallbackOrVariables?: any): void => {
  const fallback = typeof fallbackOrVariables === 'string' ? fallbackOrVariables : undefined;
  const message = getErrorMessage(error, fallback || 'Something went wrong. Please try again.');
  if (message) {
    showApiToast('error', message, 'Error');
  }
};

export const handleMutationSuccess = (data: any, fallbackOrVariables?: any): void => {
  const fallback = typeof fallbackOrVariables === 'string' ? fallbackOrVariables : '';
  const message = getSuccessMessage(data, fallback);
  if (message) {
    showApiToast('success', message, 'Success');
  }
};

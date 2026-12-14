import { QueryClient } from '@tanstack/react-query';

const isNonRetryableError = (error: any): boolean => {
  if (error?.isNetworkError || error?.isTimeout || error?.isCancelled) {
    return true;
  }

  const status =
    error?.statusCode ||
    error?.response?.status ||
    error?.status ||
    (typeof error?.code === 'number' ? error.code : undefined);

  if (typeof status === 'number') {
    if (status === 429) return true;
    if (status >= 400 && status < 500) return true;
  }

  const message = error?.message || error?.error;
  if (
    typeof message === 'string' &&
    message.toLowerCase().includes('too many requests')
  ) {
    return true;
  }

  return false;
};

export const appQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      retry: (failureCount, error: any) => {
        if (isNonRetryableError(error)) {
          return false;
        }
        return failureCount < 1;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      staleTime: 1000 * 30,
      gcTime: 1000 * 60 * 60 * 24,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});


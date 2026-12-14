import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { walletService } from '../../services/walletService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import {
  WalletBalanceData,
  WalletConfigData,
  WalletTransactionItem,
  WalletTransactionsResponseData,
  WithdrawalsResponseData,
} from '../../types/api/walletTypes';
import { ApiResponse } from '../../types/api/apiTypes';

export const useWalletBalanceQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<WalletBalanceData>>({
    queryKey: queryKeys.wallet.balance(),
    queryFn: walletService.getWallet,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 30 * 1000,
  });
};

export const useWalletConfigQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<WalletConfigData>>({
    queryKey: queryKeys.wallet.config(),
    queryFn: walletService.getWalletConfig,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 5 * 60 * 1000,
  });
};

export const useWalletTransactionsQuery = (
  filter: 'all' | 'refunds' | 'wallet' = 'all',
  type?: 'credit' | 'debit',
  enabled = true,
) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useInfiniteQuery<ApiResponse<WalletTransactionsResponseData>>({
    queryKey: queryKeys.wallet.transactions(filter, type),
    queryFn: ({ pageParam = 1 }) =>
      walletService.getTransactions({
        filter,
        type,
        page: pageParam as number,
        limit: 20,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const data = lastPage.data;
      if (!data) return undefined;
      if (data.hasMore === false) return undefined;
      if (data.transactions.length < (data.limit || 20)) return undefined;
      return (data.page || 1) + 1;
    },
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 30 * 1000,
  });
};

export const useWalletTransactionDetailQuery = (id: string, enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<WalletTransactionItem>>({
    queryKey: queryKeys.wallet.detail(id),
    queryFn: () => walletService.getTransactionDetail(id),
    enabled: Boolean((isAuthenticated || accessToken) && Boolean(id) && enabled),
    staleTime: 60 * 1000,
  });
};

export const useWalletWithdrawalsQuery = (page = 1, limit = 20, enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<WithdrawalsResponseData>>({
    queryKey: queryKeys.wallet.withdrawals(page),
    queryFn: () => walletService.getWithdrawals(page, limit),
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 60 * 1000,
  });
};


import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  WalletBalanceData,
  WalletConfigData,
  WalletTransactionItem,
  WalletTransactionsResponseData,
  TopupOrderPayload,
  TopupOrderData,
  TopupVerifyPayload,
  TopupVerifyData,
  WithdrawRequestPayload,
  WithdrawalsResponseData,
} from '../types/api/walletTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const executeWithFallback = async <T>(
  method: 'get' | 'post',
  pathSuffix: string,
  data?: any,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/wallet${pathSuffix}`;
  const fallbackUrl = `/customer/wallet${pathSuffix}`;

  try {
    if (method === 'get') {
      return await apiClient.get<T>(primaryUrl, config);
    } else {
      return await apiClient.post<T>(primaryUrl, data, config);
    }
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.statusCode === 404) {
      console.log(`[walletService] 404 on ${primaryUrl}, trying fallback ${fallbackUrl}...`);
      if (method === 'get') {
        return await apiClient.get<T>(fallbackUrl, config);
      } else {
        return await apiClient.post<T>(fallbackUrl, data, config);
      }
    }
    throw err;
  }
};

export const walletService = {
  getWallet: async (): Promise<ApiResponse<WalletBalanceData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '');
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    return {
      ...res.data,
      data: {
        balance: typeof rawData?.balance === 'number' ? rawData.balance : Number(rawData?.balance || 0),
        currency: rawData?.currency || 'INR',
        recentTransactions: Array.isArray(rawData?.recentTransactions)
          ? rawData.recentTransactions
          : Array.isArray(rawData?.transactions)
          ? rawData.transactions
          : [],
      },
    };
  },

  getTransactions: async (params?: {
    filter?: 'all' | 'refunds' | 'wallet';
    type?: 'credit' | 'debit';
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<WalletTransactionsResponseData>> => {
    const queryParams: Record<string, any> = {
      page: params?.page || 1,
      limit: params?.limit || 20,
    };
    if (params?.filter && params.filter !== 'all') {
      queryParams.filter = params.filter;
    }
    if (params?.type) {
      queryParams.type = params.type;
    }

    const res = await executeWithFallback<ApiResponse<any>>('get', '/transactions', null, {
      params: queryParams,
    });
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    const list: WalletTransactionItem[] = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.transactions)
      ? rawData.transactions
      : [];

    return {
      ...res.data,
      data: {
        transactions: list,
        total: rawData?.total || list.length,
        page: rawData?.page || params?.page || 1,
        limit: rawData?.limit || params?.limit || 20,
        hasMore:
          rawData?.hasMore !== undefined
            ? rawData.hasMore
            : list.length >= (params?.limit || 20),
      },
    };
  },

  getTransactionDetail: async (id: string): Promise<ApiResponse<WalletTransactionItem>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', `/transactions/${id}`);
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    return {
      ...res.data,
      data: rawData,
    };
  },

  getWalletConfig: async (): Promise<ApiResponse<WalletConfigData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '/config');
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    return {
      ...res.data,
      data: {
        minTopup: rawData?.minTopup !== undefined ? Number(rawData.minTopup) : 10,
        maxTopup: rawData?.maxTopup !== undefined ? Number(rawData.maxTopup) : 50000,
        minWithdraw: rawData?.minWithdraw !== undefined ? Number(rawData.minWithdraw) : 10,
        quickAmounts: Array.isArray(rawData?.quickAmounts)
          ? rawData.quickAmounts.map(Number)
          : [100, 250, 500, 1000, 2000],
        paymentsEnabled:
          rawData?.paymentsEnabled !== undefined ? Boolean(rawData.paymentsEnabled) : true,
      },
    };
  },

  createTopupOrder: async (payload: TopupOrderPayload): Promise<ApiResponse<TopupOrderData>> => {
    const body = {
      amount: Math.round(Number(payload.amount)),
    };
    const res = await executeWithFallback<ApiResponse<TopupOrderData>>('post', '/topup/order', body);
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  verifyTopup: async (payload: TopupVerifyPayload): Promise<ApiResponse<TopupVerifyData>> => {
    const res = await executeWithFallback<ApiResponse<TopupVerifyData>>('post', '/topup/verify', payload);
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  requestWithdrawal: async (payload: WithdrawRequestPayload): Promise<ApiResponse<any>> => {
    const res = await executeWithFallback<ApiResponse<any>>('post', '/withdraw', payload);
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  getWithdrawals: async (page = 1, limit = 20): Promise<ApiResponse<WithdrawalsResponseData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '/withdrawals', null, {
      params: { page, limit },
    });
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;
    const items = Array.isArray(rawData?.items)
      ? rawData.items
      : Array.isArray(rawData)
      ? rawData
      : [];

    return {
      ...res.data,
      data: {
        items,
        total: rawData?.total || items.length,
        page: rawData?.page || page,
        limit: rawData?.limit || limit,
      },
    };
  },
};


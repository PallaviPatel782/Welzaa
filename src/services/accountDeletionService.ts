import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  AccountDeletionInfoData,
  ClearAccountDataPayload,
  ConfirmAccountDeletionPayload,
  ConfirmAccountDeletionResponseData,
  SendDeletionOtpResponseData,
} from '../types/api/accountDeletionTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const executeWithFallback = async <T>(
  method: 'get' | 'post',
  pathSuffix: string,
  data?: any,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/account-deletion${pathSuffix}`;
  const fallbackUrl = `/customer/account-deletion${pathSuffix}`;

  try {
    if (method === 'get') {
      return await apiClient.get<T>(primaryUrl, config);
    }
    return await apiClient.post<T>(primaryUrl, data, config);
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.statusCode === 404) {
      if (method === 'get') {
        return await apiClient.get<T>(fallbackUrl, config);
      }
      return await apiClient.post<T>(fallbackUrl, data, config);
    }
    throw err;
  }
};

export const accountDeletionService = {
  getInfo: async (): Promise<ApiResponse<AccountDeletionInfoData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '/info');
    throwApiErrorIfFailed(res.data);
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    return {
      ...res.data,
      data: {
        canDelete: Boolean(rawData?.canDelete),
        blockers: Array.isArray(rawData?.blockers) ? rawData.blockers : [],
        wallet: {
          balance: Number(rawData?.wallet?.balance || 0),
          canWithdraw: Boolean(rawData?.wallet?.canWithdraw),
          minWithdraw: Number(rawData?.wallet?.minWithdraw || 0),
        },
        activityData: rawData?.activityData || {},
        clearScopes: Array.isArray(rawData?.clearScopes)
          ? rawData.clearScopes
          : [],
        hasEmail: Boolean(rawData?.hasEmail),
        disclaimer: {
          version: String(rawData?.disclaimer?.version || '1.0'),
          title: String(
            rawData?.disclaimer?.title || 'Delete your Welzaa account',
          ),
          points: Array.isArray(rawData?.disclaimer?.points)
            ? rawData.disclaimer.points
            : [],
        },
      },
    };
  },

  clearData: async (
    payload?: ClearAccountDataPayload,
  ): Promise<ApiResponse<any>> => {
    const body =
      payload?.scopes && payload.scopes.length > 0
        ? { scopes: payload.scopes }
        : undefined;
    const res = await executeWithFallback<ApiResponse<any>>(
      'post',
      '/clear-data',
      body,
    );
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  sendOtp: async (): Promise<ApiResponse<SendDeletionOtpResponseData>> => {
    const res = await executeWithFallback<ApiResponse<any>>(
      'post',
      '/send-otp',
    );
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  confirmDeletion: async (
    payload: ConfirmAccountDeletionPayload,
  ): Promise<ApiResponse<ConfirmAccountDeletionResponseData>> => {
    const body: Record<string, any> = {
      otp: payload.otp,
      acknowledgeDisclaimer: payload.acknowledgeDisclaimer,
      disclaimerVersion: payload.disclaimerVersion,
    };
    if (payload.forfeitWalletBalance) {
      body.forfeitWalletBalance = true;
    }

    const res = await executeWithFallback<ApiResponse<any>>(
      'post',
      '/confirm',
      body,
    );
    throwApiErrorIfFailed(res.data);
    return res.data;
  },
};


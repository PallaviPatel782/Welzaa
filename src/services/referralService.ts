import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import { ReferralData } from '../types/api/referralTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const executeWithFallback = async <T>(
  pathSuffix: string,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/referrals${pathSuffix}`;
  const fallbackUrl = `/customer/referrals${pathSuffix}`;

  try {
    return await apiClient.get<T>(primaryUrl, config);
  } catch (err: any) {
    if (err?.statusCode === 404 || err?.response?.status === 404) {
      return await apiClient.get<T>(fallbackUrl, config);
    }
    throw err;
  }
};

export const referralService = {
  getReferrals: async (
    page = 1,
    limit = 20,
  ): Promise<ApiResponse<ReferralData>> => {
    const res = await executeWithFallback<ApiResponse<ReferralData>>('', {
      params: { page, limit },
    });
    throwApiErrorIfFailed(res.data);
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    return {
      ...res.data,
      data: {
        referralCode: rawData?.referralCode || '',
        rewardPerReferral: Number(rawData?.rewardPerReferral || 0),
        totalReferred: Number(rawData?.totalReferred || 0),
        totalRewarded: Number(rawData?.totalRewarded || 0),
        totalEarned: Number(rawData?.totalEarned || 0),
        page: Number(rawData?.page || page),
        totalPages: Number(rawData?.totalPages || 1),
        friends: Array.isArray(rawData?.friends) ? rawData.friends : [],
        shareUrl: rawData?.shareUrl || rawData?.referralLink || undefined,
        appLink: rawData?.appLink || undefined,
        androidAppLink: rawData?.androidAppLink || rawData?.playStoreUrl || undefined,
        iosAppLink: rawData?.iosAppLink || rawData?.appStoreUrl || undefined,
      },
    };
  },
};


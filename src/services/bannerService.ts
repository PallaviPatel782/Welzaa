import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import { BannerItem } from '../types/api/bannerTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const executeWithFallback = async <T>(
  pathSuffix: string,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/banners${pathSuffix}`;
  const fallbackUrl = `/customer/banners${pathSuffix}`;

  try {
    return await apiClient.get<T>(primaryUrl, config);
  } catch (err: any) {
    if (err?.statusCode === 404 || err?.response?.status === 404) {
      return await apiClient.get<T>(fallbackUrl, config);
    }
    throw err;
  }
};

export const bannerService = {
  getBanners: async (): Promise<ApiResponse<BannerItem[]>> => {
    const res = await executeWithFallback<any>('');
    throwApiErrorIfFailed(res.data);
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    const banners: BannerItem[] = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.banners)
      ? rawData.banners
      : [];

    return {
      ...res.data,
      data: banners,
    };
  },
};


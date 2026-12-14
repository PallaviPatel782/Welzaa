import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  Coupon,
  ValidateCouponPayload,
  ValidateCouponData,
} from '../types/api/couponTypes';

const executeWithFallback = async <T>(
  method: 'get' | 'post',
  pathSuffix: string,
  data?: any,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/coupons${pathSuffix}`;
  const fallbackUrl = `/customer/coupons${pathSuffix}`;

  try {
    if (method === 'get') {
      return await apiClient.get<T>(primaryUrl, config);
    } else {
      return await apiClient.post<T>(primaryUrl, data, config);
    }
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.statusCode === 404) {
      console.log(`[couponService] 404 on ${primaryUrl}, trying fallback ${fallbackUrl}...`);
      if (method === 'get') {
        return await apiClient.get<T>(fallbackUrl, config);
      } else {
        return await apiClient.post<T>(fallbackUrl, data, config);
      }
    }
    throw err;
  }
};

export const couponService = {
  getCoupons: async (): Promise<ApiResponse<Coupon[]>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '');
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;
    const coupons: Coupon[] = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.coupons)
      ? rawData.coupons
      : [];

    return {
      ...res.data,
      data: coupons,
    };
  },

  validateCoupon: async (
    payload: ValidateCouponPayload,
  ): Promise<ApiResponse<ValidateCouponData>> => {
    const body = {
      code: payload.code.trim(),
      amount: Number(payload.amount),
    };
    const res = await executeWithFallback<ApiResponse<ValidateCouponData>>(
      'post',
      '/validate',
      body,
    );
    return res.data;
  },
};


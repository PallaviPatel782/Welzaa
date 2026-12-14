import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  FeedbackCategoriesData,
  SendFeedbackPayload,
  SendFeedbackResponseData,
} from '../types/api/feedbackTypes';

const executeWithFallback = async <T>(
  method: 'get' | 'post',
  pathSuffix: string,
  data?: any,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/feedback${pathSuffix}`;
  const fallbackUrl = `/customer/feedback${pathSuffix}`;

  try {
    if (method === 'get') {
      return await apiClient.get<T>(primaryUrl, config);
    } else {
      return await apiClient.post<T>(primaryUrl, data, config);
    }
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.statusCode === 404) {
      console.log(`[feedbackService] 404 on ${primaryUrl}, trying fallback ${fallbackUrl}...`);
      if (method === 'get') {
        return await apiClient.get<T>(fallbackUrl, config);
      } else {
        return await apiClient.post<T>(fallbackUrl, data, config);
      }
    }
    throw err;
  }
};

export const feedbackService = {
  getCategories: async (): Promise<ApiResponse<FeedbackCategoriesData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '/categories');
    const data = res.data?.data || res.data;
    const categories = Array.isArray(data?.categories)
      ? data.categories
      : Array.isArray(data)
      ? data
      : [];

    return {
      ...res.data,
      data: {
        categories,
      },
    };
  },

  sendFeedback: async (
    payload: SendFeedbackPayload,
  ): Promise<ApiResponse<SendFeedbackResponseData>> => {
    const res = await executeWithFallback<ApiResponse<SendFeedbackResponseData>>(
      'post',
      '',
      payload,
    );
    return res.data;
  },
};


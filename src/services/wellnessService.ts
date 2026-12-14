import { apiClient } from '../api/client';
import {
  WellnessArticlesParams,
  WellnessArticlesResponse,
  WellnessCategoriesResponse,
  DailyQuoteResponse,
  WellnessArticleDetailResponse,
} from '../types/api/wellnessTypes';

export const wellnessService = {
  getArticles: async (params?: WellnessArticlesParams): Promise<WellnessArticlesResponse> => {
    const queryParams: Record<string, any> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    if (params?.category && params.category !== 'All') {
      queryParams.category = params.category;
    }
    if (params?.search && params.search.trim()) {
      queryParams.search = params.search.trim();
    }

    const res = await apiClient.get<WellnessArticlesResponse>(
      '/api/v1/customer/wellness/articles',
      { params: queryParams }
    );
    return res.data;
  },

  getCategories: async (): Promise<WellnessCategoriesResponse> => {
    const res = await apiClient.get<WellnessCategoriesResponse>(
      '/api/v1/customer/wellness/articles/categories'
    );
    return res.data;
  },

  getTodayQuote: async (): Promise<DailyQuoteResponse> => {
    const res = await apiClient.get<DailyQuoteResponse>(
      '/api/v1/customer/wellness/quote/today'
    );
    return res.data;
  },

  getArticleById: async (id: string): Promise<WellnessArticleDetailResponse> => {
    const res = await apiClient.get<WellnessArticleDetailResponse>(
      `/api/v1/customer/wellness/articles/${id}`
    );
    return res.data;
  },
};

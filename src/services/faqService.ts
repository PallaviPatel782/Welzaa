import { apiClient } from '../api/client';
import { FaqsResponse } from '../types/api/faqTypes';

export const faqService = {
  getFaqs: async (): Promise<FaqsResponse> => {
    const res = await apiClient.get<FaqsResponse>('/api/v1/public/faqs');
    return res.data;
  },
};

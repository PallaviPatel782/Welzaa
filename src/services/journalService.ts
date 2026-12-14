import { apiClient } from '../api/client';
import {
  CreateJournalPayload,
  UpdateJournalPayload,
  JournalListResponse,
  JournalDetailResponse,
  JournalTagsResponse,
  DeleteJournalResponse,
} from '../types/api/journalTypes';

export const journalService = {
  createJournal: async (payload: CreateJournalPayload): Promise<JournalDetailResponse> => {
    const res = await apiClient.post<JournalDetailResponse>('/api/v1/customer/journal/', payload);
    return res.data;
  },

  getJournals: async (params?: { page?: number; limit?: number }): Promise<JournalListResponse> => {
    const res = await apiClient.get<JournalListResponse>('/api/v1/customer/journal/', {
      params,
    });
    return res.data;
  },

  getJournalTags: async (): Promise<JournalTagsResponse> => {
    const res = await apiClient.get<JournalTagsResponse>('/api/v1/customer/journal/tags');
    return res.data;
  },

  getJournalById: async (id: string): Promise<JournalDetailResponse> => {
    const res = await apiClient.get<JournalDetailResponse>(`/api/v1/customer/journal/${id}`);
    return res.data;
  },

  updateJournal: async (
    id: string,
    payload: UpdateJournalPayload
  ): Promise<JournalDetailResponse> => {
    const res = await apiClient.put<JournalDetailResponse>(`/api/v1/customer/journal/${id}`, payload);
    return res.data;
  },

  deleteJournal: async (id: string): Promise<DeleteJournalResponse> => {
    const res = await apiClient.delete<DeleteJournalResponse>(`/api/v1/customer/journal/${id}`);
    return res.data;
  },
};

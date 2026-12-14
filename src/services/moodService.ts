import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  MoodOptionsData,
  LogMoodPayload,
  MoodEntry,
  MoodHistoryData,
  MoodHistoryParams,
} from '../types/api/moodTypes';

export const moodService = {
  getMoodOptions: async (): Promise<ApiResponse<MoodOptionsData>> => {
    const res = await apiClient.get<ApiResponse<MoodOptionsData>>('/api/v1/customer/mood/options');
    return res.data;
  },

  logMood: async (payload: LogMoodPayload): Promise<ApiResponse<MoodEntry>> => {
    const res = await apiClient.post<ApiResponse<MoodEntry>>('/api/v1/customer/mood', payload);
    return res.data;
  },

  getTodayMood: async (): Promise<ApiResponse<MoodEntry | null>> => {
    const res = await apiClient.get<ApiResponse<MoodEntry | null>>('/api/v1/customer/mood/today');
    return res.data;
  },

  getMoodHistory: async (params?: MoodHistoryParams): Promise<ApiResponse<MoodHistoryData>> => {
    const res = await apiClient.get<ApiResponse<MoodHistoryData>>('/api/v1/customer/mood/history', {
      params,
    });
    return res.data;
  },
};

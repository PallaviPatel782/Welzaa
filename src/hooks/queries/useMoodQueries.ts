import { useQuery } from '@tanstack/react-query';
import { moodService } from '../../services/moodService';
import { queryKeys } from './queryKeys';
import { ApiResponse } from '../../types/api/apiTypes';
import {
  MoodOptionsData,
  MoodEntry,
  MoodHistoryData,
  MoodHistoryParams,
} from '../../types/api/moodTypes';

export const useMoodOptionsQuery = () => {
  return useQuery<ApiResponse<MoodOptionsData>>({
    queryKey: queryKeys.mood.options(),
    queryFn: () => moodService.getMoodOptions(),
    staleTime: 1000 * 60 * 30,
  });
};

export const useTodayMoodQuery = () => {
  return useQuery<ApiResponse<MoodEntry | null>>({
    queryKey: queryKeys.mood.today(),
    queryFn: () => moodService.getTodayMood(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useMoodHistoryQuery = (params?: MoodHistoryParams) => {
  return useQuery<ApiResponse<MoodHistoryData>>({
    queryKey: queryKeys.mood.history(params),
    queryFn: () => moodService.getMoodHistory(params),
    staleTime: 1000 * 60 * 5,
  });
};

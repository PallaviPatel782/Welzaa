import { useQuery } from '@tanstack/react-query';
import { wellnessService } from '../../services/wellnessService';
import { queryKeys } from './queryKeys';
import {
  WellnessArticlesParams,
  WellnessArticlesResponse,
  WellnessCategoriesResponse,
  DailyQuoteResponse,
  WellnessArticleDetailResponse,
} from '../../types/api/wellnessTypes';

export const useWellnessArticlesQuery = (params?: WellnessArticlesParams) => {
  return useQuery<WellnessArticlesResponse>({
    queryKey: queryKeys.wellness.articles(params),
    queryFn: () => wellnessService.getArticles(params),
    staleTime: 10 * 60 * 1000,
    refetchOnMount: false,
  });
};

export const useWellnessCategoriesQuery = () => {
  return useQuery<WellnessCategoriesResponse>({
    queryKey: queryKeys.wellness.categories(),
    queryFn: () => wellnessService.getCategories(),
    staleTime: 15 * 60 * 1000,
    refetchOnMount: false,
  });
};

export const useTodayQuoteQuery = () => {
  return useQuery<DailyQuoteResponse>({
    queryKey: queryKeys.wellness.todayQuote(),
    queryFn: () => wellnessService.getTodayQuote(),
    staleTime: 60 * 60 * 1000,
    refetchOnMount: false,
  });
};

export const useWellnessArticleDetailQuery = (id?: string) => {
  return useQuery<WellnessArticleDetailResponse>({
    queryKey: queryKeys.wellness.articleDetail(id || ''),
    queryFn: () => wellnessService.getArticleById(id!),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
    refetchOnMount: false,
  });
};

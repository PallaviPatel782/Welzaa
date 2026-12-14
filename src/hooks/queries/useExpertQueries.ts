import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { expertService } from '../../services/expertService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import {
  AvailableSlotsData,
  ExpertCategoryItem,
  ExpertDetailItem,
  ExpertFiltersData,
  ExpertListQueryParams,
  ExpertListResponse,
  ExpertReviewsResponse,
  SlotCalendarData,
} from '../../types/api/expertTypes';
import { ApiResponse } from '../../types/api/apiTypes';
import { getErrorStatusCode } from '../../utils/expertErrorHelper';

const shouldRetryQuery = (failureCount: number, error: any): boolean => {
  const status = getErrorStatusCode(error);
  if (!status || (status >= 400 && status < 500) || status === 429) {
    return false;
  }
  return failureCount < 1;
};

export const useExpertsInfiniteQuery = (
  params: Omit<ExpertListQueryParams, 'page'>,
  enabled = true,
) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const limit = params.limit ?? 10;

  return useInfiniteQuery<ExpertListResponse>({
    queryKey: queryKeys.experts.list(params),
    queryFn: ({ pageParam = 1 }) =>
      expertService.getExperts({
        ...params,
        page: pageParam as number,
        limit,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage?.data || lastPage.data.length === 0) {
        return undefined;
      }
      const currentPage = Number(lastPage?.page ?? allPages.length);
      const totalPages = Number(lastPage?.totalPages ?? 1);
      if (currentPage < totalPages) {
        return currentPage + 1;
      }
      const total = Number(lastPage?.total ?? 0);
      const loadedCount = allPages.reduce(
        (sum, p) => sum + (Array.isArray(p?.data) ? p.data.length : 0),
        0,
      );
      return total > 0 && loadedCount < total ? currentPage + 1 : undefined;
    },
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 30 * 1000,
    refetchOnMount: 'always',
    retry: shouldRetryQuery,
  });
};

export const useExpertFiltersQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<ExpertFiltersData>>({
    queryKey: queryKeys.experts.filters(),
    queryFn: expertService.getExpertFilters,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 5 * 60 * 1000,
    retry: shouldRetryQuery,
  });
};

export const useExpertCategoriesQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<ExpertCategoryItem[]>>({
    queryKey: queryKeys.experts.categories(),
    queryFn: expertService.getCategories,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 5 * 60 * 1000,
    retry: shouldRetryQuery,
  });
};

export const useExpertDetailQuery = (expertId: string, enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<ExpertDetailItem>>({
    queryKey: queryKeys.experts.detail(expertId),
    queryFn: () => expertService.getExpertById(expertId),
    enabled: Boolean((isAuthenticated || accessToken) && expertId && enabled),
    staleTime: 60 * 1000,
    retry: shouldRetryQuery,
  });
};

export const useExpertReviewsInfiniteQuery = (
  expertId: string,
  limit = 10,
  enabled = true,
) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useInfiniteQuery<ExpertReviewsResponse>({
    queryKey: queryKeys.experts.reviews(expertId, limit),
    queryFn: ({ pageParam = 1 }) =>
      expertService.getExpertReviews(expertId, pageParam as number, limit),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage?.data || lastPage.data.length === 0) {
        return undefined;
      }
      const currentPage = Number(lastPage?.page ?? allPages.length);
      const totalPages = Number(lastPage?.totalPages ?? 1);
      if (currentPage < totalPages) {
        return currentPage + 1;
      }
      const total = Number(lastPage?.totalReviews ?? lastPage?.total ?? 0);
      const loadedCount = allPages.reduce(
        (sum, p) => sum + (Array.isArray(p?.data) ? p.data.length : 0),
        0,
      );
      return total > 0 && loadedCount < total ? currentPage + 1 : undefined;
    },
    enabled: Boolean((isAuthenticated || accessToken) && expertId && enabled),
    staleTime: 60 * 1000,
    refetchOnMount: 'always',
    retry: shouldRetryQuery,
  });
};

export const useExpertSlotCalendarQuery = (
  expertId: string,
  duration = 15,
  days = 14,
  enabled = true,
) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<SlotCalendarData>>({
    queryKey: queryKeys.experts.slotCalendar(expertId, duration, days),
    queryFn: () => expertService.getSlotCalendar(expertId, duration, days),
    enabled: Boolean((isAuthenticated || accessToken) && expertId && enabled),
    staleTime: 0,
    retry: shouldRetryQuery,
  });
};

export const useExpertSlotsQuery = (
  expertId: string,
  date: string,
  duration = 15,
  enabled = true,
) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<AvailableSlotsData>>({
    queryKey: queryKeys.experts.slots(expertId, date, duration),
    queryFn: () => expertService.getAvailableSlots(expertId, date, duration),
    enabled: Boolean(
      (isAuthenticated || accessToken) && expertId && date && enabled,
    ),
    staleTime: 0,
    refetchOnMount: 'always',
    retry: shouldRetryQuery,
  });
};


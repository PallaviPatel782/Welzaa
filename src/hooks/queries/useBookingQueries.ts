import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { queryKeys } from './queryKeys';
import {
  BookingQuoteRequest,
  BookingQuoteData,
  BookingTab,
  BookingItem,
  BookingListResponseData,
  InvoiceData,
  QuestionSetData,
  SavedAnswersResponseData,
} from '../../types/api/bookingTypes';
import { ApiResponse } from '../../types/api/apiTypes';

export const useBookingQuoteQuery = (
  params?: BookingQuoteRequest,
  enabled = true,
) => {
  return useQuery<ApiResponse<BookingQuoteData>>({
    queryKey: queryKeys.sessions.quote(
      params?.expertId,
      params?.duration,
      params?.couponCode,
    ),
    queryFn: () => bookingService.getQuote(params!),
    enabled: Boolean(enabled && params && params.duration),
    staleTime: 0,
  });
};

export const useSessionListQuery = (
  tab: BookingTab = 'upcoming',
  page = 1,
  limit = 20,
) => {
  return useQuery<ApiResponse<BookingListResponseData>>({
    queryKey: queryKeys.sessions.list(tab, page),
    queryFn: () => bookingService.getSessionList(tab, page, limit),
    staleTime: 10 * 1000,
    refetchOnMount: 'always',
  });
};

export const useInfiniteSessionListQuery = (
  tab: BookingTab = 'upcoming',
  limit = 20,
) => {
  return useInfiniteQuery<ApiResponse<BookingListResponseData>>({
    queryKey: queryKeys.sessions.list(tab),
    queryFn: ({ pageParam = 1 }) =>
      bookingService.getSessionList(tab, pageParam as number, limit),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.data?.page ?? 1;
      const totalPages = lastPage.data?.totalPages ?? 1;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 15 * 1000,
  });
};

export const useSessionDetailQuery = (
  id?: string,
  enabled = true,
  refetchInterval?: number | false | ((query: any) => number | false),
) => {
  return useQuery<ApiResponse<BookingItem>>({
    queryKey: queryKeys.sessions.detail(id || ''),
    queryFn: () => bookingService.getSessionDetail(id!),
    enabled: Boolean(id && enabled),
    refetchInterval,
    staleTime: refetchInterval ? 2000 : 30 * 1000,
  });
};

export const useSessionDetailPollingQuery = (
  id?: string,
  enabled = true,
  interval = 4000,
) => {
  return useQuery<ApiResponse<BookingItem>>({
    queryKey: [...queryKeys.sessions.detail(id || ''), 'polling'],
    queryFn: () => bookingService.getSessionDetail(id!),
    enabled: Boolean(id && enabled),
    refetchInterval: (query) => {
      const data = query.state.data?.data;
      const status = data?.searchStatus || data?.status;
      if (status && status !== 'searching') {
        return false;
      }
      return enabled ? interval : false;
    },
    refetchIntervalInBackground: false,
    staleTime: 2000,
  });
};

export const useSessionInvoiceQuery = (id?: string) => {
  return useQuery<ApiResponse<InvoiceData>>({
    queryKey: queryKeys.sessions.invoice(id || ''),
    queryFn: () => bookingService.getInvoice(id!),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
};

export const useBookingQuestionsQuery = (
  params?: string | { bookingId?: string; categoryId?: string; category?: string },
) => {
  const queryParamKey = typeof params === 'string' ? params : JSON.stringify(params || {});
  return useQuery<ApiResponse<QuestionSetData | null>>({
    queryKey: ['sessions', 'questions', queryParamKey],
    queryFn: () => bookingService.getBookingQuestions(params),
    enabled: Boolean(
      (typeof params === 'string' && params.trim().length > 0) ||
      (typeof params === 'object' && (params.bookingId || params.categoryId || params.category))
    ),
    staleTime: 60 * 1000,
  });
};

export const useBookingAnswersQuery = (id?: string) => {
  return useQuery<ApiResponse<SavedAnswersResponseData>>({
    queryKey: queryKeys.sessions.answers(id || ''),
    queryFn: () => bookingService.getBookingAnswers(id!),
    enabled: Boolean(id),
    staleTime: 30 * 1000,
  });
};

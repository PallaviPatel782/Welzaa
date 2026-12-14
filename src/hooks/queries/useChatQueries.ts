import { useQuery } from '@tanstack/react-query';
import { chatService } from '../../services/chatService';
import { queryKeys } from './queryKeys';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { ChatHistoryData } from '../../types/api/chatTypes';

interface UseChatHistoryOptions {
  page?: number;
  limit?: number;
  enabled?: boolean;
  refetchInterval?: number | false;
}

const NON_RETRYABLE_STATUS_CODES = [400, 401, 403, 404];

export const useChatHistoryQuery = (
  bookingId?: string,
  options?: UseChatHistoryOptions,
) => {
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 50;
  const enabled = options?.enabled ?? true;
  const refetchInterval = options?.refetchInterval ?? false;

  return useQuery<ApiResponse<ChatHistoryData>, NormalizedApiError>({
    queryKey: queryKeys.chat.history(bookingId || '', page, limit),
    queryFn: () => chatService.getChatHistory(bookingId!, page, limit),
    enabled: Boolean(bookingId && enabled),
    retry: (failureCount, error) => {
      const status = error?.statusCode;
      if (status && NON_RETRYABLE_STATUS_CODES.includes(status)) {
        return false;
      }
      return failureCount < 2;
    },
    refetchInterval: (query) => {
      if (!refetchInterval) return false;
      const errStatus = (query.state.error as NormalizedApiError | null)?.statusCode;
      if (errStatus && NON_RETRYABLE_STATUS_CODES.includes(errStatus)) {
        return false;
      }
      return refetchInterval;
    },
    refetchIntervalInBackground: false,
    staleTime: 2000,
  });
};

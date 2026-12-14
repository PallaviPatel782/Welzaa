import { useQuery } from '@tanstack/react-query';
import { aiChatService } from '../../services/aiChatService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import { ApiResponse } from '../../types/api/apiTypes';
import { AiChatSessionsResponseData } from '../../types/api/aiChatTypes';

export const useAiChatSessionsQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<AiChatSessionsResponseData>>({
    queryKey: queryKeys.aiChat.sessions(),
    queryFn: aiChatService.getSessions,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 15 * 1000,
    refetchOnMount: 'always',
  });
};

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { aiChatService } from '../../services/aiChatService';
import { queryKeys } from '../queries/queryKeys';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import {
  CreateAiChatSessionRequest,
  CreateAiChatSessionResponseData,
  DeleteAiChatSessionResponseData,
  SendAiChatMessageRequest,
  SendAiChatMessageResponseData,
} from '../../types/api/aiChatTypes';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useCreateAiChatSessionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<CreateAiChatSessionResponseData>,
    NormalizedApiError,
    CreateAiChatSessionRequest
  >({
    mutationFn: (payload) => aiChatService.createSession(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.aiChat.sessions() });
    },
    onError: handleMutationError,
  });
};

export const useSendAiChatMessageMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<SendAiChatMessageResponseData>,
    NormalizedApiError,
    { sessionId: string; payload: SendAiChatMessageRequest }
  >({
    mutationFn: ({ sessionId, payload }) =>
      aiChatService.sendMessage(sessionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.aiChat.sessions() });
    },
    onError: handleMutationError,
  });
};

export const useDeleteAiChatSessionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<DeleteAiChatSessionResponseData>,
    NormalizedApiError,
    string
  >({
    mutationFn: (sessionId) => aiChatService.deleteSession(sessionId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.aiChat.sessions() });
      handleMutationSuccess(data, 'Conversation deleted.');
    },
    onError: handleMutationError,
  });
};

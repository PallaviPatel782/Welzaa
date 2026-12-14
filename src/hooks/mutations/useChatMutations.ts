import { useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../../services/chatService';
import { queryKeys } from '../queries/queryKeys';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import {
  ChatAttachmentFile,
  ChatMessageItem,
  SendChatMessagePayload,
  UploadChatAttachmentData,
} from '../../types/api/chatTypes';
import { handleMutationError } from '../../utils/error';

export const useSendChatMessageMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<ChatMessageItem>,
    NormalizedApiError,
    SendChatMessagePayload
  >({
    mutationFn: (payload: SendChatMessagePayload) =>
      chatService.sendMessage(payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.chat.all, 'history', variables.bookingId],
      });
    },
    onError: handleMutationError,
  });
};

export const useUploadChatAttachmentMutation = () => {
  return useMutation<
    ApiResponse<UploadChatAttachmentData>,
    NormalizedApiError,
    { bookingId: string; file: ChatAttachmentFile }
  >({
    mutationFn: ({ bookingId, file }) =>
      chatService.uploadAttachment(bookingId, file),
    onError: handleMutationError,
  });
};

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../../services/notificationService';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { queryKeys } from '../queries/queryKeys';
import { handleMutationError } from '../../utils/error';

export const useMarkNotificationReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<any>, NormalizedApiError, string>({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
    onError: handleMutationError,
  });
};

export const useMarkAllNotificationsReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<any>, NormalizedApiError, void>({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
    onError: handleMutationError,
  });
};

export const useDeleteNotificationMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<any>, NormalizedApiError, string>({
    mutationFn: notificationService.deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
    onError: handleMutationError,
  });
};

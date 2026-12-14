import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { notificationService } from '../../services/notificationService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import {
  NotificationsResponseData,
  UnreadCountData,
} from '../../types/api/notificationTypes';
import { ApiResponse } from '../../types/api/apiTypes';

export const useNotificationsQuery = (unreadOnly = false, enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useInfiniteQuery<ApiResponse<NotificationsResponseData>>({
    queryKey: queryKeys.notifications.list({ unreadOnly }),
    queryFn: ({ pageParam = 1 }) =>
      notificationService.getNotifications({
        page: pageParam as number,
        limit: 20,
        unreadOnly,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const data = lastPage.data;
      if (!data) return undefined;
      if (data.hasMore === false) return undefined;
      if (data.notifications.length < (data.limit || 20)) return undefined;
      return (data.page || 1) + 1;
    },
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 15 * 1000,
    refetchOnMount: 'always',
  });
};

export const useNotificationUnreadCountQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<UnreadCountData>>({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: notificationService.getUnreadCount,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 15 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: 'always',
    retry: false,
  });
};


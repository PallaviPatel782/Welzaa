import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  NotificationItem,
  NotificationsResponseData,
  UnreadCountData,
} from '../types/api/notificationTypes';

const executeWithFallback = async <T>(
  method: 'get' | 'patch' | 'delete',
  pathSuffix: string,
  data?: any,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/notifications${pathSuffix}`;
  const fallbackUrl = `/customer/notifications${pathSuffix}`;

  try {
    if (method === 'get') {
      return await apiClient.get<T>(primaryUrl, config);
    } else if (method === 'patch') {
      return await apiClient.patch<T>(primaryUrl, data, config);
    } else {
      return await apiClient.delete<T>(primaryUrl, config);
    }
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.statusCode === 404) {
      console.log(`[notificationService] 404 on ${primaryUrl}, trying fallback ${fallbackUrl}...`);
      if (method === 'get') {
        return await apiClient.get<T>(fallbackUrl, config);
      } else if (method === 'patch') {
        return await apiClient.patch<T>(fallbackUrl, data, config);
      } else {
        return await apiClient.delete<T>(fallbackUrl, config);
      }
    }
    throw err;
  }
};

export const notificationService = {
  getNotifications: async (params?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }): Promise<ApiResponse<NotificationsResponseData>> => {
    const queryParams: Record<string, any> = {
      page: params?.page || 1,
      limit: params?.limit || 20,
    };
    if (params?.unreadOnly) {
      queryParams.unreadOnly = true;
    }

    const res = await executeWithFallback<ApiResponse<any>>('get', '', null, {
      params: queryParams,
    });
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    const list: NotificationItem[] = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.notifications)
      ? rawData.notifications
      : [];

    return {
      ...res.data,
      data: {
        notifications: list,
        unreadCount:
          typeof rawData?.unreadCount === 'number'
            ? rawData.unreadCount
            : list.filter((n) => !n.isRead).length,
        total: rawData?.total || list.length,
        page: rawData?.page || params?.page || 1,
        limit: rawData?.limit || params?.limit || 20,
        hasMore:
          rawData?.hasMore !== undefined
            ? rawData.hasMore
            : list.length >= (params?.limit || 20),
      },
    };
  },

  getUnreadCount: async (): Promise<ApiResponse<UnreadCountData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '/unread-count');
    const rawData = res.data?.data !== undefined ? res.data.data : res.data;

    return {
      ...res.data,
      data: {
        unreadCount:
          typeof rawData?.unreadCount === 'number'
            ? rawData.unreadCount
            : typeof rawData === 'number'
            ? rawData
            : 0,
      },
    };
  },

  markAsRead: async (id: string): Promise<ApiResponse<any>> => {
    const res = await executeWithFallback<ApiResponse<any>>('patch', `/${id}/read`);
    return res.data;
  },

  markAllAsRead: async (): Promise<ApiResponse<any>> => {
    const res = await executeWithFallback<ApiResponse<any>>('patch', '/read-all');
    return res.data;
  },

  deleteNotification: async (id: string): Promise<ApiResponse<any>> => {
    const res = await executeWithFallback<ApiResponse<any>>('delete', `/${id}`);
    return res.data;
  },
};


export type NotificationType =
  | 'wallet'
  | 'referral'
  | 'offer'
  | 'session_reminder'
  | 'session_completed'
  | 'new_article'
  | 'journal'
  | 'app_update'
  | 'general'
  | string;

export type NotificationGroup = 'today' | 'yesterday' | 'earlier' | string;

export interface NotificationItem {
  id: string;
  _id?: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: {
    screen?: string;
    [key: string]: any;
  } | null;
  isRead: boolean;
  group: NotificationGroup;
  createdAt: string;
}

export interface NotificationsResponseData {
  notifications: NotificationItem[];
  unreadCount: number;
  total?: number;
  page: number;
  limit: number;
  hasMore?: boolean;
}

export interface UnreadCountData {
  unreadCount: number;
}


export * from './expert';
export * from './session';
export * from './api/profileTypes';
export * from './api/moodTypes';
export * from './api/journalTypes';
export * from './api/wellnessTypes';
export * from './api/faqTypes';
export * from './api/publicPageTypes';
export * from './api/sosTypes';
export * from './api/feedbackTypes';
export * from './api/couponTypes';
export * from './api/walletTypes';
export * from './api/notificationTypes';
export * from './api/referralTypes';
export * from './api/bannerTypes';
export * from './api/accountDeletionTypes';
export * from './api/expertTypes';
export * from './api/bookingTypes';
export * from './api/chatTypes';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
}

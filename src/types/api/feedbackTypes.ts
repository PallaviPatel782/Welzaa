export type FeedbackCategory =
  | 'general'
  | 'suggestion'
  | 'bug'
  | 'expert'
  | 'payment'
  | 'other'
  | string;

export interface FeedbackCategoriesData {
  categories: FeedbackCategory[];
}

export interface SendFeedbackPayload {
  message: string;
  rating?: number;
  category?: FeedbackCategory;
}

export interface SendFeedbackResponseData {
  id?: string;
  message?: string;
  rating?: number;
  category?: string;
  createdAt?: string;
}


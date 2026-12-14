export interface WellnessArticleItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  coverImage?: string | null;
  readTimeMins?: number;
  publishedAt: string;
  content?: string;
  intro?: string;
  sections?: Array<{
    number?: string | number;
    title: string;
    content: string;
  }>;
}

export interface WellnessArticlesParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
}

export interface WellnessArticlesResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  totalPages: number;
  data: WellnessArticleItem[];
}

export interface WellnessCategoriesResponse {
  success: boolean;
  data: string[];
}

export interface DailyQuoteData {
  id: string;
  text: string;
  author?: string | null;
}

export interface DailyQuoteResponse {
  success: boolean;
  data: DailyQuoteData;
}

export interface WellnessArticleDetailResponse {
  success: boolean;
  data: WellnessArticleItem;
}

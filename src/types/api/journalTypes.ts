import { ApiResponse } from './apiTypes';

export interface CreateJournalPayload {
  title: string;
  content: string;
  mood: string;
  tags: string[];
}

export interface UpdateJournalPayload {
  title: string;
  content: string;
  mood: string;
  tags: string[];
}

export interface JournalItem {
  id: string;
  title: string;
  preview?: string;
  content?: string;
  mood: string;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface JournalListResponseData {
  count?: number;
  total?: number;
  page?: number;
  totalPages?: number;
  data: JournalItem[];
}

export interface JournalListResponse {
  success: boolean;
  message?: string;
  msg?: string;
  count?: number;
  total?: number;
  page?: number;
  totalPages?: number;
  data: JournalItem[];
}

export interface JournalDetailData {
  id: string;
  title: string;
  content: string;
  mood: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type JournalDetailResponse = ApiResponse<JournalDetailData>;
export type JournalTagsResponse = ApiResponse<string[]>;
export type CreateJournalResponse = ApiResponse<JournalDetailData>;
export type UpdateJournalResponse = ApiResponse<JournalDetailData>;
export type DeleteJournalResponse = ApiResponse<any>;

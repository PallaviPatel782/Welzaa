export interface FaqItem {
  id?: string;
  _id?: string;
  question: string;
  answer: string;
}

export interface FaqsResponse {
  success: boolean;
  count: number;
  data: FaqItem[];
}

import { ApiResponse } from './apiTypes';

export type ExpertMode = 'online' | 'offline' | 'both';
export type ExpertTypeParam = 'welzaa' | 'marketplace';
export type ExpertSortOption =
  | 'rating'
  | 'price_low'
  | 'price_high'
  | 'experience';

export interface ExpertSubCategoryItem {
  id?: string;
  _id?: string;
  name?: string;
  label: string;
  value?: string;
}

export interface ExpertCategoryItem {
  id?: string;
  _id?: string;
  name?: string;
  label: string;
  value?: string;
  subCategories?: (ExpertSubCategoryItem | string)[];
}

export interface ExpertNextAvailable {
  date: string;
  startTime: string;
  durationMinutes: number;
}

export interface ExpertQualification {
  degree: string;
  institute: string;
  year?: number;
}

export interface ExpertLocation {
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ExpertListItem {
  id: string;
  name: string;
  profileImage: string | null;
  professionalTitle: string;
  expertType: ExpertTypeParam;
  experienceYears: number;
  languages: string[];
  specialities: string[];
  offersOnline: boolean;
  offersOffline: boolean;
  isOnline: boolean;
  rating: number;
  totalReviews: number;
  price15Min: number;
  price30Min?: number;
  price45Min: number;
  durations: number[];
  gender?: string;
  numberOfSessions?: number;
  city: string;
  nextAvailable: ExpertNextAvailable | null;
}

export interface ExpertDetailItem extends ExpertListItem {
  about?: string;
  introduction?: string;
  categories?: ExpertCategoryItem[];
  communicationChannels?: Array<'video' | 'audio' | 'chat' | 'in_person' | string>;
  durationOptions?: Array<number | { minutes?: number; duration?: number; price?: number }>;
  availableToday?: boolean;
  qualifications?: ExpertQualification[];
  locations?: ExpertLocation[];
}

export interface ExpertListQueryParams {
  search?: string;
  specialization?: string;
  language?: string;
  mode?: ExpertMode;
  expertType?: ExpertTypeParam;
  duration?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  category?: string;
  subCategory?: string;
  sort?: ExpertSortOption;
  page?: number;
  limit?: number;
}

export interface ExpertListResponse extends ApiResponse<ExpertListItem[]> {
  count?: number;
  total?: number;
  page?: number;
  totalPages?: number;
}

export interface ExpertFiltersPriceRange {
  min15: number;
  max15: number;
  min45: number;
  max45: number;
}

export interface ExpertFiltersData {
  languages: string[];
  specialities?: string[];
  modes: ExpertMode[];
  expertTypes?: ExpertTypeParam[];
  durations?: number[];
  ratings?: number[];
  price: ExpertFiltersPriceRange;
  sorts?: ExpertSortOption[];
  categories?: ExpertCategoryItem[];
}

export interface ExpertReviewItem {
  id?: string;
  rating: number;
  comment: string;
  name: string;
  createdAt: string;
}

export interface ExpertReviewsResponse extends ApiResponse<ExpertReviewItem[]> {
  count?: number;
  total?: number;
  rating?: number;
  totalReviews?: number;
  page?: number;
  totalPages?: number;
}

export interface SlotCalendarDay {
  date: string;
  isOff: boolean;
  slotCount: number;
  hasSlots: boolean;
}

export interface SlotCalendarData {
  duration: number;
  price: number;
  days: SlotCalendarDay[];
}

export interface TimeSlotItem {
  slotId: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export interface AvailableSlotsData {
  date: string;
  duration: number;
  price: number;
  isOff: boolean;
  total: number;
  fastest: TimeSlotItem | null;
  morning: TimeSlotItem[];
  afternoon: TimeSlotItem[];
  evening: TimeSlotItem[];
}


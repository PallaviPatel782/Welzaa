import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  AvailableSlotsData,
  ExpertCategoryItem,
  ExpertDetailItem,
  ExpertFiltersData,
  ExpertListItem,
  ExpertListQueryParams,
  ExpertListResponse,
  ExpertNextAvailable,
  ExpertReviewsResponse,
  SlotCalendarData,
} from '../types/api/expertTypes';
import { ExpertData } from '../types/expert';
import { resolveRemoteImageUrl } from '../utils/formatters';
import { throwApiErrorIfFailed } from '../utils/error';

const getTodayIsoDate = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getTomorrowIsoDate = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const d = String(tomorrow.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatNextAvailableLabel = (
  nextAvailable: ExpertNextAvailable | null | undefined,
): string => {
  if (!nextAvailable || !nextAvailable.date) {
    return 'No slots in next 7 days';
  }
  const today = getTodayIsoDate();
  const tomorrow = getTomorrowIsoDate();
  let dateLabel = nextAvailable.date;

  if (nextAvailable.date === today) {
    dateLabel = 'Today';
  } else if (nextAvailable.date === tomorrow) {
    dateLabel = 'Tomorrow';
  } else {
    const parsed = new Date(`${nextAvailable.date}T00:00:00`);
    if (!isNaN(parsed.getTime())) {
      dateLabel = parsed.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
      });
    }
  }

  return nextAvailable.startTime
    ? `${dateLabel}, ${nextAvailable.startTime}`
    : dateLabel;
};

const normalizeExpertItem = <T extends ExpertListItem>(item: T): T => ({
  ...item,
  profileImage: resolveRemoteImageUrl(item.profileImage),
  languages: Array.isArray(item.languages) ? item.languages : [],
  specialities: Array.isArray(item.specialities) ? item.specialities : [],
  durations: Array.isArray(item.durations) && item.durations.length > 0 ? item.durations : [15, 45],
});

export const mapApiExpertToUiExpert = (
  item: ExpertListItem | ExpertDetailItem,
  duration = 15,
): ExpertData => {
  const normalized = normalizeExpertItem(item);
  const modeParts: string[] = [];
  if (normalized.offersOnline) modeParts.push('Online');
  if (normalized.offersOffline) modeParts.push('Offline');
  const modeLabel = modeParts.length > 0 ? modeParts.join(' / ') : 'Online';

  const activeDuration =
    normalized.durations.includes(duration)
      ? duration
      : normalized.durations[0] || 15;
  const price =
    activeDuration === 45
      ? Number(normalized.price45Min ?? normalized.price15Min ?? 0)
      : activeDuration === 30
      ? Number((normalized as any).price30Min ?? normalized.price15Min ?? normalized.price45Min ?? 0)
      : Number(normalized.price15Min ?? normalized.price45Min ?? 0);

  const detailItem = normalized as ExpertDetailItem;

  return {
    id: normalized.id,
    name: normalized.name,
    title: normalized.professionalTitle || '',
    professionalTitle: normalized.professionalTitle,
    profileImage: normalized.profileImage,
    categoryTag: normalized.specialities[0] || normalized.professionalTitle || '',
    mode: modeLabel,
    isAvailableToday: Boolean(
      normalized.isOnline || normalized.nextAvailable?.date === getTodayIsoDate(),
    ),
    isOnline: Boolean(normalized.isOnline),
    offersOnline: Boolean(normalized.offersOnline),
    offersOffline: Boolean(normalized.offersOffline),
    experienceYears: Number(normalized.experienceYears || 0),
    rating: Number(normalized.rating || 0),
    reviewCount: Number(normalized.totalReviews || 0),
    totalReviews: Number(normalized.totalReviews || 0),
    price,
    price15Min: Number(normalized.price15Min ?? 0),
    price30Min: Number((normalized as any).price30Min ?? (detailItem as any).price30Min ?? 0),
    price45Min: Number(normalized.price45Min ?? 0),
    gender: (detailItem as any).gender || (normalized as any).gender || undefined,
    numberOfSessions: Number((detailItem as any).numberOfSessions ?? (normalized as any).numberOfSessions ?? 0),
    durations: normalized.durations,
    durationOptions: Array.isArray((detailItem as any).durationOptions) && (detailItem as any).durationOptions.length > 0
      ? (detailItem as any).durationOptions.map((opt: any) => ({
          minutes: Number(opt?.minutes ?? opt?.duration ?? 15),
          duration: Number(opt?.minutes ?? opt?.duration ?? 15),
          price: Number(opt?.price ?? 0),
        }))
      : normalized.durations.map((d) => ({
          minutes: d,
          duration: d,
          price: d === 45 ? normalized.price45Min : d === 30 ? (normalized as any).price30Min : normalized.price15Min,
        })),
    city: normalized.city,
    type: normalized.expertType || 'marketplace',
    about: (detailItem as any).about || detailItem.introduction || '',
    aboutMe: (detailItem as any).about || detailItem.introduction || '',
    introduction: detailItem.introduction || (detailItem as any).about || '',
    categories: Array.isArray((detailItem as any).categories) ? (detailItem as any).categories : [],
    communicationChannels: Array.isArray((detailItem as any).communicationChannels)
      ? (detailItem as any).communicationChannels
      : (normalized.offersOnline ? ['video', 'audio', 'chat'] : []),
    availableToday: Boolean(
      (normalized as any).availableToday ?? (normalized.isOnline || normalized.nextAvailable?.date === getTodayIsoDate())
    ),
    specialties: (() => {
      const subCats: string[] = [];
      if (Array.isArray((detailItem as any).categories)) {
        (detailItem as any).categories.forEach((cat: any) => {
          if (Array.isArray(cat?.subCategories)) {
            cat.subCategories.forEach((sub: any) => {
              const label = typeof sub === 'string' ? sub : sub?.name || sub?.label;
              if (label && !subCats.includes(label)) subCats.push(label);
            });
          }
        });
      }
      const combined = Array.from(new Set([...normalized.specialities, ...subCats]));
      return combined.map((label) => ({ label }));
    })(),
    specialities: (() => {
      const subCats: string[] = [];
      if (Array.isArray((detailItem as any).categories)) {
        (detailItem as any).categories.forEach((cat: any) => {
          if (Array.isArray(cat?.subCategories)) {
            cat.subCategories.forEach((sub: any) => {
              const label = typeof sub === 'string' ? sub : sub?.name || sub?.label;
              if (label && !subCats.includes(label)) subCats.push(label);
            });
          }
        });
      }
      return Array.from(new Set([...normalized.specialities, ...subCats]));
    })(),
    consultationModes: modeLabel,
    languages: normalized.languages,
    qualifications: Array.isArray(detailItem.qualifications)
      ? detailItem.qualifications
      : [],
    locations: Array.isArray(detailItem.locations) ? detailItem.locations : [],
    nextAvailable: normalized.nextAvailable,
    nextSlot: normalized.nextAvailable
      ? formatNextAvailableLabel(normalized.nextAvailable)
      : 'No upcoming slots',
    sessionDuration: `for ${activeDuration} mins consultation`,
  };
};

const cleanQueryParams = (
  params?: ExpertListQueryParams,
): Record<string, string | number> => {
  const cleaned: Record<string, string | number> = {};
  if (!params) return cleaned;

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

export const expertService = {
  getExperts: async (
    params?: ExpertListQueryParams,
  ): Promise<ExpertListResponse> => {
    const res = await apiClient.get<ExpertListResponse>(
      '/api/v1/customer/experts',
      {
        params: cleanQueryParams(params),
      },
    );
    throwApiErrorIfFailed(res.data);

    const list = Array.isArray(res.data?.data)
      ? res.data.data.map(normalizeExpertItem)
      : [];
    const limit = Number(params?.limit ?? 10);
    const total = Number(res.data?.total ?? list.length);
    const totalPages =
      res.data?.totalPages !== undefined
        ? Number(res.data.totalPages)
        : Math.max(1, Math.ceil(total / Math.max(1, limit)));

    return {
      ...res.data,
      count: Number(res.data?.count ?? list.length),
      total,
      page: Number(res.data?.page ?? params?.page ?? 1),
      totalPages,
      data: list,
    };
  },

  getCategories: async (): Promise<ApiResponse<ExpertCategoryItem[]>> => {
    const res = await apiClient.get<ApiResponse<ExpertCategoryItem[]>>(
      '/api/v1/customer/experts/categories',
    );
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  getExpertFilters: async (): Promise<ApiResponse<ExpertFiltersData>> => {
    const res = await apiClient.get<ApiResponse<ExpertFiltersData>>(
      '/api/v1/customer/experts/filters',
    );
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  getExpertById: async (id: string): Promise<ApiResponse<ExpertDetailItem>> => {
    const res = await apiClient.get<ApiResponse<ExpertDetailItem>>(
      `/api/v1/customer/experts/${id}`,
    );
    throwApiErrorIfFailed(res.data);
    return {
      ...res.data,
      data: res.data.data
        ? (normalizeExpertItem(res.data.data) as ExpertDetailItem)
        : undefined,
    };
  },

  getExpertReviews: async (
    id: string,
    page = 1,
    limit = 10,
  ): Promise<ExpertReviewsResponse> => {
    const res = await apiClient.get<ExpertReviewsResponse>(
      `/api/v1/customer/experts/${id}/reviews`,
      {
        params: { page, limit },
      },
    );
    throwApiErrorIfFailed(res.data);
    const list = Array.isArray(res.data?.data) ? res.data.data : [];
    const totalReviews = Number(res.data?.totalReviews ?? res.data?.total ?? list.length);
    const totalPages =
      res.data?.totalPages !== undefined
        ? Number(res.data.totalPages)
        : Math.max(1, Math.ceil(totalReviews / Math.max(1, limit)));

    return {
      ...res.data,
      rating: Number(res.data?.rating ?? 0),
      totalReviews,
      page: Number(res.data?.page ?? page),
      totalPages,
      data: list,
    };
  },

  getSlotCalendar: async (
    id: string,
    duration = 15,
    days = 14,
  ): Promise<ApiResponse<SlotCalendarData>> => {
    const res = await apiClient.get<ApiResponse<SlotCalendarData>>(
      `/api/v1/customer/experts/${id}/slot-calendar`,
      {
        params: { duration, days },
      },
    );
    throwApiErrorIfFailed(res.data);
    const data = res.data?.data;
    return {
      ...res.data,
      data: {
        duration: Number(data?.duration ?? duration),
        price: Number(data?.price ?? 0),
        days: Array.isArray(data?.days) ? data.days : [],
      },
    };
  },

  getAvailableSlots: async (
    id: string,
    date: string,
    duration = 15,
  ): Promise<ApiResponse<AvailableSlotsData>> => {
    const res = await apiClient.get<ApiResponse<AvailableSlotsData>>(
      `/api/v1/customer/experts/${id}/slots`,
      {
        params: { date, duration },
      },
    );
    throwApiErrorIfFailed(res.data);
    const data = res.data?.data;
    return {
      ...res.data,
      data: {
        date: data?.date || date,
        duration: Number(data?.duration ?? duration),
        price: Number(data?.price ?? 0),
        isOff: Boolean(data?.isOff),
        total: Number(data?.total ?? 0),
        fastest: data?.fastest ?? null,
        morning: Array.isArray(data?.morning) ? data.morning : [],
        afternoon: Array.isArray(data?.afternoon) ? data.afternoon : [],
        evening: Array.isArray(data?.evening) ? data.evening : [],
      },
    };
  },
};

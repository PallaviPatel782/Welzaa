import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import { throwApiErrorIfFailed } from '../utils/error';
import {
  BookingQuoteRequest,
  BookingQuoteData,
  BookingPaymentOrderRequest,
  BookingPaymentOrderData,
  ScheduleBookingRequest,
  InstantBookingRequest,
  InstantBookingData,
  BookingTab,
  BookingItem,
  BookingListResponseData,
  CancelBookingRequest,
  RescheduleBookingRequest,
  JoinBookingData,
  SubmitReviewRequest,
  InvoiceData,
  QuestionSetData,
  SaveAnswersRequest,
  SavedAnswersResponseData,
} from '../types/api/bookingTypes';
import {
  OrgInstantBookingRequest,
  OrgScheduleBookingRequest,
} from '../types/api/orgCreditTypes';
import { resolveCategoryLabel } from '../utils/categoryHelper';

const BASE_URL = '/api/v1/customer/bookings';

const postRequest = async <TRes, TPayload = unknown>(
  url: string,
  payload?: TPayload,
): Promise<ApiResponse<TRes>> => {
  const res =
    payload !== undefined
      ? await apiClient.post<ApiResponse<TRes>>(url, payload)
      : await apiClient.post<ApiResponse<TRes>>(url);
  throwApiErrorIfFailed(res.data);
  return res.data;
};

const getRequest = async <TRes>(
  url: string,
  params?: Record<string, any>,
): Promise<ApiResponse<TRes>> => {
  const res = await apiClient.get<ApiResponse<TRes>>(
    url,
    params ? { params } : undefined,
  );
  throwApiErrorIfFailed(res.data);
  return res.data;
};

const putRequest = async <TRes, TPayload = unknown>(
  url: string,
  payload: TPayload,
): Promise<ApiResponse<TRes>> => {
  const res = await apiClient.put<ApiResponse<TRes>>(url, payload);
  throwApiErrorIfFailed(res.data);
  return res.data;
};

const omitEmptyFields = <T extends Record<string, any>>(
  payload: T,
  optionalKeys: string[],
): Record<string, any> => {
  const cleanPayload: Record<string, any> = { ...payload };
  for (const key of optionalKeys) {
    if (!cleanPayload[key]) {
      delete cleanPayload[key];
    }
  }
  return cleanPayload;
};

export const bookingService = {
  getQuote: (payload: BookingQuoteRequest) =>
    postRequest<BookingQuoteData, BookingQuoteRequest>(
      `${BASE_URL}/quote`,
      payload,
    ),

  createPaymentOrder: (payload: BookingPaymentOrderRequest) =>
    postRequest<BookingPaymentOrderData, BookingPaymentOrderRequest>(
      `${BASE_URL}/payment-order`,
      payload,
    ),

  createScheduleBooking: (payload: ScheduleBookingRequest) =>
    postRequest<BookingItem, ScheduleBookingRequest>(
      `${BASE_URL}/schedule`,
      payload,
    ),

  createInstantBooking: (payload: InstantBookingRequest) => {
    const cleanPayload = omitEmptyFields(payload, ['expertId']);
    delete cleanPayload.categoryId;
    return postRequest<InstantBookingData, InstantBookingRequest>(
      `${BASE_URL}/instant`,
      cleanPayload as InstantBookingRequest,
    );
  },

  createOrgScheduleBooking: (payload: OrgScheduleBookingRequest) =>
    postRequest<BookingItem, Record<string, any>>(
      `${BASE_URL}/org/schedule`,
      omitEmptyFields(payload, ['categoryName']),
    ),

  createOrgInstantBooking: (payload: OrgInstantBookingRequest) =>
    postRequest<InstantBookingData, Record<string, any>>(
      `${BASE_URL}/org/instant`,
      omitEmptyFields(payload, ['expertId', 'subCategory', 'categoryName']),
    ),

  getSessionList: (tab: BookingTab = 'upcoming', page = 1, limit = 20) =>
    getRequest<BookingListResponseData>(BASE_URL, { tab, page, limit }),

  getSessionDetail: (id: string) =>
    getRequest<BookingItem>(`${BASE_URL}/${id}`),

  cancelSession: (id: string, payload: CancelBookingRequest) =>
    postRequest<{ message?: string; refundAmount?: number; [key: string]: any }, CancelBookingRequest>(
      `${BASE_URL}/${id}/cancel`,
      payload,
    ),

  rescheduleSession: (id: string, payload: RescheduleBookingRequest) =>
    postRequest<BookingItem, RescheduleBookingRequest>(
      `${BASE_URL}/${id}/reschedule`,
      payload,
    ),

  joinSession: (id: string) =>
    postRequest<JoinBookingData>(`${BASE_URL}/${id}/join`),

  exitSession: (id: string) =>
    postRequest<{ message?: string }>(`${BASE_URL}/${id}/exit`),

  endSession: (id: string) =>
    postRequest<{ message?: string }>(`${BASE_URL}/${id}/end`),

  submitReview: (id: string, payload: SubmitReviewRequest) =>
    postRequest<{ message?: string }, SubmitReviewRequest>(
      `${BASE_URL}/${id}/review`,
      payload,
    ),

  getInvoice: (id: string) =>
    getRequest<InvoiceData>(`${BASE_URL}/${id}/invoice`),

  getBookingQuestions: async (
    params?: string | { bookingId?: string; categoryId?: string; category?: string },
  ): Promise<ApiResponse<QuestionSetData | null>> => {
    let queryParams: Record<string, string> | undefined;
    if (typeof params === 'string') {
      const trimmed = params.trim();
      queryParams = /^[0-9a-fA-F]{24}$/.test(trimmed)
        ? { categoryId: trimmed }
        : { category: resolveCategoryLabel(trimmed) };
    } else if (params && typeof params === 'object') {
      queryParams = {};
      if (params.bookingId) queryParams.bookingId = params.bookingId;
      if (params.categoryId) queryParams.categoryId = params.categoryId;
      if (params.category) queryParams.category = resolveCategoryLabel(params.category);
    }

    try {
      return await getRequest<QuestionSetData | null>(
        `${BASE_URL}/questions`,
        queryParams,
      );
    } catch (err: any) {
      if (err?.response?.status === 404 || err?.status === 404) {
        return { success: true, data: null, message: 'No questions configured' };
      }
      throw err;
    }
  },

  saveBookingAnswers: (id: string, payload: SaveAnswersRequest) =>
    putRequest<{ message?: string }, SaveAnswersRequest>(
      `${BASE_URL}/${id}/answers`,
      payload,
    ),

  getBookingAnswers: (id: string) =>
    getRequest<SavedAnswersResponseData>(`${BASE_URL}/${id}/answers`),
};

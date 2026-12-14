import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { queryKeys } from '../queries/queryKeys';
import {
  InstantBookingRequest,
  InstantBookingData,
  ScheduleBookingRequest,
  BookingItem,
  CancelBookingRequest,
  RescheduleBookingRequest,
  JoinBookingData,
  SubmitReviewRequest,
  SaveAnswersRequest,
  BookingPaymentOrderRequest,
  BookingPaymentOrderData,
} from '../../types/api/bookingTypes';
import {
  OrgInstantBookingRequest,
  OrgScheduleBookingRequest,
} from '../../types/api/orgCreditTypes';
import { ApiResponse } from '../../types/api/apiTypes';
import { handleMutationSuccess, handleMutationError } from '../../utils/error';

const invalidateBookingQueries = (
  queryClient: QueryClient,
  options: {
    detailId?: string;
    includeWallet?: boolean;
    includeOrgCredits?: boolean;
  } = {},
) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.home.all });
  if (options.detailId) {
    queryClient.invalidateQueries({
      queryKey: queryKeys.sessions.detail(options.detailId),
    });
  }
  if (options.includeWallet) {
    queryClient.invalidateQueries({ queryKey: queryKeys.wallet.balance() });
  }
  if (options.includeOrgCredits) {
    queryClient.invalidateQueries({ queryKey: queryKeys.orgCredits.all });
  }
};

export const useCreateBookingPaymentOrderMutation = () => {
  return useMutation<
    ApiResponse<BookingPaymentOrderData>,
    unknown,
    BookingPaymentOrderRequest
  >({
    mutationFn: (payload) => bookingService.createPaymentOrder(payload),
    onError: handleMutationError,
  });
};

export const useCreateInstantBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<InstantBookingData>,
    unknown,
    InstantBookingRequest
  >({
    mutationFn: (payload) => bookingService.createInstantBooking(payload),
    onSuccess: (data) => {
      invalidateBookingQueries(queryClient, { includeWallet: true });
      handleMutationSuccess(data, 'Instant session matching initiated!');
    },
    onError: handleMutationError,
  });
};

export const useCreateScheduleBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<BookingItem>, unknown, ScheduleBookingRequest>({
    mutationFn: (payload) => bookingService.createScheduleBooking(payload),
    onSuccess: (data) => {
      invalidateBookingQueries(queryClient, { includeWallet: true });
      handleMutationSuccess(data, 'Booking scheduled successfully!');
    },
    onError: handleMutationError,
  });
};

export const useCreateOrgInstantBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<InstantBookingData>,
    unknown,
    OrgInstantBookingRequest
  >({
    mutationFn: (payload) => bookingService.createOrgInstantBooking(payload),
    onSuccess: (data) => {
      invalidateBookingQueries(queryClient, { includeOrgCredits: true });
      handleMutationSuccess(data, 'Instant session matching initiated!');
    },
    onError: handleMutationError,
  });
};

export const useCreateOrgScheduleBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<BookingItem>, unknown, OrgScheduleBookingRequest>({
    mutationFn: (payload) => bookingService.createOrgScheduleBooking(payload),
    onSuccess: (data) => {
      invalidateBookingQueries(queryClient, { includeOrgCredits: true });
      handleMutationSuccess(data, 'Booking scheduled using organization credit!');
    },
    onError: handleMutationError,
  });
};

export const useCancelBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<{ message?: string; refundAmount?: number }>,
    unknown,
    { id: string; payload: CancelBookingRequest }
  >({
    mutationFn: ({ id, payload }) => bookingService.cancelSession(id, payload),
    onSuccess: (data, variables) => {
      invalidateBookingQueries(queryClient, {
        detailId: variables.id,
        includeWallet: true,
        includeOrgCredits: true,
      });
      handleMutationSuccess(data, 'Session cancelled successfully.');
    },
    onError: handleMutationError,
  });
};

export const useRescheduleBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<BookingItem>,
    unknown,
    { id: string; payload: RescheduleBookingRequest }
  >({
    mutationFn: ({ id, payload }) =>
      bookingService.rescheduleSession(id, payload),
    onSuccess: (data, variables) => {
      invalidateBookingQueries(queryClient, { detailId: variables.id });
      handleMutationSuccess(data, 'Session rescheduled successfully!');
    },
    onError: handleMutationError,
  });
};

export const useJoinBookingMutation = () => {
  return useMutation<ApiResponse<JoinBookingData>, unknown, string>({
    mutationFn: (id) => bookingService.joinSession(id),
    onError: handleMutationError,
  });
};

export const useExitSessionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<{ message?: string }>, unknown, string>({
    mutationFn: (id) => bookingService.exitSession(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.home.all });
    },
    onError: handleMutationError,
  });
};

export const useEndSessionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<{ message?: string }>, unknown, string>({
    mutationFn: (id) => bookingService.endSession(id),
    onSuccess: (data, id) => {
      invalidateBookingQueries(queryClient, {
        detailId: id,
        includeOrgCredits: true,
      });
      handleMutationSuccess(data, 'Session ended.');
    },
    onError: handleMutationError,
  });
};

export const useSubmitReviewMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<{ message?: string }>,
    unknown,
    { id: string; payload: SubmitReviewRequest }
  >({
    mutationFn: ({ id, payload }) => bookingService.submitReview(id, payload),
    onSuccess: (data, variables) => {
      invalidateBookingQueries(queryClient, { detailId: variables.id });
      handleMutationSuccess(data, 'Thank you! Your review has been submitted.');
    },
    onError: handleMutationError,
  });
};

export const useSaveBookingAnswersMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<{ message?: string }>,
    unknown,
    { id: string; payload: SaveAnswersRequest }
  >({
    mutationFn: ({ id, payload }) =>
      bookingService.saveBookingAnswers(id, payload),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.sessions.answers(variables.id),
      });
      handleMutationSuccess(data, 'Answers saved successfully!');
    },
    onError: handleMutationError,
  });
};

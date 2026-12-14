import { useMutation, useQueryClient } from '@tanstack/react-query';
import { accountDeletionService } from '../../services/accountDeletionService';
import {
  ClearAccountDataPayload,
  ConfirmAccountDeletionPayload,
  ConfirmAccountDeletionResponseData,
  SendDeletionOtpResponseData,
} from '../../types/api/accountDeletionTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { queryKeys } from '../queries/queryKeys';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useClearAccountDataMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<any>, NormalizedApiError, ClearAccountDataPayload | undefined>({
    mutationFn: (payload) => accountDeletionService.clearData(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accountDeletion.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.mood.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.journal.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      handleMutationSuccess(data, 'Personal data cleared successfully.');
    },
    onError: handleMutationError,
  });
};

export const useSendDeletionOtpMutation = () => {
  return useMutation<ApiResponse<SendDeletionOtpResponseData>, NormalizedApiError, void>({
    mutationFn: () => accountDeletionService.sendOtp(),
    onSuccess: (data) => {
      handleMutationSuccess(data, 'Verification OTP sent to your registered email/phone.');
    },
    onError: handleMutationError,
  });
};

export const useConfirmAccountDeletionMutation = () => {
  return useMutation<
    ApiResponse<ConfirmAccountDeletionResponseData>,
    NormalizedApiError,
    ConfirmAccountDeletionPayload
  >({
    mutationFn: (payload) => accountDeletionService.confirmDeletion(payload),
    onSuccess: (data) => {
      handleMutationSuccess(data, 'Account deletion confirmed. We are sorry to see you go.');
    },
    onError: handleMutationError,
  });
};


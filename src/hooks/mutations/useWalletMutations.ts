import { useMutation, useQueryClient } from '@tanstack/react-query';
import { walletService } from '../../services/walletService';
import {
  TopupOrderPayload,
  TopupOrderData,
  TopupVerifyPayload,
  TopupVerifyData,
  WithdrawRequestPayload,
} from '../../types/api/walletTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { queryKeys } from '../queries/queryKeys';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useCreateTopupOrderMutation = () => {
  return useMutation<ApiResponse<TopupOrderData>, NormalizedApiError, TopupOrderPayload>({
    mutationFn: walletService.createTopupOrder,
    onError: handleMutationError,
  });
};

export const useVerifyTopupMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<TopupVerifyData>, NormalizedApiError, TopupVerifyPayload>({
    mutationFn: walletService.verifyTopup,
    onSuccess: (data) => {
      if (data?.data?.balance !== undefined) {
        const newBalance = data.data.balance;
        queryClient.setQueryData(queryKeys.wallet.balance(), (old: any) => ({
          ...(old || {}),
          success: true,
          data: {
            ...(old?.data || {}),
            balance: newBalance,
          },
        }));
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.balance() });
      queryClient.invalidateQueries({ queryKey: ['sessions', 'quote'] });
      handleMutationSuccess(data, 'Wallet topped up successfully!');
    },
    onError: handleMutationError,
  });
};

export const useRequestWithdrawalMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<any>, NormalizedApiError, WithdrawRequestPayload>({
    mutationFn: walletService.requestWithdrawal,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.balance() });
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.all });
      handleMutationSuccess(data, 'Withdrawal request submitted successfully!');
    },
    onError: handleMutationError,
  });
};

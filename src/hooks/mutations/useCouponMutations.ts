import { useMutation, useQueryClient } from '@tanstack/react-query';
import { couponService } from '../../services/couponService';
import {
  ValidateCouponPayload,
  ValidateCouponData,
} from '../../types/api/couponTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { queryKeys } from '../queries/queryKeys';

export const useValidateCouponMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<ValidateCouponData>,
    NormalizedApiError,
    ValidateCouponPayload
  >({
    mutationFn: (payload) => couponService.validateCoupon(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.coupons.all });
    },
  });
};


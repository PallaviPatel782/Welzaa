import { useQuery } from '@tanstack/react-query';
import { couponService } from '../../services/couponService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import { Coupon } from '../../types/api/couponTypes';
import { ApiResponse } from '../../types/api/apiTypes';

export const useCustomerCouponsQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<Coupon[]>>({
    queryKey: queryKeys.coupons.list(),
    queryFn: couponService.getCoupons,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};


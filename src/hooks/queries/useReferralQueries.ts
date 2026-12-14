import { useInfiniteQuery } from '@tanstack/react-query';
import { referralService } from '../../services/referralService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import { ReferralData } from '../../types/api/referralTypes';
import { ApiResponse } from '../../types/api/apiTypes';

export const useReferralsQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useInfiniteQuery<ApiResponse<ReferralData>>({
    queryKey: queryKeys.referrals.all,
    queryFn: ({ pageParam = 1 }) =>
      referralService.getReferrals(pageParam as number, 20),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const data = lastPage?.data;
      if (!data) return undefined;
      const currentPage = Number(data.page || 1);
      const totalPages = Number(data.totalPages || 1);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 60 * 1000,
  });
};


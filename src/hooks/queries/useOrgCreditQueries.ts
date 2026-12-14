import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { orgCreditsService } from '../../services/orgCreditsService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import { ApiResponse } from '../../types/api/apiTypes';
import {
  OrgConsultationStatusFilter,
  OrgConsultationsResponseData,
  OrgCreditBalanceData,
} from '../../types/api/orgCreditTypes';

export const useOrgCreditsQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<OrgCreditBalanceData>>({
    queryKey: queryKeys.orgCredits.balance(),
    queryFn: orgCreditsService.getOrgCredits,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 15 * 1000,
    refetchOnMount: 'always',
  });
};

export const useOrgConsultationsInfiniteQuery = (
  status: OrgConsultationStatusFilter = 'all',
  limit = 10,
  enabled = true,
) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useInfiniteQuery<ApiResponse<OrgConsultationsResponseData>>({
    queryKey: queryKeys.orgCredits.consultations(status),
    queryFn: ({ pageParam = 1 }) =>
      orgCreditsService.getOrgConsultations({
        status,
        page: pageParam as number,
        limit,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const data = lastPage.data;
      if (!data) return undefined;
      if (data.hasMore) {
        return data.page + 1;
      }
      if (data.page < data.totalPages) {
        return data.page + 1;
      }
      return undefined;
    },
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 15 * 1000,
    refetchOnMount: 'always',
  });
};

import { useQuery } from '@tanstack/react-query';
import { accountDeletionService } from '../../services/accountDeletionService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import { AccountDeletionInfoData } from '../../types/api/accountDeletionTypes';
import { ApiResponse } from '../../types/api/apiTypes';

export const useAccountDeletionInfoQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<AccountDeletionInfoData>>({
    queryKey: queryKeys.accountDeletion.info(),
    queryFn: accountDeletionService.getInfo,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 0,
    refetchOnMount: 'always',
  });
};


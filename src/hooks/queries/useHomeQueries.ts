import { useQuery } from '@tanstack/react-query';
import { homeService } from '../../services/homeService';
import { queryKeys } from './queryKeys';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { HomeData } from '../../types/api/homeTypes';

export const useCustomerHomeQuery = () => {
  return useQuery<ApiResponse<HomeData>, NormalizedApiError>({
    queryKey: queryKeys.home.data(),
    queryFn: homeService.getHomeData,
    staleTime: 1000 * 15,
    refetchOnMount: 'always',
  });
};

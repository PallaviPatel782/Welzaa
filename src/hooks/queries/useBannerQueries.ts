import { useQuery } from '@tanstack/react-query';
import { bannerService } from '../../services/bannerService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';
import { BannerItem } from '../../types/api/bannerTypes';
import { ApiResponse } from '../../types/api/apiTypes';

export const useHomeBannersQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<ApiResponse<BannerItem[]>>({
    queryKey: queryKeys.banners.list(),
    queryFn: bannerService.getBanners,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 5 * 60 * 1000,
  });
};


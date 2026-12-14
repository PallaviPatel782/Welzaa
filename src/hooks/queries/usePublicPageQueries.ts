import { useQuery } from '@tanstack/react-query';
import { publicPageService } from '../../services/publicPageService';
import { queryKeys } from './queryKeys';
import { PublicPageData } from '../../types/api/publicPageTypes';

export const usePublicPageQuery = (type: string) => {
  return useQuery<PublicPageData>({
    queryKey: queryKeys.publicPages.detail(type),
    queryFn: () => publicPageService.getPublicPage(type),
    staleTime: 1000 * 60 * 15,
  });
};

export const usePublicPagesListQuery = () => {
  return useQuery({
    queryKey: queryKeys.publicPages.list(),
    queryFn: () => publicPageService.getPublicPagesList(),
    staleTime: 1000 * 60 * 30,
  });
};

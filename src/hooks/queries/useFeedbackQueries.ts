import { useQuery } from '@tanstack/react-query';
import { feedbackService } from '../../services/feedbackService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';

export const useFeedbackCategoriesQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: queryKeys.feedback.categories(),
    queryFn: feedbackService.getCategories,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
};


import { useQuery } from '@tanstack/react-query';
import { faqService } from '../../services/faqService';
import { queryKeys } from './queryKeys';
import { FaqsResponse } from '../../types/api/faqTypes';

export const useFaqsQuery = () => {
  return useQuery<FaqsResponse>({
    queryKey: queryKeys.faq.list(),
    queryFn: () => faqService.getFaqs(),
    staleTime: 1000 * 60 * 30,
  });
};

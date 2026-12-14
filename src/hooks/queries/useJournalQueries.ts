import { useQuery } from '@tanstack/react-query';
import { journalService } from '../../services/journalService';
import { queryKeys } from './queryKeys';
import {
  JournalListResponse,
  JournalDetailResponse,
  JournalTagsResponse,
} from '../../types/api/journalTypes';

export const useJournalListQuery = (params?: {
  page?: number;
  limit?: number;
}) => {
  return useQuery<JournalListResponse>({
    queryKey: queryKeys.journal.list(params),
    queryFn: () => journalService.getJournals(params),
    staleTime: 1000 * 60 * 2,
  });
};

export const useJournalDetailQuery = (id?: string) => {
  return useQuery<JournalDetailResponse>({
    queryKey: queryKeys.journal.detail(id || ''),
    queryFn: () => journalService.getJournalById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useJournalTagsQuery = () => {
  return useQuery<JournalTagsResponse>({
    queryKey: queryKeys.journal.tags(),
    queryFn: () => journalService.getJournalTags(),
    staleTime: 1000 * 60 * 30,
  });
};

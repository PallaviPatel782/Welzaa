import { useMutation, useQueryClient } from '@tanstack/react-query';
import { journalService } from '../../services/journalService';
import { queryKeys } from '../queries/queryKeys';
import {
  CreateJournalPayload,
  UpdateJournalPayload,
  JournalDetailResponse,
  DeleteJournalResponse,
} from '../../types/api/journalTypes';
import { NormalizedApiError } from '../../types/api/apiTypes';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useCreateJournalMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<JournalDetailResponse, NormalizedApiError, CreateJournalPayload>({
    mutationFn: journalService.createJournal,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.journal.all });
      handleMutationSuccess(data, 'Journal entry saved successfully!');
    },
    onError: handleMutationError,
  });
};

export const useUpdateJournalMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    JournalDetailResponse,
    NormalizedApiError,
    { id: string; payload: UpdateJournalPayload }
  >({
    mutationFn: ({ id, payload }) => journalService.updateJournal(id, payload),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.journal.all });
      if (variables.id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.journal.detail(variables.id) });
      }
      handleMutationSuccess(data, 'Journal entry updated successfully!');
    },
    onError: handleMutationError,
  });
};

export const useDeleteJournalMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteJournalResponse, NormalizedApiError, string>({
    mutationFn: journalService.deleteJournal,
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.journal.all });
      queryClient.removeQueries({ queryKey: queryKeys.journal.detail(id) });
      handleMutationSuccess(data, 'Journal entry deleted successfully.');
    },
    onError: handleMutationError,
  });
};

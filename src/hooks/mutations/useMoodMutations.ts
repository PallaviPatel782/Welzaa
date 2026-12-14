import { useMutation, useQueryClient } from '@tanstack/react-query';
import { moodService } from '../../services/moodService';
import { queryKeys } from '../queries/queryKeys';
import { LogMoodPayload, MoodEntry } from '../../types/api/moodTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useLogMoodMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<MoodEntry>, NormalizedApiError, LogMoodPayload>({
    mutationFn: moodService.logMood,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mood.today() });
      queryClient.invalidateQueries({ queryKey: queryKeys.mood.history() });
      handleMutationSuccess(data, 'Mood logged successfully!');
    },
    onError: handleMutationError,
  });
};

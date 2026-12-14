import { useMutation } from '@tanstack/react-query';
import { feedbackService } from '../../services/feedbackService';
import {
  SendFeedbackPayload,
  SendFeedbackResponseData,
} from '../../types/api/feedbackTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useSendFeedbackMutation = () => {
  return useMutation<
    ApiResponse<SendFeedbackResponseData>,
    NormalizedApiError,
    SendFeedbackPayload
  >({
    mutationFn: feedbackService.sendFeedback,
    onSuccess: (data) => handleMutationSuccess(data, 'Thank you! Your feedback has been sent.'),
    onError: handleMutationError,
  });
};

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sosService } from '../../services/sosService';
import {
  AddEmergencyContactPayload,
  UpdateEmergencyContactPayload,
  SosContactsData,
  TriggerSosPayload,
  TriggerSosData,
} from '../../types/api/sosTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { queryKeys } from '../queries/queryKeys';
import {
  handleMutationError,
  handleMutationSuccess,
} from '../../utils/error';

export const useAddSosContactMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<SosContactsData>, NormalizedApiError, AddEmergencyContactPayload>({
    mutationFn: sosService.addContact,
    onSuccess: (res) => {
      if (res?.data?.contacts) {
        queryClient.setQueryData(queryKeys.sos.contacts(), res);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.sos.contacts() });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(res, 'Emergency contact added successfully!');
    },
    onError: handleMutationError,
  });
};

export const useUpdateSosContactMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<SosContactsData>,
    NormalizedApiError,
    { contactId: string; payload: UpdateEmergencyContactPayload }
  >({
    mutationFn: ({ contactId, payload }) => sosService.updateContact(contactId, payload),
    onSuccess: (res) => {
      if (res?.data?.contacts) {
        queryClient.setQueryData(queryKeys.sos.contacts(), res);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.sos.contacts() });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(res, 'Emergency contact updated successfully!');
    },
    onError: handleMutationError,
  });
};

export const useDeleteSosContactMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<SosContactsData>, NormalizedApiError, string>({
    mutationFn: sosService.deleteContact,
    onSuccess: (res) => {
      if (res?.data?.contacts) {
        queryClient.setQueryData(queryKeys.sos.contacts(), res);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.sos.contacts() });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(res, 'Emergency contact removed.');
    },
    onError: handleMutationError,
  });
};

export const useTriggerSosMutation = () => {
  return useMutation<ApiResponse<TriggerSosData>, NormalizedApiError, TriggerSosPayload | undefined>({
    mutationFn: (payload) => sosService.triggerSos(payload),
    onSuccess: (data) => handleMutationSuccess(data, 'Emergency alert triggered successfully!'),
    onError: handleMutationError,
  });
};

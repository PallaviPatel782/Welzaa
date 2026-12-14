import { useQuery } from '@tanstack/react-query';
import { sosService } from '../../services/sosService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';

export const useSosContactsQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: queryKeys.sos.contacts(),
    queryFn: sosService.getContacts,
    enabled: Boolean(isAuthenticated && accessToken && enabled),
    staleTime: 15 * 1000,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useSosHelplineQuery = (enabled = true) => {
  return useQuery({
    queryKey: queryKeys.sos.helpline(),
    queryFn: sosService.getHelpline,
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};


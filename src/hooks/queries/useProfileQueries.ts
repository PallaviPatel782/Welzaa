import { useQuery } from '@tanstack/react-query';
import { profileService } from '../../services/profileService';
import { queryKeys } from './queryKeys';
import useAuthStore from '../../store/useAuthStore';

export const useCustomerProfileQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: queryKeys.profile.me(),
    queryFn: profileService.getProfile,
    enabled: Boolean(isAuthenticated && accessToken && enabled),
    staleTime: 30 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
  });
};

export const useConcernsQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: queryKeys.profile.concerns(),
    queryFn: profileService.getConcerns,
    enabled: Boolean((isAuthenticated || accessToken) && enabled),
    staleTime: 15 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: false,
  });
};

export const useAadharQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.profile.aadhar(),
    queryFn: profileService.getAadhar,
    enabled: Boolean(isAuthenticated && enabled),
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
};

export const useAddressesQuery = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: queryKeys.profile.addresses(),
    queryFn: profileService.getAddresses,
    enabled: Boolean(isAuthenticated && accessToken && enabled),
    staleTime: 30 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
  });
};


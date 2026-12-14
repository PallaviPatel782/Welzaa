import { useMutation, useQueryClient } from '@tanstack/react-query';
import { profileService } from '../../services/profileService';
import {
  CustomerProfileLocationPayload,
  UpdateCustomerProfilePayload,
  DeviceTokenPayload,
  PersonalInfoPayload,
  UpdateConcernsPayload,
  CustomerProfileData,
  CreateAddressPayload,
  UpdateAddressPayload,
  AddressesResponseData,
} from '../../types/api/profileTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import { queryKeys } from '../queries/queryKeys';
import useAuthStore from '../../store/useAuthStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useAddressStore,
  mapBackendToSavedAddress,
  SavedAddress,
} from '../../store/useAddressStore';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useUpdateLocationMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<CustomerProfileData>,
    NormalizedApiError,
    CustomerProfileLocationPayload
  >({
    mutationFn: profileService.updateLocation,
    onSuccess: (data) => {
      const customer = (data?.data as any)?.customer || data?.data;
      if (customer) {
        const currentUser = useAuthStore.getState().user;
        const merged = { ...currentUser, ...customer };
        useAuthStore.getState().setUser(merged);
        queryClient.setQueryData(queryKeys.profile.me(), (old: any) => ({
          ...old,
          success: true,
          data: merged,
        }));
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(data, 'Location updated successfully!');
    },
    onError: handleMutationError,
  });
};

export const useUpdateProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<CustomerProfileData>,
    NormalizedApiError,
    UpdateCustomerProfilePayload
  >({
    mutationFn: profileService.updateProfile,
    onSuccess: (data) => {
      const customer = (data?.data as any)?.customer || data?.data;
      if (customer) {
        const currentUser = useAuthStore.getState().user;
        const merged = { ...currentUser, ...customer };
        useAuthStore.getState().setUser(merged);
        queryClient.setQueryData(queryKeys.profile.me(), (old: any) => ({
          ...old,
          success: true,
          data: merged,
        }));
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(data, 'Profile updated successfully!');
    },
    onError: handleMutationError,
  });
};

export const useUpdateDeviceTokenMutation = () => {
  return useMutation<ApiResponse, NormalizedApiError, DeviceTokenPayload>({
    mutationFn: profileService.updateDeviceToken,
  });
};

export const useUpdatePersonalInfoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse, NormalizedApiError, PersonalInfoPayload>({
    mutationFn: profileService.updatePersonalInfo,
    onSuccess: (data) => {
      const customer = (data?.data as any)?.customer || data?.data;
      if (customer) {
        const currentUser = useAuthStore.getState().user;
        const merged = { ...currentUser, ...customer };
        if (!customer.profileImage && currentUser?.profileImage) {
          merged.profileImage = currentUser.profileImage;
        }
        useAuthStore.getState().setUser(merged);
        queryClient.setQueryData(queryKeys.profile.me(), (old: any) => ({
          ...old,
          success: true,
          data: merged,
        }));
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(data, 'Personal information updated successfully!');
    },
    onError: handleMutationError,
  });
};

export const useUpdateConcernsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse, NormalizedApiError, UpdateConcernsPayload>({
    mutationFn: profileService.updateConcerns,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.concerns() });
      handleMutationSuccess(data, 'Concerns updated successfully!');
    },
    onError: handleMutationError,
  });
};

export const useAddAddressMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<AddressesResponseData>,
    NormalizedApiError,
    CreateAddressPayload
  >({
    mutationFn: profileService.addAddress,
    onSuccess: (data) => {
      const rawBackendData = data?.data;
      const backendAddresses =
        (rawBackendData as any)?.addresses ||
        (Array.isArray(rawBackendData) ? rawBackendData : undefined) ||
        (Array.isArray((data as any)?.addresses)
          ? (data as any).addresses
          : undefined);

      if (Array.isArray(backendAddresses) && backendAddresses.length > 0) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const def = mapped.find((a) => a.isDefault) || mapped[0];
        useAddressStore.setState({
          addresses: mapped,
          defaultAddressId: def?.id || '',
        });
        AsyncStorage.setItem(
          '@welzaa_saved_addresses',
          JSON.stringify(mapped),
        ).catch(() => {});
        queryClient.setQueryData(queryKeys.profile.addresses(), (old: any) => ({
          ...(old || {}),
          success: true,
          data: backendAddresses,
        }));
      }
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(data, 'Address added successfully!');
    },
    onError: handleMutationError,
  });
};

export const useUpdateAddressMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<AddressesResponseData>,
    NormalizedApiError,
    { addressId: string; payload: UpdateAddressPayload },
    { previousAddresses: SavedAddress[] }
  >({
    onMutate: async ({ addressId, payload }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.profile.addresses(),
      });
      const previousAddresses = useAddressStore.getState().addresses;

      const updated = previousAddresses.map((a) =>
        a.id === addressId
          ? {
              ...a,
              title: payload.title || a.title,
              addressLine: payload.addressLine || a.addressLine,
              fullAddress: payload.addressLine || a.fullAddress,
              village:
                payload.village !== undefined ? payload.village : a.village,
              city: payload.city !== undefined ? payload.city : a.city,
              state: payload.state !== undefined ? payload.state : a.state,
              pincode:
                payload.pincode !== undefined ? payload.pincode : a.pincode,
              country:
                payload.country !== undefined ? payload.country : a.country,
              latitude:
                payload.latitude !== undefined ? payload.latitude : a.latitude,
              longitude:
                payload.longitude !== undefined
                  ? payload.longitude
                  : a.longitude,
            }
          : a,
      );
      useAddressStore.setState({ addresses: updated });
      AsyncStorage.setItem(
        '@welzaa_saved_addresses',
        JSON.stringify(updated),
      ).catch(() => {});

      return { previousAddresses };
    },
    mutationFn: ({ addressId, payload }) => profileService.updateAddress(addressId, payload),
    onSuccess: (data, { addressId, payload }) => {
      const rawBackendData = data?.data;
      const backendAddresses =
        (rawBackendData as any)?.addresses ||
        (Array.isArray(rawBackendData) ? rawBackendData : undefined) ||
        (Array.isArray((data as any)?.addresses)
          ? (data as any).addresses
          : undefined);

      if (Array.isArray(backendAddresses) && backendAddresses.length > 0) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const currentDefId = useAddressStore.getState().defaultAddressId;
        const def =
          mapped.find((a) => a.isDefault) ||
          mapped.find((a) => a.id === currentDefId) ||
          mapped[0];
        useAddressStore.setState({
          addresses: mapped,
          defaultAddressId: def?.id || '',
        });
        AsyncStorage.setItem(
          '@welzaa_saved_addresses',
          JSON.stringify(mapped),
        ).catch(() => {});

        queryClient.setQueryData(queryKeys.profile.addresses(), (old: any) => ({
          ...(old || {}),
          success: true,
          data: backendAddresses,
        }));
      } else if (
        rawBackendData &&
        typeof rawBackendData === 'object' &&
        !Array.isArray(rawBackendData) &&
        (rawBackendData as any).id
      ) {
        const updatedItem = mapBackendToSavedAddress(rawBackendData);
        const currentList = useAddressStore.getState().addresses;
        const updated = currentList.map((a) =>
          a.id === updatedItem.id ? updatedItem : a,
        );
        useAddressStore.setState({ addresses: updated });
        AsyncStorage.setItem(
          '@welzaa_saved_addresses',
          JSON.stringify(updated),
        ).catch(() => {});
      } else {
        const currentList = useAddressStore.getState().addresses;
        const updated = currentList.map((a) =>
          a.id === addressId
            ? {
                ...a,
                title: payload.title || a.title,
                addressLine: payload.addressLine || a.addressLine,
                fullAddress: payload.addressLine || a.fullAddress,
                village:
                  payload.village !== undefined ? payload.village : a.village,
                city: payload.city !== undefined ? payload.city : a.city,
                state: payload.state !== undefined ? payload.state : a.state,
                pincode:
                  payload.pincode !== undefined ? payload.pincode : a.pincode,
                country:
                  payload.country !== undefined ? payload.country : a.country,
              }
            : a,
        );
        useAddressStore.setState({ addresses: updated });
        AsyncStorage.setItem(
          '@welzaa_saved_addresses',
          JSON.stringify(updated),
        ).catch(() => {});
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });

      handleMutationSuccess(data);
    },
    onError: (error, _variables, context) => {
      if (context?.previousAddresses) {
        useAddressStore.setState({ addresses: context.previousAddresses });
      }
      handleMutationError(error);
    },
  });
};

export const useDeleteAddressMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse, NormalizedApiError, string>({
    mutationFn: profileService.deleteAddress,
    onSuccess: (data, addressId) => {
      const backendAddresses = (data?.data as any)?.addresses || data?.data;
      if (Array.isArray(backendAddresses)) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const def = mapped.find((a) => a.isDefault) || mapped[0];
        useAddressStore.setState({
          addresses: mapped,
          defaultAddressId: def?.id || '',
        });
        AsyncStorage.setItem(
          '@welzaa_saved_addresses',
          JSON.stringify(mapped),
        ).catch(() => {});
      } else {
        const currentList = useAddressStore.getState().addresses;
        const filtered = currentList.filter((a) => a.id !== addressId);
        const defId = useAddressStore.getState().defaultAddressId;
        let nextDefId = defId;
        if (defId === addressId && filtered.length > 0) {
          filtered[0].isDefault = true;
          nextDefId = filtered[0].id;
        }
        useAddressStore.setState({
          addresses: filtered,
          defaultAddressId: nextDefId,
        });
        AsyncStorage.setItem(
          '@welzaa_saved_addresses',
          JSON.stringify(filtered),
        ).catch(() => {});
      }
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(data);
    },
    onError: handleMutationError,
  });
};

interface SetDefaultMutationContext {
  previousAddresses: SavedAddress[];
  previousDefaultId: string;
}

export const useSetDefaultAddressMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse,
    NormalizedApiError,
    string,
    SetDefaultMutationContext
  >({
    mutationFn: (addressId) => profileService.setDefaultAddress(addressId),
    onMutate: async (newDefaultAddressId) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.profile.addresses(),
      });

      const previousAddresses = useAddressStore.getState().addresses;
      const previousDefaultId = useAddressStore.getState().defaultAddressId;

      const updatedList = previousAddresses.map((a) => ({
        ...a,
        isDefault: a.id === newDefaultAddressId,
      }));

      useAddressStore.setState({
        addresses: updatedList,
        defaultAddressId: newDefaultAddressId,
      });

      return { previousAddresses, previousDefaultId };
    },
    onError: (error, _addressId, context) => {
      if (context) {
        useAddressStore.setState({
          addresses: context.previousAddresses,
          defaultAddressId: context.previousDefaultId,
        });
        queryClient.setQueryData(queryKeys.profile.addresses(), (old: any) => ({
          ...(old || {}),
          data: context.previousAddresses,
        }));
      }
      handleMutationError(error);
    },
    onSuccess: (data, addressId) => {
      const backendAddresses = (data?.data as any)?.addresses || data?.data;
      if (Array.isArray(backendAddresses) && backendAddresses.length > 0) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const serverDefault = mapped.find((a) => a.isDefault);
        const activeDefaultId = serverDefault ? serverDefault.id : addressId;
        useAddressStore.setState({
          addresses: mapped,
          defaultAddressId: activeDefaultId,
        });
        AsyncStorage.setItem(
          '@welzaa_saved_addresses',
          JSON.stringify(mapped),
        ).catch(() => {});
        queryClient.setQueryData(queryKeys.profile.addresses(), {
          ...data,
          data: backendAddresses,
        });
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
      handleMutationSuccess(data);
    },
  });
};

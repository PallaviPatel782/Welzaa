import { apiClient } from '../api/client';
import { ENV } from '../config/env';
import { ApiResponse } from '../types/api/apiTypes';
import {
  CustomerProfileLocationPayload,
  UpdateCustomerProfilePayload,
  DeviceTokenPayload,
  PersonalInfoPayload,
  UpdateConcernsPayload,
  CustomerProfileData,
  ConcernData,
  AadharResponseData,
  AddressItem,
  CreateAddressPayload,
  UpdateAddressPayload,
  AddressesResponseData,
} from '../types/api/profileTypes';
import useAuthStore from '../store/useAuthStore';
import { resolveRemoteImageUrl } from '../utils/formatters';
import { appQueryClient } from '../api/queryClient';
import { queryKeys } from '../hooks/queries/queryKeys';
import { getErrorMessage, throwApiErrorIfFailed } from '../utils/error';

const normalizeCustomer = (raw: any): CustomerProfileData => {
  if (!raw) return raw;
  const customer = raw?.customer || raw;
  const normalized = { ...customer };
  if (normalized.profileImage) {
    normalized.profileImage = resolveRemoteImageUrl(normalized.profileImage);
  }
  if (raw?.profileCompletion) {
    normalized.profileCompletion = raw.profileCompletion;
  } else if (raw?.customer?.profileCompletion) {
    normalized.profileCompletion = raw.customer.profileCompletion;
  }
  if (raw?.isOrgCustomer !== undefined) {
    normalized.isOrgCustomer = Boolean(raw.isOrgCustomer);
  }
  if (raw?.organization !== undefined) {
    normalized.organization = raw.organization;
  }
  if (raw?.orgCredits !== undefined) {
    normalized.orgCredits = raw.orgCredits;
  }
  if (raw?.preventScreenCapture !== undefined) {
    normalized.preventScreenCapture = Boolean(raw.preventScreenCapture);
  }
  if (raw?.allowScreenCapture !== undefined) {
    normalized.allowScreenCapture = Boolean(raw.allowScreenCapture);
  }
  return normalized;
};

export const profileService = {
  getProfile: async (): Promise<ApiResponse<CustomerProfileData>> => {
    const res = await apiClient.get<ApiResponse<any>>(
      '/api/v1/customer/profile/me',
    );
    const rawPayload = (res.data?.data as any) ?? res.data;
    const prevUser = useAuthStore.getState().user;
    const customer = normalizeCustomer(rawPayload);
    const prevId = prevUser?._id || prevUser?.id;
    const nextId = customer?._id || (customer as any)?.id;
    const isSamePrevUser = Boolean(prevId && nextId && String(prevId) === String(nextId));
    const hasOrgFieldsInResponse =
      rawPayload?.isOrgCustomer !== undefined ||
      rawPayload?.organization !== undefined ||
      rawPayload?.customer?.organization !== undefined;
    const mergedCustomer =
      customer && isSamePrevUser
        ? {
            ...customer,
            isOrgCustomer:
              typeof customer.isOrgCustomer === 'boolean'
                ? customer.isOrgCustomer
                : prevUser?.isOrgCustomer,
            organization: hasOrgFieldsInResponse
              ? (customer.organization ?? null)
              : (customer.organization || prevUser?.organization || null),
            orgCredits:
              rawPayload?.orgCredits !== undefined
                ? customer.orgCredits
                : (customer.orgCredits ?? prevUser?.orgCredits),
          }
        : customer;
    if (mergedCustomer) {
      useAuthStore.getState().setUser(mergedCustomer);
    }
    const responsePayload: ApiResponse<CustomerProfileData> = {
      ...res.data,
      data: mergedCustomer,
    };
    appQueryClient.setQueryData(queryKeys.profile.me(), responsePayload);
    return responsePayload;
  },

  updateLocation: async (
    payload: CustomerProfileLocationPayload,
  ): Promise<ApiResponse<CustomerProfileData>> => {
    const res = await apiClient.put<ApiResponse<CustomerProfileData>>(
      '/api/v1/customer/profile/location',
      payload,
    );
    throwApiErrorIfFailed(res.data);
    const rawCustomer = (res.data?.data as any)?.customer || res.data?.data;
    const customer = normalizeCustomer(rawCustomer);
    if (customer) {
      useAuthStore.getState().setUser(customer);
    }
    return {
      ...res.data,
      data: customer,
    };
  },

  updateProfile: async (
    payload: UpdateCustomerProfilePayload,
  ): Promise<ApiResponse<CustomerProfileData>> => {
    const formData = new FormData();
    formData.append('name', payload.name);
    if (payload.email) {
      formData.append('email', payload.email);
    }
    if (payload.gender) {
      const g = payload.gender.toLowerCase().trim();
      let safeGender = 'prefer_not_to_say';
      if (g === 'male') {
        safeGender = 'male';
      } else if (g === 'female') {
        safeGender = 'female';
      } else if (g === 'non_binary' || g === 'non-binary' || g === 'non binary') {
        safeGender = 'non_binary';
      } else if (g === 'prefer_not_to_say' || g === 'prefer-not-to-say' || g === 'prefer not to say') {
        safeGender = 'prefer_not_to_say';
      }
      formData.append('gender', safeGender);
    }
    if (payload.profileImage) {
      if (typeof payload.profileImage === 'string') {
        const filename = payload.profileImage.split('/').pop() || 'profile.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        const fileObj = {
          uri: payload.profileImage,
          name: filename,
          type,
        };
        formData.append('profileImage', fileObj as any);
      } else if (payload.profileImage.uri) {
        const fileObj = {
          uri: payload.profileImage.uri,
          name: payload.profileImage.name || 'profile.jpg',
          type: payload.profileImage.type || 'image/jpeg',
        };
        formData.append('profileImage', fileObj as any);
      }
    }

    const res = await apiClient.put<ApiResponse<CustomerProfileData>>(
      '/api/v1/customer/profile/',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    throwApiErrorIfFailed(res.data);
    const rawCustomer = (res.data?.data as any)?.customer || res.data?.data;
    const customer = normalizeCustomer(rawCustomer);
    if (customer) {
      useAuthStore.getState().setUser(customer);
    }
    return {
      ...res.data,
      data: customer,
    };
  },

  updateDeviceToken: async (
    payload: DeviceTokenPayload,
  ): Promise<ApiResponse> => {
    try {
      const res = await apiClient.post<ApiResponse>(
        '/api/v1/customer/profile/device-token',
        payload,
      );
      return res.data;
    } catch (err: any) {
      const status =
        err?.response?.status || err?.statusCode || err?.status;
      if (status === 404 || status === 405) {
        const res = await apiClient.put<ApiResponse>(
          '/api/v1/customer/profile/device-token',
          payload,
        );
        return res.data;
      }
      throw err;
    }
  },

  updatePersonalInfo: async (
    payload: PersonalInfoPayload,
  ): Promise<ApiResponse> => {
    const formData = new FormData();
    if (payload.name) {
      formData.append('name', payload.name);
    }
    if (payload.email) {
      formData.append('email', payload.email);
    }
    if (payload.dateOfBirth) {
      formData.append('dateOfBirth', payload.dateOfBirth);
    }
    if (payload.aadharFront) {
      if (typeof payload.aadharFront === 'string') {
        const filename = payload.aadharFront.split('/').pop() || 'aadhar.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        const fileObj = {
          uri: payload.aadharFront,
          name: filename,
          type,
        };
        formData.append('aadharFront', fileObj as any);
      } else if (payload.aadharFront.uri) {
        const fileObj = {
          uri: payload.aadharFront.uri,
          name: payload.aadharFront.name || 'aadhar.jpg',
          type: payload.aadharFront.type || 'image/jpeg',
        };
        formData.append('aadharFront', fileObj as any);
      }
    }
    if (payload.parentName) {
      formData.append('parentName', payload.parentName);
    }
    if (payload.relationship) {
      formData.append('relationship', payload.relationship);
    }
    if (payload.parentEmail) {
      formData.append('parentEmail', payload.parentEmail);
    }
    if (payload.parentMobile) {
      formData.append('parentMobile', payload.parentMobile);
    }

    let res: any;
    try {
      res = await apiClient.put<ApiResponse>(
        '/api/v1/customer/profile/personal-info',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
    } catch (err: any) {
      const status =
        err?.response?.status || err?.statusCode || err?.status;
      if (status === 404 || status === 405) {
        res = await apiClient.post<ApiResponse>(
          '/api/v1/customer/profile/personal-info',
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );
      } else {
        throw err;
      }
    }
    throwApiErrorIfFailed(res.data);

    const rawCustomer = (res.data?.data as any)?.customer || res.data?.data;
    const customer = normalizeCustomer(rawCustomer);
    if (customer) {
      useAuthStore.getState().setUser(customer);
    }
    return {
      ...res.data,
      data: customer,
    };
  },

  getAadhar: async (): Promise<ApiResponse<AadharResponseData>> => {
    try {
      const res = await apiClient.get<any>('/api/v1/customer/profile/aadhar', {
        responseType: 'text',
      });

      const aadharEndpointUrl = `${ENV.API_BASE_URL
        }/api/v1/customer/profile/aadhar?t=${Date.now()}`;

      if (res.data && typeof res.data === 'object') {
        const potentialUrl =
          (res.data as any)?.aadharFront ||
          (res.data as any)?.data?.aadharFront;
        if (potentialUrl) {
          return {
            success: true,
            message: 'Aadhar fetched successfully',
            data: { aadharFront: potentialUrl },
          };
        }
      }

      return {
        success: true,
        message: 'Aadhar fetched successfully',
        data: { aadharFront: aadharEndpointUrl },
      };
    } catch (err: any) {
      const errMsg = getErrorMessage(err);
      if (
        errMsg.toLowerCase().includes('no aadhar') ||
        err?.statusCode === 404 ||
        err?.response?.status === 404
      ) {
        return {
          success: true,
          message: 'No Aadhar uploaded',
          data: { aadharFront: undefined },
        };
      }
      throw err;
    }
  },

  getConcerns: async (): Promise<ApiResponse<ConcernData[] | string[]>> => {
    const res = await apiClient.get<ApiResponse<ConcernData[] | string[]>>(
      '/api/v1/customer/profile/concerns',
    );
    return res.data;
  },

  updateConcerns: async (
    payload: UpdateConcernsPayload,
  ): Promise<ApiResponse> => {
    try {
      const res = await apiClient.put<ApiResponse>(
        '/api/v1/customer/profile/concerns',
        payload,
      );
      throwApiErrorIfFailed(res.data);
      return res.data;
    } catch (err: any) {
      if (
        err?.statusCode === 404 ||
        err?.statusCode === 405 ||
        err?.response?.status === 404 ||
        err?.response?.status === 405
      ) {
        const res = await apiClient.post<ApiResponse>(
          '/api/v1/customer/profile/concerns',
          payload,
        );
        return res.data;
      }
      throw err;
    }
  },

  getAddresses: async (): Promise<ApiResponse<AddressItem[]>> => {
    const res = await apiClient.get<
      ApiResponse<AddressItem[] | AddressesResponseData>
    >('/api/v1/customer/profile/addresses');
    const rawData = res.data?.data;
    const addresses: AddressItem[] = Array.isArray(rawData)
      ? rawData
      : (rawData as AddressesResponseData)?.addresses || [];
    return {
      ...res.data,
      data: addresses,
    };
  },

  addAddress: async (
    payload: CreateAddressPayload,
  ): Promise<ApiResponse<AddressesResponseData>> => {
    const res = await apiClient.post<ApiResponse<AddressesResponseData>>(
      '/api/v1/customer/profile/addresses',
      payload,
    );
    return res.data;
  },

  updateAddress: async (
    addressId: string,
    payload: UpdateAddressPayload,
  ): Promise<ApiResponse<AddressesResponseData>> => {
    const res = await apiClient.put<ApiResponse<AddressesResponseData>>(
      `/api/v1/customer/profile/addresses/${addressId}`,
      payload,
    );
    return res.data;
  },

  deleteAddress: async (
    addressId: string,
  ): Promise<ApiResponse<AddressesResponseData>> => {
    const res = await apiClient.delete<ApiResponse<AddressesResponseData>>(
      `/api/v1/customer/profile/addresses/${addressId}`,
    );
    return res.data;
  },

  setDefaultAddress: async (
    addressId: string,
    addressDetails?: Partial<AddressItem>,
  ): Promise<ApiResponse<AddressesResponseData>> => {
    try {
      const res = await apiClient.patch<ApiResponse<AddressesResponseData>>(
        `/api/v1/customer/profile/addresses/${addressId}/default`,
      );
      return res.data;
    } catch (err: any) {
      const status = err?.response?.status || err?.statusCode;
      if (status === 404 || status === 405) {
        try {
          const putRes = await apiClient.put<
            ApiResponse<AddressesResponseData>
          >(`/api/v1/customer/profile/addresses/${addressId}/default`);
          return putRes.data;
        } catch {
          const payload: UpdateAddressPayload = {
            ...(addressDetails || {}),
            makeDefault: true,
            isDefault: true,
          };
          const fallbackRes = await apiClient.put<
            ApiResponse<AddressesResponseData>
          >(`/api/v1/customer/profile/addresses/${addressId}`, payload);
          return fallbackRes.data;
        }
      }
      throw err;
    }
  },

  logout: async (payload?: { deviceToken?: string; allDevices?: boolean }): Promise<ApiResponse> => {
    const body: Record<string, any> = {};
    if (payload?.allDevices) {
      body.allDevices = true;
    } else {
      body.deviceToken = payload?.deviceToken || '';
    }

    try {
      const res = await apiClient.post<ApiResponse>('/api/v1/customer/profile/logout', body);
      return res.data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const fallbackRes = await apiClient.post<ApiResponse>('/api/v1/customer/auth/logout', body);
        return fallbackRes.data;
      }
      throw err;
    }
  },
};

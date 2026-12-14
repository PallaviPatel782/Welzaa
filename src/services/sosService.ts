import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  SosContactsData,
  AddEmergencyContactPayload,
  UpdateEmergencyContactPayload,
  SosHelplineData,
  TriggerSosPayload,
  TriggerSosData,
} from '../types/api/sosTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const executeWithFallback = async <T>(
  method: 'get' | 'post' | 'put' | 'delete',
  pathSuffix: string,
  data?: any,
  config?: any,
): Promise<any> => {
  const primaryUrl = `/api/v1/customer/sos${pathSuffix}`;
  const fallbackUrl = `/customer/sos${pathSuffix}`;

  try {
    if (method === 'get') {
      return await apiClient.get<T>(primaryUrl, config);
    } else if (method === 'post') {
      return await apiClient.post<T>(primaryUrl, data, config);
    } else if (method === 'put') {
      return await apiClient.put<T>(primaryUrl, data, config);
    } else {
      return await apiClient.delete<T>(primaryUrl, config);
    }
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.statusCode === 404) {
      console.log(`[sosService] 404 on ${primaryUrl}, trying fallback ${fallbackUrl}...`);
      if (method === 'get') {
        return await apiClient.get<T>(fallbackUrl, config);
      } else if (method === 'post') {
        return await apiClient.post<T>(fallbackUrl, data, config);
      } else if (method === 'put') {
        return await apiClient.put<T>(fallbackUrl, data, config);
      } else {
        return await apiClient.delete<T>(fallbackUrl, config);
      }
    }
    throw err;
  }
};

export const sosService = {
  getContacts: async (): Promise<ApiResponse<SosContactsData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '/contacts');
    const data = res.data?.data || res.data;
    const contacts = Array.isArray(data?.contacts) ? data.contacts : [];
    return {
      ...res.data,
      data: {
        contacts,
        canAddMore: data?.canAddMore ?? contacts.length < 2,
        sosStatus: data?.sosStatus || (contacts.length > 0 ? 'complete' : 'incomplete'),
        relationships: Array.isArray(data?.relationships) ? data.relationships : [],
      },
    };
  },

  addContact: async (payload: AddEmergencyContactPayload): Promise<ApiResponse<SosContactsData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('post', '/contacts', payload);
    throwApiErrorIfFailed(res.data);
    const data = res.data?.data || res.data;
    const contacts = Array.isArray(data?.contacts) ? data.contacts : [];
    return {
      ...res.data,
      data: {
        contacts,
        canAddMore: data?.canAddMore ?? contacts.length < 2,
        sosStatus: data?.sosStatus || (contacts.length > 0 ? 'complete' : 'incomplete'),
        relationships: data?.relationships || [],
      },
    };
  },

  updateContact: async (
    contactId: string,
    payload: UpdateEmergencyContactPayload,
  ): Promise<ApiResponse<SosContactsData>> => {
    const res = await executeWithFallback<ApiResponse<any>>(
      'put',
      `/contacts/${contactId}`,
      payload,
    );
    throwApiErrorIfFailed(res.data);
    const data = res.data?.data || res.data;
    const contacts = Array.isArray(data?.contacts) ? data.contacts : [];
    return {
      ...res.data,
      data: {
        contacts,
        canAddMore: data?.canAddMore ?? contacts.length < 2,
        sosStatus: data?.sosStatus || (contacts.length > 0 ? 'complete' : 'incomplete'),
        relationships: data?.relationships || [],
      },
    };
  },

  deleteContact: async (contactId: string): Promise<ApiResponse<SosContactsData>> => {
    const res = await executeWithFallback<ApiResponse<any>>(
      'delete',
      `/contacts/${contactId}`,
    );
    throwApiErrorIfFailed(res.data);
    const data = res.data?.data || res.data;
    const contacts = Array.isArray(data?.contacts) ? data.contacts : [];
    return {
      ...res.data,
      data: {
        contacts,
        canAddMore: data?.canAddMore ?? contacts.length < 2,
        sosStatus: data?.sosStatus || (contacts.length > 0 ? 'complete' : 'incomplete'),
        relationships: data?.relationships || [],
      },
    };
  },

  triggerSos: async (payload?: TriggerSosPayload): Promise<ApiResponse<TriggerSosData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('post', '/trigger', payload || {});
    throwApiErrorIfFailed(res.data);
    const data = res.data?.data || res.data;
    return {
      ...res.data,
      data: {
        contactsAlerted: data?.contactsAlerted ?? 0,
        helpline: data?.helpline || null,
        alreadyActive: Boolean(data?.alreadyActive),
        message: data?.message || res.data?.message,
        name: data?.name,
        mobile: data?.mobile,
        contacts: Array.isArray(data?.contacts) ? data.contacts : undefined,
      },
    };
  },

  getHelpline: async (): Promise<ApiResponse<SosHelplineData>> => {
    const res = await executeWithFallback<ApiResponse<any>>('get', '/helpline');
    const data = res.data?.data || res.data;
    return {
      ...res.data,
      data: {
        title: data?.title || '',
        number: data?.number || '',
        description: data?.description || '',
      },
    };
  },
};


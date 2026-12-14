import { apiClient } from '../api/client';
import { ApiResponse } from '../types/api/apiTypes';
import {
  RegisterSendOtpPayload,
  RegisterVerifyOtpPayload,
  LoginSendOtpPayload,
  LoginVerifyOtpPayload,
  ParentSendOtpPayload,
  ResendOtpPayload,
  ParentResendOtpPayload,
  ParentVerifyOtpPayload,
  RefreshTokenPayload,
  LogoutPayload,
} from '../types/api/authTypes';
import { throwApiErrorIfFailed } from '../utils/error';

const buildParentSendOtpBody = (payload: ParentSendOtpPayload) => ({
  customerId: payload.customerId,
  parentName: payload.parentName,
  relationship: payload.relationship,
  parentMobile: payload.parentMobile,
  ...(payload.parentEmail ? { parentEmail: payload.parentEmail } : {}),
});

export const authService = {
  sendRegisterOtp: async (payload: RegisterSendOtpPayload): Promise<ApiResponse> => {
    const dobValue = payload.dateOfBirth || payload.dob;
    const body: Record<string, any> = {
      mobile: payload.mobile,
      countryCode: payload.countryCode || '+91',
      dateOfBirth: dobValue,
      dob: dobValue,
    };
    if (payload.referralCode) {
      body.referralCode = payload.referralCode;
    }
    const res = await apiClient.post<ApiResponse>('/api/v1/customer/signup', body);
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  verifyRegisterOtp: async (payload: RegisterVerifyOtpPayload): Promise<ApiResponse> => {
    const res = await apiClient.post<ApiResponse>('/api/v1/auth/verify-otp', {
      mobile: payload.mobile,
      otp: payload.otp,
      role: payload.role || 'customer',
    });
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  sendLoginOtp: async (payload: LoginSendOtpPayload): Promise<ApiResponse> => {
    const res = await apiClient.post<ApiResponse>('/api/v1/auth/send-otp', {
      mobile: payload.mobile,
      role: payload.role || 'customer',
    });
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  verifyLoginOtp: async (payload: LoginVerifyOtpPayload): Promise<ApiResponse> => {
    const res = await apiClient.post<ApiResponse>('/api/v1/auth/verify-otp', {
      mobile: payload.mobile,
      otp: payload.otp,
      role: payload.role || 'customer',
    });
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  sendParentOtp: async (payload: ParentSendOtpPayload): Promise<ApiResponse> => {
    const res = await apiClient.post<ApiResponse>(
      '/api/v1/customer/parent-consent/send-otp',
      buildParentSendOtpBody(payload),
    );
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  resendOtp: async (payload: ResendOtpPayload): Promise<ApiResponse> => {
    if (payload.purpose === 'login') {
      const res = await apiClient.post<ApiResponse>('/api/v1/auth/send-otp', {
        mobile: payload.mobile,
        role: 'customer',
      });
      throwApiErrorIfFailed(res.data);
      return res.data;
    }
    const res = await apiClient.post<ApiResponse>('/api/v1/customer/auth/resend-otp', payload);
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  resendParentOtp: async (payload?: ParentResendOtpPayload): Promise<ApiResponse> => {
    const body =
      payload && 'customerId' in payload
        ? buildParentSendOtpBody(payload)
        : payload;
    const res = await apiClient.post<ApiResponse>('/api/v1/customer/parent-consent/send-otp', body);
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  verifyParentOtp: async (payload: ParentVerifyOtpPayload): Promise<ApiResponse> => {
    const res = await apiClient.post<ApiResponse>('/api/v1/customer/parent-consent/verify-otp', {
      parentMobile: payload.parentMobile,
      otp: payload.otp,
    });
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  refreshToken: async (payload: RefreshTokenPayload): Promise<ApiResponse> => {
    const res = await apiClient.post<ApiResponse>('/api/v1/auth/refresh-token', payload);
    throwApiErrorIfFailed(res.data);
    return res.data;
  },

  logout: async (payload?: LogoutPayload): Promise<ApiResponse> => {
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

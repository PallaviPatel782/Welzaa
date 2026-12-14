import { useMutation } from '@tanstack/react-query';
import { authService } from '../../services/authService';
import { profileService } from '../../services/profileService';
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
} from '../../types/api/authTypes';
import { ApiResponse, NormalizedApiError } from '../../types/api/apiTypes';
import useAuthStore from '../../store/useAuthStore';
import { appQueryClient } from '../../api/queryClient';
import { handleMutationError, handleMutationSuccess } from '../../utils/error';

export const useSendRegisterOtpMutation = () => {
  const setPendingRegisterData = useAuthStore((state) => state.setPendingRegisterData);
  const setPendingMobile = useAuthStore((state) => state.setPendingMobile);
  const setAuthFlowType = useAuthStore((state) => state.setAuthFlowType);

  return useMutation<ApiResponse, NormalizedApiError, RegisterSendOtpPayload>({
    mutationFn: authService.sendRegisterOtp,
    onSuccess: (data, variables) => {
      setPendingMobile(variables.mobile);
      setPendingRegisterData(variables);
      setAuthFlowType('register');
      if (data?.data?.isMinor !== undefined) {
        useAuthStore.getState().setIsMinor(Boolean(data.data.isMinor));
      }
      const customer =
        data?.data?.customer ||
        data?.data?.user ||
        data?.customer ||
        data?.user;
      if (customer) {
        useAuthStore.getState().setUser(customer);
      } else if (data?.data?.customerId || (data as any)?.customerId) {
        const cid = data?.data?.customerId || (data as any)?.customerId;
        const currentUser = useAuthStore.getState().user;
        useAuthStore.getState().setUser({
          ...(currentUser || {}),
          id: currentUser?.id || cid,
          _id: currentUser?._id || cid,
        });
      }
      handleMutationSuccess(data, 'OTP sent successfully!');
    },
    onError: handleMutationError,
  });
};

export const useVerifyRegisterOtpMutation = () => {
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<ApiResponse, NormalizedApiError, RegisterVerifyOtpPayload>({
    mutationFn: authService.verifyRegisterOtp,
    onSuccess: async (data) => {
      appQueryClient.clear();
      const accessToken =
        data?.data?.accessToken ||
        data?.tokens?.accessToken ||
        data?.accessToken;
      const refreshToken =
        data?.data?.refreshToken ||
        data?.tokens?.refreshToken ||
        data?.refreshToken;
      let customer =
        data?.data?.customer ||
        data?.data?.user ||
        data?.customer ||
        data?.user;

      if (accessToken && refreshToken) {
        await setTokens(accessToken, refreshToken);
      }
      if (!customer && accessToken) {
        try {
          const profileRes = await profileService.getProfile();
          customer = (profileRes?.data as any)?.customer || profileRes?.data;
        } catch {}
      }
      if (customer) {
        setUser(customer, { replace: true });
      }

      const isMinorFromVerify =
        data?.data?.customer?.onboarding?.isMinor ??
        data?.data?.onboarding?.isMinor ??
        data?.data?.isMinor ??
        data?.data?.customer?.isMinor ??
        data?.data?.user?.isMinor ??
        data?.user?.isMinor;
      if (isMinorFromVerify !== undefined) {
        useAuthStore.getState().setIsMinor(Boolean(isMinorFromVerify));
      }

      const nextStep =
        data?.data?.customer?.onboarding?.nextStep ??
        data?.data?.onboarding?.nextStep;
      if (
        nextStep === 'parent_consent' ||
        data?.data?.customer?.onboarding?.parentConsentPending === true
      ) {
        useAuthStore.getState().setIsMinor(true);
      }

      handleMutationSuccess(data, 'Registration verified successfully!');
    },
    onError: handleMutationError,
  });
};

export const useSendLoginOtpMutation = () => {
  const setPendingMobile = useAuthStore((state) => state.setPendingMobile);
  const setAuthFlowType = useAuthStore((state) => state.setAuthFlowType);

  return useMutation<ApiResponse, NormalizedApiError, LoginSendOtpPayload>({
    mutationFn: authService.sendLoginOtp,
    onSuccess: (data, variables) => {
      setPendingMobile(variables.mobile);
      setAuthFlowType('login');
      handleMutationSuccess(data, 'OTP sent to your mobile number!');
    },
    onError: handleMutationError,
  });
};

export const useVerifyLoginOtpMutation = () => {
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<ApiResponse, NormalizedApiError, LoginVerifyOtpPayload>({
    mutationFn: authService.verifyLoginOtp,
    onSuccess: async (data) => {
      appQueryClient.clear();
      const accessToken =
        data?.data?.accessToken ||
        data?.tokens?.accessToken ||
        data?.accessToken ||
        data?.data?.tokens?.accessToken;
      const refreshToken =
        data?.data?.refreshToken ||
        data?.tokens?.refreshToken ||
        data?.refreshToken ||
        data?.data?.tokens?.refreshToken;
      let customer =
        data?.data?.customer ||
        data?.data?.user ||
        data?.customer ||
        data?.user ||
        (data?.data && (data?.data?.id || data?.data?._id || data?.data?.role) ? data.data : undefined);

      if (accessToken && refreshToken) {
        await setTokens(accessToken, refreshToken);
      }
      if (!customer && accessToken) {
        try {
          const profileRes = await profileService.getProfile();
          customer = (profileRes?.data as any)?.customer || profileRes?.data;
        } catch {}
      }
      if (customer) {
        setUser(customer, { replace: true });
      }

      const isMinorFromLogin =
        data?.data?.customer?.onboarding?.isMinor ??
        data?.data?.onboarding?.isMinor ??
        data?.data?.isMinor ??
        data?.data?.customer?.isMinor ??
        data?.data?.user?.isMinor ??
        data?.user?.isMinor;
      if (isMinorFromLogin !== undefined) {
        useAuthStore.getState().setIsMinor(Boolean(isMinorFromLogin));
      }

      handleMutationSuccess(data, 'Logged in successfully!');
    },
    onError: handleMutationError,
  });
};

export const useSendParentOtpMutation = () => {
  const setPendingParentData = useAuthStore((state) => state.setPendingParentData);

  return useMutation<ApiResponse, NormalizedApiError, ParentSendOtpPayload>({
    mutationFn: authService.sendParentOtp,
    onSuccess: (data, variables) => {
      setPendingParentData(variables);
      handleMutationSuccess(data, 'Parent consent OTP sent!');
    },
    onError: handleMutationError,
  });
};

export const useResendOtpMutation = () => {
  return useMutation<ApiResponse, NormalizedApiError, ResendOtpPayload>({
    mutationFn: authService.resendOtp,
    onSuccess: (data) => handleMutationSuccess(data, 'OTP resent successfully!'),
    onError: handleMutationError,
  });
};

export const useResendParentOtpMutation = () => {
  return useMutation<ApiResponse, NormalizedApiError, ParentResendOtpPayload | void>({
    mutationFn: (payload) => authService.resendParentOtp(payload || undefined),
    onSuccess: (data) => handleMutationSuccess(data, 'Parent consent OTP resent successfully!'),
    onError: handleMutationError,
  });
};

export const useVerifyParentOtpMutation = () => {
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<ApiResponse, NormalizedApiError, ParentVerifyOtpPayload>({
    mutationFn: authService.verifyParentOtp,
    onSuccess: async (data) => {
      const accessToken =
        data?.data?.accessToken ||
        data?.tokens?.accessToken ||
        data?.accessToken;
      const refreshToken =
        data?.data?.refreshToken ||
        data?.tokens?.refreshToken ||
        data?.refreshToken;
      let customer =
        data?.data?.customer ||
        data?.data?.user ||
        data?.customer ||
        data?.user;

      if (accessToken && refreshToken) {
        await setTokens(accessToken, refreshToken);
      }
      if (!customer && (accessToken || useAuthStore.getState().accessToken)) {
        try {
          const profileRes = await profileService.getProfile();
          customer = (profileRes?.data as any)?.customer || profileRes?.data;
        } catch {}
      }
      if (customer) {
        setUser(customer);
      }

      handleMutationSuccess(data, 'Parent consent verified successfully!');
    },
    onError: handleMutationError,
  });
};

export const useRefreshTokenMutation = () => {
  const setTokens = useAuthStore((state) => state.setTokens);

  return useMutation<ApiResponse, NormalizedApiError, RefreshTokenPayload>({
    mutationFn: authService.refreshToken,
    onSuccess: async (data) => {
      const accessToken =
        data.tokens?.accessToken ||
        data.accessToken ||
        data.data?.accessToken ||
        data.data?.tokens?.accessToken;
      const refreshToken =
        data.tokens?.refreshToken ||
        data.refreshToken ||
        data.data?.refreshToken ||
        data.data?.tokens?.refreshToken;

      if (accessToken && refreshToken) {
        await setTokens(accessToken, refreshToken);
      }
    },
  });
};

export const useLogoutMutation = () => {
  const logout = useAuthStore((state) => state.logout);

  return useMutation<ApiResponse, NormalizedApiError, LogoutPayload | undefined>({
    mutationFn: authService.logout,
    onSuccess: async (data) => {
      await logout();
      handleMutationSuccess(data);
    },
    onError: async (error) => {
      await logout();
      handleMutationError(error);
    },
  });
};

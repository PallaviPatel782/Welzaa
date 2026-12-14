import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosRequestConfig,
} from 'axios';
import { ENV } from '../config/env';
import {
  getInMemoryAccessToken,
  setSecureTokens,
  getSecureTokens,
  clearSecureTokens,
} from '../utils/secureStorage';
import useAuthStore from '../store/useAuthStore';
import { useNetworkStore } from '../store/useNetworkStore';
import { normalizeApiError } from './errorNormalizer';

export const apiClient: AxiosInstance = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const inFlightGetRequests = new Map<string, Promise<any>>();
const rawGet = apiClient.get.bind(apiClient);

apiClient.get = ((url: string, config?: AxiosRequestConfig) => {
  const token = getInMemoryAccessToken() || useAuthStore.getState().accessToken;
  const key = `GET:${url}:${JSON.stringify(config?.params || {})}:${
    token ? 'auth' : 'anon'
  }`;

  const existing = inFlightGetRequests.get(key);
  if (existing) {
    console.log(`[API Deduplication] Reusing in-flight request for: ${url}`);
    return existing;
  }

  const promise = rawGet(url, config).finally(() => {
    inFlightGetRequests.delete(key);
  });

  inFlightGetRequests.set(key, promise);
  return promise;
}) as AxiosInstance['get'];

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const formatLogPayload = (data: any) => {
  if (data === undefined || data === null) return '';
  if (data && typeof data === 'object' && Array.isArray((data as any)._parts)) {
    try {
      const formEntries: Record<string, any> = {};
      for (const [key, val] of (data as any)._parts) {
        if (val && typeof val === 'object' && (val.uri || val.name)) {
          formEntries[key] = `[File: ${val.name || 'file'} (${
            val.type || 'unknown'
          }) uri: ${val.uri}]`;
        } else {
          formEntries[key] = val;
        }
      }
      return JSON.stringify(formEntries);
    } catch {
      return '[FormData]';
    }
  }
  if (typeof data === 'object') {
    try {
      return JSON.stringify(data);
    } catch {
      return String(data);
    }
  }
  if (typeof data === 'string') {
    if (
      data.includes('PNG') ||
      data.startsWith('\x89PNG') ||
      data.includes('JFIF') ||
      data.length > 500
    ) {
      return `[Binary / Image Stream (${data.length} bytes)]`;
    }
    return data;
  }
  return String(data);
};

const formatLogUrl = (config?: AxiosRequestConfig): string => {
  if (!config) return '';
  try {
    return apiClient.getUri(config);
  } catch {
    return config.url || '';
  }
};

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken =
      getInMemoryAccessToken() || useAuthStore.getState().accessToken;
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    const method = config.method ? config.method.toUpperCase() : 'GET';
    console.log(
      `[API Request] ${method} Request URL: ${formatLogUrl(config)} Token: ${
        accessToken ? `Bearer ${accessToken.slice(0, 15)}...` : 'No Token'
      } Payload:`,
      formatLogPayload(config.data),
    );
    return config;
  },
  error => Promise.reject(normalizeApiError(error)),
);

apiClient.interceptors.response.use(
  response => {
    useNetworkStore.getState().setOnline(true);
    const method = response.config?.method
      ? response.config.method.toUpperCase()
      : 'GET';
    console.log(
      `[API Response] ${method} Response URL: ${formatLogUrl(response.config)} Status: ${response.status} Payload:`,
      formatLogPayload(response.data),
    );
    return response;
  },
  async error => {
    if (!axios.isCancel(error)) {
      if (!error.response) {
        useNetworkStore.getState().setOnline(false);
      } else {
        useNetworkStore.getState().setOnline(true);
      }
    }
    const method = error.config?.method
      ? error.config.method.toUpperCase()
      : 'REQ';
    console.log(
      `[API Error] ${method} Response URL: ${formatLogUrl(error.config)} Status: ${
        error.response?.status || 'Network Error'
      } Error Payload:`,
      formatLogPayload(error.response?.data),
    );
    const originalRequest = error.config;

    const status = error.response?.status;

    const isPublicAuthEndpoint =
      originalRequest.url?.includes('/send-otp') ||
      originalRequest.url?.includes('/verify-otp') ||
      originalRequest.url?.includes('/resend-otp') ||
      originalRequest.url?.includes('/signup') ||
      originalRequest.url?.includes('/register/') ||
      originalRequest.url?.includes('/login/send') ||
      originalRequest.url?.includes('/parent/send') ||
      originalRequest.url?.includes('/refresh-token') ||
      originalRequest.url?.includes('/logout');

    if (isPublicAuthEndpoint) {
      return Promise.reject(normalizeApiError(error));
    }

    const originalNormalizedError = normalizeApiError(error);

    const isAuthError = status === 401;

    if (isAuthError && originalRequest && !originalRequest._retry) {
      if (
        originalRequest.url?.includes('/login/verify-otp') ||
        originalRequest.url?.includes('/verify-otp')
      ) {
        await useAuthStore.getState().logout();
        return Promise.reject(originalNormalizedError);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const secureTokens = await getSecureTokens();
        const refreshToken = secureTokens.refreshToken || useAuthStore.getState().refreshToken;

        if (!refreshToken) {
          processQueue(originalNormalizedError, null);
          isRefreshing = false;
          if (!useAuthStore.getState().accessToken) {
            await clearSecureTokens();
            await useAuthStore.getState().logout();
          }
          return Promise.reject(originalNormalizedError);
        }

        let res: any;
        try {
          res = await axios.post(
            `${ENV.API_BASE_URL}/api/v1/customer/auth/refresh-token`,
            { refreshToken },
          );
        } catch (err: any) {
          if (err?.response?.status === 404) {
            res = await axios.post(
              `${ENV.API_BASE_URL}/api/v1/auth/refresh-token`,
              { refreshToken },
            );
          } else {
            throw err;
          }
        }

        const newAccessToken =
          res.data?.tokens?.accessToken ||
          res.data?.accessToken ||
          res.data?.data?.accessToken ||
          res.data?.data?.tokens?.accessToken;
        const newRefreshToken =
          res.data?.tokens?.refreshToken ||
          res.data?.refreshToken ||
          res.data?.data?.refreshToken ||
          res.data?.data?.tokens?.refreshToken ||
          refreshToken;

        if (newAccessToken) {
          await setSecureTokens(newAccessToken, newRefreshToken);
          await useAuthStore
            .getState()
            .setTokens(newAccessToken, newRefreshToken);

          processQueue(null, newAccessToken);
          isRefreshing = false;

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          }
          return apiClient(originalRequest);
        } else {
          processQueue(originalNormalizedError, null);
          isRefreshing = false;
          await clearSecureTokens();
          await useAuthStore.getState().logout();
          return Promise.reject(originalNormalizedError);
        }
      } catch (refreshErr: any) {
        processQueue(originalNormalizedError, null);
        isRefreshing = false;

        const refreshStatus =
          refreshErr?.response?.status || refreshErr?.statusCode;
        if (refreshStatus === 401 || refreshStatus === 403) {
          await clearSecureTokens();
          await useAuthStore.getState().logout();
        }

        return Promise.reject(originalNormalizedError);
      }
    }

    return Promise.reject(originalNormalizedError);
  },
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../api/client';
import {
  PublicPageData,
  PublicPageListResponse,
  PublicPageResponse,
} from '../types/api/publicPageTypes';

const CACHE_KEY_PREFIX = '@welzaa_public_page_';

export const publicPageService = {
  getCachedPage: async (type: string): Promise<PublicPageData | null> => {
    try {
      const raw = await AsyncStorage.getItem(`${CACHE_KEY_PREFIX}${type}`);
      if (!raw) return null;
      return JSON.parse(raw) as PublicPageData;
    } catch {
      return null;
    }
  },

  saveCachedPage: async (type: string, data: PublicPageData): Promise<void> => {
    try {
      await AsyncStorage.setItem(
        `${CACHE_KEY_PREFIX}${type}`,
        JSON.stringify(data),
      );
    } catch (e) {
      console.warn(`[publicPageService] Failed to cache page ${type}:`, e);
    }
  },

  getPublicPage: async (type: string): Promise<PublicPageData> => {
    const cached = await publicPageService.getCachedPage(type);

    try {
      const res = await apiClient.get<PublicPageResponse>(
        `/api/v1/public/pages/${type}`,
      );

      if (res.data && res.data.success && res.data.data) {
        const remoteData = res.data.data;
        const hasChanged =
          !cached ||
          cached.updatedAt !== remoteData.updatedAt ||
          cached.version !== remoteData.version;

        if (hasChanged) {
          await publicPageService.saveCachedPage(type, remoteData);
        }

        return remoteData;
      }

      if (cached) {
        return cached;
      }

      throw new Error(res.data?.message || '');
    } catch (error: any) {
      const statusCode =
        error?.statusCode || error?.status || error?.response?.status;

      if (statusCode === 404) {
        const err: any = new Error(
          error?.message ||
            'The requested page is unpublished or does not exist.',
        );
        err.statusCode = 404;
        throw err;
      }

      if (cached) {
        return cached;
      }

      const err: any = new Error(
        error?.message || 'Failed to load page. Please try again.',
      );
      err.statusCode = statusCode || 500;
      throw err;
    }
  },

  getPublicPagesList: async (): Promise<PublicPageListResponse> => {
    const res = await apiClient.get<PublicPageListResponse>(
      '/api/v1/public/pages',
    );
    return res.data;
  },
};

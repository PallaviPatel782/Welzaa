import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SECURE_KEYS = {
  ACCESS_TOKEN: 'welzaa_access_token',
  REFRESH_TOKEN: 'welzaa_refresh_token',
};

const ASYNC_STORAGE_BACKUP_KEY = '@welzaa_secure_tokens_backup';

let memoryAccessToken: string | null = null;
let memoryRefreshToken: string | null = null;

export const setSecureTokens = async (
  accessToken: string,
  refreshToken: string,
): Promise<void> => {
  memoryAccessToken = accessToken;
  memoryRefreshToken = refreshToken;

  try {
    await AsyncStorage.setItem(
      ASYNC_STORAGE_BACKUP_KEY,
      JSON.stringify({ accessToken, refreshToken }),
    );
  } catch (error) {
    if (__DEV__) {
      console.warn('AsyncStorage token backup warning:', error);
    }
  }

  try {
    await Keychain.setGenericPassword(
      SECURE_KEYS.ACCESS_TOKEN,
      `${accessToken}|||${refreshToken}`,
      {
        service: 'com.welzaa.auth',
      },
    );
  } catch (error) {
    if (__DEV__) {
      console.warn('Keychain storage warning:', error);
    }
  }
};

export const getSecureTokens = async (): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> => {
  if (memoryAccessToken && memoryRefreshToken) {
    return { accessToken: memoryAccessToken, refreshToken: memoryRefreshToken };
  }

  try {
    const credentials = await Keychain.getGenericPassword({
      service: 'com.welzaa.auth',
    });
    if (credentials && credentials.password) {
      const [accessToken, refreshToken] = credentials.password.split('|||');
      if (accessToken) {
        memoryAccessToken = accessToken;
        memoryRefreshToken = refreshToken || null;
        return { accessToken: memoryAccessToken, refreshToken: memoryRefreshToken };
      }
    }
  } catch (error) {
    if (__DEV__) {
      console.warn('Keychain retrieval warning:', error);
    }
  }

  try {
    const backupRaw = await AsyncStorage.getItem(ASYNC_STORAGE_BACKUP_KEY);
    if (backupRaw) {
      const parsed = JSON.parse(backupRaw);
      if (parsed?.accessToken) {
        memoryAccessToken = parsed.accessToken;
        memoryRefreshToken = parsed.refreshToken || null;
        return { accessToken: memoryAccessToken, refreshToken: memoryRefreshToken };
      }
    }
  } catch (error) {
    if (__DEV__) {
      console.warn('AsyncStorage token fallback warning:', error);
    }
  }

  return { accessToken: memoryAccessToken, refreshToken: memoryRefreshToken };
};

export const clearSecureTokens = async (): Promise<void> => {
  memoryAccessToken = null;
  memoryRefreshToken = null;

  try {
    await AsyncStorage.removeItem(ASYNC_STORAGE_BACKUP_KEY);
  } catch {}

  try {
    await Keychain.resetGenericPassword({ service: 'com.welzaa.auth' });
  } catch (error) {
    if (__DEV__) {
      console.warn('Keychain reset warning:', error);
    }
  }
};

export const getInMemoryAccessToken = (): string | null => memoryAccessToken;
export const setInMemoryAccessToken = (token: string | null) => {
  memoryAccessToken = token;
};

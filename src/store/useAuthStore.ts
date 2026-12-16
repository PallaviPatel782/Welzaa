import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomerUserProfile } from '../types/api/authTypes';
import {
  setInMemoryAccessToken,
  setSecureTokens,
  clearSecureTokens,
  getSecureTokens,
} from '../utils/secureStorage';
import { resetToAuth } from '../navigation/navigationRef';
import { appQueryClient } from '../api/queryClient';
import { clearPersistedQueryCache } from '../api/queryPersister';

const USER_STORAGE_KEY = '@welzaa_user_profile';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: CustomerUserProfile | null;
  pendingMobile: string;
  pendingRegisterData: {
    mobile: string;
    referralCode?: string;
    dob?: string;
  } | null;
  pendingParentData: {
    customerId?: string;
    parentName: string;
    relationship: string;
    parentMobile: string;
    parentEmail?: string;
    consent?: boolean;
  } | null;
  authFlowType: 'login' | 'register' | null;
  isMinor: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean;
  deviceToken: string;

  initializeAuth: () => Promise<void>;
  setTokens: (
    accessToken: string | null,
    refreshToken: string | null,
  ) => Promise<void>;
  setUser: (user: CustomerUserProfile | null, options?: { replace?: boolean }) => void;
  setPendingMobile: (mobile: string) => void;
  setPendingRegisterData: (
    data: { mobile: string; referralCode?: string; dob?: string } | null,
  ) => void;
  setPendingParentData: (
    data: {
      customerId?: string;
      parentName: string;
      relationship: string;
      parentMobile: string;
      parentEmail?: string;
      consent?: boolean;
    } | null,
  ) => void;
  setAuthFlowType: (type: 'login' | 'register' | null) => void;
  setIsMinor: (isMinor: boolean) => void;
  setDeviceToken: (deviceToken: string) => void;
  logout: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  pendingMobile: '',
  pendingRegisterData: null,
  pendingParentData: null,
  authFlowType: null,
  isMinor: false,
  isAuthenticated: false,
  isInitialized: false,
  deviceToken: '',

  initializeAuth: async () => {
    try {
      const { accessToken, refreshToken } = await getSecureTokens();

      let storedUser: CustomerUserProfile | null = null;
      try {
        const rawUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (rawUser) {
          storedUser = JSON.parse(rawUser);
        }
      } catch (err) {
        console.log('🔑 [BOOT AUTH] User storage parse error:', err);
      }

      if (accessToken) {
        console.log(
          '🔑 [BOOT AUTH] Logged In Token Restored:',
          accessToken,
        );
        setInMemoryAccessToken(accessToken);
        set({
          accessToken,
          refreshToken: refreshToken || null,
          user: storedUser || null,
          isAuthenticated: true,
          isInitialized: true,
          isMinor: storedUser?.onboarding?.isMinor ?? storedUser?.isMinor ?? false,
        });
      } else {
        console.log('🔑 [BOOT AUTH] No Logged In Token found');
        set({ isInitialized: true });
      }
    } catch (err) {
      console.log('🔑 [BOOT AUTH] Storage error:', err);
      set({ isInitialized: true });
    }
  },

  setTokens: async (accessToken, refreshToken) => {
    console.log('🔑 [LOGGED IN ACCESS TOKEN]:', accessToken);
    if (refreshToken) {
      console.log('🔑 [LOGGED IN REFRESH TOKEN]:', refreshToken);
    }
    setInMemoryAccessToken(accessToken);
    if (accessToken && refreshToken) {
      await setSecureTokens(accessToken, refreshToken);
    }
    set({
      accessToken,
      refreshToken,
      isAuthenticated: !!accessToken,
    });
  },

  setUser: (user, options) => {
    const rawInput = user as any;
    const rawCustomer = rawInput?.customer
      ? {
          ...rawInput.customer,
          ...(rawInput.isOrgCustomer !== undefined
            ? { isOrgCustomer: rawInput.isOrgCustomer }
            : {}),
          ...(rawInput.organization !== undefined
            ? { organization: rawInput.organization }
            : {}),
          ...(rawInput.orgCredits !== undefined
            ? { orgCredits: rawInput.orgCredits }
            : {}),
          ...(rawInput.preventScreenCapture !== undefined
            ? { preventScreenCapture: rawInput.preventScreenCapture }
            : {}),
          ...(rawInput.allowScreenCapture !== undefined
            ? { allowScreenCapture: rawInput.allowScreenCapture }
            : {}),
        }
      : user;
    if (!rawCustomer) {
      set({ user: null });
      return;
    }

    const prevUser = get().user;
    const prevId = prevUser?._id || prevUser?.id;
    const nextId = rawCustomer?._id || rawCustomer?.id;
    const isSameUser =
      !options?.replace &&
      Boolean(
        (prevId && nextId && String(prevId) === String(nextId)) ||
          (!nextId && prevUser) ||
          (prevUser?.mobile &&
            rawCustomer?.mobile &&
            prevUser.mobile === rawCustomer.mobile),
      );

    const customer: CustomerUserProfile = isSameUser
      ? {
          ...prevUser,
          ...rawCustomer,
          isOrgCustomer:
            typeof rawCustomer.isOrgCustomer === 'boolean'
              ? rawCustomer.isOrgCustomer
              : prevUser?.isOrgCustomer,
          organization: rawCustomer.organization
            ? rawCustomer.organization
            : rawCustomer.isOrgCustomer === false
              ? null
              : prevUser?.organization || null,
          orgCredits:
            rawCustomer.orgCredits !== undefined
              ? rawCustomer.orgCredits
              : prevUser?.orgCredits,
        }
      : rawCustomer;

    set({ user: customer });

    AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(customer)).catch(() => {});

    if (customer?.onboarding?.isMinor !== undefined) {
      set({ isMinor: Boolean(customer.onboarding.isMinor) });
    } else if (customer?.isMinor !== undefined) {
      set({ isMinor: Boolean(customer.isMinor) });
    }
  },

  setPendingMobile: pendingMobile => set({ pendingMobile }),

  setPendingRegisterData: pendingRegisterData => set({ pendingRegisterData }),

  setPendingParentData: pendingParentData => set({ pendingParentData }),

  setAuthFlowType: authFlowType => set({ authFlowType }),

  setIsMinor: isMinor => set({ isMinor }),

  setDeviceToken: deviceToken => set({ deviceToken }),

  logout: async () => {
    try {
      await AsyncStorage.setItem('welzaa_has_seen_welcome', 'true');
    } catch {}

    setInMemoryAccessToken(null);
    try {
      await clearSecureTokens();
    } catch {}

    try {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
    } catch {}

    try {
      appQueryClient.clear();
      await clearPersistedQueryCache();
    } catch (e) {
      console.log('🔑 [LOGOUT] QueryClient clear error:', e);
    }

    try {
      const { useAddressStore } = require('./useAddressStore');
      await useAddressStore.getState().clearAddresses();
    } catch (e) {
      console.log('🔑 [LOGOUT] Address clear error:', e);
    }

    try {
      const { useCallStore } = require('./useCallStore');
      useCallStore.getState().endCall();
    } catch {}

    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      pendingMobile: '',
      pendingRegisterData: null,
      pendingParentData: null,
      authFlowType: null,
      isMinor: false,
      isAuthenticated: false,
      deviceToken: '',
    });
    resetToAuth();
  },
}));

export default useAuthStore;

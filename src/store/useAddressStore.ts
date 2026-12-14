import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { profileService } from '../services/profileService';
import useAuthStore from './useAuthStore';
import {
  CreateAddressPayload,
  UpdateAddressPayload,
} from '../types/api/profileTypes';
import { handleMutationSuccess, handleMutationError } from '../utils/error';

const showApiSuccess = handleMutationSuccess;
const showApiError = handleMutationError;

export interface SavedAddress {
  id: string;
  title: string;
  fullAddress: string;
  addressLine?: string;
  label?: string;
  village?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
}

const STORAGE_KEY = '@welzaa_saved_addresses';

export const mapBackendToSavedAddress = (item: any): SavedAddress => {
  const id = item.id || item._id || item.addressId || '';
  const rawAddressLine =
    item.addressLine || item.fullAddress || item.label || '';

  const extraParts = [
    item.village && !rawAddressLine.includes(item.village) ? item.village : '',
    item.city && !rawAddressLine.includes(item.city) ? item.city : '',
    item.state && !rawAddressLine.includes(item.state) ? item.state : '',
    item.pincode && !rawAddressLine.includes(item.pincode) ? item.pincode : '',
  ].filter(Boolean);

  const fullAddress =
    extraParts.length > 0
      ? `${rawAddressLine}, ${extraParts.join(', ')}`
      : rawAddressLine;

  return {
    id: String(id),
    title: item.title || 'Home',
    addressLine: item.addressLine || rawAddressLine,
    fullAddress: fullAddress || rawAddressLine,
    label:
      item.label ||
      item.addressLine ||
      item.village ||
      item.city ||
      rawAddressLine,
    village: item.village || '',
    city: item.city || '',
    state: item.state || '',
    pincode: item.pincode || '',
    country: item.country || 'India',
    latitude: item.latitude !== undefined ? Number(item.latitude) : undefined,
    longitude:
      item.longitude !== undefined ? Number(item.longitude) : undefined,
    isDefault: Boolean(item.isDefault || item.makeDefault),
  };
};

const INITIAL_DEFAULT_ADDRESSES: SavedAddress[] = [];

interface AddressState {
  addresses: SavedAddress[];
  defaultAddressId: string;
  isInitialized: boolean;
  isLoading: boolean;

  initialize: () => Promise<void>;
  fetchAddresses: () => Promise<SavedAddress[] | void>;
  setDefaultAddress: (id: string) => Promise<void>;
  addAddress: (
    address: Partial<SavedAddress> & {
      fullAddress?: string;
      addressLine?: string;
    },
    setAsDefault?: boolean,
  ) => Promise<SavedAddress | null>;
  updateAddress: (
    id: string,
    updated: Partial<Omit<SavedAddress, 'id'>>,
  ) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  getDefaultAddress: () => SavedAddress | null;
  clearAddresses: () => Promise<void>;
}

export const useAddressStore = create<AddressState>((set, get) => ({
  addresses: INITIAL_DEFAULT_ADDRESSES,
  defaultAddressId: '',
  isInitialized: false,
  isLoading: false,

  fetchAddresses: async () => {
    try {
      set({ isLoading: true });
      const res = await profileService.getAddresses();
      const rawList = res.data;
      if (Array.isArray(rawList)) {
        const mapped = rawList.map(mapBackendToSavedAddress);
        const defaultItem = mapped.find(a => a.isDefault) || mapped[0];
        set({
          addresses: mapped,
          defaultAddressId: defaultItem?.id || '',
          isInitialized: true,
          isLoading: false,
        });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      }
      set({ isLoading: false });
    } catch (err) {
      console.log('[useAddressStore] fetchAddresses error:', err);
      set({ isLoading: false });
    }
  },

  initialize: async () => {
    if (get().isInitialized && get().addresses.length > 0) {
      return;
    }
    if (get().isLoading) {
      return;
    }
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const defaultItem =
            parsed.find((a: SavedAddress) => a.isDefault) || parsed[0];
          set({
            addresses: parsed,
            defaultAddressId: defaultItem?.id || '',
            isInitialized: true,
          });
        }
      }
    } catch {}

    if (!get().isInitialized || get().addresses.length === 0) {
      await get().fetchAddresses();
      set({ isInitialized: true });
    }
  },

  setDefaultAddress: async (id: string) => {
    const { addresses } = get();
    const target = addresses.find(a => a.id === id);
    if (!target) return;

    const updated = addresses.map(a => ({
      ...a,
      isDefault: a.id === id,
    }));
    const targetIndex = updated.findIndex(a => a.id === id);
    if (targetIndex > 0) {
      const [targetAddress] = updated.splice(targetIndex, 1);
      updated.unshift(targetAddress);
    }
    set({ addresses: updated, defaultAddressId: id });

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}

    const currentUser = useAuthStore.getState().user;
    if (currentUser) {
      useAuthStore.getState().setUser({
        ...currentUser,
        location: {
          label: target.label || target.fullAddress,
          village: target.village || target.city || '',
          pincode: target.pincode || '',
          latitude: target.latitude || 0,
          longitude: target.longitude || 0,
        },
        city: target.city || currentUser.city,
        state: target.state || currentUser.state,
      });
    }

    try {
      const res = await profileService.setDefaultAddress(id);
      const backendAddresses = (res?.data as any)?.addresses || res?.data;
      if (Array.isArray(backendAddresses) && backendAddresses.length > 0) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const serverDefault = mapped.find(a => a.isDefault);
        const activeDefaultId = serverDefault ? serverDefault.id : id;
        set({ addresses: mapped, defaultAddressId: activeDefaultId });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
      }
      showApiSuccess(res);
    } catch (err) {
      console.log('[useAddressStore] setDefaultAddress backend error:', err);
      showApiError(err);
    }
  },

  addAddress: async (addressData, setAsDefault = true) => {
    const addressLine =
      addressData.addressLine ||
      addressData.fullAddress ||
      addressData.label ||
      '';

    const payload: CreateAddressPayload = {
      title: addressData.title || 'Home',
      addressLine,
      village: addressData.village || '',
      city: addressData.city || '',
      state: addressData.state || '',
      pincode: addressData.pincode || '',
      country: addressData.country || 'India',
      latitude: addressData.latitude || 0,
      longitude: addressData.longitude || 0,
      makeDefault: setAsDefault,
    };

    let createdAddress: SavedAddress | null = null;

    try {
      const res = await profileService.addAddress(payload);
      showApiSuccess(res);
      const resData = res?.data;
      const backendAddresses = (resData as any)?.addresses || resData;
      if (Array.isArray(backendAddresses) && backendAddresses.length > 0) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const def = mapped.find(a => a.isDefault) || mapped[0];
        set({
          addresses: mapped,
          defaultAddressId: def?.id || '',
        });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        createdAddress =
          mapped.find(a => a.addressLine === addressLine) || mapped[0];
      }
    } catch (err) {
      console.log('[useAddressStore] addAddress backend error:', err);
      showApiError(err);
    }

    if (createdAddress && setAsDefault) {
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setUser({
          ...currentUser,
          location: {
            label: createdAddress.label || createdAddress.fullAddress,
            village: createdAddress.village || createdAddress.city || '',
            pincode: createdAddress.pincode || '',
            latitude: createdAddress.latitude || 0,
            longitude: createdAddress.longitude || 0,
          },
          city: createdAddress.city || currentUser.city,
          state: createdAddress.state || currentUser.state,
        });
      }
    }

    return createdAddress;
  },

  updateAddress: async (id, updatedFields) => {
    const { addresses } = get();
    const current = addresses.find(a => a.id === id);
    if (!current) return;

    const payload: UpdateAddressPayload = {
      title: updatedFields.title || current.title,
      addressLine:
        updatedFields.addressLine ||
        updatedFields.fullAddress ||
        current.addressLine ||
        current.fullAddress,
      village:
        updatedFields.village !== undefined
          ? updatedFields.village
          : current.village,
      city:
        updatedFields.city !== undefined ? updatedFields.city : current.city,
      state:
        updatedFields.state !== undefined ? updatedFields.state : current.state,
      pincode:
        updatedFields.pincode !== undefined
          ? updatedFields.pincode
          : current.pincode,
      country:
        updatedFields.country !== undefined
          ? updatedFields.country
          : current.country || 'India',
      latitude:
        updatedFields.latitude !== undefined
          ? updatedFields.latitude
          : current.latitude,
      longitude:
        updatedFields.longitude !== undefined
          ? updatedFields.longitude
          : current.longitude,
    };

    const updated = addresses.map(a =>
      a.id === id
        ? {
            ...a,
            ...updatedFields,
            title: payload.title || a.title,
            addressLine: payload.addressLine || a.addressLine,
            fullAddress: payload.addressLine || a.fullAddress,
          }
        : a,
    );
    set({ addresses: updated });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}

    try {
      const res = await profileService.updateAddress(id, payload);
      showApiSuccess(res);
      const resData = res?.data;
      const backendAddresses = (resData as any)?.addresses || resData;
      if (Array.isArray(backendAddresses) && backendAddresses.length > 0) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const def = mapped.find(a => a.isDefault) || mapped[0];
        set({
          addresses: mapped,
          defaultAddressId: def?.id || '',
        });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
      }
    } catch (err) {
      console.log('[useAddressStore] updateAddress backend error:', err);
      showApiError(err);
    }
  },

  removeAddress: async id => {
    const { addresses, defaultAddressId } = get();
    const filtered = addresses.filter(a => a.id !== id);

    let nextDefaultId = defaultAddressId;
    if (defaultAddressId === id && filtered.length > 0) {
      filtered[0].isDefault = true;
      nextDefaultId = filtered[0].id;
    }

    set({ addresses: filtered, defaultAddressId: nextDefaultId });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch {}

    try {
      const res = await profileService.deleteAddress(id);
      showApiSuccess(res);
      const resData = res?.data;
      const backendAddresses = (resData as any)?.addresses || resData;
      if (Array.isArray(backendAddresses)) {
        const mapped = backendAddresses.map(mapBackendToSavedAddress);
        const def = mapped.find(a => a.isDefault) || mapped[0];
        set({
          addresses: mapped,
          defaultAddressId: def?.id || '',
        });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
      }
    } catch (err) {
      console.log('[useAddressStore] removeAddress backend error:', err);
      showApiError(err);
    }
  },

  getDefaultAddress: () => {
    const { addresses, defaultAddressId } = get();
    if (!addresses || addresses.length === 0) return null;
    return (
      addresses.find(a => a.id === defaultAddressId) ||
      addresses.find(a => a.isDefault) ||
      addresses[0] ||
      null
    );
  },

  clearAddresses: async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.log('[useAddressStore] clearAddresses error:', e);
    }
    set({
      addresses: [],
      defaultAddressId: '',
      isInitialized: false,
      isLoading: false,
    });
  },
}));

export default useAddressStore;

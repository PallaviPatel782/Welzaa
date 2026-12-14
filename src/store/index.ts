export const initialGlobalState = {
  isAuthenticated: false,
  user: null,
};

export { default as useAuthStore } from './useAuthStore';
export { useUIStore } from './useUIStore';
export { useAddressStore, default as useAddressStoreDefault } from './useAddressStore';
export type { SavedAddress } from './useAddressStore';
export { useCallStore } from './useCallStore';
export type { ActiveCallSession } from './useCallStore';
export { useNetworkStore } from './useNetworkStore';

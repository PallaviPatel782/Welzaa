import { AppState, AppStateStatus } from 'react-native';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { create } from 'zustand';
import { onlineManager } from '@tanstack/react-query';
import { ENV } from '../config/env';
import { appQueryClient } from '../api/queryClient';

interface NetworkState {
  isOnline: boolean;
  showBackOnline: boolean;
  isChecking: boolean;
  connectionType: string | null;
  lastCheckedAt: number | null;
  setOnline: (online: boolean, connectionType?: string | null) => void;
  dismissBackOnline: () => void;
  checkConnection: () => Promise<boolean>;
  startMonitoring: () => () => void;
}

let backOnlineTimer: ReturnType<typeof setTimeout> | null = null;
let offlinePollTimer: ReturnType<typeof setInterval> | null = null;

const clearBackOnlineTimer = () => {
  if (backOnlineTimer) {
    clearTimeout(backOnlineTimer);
    backOnlineTimer = null;
  }
};

const clearOfflinePollTimer = () => {
  if (offlinePollTimer) {
    clearInterval(offlinePollTimer);
    offlinePollTimer = null;
  }
};

const isStateReachable = (state: NetInfoState): boolean | null => {
  if (state.isConnected === null) return null;
  if (state.isConnected === false) return false;
  if (state.isInternetReachable === false) return false;
  return true;
};

export const useNetworkStore = create<NetworkState>((set, get) => {
  const ensureOfflinePolling = () => {
    if (offlinePollTimer) return;
    offlinePollTimer = setInterval(() => {
      if (!get().isOnline) {
        get().checkConnection();
      } else {
        clearOfflinePollTimer();
      }
    }, 5000);
  };

  const handleNetInfoState = (state: NetInfoState) => {
    const reachable = isStateReachable(state);
    if (reachable === null) {
      set({ connectionType: state.type });
      return;
    }
    get().setOnline(reachable, state.type);
  };

  return {
    isOnline: true,
    showBackOnline: false,
    isChecking: false,
    connectionType: null,
    lastCheckedAt: null,

    dismissBackOnline: () => {
      clearBackOnlineTimer();
      set({ showBackOnline: false });
    },

    setOnline: (online: boolean, connectionType?: string | null) => {
      const wasOnline = get().isOnline;
      const nextType =
        connectionType !== undefined ? connectionType : get().connectionType;

      onlineManager.setOnline(online);

      if (!online) {
        clearBackOnlineTimer();
        set({
          isOnline: false,
          showBackOnline: false,
          isChecking: false,
          connectionType: nextType,
          lastCheckedAt: Date.now(),
        });
        ensureOfflinePolling();
        return;
      }

      clearOfflinePollTimer();

      if (!wasOnline) {
        clearBackOnlineTimer();
        set({
          isOnline: true,
          showBackOnline: true,
          isChecking: false,
          connectionType: nextType,
          lastCheckedAt: Date.now(),
        });

        appQueryClient
          .invalidateQueries({ refetchType: 'active' })
          .catch(() => {});

        backOnlineTimer = setTimeout(() => {
          set({ showBackOnline: false });
        }, 3000);
      } else {
        set({
          isOnline: true,
          isChecking: false,
          connectionType: nextType,
          lastCheckedAt: Date.now(),
        });
      }
    },

    checkConnection: async () => {
      if (get().isChecking) {
        return get().isOnline;
      }

      set({ isChecking: true });
      try {
        const netState = await NetInfo.refresh();
        const reachable = isStateReachable(netState);

        if (reachable === false) {
          get().setOnline(false, netState.type);
          return false;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4500);
        try {
          await fetch(ENV.API_BASE_URL, {
            method: 'HEAD',
            cache: 'no-store',
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          get().setOnline(true, netState.type);
          return true;
        } catch {
          clearTimeout(timeoutId);
          get().setOnline(false, netState.type);
          return false;
        }
      } catch {
        get().setOnline(false);
        return false;
      }
    },

    startMonitoring: () => {
      const unsubscribeNetInfo = NetInfo.addEventListener(handleNetInfoState);

      NetInfo.fetch()
        .then(handleNetInfoState)
        .catch(() => {});

      const handleAppStateChange = (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          NetInfo.refresh()
            .then(handleNetInfoState)
            .catch(() => {});
        }
      };

      const appStateSub = AppState.addEventListener('change', handleAppStateChange);

      return () => {
        unsubscribeNetInfo();
        appStateSub.remove();
        clearBackOnlineTimer();
        clearOfflinePollTimer();
      };
    },
  };
});

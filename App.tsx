import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { appQueryClient } from './src/api/queryClient';
import {
  hydrateQueryCache,
  setupQueryCachePersistence,
} from './src/api/queryPersister';
import { RootNavigator } from './src/navigation';
import { AppToast } from './src/components/common/Toast/AppToast';
import { AppDialog } from './src/components/common/AppDialog/AppDialog';
import useAuthStore from './src/store/useAuthStore';
import { useNetworkStore } from './src/store/useNetworkStore';
import {
  setupNotificationListeners,
  syncFcmTokenWithBackend,
} from './src/utils/notificationService';

if (!__DEV__) {
  console.log = () => {};
  console.info = () => {};
  console.warn = () => {};
  console.debug = () => {};
  console.error = () => {};
}

function App() {
  useEffect(() => {
    hydrateQueryCache(appQueryClient);
    const cleanupPersistence = setupQueryCachePersistence(appQueryClient);
    const cleanupNetwork = useNetworkStore.getState().startMonitoring();
    const cleanupListeners = setupNotificationListeners();

    useAuthStore
      .getState()
      .initializeAuth()
      .then(() => {
        syncFcmTokenWithBackend();
      });

    return () => {
      cleanupListeners?.();
      cleanupPersistence();
      cleanupNetwork();
    };
  }, []);

  return (
    <QueryClientProvider client={appQueryClient}>
      <SafeAreaProvider>
        <RootNavigator />
        <AppToast />
        <AppDialog />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

export default App;

import notifee, {
  AndroidImportance,
  EventType,
  Event,
} from '@notifee/react-native';
import {
  getMessaging,
  getToken,
  onMessage,
  onTokenRefresh,
  setBackgroundMessageHandler,
  getInitialNotification,
  onNotificationOpenedApp,
  RemoteMessage,
} from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform, NativeModules } from 'react-native';
import { StackActions } from '@react-navigation/native';
import { profileService } from '../services/profileService';
import useAuthStore from '../store/useAuthStore';
import { useCallStore } from '../store/useCallStore';
import { navigationRef } from '../navigation/navigationRef';
import { appQueryClient } from '../api/queryClient';
import { queryKeys } from '../hooks/queries/queryKeys';
import { showApiToast } from './error';
import { theme } from '../config/theme';

export const DEFAULT_CHANNEL_ID = 'welzaa_default_channel';

let lastSyncedToken: string | null = null;
let lastClickTime = 0;
let lastClickKey = '';
let pendingInitialNotification: Record<string, any> | null = null;
let isMainAppReady = false;

export const setMainAppReady = (ready: boolean) => {
  isMainAppReady = ready;
};

export const getPendingInitialNotification = () => {
  return pendingInitialNotification;
};

export const consumePendingNotification = () => {
  const data = pendingInitialNotification;
  pendingInitialNotification = null;
  return data;
};

export const handleNotificationClick = (data?: Record<string, any>) => {
  try {
    if (!navigationRef.isReady()) {
      console.log('⚠️ [NotificationClick] Navigation container not ready, storing pending');
      pendingInitialNotification = data || null;
      return;
    }

    const isAuthenticated = !!useAuthStore.getState().accessToken;
    if (!isAuthenticated) {
      console.log('ℹ️ [NotificationClick] User not authenticated, skipping deep link');
      return;
    }

    const now = Date.now();
    const notifKey = `${data?.notificationId || ''}_${data?.id || ''}_${data?.sessionId || data?.bookingId || ''}_${data?.type || ''}`;
    if (now - lastClickTime < 1500 && lastClickKey === notifKey) {
      console.log('ℹ️ [NotificationClick] Ignored duplicate click event within 1.5s');
      return;
    }
    lastClickTime = now;
    lastClickKey = notifKey;

    if (!data) {
      (navigationRef.navigate as any)('Notification');
      return;
    }

    const type = (data.type || '').toLowerCase();
    const sessionId = data.sessionId || data.bookingId;
    const screen = data.screen;

    console.log('🔔 [NotificationClick] Navigating for type:', type, 'sessionId:', sessionId, 'screen:', screen);

    if (screen && typeof screen === 'string') {
      try {
        (navigationRef.navigate as any)(screen, data.params || data);
        return;
      } catch {
      }
    }

    if (
      type.includes('session') ||
      type.includes('booking') ||
      type.includes('appointment') ||
      type.includes('consultation')
    ) {
      if (sessionId) {
        if (type.includes('chat')) {
          (navigationRef.navigate as any)('SessionChat', {
            session: { id: sessionId },
            bookingId: sessionId,
          });
        } else {
          (navigationRef.navigate as any)('SessionDetails', {
            session: { id: sessionId },
            bookingId: sessionId,
          });
        }
      } else {
        (navigationRef.navigate as any)('Main', { screen: 'Session' });
      }
      return;
    }

    if (
      type.includes('wallet') ||
      type.includes('payment') ||
      type.includes('refund') ||
      type.includes('topup')
    ) {
      if (data.transactionId) {
        (navigationRef.navigate as any)('TransactionDetails', {
          transactionId: data.transactionId,
        });
      } else {
        (navigationRef.navigate as any)('Wallet');
      }
      return;
    }

    if (type.includes('referral') || type.includes('refer')) {
      (navigationRef.navigate as any)('ReferAFriend');
      return;
    }

    if (type.includes('article')) {
      if (data.article) {
        (navigationRef.navigate as any)('WellnessArticleDetail', {
          article: data.article,
        });
      } else {
        (navigationRef.navigate as any)('Main', { screen: 'Home' });
      }
      return;
    }

    if (type.includes('journal')) {
      (navigationRef.navigate as any)('JournalEntries');
      return;
    }

    (navigationRef.navigate as any)('Notification');
  } catch (error) {
    console.error('❌ [NotificationClick] Error navigating on click:', error);
  }
};

export const createNotificationChannel = async () => {
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: DEFAULT_CHANNEL_ID,
      name: 'Welzaa Notifications',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });
  }
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        {
          title: 'Notification Permission',
          message:
            'Welzaa needs notification permission to alert you about sessions, articles, and updates.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        },
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('⚠️ [Notification] Android POST_NOTIFICATIONS permission denied');
        return false;
      }
    }

    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= 1;
  } catch (error) {
    console.error('❌ [Notification] Error requesting notification permissions:', error);
    return false;
  }
};

const recentDisplayedNotifications = new Map<string, number>();
const DEDUPE_WINDOW_MS = 3000;

const getNotificationDedupeId = (
  remoteMessage: RemoteMessage,
  title: string,
  body: string,
): string => {
  if (remoteMessage?.data?.notificationId) {
    return String(remoteMessage.data.notificationId);
  }
  if (remoteMessage?.messageId) {
    return remoteMessage.messageId;
  }
  const sessionId = remoteMessage?.data?.sessionId || remoteMessage?.data?.bookingId;
  const type = remoteMessage?.data?.type || remoteMessage?.data?.action;
  if (sessionId) {
    return `${type || 'notif'}_${sessionId}`;
  }
  if (title || body) {
    const rawKey = `${title}_${body}`.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    return `notif_${rawKey.substring(0, 60)}`;
  }
  return `notif_${Date.now()}`;
};

export const displayLocalNotification = async (remoteMessage: RemoteMessage) => {
  try {
    await createNotificationChannel();

    const title =
      remoteMessage?.notification?.title ||
      (remoteMessage?.data?.title as string) ||
      'Welzaa';
    const body =
      remoteMessage?.notification?.body ||
      (remoteMessage?.data?.body as string) ||
      (remoteMessage?.data?.message as string) ||
      '';

    const notifId = getNotificationDedupeId(remoteMessage, title, body);

    const now = Date.now();
    const lastSeen = recentDisplayedNotifications.get(notifId);

    if (lastSeen && now - lastSeen < DEDUPE_WINDOW_MS) {
      console.log('ℹ️ [Notification] Ignored duplicate notification within window:', notifId);
      return;
    }

    if (recentDisplayedNotifications.size > 50) {
      for (const [key, time] of recentDisplayedNotifications.entries()) {
        if (now - time > 60000) {
          recentDisplayedNotifications.delete(key);
        }
      }
    }

    recentDisplayedNotifications.set(notifId, now);

    await notifee.displayNotification({
      id: notifId,
      title,
      body,
      data: (remoteMessage?.data as Record<string, any>) || {},
      android: {
        channelId: DEFAULT_CHANNEL_ID,
        smallIcon: 'ic_notification',
        largeIcon: 'ic_launcher',
        color: theme.colors.purple,
        pressAction: {
          id: 'default',
        },
        importance: AndroidImportance.HIGH,
      },
      ios: {
        sound: 'default',
      },
    });
  } catch (error) {
    console.error('❌ [Notification] Error displaying local notification:', error);
  }
};

export const syncFcmTokenWithBackend = async (): Promise<string | null> => {
  try {
    const token = useAuthStore.getState().accessToken;
    if (!token) {
      console.log('ℹ️ [Notification] Skip token sync: User not logged in');
      return null;
    }

    const messagingInstance = getMessaging();

    await requestNotificationPermission();

    const fcmToken = await getToken(messagingInstance).catch((err: any) => {
      if (err?.code === 'messaging/unregistered' || err?.message?.includes('unregistered')) {
        console.log('ℹ️ [iOS FCM] APNs unavailable on Simulator. Real devices will register with APNs automatically.');
      } else {
        console.log('ℹ️ [FCM] Notice retrieving token:', err?.message || err);
      }
      return null;
    });

    if (fcmToken) {
      if (lastSyncedToken === fcmToken) {
        console.log('ℹ️ [FCM] Token already synced for session');
        return fcmToken;
      }

      console.log('🔥 [FCM] Current Token:', fcmToken);

      const platform = Platform.OS === 'ios' ? 'ios' : 'android';
      await profileService.updateDeviceToken({
        token: fcmToken,
        platform,
      });

      lastSyncedToken = fcmToken;
      useAuthStore.getState().setDeviceToken(fcmToken);
      console.log('✅ [Notification] FCM token synced with backend');
      return fcmToken;
    }
  } catch (error: any) {
    console.log('ℹ️ [Notification] FCM token sync skipped or failed:', error?.message || error);
  }
  return null;
};

export const checkInitialNotification = async () => {
  try {
    const messagingInstance = getMessaging();
    const initialFCM = await getInitialNotification(messagingInstance).catch(() => null);
    const initialNotifee = await notifee.getInitialNotification().catch(() => null);

    const data = initialNotifee?.notification?.data || initialFCM?.data;

    if (data && (initialFCM || initialNotifee)) {
      console.log('🚀 [Notification] App opened from killed state notification:', data);
      pendingInitialNotification = data;

      if (isMainAppReady && navigationRef.isReady() && !!useAuthStore.getState().accessToken) {
        const notifData = consumePendingNotification();
        if (notifData) {
          handleNotificationClick(notifData);
        }
      }
    }
  } catch (error) {
    console.log('Error checking initial notification:', error);
  }
};

const isSessionTerminatedPayload = (remoteMessage?: RemoteMessage): boolean => {
  const data = (remoteMessage?.data || {}) as Record<string, any>;
  const type = String(data.type || data.action || data.event || '').toLowerCase();
  const title = String(
    remoteMessage?.notification?.title || data.title || '',
  ).toLowerCase();
  const body = String(
    remoteMessage?.notification?.body || data.body || data.message || '',
  ).toLowerCase();
  const combined = `${type} ${title} ${body}`;

  return (
    combined.includes('session_end') ||
    combined.includes('session end') ||
    combined.includes('session has ended') ||
    combined.includes('ended the session') ||
    combined.includes('session_complet') ||
    combined.includes('session complet') ||
    combined.includes('call_end') ||
    combined.includes('call end') ||
    combined.includes('session_cancel')
  );
};

const refreshLiveQueriesFromNotification = (remoteMessage?: RemoteMessage) => {
  try {
    appQueryClient.invalidateQueries({ queryKey: queryKeys.home.all });
    appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.all });
    appQueryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });

    const data = (remoteMessage?.data || {}) as Record<string, any>;
    const targetSessionId = String(
      data.sessionId || data.bookingId || data.id || '',
    );
    if (targetSessionId) {
      appQueryClient.invalidateQueries({
        queryKey: queryKeys.sessions.detail(targetSessionId),
      });
    }

    const activeCall = useCallStore.getState().activeCall;
    if (activeCall && isSessionTerminatedPayload(remoteMessage)) {
      const matchesCall =
        !targetSessionId || String(activeCall.sessionId) === targetSessionId;
      if (matchesCall) {
        if (Platform.OS === 'android') {
          try {
            NativeModules.PipModule?.setVideoCallActive?.(false);
          } catch {}
        }
        const sess = activeCall.session;
        const onVideoRoute =
          navigationRef.isReady() &&
          navigationRef.getCurrentRoute()?.name === 'VideoCall';
        useCallStore.getState().endCall();
        showApiToast('info', 'This consultation session has ended.');
        if (onVideoRoute && navigationRef.isReady()) {
          if (sess) {
            navigationRef.dispatch(
              StackActions.replace('SessionDetails', { session: sess }),
            );
          } else if (navigationRef.canGoBack()) {
            navigationRef.goBack();
          } else {
            (navigationRef.navigate as any)('Main', { screen: 'Session' });
          }
        }
      }
    }
  } catch {}
};

export const setupNotificationListeners = () => {
  createNotificationChannel();

  checkInitialNotification();

  let unsubscribeForeground = () => {};
  let unsubscribeTokenRefresh = () => {};
  let unsubscribeNotificationOpenedApp = () => {};

  try {
    const messagingInstance = getMessaging();

    unsubscribeForeground = onMessage(
      messagingInstance,
      async (remoteMessage: RemoteMessage) => {
        console.log('📩 [FCM] Foreground notification received:', remoteMessage);
        refreshLiveQueriesFromNotification(remoteMessage);
        await displayLocalNotification(remoteMessage);
      },
    );

    unsubscribeTokenRefresh = onTokenRefresh(
      messagingInstance,
      async (newToken: string) => {
        console.log('🔄 [FCM] Token refreshed:', newToken);
        const userToken = useAuthStore.getState().accessToken;
        if (userToken) {
          const platform = Platform.OS === 'ios' ? 'ios' : 'android';
          await profileService.updateDeviceToken({
            token: newToken,
            platform,
          });
          lastSyncedToken = newToken;
          useAuthStore.getState().setDeviceToken(newToken);
        }
      },
    );

    unsubscribeNotificationOpenedApp = onNotificationOpenedApp(
      messagingInstance,
      (remoteMessage: RemoteMessage) => {
        console.log('📱 [FCM] Notification opened app from background:', remoteMessage);
        refreshLiveQueriesFromNotification(remoteMessage);
        handleNotificationClick(remoteMessage?.data);
      },
    );
  } catch (error) {
    console.warn('⚠️ [Notification] FCM listeners setup notice:', error);
  }

  const unsubscribeNotifeeForeground = notifee.onForegroundEvent(
    ({ type, detail }: Event) => {
      if (type === EventType.PRESS) {
        console.log(
          '👇 [Notifee] Notification tapped in foreground',
          detail.notification?.data,
        );
        handleNotificationClick(detail.notification?.data);
      }
    },
  );

  const unsubscribeAuthStore = useAuthStore.subscribe((state, prevState) => {
    if (!prevState.accessToken && state.accessToken) {
      syncFcmTokenWithBackend();
    }
  });

  return () => {
    unsubscribeForeground();
    unsubscribeTokenRefresh();
    unsubscribeNotificationOpenedApp();
    unsubscribeNotifeeForeground();
    unsubscribeAuthStore();
  };
};

notifee.onBackgroundEvent(async ({ type, detail }: Event) => {
  if (type === EventType.PRESS) {
    console.log(
      '👇 [Notifee] Notification tapped in background/killed state',
      detail.notification?.data,
    );
    const data = detail.notification?.data;
    if (data) {
      pendingInitialNotification = data;
      if (
        isMainAppReady &&
        navigationRef.isReady() &&
        !!useAuthStore.getState().accessToken
      ) {
        const notifData = consumePendingNotification();
        if (notifData) {
          handleNotificationClick(notifData);
        }
      }
    }
  }
});

try {
  const messagingInstance = getMessaging();
  setBackgroundMessageHandler(
    messagingInstance,
    async (remoteMessage: RemoteMessage) => {
      console.log('🌙 [FCM] Background message received:', remoteMessage);
      if (!remoteMessage.notification) {
        await displayLocalNotification(remoteMessage);
      }
    },
  );
} catch (error) {
  console.log('Background message handler registration error:', error);
}

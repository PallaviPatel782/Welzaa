import React, { useEffect, useCallback, useRef, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { ENV } from '../../../../config/env';
import { useCallStore } from '../../../../store/useCallStore';
import { theme } from '../../../../config/theme';

export const VideoCallScreen: React.FC = () => {
  const route = useRoute<any>();

  const session = useMemo(() => route.params?.session || {}, [route.params?.session]);
  const sessionId: string =
    session._id ||
    session.id ||
    (session.bookingId && /^[0-9a-fA-F]{24}$/.test(String(session.bookingId))
      ? session.bookingId
      : '') ||
    session.bookingId ||
    '';
  const participantName = session.expert?.name || session.doctorName || 'Expert';
  const initialToken: string =
    session.token || session.livekitToken || session.accessToken || '';
  const initialServerUrl: string =
    session.wsUrl || session.serverUrl || session.livekitUrl || session.url || ENV.LIVEKIT_WS_URL;
  const initialCameraOn: boolean = route.params?.initialCameraOn ?? true;
  const initialMicOn: boolean = route.params?.initialMicOn ?? true;

  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const state = useCallStore.getState();
    const isSameActiveCall =
      Boolean(state.activeCall) &&
      (!sessionId || state.activeCall?.sessionId === sessionId);

    if (isSameActiveCall) {
      state.maximizeCall();
    } else {
      state.startCall({
        session,
        sessionId,
        participantName,
        token: initialToken,
        serverUrl: initialServerUrl,
        initialCameraOn,
        initialMicOn,
      });
    }
  }, [
    session,
    sessionId,
    participantName,
    initialToken,
    initialServerUrl,
    initialCameraOn,
    initialMicOn,
  ]);

  useFocusEffect(
    useCallback(() => {
      const state = useCallStore.getState();
      if (state.activeCall && (!sessionId || state.activeCall.sessionId === sessionId)) {
        state.maximizeCall();
      }
      return () => {
        const current = useCallStore.getState();
        if (current.activeCall) {
          current.minimizeCall();
        }
      };
    }, [sessionId]),
  );

  return <View style={styles.container} />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.callBackdrop,
  },
});

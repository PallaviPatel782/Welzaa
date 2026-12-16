import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
  StyleSheet,
  DeviceEventEmitter,
  NativeModules,
  Linking,
  Animated,
  PanResponder,
  useWindowDimensions,
  type Permission,
} from 'react-native';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Track, ConnectionState, ParticipantEvent, RoomEvent } from 'livekit-client';
import {
  LiveKitRoom,
  VideoTrack,
  useTracks,
  useLocalParticipant,
  useRemoteParticipants,
  useRoomContext,
  AudioSession,
  AndroidAudioTypePresets,
  useConnectionState,
} from '@livekit/react-native';
import { AppHeader, AppText, ExpertAvatar } from '../common';
import { theme } from '../../config/theme';
import { ENV } from '../../config/env';
import { useCallStore } from '../../store/useCallStore';
import { navigationRef } from '../../navigation/navigationRef';
import { appQueryClient } from '../../api/queryClient';
import { queryKeys } from '../../hooks/queries/queryKeys';
import {
  useExitSessionMutation,
  useEndSessionMutation,
  useJoinBookingMutation,
  useSessionDetailQuery,
  useChatHistoryQuery,
} from '../../hooks';
import { showApiToast, getErrorMessage, showAppAlert } from '../../utils/error';
import { styles as callStyles } from '../../screens/main/session/videoCall/styles';

import VideoIconSvg from '../../assets/icons/videoIcon.svg';
import CameraOffIconSvg from '../../assets/icons/cameraOffIcon.svg';
import CameraIconSvg from '../../assets/icons/cameraIcon.svg';
import MicIconSvg from '../../assets/icons/micIcon.svg';
import MicOffIconSvg from '../../assets/icons/micOffIcon.svg';
import SpeakerIconSvg from '../../assets/icons/speakerIcon.svg';
import ChatBubbleIconSvg from '../../assets/icons/chatBubbleIcon.svg';
import ClockIconSvg from '../../assets/icons/clockIcon.svg';
import HeadsetIconSvg from '../../assets/icons/headsetIcon.svg';
import PhoneCallIconSvg from '../../assets/icons/phoneCallIcon.svg';

interface ActiveRoomContentProps {
  session: any;
  sessionId: string;
  participantName: string;
  initialCameraOn: boolean;
  initialMicOn: boolean;
  isCallScreenVisible: boolean;
  isInPipMode: boolean;
  hasUnreadChat: boolean;
  startedAt: number | null;
  topInset: number;
  onExitPress: () => void;
  onPermanentEndDirect: () => void;
  onAutoTimeExpired: () => void;
  onRefreshSessionDetail: () => void;
  onReconnectPress: () => void;
  onChatPress: () => void;
  onMaximizePress: () => void;
  onNewRemoteMessage: () => void;
}

const ActiveRoomContent: React.FC<ActiveRoomContentProps> = ({
  session,
  sessionId: _sessionId,
  participantName,
  initialCameraOn,
  initialMicOn,
  isCallScreenVisible,
  isInPipMode,
  hasUnreadChat,
  startedAt,
  topInset,
  onExitPress,
  onPermanentEndDirect,
  onAutoTimeExpired,
  onRefreshSessionDetail,
  onReconnectPress,
  onChatPress,
  onMaximizePress,
  onNewRemoteMessage,
}) => {
  const room = useRoomContext();
  const connectionState = useConnectionState();
  const {
    localParticipant,
    isCameraEnabled,
    isMicrophoneEnabled,
    cameraTrack,
  } = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare]);

  const isAudioOnlyCall =
    String(session?.channel || '').toLowerCase() === 'audio';
  const [selectedAudioOutput, setSelectedAudioOutput] = useState<string>(
    Platform.OS === 'ios' ? 'default' : isAudioOnlyCall ? 'earpiece' : 'speaker',
  );
  const [availableOutputs, setAvailableOutputs] = useState<string[]>([]);
  const [isAudioMenuOpen, setIsAudioMenuOpen] = useState<boolean>(false);
  const [isFrontCamera, setIsFrontCamera] = useState<boolean>(true);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() =>
    startedAt ? Math.max(0, Math.floor((Date.now() - startedAt) / 1000)) : 0,
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [dismissedStage, setDismissedStage] = useState<'normal' | 'warning' | 'critical' | 'ended'>('normal');
  const [hasExpertJoined, setHasExpertJoined] = useState<boolean>(false);
  const [wasEverConnected, setWasEverConnected] = useState<boolean>(false);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isCompactScreen = screenWidth <= 375;
  const pipCardWidth = isCompactScreen ? 132 : 144;
  const pipCardHeight = isCompactScreen ? 196 : 214;
  const initialPopupX = Math.max(12, screenWidth - pipCardWidth - 16);
  const initialPopupY = topInset + 54;
  const pan = useRef(new Animated.ValueXY({ x: initialPopupX, y: initialPopupY })).current;
  const panPosRef = useRef<{ x: number; y: number }>({ x: initialPopupX, y: initialPopupY });
  const dragStartPosRef = useRef<{ x: number; y: number }>({ x: initialPopupX, y: initialPopupY });
  const hasAutoEndedRef = useRef<boolean>(false);
  const remainingSecondsRef = useRef<number | null>(null);

  const initialSelfPipX = Math.max(12, screenWidth - 121);
  const initialSelfPipY = 68;
  const selfPipPan = useRef(
    new Animated.ValueXY({ x: initialSelfPipX, y: initialSelfPipY }),
  ).current;
  const selfPipPosRef = useRef<{ x: number; y: number }>({
    x: initialSelfPipX,
    y: initialSelfPipY,
  });
  const selfPipDragStartRef = useRef<{ x: number; y: number }>({
    x: initialSelfPipX,
    y: initialSelfPipY,
  });

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 6 || Math.abs(gesture.dy) > 6,
        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          Math.abs(gesture.dx) > 6 || Math.abs(gesture.dy) > 6,
        onPanResponderGrant: () => {
          dragStartPosRef.current = { ...panPosRef.current };
        },
        onPanResponderMove: (_, gesture) => {
          const minX = 8;
          const maxX = Math.max(8, screenWidth - pipCardWidth - 8);
          const minY = topInset + 8;
          const maxY = Math.max(minY, screenHeight - pipCardHeight - 80);
          const nextX = Math.min(maxX, Math.max(minX, dragStartPosRef.current.x + gesture.dx));
          const nextY = Math.min(maxY, Math.max(minY, dragStartPosRef.current.y + gesture.dy));
          panPosRef.current = { x: nextX, y: nextY };
          pan.setValue({ x: nextX, y: nextY });
        },
      }),
    [pan, screenWidth, screenHeight, topInset, pipCardWidth, pipCardHeight],
  );

  const selfPipResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 5 || Math.abs(gesture.dy) > 5,
        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          Math.abs(gesture.dx) > 5 || Math.abs(gesture.dy) > 5,
        onPanResponderGrant: () => {
          selfPipDragStartRef.current = { ...selfPipPosRef.current };
        },
        onPanResponderMove: (_, gesture) => {
          const minX = 12;
          const maxX = Math.max(12, screenWidth - 117);
          const minY = 64;
          const maxY = Math.max(minY, screenHeight - 280);
          const nextX = Math.min(maxX, Math.max(minX, selfPipDragStartRef.current.x + gesture.dx));
          const nextY = Math.min(maxY, Math.max(minY, selfPipDragStartRef.current.y + gesture.dy));
          selfPipPosRef.current = { x: nextX, y: nextY };
          selfPipPan.setValue({ x: nextX, y: nextY });
        },
      }),
    [selfPipPan, screenWidth, screenHeight],
  );

  const durationMinutes = useMemo(() => {
    const raw =
      session?.durationMinutes ??
      (typeof session?.duration === 'number'
        ? session.duration
        : parseInt(String(session?.duration || ''), 10));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  }, [session?.durationMinutes, session?.duration]);

  const expertAvatarUri = session?.expert?.profileImage || session?.profileImage || null;

  const hasAppliedInitialState = useRef(false);
  useEffect(() => {
    if (
      connectionState === ConnectionState.Connected &&
      localParticipant &&
      !hasAppliedInitialState.current
    ) {
      hasAppliedInitialState.current = true;
      if (initialCameraOn && !isCameraEnabled) {
        localParticipant.setCameraEnabled(true).catch((err) => {
          console.warn('[LiveKit] Initial camera enable retry error:', err);
        });
      }
      if (initialMicOn && !isMicrophoneEnabled) {
        localParticipant.setMicrophoneEnabled(true).catch((err) => {
          console.warn('[LiveKit] Initial mic enable retry error:', err);
        });
      }
      if (initialMicOn) {
        setTimeout(() => {
          if (localParticipant && !localParticipant.isMicrophoneEnabled) {
            localParticipant.setMicrophoneEnabled(true).catch(() => {});
          }
        }, 650);
      }
    }
  }, [
    connectionState,
    localParticipant,
    initialCameraOn,
    initialMicOn,
    isCameraEnabled,
    isMicrophoneEnabled,
  ]);

  useEffect(() => {
    if (!room) return;
    const handleDataReceived = (payload: Uint8Array) => {
      try {
        let decoded = '';
        if (typeof (globalThis as any).TextDecoder === 'function') {
          decoded = new (globalThis as any).TextDecoder().decode(payload);
        } else {
          decoded = String.fromCharCode(...Array.from(payload));
        }
        let previewText = decoded;
        try {
          const parsed = JSON.parse(decoded);
          previewText =
            parsed?.message || parsed?.text || parsed?.content || decoded;
        } catch {}
        if (previewText && previewText.trim()) {
          onNewRemoteMessage();
          showApiToast('info', `${participantName}: ${previewText.trim()}`);
        }
      } catch {}
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);
    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room, participantName, onNewRemoteMessage]);

  useEffect(() => {
    let isCancelled = false;

    const initAudio = async () => {
      try {
        await AudioSession.configureAudio({
          android: {
            preferredOutputList: isAudioOnlyCall
              ? ['bluetooth', 'headset', 'earpiece', 'speaker']
              : ['bluetooth', 'headset', 'speaker', 'earpiece'],
            audioTypeOptions: AndroidAudioTypePresets.communication,
          },
          ios: {
            defaultOutput: isAudioOnlyCall ? 'earpiece' : 'speaker',
          },
        });
      } catch (err) {
        console.warn('[AudioSession] configureAudio warning:', err);
      }

      try {
        await AudioSession.startAudioSession();
        if (isCancelled) return;
        const outputs = await AudioSession.getAudioOutputs().catch(
          () => [] as string[],
        );
        if (isCancelled) return;
        setAvailableOutputs(outputs);

        if (Platform.OS === 'android' && outputs.length > 0) {
          if (outputs.includes('bluetooth')) {
            setSelectedAudioOutput('bluetooth');
          } else if (outputs.includes('headset')) {
            setSelectedAudioOutput('headset');
          } else if (!isAudioOnlyCall && outputs.includes('speaker')) {
            setSelectedAudioOutput('speaker');
          } else if (outputs.includes('earpiece')) {
            setSelectedAudioOutput('earpiece');
          }
        }
      } catch (err) {
        console.warn('[AudioSession] startAudioSession warning:', err);
      }
    };

    initAudio();

    return () => {
      isCancelled = true;
      AudioSession.stopAudioSession().catch(() => {});
    };
  }, [isAudioOnlyCall]);

  useEffect(() => {
    const updateTimer = () => {
      const current = Date.now();
      setNowMs(current);
      if (startedAt) {
        setElapsedSeconds(Math.max(0, Math.floor((current - startedAt) / 1000)));
      } else {
        setElapsedSeconds((prev) => prev + 1);
      }
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  const remainingSeconds = useMemo<number | null>(() => {
    if (session?.endsAt) {
      const parsedEnd = Date.parse(session.endsAt);
      if (!isNaN(parsedEnd)) {
        return Math.max(0, Math.floor((parsedEnd - nowMs) / 1000));
      }
    }
    if (durationMinutes > 0) {
      return Math.max(0, durationMinutes * 60 - elapsedSeconds);
    }
    return null;
  }, [session?.endsAt, durationMinutes, nowMs, elapsedSeconds]);

  remainingSecondsRef.current = remainingSeconds;

  useEffect(() => {
    if (remainingSeconds !== null && remainingSeconds > 0) {
      hasAutoEndedRef.current = false;
    }
  }, [remainingSeconds, session?.endsAt]);

  const warningThresholdSeconds = durationMinutes >= 30 ? 300 : 120;

  const timeStage = useMemo<'normal' | 'warning' | 'critical' | 'ended'>(() => {
    if (remainingSeconds === null) return 'normal';
    if (remainingSeconds <= 0) return 'ended';
    if (remainingSeconds <= 60) return 'critical';
    if (remainingSeconds <= warningThresholdSeconds) return 'warning';
    return 'normal';
  }, [remainingSeconds, warningThresholdSeconds]);

  const timeAlertMessage = useMemo<string | null>(() => {
    if (remainingSeconds === null || timeStage === 'normal') return null;
    if (timeStage === 'ended') {
      return 'Session time has completed — please wrap up your conversation.';
    }
    if (timeStage === 'critical') {
      return `Less than 1 minute (${remainingSeconds}s) remaining in your session.`;
    }
    const minsLeft = Math.ceil(remainingSeconds / 60);
    return `Only ${minsLeft} min${minsLeft > 1 ? 's' : ''} remaining in your session.`;
  }, [remainingSeconds, timeStage]);

  const shouldShowTimeBanner = useMemo(() => {
    if (!timeAlertMessage) return false;
    if (timeStage === 'ended') return dismissedStage !== 'ended';
    if (timeStage === 'critical') return dismissedStage !== 'critical' && dismissedStage !== 'ended';
    if (timeStage === 'warning') return dismissedStage === 'normal';
    return false;
  }, [timeAlertMessage, timeStage, dismissedStage]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const remoteTrack = useMemo(() => {
    return tracks.find(
      (t) =>
        t.participant &&
        localParticipant &&
        t.participant.identity !== localParticipant.identity &&
        t.source === Track.Source.Camera,
    );
  }, [tracks, localParticipant]);

  const localTrack = useMemo(() => {
    const foundInTracks = tracks.find(
      (t) =>
        t.participant &&
        localParticipant &&
        t.participant.identity === localParticipant.identity &&
        t.source === Track.Source.Camera,
    );
    if (foundInTracks) return foundInTracks;

    if (localParticipant && cameraTrack) {
      return {
        participant: localParticipant,
        publication: cameraTrack,
        source: Track.Source.Camera,
      };
    }
    return undefined;
  }, [tracks, localParticipant, cameraTrack]);

  const primaryRemoteParticipant = remoteParticipants[0];
  const [isRemoteSpeaking, setIsRemoteSpeaking] = useState<boolean>(false);
  const [isRemoteMicMuted, setIsRemoteMicMuted] = useState<boolean>(false);

  useEffect(() => {
    if (!primaryRemoteParticipant) {
      setIsRemoteSpeaking(false);
      setIsRemoteMicMuted(false);
      return;
    }

    const syncRemoteState = () => {
      setIsRemoteSpeaking(Boolean(primaryRemoteParticipant.isSpeaking));
      const micPub = primaryRemoteParticipant.getTrackPublication(
        Track.Source.Microphone,
      );
      const muted = micPub
        ? micPub.isMuted
        : !primaryRemoteParticipant.isMicrophoneEnabled;
      setIsRemoteMicMuted(Boolean(muted));
    };

    syncRemoteState();

    const onSpeaking = (speaking: boolean) => {
      setIsRemoteSpeaking(Boolean(speaking));
    };

    primaryRemoteParticipant
      .on(ParticipantEvent.IsSpeakingChanged, onSpeaking)
      .on(ParticipantEvent.TrackMuted, syncRemoteState)
      .on(ParticipantEvent.TrackUnmuted, syncRemoteState)
      .on(ParticipantEvent.TrackPublished, syncRemoteState)
      .on(ParticipantEvent.TrackUnpublished, syncRemoteState)
      .on(ParticipantEvent.TrackSubscribed, syncRemoteState)
      .on(ParticipantEvent.TrackUnsubscribed, syncRemoteState);

    return () => {
      primaryRemoteParticipant
        .off(ParticipantEvent.IsSpeakingChanged, onSpeaking)
        .off(ParticipantEvent.TrackMuted, syncRemoteState)
        .off(ParticipantEvent.TrackUnmuted, syncRemoteState)
        .off(ParticipantEvent.TrackPublished, syncRemoteState)
        .off(ParticipantEvent.TrackUnpublished, syncRemoteState)
        .off(ParticipantEvent.TrackSubscribed, syncRemoteState)
        .off(ParticipantEvent.TrackUnsubscribed, syncRemoteState);
    };
  }, [primaryRemoteParticipant]);

  const handleToggleCamera = useCallback(async () => {
    if (!localParticipant) return;
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch (err) {
      console.warn('[LiveKit] Toggle camera error:', err);
      showApiToast('error', 'Unable to toggle camera. Please check camera permissions.');
    }
  }, [localParticipant, isCameraEnabled]);

  const handleToggleMic = useCallback(async () => {
    if (!localParticipant) return;
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch (err) {
      console.warn('[LiveKit] Toggle mic error:', err);
      showApiToast('error', 'Unable to toggle microphone.');
    }
  }, [localParticipant, isMicrophoneEnabled]);

  const handleFlipCamera = useCallback(async () => {
    if (!localParticipant) return;
    try {
      const nextFacing = !isFrontCamera;
      setIsFrontCamera(nextFacing);
      const videoPub = localParticipant.getTrackPublication(Track.Source.Camera);
      if (videoPub && videoPub.videoTrack) {
        await (videoPub.videoTrack as any).restartTrack?.({
          facingMode: nextFacing ? 'user' : 'environment',
        });
      }
    } catch {}
  }, [localParticipant, isFrontCamera]);

  const getAudioOutputLabel = (device: string): string => {
    switch (device) {
      case 'bluetooth':
        return 'Bluetooth Audio';
      case 'headset':
        return 'Wired Headset';
      case 'speaker':
        return 'Speaker';
      case 'earpiece':
        return 'Phone Earpiece';
      case 'force_speaker':
        return 'Speaker';
      case 'default':
        return 'Default / Bluetooth';
      default:
        return device;
    }
  };

  const handleSelectAudioDevice = useCallback(async (device: string) => {
    setIsAudioMenuOpen(false);
    setSelectedAudioOutput(device);
    try {
      await AudioSession.selectAudioOutput(device);
      showApiToast('info', `Audio switched to ${getAudioOutputLabel(device)}`);
    } catch (err) {
      console.warn('[AudioSession] selectAudioOutput error:', err);
    }
  }, []);

  const handleToggleSpeaker = useCallback(async () => {
    if (Platform.OS === 'ios') {
      try {
        await AudioSession.showAudioRoutePicker();
        return;
      } catch {
        const nextOutput =
          selectedAudioOutput === 'force_speaker' ? 'default' : 'force_speaker';
        setSelectedAudioOutput(nextOutput);
        await AudioSession.selectAudioOutput(nextOutput).catch(() => {});
        return;
      }
    }

    try {
      const outputs = await AudioSession.getAudioOutputs();
      setAvailableOutputs(outputs);

      const hasExternal =
        outputs.includes('bluetooth') || outputs.includes('headset');

      if (hasExternal || outputs.length > 2) {
        setIsAudioMenuOpen((prev) => !prev);
        return;
      }

      const nextOutput =
        selectedAudioOutput === 'speaker' ? 'earpiece' : 'speaker';
      setSelectedAudioOutput(nextOutput);
      await AudioSession.selectAudioOutput(nextOutput);
      showApiToast('info', `Audio switched to ${getAudioOutputLabel(nextOutput)}`);
    } catch {
      const nextOutput =
        selectedAudioOutput === 'speaker' ? 'earpiece' : 'speaker';
      setSelectedAudioOutput(nextOutput);
      await AudioSession.selectAudioOutput(nextOutput).catch(() => {});
    }
  }, [selectedAudioOutput]);

  const isConnected = connectionState === ConnectionState.Connected;
  const isConnecting = connectionState === ConnectionState.Connecting;
  const isReconnecting = connectionState === ConnectionState.Reconnecting;
  const isUnexpectedDisconnect =
    wasEverConnected && connectionState === ConnectionState.Disconnected;

  useEffect(() => {
    if (isConnected) {
      setWasEverConnected(true);
    }
  }, [isConnected]);

  useEffect(() => {
    if (remoteParticipants.length > 0) {
      setHasExpertJoined(true);
    }
  }, [remoteParticipants.length]);

  useEffect(() => {
    if (timeStage !== 'ended' || hasAutoEndedRef.current) {
      return;
    }
    onRefreshSessionDetail();
    const timeoutId = setTimeout(() => {
      if (
        !hasAutoEndedRef.current &&
        remainingSecondsRef.current !== null &&
        remainingSecondsRef.current <= 0
      ) {
        hasAutoEndedRef.current = true;
        onAutoTimeExpired();
      }
    }, 3500);
    return () => clearTimeout(timeoutId);
  }, [timeStage, onRefreshSessionDetail, onAutoTimeExpired]);

  const displayTimerValue =
    remainingSeconds !== null ? formatTimer(remainingSeconds) : formatTimer(elapsedSeconds);
  const timerSuffix = remainingSeconds !== null ? ' left' : '';

  if (isInPipMode) {
    return (
      <View style={callStyles.pipModeContainer}>
        <View style={callStyles.mainVideoCanvas}>
          {remoteTrack && remoteTrack.publication?.isMuted === false ? (
            <VideoTrack
              trackRef={remoteTrack}
              style={callStyles.fullVideo}
              objectFit="cover"
              zOrder={0}
            />
          ) : (
            <View style={callStyles.placeholderContainer}>
              <ExpertAvatar
                uri={expertAvatarUri}
                name={participantName}
                width={68}
                height={68}
                borderRadius={34}
                fontSize={24}
              />
              <AppText style={callStyles.placeholderName} numberOfLines={1}>
                {participantName}
              </AppText>
            </View>
          )}
        </View>
      </View>
    );
  }

  if (!isCallScreenVisible) {
    const hasLiveRemoteVideo =
      !isAudioOnlyCall &&
      Boolean(remoteTrack && remoteTrack.publication?.isMuted === false);
    const isSpeakerActive =
      selectedAudioOutput === 'speaker' ||
      selectedAudioOutput === 'force_speaker' ||
      selectedAudioOutput === 'bluetooth' ||
      selectedAudioOutput === 'headset';

    return (
      <Animated.View
        style={[
          localStyles.floatingMovableContainer,
          { transform: [{ translateX: pan.x }, { translateY: pan.y }] },
        ]}
        {...panResponder.panHandlers}
      >
        <View
          style={[
            localStyles.floatingPipCard,
            { width: pipCardWidth, height: pipCardHeight },
          ]}
        >
          <TouchableOpacity
            style={localStyles.floatingPipMedia}
            activeOpacity={0.92}
            onPress={onMaximizePress}
          >
            {hasLiveRemoteVideo && remoteTrack ? (
              <VideoTrack
                trackRef={remoteTrack}
                style={callStyles.fullVideo}
                objectFit="cover"
                zOrder={0}
              />
            ) : (
              <View style={localStyles.floatingPipPlaceholder}>
                <ExpertAvatar
                  uri={expertAvatarUri}
                  name={participantName}
                  width={54}
                  height={54}
                  borderRadius={27}
                  fontSize={20}
                />
                <AppText style={localStyles.floatingPipName} numberOfLines={1}>
                  {participantName}
                </AppText>
                <AppText style={localStyles.floatingPipTimer} numberOfLines={1}>
                  {isConnected
                    ? `${displayTimerValue}${timerSuffix}`
                    : isReconnecting
                      ? 'Reconnecting...'
                      : 'Connecting...'}
                </AppText>
              </View>
            )}
          </TouchableOpacity>

          <View style={localStyles.floatingPipControls}>
            <TouchableOpacity
              style={[
                localStyles.floatingPipBtn,
                !isMicrophoneEnabled && localStyles.floatingPipBtnMuted,
              ]}
              activeOpacity={0.8}
              onPress={handleToggleMic}
            >
              {isMicrophoneEnabled ? (
                <MicIconSvg width={15} height={15} color={theme.colors.white} />
              ) : (
                <MicOffIconSvg width={15} height={15} color={theme.colors.softRed} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                localStyles.floatingPipBtn,
                isSpeakerActive && localStyles.floatingPipBtnActive,
              ]}
              activeOpacity={0.8}
              onPress={handleToggleSpeaker}
            >
              <SpeakerIconSvg
                width={15}
                height={15}
                color={isSpeakerActive ? theme.colors.white : theme.colors.slateGray}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[localStyles.floatingPipBtn, localStyles.floatingEndBtn]}
              activeOpacity={0.85}
              onPress={onExitPress}
            >
              <PhoneCallIconSvg width={15} height={15} color={theme.colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  }

  return (
    <View style={callStyles.roomContainer}>
      <View style={callStyles.mainVideoCanvas}>
        {remoteTrack && remoteTrack.publication?.isMuted === false ? (
          <VideoTrack
            trackRef={remoteTrack}
            style={callStyles.fullVideo}
            objectFit="cover"
            zOrder={0}
          />
        ) : (
          <View style={callStyles.placeholderContainer}>
            <View
              style={[
                callStyles.remoteAvatarCircle,
                isRemoteSpeaking && callStyles.remoteAvatarSpeakingRing,
              ]}
            >
              <ExpertAvatar
                uri={expertAvatarUri}
                name={participantName}
                width={106}
                height={106}
                borderRadius={53}
                fontSize={38}
              />
            </View>

            <AppText style={callStyles.placeholderName}>{participantName}</AppText>

            {isConnected ? (
              <AppText style={callStyles.placeholderStatus}>
                {remoteParticipants.length > 0
                  ? 'Camera is Turned Off'
                  : hasExpertJoined
                    ? 'Expert disconnected — waiting to rejoin...'
                    : 'Waiting for Expert to join the room...'}
              </AppText>
            ) : isConnecting ? (
              <View style={callStyles.connectingRow}>
                <ActivityIndicator size="small" color={theme.colors.green} />
                <AppText style={callStyles.placeholderStatus}>Connecting to session...</AppText>
              </View>
            ) : isReconnecting ? (
              <View style={callStyles.connectingRow}>
                <ActivityIndicator size="small" color={theme.colors.goldStar} />
                <AppText style={callStyles.placeholderStatus}>Reconnecting...</AppText>
              </View>
            ) : (
              <AppText style={callStyles.placeholderStatus}>Waiting to connect...</AppText>
            )}
          </View>
        )}
      </View>

      <View style={callStyles.topHeaderOverlay}>
        <View style={callStyles.nameTagBadge}>
          <View
            style={[
              callStyles.statusDot,
              isConnected ? callStyles.statusDotConnected : callStyles.statusDotPending,
            ]}
          />
          <AppText style={callStyles.participantNameText} numberOfLines={1}>
            {participantName}
          </AppText>
          {Boolean(primaryRemoteParticipant && isRemoteMicMuted) && (
            <View style={callStyles.remoteMutedDotBadge}>
              <MicOffIconSvg width={12} height={12} color={theme.colors.white} />
            </View>
          )}
        </View>

        <View
          style={[
            callStyles.timerBadge,
            timeStage === 'warning' && callStyles.timerBadgeWarning,
            (timeStage === 'critical' || timeStage === 'ended') &&
              callStyles.timerBadgeCritical,
          ]}
        >
          <ClockIconSvg
            width={14}
            height={14}
            color={
              timeStage === 'critical' || timeStage === 'ended'
                ? theme.colors.moodAngryText
                : timeStage === 'warning'
                  ? theme.colors.moodConfusedText
                  : theme.colors.darkSlate
            }
          />
          <AppText
            style={[
              callStyles.timerText,
              timeStage === 'warning' && callStyles.timerTextWarning,
              (timeStage === 'critical' || timeStage === 'ended') &&
                callStyles.timerTextCritical,
            ]}
          >
            {displayTimerValue}
            {timerSuffix}
          </AppText>
        </View>
      </View>

      {Boolean(primaryRemoteParticipant && isRemoteMicMuted) && (
        <View style={callStyles.remoteMutedBanner}>
          <MicOffIconSvg width={14} height={14} color={theme.colors.white} />
          <AppText style={callStyles.remoteMutedBannerText} numberOfLines={1}>
            {participantName} muted mic
          </AppText>
        </View>
      )}

      <Animated.View
        style={[
          callStyles.pipContainer,
          { transform: [{ translateX: selfPipPan.x }, { translateY: selfPipPan.y }] },
        ]}
        {...selfPipResponder.panHandlers}
      >
        {isCameraEnabled && localTrack?.publication?.track ? (
          <VideoTrack
            trackRef={localTrack}
            style={callStyles.pipVideo}
            objectFit="cover"
            mirror={isFrontCamera}
            zOrder={1}
          />
        ) : (
          <View style={callStyles.pipCameraOffView}>
            <CameraOffIconSvg width={24} height={24} color={theme.colors.slateGray} />
            <AppText style={callStyles.pipCameraOffText}>You</AppText>
          </View>
        )}

        {isCameraEnabled && (
          <TouchableOpacity
            style={callStyles.pipFlipBtn}
            onPress={handleFlipCamera}
            activeOpacity={0.8}
          >
            <CameraIconSvg width={14} height={14} color={theme.colors.white} />
          </TouchableOpacity>
        )}

        {!isMicrophoneEnabled && (
          <View style={callStyles.pipMicMutedBadge}>
            <MicOffIconSvg width={12} height={12} color={theme.colors.white} />
          </View>
        )}
      </Animated.View>

      {shouldShowTimeBanner && timeAlertMessage && (
        <View
          style={[
            callStyles.timeAlertBanner,
            (timeStage === 'critical' || timeStage === 'ended') &&
              callStyles.timeAlertBannerCritical,
          ]}
        >
          <View style={callStyles.timeAlertLeft}>
            <ClockIconSvg width={15} height={15} color={theme.colors.white} />
            <AppText style={callStyles.timeAlertText}>{timeAlertMessage}</AppText>
          </View>
          <TouchableOpacity
            activeOpacity={0.75}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => setDismissedStage(timeStage)}
          >
            <AppText style={callStyles.timeAlertCloseText}>✕</AppText>
          </TouchableOpacity>
        </View>
      )}

      {isUnexpectedDisconnect && (
        <View style={callStyles.disconnectedOverlay}>
          <AppText style={callStyles.errorTitle}>Session Disconnected</AppText>
          <AppText style={callStyles.errorSubtitle}>
            The connection was interrupted or the room was closed.
          </AppText>
          <View style={callStyles.disconnectedActionsRow}>
            <TouchableOpacity
              style={callStyles.retryButton}
              activeOpacity={0.85}
              onPress={onReconnectPress}
            >
              <AppText style={callStyles.retryButtonText}>Reconnect</AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={callStyles.leaveReviewBtn}
              activeOpacity={0.85}
              onPress={onPermanentEndDirect}
            >
              <AppText style={callStyles.retryButtonText}>End & Review</AppText>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {isAudioMenuOpen && availableOutputs.length > 0 && (
        <View style={callStyles.audioMenuContainer}>
          <AppText style={callStyles.audioMenuTitle}>Audio Output</AppText>
          {availableOutputs.map((device) => {
            const isSelected = selectedAudioOutput === device;
            return (
              <TouchableOpacity
                key={device}
                style={[
                  callStyles.audioMenuOption,
                  isSelected && callStyles.audioMenuOptionSelected,
                ]}
                activeOpacity={0.8}
                onPress={() => handleSelectAudioDevice(device)}
              >
                <AppText
                  style={[
                    callStyles.audioMenuOptionText,
                    isSelected && callStyles.audioMenuOptionTextSelected,
                  ]}
                >
                  {getAudioOutputLabel(device)}
                </AppText>
                {isSelected && (
                  <AppText style={callStyles.audioMenuCheck}>✓</AppText>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <View style={callStyles.controlsBar}>
        <TouchableOpacity
          style={[
            callStyles.callControlCircle,
            isMicrophoneEnabled ? callStyles.btnActive : callStyles.btnMuted,
          ]}
          activeOpacity={0.8}
          onPress={handleToggleMic}
        >
          {isMicrophoneEnabled ? (
            <MicIconSvg width={22} height={22} color={theme.colors.white} />
          ) : (
            <MicOffIconSvg width={22} height={22} color={theme.colors.white} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            callStyles.callControlCircle,
            isCameraEnabled ? callStyles.btnActive : callStyles.btnMuted,
          ]}
          activeOpacity={0.8}
          onPress={handleToggleCamera}
        >
          {isCameraEnabled ? (
            <VideoIconSvg width={22} height={22} color={theme.colors.white} />
          ) : (
            <CameraOffIconSvg width={22} height={22} color={theme.colors.white} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            callStyles.callControlCircle,
            selectedAudioOutput === 'bluetooth' || selectedAudioOutput === 'headset'
              ? callStyles.btnBluetooth
              : selectedAudioOutput === 'speaker' || selectedAudioOutput === 'force_speaker'
                ? callStyles.btnActive
                : callStyles.btnInactive,
          ]}
          activeOpacity={0.8}
          onPress={handleToggleSpeaker}
        >
          <HeadsetIconSvg width={20} height={20} color={theme.colors.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[callStyles.callControlCircle, callStyles.btnActive]}
          activeOpacity={0.8}
          onPress={onChatPress}
        >
          <ChatBubbleIconSvg width={20} height={20} color={theme.colors.white} stroke={theme.colors.white} />
          {hasUnreadChat && <View style={callStyles.chatUnreadDot} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={callStyles.endCallPillBtn}
          activeOpacity={0.85}
          onPress={onExitPress}
        >
          <PhoneCallIconSvg width={18} height={18} color={theme.colors.white} />
          <AppText style={callStyles.endCallPillText}>End</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const ActiveCallOverlay: React.FC = () => {
  const insets = useSafeAreaInsets();
  const activeCall = useCallStore((state) => state.activeCall);
  const isCallScreenVisible = useCallStore((state) => state.isCallScreenVisible);
  const startedAt = useCallStore((state) => state.startedAt);
  const updateCallCredentials = useCallStore((state) => state.updateCallCredentials);
  const minimizeCall = useCallStore((state) => state.minimizeCall);
  const maximizeCall = useCallStore((state) => state.maximizeCall);
  const endCall = useCallStore((state) => state.endCall);

  const [hasPermissions, setHasPermissions] = useState<boolean>(Platform.OS !== 'android');
  const [isLoadingToken, setIsLoadingToken] = useState<boolean>(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [isInPipMode, setIsInPipMode] = useState<boolean>(false);
  const [hasUnreadChat, setHasUnreadChat] = useState<boolean>(false);
  const lastRemoteChatIdRef = useRef<string | null>(null);
  const hasTerminatedRef = useRef<boolean>(false);

  const exitMutation = useExitSessionMutation();
  const endMutation = useEndSessionMutation();
  const joinMutation = useJoinBookingMutation();

  const hasActiveCall = Boolean(activeCall);
  const sessionId = useMemo(() => {
    const rawId =
      activeCall?.sessionId ||
      activeCall?.session?._id ||
      activeCall?.session?.id ||
      activeCall?.session?.bookingId ||
      '';
    return String(rawId);
  }, [activeCall]);
  const token = activeCall?.token || '';
  const serverUrl = activeCall?.serverUrl || ENV.LIVEKIT_WS_URL;
  const isAudioCall =
    String(activeCall?.session?.channel || '').toLowerCase() === 'audio';

  useEffect(() => {
    hasTerminatedRef.current = false;
    lastRemoteChatIdRef.current = null;
    setHasUnreadChat(false);
    setIsInPipMode(false);
  }, [sessionId]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = DeviceEventEmitter.addListener('onPipModeChanged', (inPip: boolean) => {
      setIsInPipMode(Boolean(inPip));
      if (inPip) {
        maximizeCall();
      }
    });
    return () => sub.remove();
  }, [maximizeCall]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const pipActive = Boolean(
      hasActiveCall && isCallScreenVisible && !isAudioCall && !connectionError,
    );
    try {
      NativeModules.PipModule?.setVideoCallActive?.(pipActive);
    } catch {}
    return () => {
      try {
        NativeModules.PipModule?.setVideoCallActive?.(false);
      } catch {}
    };
  }, [hasActiveCall, isCallScreenVisible, isAudioCall, connectionError]);

  const { data: liveDetailResponse, refetch: refetchLiveDetail } = useSessionDetailQuery(
    sessionId,
    Boolean(hasActiveCall && sessionId),
    hasActiveCall ? 4000 : false,
  );

  const { data: liveChatResponse } = useChatHistoryQuery(sessionId, {
    page: 1,
    limit: 10,
    enabled: Boolean(hasActiveCall && sessionId && isCallScreenVisible),
    refetchInterval: isCallScreenVisible ? 4000 : false,
  });

  useEffect(() => {
    const msgs = liveChatResponse?.data?.messages;
    if (!Array.isArray(msgs) || msgs.length === 0) return;
    const latest = msgs[msgs.length - 1];
    const latestId = latest?.id || latest?._id;
    const roleRaw = String(
      latest?.senderModel || latest?.senderRole || latest?.senderType || '',
    ).toLowerCase();
    const isFromExpert =
      roleRaw === 'expert' || roleRaw === 'doctor' || roleRaw === 'counselor';

    if (lastRemoteChatIdRef.current === null) {
      lastRemoteChatIdRef.current = latestId || null;
      return;
    }

    if (latestId && latestId !== lastRemoteChatIdRef.current) {
      lastRemoteChatIdRef.current = latestId;
      if (isFromExpert) {
        setHasUnreadChat(true);
        const preview = (latest.message || latest.text || 'Sent an attachment').trim();
        showApiToast('info', `${activeCall?.participantName || 'Expert'}: ${preview}`);
      }
    }
  }, [liveChatResponse?.data?.messages, activeCall?.participantName]);

  const handleRemoteSessionTerminated = useCallback(() => {
    if (hasTerminatedRef.current) return;
    hasTerminatedRef.current = true;
    const sess = activeCall?.session;

    if (Platform.OS === 'android') {
      try {
        NativeModules.PipModule?.setVideoCallActive?.(false);
      } catch {}
    }

    const onVideoRoute =
      navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === 'VideoCall';
    useCallStore.getState().clearJoinedSession(sessionId, sess);
    endCall();
    appQueryClient.invalidateQueries({ queryKey: queryKeys.home.all });
    appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.all });
    if (sessionId) {
      appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.detail(sessionId) });
    }
    showApiToast('info', 'This consultation session has ended.');

    if (navigationRef.isReady()) {
      if (onVideoRoute) {
        if (sess) {
          navigationRef.dispatch(StackActions.replace('SessionDetails', { session: sess }));
        } else if (navigationRef.canGoBack()) {
          navigationRef.goBack();
        } else {
          (navigationRef.navigate as any)('Main', { screen: 'Session' });
        }
      }
    }
  }, [activeCall?.session, endCall, sessionId]);

  useEffect(() => {
    if (!hasActiveCall || !liveDetailResponse?.data) return;
    const detail = liveDetailResponse.data as any;
    const st = String(detail.status || '').toLowerCase().trim();
    const isEndedByServer =
      st === 'completed' ||
      st === 'ended' ||
      st === 'finished' ||
      st === 'closed' ||
      st === 'cancelled' ||
      st === 'canceled' ||
      st === 'missed' ||
      Boolean(detail.endedAt) ||
      Boolean(detail.completedAt);

    if (isEndedByServer) {
      handleRemoteSessionTerminated();
    }
  }, [hasActiveCall, liveDetailResponse?.data, handleRemoteSessionTerminated]);

  useEffect(() => {
    if (!hasActiveCall) return;
    if (Platform.OS !== 'android') {
      setHasPermissions(true);
      return;
    }

    let isMounted = true;
    const checkAndRequest = async () => {
      try {
        const needsBluetoothPermission = Number(Platform.Version) >= 31;
        const permissionsToRequest: Permission[] = [
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ];
        if (needsBluetoothPermission) {
          permissionsToRequest.push(
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          );
        }

        const camCheck = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );
        const micCheck = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        );
        const btCheck = needsBluetoothPermission
          ? await PermissionsAndroid.check(
              PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            )
          : true;

        if (camCheck && micCheck && btCheck) {
          if (isMounted) setHasPermissions(true);
          return;
        }

        const granted = await PermissionsAndroid.requestMultiple(
          permissionsToRequest,
        );

        const camGranted =
          granted[PermissionsAndroid.PERMISSIONS.CAMERA] ===
          PermissionsAndroid.RESULTS.GRANTED;
        const micGranted =
          granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] ===
          PermissionsAndroid.RESULTS.GRANTED;

        if (isMounted) {
          setHasPermissions(true);
          if (!camGranted || !micGranted) {
            showAppAlert(
              'Permissions Needed',
              'Microphone and camera access are required for live consultation calls. Please allow them in Settings.',
              [
                { text: 'Not Now', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
              ],
            );
          }
        }
      } catch (err) {
        console.warn('[LiveKit] Permission request error:', err);
        if (isMounted) setHasPermissions(true);
      }
    };

    checkAndRequest();
    return () => {
      isMounted = false;
    };
  }, [hasActiveCall, sessionId]);

  useEffect(() => {
    if (!hasActiveCall || token || !sessionId) {
      setIsLoadingToken(false);
      return;
    }

    let isCancelled = false;
    setIsLoadingToken(true);
    setConnectionError(null);

    joinMutation
      .mutateAsync(sessionId)
      .then((res) => {
        if (isCancelled) return;
        const data = (res?.data || {}) as any;
        const fetchedToken = data.token || data.livekitToken || data.accessToken || '';
        const fetchedUrl =
          data.wsUrl || data.serverUrl || data.livekitUrl || data.url || ENV.LIVEKIT_WS_URL;
        if (fetchedToken) {
          updateCallCredentials(fetchedToken, fetchedUrl);
        } else {
          setConnectionError('Unable to obtain room token.');
        }
        setIsLoadingToken(false);
      })
      .catch((err) => {
        if (isCancelled) return;
        setIsLoadingToken(false);
        setConnectionError(getErrorMessage(err, 'Failed to connect to session room.'));
      });

    return () => {
      isCancelled = true;
    };
  }, [hasActiveCall, token, sessionId, retryCount, joinMutation, updateCallCredentials]);

  const handleMinimizeToBackground = useCallback(() => {
    minimizeCall();
    if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === 'VideoCall') {
      if (navigationRef.canGoBack()) {
        navigationRef.goBack();
      } else {
        navigationRef.navigate('Main');
      }
    }
  }, [minimizeCall]);

  const handleReturnToCall = useCallback(() => {
    if (!activeCall) return;
    maximizeCall();
    if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name !== 'VideoCall') {
      navigationRef.navigate('VideoCall', {
        session: activeCall.session,
        initialCameraOn: activeCall.initialCameraOn,
        initialMicOn: activeCall.initialMicOn,
      });
    }
  }, [activeCall, maximizeCall]);

  const handleTemporaryExit = useCallback(async () => {
    if (Platform.OS === 'android') {
      try {
        NativeModules.PipModule?.setVideoCallActive?.(false);
      } catch {}
    }
    if (sessionId) {
      try {
        await exitMutation.mutateAsync(sessionId);
      } catch (err: any) {
        showApiToast('error', getErrorMessage(err, 'Failed to exit session cleanly.'));
      }
    }
    const onVideoRoute =
      navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === 'VideoCall';
    endCall();
    appQueryClient.invalidateQueries({ queryKey: queryKeys.home.all });
    appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.all });
    if (sessionId) {
      appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.detail(sessionId) });
    }
    if (onVideoRoute && navigationRef.isReady()) {
      if (navigationRef.canGoBack()) {
        navigationRef.goBack();
      } else {
        navigationRef.navigate('Main');
      }
    }
  }, [sessionId, exitMutation, endCall]);

  const handlePermanentEnd = useCallback(async () => {
    hasTerminatedRef.current = true;
    if (Platform.OS === 'android') {
      try {
        NativeModules.PipModule?.setVideoCallActive?.(false);
      } catch {}
    }
    const sess = activeCall?.session;
    if (sessionId) {
      try {
        await endMutation.mutateAsync(sessionId);
      } catch (err: any) {
        showApiToast('error', getErrorMessage(err, 'Failed to end session cleanly.'));
      }
    }
    const onVideoRoute =
      navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === 'VideoCall';
    useCallStore.getState().clearJoinedSession(sessionId, sess);
    endCall();
    appQueryClient.invalidateQueries({ queryKey: queryKeys.home.all });
    appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.all });
    if (sessionId) {
      appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.detail(sessionId) });
    }
    showApiToast('success', 'Session completed. You can submit feedback from Session History.');

    if (navigationRef.isReady()) {
      if (onVideoRoute) {
        if (sess) {
          navigationRef.dispatch(StackActions.replace('SessionDetails', { session: sess }));
        } else {
          (navigationRef.navigate as any)('Main', { screen: 'Session' });
        }
      }
    }
  }, [activeCall?.session, sessionId, endMutation, endCall]);

  const effectiveSession = useMemo(() => {
    const detail = liveDetailResponse?.data as any;
    if (!detail) return activeCall?.session;
    return {
      ...activeCall?.session,
      ...detail,
      endsAt: detail.endsAt || detail.scheduledEndAt || activeCall?.session?.endsAt,
      durationMinutes: detail.durationMinutes || activeCall?.session?.durationMinutes,
    };
  }, [activeCall?.session, liveDetailResponse?.data]);

  const handleAutoTimeExpired = useCallback(async () => {
    if (hasTerminatedRef.current) return;
    hasTerminatedRef.current = true;
    if (Platform.OS === 'android') {
      try {
        NativeModules.PipModule?.setVideoCallActive?.(false);
      } catch {}
    }
    const sess = effectiveSession;
    if (sessionId) {
      try {
        await endMutation.mutateAsync(sessionId);
      } catch {
      }
    }
    const onVideoRoute =
      navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === 'VideoCall';
    useCallStore.getState().clearJoinedSession(sessionId, sess);
    endCall();
    appQueryClient.invalidateQueries({ queryKey: queryKeys.home.all });
    appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.all });
    if (sessionId) {
      appQueryClient.invalidateQueries({ queryKey: queryKeys.sessions.detail(sessionId) });
    }
    showApiToast('info', 'Allotted session time expired. Session has ended.');

    if (navigationRef.isReady() && onVideoRoute) {
      if (sess) {
        navigationRef.dispatch(StackActions.replace('SessionDetails', { session: sess }));
      } else {
        (navigationRef.navigate as any)('Main', { screen: 'Session' });
      }
    }
  }, [effectiveSession, sessionId, endMutation, endCall]);

  const handlePromptExit = useCallback(() => {
    showAppAlert('Leave Session Room', 'Choose an option:', [
      {
        text: 'Stay in Call',
        style: 'cancel',
      },
      {
        text: 'Temporary Exit',
        onPress: handleTemporaryExit,
      },
      {
        text: 'End Session Permanently',
        style: 'destructive',
        onPress: handlePermanentEnd,
      },
    ]);
  }, [handleTemporaryExit, handlePermanentEnd]);

  const handleOpenChat = useCallback(() => {
    if (!activeCall) return;
    setHasUnreadChat(false);
    minimizeCall();
    if (navigationRef.isReady()) {
      navigationRef.navigate('SessionChat', {
        bookingId: sessionId,
        session: {
          ...activeCall.session,
          id: sessionId || activeCall.session?.id,
          _id: sessionId || activeCall.session?._id,
        },
      });
    }
  }, [activeCall, minimizeCall, sessionId]);

  const [roomGeneration, setRoomGeneration] = useState<number>(0);

  const handleReconnect = useCallback(() => {
    setConnectionError(null);
    setRoomGeneration((g) => g + 1);
  }, []);

  if (!activeCall) {
    return null;
  }

  return (
    <View
      pointerEvents={isCallScreenVisible ? 'auto' : 'box-none'}
      style={[
        localStyles.overlayBase,
        isCallScreenVisible
          ? [
              localStyles.overlayFullScreen,
              { paddingTop: insets.top, paddingBottom: insets.bottom },
            ]
          : localStyles.overlayMinimized,
      ]}
    >
      {isCallScreenVisible && !isInPipMode && (
        <AppHeader
          title={isAudioCall ? 'Audio Call' : 'Video Call'}
          onBackPress={handleMinimizeToBackground}
          backgroundColor={theme.colors.callBackdrop}
          titleStyle={callStyles.headerTitle}
        />
      )}

      {isLoadingToken ? (
        isCallScreenVisible ? (
          <View style={callStyles.centerLoading}>
            <ActivityIndicator size="large" color={theme.colors.green} />
            <AppText style={callStyles.loadingText}>
              Connecting to secure {isAudioCall ? 'audio' : 'video'} room...
            </AppText>
          </View>
        ) : null
      ) : connectionError && !token ? (
        isCallScreenVisible ? (
          <View style={callStyles.centerLoading}>
            <AppText style={callStyles.errorTitle}>Connection Failed</AppText>
            <AppText style={callStyles.errorSubtitle}>{connectionError}</AppText>
            <TouchableOpacity
              style={callStyles.retryButton}
              onPress={() => {
                setConnectionError(null);
                setRetryCount((c) => c + 1);
              }}
            >
              <AppText style={callStyles.retryButtonText}>Retry</AppText>
            </TouchableOpacity>
          </View>
        ) : null
      ) : (
        <View
          pointerEvents={isCallScreenVisible ? 'auto' : 'box-none'}
          style={isCallScreenVisible ? callStyles.container : localStyles.minimizedRoomWrapper}
        >
          <LiveKitRoom
            key={`${sessionId}_${roomGeneration}`}
            serverUrl={serverUrl}
            token={token}
            connect={hasPermissions && Boolean(token && serverUrl)}
            video={activeCall.initialCameraOn}
            audio={activeCall.initialMicOn}
            onDisconnected={() => {
              if (sessionId) {
                refetchLiveDetail();
              }
            }}
            onError={(err) => {
              console.warn('[LiveKit Room Error]', err);
            }}
          >
            <ActiveRoomContent
              session={effectiveSession}
              sessionId={sessionId}
              participantName={activeCall.participantName}
              initialCameraOn={activeCall.initialCameraOn}
              initialMicOn={activeCall.initialMicOn}
              isCallScreenVisible={isCallScreenVisible}
              isInPipMode={isInPipMode}
              hasUnreadChat={hasUnreadChat}
              startedAt={startedAt}
              topInset={insets.top}
              onExitPress={handlePromptExit}
              onPermanentEndDirect={handlePermanentEnd}
              onAutoTimeExpired={handleAutoTimeExpired}
              onRefreshSessionDetail={refetchLiveDetail}
              onReconnectPress={handleReconnect}
              onChatPress={handleOpenChat}
              onMaximizePress={handleReturnToCall}
              onNewRemoteMessage={() => setHasUnreadChat(true)}
            />
          </LiveKitRoom>
        </View>
      )}
    </View>
  );
};

const localStyles = StyleSheet.create({
  overlayBase: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    elevation: 999,
  },
  overlayFullScreen: {
    backgroundColor: theme.colors.callBackdrop,
  },
  overlayMinimized: {
    backgroundColor: 'transparent',
  },
  minimizedRoomWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingMovableContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1000,
  },
  floatingPipCard: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: theme.colors.callBackdrop,
    borderWidth: 2,
    borderColor: theme.colors.white,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
  },
  floatingPipMedia: {
    flex: 1,
    backgroundColor: theme.colors.dark,
  },
  floatingPipPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 6,
    backgroundColor: theme.colors.dark,
  },
  floatingPipName: {
    fontFamily: theme.fonts.bold,
    fontSize: 12.5,
    color: theme.colors.white,
    textAlign: 'center',
  },
  floatingPipTimer: {
    fontFamily: theme.fonts.medium,
    fontSize: 10.5,
    color: theme.colors.slateGray,
    textAlign: 'center',
  },
  floatingPipControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 9,
    paddingHorizontal: 8,
    backgroundColor: theme.colors.darkSlateAlpha92,
  },
  floatingPipBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.whiteAlpha16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingPipBtnActive: {
    backgroundColor: theme.colors.whiteAlpha25,
  },
  floatingPipBtnMuted: {
    backgroundColor: theme.colors.whiteAlpha14,
  },
  floatingEndBtn: {
    backgroundColor: theme.colors.red,
  },
});

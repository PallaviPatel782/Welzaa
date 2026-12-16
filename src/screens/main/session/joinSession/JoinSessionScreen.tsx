import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { useNavigation, useRoute, useIsFocused } from '@react-navigation/native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText, AppGradientBackground, ExpertAvatar } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { ENV } from '../../../../config/env';
import { useJoinBookingMutation } from '../../../../hooks';
import { getErrorMessage, showAppAlert } from '../../../../utils/error';

import VerifiedBadgeSvg from '../../../../assets/icons/verifiedBadge.svg';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import VideoIconSvg from '../../../../assets/icons/videoIcon.svg';
import InfoIconSvg from '../../../../assets/icons/infoIcon.svg';
import GearIconSvg from '../../../../assets/icons/gearIcon.svg';
import LockIconSvg from '../../../../assets/icons/lockIcon.svg';
import CameraOffIconSvg from '../../../../assets/icons/cameraOffIcon.svg';
import MicIconSvg from '../../../../assets/icons/micIcon.svg';
import MicOffIconSvg from '../../../../assets/icons/micOffIcon.svg';
import ChatBubbleIconSvg from '../../../../assets/icons/chatBubbleIcon.svg';
import UserIconSvg from '../../../../assets/icons/userIcon.svg';
import { getSessionDoctorAvatar } from '../../../../utils/sessionAvatar';
import { styles } from './styles';

import useAuthStore from '../../../../store/useAuthStore';
import { useCallStore, hasSessionBeenJoined } from '../../../../store/useCallStore';

export const JoinSessionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const isFocused = useIsFocused();

  const session = route.params?.session || {};
  const isAudioOnly = String(session?.channel || '').toLowerCase() === 'audio';

  const [isCameraOn, setIsCameraOn] = useState(!isAudioOnly);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isJoining, setIsJoining] = useState(false);

  const device = useCameraDevice('front');
  const { hasPermission, requestPermission } = useCameraPermission();
  const joinMutation = useJoinBookingMutation();

  const storeUser = useAuthStore((state) => state.user);
  const storeIsMinor = useAuthStore((state) => state.isMinor);
  const joinedSessionIds = useCallStore((state) => state.joinedSessionIds);
  const isRejoinSession = hasSessionBeenJoined(session, joinedSessionIds);

  const isMinor = React.useMemo(() => {
    if (route.params?.isMinor !== undefined) {
      return route.params.isMinor;
    }
    if (storeUser?.isMinor !== undefined) {
      return storeUser.isMinor;
    }
    if (storeUser?.onboarding?.isMinor !== undefined) {
      return storeUser.onboarding.isMinor;
    }
    const dob = storeUser?.dob || storeUser?.dateOfBirth;
    if (dob) {
      let birthDate: Date;
      if (dob.includes('/')) {
        const [d, m, y] = dob.split('/').map(Number);
        birthDate = new Date(y, m - 1, d);
      } else {
        birthDate = new Date(dob);
      }
      if (!isNaN(birthDate.getTime())) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        return age < 18;
      }
    }
    return storeIsMinor ?? false;
  }, [route.params?.isMinor, storeUser, storeIsMinor]);

  const isCameraActive = Boolean(device && hasPermission && isCameraOn && isFocused);

  useEffect(() => {
    if (!isAudioOnly && !hasPermission) {
      requestPermission();
    }
    const ensureMicPermission = async () => {
      try {
        if (Platform.OS === 'android') {
          const granted = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          );
          if (!granted) {
            await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
            );
          }
        } else {
          await (Camera as any).requestMicrophonePermission?.();
        }
      } catch {}
    };
    ensureMicPermission();
  }, [isAudioOnly, hasPermission, requestPermission]);

  const handleToggleCamera = async () => {
    if (!isCameraOn) {
      if (!hasPermission) {
        const isGranted = await requestPermission();
        if (!isGranted) {
          showAppAlert('Permission Denied', 'Camera permission is required to enable video preview.');
          return;
        }
      }
      setIsCameraOn(true);
    } else {
      setIsCameraOn(false);
    }
  };

  const doctorName = session.expert?.name || session.doctorName || 'Expert';
  const specialty = session.expert?.professionalTitle || session.specialty || '';
  const profileImage = session.expert?.profileImage || session.profileImage;

  const AvatarComp = getSessionDoctorAvatar(session);

  const handleJoinPress = async () => {
    if (isJoining) return;
    const sessionId: string = session.id || session._id || session.bookingId || '';
    let sessionToPass = { ...session };

    if (!sessionToPass.token && !sessionToPass.livekitToken && sessionId) {
      setIsJoining(true);
      try {
        const res = await joinMutation.mutateAsync(sessionId);
        const joinData = (res?.data || {}) as any;
        sessionToPass = {
          ...sessionToPass,
          ...joinData,
          roomId: joinData.roomId || sessionToPass.roomId || `room_${sessionId}`,
          token: joinData.token || joinData.livekitToken || joinData.accessToken,
          wsUrl: joinData.wsUrl || ENV.LIVEKIT_WS_URL,
          serverUrl: joinData.wsUrl || joinData.serverUrl || joinData.livekitUrl || joinData.url || ENV.LIVEKIT_WS_URL,
        };
      } catch (err: any) {
        setIsJoining(false);
        const msg = getErrorMessage(err, 'Failed to prepare video session room.');
        const isEnded =
          msg.toLowerCase().includes('ended') ||
          msg.toLowerCase().includes('completed') ||
          msg.toLowerCase().includes('missed') ||
          msg.toLowerCase().includes('cancel') ||
          msg.toLowerCase().includes('expire');

        showAppAlert(
          isEnded ? 'Session Ended' : 'Unable to Join',
          msg,
          [
            {
              text: 'OK',
              onPress: () => {
                if (isEnded) {
                  navigation.goBack();
                }
              },
            },
          ],
        );
        return;
      }
      setIsJoining(false);
    } else if (!sessionToPass.serverUrl) {
      sessionToPass.serverUrl = sessionToPass.wsUrl || ENV.LIVEKIT_WS_URL;
    }

    navigation.replace('VideoCall', {
      session: sessionToPass,
      isMinor,
      initialCameraOn: isCameraOn,
      initialMicOn: isMicOn,
    });
  };

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader
        title={isRejoinSession ? 'Rejoin Session' : 'Join Session'}
        onBackPress={() => navigation.goBack()}
        backgroundColor="transparent"
      />

      <View style={styles.mainContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.topExpertCard}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarBox}>
                <ExpertAvatar
                  uri={profileImage}
                  name={doctorName}
                  AvatarComponent={AvatarComp}
                  width={50}
                  height={50}
                  borderRadius={25}
                />
              </View>
              <View style={styles.badgeOverlay}>
                <VerifiedBadgeSvg width={14} height={14} />
              </View>
            </View>

            <View style={styles.topTextCol}>
              <AppText style={styles.topTitle}>
                {isMinor ? 'Counseling Session' : 'Expert Session'}
              </AppText>
              <AppText style={styles.topSubtext}>
                {doctorName}{specialty ? ` • ${specialty}` : ''}
              </AppText>
            </View>
          </View>

          <View style={styles.videoPreviewCard}>
            {device && hasPermission && (
              <Camera
                style={StyleSheet.absoluteFill}
                device={device}
                isActive={isCameraActive}
              />
            )}

            {!isCameraOn && (
              <View style={styles.cameraOffOverlay}>
                <CameraOffIconSvg width={40} height={40} color={theme.colors.slateGray} />
                <AppText style={styles.cameraOffText}>
                  {isAudioOnly ? 'Audio Consultation (Camera off)' : 'Camera is Turned Off'}
                </AppText>
              </View>
            )}

            {isCameraOn && !hasPermission && (
              <TouchableOpacity
                style={styles.cameraOffOverlay}
                onPress={requestPermission}
                activeOpacity={0.8}
              >
                <CameraOffIconSvg width={40} height={40} color={theme.colors.slateGray} />
                <AppText style={styles.cameraOffText}>Tap to allow camera permission</AppText>
              </TouchableOpacity>
            )}

            <View style={styles.participantNameBadge}>
              <AppText style={styles.participantName}>
                {storeUser?.name || 'You'}
              </AppText>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.sectionHeaderRow}>
              <InfoIconSvg width={18} height={18} color={theme.colors.dark} />
              <AppText style={styles.sectionHeading}>Joining Information</AppText>
            </View>

            <View style={styles.infoGridRow}>
              <View style={styles.infoGridCol}>
                <View style={styles.iconLabelGroup}>
                  <CalendarIconSvg width={14} height={14} color={theme.colors.purple} />
                  <AppText style={styles.gridLabel}>Date & Time</AppText>
                </View>
                <AppText style={styles.gridValue}>
                  {session.date
                    ? (session.startTime ? `${session.date}\n${session.startTime}` : session.date)
                    : (session.dateTime || '')}
                </AppText>
              </View>

              <View style={styles.infoGridCol}>
                <View style={styles.iconLabelGroup}>
                  <ClockIconSvg width={14} height={14} color={theme.colors.purple} />
                  <AppText style={styles.gridLabel}>Duration</AppText>
                </View>
                <AppText style={styles.gridValue}>
                  {session.durationMinutes ? `${session.durationMinutes} min` : (session.duration || '')}
                </AppText>
              </View>

              <View style={styles.infoGridCol}>
                <View style={styles.iconLabelGroup}>
                  <VideoIconSvg width={14} height={14} color={theme.colors.purple} />
                  <AppText style={styles.gridLabel}>Mode</AppText>
                </View>
                <AppText style={styles.gridValue}>
                  {session.mode || 'Online Session'}
                </AppText>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.sectionHeaderRow}>
              <GearIconSvg width={18} height={18} color={theme.colors.dark} />
              <AppText style={styles.sectionHeading}>Before you Join</AppText>
            </View>

            <AppText style={styles.beforeJoinDesc}>
              Make sure your camera, microphone and internet are working.
            </AppText>

            <View style={styles.encryptionPillBox}>
              <LockIconSvg width={16} height={16} color={theme.colors.teal} />
              <AppText style={styles.encryptionText}>
                All audio,video and chat data is encrypted and kept private.
              </AppText>
            </View>
          </View>
        </ScrollView>

        {isMinor && (
          <View style={styles.minorNoticeBanner}>
            <UserIconSvg width={18} height={18} color={theme.colors.white} style={styles.minorUserIcon} />
            <AppText style={styles.minorNoticeText}>
              You need to join this session with your parents or guardian as it is mandatory for members below 18 years old.
            </AppText>
          </View>
        )}

        <View style={styles.bottomBarRow}>
          <TouchableOpacity
            style={[styles.actionCircleBtn, isCameraOn ? styles.btnNavy : styles.btnRed]}
            activeOpacity={0.8}
            onPress={handleToggleCamera}
          >
            {isCameraOn ? (
              <VideoIconSvg width={20} height={20} color={theme.colors.white} />
            ) : (
              <CameraOffIconSvg width={20} height={20} color={theme.colors.white} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCircleBtn, isMicOn ? styles.btnNavy : styles.btnRed]}
            activeOpacity={0.8}
            onPress={() => setIsMicOn(!isMicOn)}
          >
            {isMicOn ? (
              <MicIconSvg width={20} height={20} color={theme.colors.white} />
            ) : (
              <MicOffIconSvg width={20} height={20} color={theme.colors.white} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCircleBtn, styles.btnNavy]}
            activeOpacity={0.8}
            onPress={() => {
              const { ...rest } = session;
              const resolvedId =
                rest._id ||
                rest.id ||
                (rest.bookingId && /^[0-9a-fA-F]{24}$/.test(String(rest.bookingId))
                  ? rest.bookingId
                  : '') ||
                rest.bookingId ||
                '';
              navigation.navigate('SessionChat', {
                bookingId: resolvedId,
                session: rest,
              });
            }}
          >
            <ChatBubbleIconSvg width={20} height={20} color={theme.colors.white} stroke={theme.colors.white} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.greenJoinBtn}
            activeOpacity={0.85}
            disabled={isJoining}
            onPress={handleJoinPress}
          >
            {isJoining ? (
              <ActivityIndicator size="small" color={theme.colors.white} />
            ) : (
              <AppText style={styles.greenJoinBtnText}>
                {isRejoinSession ? 'Rejoin Session' : 'Join Session'}
              </AppText>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

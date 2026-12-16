import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { AppText, ExpertAvatar } from '../common';
import { theme } from '../../config/theme';
import { SessionData } from '../../types/session';
import VerifiedBadgeSvg from '../../assets/icons/verifiedBadge.svg';
import CalendarIconSvg from '../../assets/icons/calendarIcon.svg';
import VideoIconSvg from '../../assets/icons/videoIcon.svg';
import DocumentIconSvg from '../../assets/icons/documentIcon.svg';
import ClockIconSvg from '../../assets/icons/clockIcon.svg';
import { getSessionDoctorAvatar } from '../../utils/sessionAvatar';
import { useCallStore, hasSessionBeenJoined } from '../../store/useCallStore';

interface SessionCardProps {
  session: SessionData;
  onPress: (session: SessionData) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session, onPress }) => {
  const AvatarComp = getSessionDoctorAvatar(session);
  const rawImage = session.expert?.profileImage || session.profileImage || session.doctorImage;
  const displayBookingId =
    session.bookingCode ||
    (session.bookingId && !/^[0-9a-fA-F]{24}$/.test(session.bookingId) ? session.bookingId : '');

  const normalizedStatus = String(session.status || '').toLowerCase();
  const isCompletedStatus =
    normalizedStatus === 'completed' ||
    normalizedStatus === 'ended' ||
    normalizedStatus === 'finished' ||
    normalizedStatus === 'closed';
  const isPendingInstant =
    session.bookingType === 'instant' &&
    (session.status === 'pending' ||
      (session.statusLabel || '').toLowerCase().includes('waiting') ||
      session.timer?.phase === 'waiting_for_expert');

  const joinedSessionIds = useCallStore((s) => s.joinedSessionIds);
  const isRejoinSession = hasSessionBeenJoined(session, joinedSessionIds);

  const isJoinPhase =
    session.canJoin === true ||
    isRejoinSession ||
    (session.bookingType === 'instant' &&
      (session.timer?.phase === 'join' ||
        session.status === 'accepted' ||
        session.status === 'confirmed'));

  const getInitialSeconds = useCallback((): number => {
    if (typeof session.timer?.secondsLeft === 'number') {
      return Math.max(0, session.timer.secondsLeft);
    }
    if (isPendingInstant && session.acceptBy) {
      try {
        const acceptTime = new Date(session.acceptBy).getTime();
        const now = Date.now();
        const diff = Math.floor((acceptTime - now) / 1000);
        return Math.max(0, diff);
      } catch {
        return 180;
      }
    }
    return 0;
  }, [session.timer?.secondsLeft, isPendingInstant, session.acceptBy]);

  const [secondsLeft, setSecondsLeft] = useState<number>(getInitialSeconds);

  useEffect(() => {
    setSecondsLeft(getInitialSeconds());
  }, [getInitialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  const formattedTimer = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  const scheduledTimeBadge = useMemo(() => {
    if (!session.scheduledAt || session.status === 'completed' || session.status === 'cancelled' || session.status === 'missed') {
      return null;
    }
    try {
      const scheduledTime = new Date(session.scheduledAt).getTime();
      const now = Date.now();
      const diffMs = scheduledTime - now;
      if (diffMs > 0 && diffMs <= 15 * 60 * 1000) {
        const mins = Math.ceil(diffMs / 60000);
        return `Starts in ${mins}m`;
      }
    } catch {
      return null;
    }
    return null;
  }, [session.scheduledAt, session.status]);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => onPress(session)}
    >
      <View style={styles.cardRow}>
        <View style={styles.avatarWrapper}>
          <View style={styles.doctorAvatarBox}>
            <ExpertAvatar
              uri={typeof rawImage === 'string' ? rawImage : null}
              name={session.doctorName}
              AvatarComponent={AvatarComp}
              width={64}
              height={64}
              borderRadius={32}
            />
          </View>
          <View style={styles.badgeOverlay}>
            <VerifiedBadgeSvg width={16} height={16} />
          </View>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.doctorNameRow}>
            <AppText style={styles.doctorName}>{session.doctorName}</AppText>
            <VerifiedBadgeSvg width={14} height={14} />
          </View>

          <AppText style={styles.specialty}>{session.specialty}</AppText>

          {Boolean(displayBookingId) && (
            <View style={styles.infoRow}>
              <DocumentIconSvg width={13} height={13} color={theme.colors.navy} />
              <AppText style={styles.infoText}>
                Booking ID: {displayBookingId}
              </AppText>
            </View>
          )}

          <View style={styles.infoRow}>
            <CalendarIconSvg width={13} height={13} color={theme.colors.navy} />
            <AppText style={styles.infoText}>
              {session.date} {session.time}
            </AppText>
          </View>

          <View style={styles.infoRow}>
            <VideoIconSvg width={13} height={13} color={theme.colors.navy} />
            <AppText style={styles.infoText}>{session.sessionType}</AppText>
          </View>

          {Boolean(scheduledTimeBadge) && (
            <View style={styles.startsSoonRow}>
              <ClockIconSvg width={12} height={12} color={theme.colors.purple} />
              <AppText style={styles.startsSoonText}>{scheduledTimeBadge}</AppText>
            </View>
          )}
        </View>

        <View style={styles.priceContainer}>
          {isPendingInstant ? (
            <View style={styles.waitingStatusBadge}>
              <AppText style={styles.waitingStatusText}>
                {secondsLeft > 0 ? `Waiting • ${formattedTimer}` : 'Waiting for expert'}
              </AppText>
            </View>
          ) : isJoinPhase ? (
            <View style={styles.joinReadyBadge}>
              <AppText style={styles.joinReadyText}>
                {isRejoinSession
                  ? secondsLeft > 0
                    ? `Rejoin (${formattedTimer})`
                    : 'Rejoin Session'
                  : secondsLeft > 0
                    ? `Join Now (${formattedTimer})`
                    : 'Join Now'}
              </AppText>
            </View>
          ) : session.status === 'cancelled' ? (
            <View style={styles.cancelledStatusBadge}>
              <AppText style={styles.cancelledStatusText}>
                {session.statusLabel || 'Cancelled'}
              </AppText>
            </View>
          ) : session.status === 'missed' ? (
            <View style={styles.missedStatusBadge}>
              <AppText style={styles.missedStatusText}>
                {session.statusLabel || 'Not attended'}
              </AppText>
            </View>
          ) : isCompletedStatus ? (
            <View style={styles.completedStatusBadge}>
              <AppText style={styles.completedStatusText}>
                {session.statusLabel || 'Completed'}
              </AppText>
            </View>
          ) : session.statusLabel ? (
            <View style={styles.upcomingStatusBadge}>
              <AppText style={styles.upcomingStatusText}>
                {session.statusLabel}
              </AppText>
            </View>
          ) : null}

          {Boolean(session.price) && <AppText style={styles.priceText}>{session.price}</AppText>}
          {Boolean(session.duration) && (
            <AppText style={styles.durationText}>
              {session.price ? `/ ${session.duration}` : session.duration}
            </AppText>
          )}
          {isCompletedStatus && (
            <View style={styles.reviewActionPill}>
              <AppText style={styles.reviewActionText}>
                {session.review ? `★ ${session.review.rating}/5` : 'Give Feedback'}
              </AppText>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  doctorAvatarBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: theme.colors.softPurpleBg,
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.purpleBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    color: theme.colors.purple,
  },
  waitingStatusBadge: {
    backgroundColor: theme.colors.yellowBg,
    borderWidth: 1,
    borderColor: theme.colors.amberStar,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 4,
    alignSelf: 'flex-end',
  },
  waitingStatusText: {
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    color: theme.colors.moodConfusedText,
  },
  joinReadyBadge: {
    backgroundColor: theme.colors.lightGreenBg,
    borderWidth: 1,
    borderColor: theme.colors.moodHappyBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 4,
    alignSelf: 'flex-end',
  },
  joinReadyText: {
    fontFamily: theme.fonts.bold,
    fontSize: 10.5,
    color: theme.colors.moodHappyText,
  },
  upcomingStatusBadge: {
    backgroundColor: theme.colors.purpleBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
    alignSelf: 'flex-end',
  },
  upcomingStatusText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 10,
    color: theme.colors.purple,
  },
  cancelledStatusBadge: {
    backgroundColor: theme.colors.moodAngryBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
    alignSelf: 'flex-end',
  },
  cancelledStatusText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 10,
    color: theme.colors.red,
  },
  completedStatusBadge: {
    backgroundColor: theme.colors.lightGreenBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
    alignSelf: 'flex-end',
  },
  completedStatusText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 10,
    color: theme.colors.moodHappyText,
  },
  missedStatusBadge: {
    backgroundColor: theme.colors.yellowBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 4,
    alignSelf: 'flex-end',
  },
  missedStatusText: {
    fontFamily: theme.fonts.bold,
    fontSize: 10,
    color: theme.colors.yellowIcon,
  },
  startsSoonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  startsSoonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 10.5,
    color: theme.colors.purple,
  },
  badgeOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: theme.colors.white,
    borderRadius: 8,
  },
  cardContent: {
    flex: 1,
  },
  doctorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  doctorName: {
    fontFamily: theme.fonts.bold,
    fontSize: 14.5,
    color: theme.colors.dark,
  },
  specialty: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: theme.colors.gray,
    letterSpacing: 0.2,
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  infoText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11.5,
    color: theme.colors.subtextSlate,
  },
  priceContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingLeft: 8,
  },
  priceText: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: theme.colors.dark,
  },
  durationText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: theme.colors.gray,
    marginTop: 1,
  },
  reviewActionPill: {
    marginTop: 6,
    backgroundColor: theme.colors.purpleBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  reviewActionText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 10,
    color: theme.colors.purple,
  },
});


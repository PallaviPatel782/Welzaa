import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../config/theme';
import { showAppAlert } from '../../utils/error';
import { ExpertAvatar } from '../common';
import VerifiedBadgeSvg from '../../assets/icons/verifiedBadge.svg';
import CalendarIconSvg from '../../assets/icons/calendarIcon.svg';
import ClockIconSvg from '../../assets/icons/clockIcon.svg';
import { BookingItem } from '../../types/api/bookingTypes';
import { useCallStore, hasSessionBeenJoined } from '../../store/useCallStore';

interface UpcomingSessionCardProps {
  session?: BookingItem | any | null;
  onJoinPress?: (session: any) => void;
  onCardPress?: (session: any) => void;
}

export const UpcomingSessionCard: React.FC<UpcomingSessionCardProps> = ({
  session,
  onJoinPress,
  onCardPress,
}) => {
  const joinedSessionIds = useCallStore((s) => s.joinedSessionIds);

  if (!session) {
    return null;
  }

  const doctorName = session.expert?.name || session.doctorName || 'Expert';
  const specialty = session.expert?.professionalTitle || session.specialty || '';
  const category = session.category || '';
  const date = session.date || '';
  const time = session.startTime || session.time || '';
  const duration = session.durationMinutes || session.duration || 45;
  const profileImage = session.expert?.profileImage;
  const isSearching = session.searchStatus === 'searching';
  const isRejoinSession = hasSessionBeenJoined(session, joinedSessionIds);

  const handleJoinClick = () => {
    if (isSearching) {
      if (onCardPress) {
        onCardPress(session);
      }
      return;
    }
    if (session.canJoin === false) {
      showAppAlert(
        'Session Not Ready',
        session.joinMessage || 'You can join 5 minutes before the start time.',
      );
      return;
    }
    if (onJoinPress) {
      onJoinPress(session);
    }
  };

  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Upcoming Sessions</Text>

      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.92}
        onPress={() => onCardPress && onCardPress(session)}
      >
        <View style={styles.cardRow}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarWrapper}>
              <ExpertAvatar
                uri={profileImage}
                name={doctorName}
                width={88}
                height={94}
                borderRadius={16}
                fontSize={28}
              />
            </View>

            <View style={styles.verifiedBadge}>
              <VerifiedBadgeSvg width={18} height={18} />
            </View>
          </View>

          <View style={styles.infoWrapper}>
            <View style={styles.nameRow}>
              <Text style={styles.doctorName} numberOfLines={1}>
                {doctorName}
              </Text>

              <TouchableOpacity
                style={[
                  styles.joinButton,
                  isSearching && { backgroundColor: theme.colors.goldStar },
                ]}
                activeOpacity={0.85}
                onPress={handleJoinClick}
              >
                <Text style={styles.joinButtonText}>
                  {isSearching
                    ? 'Searching...'
                    : isRejoinSession
                      ? 'Rejoin Session'
                      : session.buttonText || session.actionText || session.ctaText || 'Join Session'}
                </Text>
              </TouchableOpacity>
            </View>

            {specialty ? (
              <Text style={styles.specialty} numberOfLines={1}>
                {specialty.toUpperCase()}
              </Text>
            ) : null}

            {category ? (
              <View style={styles.tagPill}>
                <Text style={styles.tagText} numberOfLines={1}>
                  {category.toUpperCase()}
                </Text>
              </View>
            ) : null}

            {(date || time) ? (
              <View style={styles.metaRow}>
                {date ? (
                  <View style={styles.metaItem}>
                    <CalendarIconSvg width={13} height={13} color={theme.colors.subtextSlate} style={{ marginRight: 4 }} />
                    <Text style={styles.metaText}>{date}</Text>
                  </View>
                ) : null}

                {time ? (
                  <View style={[styles.metaItem, date ? { marginLeft: 10 } : null]}>
                    <ClockIconSvg width={13} height={13} color={theme.colors.subtextSlate} style={{ marginRight: 4 }} />
                    <Text style={styles.metaText}>{time}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            <Text style={styles.durationText}>
              Duration: <Text style={styles.durationValue}>{duration} mins</Text>
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    paddingHorizontal: 16,
    marginTop: 18,
  },
  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: theme.colors.dark,
    marginBottom: 10,
    marginLeft: 2,
  },
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: 22,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatarWrapper: {
    width: 88,
    height: 94,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 88,
    height: 94,
  },
  avatarPlaceholder: {
    width: 88,
    height: 94,
    backgroundColor: theme.colors.borderGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: theme.fonts.bold,
    fontSize: 26,
    color: theme.colors.gray,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: theme.colors.white,
    borderRadius: 10,
  },
  infoWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  doctorName: {
    fontFamily: theme.fonts.bold,
    fontSize: 14.5,
    color: theme.colors.dark,
    flex: 1,
    marginRight: 6,
  },
  specialty: {
    fontFamily: theme.fonts.semibold,
    fontSize: 9,
    color: theme.colors.gray,
    letterSpacing: 0.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  tagPill: {
    backgroundColor: theme.colors.lightBlue,
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 5,
    marginBottom: 5,
  },
  tagText: {
    fontFamily: theme.fonts.bold,
    fontSize: 9,
    color: theme.colors.blueText,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11.5,
    color: theme.colors.darkText,
  },
  durationText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11.5,
    color: theme.colors.darkText,
  },
  durationValue: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.dark,
  },
  joinButton: {
    backgroundColor: theme.colors.livePulseGreen,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: theme.colors.pureBlack,
  },
  joinButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11.5,
    color: theme.colors.pureBlack,
  },
});

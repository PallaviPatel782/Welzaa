import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { AppText } from '../common';
import { CircularProgressRing } from './CircularProgressRing';
import SparkleStarSvg from '../../assets/icons/sparkleStar.svg';
import { theme } from '../../config/theme';

export interface ProfileUserHeaderProps {
  displayName: string;
  displayPhone: string;
  displayId: string;
  avatarUri?: string | null;
  isSosIncomplete?: boolean;
  isUpdatingProfile?: boolean;
  progress?: number;
  onPressAvatar?: () => void;
  onPickPhoto?: () => void;
}

export const ProfileUserHeader: React.FC<ProfileUserHeaderProps> = ({
  displayName,
  displayPhone,
  displayId,
  avatarUri,
  isSosIncomplete = false,
  isUpdatingProfile = false,
  progress,
  onPressAvatar,
  onPickPhoto,
}) => {
  const currentProgress =
    typeof progress === 'number'
      ? Math.max(0, Math.min(1, progress))
      : 0;
  const showRing =
    typeof progress === 'number' ? progress < 1 : isSosIncomplete;

  const handleAvatarPress = onPressAvatar || onPickPhoto;

  return (
    <View style={styles.userProfileCard}>
      <TouchableOpacity
        style={styles.avatarContainer}
        activeOpacity={0.85}
        onPress={handleAvatarPress}
      >
        {showRing && (
          <CircularProgressRing
            size={82}
            strokeWidth={2.5}
            progress={currentProgress}
            strokeColor={theme.colors.profilePinkStart}
            trackColor={theme.colors.moodConnectedBg}
          />
        )}

        <View style={styles.avatarCircle}>
          {isUpdatingProfile ? (
            <ActivityIndicator size="small" color={theme.colors.purple} />
          ) : avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <SparkleStarSvg width={30} height={30} />
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.userInfo}>
        <AppText style={styles.userName}>{displayName}</AppText>
        <AppText style={styles.userPhone}>{displayPhone}</AppText>
        <View style={styles.idRow}>
          {!!displayId && <AppText style={styles.userWelzaaId}>{displayId}</AppText>}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  userProfileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  avatarContainer: {
    position: 'relative',
    width: 82,
    height: 82,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.borderLight,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: theme.fonts.bold,
    fontSize: 19,
    color: theme.colors.navy,
    marginBottom: 2,
  },
  userPhone: {
    fontFamily: theme.fonts.medium,
    fontSize: 13.5,
    color: theme.colors.gray,
    marginBottom: 3,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  userWelzaaId: {
    fontFamily: theme.fonts.semibold,
    fontSize: 13.5,
    color: theme.colors.purple,
  },
  incompleteBadge: {
    backgroundColor: theme.colors.roseTintBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.roseTintBorder,
  },
  incompleteBadgeText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 10.5,
    color: theme.colors.roseAccent,
  },
});

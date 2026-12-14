import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText, ExpertAvatar } from '../common';
import { theme } from '../../config/theme';
import VerifiedBadgeSvg from '../../assets/icons/verifiedBadge.svg';
import { getSessionDoctorAvatar } from '../../utils/sessionAvatar';

interface DoctorSummaryCardProps {
  doctorName: string;
  specialty: string;
  AvatarComponent?: React.FC<any>;
  profileImage?: string | null;
  rightElement?: React.ReactNode;
}

export const DoctorSummaryCard: React.FC<DoctorSummaryCardProps> = ({
  doctorName,
  specialty,
  AvatarComponent,
  profileImage,
  rightElement,
}) => {
  const AvatarComp = AvatarComponent || getSessionDoctorAvatar(doctorName);

  return (
    <View style={styles.expertRow}>
      <View style={styles.avatarWrapper}>
        <View style={styles.avatarBox}>
          <ExpertAvatar
            uri={profileImage}
            name={doctorName}
            AvatarComponent={AvatarComp}
            width={54}
            height={54}
            borderRadius={27}
          />
        </View>
        <View style={styles.badgeOverlay}>
          <VerifiedBadgeSvg width={14} height={14} />
        </View>
      </View>

      <View style={styles.expertTextCol}>
        <AppText style={styles.expertTitle}>Expert Session</AppText>
        <AppText style={styles.doctorName}>{doctorName}</AppText>
        <AppText style={styles.specialty}>{specialty}</AppText>
      </View>

      {rightElement}
    </View>
  );
};

const styles = StyleSheet.create({
  expertRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  avatarBox: {
    width: 54,
    height: 54,
    borderRadius: 27,
    overflow: 'hidden',
    backgroundColor: theme.colors.purpleBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  avatarPlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: theme.colors.purpleBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: theme.fonts.bold,
    fontSize: 20,
    color: theme.colors.purple,
  },
  badgeOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: theme.colors.white,
    borderRadius: 8,
  },
  expertTextCol: {
    flex: 1,
  },
  expertTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
    marginBottom: 2,
  },
  doctorName: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
    marginBottom: 1,
  },
  specialty: {
    fontFamily: theme.fonts.regular,
    fontSize: 11.5,
    color: theme.colors.gray,
  },
});

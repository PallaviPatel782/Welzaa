import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { AppText } from '../common';
import ShareIconSvg from '../../assets/icons/shareIcon.svg';
import { theme } from '../../config/theme';

export interface ProfileReferBannerProps {
  onPress: () => void;
  title?: string;
  subtitle?: string;
}

export const ProfileReferBanner: React.FC<ProfileReferBannerProps> = ({
  onPress,
  title = 'Refer A Friend',
  subtitle = 'Each referral increases your wallet\nCount ➔',
}) => {
  return (
    <TouchableOpacity
      style={styles.referCard}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <Image
        source={require('../../assets/images/ReferBanner.png')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <View style={styles.referTextContainer}>
        <AppText style={styles.referTitle}>{title}</AppText>
        <AppText style={styles.referSubtitle}>{subtitle}</AppText>
      </View>
      <ShareIconSvg width={44} height={44} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  referCard: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.cardCream,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.softAmber,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    overflow: 'hidden',
  },
  referTextContainer: {
    flex: 1,
    marginRight: 12,
    zIndex: 2,
  },
  referTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15.5,
    color: theme.colors.navy,
    marginBottom: 4,
  },
  referSubtitle: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.subtextSlate,
    lineHeight: 17,
  },
});

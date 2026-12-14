import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText, AppFastImage } from '../common';
import { theme } from '../../config/theme';
import { getMoodGif } from '../../assets/moodtype';

export interface SelectedRangeCardProps {
  emoji?: string;
  moodName?: string;
  dateRange?: string;
  subtitle?: string;
  gif?: any;
}

export const SelectedRangeCard: React.FC<SelectedRangeCardProps> = ({
  moodName,
  dateRange = 'This Month',
  subtitle,
  gif,
}) => {
  const hasMood = Boolean(
    moodName &&
    moodName.trim().length > 0 &&
    moodName.toLowerCase() !== 'none' &&
    moodName.toLowerCase() !== 'no entries'
  );
  const displayMood = hasMood
    ? moodName!.charAt(0).toUpperCase() + moodName!.slice(1)
    : 'No Entries';
  const moodGif = gif || (hasMood ? getMoodGif(moodName) : getMoodGif('neutral'));

  const isBoosted =
    displayMood.toLowerCase() === 'connected' ||
    displayMood.toLowerCase() === 'anxious' ||
    moodName?.toLowerCase() === 'connected' ||
    moodName?.toLowerCase() === 'anxious';

  return (
    <View style={styles.cardContainer}>
      <AppFastImage
        source={moodGif}
        style={[styles.gifImage, isBoosted && styles.boostedGifImage]}
      />
      <View style={styles.textCol}>
        <AppText style={styles.moodName}>{displayMood}</AppText>
        <AppText style={styles.rangeText}>{dateRange}</AppText>
        {subtitle ? <AppText style={styles.subText}>{subtitle}</AppText> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.slateGray,
    borderRadius: 28,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: theme.colors.white,
    marginTop: 20,
    gap: 12,
  },
  gifImage: {
    width: 32,
    height: 32,
  },
  boostedGifImage: {
    width: 38,
    height: 38,
  },
  textCol: {
    justifyContent: 'center',
  },
  moodName: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: theme.colors.dark,
  },
  rangeText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
  },
  subText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: theme.colors.purple,
    marginTop: 2,
  },
});


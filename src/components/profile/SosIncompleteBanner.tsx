import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { AppText } from '../common';
import { theme } from '../../config/theme';

export interface SosIncompleteBannerProps {
  onPress: () => void;
  step?: number;
  totalSteps?: number;
  percentage?: number;
  title?: string;
  text?: string;
}

export const SosIncompleteBanner: React.FC<SosIncompleteBannerProps> = ({
  onPress,
  step = 1,
  totalSteps = 9,
  percentage = 0,
  title = 'Complete your SOS Details',
}) => {
  const effectivePercentage = Math.max(0, Math.min(100, Math.round(percentage)));
  const effectiveStep = step;
  const effectiveTitle = title;

  return (
    <TouchableOpacity
      style={styles.bannerContainer}
      activeOpacity={0.88}
      onPress={onPress}
    >
      <View style={styles.topRow}>
        <AppText style={styles.stepText}>
          Incomplete Profile • Step {effectiveStep} of {totalSteps}
        </AppText>
        <AppText style={styles.percentageText}>
          {effectivePercentage}% Complete
        </AppText>
      </View>

      <View style={styles.progressBarTrack}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${Math.max(4, effectivePercentage)}%` },
          ]}
        />
      </View>

      <AppText style={styles.titleText}>{effectiveTitle}</AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    backgroundColor: theme.colors.sosBannerRed,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 10,
    shadowColor: theme.colors.sosBannerRed,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    color: theme.colors.white,
  },
  percentageText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    color: theme.colors.white,
  },
  progressBarTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.whiteAlpha45,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: theme.colors.purple,
    borderRadius: 2,
  },
  titleText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11.5,
    color: theme.colors.white,
    lineHeight: 15,
  },
});

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText, AppFastImage } from '../common';
import { theme } from '../../config/theme';
import { getMoodGif } from '../../assets/moodtype';

interface TodayMoodCardProps {
  emoji?: string;
  moodName?: string;
  reason?: string | null;
  feelings?: string[];
  customFeeling?: string | null;
  note?: string | null;
  gif?: any;
}

export const TodayMoodCard: React.FC<TodayMoodCardProps> = ({
  moodName,
  reason,
  feelings,
  customFeeling,
  note,
  gif,
}) => {
  const isLogged = Boolean(
    moodName &&
      moodName.trim().length > 0 &&
      moodName.toLowerCase() !== 'none' &&
      moodName.toLowerCase() !== 'not logged today'
  );
  const displayMood = isLogged
    ? moodName!.charAt(0).toUpperCase() + moodName!.slice(1)
    : 'Not Logged Today';
  const moodGif = gif || (isLogged ? getMoodGif(moodName) : getMoodGif('happy'));

  const hasFeelings = Boolean(feelings && feelings.length > 0);
  const hasCustomFeeling = Boolean(customFeeling && customFeeling.trim().length > 0);

  return (
    <View style={styles.cardContainer}>
      <AppFastImage
        source={moodGif}
        style={[
          styles.gifImage,
          (displayMood.toLowerCase() === 'connected' ||
            displayMood.toLowerCase() === 'anxious' ||
            moodName?.toLowerCase() === 'connected' ||
            moodName?.toLowerCase() === 'anxious') &&
            styles.connectedGifImage,
        ]}
      />
      <View style={styles.textCol}>
        <AppText style={styles.subtitle}>Today's Mood</AppText>
        <AppText style={styles.moodTitle}>{displayMood}</AppText>

        {(hasFeelings || hasCustomFeeling) && (
          <View style={styles.feelingsRow}>
            {feelings?.map((feeling, index) => (
              <View key={`${feeling}-${index}`} style={styles.feelingChip}>
                <AppText style={styles.feelingChipText}>{feeling}</AppText>
              </View>
            ))}
            {hasCustomFeeling && (
              <View style={styles.customFeelingChip}>
                <AppText style={styles.customFeelingChipText}>"{customFeeling}"</AppText>
              </View>
            )}
          </View>
        )}

        {reason ? <AppText style={styles.reasonText}>Reason: {reason}</AppText> : null}
        {note ? <AppText style={styles.noteText}>"{note}"</AppText> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.lavenderSectionBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    gap: 14,
  },
  gifImage: {
    width: 44,
    height: 44,
    marginTop: 2,
  },
  connectedGifImage: {
    width: 52,
    height: 52,
  },
  textCol: {
    flex: 1,
    justifyContent: 'center',
  },
  subtitle: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
    marginBottom: 2,
  },
  moodTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: theme.colors.dark,
  },
  feelingsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    marginBottom: 4,
  },
  feelingChip: {
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  feelingChipText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: theme.colors.purple,
  },
  customFeelingChip: {
    backgroundColor: theme.colors.purpleBg,
    borderWidth: 1,
    borderColor: theme.colors.purple,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  customFeelingChipText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 11,
    color: theme.colors.purple,
  },
  reasonText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    marginTop: 4,
  },
  noteText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11.5,
    color: theme.colors.dark,
    fontStyle: 'italic',
    marginTop: 2,
  },
});


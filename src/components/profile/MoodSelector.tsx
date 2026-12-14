import React, { useMemo } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { AppText, AppFastImage } from '../common';
import { theme } from '../../config/theme';
import { getMoodGif, getMoodEmoji, MOOD_COLORS } from '../../assets/moodtype';
import { useMoodOptionsQuery } from '../../hooks/queries/useMoodQueries';

export interface MoodOption {
  id: string;
  name: string;
  gif: any;
  emoji?: string;
  description?: string;
  feelings?: string[];
}

interface MoodSelectorProps {
  label?: string;
  selectedMoodId: string;
  onSelectMood: (moodId: string) => void;
  options?: string[];
}

export const MoodSelector: React.FC<MoodSelectorProps> = ({
  label = 'Mood',
  selectedMoodId,
  onSelectMood,
  options,
}) => {
  const optionsQuery = useMoodOptionsQuery();
  const backendMoodOptions = optionsQuery.data?.data?.moodOptions;
  const backendMoods = optionsQuery.data?.data?.moods;

  const items: MoodOption[] = useMemo(() => {
    if (options && options.length > 0) {
      return options.map((m) => ({
        id: m.toLowerCase(),
        name: m.charAt(0).toUpperCase() + m.slice(1),
        gif: getMoodGif(m),
        emoji: getMoodEmoji(m),
      }));
    }

    if (backendMoodOptions && backendMoodOptions.length > 0) {
      return backendMoodOptions.map((opt) => ({
        id: opt.key.toLowerCase(),
        name: opt.label || opt.key.charAt(0).toUpperCase() + opt.key.slice(1),
        gif: getMoodGif(opt.key),
        emoji: opt.emoji || getMoodEmoji(opt.key),
        description: opt.description,
        feelings: opt.feelings,
      }));
    }

    if (backendMoods && backendMoods.length > 0) {
      return backendMoods.map((m) => ({
        id: m.toLowerCase(),
        name: m.charAt(0).toUpperCase() + m.slice(1),
        gif: getMoodGif(m),
        emoji: getMoodEmoji(m),
      }));
    }

    return [];
  }, [options, backendMoodOptions, backendMoods]);

  return (
    <View style={styles.container}>
      {label ? <AppText style={styles.label}>{label}</AppText> : null}
      {optionsQuery.isLoading && items.length === 0 ? (
        <View style={styles.statusRow}>
          <ActivityIndicator size="small" color={theme.colors.purple} />
        </View>
      ) : items.length === 0 ? (
        <AppText style={styles.emptyText}>No mood options available.</AppText>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollRow}
        >
          {items.map((item) => {
            const isSelected = selectedMoodId?.toLowerCase() === item.id.toLowerCase();
            const moodColors = MOOD_COLORS[item.id] || { bg: theme.colors.borderLight, text: theme.colors.subtextSlate, border: theme.colors.lightGray };
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.moodItem,
                  isSelected && [
                    styles.moodItemSelected,
                    { borderColor: moodColors.border, backgroundColor: moodColors.bg },
                  ],
                ]}
                activeOpacity={0.7}
                onPress={() => onSelectMood(item.id)}
              >
                <AppFastImage
                  source={item.gif}
                  style={[
                    styles.gifImage,
                    (item.id.toLowerCase() === 'connected' ||
                      item.id.toLowerCase() === 'anxious') &&
                      styles.connectedGifImage,
                  ]}
                />
                <AppText
                  style={[
                    styles.moodName,
                    isSelected && [styles.moodNameSelected, { color: moodColors.text }],
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 14,
  },
  label: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.dark,
    marginBottom: 10,
  },
  scrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 16,
  },
  moodItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.borderLight,
    backgroundColor: theme.colors.white,
    minWidth: 68,
  },
  moodItemSelected: {
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  gifImage: {
    width: 32,
    height: 32,
    marginBottom: 4,
  },
  connectedGifImage: {
    width: 38,
    height: 38,
    marginBottom: -2,
  },
  moodName: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: theme.colors.gray,
    textAlign: 'center',
  },
  moodNameSelected: {
    fontFamily: theme.fonts.bold,
  },
  statusRow: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.slateMuted,
  },
});


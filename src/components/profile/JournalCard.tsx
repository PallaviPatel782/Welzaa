import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { AppText } from '../common';
import { theme } from '../../config/theme';
import ChevronRightSvg from '../../assets/icons/chevronRight.svg';
import { formatJournalDateTime } from '../../utils/formatters';

export interface JournalEntry {
  id: string;
  title: string;
  date?: string;
  time?: string;
  content?: string;
  preview?: string;
  tag?: string;
  tags?: string[];
  mood?: string;
  gif?: any;
  emoji?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface JournalCardProps {
  entry: JournalEntry;
  onPress: () => void;
}

export const JournalCard: React.FC<JournalCardProps> = ({ entry, onPress }) => {
  const formatted = entry.createdAt ? formatJournalDateTime(entry.createdAt) : { date: '', time: '' };
  const displayDate = entry.date || formatted.date;
  const displayTime = entry.time || formatted.time;
  const displayContent = entry.content || entry.preview || '';
  const displayTags =
    entry.tags && entry.tags.length > 0
      ? entry.tags
      : entry.tag
        ? [entry.tag]
        : [];

  return (
    <TouchableOpacity
      style={styles.cardContainer}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.topRow}>
        <View style={styles.titleCol}>
          <AppText style={styles.titleText}>{entry.title}</AppText>
          {(displayDate || displayTime) && (
            <AppText style={styles.dateText}>
              {displayDate}
              {displayDate && displayTime ? ' • ' : ''}
              {displayTime}
            </AppText>
          )}
        </View>
        <ChevronRightSvg width={18} height={18} color={theme.colors.gray} />
      </View>

      {displayContent ? (
        <AppText style={styles.contentText} numberOfLines={2}>
          {displayContent}
        </AppText>
      ) : null}

      {displayTags.length > 0 && (
        <View style={styles.tagsRow}>
          {displayTags.map((tag, idx) => (
            <View key={`${tag}-${idx}`} style={styles.tagPill}>
              <AppText style={styles.tagText}>{tag}</AppText>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: theme.colors.bgLight,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleCol: {
    flex: 1,
    marginRight: 8,
  },
  titleText: {
    fontFamily: theme.fonts.bold,
    fontSize: 14.5,
    color: theme.colors.dark,
    marginBottom: 2,
  },
  dateText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: theme.colors.gray,
  },
  contentText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12.5,
    color: theme.colors.darkText,
    lineHeight: 18,
    marginBottom: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  tagPill: {
    backgroundColor: theme.colors.green,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    color: theme.colors.white,
  },
});


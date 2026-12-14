import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { AppText } from '../common';
import TicketJournalIconSvg from '../../assets/icons/ticketJournalIcon.svg';
import ChevronRightSvg from '../../assets/icons/chevronRight.svg';
import { theme } from '../../config/theme';

export interface ProfileJournalCardProps {
  onPressEntries: () => void;
  title?: string;
}

export const ProfileJournalCard: React.FC<ProfileJournalCardProps> = ({
  onPressEntries,
  title = 'My Journal',
}) => {
  return (
    <View style={styles.journalCard}>
      <View style={styles.journalHeaderRow}>
        <TicketJournalIconSvg width={20} height={20} />
        <AppText style={styles.menuItemText}>{title}</AppText>
      </View>

      <TouchableOpacity
        style={styles.journalPillButton}
        activeOpacity={0.8}
        onPress={onPressEntries}
      >
        <View style={styles.journalPillContent}>
          <TicketJournalIconSvg width={15} height={15} />
          <AppText style={styles.journalPillText}>Journal Entries</AppText>
        </View>
        <ChevronRightSvg width={14} height={14} color={theme.colors.navy} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  journalCard: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    marginBottom: 10,
    padding: 14,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  journalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  menuItemText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.darkText,
  },
  journalPillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.lightGray,
    paddingVertical: 7,
    paddingHorizontal: 16,
    marginTop: 2,
  },
  journalPillContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  journalPillText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    color: theme.colors.darkText,
    marginRight: 6,
  },
});

import { StyleSheet } from 'react-native';
import { theme } from '../../../../config/theme';

export const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  faqList: {
    gap: 0,
  },
  faqItemContainer: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.cardBorder,
    paddingVertical: 14,
  },
  faqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  questionText: {
    fontFamily: theme.fonts.medium,
    fontSize: 15,
    color: theme.colors.dark,
    flex: 1,
    paddingRight: 12,
    lineHeight: 20,
  },
  answerContainer: {
    marginTop: 8,
    paddingRight: 12,
  },
  answerText: {
    fontFamily: theme.fonts.regular,
    fontSize: 15,
    color: theme.colors.black,
    lineHeight: 19,
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.slateGray,
    textAlign: 'center',
    marginTop: 12,
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: theme.colors.purple,
    borderRadius: 8,
  },
  retryButtonText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 13,
    color: theme.colors.white,
  },
});

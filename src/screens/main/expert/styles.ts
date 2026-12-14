import { StyleSheet } from 'react-native';
import { theme } from '../../../config/theme';

export const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  topSection: {
    backgroundColor: theme.colors.white,
  },
  tabSwitchContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.white,
    borderRadius: 14,
    padding: 4,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
  },
  tabSwitchBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabSwitchBtnActive: {
    backgroundColor: theme.colors.purple,
  },
  tabSwitchText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 13,
    color: theme.colors.subtextSlate,
  },
  tabSwitchTextActive: {
    color: theme.colors.white,
    fontFamily: theme.fonts.bold,
  },
  topSectionWrapper: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: theme.colors.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    backgroundColor: theme.colors.white,
  },
  gradientHeader: {
    paddingBottom: 2,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  categoryListContent: {
    paddingBottom: 32,
    paddingTop: 8,
  },
  activeFilterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  activeFilterTitle: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.dark,
    flex: 1,
  },
  activeFilterHighlight: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.purple,
  },
  clearCategoryBtn: {
    backgroundColor: theme.colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  clearCategoryText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    color: theme.colors.blueText,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.dark,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.gray,
    textAlign: 'center',
  },
  errorText: {
    fontFamily: theme.fonts.medium,
    fontSize: 13.5,
    color: theme.colors.red,
    textAlign: 'center',
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  retryBtn: {
    backgroundColor: theme.colors.purple,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryBtnText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.white,
  },
  paginationSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 8,
  },
  paginationSummaryText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
  },
  loadMoreBtn: {
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: theme.colors.purpleBg,
    borderWidth: 1,
    borderColor: theme.colors.lightPurple,
  },
  loadMoreBtnText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 12.5,
    color: theme.colors.purple,
  },
  footerEndText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
  },
  emptyActionBtn: {
    marginTop: 14,
    backgroundColor: theme.colors.purple,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  emptyActionBtnText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.white,
  },
  subCategoryChipsScroll: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  subCategoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: theme.colors.bgLight,
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
  },
  subCategoryChipActive: {
    backgroundColor: theme.colors.purple,
    borderColor: theme.colors.purple,
  },
  subCategoryChipText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
  },
  subCategoryChipTextActive: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.white,
  },
});

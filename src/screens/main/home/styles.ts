import { StyleSheet } from 'react-native';
import { theme } from '../../../config/theme';

export const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: theme.colors.cream,
  },
  scrollBody: {
    flex: 1,
    backgroundColor: theme.colors.cream,
  },
  contentArea: {
    flex: 1,
    position: 'relative',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  offlineEmptyCard: {
    marginHorizontal: 16,
    marginTop: 18,
    padding: 20,
    borderRadius: 16,
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.dangerBorderLight,
    alignItems: 'center',
  },
  offlineEmptyTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.dark,
    marginBottom: 6,
  },
  offlineEmptySubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.gray,
    textAlign: 'center',
    lineHeight: 19,
  },
  retryBtn: {
    marginTop: 14,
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
  topHeaderBackground: {
    backgroundColor: theme.colors.cream,
    zIndex: 10,
  },
  topSafeArea: {
    backgroundColor: theme.colors.cream,
  },
  bodyContent: {
    backgroundColor: theme.colors.cream,
  },
  offerCardsSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  offerCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  offerCardBlue: {
    backgroundColor: theme.colors.indigoTintBg,
    borderColor: theme.colors.indigoBorderSoft,
  },
  offerCardGreen: {
    backgroundColor: theme.colors.toastSuccessBg,
    borderColor: theme.colors.mintBorderSoft,
  },
  offerCardTextGroup: {
    flex: 1,
    marginRight: 10,
  },
  offerHeadline: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
    marginBottom: 2,
  },
  offerSubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    lineHeight: 16,
  },
  offerBadgeGroup: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  offerCodeBadge: {
    backgroundColor: theme.colors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  offerCodeText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.purple,
    letterSpacing: 0.5,
  },
  offerTapHint: {
    fontFamily: theme.fonts.medium,
    fontSize: 10,
    color: theme.colors.purple,
    marginTop: 3,
  },
  loadingStateBox: {
    paddingVertical: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

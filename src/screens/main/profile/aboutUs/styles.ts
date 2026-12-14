import { StyleSheet } from 'react-native';
import { theme } from '../../../../config/theme';

export const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 48,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
  },
  logoImage: {
    width: 200,
    height: 70,
  },
  centerContainer: {
    paddingVertical: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.gray,
    marginTop: 12,
  },
  errorTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.navy,
    marginBottom: 6,
    textAlign: 'center',
  },
  errorMessage: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.slateMuted,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  retryButton: {
    backgroundColor: theme.colors.purple,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.white,
  },
  contentContainer: {
    marginTop: 4,
  },
  mainTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.navy,
    marginBottom: 16,
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
  },
  sectionHeading: {
    fontFamily: theme.fonts.bold,
    fontSize: 15.5,
    color: theme.colors.navy,
    marginBottom: 8,
  },
  subheading: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
    marginTop: 8,
    marginBottom: 8,
    lineHeight: 22,
  },
  paragraph: {
    fontFamily: theme.fonts.regular,
    fontSize: 13.5,
    color: theme.colors.darkText,
    lineHeight: 21,
    marginBottom: 12,
  },
  clickableLink: {
    fontFamily: theme.fonts.semibold,
    color: theme.colors.purple,
    textDecorationLine: 'underline',
  },
  bulletList: {
    marginBottom: 12,
    paddingLeft: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: theme.colors.dark,
    marginTop: 8,
    marginRight: 8,
  },
  bulletTextContainer: {
    flex: 1,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    marginBottom: 8,
  },
  taglineText: {
    fontFamily: theme.fonts.bold,
    fontSize: 14.5,
    color: theme.colors.dark,
    lineHeight: 22,
  },
});

import { StyleSheet } from 'react-native';
import { theme } from '../../../../config/theme';

export const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  heroBannerContainer: {
    width: '100%',
    backgroundColor: theme.colors.mintCoverBg,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
  },


  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  articleTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 21,
    color: theme.colors.dark,
    lineHeight: 27,
    marginBottom: 6,
  },
  articleSubtitle: {
    fontFamily: theme.fonts.medium,
    fontSize: 13.5,
    color: theme.colors.gray,
    lineHeight: 18,
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 18,
  },
  readTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  readTimeText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    color: theme.colors.darkText,
  },
  categoryBadge: {
    backgroundColor: theme.colors.green,
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  categoryBadgeText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: theme.colors.badgeGreenText,
  },
  introText: {
    fontFamily: theme.fonts.regular,
    fontSize: 13.5,
    color: theme.colors.darkText,
    lineHeight: 20,
    marginBottom: 16,
  },
  dashedDivider: {
    height: 1,
    borderWidth: 1,
    borderColor: theme.colors.dividerBorder,
    borderStyle: 'dashed',
    marginVertical: 16,
  },
  sectionItem: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 14.5,
    color: theme.colors.dark,
    marginBottom: 4,
  },
  sectionContent: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.darkText,
    lineHeight: 19,
  },
  contentParagraph: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.darkText,
    lineHeight: 22,
    marginBottom: 14,
  },
  publishedDateText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.slateGray,
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
});


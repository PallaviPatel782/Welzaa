import { StyleSheet } from 'react-native';
import { theme } from '../../../config/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
    backgroundColor: theme.colors.white,
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: theme.colors.borderLight,
  },
  filterChipActive: {
    backgroundColor: theme.colors.purple,
  },
  filterChipText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    color: theme.colors.gray,
  },
  filterChipTextActive: {
    fontFamily: theme.fonts.bold,
    fontSize: 12.5,
    color: theme.colors.white,
  },
  markAllButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  markAllText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 12.5,
    color: theme.colors.purple,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.black,
    marginTop: 14,
    marginBottom: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 12,
  },
  unreadNotificationItem: {
    backgroundColor: theme.colors.iceBlueBg,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentColumn: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  itemTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 13.5,
    color: theme.colors.black,
    flex: 1,
    marginRight: 6,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: theme.colors.purple,
    marginLeft: 4,
  },
  itemMessage: {
    fontFamily: theme.fonts.medium,
    fontSize: 12.5,
    color: theme.colors.bodyTextGray,
    lineHeight: 17,
    marginBottom: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemTime: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: theme.colors.timeGray,
  },
  deleteButton: {
    padding: 4,
    alignSelf: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
    marginVertical: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    minHeight: 280,
  },
  emptyTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.navy,
    marginTop: 14,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.gray,
    textAlign: 'center',
  },
  badgeGreenBg: {
    backgroundColor: theme.colors.mintTintBg,
  },
  badgePurpleBg: {
    backgroundColor: theme.colors.purpleBg,
  },
  badgeAmberBg: {
    backgroundColor: theme.colors.yellowBg,
  },
  badgeBlueBg: {
    backgroundColor: theme.colors.headerBlue,
  },
  emptySubtitleWithMargin: {
    marginTop: 12,
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});

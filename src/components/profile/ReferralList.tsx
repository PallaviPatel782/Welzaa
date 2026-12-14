import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { AppText } from '../common';
import { theme } from '../../config/theme';
import { ReferredFriendItem } from '../../types/api/referralTypes';

export type ReferralItem = ReferredFriendItem;

interface ReferralListProps {
  friends: ReferredFriendItem[];
  totalReferred?: number;
  totalEarned?: number;
  isLoading?: boolean;
}

export const ReferralList: React.FC<ReferralListProps> = ({
  friends,
  totalReferred = 0,
  totalEarned = 0,
  isLoading = false,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <AppText style={styles.headerTitle}>Friends Joined</AppText>
          <AppText style={styles.headerSubtitle}>
            {totalReferred} {totalReferred === 1 ? 'friend' : 'friends'} joined
          </AppText>
        </View>
        {totalEarned > 0 && (
          <View style={styles.earnedBadge}>
            <AppText style={styles.earnedLabel}>Total Earned</AppText>
            <AppText style={styles.earnedAmount}>₹{totalEarned}</AppText>
          </View>
        )}
      </View>

      {isLoading && friends.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={theme.colors.purple} size="small" />
        </View>
      ) : friends.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AppText style={styles.emptyTitle}>No friends joined yet</AppText>
          <AppText style={styles.emptySubtitle}>
            Share your referral code to invite friends and start earning rewards!
          </AppText>
        </View>
      ) : (
        friends.map((item, index) => {
          const isLast = index === friends.length - 1;
          const isDeleted =
            item.status === 'deleted' ||
            !item.mobile ||
            item.mobile.toLowerCase().includes('deleted');
          const isRewarded = item.status === 'rewarded';
          const displayName = isDeleted ? 'Deleted user' : item.mobile;

          return (
            <View key={item.id || String(index)}>
              <View style={styles.row}>
                <View style={styles.leftRow}>
                  <View style={styles.avatarCircle}>
                    <AppText style={styles.avatarText}>
                      {isDeleted ? '?' : displayName.slice(-2)}
                    </AppText>
                  </View>
                  <View>
                    <AppText style={[styles.phoneText, isDeleted && styles.deletedUserText]}>
                      {displayName}
                    </AppText>
                    {item.joinedAt && (
                      <AppText style={styles.joinedDateText}>
                        Joined {formatDate(item.joinedAt)}
                      </AppText>
                    )}
                  </View>
                </View>

                {isRewarded ? (
                  <View style={styles.rewardContainer}>
                    <AppText style={styles.rewardAmount}>
                      +₹{item.reward ?? 0}
                    </AppText>
                    <AppText style={styles.rewardedBadge}>Rewarded</AppText>
                  </View>
                ) : (
                  <View style={styles.pendingBadge}>
                    <AppText style={styles.pendingText}>Pending</AppText>
                  </View>
                )}
              </View>

              {!isLast && <View style={styles.divider} />}
            </View>
          );
        })
      )}
    </View>
  );
};

const formatDate = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return '';
  }
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    borderRadius: 16,
    padding: 16,
    backgroundColor: theme.colors.white,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  headerTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: theme.colors.dark,
  },
  headerSubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    marginTop: 2,
  },
  earnedBadge: {
    alignItems: 'flex-end',
    backgroundColor: theme.colors.toastSuccessBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.lightGreenBg,
  },
  earnedLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 10,
    color: theme.colors.moodHappyText,
  },
  earnedAmount: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.moodHappyText,
  },
  loadingContainer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.dark,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.indigoTintBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.indigoTintBorder,
  },
  avatarText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.purple,
  },
  phoneText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 14,
    color: theme.colors.darkText,
  },
  deletedUserText: {
    color: theme.colors.slateGray,
    fontStyle: 'italic',
  },
  joinedDateText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: theme.colors.gray,
    marginTop: 2,
  },
  rewardContainer: {
    alignItems: 'flex-end',
  },
  rewardAmount: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.indicatorGreen,
  },
  rewardedBadge: {
    fontFamily: theme.fonts.medium,
    fontSize: 10,
    color: theme.colors.indicatorGreen,
  },
  pendingBadge: {
    backgroundColor: theme.colors.yellowBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  pendingText: {
    fontFamily: theme.fonts.medium,
    fontSize: 11,
    color: theme.colors.yellowIcon,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
  },
});

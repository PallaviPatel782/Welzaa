import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../config/theme';
import UserIconSvg from '../../assets/icons/userIcon.svg';
import StarIconSvg from '../../assets/icons/starIcon.svg';
import { VerifiedBadge, AppText, ExpertAvatar } from '../common';
import { ExpertData } from '../../types/expert';

export type { ExpertData };

interface ExpertCardProps {
  expert: ExpertData;
  selectedDuration?: number;
  hidePrice?: boolean;
  onPress?: (expert: ExpertData) => void;
}

export const ExpertCard: React.FC<ExpertCardProps> = ({
  expert,
  selectedDuration = 15,
  hidePrice = false,
  onPress,
}) => {
  const effectiveDuration = React.useMemo(() => {
    if (Array.isArray(expert.durations) && expert.durations.length > 0) {
      if (expert.durations.includes(selectedDuration)) {
        return selectedDuration;
      }
      return expert.durations[0];
    }
    return selectedDuration;
  }, [expert.durations, selectedDuration]);

  const displayPrice = React.useMemo(() => {
    if (effectiveDuration === 45) {
      return expert.price45Min || expert.price || expert.price15Min || 0;
    }
    if (effectiveDuration === 30) {
      return expert.price30Min || expert.price || expert.price15Min || 0;
    }
    return expert.price15Min || expert.price || expert.price45Min || 0;
  }, [effectiveDuration, expert.price15Min, expert.price30Min, expert.price45Min, expert.price]);

  const displayTitle = (expert.title || expert.professionalTitle || '').trim();
  const displayCategory = (expert.categoryTag || '').trim();
  const showCategoryPill = Boolean(
    displayCategory && displayCategory.toLowerCase() !== displayTitle.toLowerCase(),
  );

  const modeLabel = expert.mode || (expert.offersOnline ? 'Online' : 'Offline');
  const hasUpcomingSlot =
    expert.nextSlot &&
    expert.nextSlot !== 'No upcoming slots' &&
    expert.nextSlot !== 'No slots in next 7 days';

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.88}
      onPress={() => onPress && onPress(expert)}
    >
      <View style={styles.avatarWrapper}>
        <View style={styles.avatarContainer}>
          <ExpertAvatar
            uri={expert.profileImage}
            name={expert.name}
            width={102}
            height={120}
            borderRadius={15}
            fontSize={32}
          />
          <View style={styles.verifiedBadgePosition}>
            <VerifiedBadge size={18} />
          </View>
        </View>
      </View>

      <View style={styles.detailsContainer}>
        <AppText style={styles.name} numberOfLines={1}>
          {expert.name}
        </AppText>

        {displayTitle ? (
          <AppText style={styles.title} numberOfLines={1}>
            {displayTitle.toUpperCase()}
          </AppText>
        ) : null}

        {showCategoryPill ? (
          <View style={styles.categoryPill}>
            <AppText style={styles.categoryPillText} numberOfLines={1}>
              {displayCategory.toUpperCase()}
            </AppText>
          </View>
        ) : null}

        <View style={styles.infoRow}>
          <UserIconSvg width={14} height={14} color={theme.colors.gray} />
          <AppText style={styles.modeText} numberOfLines={1}>
            {modeLabel}
            {expert.isOnline ? (
              <AppText style={styles.availableText}> • Online Now</AppText>
            ) : hasUpcomingSlot ? (
              <AppText style={styles.availableText}> • {expert.nextSlot}</AppText>
            ) : null}
          </AppText>
        </View>

        <View style={styles.infoRow}>
          <StarIconSvg width={13} height={13} style={styles.starIcon} />
          <AppText style={styles.ratingText}>
            {expert.rating > 0 ? expert.rating.toFixed(1) : 'New'}{' '}
            <AppText style={styles.reviewsText}>
              {expert.reviewCount > 0 ? `(${expert.reviewCount} reviews)` : ''}
              {Number(expert.experienceYears) > 0 ? ` • ${expert.experienceYears} yrs` : ''}
            </AppText>
          </AppText>
        </View>

        <View style={styles.priceRow}>
          <AppText style={styles.priceText}>
            {hidePrice ? '1 Credit ' : `₹ ${displayPrice} `}
            <AppText style={styles.sessionText}>/{effectiveDuration} mins</AppText>
          </AppText>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: theme.colors.white,
    borderRadius: 18,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1.2,
    borderColor: theme.colors.borderGray,
    elevation: 2,
    shadowColor: theme.colors.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  avatarContainer: {
    width: 102,
    height: 120,
    borderRadius: 15,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: theme.colors.imagePlaceholderBg,
  },
  avatarImage: {
    width: 102,
    height: 120,
  },
  starIcon: {
    marginRight: 4,
  },
  verifiedBadgePosition: {
    position: 'absolute',
    bottom: 8,
    right: 4,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  name: {
    fontFamily: theme.fonts.bold,
    fontSize: 15.5,
    color: theme.colors.dark,
    marginBottom: 2,
  },
  title: {
    fontFamily: theme.fonts.semibold,
    fontSize: 10,
    color: theme.colors.gray,
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.expertBadgeBg,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    marginBottom: 6,
  },
  categoryPillText: {
    fontFamily: theme.fonts.bold,
    fontSize: 9.5,
    color: theme.colors.expertBadgeText,
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  modeText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.subtextSlate,
    marginLeft: 4,
  },
  availableText: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.darkPurple,
  },
  ratingText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: theme.colors.dark,
  },
  reviewsText: {
    fontFamily: theme.fonts.regular,
    color: theme.colors.gray,
  },
  priceRow: {
    marginTop: 2,
  },
  priceText: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.dark,
  },
  sessionText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
  },
});

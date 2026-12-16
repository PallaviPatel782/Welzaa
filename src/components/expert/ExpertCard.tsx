import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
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
  const { width: screenWidth } = useWindowDimensions();
  const isCompact = screenWidth <= 375;
  const avatarWidth = Math.round(Math.min(102, Math.max(82, screenWidth * 0.24)));
  const avatarHeight = Math.round(avatarWidth * 1.18);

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
  const reviewLabel = expert.reviewCount === 1 ? 'review' : 'reviews';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isCompact && styles.cardCompact,
      ]}
      activeOpacity={0.88}
      onPress={() => onPress && onPress(expert)}
    >
      <View
        style={[
          styles.avatarWrapper,
          isCompact && styles.avatarWrapperCompact,
        ]}
      >
        <View
          style={[
            styles.avatarContainer,
            { width: avatarWidth, height: avatarHeight },
          ]}
        >
          <ExpertAvatar
            uri={expert.profileImage}
            name={expert.name}
            width={avatarWidth}
            height={avatarHeight}
            borderRadius={14}
            fontSize={isCompact ? 28 : 32}
          />
          <View style={styles.verifiedBadgePosition}>
            <VerifiedBadge size={isCompact ? 16 : 18} />
          </View>
        </View>
      </View>

      <View style={styles.detailsContainer}>
        <AppText style={[styles.name, isCompact && styles.nameCompact]} numberOfLines={1}>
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

        <View style={styles.modeInfoRow}>
          <UserIconSvg
            width={13}
            height={13}
            color={theme.colors.gray}
            style={styles.modeIcon}
          />
          <AppText
            style={[styles.modeText, isCompact && styles.modeTextCompact]}
            numberOfLines={2}
          >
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
          <AppText
            style={[styles.ratingText, isCompact && styles.ratingTextCompact]}
            numberOfLines={1}
          >
            {expert.rating > 0 ? expert.rating.toFixed(1) : 'New'}{' '}
            <AppText style={styles.reviewsText}>
              {expert.reviewCount > 0 ? `(${expert.reviewCount} ${reviewLabel})` : ''}
              {Number(expert.experienceYears) > 0 ? ` • ${expert.experienceYears} yrs` : ''}
            </AppText>
          </AppText>
        </View>

        <View style={styles.priceRow}>
          <AppText style={[styles.priceText, isCompact && styles.priceTextCompact]} numberOfLines={1}>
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
    alignItems: 'center',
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
  cardCompact: {
    padding: 10,
    marginHorizontal: 14,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
    flexShrink: 0,
  },
  avatarWrapperCompact: {
    marginRight: 10,
  },
  avatarContainer: {
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: theme.colors.imagePlaceholderBg,
  },
  starIcon: {
    marginRight: 4,
    flexShrink: 0,
  },
  verifiedBadgePosition: {
    position: 'absolute',
    bottom: 6,
    right: 6,
  },
  detailsContainer: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  name: {
    fontFamily: theme.fonts.bold,
    fontSize: 15.5,
    color: theme.colors.dark,
    marginBottom: 2,
  },
  nameCompact: {
    fontSize: 14.5,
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
    maxWidth: '100%',
    backgroundColor: theme.colors.expertBadgeBg,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    marginBottom: 5,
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
    minWidth: 0,
  },
  modeInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 3,
    minWidth: 0,
  },
  modeIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  modeText: {
    flex: 1,
    flexShrink: 1,
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: theme.colors.subtextSlate,
    marginLeft: 5,
  },
  modeTextCompact: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  availableText: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.darkPurple,
  },
  ratingText: {
    flex: 1,
    flexShrink: 1,
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: theme.colors.dark,
  },
  ratingTextCompact: {
    fontSize: 11.5,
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
  priceTextCompact: {
    fontSize: 15,
  },
  sessionText: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.gray,
  },
});

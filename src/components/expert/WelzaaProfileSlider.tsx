import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { theme } from '../../config/theme';
import { AppText, VerifiedBadge, ExpertAvatar } from '../common';
import StarIconSvg from '../../assets/icons/starIcon.svg';
import { ExpertData } from '../../types/expert';

interface WelzaaProfileSliderProps {
  experts?: ExpertData[];
  isLoading?: boolean;
  onPressExpert?: (expert: ExpertData) => void;
}

export const WelzaaProfileSlider: React.FC<WelzaaProfileSliderProps> = ({
  experts = [],
  isLoading = false,
  onPressExpert,
}) => {
  if (isLoading) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator size="small" color={theme.colors.purple} />
      </View>
    );
  }

  if (experts.length === 0) {
    return (
      <View style={styles.stateContainer}>
        <AppText style={styles.emptyText}>No Welzaa experts available</AppText>
      </View>
    );
  }

  return (
    <View style={styles.sliderContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sliderContent}
      >
        {experts.map((item) => {
          const CardWrapper: any = onPressExpert ? TouchableOpacity : View;
          return (
            <CardWrapper
              key={item.id}
              style={styles.card}
              activeOpacity={0.88}
            >
              <View style={styles.avatarWrapper}>
                <ExpertAvatar
                  uri={item.profileImage}
                  name={item.name}
                  width={72}
                  height={74}
                  borderRadius={14}
                  fontSize={24}
                />
                <View style={styles.badgePosition}>
                  <VerifiedBadge size={18} />
                </View>
              </View>

              <View style={styles.detailsCol}>
                <AppText style={styles.name} numberOfLines={1}>
                  {item.name}
                </AppText>
                {item.professionalTitle || item.title ? (
                  <AppText style={styles.subtitle} numberOfLines={1}>
                    {item.professionalTitle || item.title}
                  </AppText>
                ) : null}
                {item.categoryTag ? (
                  <View style={styles.tagPill}>
                    <AppText style={styles.tagText}>
                      {item.categoryTag}
                    </AppText>
                  </View>
                ) : null}
                <View style={styles.ratingRow}>
                  <StarIconSvg width={12} height={12} style={styles.starIcon} />
                  <AppText style={styles.ratingText}>
                    {item.rating > 0 ? item.rating.toFixed(1) : 'New'}{' '}
                    <AppText style={styles.reviewsText}>
                      {item.reviewCount > 0 ? `(${item.reviewCount} reviews)` : ''}
                    </AppText>
                  </AppText>
                </View>
              </View>
            </CardWrapper>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  sliderContainer: {
    paddingTop: 2,
    paddingBottom: 12,
  },
  stateContainer: {
    height: 108,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  emptyText: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.gray,
  },
  sliderContent: {
    paddingHorizontal: 16,
    paddingRight: 6,
  },
  card: {
    flexDirection: 'row',
    width: 236,
    height: 94,
    backgroundColor: theme.colors.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: theme.colors.borderGray,
    padding: 10,
    marginRight: 12,
    alignItems: 'center',
    shadowColor: theme.colors.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarWrapper: {
    width: 72,
    height: 74,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: theme.colors.borderGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 72,
    height: 74,
  },
  sliderAvatarPlaceholder: {
    width: 72,
    height: 74,
    backgroundColor: theme.colors.borderGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderAvatarText: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    color: theme.colors.gray,
  },
  starIcon: {
    marginRight: 4,
  },
  badgePosition: {
    position: 'absolute',
    bottom: 2,
    right: 2,
  },
  detailsCol: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },
  name: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.dark,
    lineHeight: 16,
  },
  subtitle: {
    fontFamily: theme.fonts.semibold,
    fontSize: 9,
    color: theme.colors.gray,
    letterSpacing: 0.4,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  tagPill: {
    backgroundColor: theme.colors.expertBadgeBg,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginVertical: 4,
  },
  tagText: {
    fontFamily: theme.fonts.bold,
    fontSize: 8.5,
    color: theme.colors.expertBadgeText,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    color: theme.colors.dark,
  },
  reviewsText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: theme.colors.gray,
  },
});

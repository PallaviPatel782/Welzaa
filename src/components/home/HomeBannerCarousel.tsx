import React, { useState, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { AppText } from '../common';
import { theme } from '../../config/theme';
import { BannerItem } from '../../types/api/bannerTypes';
import { resolveImageUrl } from '../../utils/formatters';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = SCREEN_WIDTH - 32;
const BANNER_HEIGHT = 108;

interface HomeBannerCarouselProps {
  banners: BannerItem[];
  onBannerPress: (banner: BannerItem) => void;
}

const getActionLabel = (item: BannerItem | any): string | null => {
  const explicitText = item.buttonText || item.buttonTitle || item.ctaText || item.actionText;
  if (explicitText && typeof explicitText === 'string') {
    return explicitText;
  }

  if (!item.actionType || item.actionType === 'none') {
    return null;
  }

  if (item.actionType === 'coupon') {
    return 'Claim Offer';
  }
  if (item.actionType === 'screen') {
    const val = (item.actionValue || '').toLowerCase().trim();
    if (val === 'sessions' || val === 'session' || val === 'booking') return 'Join Session';
    if (val === 'wallet') return 'View Wallet';
    if (val === 'refer') return 'Refer Friend';
    if (val === 'sos') return 'SOS Help';
    if (val === 'mood') return 'Log Mood';
    if (val === 'journal') return 'My Journal';
    if (val === 'coupons') return 'View Coupons';
    if (val === 'experts' || val === 'marketplace') return 'Explore';
    return 'Explore';
  }
  if (item.actionType === 'url') {
    return 'Learn More';
  }
  return null;
};

export const HomeBannerCarousel: React.FC<HomeBannerCarouselProps> = ({
  banners,
  onBannerPress,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  if (!banners || banners.length === 0) {
    return null;
  }

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (BANNER_WIDTH + 12));
    if (index >= 0 && index < banners.length) {
      setActiveIndex(index);
    }
  };

  const renderItem = ({ item, index }: { item: BannerItem; index: number }) => {
    const resolvedUri = resolveImageUrl(item.imageUrl);
    const actionLabel = getActionLabel(item);

    return (
      <TouchableOpacity
        key={item.id || String(index)}
        style={styles.bannerCard}
        activeOpacity={actionLabel || (item.actionType && item.actionType !== 'none') ? 0.9 : 1}
        onPress={() => onBannerPress(item)}
      >
        {resolvedUri ? (
          <Image
            source={{ uri: resolvedUri }}
            style={styles.bannerImage}
            resizeMode="cover"
          />
        ) : null}

        <View style={styles.imageOverlay} />

        <View style={styles.contentOverlay}>
          <View style={styles.textContainer}>
            {item.title ? (
              <AppText style={styles.title} numberOfLines={1}>
                {item.title}
              </AppText>
            ) : null}
            {item.subtitle ? (
              <AppText style={styles.subtitle} numberOfLines={2}>
                {item.subtitle}
              </AppText>
            ) : null}

            {item.actionValue ? (
              <View style={styles.couponBadge}>
                <AppText style={styles.couponBadgeLabel}>Use Code</AppText>
                <AppText style={styles.couponBadgeCode}>
                  {item.actionValue}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        {actionLabel ? (
          <View style={styles.actionButton}>
            <AppText style={styles.actionButtonText}>{actionLabel}</AppText>
          </View>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={banners}
        renderItem={renderItem}
        keyExtractor={(item, index) => item.id || String(index)}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={BANNER_WIDTH + 12}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        onMomentumScrollEnd={handleMomentumScrollEnd}
      />

      {banners.length > 1 && (
        <View style={styles.paginationDots}>
          {banners.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                activeIndex === i ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    marginTop: 0
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  bannerCard: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: theme.colors.offerRed,
    elevation: 3,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  bannerImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: 18,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    backgroundColor: theme.colors.blackAlpha28,
    borderRadius: 18,
  },
  contentOverlay: {
    flex: 1,
    paddingLeft: 16,
    paddingRight: 110,
    paddingVertical: 12,
    justifyContent: 'center',
    zIndex: 2,
  },
  textContainer: {
    justifyContent: 'center',
  },
  title: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.white,
    letterSpacing: 0.2,
    textShadowColor: theme.colors.overlayMedium,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.whiteAlpha95,
    marginTop: 2,
    lineHeight: 16,
    textShadowColor: theme.colors.overlayMedium,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  couponBadge: {
    backgroundColor: theme.colors.white,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginTop: 6,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  couponBadgeLabel: {
    fontFamily: theme.fonts.bold,
    fontSize: 9,
    color: theme.colors.offerRed,
    textTransform: 'uppercase',
  },
  couponBadgeCode: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.offerRed,
    letterSpacing: 0.5,
  },
  actionButton: {
    position: 'absolute',
    bottom: 12,
    right: 14,
    backgroundColor: theme.colors.white,
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 3,
  },
  actionButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.offerRed,
  },
  paginationDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
  activeDot: {
    width: 16,
    backgroundColor: theme.colors.purple,
  },
  inactiveDot: {
    width: 6,
    backgroundColor: theme.colors.moodStressedBorder,
  },
});

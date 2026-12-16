import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../../config/theme';
import { HomeExpertCardItem } from '../../types/api/homeTypes';
import ChevronRightSvg from '../../assets/icons/chevronRight.svg';
import ArrowRightSvg from '../../assets/icons/arrowRight.svg';
import ChatBubbleIconSvg from '../../assets/icons/chatBubbleIcon.svg';
import UserIconSvg from '../../assets/icons/userIcon.svg';
import PlayIconSvg from '../../assets/icons/playIcon.svg';
import BookOpenIconSvg from '../../assets/icons/bookOpenIcon.svg';
import WellnessArticleIconSvg from '../../assets/icons/WellnessArticle.svg';
import MoodHistoryIconSvg from '../../assets/icons/MoodHistory.svg';
import TargetIconSvg from '../../assets/icons/targetIcon.svg';

interface HomeBannerCardProps {
  activeTab?: 'welzaa' | 'marketplace';
  expertCard?: HomeExpertCardItem | null;
  welzaaExpert?: {
    available?: boolean;
    startingPrice?: number;
    [key: string]: any;
  } | null;
  upcomingSession?: any | null;
  roundedTop?: boolean;
  onCtaPress?: (action: string) => void;
  onGetMatchedPress?: () => void;
}

export const HomeBannerCard: React.FC<HomeBannerCardProps> = ({
  activeTab = 'welzaa',
  expertCard,
  roundedTop = false,
  onCtaPress,
  onGetMatchedPress,
}) => {
  const navigation = useNavigation<any>();

  const isWelzaa = activeTab === 'welzaa';

  if (!expertCard) {
    return null;
  }

  const isAvailable = expertCard ? expertCard.available !== false : true;

  const startingPrice = expertCard?.startingPrice;
  const showPricePill =
    startingPrice !== null &&
    startingPrice !== undefined &&
    Number(startingPrice) > 0;
  const priceLabel = expertCard?.priceNote || '';
  const oldPrice = expertCard?.oldPrice ? `₹${expertCard.oldPrice}` : null;
  const newPrice = startingPrice !== undefined && startingPrice !== null ? `₹${startingPrice}` : '';

  const themeColor = isWelzaa ? theme.colors.deepPurple : theme.colors.green;
  const stepsCardBg = isWelzaa ? theme.colors.softPurpleLight : theme.colors.white;
  const badgeTextColor = isWelzaa ? theme.colors.deepPurple : theme.colors.black;

  const badgeText = expertCard?.badge || '';
  const heading = expertCard?.title || '';
  const headingColor = isWelzaa ? theme.colors.white : theme.colors.black;

  const quickTabIconColor = isWelzaa ? theme.colors.white : theme.colors.black;
  const quickTabTextColor = isWelzaa ? theme.colors.white : theme.colors.black;
  const quickTabsBorderColor = isWelzaa ? theme.colors.whiteAlpha25 : theme.colors.indigoAlpha15;

  const pricePillBg = isWelzaa ? theme.colors.brightYellow : theme.colors.bannerChartreuse;
  const oldPriceColor = isWelzaa ? theme.colors.priceAmberText : theme.colors.subtextSlate;
  const newPriceColor = theme.colors.black;
  const priceDividerColor = isWelzaa ? theme.colors.overlayLight : theme.colors.indigoAlpha20;
  const priceLabelColor = theme.colors.black;

  const stepIconBgColor = isWelzaa ? theme.colors.deepPurple : theme.colors.green;
  const stepIconColor = theme.colors.white;
  const stepTextColor = isWelzaa ? theme.colors.black : theme.colors.black;

  const steps = Array.isArray(expertCard?.steps) ? expertCard.steps : [];

  const buttonText = expertCard?.cta?.label || '';
  const buttonAction = expertCard?.cta?.action || (isWelzaa ? 'instant_match' : 'browse_experts');
  const buttonBgColor = isAvailable ? (isWelzaa ? theme.colors.deepPurple : theme.colors.green) : theme.colors.slateGray;
  const buttonTextColor = isAvailable ? (isWelzaa ? theme.colors.white : theme.colors.black) : theme.colors.white;
  const buttonArrowColor = isAvailable ? (isWelzaa ? theme.colors.white : theme.colors.black) : theme.colors.white;

  const handlePressAction = () => {
    if (!isAvailable) return;
    if (onCtaPress) {
      onCtaPress(buttonAction);
    } else if (onGetMatchedPress) {
      onGetMatchedPress();
    }
  };

  return (
    <View style={styles.outerContainer}>
      <View
        style={[
          styles.cardContainer,
          roundedTop ? styles.cardContainerRoundedTop : styles.cardContainerFlatTop,
          {
            backgroundColor: themeColor,
            shadowColor: themeColor,
          },
        ]}
      >
        <View style={[styles.quickTabsRow, { borderColor: quickTabsBorderColor }]}>
          <TouchableOpacity
            style={styles.quickTabItem}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('JournalEntries', { initialTab: 'myJournal' })
            }
          >
            <BookOpenIconSvg width={18} height={18} color={quickTabIconColor} />
            <Text style={[styles.quickTabText, { color: quickTabTextColor }]}>
              My Journal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickTabItem}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('JournalEntries', { initialTab: 'articles' })
            }
          >
            <WellnessArticleIconSvg width={18} height={18} color={quickTabIconColor} />
            <Text style={[styles.quickTabText, { color: quickTabTextColor }]}>
              Wellness Article
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickTabItem}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('MoodHistory')}
          >
            <MoodHistoryIconSvg width={18} height={18} color={quickTabIconColor} />
            <Text style={[styles.quickTabText, { color: quickTabTextColor }]}>
              Mood History
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickTabItem}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('ReferAFriend')}
          >
            <UserIconSvg width={18} height={18} color={quickTabIconColor} />
            <Text style={[styles.quickTabText, { color: quickTabTextColor }]}>
              Refer a Friend
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.topContentRow}
          activeOpacity={0.9}
          onPress={handlePressAction}
        >
          <View style={styles.leftColumn}>
            {!!badgeText && (
              <View style={styles.affordableBadge}>
                <Text style={[styles.affordableBadgeText, { color: badgeTextColor }]}>
                  {badgeText}
                </Text>
              </View>
            )}

            {!!heading && (
              <Text style={[styles.heading, { color: headingColor }]}>{heading}</Text>
            )}

            {showPricePill && (
              <View style={[styles.pricePill, { backgroundColor: pricePillBg }]}>
                {!!oldPrice && (
                  <Text style={[styles.oldPrice, { color: oldPriceColor }]}>{oldPrice}</Text>
                )}
                <Text style={[styles.newPrice, { color: newPriceColor }]}>{newPrice}</Text>
                {!!priceLabel && (
                  <>
                    <View style={[styles.priceDivider, { backgroundColor: priceDividerColor }]} />
                    <Text style={[styles.forNewUsersText, { color: priceLabelColor }]}>{priceLabel}</Text>
                  </>
                )}
              </View>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.characterContainer} pointerEvents="none">
          {isWelzaa ? (
            <Image
              source={require('../../assets/images/welzaaBanner.webp')}
              style={styles.welzaaCharacterImage}
              resizeMode="contain"
            />
          ) : (
            <Image
              source={require('../../assets/images/marketplaceBanner.webp')}
              style={styles.marketplaceCharacterImage}
              resizeMode="contain"
            />
          )}
        </View>

        <View style={[styles.stepsCard, { backgroundColor: stepsCardBg }]}>
          {steps.length > 0 && (
            <View style={styles.stepsRow}>
              {steps.map((item, index) => {
                const isFirst = index === 0;
                const isSecond = index === 1;

                const renderStepIcon = () => {
                  if (isFirst) {
                    if (isWelzaa) {
                      return (
                        <View style={[styles.stepIconBg, { backgroundColor: stepIconBgColor }]}>
                          <ChatBubbleIconSvg width={12} height={12} color={stepIconColor} />
                        </View>
                      );
                    }
                    return <TargetIconSvg width={22} height={22} />;
                  }
                  if (isSecond) {
                    return (
                      <View style={[styles.stepIconBg, { backgroundColor: stepIconBgColor }]}>
                        <UserIconSvg width={13} height={13} color={stepIconColor} />
                      </View>
                    );
                  }
                  return (
                    <View style={[styles.stepIconBg, { backgroundColor: stepIconBgColor }]}>
                      <PlayIconSvg width={12} height={12} color={stepIconColor} />
                    </View>
                  );
                };

                return (
                  <React.Fragment key={item.step || String(index)}>
                    {index > 0 && (
                      <ChevronRightSvg
                        width={10}
                        height={10}
                        color={theme.colors.slateGray}
                        style={styles.stepChevron}
                      />
                    )}
                    <View style={styles.stepItem}>
                      {renderStepIcon()}
                      <Text style={[styles.stepText, { color: stepTextColor }]}>
                        {item.label}
                      </Text>
                    </View>
                  </React.Fragment>
                );
              })}
            </View>
          )}

          {!!buttonText && (
            <TouchableOpacity
              style={[styles.getMatchedButton, { backgroundColor: buttonBgColor }]}
              activeOpacity={0.85}
              disabled={!isAvailable}
              onPress={handlePressAction}
            >
              <Text style={[styles.getMatchedButtonText, { color: buttonTextColor }]}>{buttonText}</Text>
              <ArrowRightSvg width={14} height={14} color={buttonArrowColor} />
            </TouchableOpacity>
          )}

        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  joinBookedSessionBtn: {
    backgroundColor: theme.colors.greenIcon,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 6,
  },
  joinBookedSessionBtnText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.white,
  },
  outerContainer: {
    backgroundColor: 'transparent',
    width: '100%',
  },
  cardContainer: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  cardContainerRoundedTop: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
  },
  cardContainerFlatTop: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    paddingTop: 8,
  },
  quickTabsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingHorizontal: 0,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderColor: theme.colors.whiteAlpha25,
  },
  quickTabItem: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
    paddingBottom: 5,
    position: 'relative',
  },
  quickTabText: {
    fontFamily: theme.fonts.bold,
    fontSize: 9.5,
    color: theme.colors.whiteAlpha80,
    marginTop: 2,
    textAlign: 'center',
  },
  quickTabTextActive: {
    color: theme.colors.white,
  },
  quickTabActiveLine: {
    position: 'absolute',
    bottom: -1,
    height: 3,
    width: '75%',
    backgroundColor: theme.colors.white,
    borderRadius: 2,
    zIndex: 2,
  },
  topContentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    minHeight: 140,
  },
  leftColumn: {
    flex: 1,
    paddingRight: 115,
    zIndex: 5,
  },
  characterContainer: {
    position: 'absolute',
    right: 8,
    bottom: 56,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marketplaceCharacterImage: {
    width: 145,
    height: 170,
  },
  welzaaCharacterImage: {
    width: 140,
    height: 170,
  },
  affordableBadge: {
    backgroundColor: theme.colors.white,
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginVertical: 6,
  },
  affordableBadgeText: {
    fontFamily: theme.fonts.bold,
    fontSize: 9.5,
    letterSpacing: 0.5,
  },
  heading: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.white,
    lineHeight: 22,
    marginBottom: 8,
  },
  pricePill: {
    backgroundColor: theme.colors.brightYellow,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 5,
    zIndex: 12,
  },
  oldPrice: {
    fontFamily: theme.fonts.medium,
    fontSize: 12,
    color: theme.colors.priceAmberText,
    textDecorationLine: 'line-through',
  },
  newPrice: {
    fontFamily: theme.fonts.bold,
    fontSize: 17,
    color: theme.colors.black,
  },
  priceDivider: {
    width: 1,
    height: 14,
    backgroundColor: theme.colors.overlayLight,
  },
  forNewUsersText: {
    fontFamily: theme.fonts.bold,
    fontSize: 11,
    color: theme.colors.black,
  },
  stepsCard: {
    borderRadius: 16,
    padding: 9,
    marginTop: 8,
    zIndex: 20,
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 5,
  },
  stepIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 8.5,
    color: theme.colors.black,
    lineHeight: 11,
    flexShrink: 1,
  },
  stepChevron: {
    marginHorizontal: 1,
  },
  getMatchedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 20,
    gap: 6,
  },
  getMatchedButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13.5,
    color: theme.colors.white,
  },
});

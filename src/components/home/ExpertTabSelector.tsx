import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../config/theme';
import { HomeBannerCard } from './HomeBannerCard';
import { HomeExpertCardItem } from '../../types/api/homeTypes';

import WelzaaExpertSvg from '../../assets/illustrations/WelzaaExpert.svg';
import MarketplaceExpertSvg from '../../assets/illustrations/MarketplaceExpert.svg';
import FilletWaveRightSvg from '../../assets/illustrations/filletWaveRight.svg';
import FilletWaveLeftSvg from '../../assets/illustrations/filletWaveLeft.svg';

interface ExpertTabSelectorProps {
  initialTab?: 'welzaa' | 'marketplace';
  expertCards?: HomeExpertCardItem[];
  welzaaExpert?: {
    available?: boolean;
    startingPrice?: number;
    [key: string]: any;
  } | null;
  upcomingSession?: any | null;
  isOrgUser?: boolean;
  onSelectTab?: (tab: 'welzaa' | 'marketplace') => void;
  onGetMatchedPress?: (tab: 'welzaa' | 'marketplace') => void;
  onCtaPress?: (action: string, tab: 'welzaa' | 'marketplace') => void;
}

export const ExpertTabSelector: React.FC<ExpertTabSelectorProps> = ({
  initialTab = 'welzaa',
  expertCards,
  welzaaExpert,
  upcomingSession,
  isOrgUser = false,
  onSelectTab,
  onGetMatchedPress,
  onCtaPress,
}) => {
  const welzaaCard = expertCards?.find((c) => c.type === 'welzaa');
  const marketplaceCard = expertCards?.find((c) => c.type === 'marketplace');

  const isWelzaaAvailable = welzaaCard ? welzaaCard.available !== false : true;
  const isMarketplaceAvailable = !isOrgUser && (marketplaceCard ? marketplaceCard.available !== false : true);

  const effectiveInitialTab = isOrgUser
    ? 'welzaa'
    : isWelzaaAvailable
      ? initialTab
      : isMarketplaceAvailable
        ? 'marketplace'
        : initialTab;

  const [activeExpertTab, setActiveExpertTab] = useState<'welzaa' | 'marketplace'>(effectiveInitialTab);

  const handleTabPress = (tab: 'welzaa' | 'marketplace') => {
    if (isOrgUser && tab === 'marketplace') {
      return;
    }
    setActiveExpertTab(tab);
    if (onSelectTab) {
      onSelectTab(tab);
    }
  };

  const activePurple = theme.colors.deepPurple;
  const activeGreen = theme.colors.green;

  const currentTab: 'welzaa' | 'marketplace' = isOrgUser ? 'welzaa' : activeExpertTab;
  const isWelzaa = currentTab === 'welzaa';
  const isMarketplace = currentTab === 'marketplace';

  const welzaaLabel = welzaaCard?.label || (isOrgUser ? 'Welzaa Expert' : '');
  const marketplaceLabel = marketplaceCard?.label || '';
  const currentCard = isWelzaa ? welzaaCard : marketplaceCard;

  const hasCardContent = Boolean(
    currentCard &&
      (currentCard.title ||
        currentCard.cta?.label ||
        (Array.isArray(currentCard.steps) && currentCard.steps.length > 0)),
  );

  if (!Array.isArray(expertCards) || expertCards.length === 0 || !hasCardContent) {
    return null;
  }

  return (
    <View style={[styles.container, isOrgUser && styles.containerOrg]}>
      {!isOrgUser && (
        <View style={styles.tabHeaderRow}>
          <View
            style={[
              styles.tabWrapper,
              isWelzaa ? styles.tabWrapperActive : styles.tabWrapperInactive,
            ]}
          >
            <TouchableOpacity
              style={[
                styles.tabCard,
                isWelzaa ? styles.tabCardWelzaaActive : styles.tabCardInactive,
              ]}
              activeOpacity={0.85}
              onPress={() => handleTabPress('welzaa')}
            >
              <View style={styles.avatarWrapper}>
                <WelzaaExpertSvg width={48} height={48} />
              </View>
              <Text
                style={[
                  styles.tabTitle,
                  isWelzaa ? styles.tabTitleActive : styles.tabTitleInactive,
                ]}
              >
                {welzaaLabel}
              </Text>
            </TouchableOpacity>

            {isWelzaa && (
              <>
                <View style={styles.filletWaveOuterLeft}>
                  <FilletWaveLeftSvg width={28} height={24} color={activePurple} />
                </View>
                <View style={styles.filletWaveRightInner}>
                  <FilletWaveRightSvg width={28} height={24} color={activePurple} />
                </View>
              </>
            )}
          </View>

          <View
            style={[
              styles.tabWrapper,
              isMarketplace ? styles.tabWrapperActive : styles.tabWrapperInactive,
            ]}
          >
            <TouchableOpacity
              style={[
                styles.tabCard,
                isMarketplace
                  ? styles.tabCardMarketplaceActive
                  : styles.tabCardInactive,
              ]}
              activeOpacity={0.85}
              onPress={() => handleTabPress('marketplace')}
            >
              <View style={styles.avatarWrapper}>
                <MarketplaceExpertSvg width={48} height={48} />
              </View>
              <Text
                style={[
                  styles.tabTitle,
                  isMarketplace ? { color: theme.colors.black } : styles.tabTitleInactive,
                ]}
              >
                {marketplaceLabel}
              </Text>
            </TouchableOpacity>

            {isMarketplace && (
              <>
                <View style={styles.filletWaveLeftInner}>
                  <FilletWaveLeftSvg width={28} height={24} color={activeGreen} />
                </View>
                <View style={styles.filletWaveOuterRight}>
                  <FilletWaveRightSvg width={28} height={24} color={activeGreen} />
                </View>
              </>
            )}
          </View>
        </View>
      )}

      <HomeBannerCard
        activeTab={currentTab}
        expertCard={currentCard}
        welzaaExpert={welzaaExpert}
        upcomingSession={upcomingSession}
        roundedTop={isOrgUser}
        onCtaPress={(action) => {
          if (onCtaPress) {
            onCtaPress(action, currentTab);
          } else if (onGetMatchedPress) {
            onGetMatchedPress(currentTab);
          }
        }}
        onGetMatchedPress={() => {
          if (onCtaPress && currentCard?.cta?.action) {
            onCtaPress(currentCard.cta.action, currentTab);
          } else if (onGetMatchedPress) {
            onGetMatchedPress(currentTab);
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
    paddingHorizontal: 0,
    width: '100%',
    backgroundColor: theme.colors.tabDividerGray,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  containerOrg: {
    backgroundColor: 'transparent',
  },
  tabHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    width: '100%',
    paddingHorizontal: 20,
    backgroundColor: theme.colors.tabDividerGray,
    paddingTop: 12,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginBottom: -1,
    borderBottomWidth: 0,
  },
  tabWrapper: {
    flex: 1,
    position: 'relative',
  },
  tabWrapperActive: {
    zIndex: 5,
    elevation: 5,
  },
  tabWrapperInactive: {
    zIndex: 1,
    elevation: 1,
  },
  tabCard: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 4,
    marginBottom: -1,
  },
  tabCardWelzaaActive: {
    backgroundColor: theme.colors.deepPurple,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  tabCardMarketplaceActive: {
    backgroundColor: theme.colors.green,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  tabCardInactive: {
    backgroundColor: 'transparent',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  filletWaveOuterLeft: {
    position: 'absolute',
    bottom: -1,
    left: -24,
    width: 28,
    height: 24,
    zIndex: 10,
  },
  filletWaveRightInner: {
    position: 'absolute',
    bottom: -1,
    right: -24,
    width: 28,
    height: 24,
    zIndex: 10,
  },
  filletWaveLeftInner: {
    position: 'absolute',
    bottom: -1,
    left: -24,
    width: 28,
    height: 24,
    zIndex: 10,
  },
  filletWaveOuterRight: {
    position: 'absolute',
    bottom: -1,
    right: -24,
    width: 28,
    height: 24,
    zIndex: 10,
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  tabTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 12.5,
  },
  tabTitleActive: {
    color: theme.colors.white,
  },
  tabTitleInactive: {
    color: theme.colors.charcoal,
  },
});

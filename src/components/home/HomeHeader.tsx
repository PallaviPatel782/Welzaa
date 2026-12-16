import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { theme } from '../../config/theme';
import { useNotificationUnreadCountQuery } from '../../hooks';

import WalletSvg from '../../assets/icons/wallet.svg';
import BellSvg from '../../assets/icons/bell.svg';
import ChevronDownSvg from '../../assets/icons/chevronDown.svg';
import HomeIconSvg from '../../assets/icons/home.svg';
import BriefcaseWorkIconSvg from '../../assets/icons/briefcaseWorkIcon.svg';

interface HomeHeaderProps {
  location?: string;
  unreadCount?: number;
  onLocationPress?: () => void;
  onWalletPress?: () => void;
  onNotificationPress?: () => void;
  onSOSPress?: () => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  location = 'Select Location',
  unreadCount: propUnreadCount,
  onLocationPress,
  onWalletPress,
  onNotificationPress,
  onSOSPress,
}) => {
  const { data: unreadData } = useNotificationUnreadCountQuery();
  const unreadCount = propUnreadCount !== undefined ? propUnreadCount : (unreadData?.data?.unreadCount ?? 0);
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Image
          source={require('../../assets/logos/homelogo.webp')}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <View style={styles.actionsGroup}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.7}
            onPress={onWalletPress}
          >
            <WalletSvg width={20} height={20} color={theme.colors.greenIcon} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.7}
            onPress={onNotificationPress}
          >
            <BellSvg width={20} height={20} />
            {unreadCount > 0 && (
              <View style={styles.redBadge}>
                <Text style={styles.badgeText}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sosButton}
            activeOpacity={0.8}
            onPress={onSOSPress}
          >
            <Text style={styles.sosText}>SOS</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={styles.locationBar}
        activeOpacity={0.7}
        onPress={onLocationPress}
      >
        {location?.toLowerCase().includes('office') || location?.toLowerCase().includes('work') ? (
          <BriefcaseWorkIconSvg
            width={16}
            height={16}
            color={theme.colors.black}
            style={styles.locationPin}
          />
        ) : (
          <HomeIconSvg
            width={16}
            height={16}
            color={theme.colors.black}
            style={styles.locationPin}
          />
        )}

        <Text style={styles.locationText} numberOfLines={1}>
          {location}
        </Text>

        <ChevronDownSvg width={14} height={14} style={styles.chevron} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  logoImage: {
    width: 120,
    height: 42,
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  redBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.red,
    borderWidth: 1.5,
    borderColor: theme.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
    zIndex: 10,
  },
  badgeText: {
    fontFamily: theme.fonts.bold,
    fontSize: 9,
    color: theme.colors.white,
    textAlign: 'center',
    includeFontPadding: false,
    lineHeight: 11,
  },
  sosButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.red,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  sosText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: theme.colors.white,
    letterSpacing: 0.5,
  },
  locationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 2,
  },
  locationPin: {
    marginRight: 6,
  },
  locationText: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.black,
    flexShrink: 1,
  },
  chevron: {
    marginLeft: 4,
  },
});

import React from 'react';
import { View, TouchableOpacity, StyleSheet, Share, Image, Platform } from 'react-native';
import { AppText } from '../common';
import { theme } from '../../config/theme';
import { APP_LINKS } from '../../config/env';
import ShareIconSvg from '../../assets/icons/shareIcon.svg';

const referBannerImg = require('../../assets/images/ReferBanner.png');

interface ReferralCodeCardProps {
  referralCode?: string;
  rewardPerReferral?: number;
  totalEarned?: number;
  shareUrl?: string;
  appLink?: string;
  androidAppLink?: string;
  iosAppLink?: string;
}

export const ReferralCodeCard: React.FC<ReferralCodeCardProps> = ({
  referralCode = '',
  rewardPerReferral = 0,
  shareUrl,
  appLink,
  androidAppLink,
  iosAppLink,
}) => {
  const handleShare = async () => {
    try {
      const code = referralCode?.trim();
      const platformLink =
        Platform.OS === 'ios'
          ? iosAppLink || shareUrl || appLink || APP_LINKS.WEBSITE_URL
          : androidAppLink || shareUrl || appLink || APP_LINKS.ANDROID_STORE_URL;
      const codeLine = code
        ? `Use my referral code ${code} while signing up.`
        : 'Sign up today to begin your journey.';
      const shareMessage = `💚 A little step towards a happier you! 💜\n\nJoin Welzaa and begin your wellness & wellbeing journey. ${codeLine} ✨\n\nDownload Welzaa: ${platformLink}\n\nConnect • Express • Resolve 🌿`;
      await Share.share({
        message: shareMessage,
        url: platformLink,
      });
    } catch {
    }
  };

  const subtitleText =
    rewardPerReferral > 0
      ? `Earn ₹${rewardPerReferral} for every friend`
      : 'Share with friends & family';

  return (
    <View style={styles.cardContainer}>
      <Image
        source={referBannerImg}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <View style={styles.textColumn}>
        <AppText style={styles.cardTitle}>Refer A Friend</AppText>
        <AppText style={styles.cardSubtitle}>{subtitleText}</AppText>
        <View style={styles.codeBadge}>
          <AppText style={styles.codeLabel}>Your Code: </AppText>
          <AppText style={styles.codeText}>{referralCode || '...'}</AppText>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleShare}
        style={styles.shareCircle}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <ShareIconSvg width={44} height={44} color={theme.colors.dark} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    position: 'relative',
    borderRadius: 16,
    backgroundColor: theme.colors.cardCream,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.softAmber,
    overflow: 'hidden',
  },
  textColumn: {
    flex: 1,
    zIndex: 2,
    marginRight: 10,
  },
  cardTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.dark,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.gray,
    lineHeight: 18,
    marginBottom: 10,
  },
  codeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.dark,
  },
  codeText: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.blueText,
    letterSpacing: 1,
  },
  shareCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
});

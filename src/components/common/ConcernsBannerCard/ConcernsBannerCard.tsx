import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { theme } from '../../../config/theme';
import CounselingSvg from '../../../assets/icons/Counseling.svg';
import ChevronRightSvg from '../../../assets/icons/chevronRight.svg';

interface ConcernsBannerCardProps {
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  title?: string;
  subtitle?: string;
}

export const ConcernsBannerCard: React.FC<ConcernsBannerCardProps> = ({
  onPress,
  style,
  title = 'Tell us what you need support with',
  subtitle = 'Choose your focus areas so we can personalize your experience.',
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      activeOpacity={0.88}
      onPress={onPress}
    >
      <View style={styles.cardInner}>
        <View style={styles.iconCircle}>
          <CounselingSvg width={28} height={28} />
        </View>

        <View style={styles.textContainer}>
          <View style={styles.badgeRow}>
            <View style={styles.badgePill}>
              <Text style={styles.badgeText}>RECOMMENDED</Text>
            </View>
          </View>

          <Text style={styles.titleText}>{title}</Text>
          <Text style={styles.subtitleText}>{subtitle}</Text>

          <View style={styles.actionRow}>
            <Text style={styles.actionText}>Select topics</Text>
            <ChevronRightSvg
              width={14}
              height={14}
              color={theme.colors.purple}
              style={styles.chevronIcon}
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.concernsCardBg,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: theme.colors.concernsCardBorder,
    padding: 16,
    marginVertical: 10,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.concernsChipBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  badgePill: {
    backgroundColor: theme.colors.concernsChipBg,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: theme.fonts.bold,
    fontSize: 9.5,
    color: theme.colors.purple,
    letterSpacing: 0.6,
  },
  titleText: {
    fontFamily: theme.fonts.bold,
    fontSize: 15.5,
    color: theme.colors.concernsTitle,
    lineHeight: 21,
    marginBottom: 4,
  },
  subtitleText: {
    fontFamily: theme.fonts.regular,
    fontSize: 12.5,
    color: theme.colors.concernsSubtitle,
    lineHeight: 17,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.concernsCardBorder,
  },
  actionText: {
    fontFamily: theme.fonts.semibold,
    fontSize: 12,
    color: theme.colors.purple,
  },
  chevronIcon: {
    marginLeft: 4,
  },
});

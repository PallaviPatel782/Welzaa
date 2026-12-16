import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { AppText } from '../common';
import { theme } from '../../config/theme';

export const JournalHeaderBanner: React.FC = () => {
  return (
    <View style={styles.bannerContainer}>
      <View style={styles.textCol}>
        <AppText style={styles.bannerTitle}>Your Journal</AppText>
        <AppText style={styles.bannerSubtitle}>
          A safe space for your thoughts, feeling and growth.
        </AppText>
      </View>
      <View style={styles.illustrationCol}>
        <Image
          source={require('../../assets/illustrations/JournalEntries.webp')}
          style={styles.illustrationImg}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.softPinkBanner,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  textCol: {
    flex: 1,
    marginRight: 10,
  },
  bannerTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    color: theme.colors.dark,
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 12,
    color: theme.colors.gray,
    lineHeight: 16,
  },
  illustrationCol: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  illustrationImg: {
    width: 90,
    height: 70,
  },
});

import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { theme } from '../../config/theme';

export interface ProfileMenuCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const ProfileMenuCard: React.FC<ProfileMenuCardProps> = ({ children, style }) => (
  <View style={[styles.cardContainer, style]}>{children}</View>
);

export const ProfileMenuDivider: React.FC<{ style?: StyleProp<ViewStyle> }> = ({ style }) => (
  <View style={[styles.divider, style]} />
);

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    marginBottom: 10,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: theme.colors.pureBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
  },
});

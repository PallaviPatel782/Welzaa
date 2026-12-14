import React from 'react';
import { View, StyleSheet, TouchableOpacity, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { AppText } from '../common';
import ChevronRightSvg from '../../assets/icons/chevronRight.svg';
import ChevronDownSvg from '../../assets/icons/chevronDown.svg';
import { theme } from '../../config/theme';

export interface ProfileMenuItemProps {
  icon: React.ReactNode;
  title: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  isExpanded?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  activeOpacity?: number;
}

export const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({
  icon,
  title,
  onPress,
  rightElement,
  showChevron = true,
  isExpanded,
  style,
  textStyle,
  activeOpacity = 0.7,
}) => {
  const renderRight = () => {
    if (rightElement !== undefined) return rightElement;
    if (isExpanded !== undefined) {
      return isExpanded ? (
        <ChevronDownSvg width={18} height={18} color={theme.colors.navy} />
      ) : (
        <ChevronRightSvg width={18} height={18} color={theme.colors.navy} />
      );
    }
    if (showChevron) {
      return <ChevronRightSvg width={18} height={18} color={theme.colors.navy} />;
    }
    return null;
  };

  return (
    <TouchableOpacity
      style={[styles.menuItem, style]}
      activeOpacity={activeOpacity}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.menuItemLeft}>
        {icon}
        <AppText style={[styles.menuItemText, textStyle]}>{title}</AppText>
      </View>
      {renderRight()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.darkText,
  },
});

import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { styles } from './styles';
import { theme } from '../../../config/theme';

export interface PrimaryButtonProps extends TouchableOpacityProps {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  isLoading?: boolean;
  loading?: boolean;
  loadingText?: string;
  loadingTitle?: string;
  loadingColor?: string;
}

const getDefaultLoadingText = (title: string): string => {
  const upper = title.trim().toUpperCase();
  if (upper.includes('SEND OTP')) return 'Sending OTP...';
  if (upper.includes('VERIFY')) return 'Verifying...';
  if (upper.includes('CONFIRM LOCATION')) return 'Confirming Location...';
  if (upper.includes('RESCHEDULE')) return 'Rescheduling...';
  if (upper.includes('CANCEL')) return 'Cancelling...';
  if (upper.includes('BOOK')) return 'Booking Session...';
  if (upper.includes('PAY')) return 'Processing Payment...';
  if (upper.includes('APPLY')) return 'Applying...';
  if (upper.includes('CONTINUE')) return 'Processing...';
  return 'Please wait...';
};

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  style,
  textStyle,
  activeOpacity = 0.85,
  disabled,
  isLoading = false,
  loading = false,
  loadingText,
  loadingTitle,
  loadingColor = theme.colors.white,
  ...rest
}) => {
  const showLoading = isLoading || loading;
  const activeLoadingText = loadingText || loadingTitle || getDefaultLoadingText(title);

  return (
    <TouchableOpacity
      style={[styles.button, (disabled || showLoading) && styles.buttonDisabled, style]}
      activeOpacity={activeOpacity}
      onPress={onPress}
      disabled={disabled || showLoading}
      {...rest}
    >
      {showLoading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={loadingColor} style={{ marginRight: 8 }} />
          <Text style={[styles.text, textStyle]}>{activeLoadingText}</Text>
        </View>
      ) : (
        <Text style={[styles.text, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

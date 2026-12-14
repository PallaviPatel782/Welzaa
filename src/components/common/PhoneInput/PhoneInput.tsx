import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import IndiaFlagSvg from '../../../assets/icons/indiaFlag.svg';
import { theme } from '../../../config/theme';
import { cleanMobile } from '../../../utils/validators';

export interface PhoneInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  error?: string | null;
  placeholder?: string;
  editable?: boolean;
  maxLength?: number;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  label = 'Mobile Number',
  value,
  onChangeText,
  onBlur,
  error,
  placeholder = 'Enter Mobile Number',
  editable = true,
  maxLength = 18,
  style,
  inputStyle,
}) => {
  return (
    <View style={[styles.inputGroup, style]}>
      {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
      <View style={[styles.phoneInputWrapper, Boolean(error) && styles.inputWrapperError]}>
        <IndiaFlagSvg width={24} height={16} style={styles.flagIcon} />
        <Text style={styles.countryCode}>+91</Text>
        <View style={styles.verticalDivider} />
        <TextInput
          style={[styles.phoneInput, inputStyle]}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.slateGray}
          keyboardType="phone-pad"
          maxLength={maxLength}
          value={value}
          onChangeText={(text) => onChangeText(cleanMobile(text, value))}
          onBlur={onBlur}
          editable={editable}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: theme.fonts.medium,
    fontSize: 13,
    color: theme.colors.navy,
    marginBottom: 6,
  },
  phoneInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    paddingHorizontal: 12,
    height: 48,
  },
  inputWrapperError: {
    borderColor: theme.colors.red,
  },
  flagIcon: {
    marginRight: 8,
  },
  countryCode: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.navy,
  },
  verticalDivider: {
    width: 1,
    height: 20,
    backgroundColor: theme.colors.borderGray,
    marginHorizontal: 10,
  },
  phoneInput: {
    flex: 1,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.navy,
    paddingVertical: 0,
  },
  errorText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
    color: theme.colors.red,
    marginTop: 4,
    marginLeft: 2,
  },
});

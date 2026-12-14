import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { AppText, RelationshipSelectModal } from '../common';
import { theme } from '../../config/theme';
import { InputField } from './InputField';
import UserIconSvg from '../../assets/icons/userIcon.svg';
import HeartIconSvg from '../../assets/icons/heartIcon.svg';
import ChevronDownSvg from '../../assets/icons/chevronDown.svg';
import IndiaFlagSvg from '../../assets/icons/indiaFlag.svg';
import { cleanMobile } from '../../utils/validators';

interface ParentsInfoSectionProps {
  parentName: string;
  setParentName: (val: string) => void;
  relationship: string;
  setRelationship: (val: string) => void;
  parentEmail: string;
  setParentEmail: (val: string) => void;
  parentMobile: string;
  setParentMobile: (val: string) => void;
  onFocusField?: () => void;
}

export const ParentsInfoSection: React.FC<ParentsInfoSectionProps> = ({
  parentName,
  setParentName,
  relationship,
  setRelationship,
  parentEmail,
  setParentEmail,
  parentMobile,
  setParentMobile,
  onFocusField,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <View style={styles.container}>
      <AppText style={styles.sectionHeader}>Parents Information</AppText>

      <InputField
        label="Parent / Guardian Name"
        value={parentName}
        onChangeText={setParentName}
        placeholder="Enter parent/guardian full name"
        icon={<UserIconSvg width={18} height={18} color={theme.colors.darkText} />}
        onFocus={onFocusField}
      />

      <View style={styles.fieldContainer}>
        <AppText style={styles.label}>Relationship with user</AppText>
        <TouchableOpacity
          style={styles.dropdownTrigger}
          activeOpacity={0.8}
          onPress={() => {
            setIsDropdownOpen(true);
          }}
        >
          <View style={styles.dropdownLeft}>
            <View style={styles.iconContainer}>
              <HeartIconSvg width={18} height={18} color={theme.colors.darkText} />
            </View>
            <AppText
              style={
                relationship ? styles.dropdownText : styles.dropdownPlaceholder
              }
            >
              {relationship || 'Select relationship'}
            </AppText>
          </View>
          <ChevronDownSvg width={14} height={14} color={theme.colors.slateGray} />
        </TouchableOpacity>
      </View>

      <InputField
        label="Email ID"
        value={parentEmail}
        onChangeText={setParentEmail}
        placeholder="parent@example.com"
        keyboardType="email-address"
        onFocus={onFocusField}
      />

      <View style={styles.fieldContainer}>
        <AppText style={styles.label}>Mobile Number</AppText>
        <View style={styles.phoneInputBox}>
          <IndiaFlagSvg width={22} height={15} style={styles.flagIcon} />
          <AppText style={styles.countryCode}>+91</AppText>
          <View style={styles.verticalDivider} />
          <TextInput
            style={styles.phoneInput}
            value={parentMobile}
            onChangeText={(text) => setParentMobile(cleanMobile(text, parentMobile))}
            placeholder="Enter Mobile Number"
            placeholderTextColor={theme.colors.gray}
            keyboardType="phone-pad"
            maxLength={18}
            onFocus={onFocusField}
          />
        </View>
      </View>

      <RelationshipSelectModal
        visible={isDropdownOpen}
        selectedRelationship={relationship}
        onSelect={setRelationship}
        onClose={() => setIsDropdownOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  sectionHeader: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: theme.colors.navy,
    marginBottom: 12,
  },
  fieldContainer: {
    marginBottom: 12,
  },
  label: {
    fontFamily: theme.fonts.semibold,
    fontSize: 11,
    color: theme.colors.greenIcon,
    marginBottom: 4,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 14,
    backgroundColor: theme.colors.white,
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownText: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.darkText,
  },
  dropdownPlaceholder: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.gray,
  },
  phoneInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderGray,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 14,
    backgroundColor: theme.colors.white,
  },
  flagIcon: {
    marginRight: 8,
  },
  countryCode: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    color: theme.colors.black,
    marginRight: 10,
  },
  verticalDivider: {
    width: 1,
    height: 22,
    backgroundColor: theme.colors.borderGray,
    marginRight: 10,
  },
  phoneInput: {
    flex: 1,
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: theme.colors.darkText,
    padding: 0,
    height: '100%',
  },
});

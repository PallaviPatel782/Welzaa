import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  HeaderLogo,
  PrimaryButton,
  BottomWave,
  RelationshipSelectModal,
} from '../../../components/common';
import { ScreenWrapper, FormContainer } from '../../../components/layout';
import UserIconSvg from '../../../assets/icons/userIcon.svg';
import HeartIconSvg from '../../../assets/icons/heartIcon.svg';
import ChevronDownSvg from '../../../assets/icons/chevronDown.svg';
import IndiaFlagSvg from '../../../assets/icons/indiaFlag.svg';
import InfoIconSvg from '../../../assets/icons/infoIcon.svg';
import CheckIconSvg from '../../../assets/icons/checkIcon.svg';
import { theme } from '../../../config/theme';
import { useSendParentOtpMutation } from '../../../hooks/mutations/useAuthMutations';
import { useCustomerProfileQuery } from '../../../hooks/queries/useProfileQueries';
import { profileService } from '../../../services/profileService';
import useAuthStore from '../../../store/useAuthStore';
import {
  cleanMobile,
  isValidIndianMobile,
  isValidEmail,
  isValidName,
} from '../../../utils/validators';
import { styles } from './styles';


interface ParentConsentScreenProps {
  onSubmit?: (data: {
    parentName: string;
    relationship: string;
    parentMobile: string;
    parentEmail: string;
  }) => void;
  onBack?: () => void;
}

export const ParentConsentScreen: React.FC<ParentConsentScreenProps> = ({
  onSubmit,
  onBack,
}) => {
  const navigation = useNavigation<any>();
  const isMinor = useAuthStore((state) => state.isMinor);
  const userMobile = useAuthStore((state) => state.pendingMobile || state.user?.mobile);
  const user = useAuthStore((state) => state.user);
  const profileQuery = useCustomerProfileQuery();
  const effectiveUser = (profileQuery.data?.data as any)?.customer || profileQuery.data?.data || user;

  const parentGuardian = effectiveUser?.parentGuardian || effectiveUser?.parentInfo;

  const [parentName, setParentName] = useState(parentGuardian?.name || parentGuardian?.parentName || '');
  const [relationship, setRelationship] = useState(parentGuardian?.relationship || '');
  const [parentMobile, setParentMobile] = useState(cleanMobile(parentGuardian?.mobile || parentGuardian?.parentMobile || ''));
  const [parentEmail, setParentEmail] = useState(parentGuardian?.email || parentGuardian?.parentEmail || '');
  const [isConsentGiven, setIsConsentGiven] = useState(
    Boolean(parentGuardian?.consentGiven ?? effectiveUser?.parentVerificationDone)
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    if (parentGuardian) {
      if (parentGuardian.name || parentGuardian.parentName) {
        setParentName(parentGuardian.name || parentGuardian.parentName);
      }
      if (parentGuardian.relationship) {
        setRelationship(parentGuardian.relationship);
      }
      if (parentGuardian.mobile || parentGuardian.parentMobile) {
        setParentMobile(cleanMobile(parentGuardian.mobile || parentGuardian.parentMobile));
      }
      if (parentGuardian.email || parentGuardian.parentEmail) {
        setParentEmail(parentGuardian.email || parentGuardian.parentEmail);
      }
      if (parentGuardian.consentGiven !== undefined) {
        setIsConsentGiven(Boolean(parentGuardian.consentGiven));
      }
    }
  }, [parentGuardian]);

  const [nameTouched, setNameTouched] = useState(false);
  const [relationshipTouched, setRelationshipTouched] = useState(false);
  const [mobileTouched, setMobileTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [consentTouched, setConsentTouched] = useState(false);

  const sendParentOtp = useSendParentOtpMutation();

  useEffect(() => {
    if (!isMinor) {
      navigation.replace('LocationAccess');
    }
  }, [isMinor, navigation]);

  const handleMobileChange = (text: string) => {
    const cleaned = cleanMobile(text, parentMobile);
    setParentMobile(cleaned);
    if (!mobileTouched && cleaned.length > 0) {
      setMobileTouched(true);
    }
  };

  const handleNameChange = (text: string) => {
    setParentName(text);
    if (!nameTouched && text.length > 0) {
      setNameTouched(true);
    }
  };

  const handleEmailChange = (text: string) => {
    setParentEmail(text.trim());
    if (!emailTouched && text.length > 0) {
      setEmailTouched(true);
    }
  };

  const handleSelectRelationship = (rel: string) => {
    setRelationship(rel);
    setRelationshipTouched(true);
    setIsDropdownOpen(false);
  };

  const getNameError = (): string | null => {
    if (!nameTouched) return null;
    const trimmed = parentName.trim();
    if (trimmed.length === 0) return 'Parent / Guardian name is required';
    if (trimmed.length < 2) return 'Name must be at least 2 characters';
    if (!isValidName(trimmed)) return 'Name should only contain letters';
    return null;
  };

  const getRelationshipError = (): string | null => {
    if (!relationshipTouched) return null;
    if (!relationship) return 'Please select a relationship';
    return null;
  };

  const getMobileError = (): string | null => {
    if (!mobileTouched) return null;
    if (parentMobile.length === 0) return 'Parent / Guardian mobile number is required';
    if (!/^[6-9]/.test(parentMobile)) return 'Mobile number must start with 6, 7, 8, or 9';
    if (parentMobile.length < 10) return 'Please enter a valid 10-digit mobile number';
    if (userMobile && cleanMobile(parentMobile) === cleanMobile(userMobile)) {
      return 'Parent mobile number cannot be the same as your mobile number';
    }
    return null;
  };

  const getEmailError = (): string | null => {
    if (!emailTouched) return null;
    const trimmed = parentEmail.trim();
    if (trimmed.length === 0) return 'Parent / Guardian email is required';
    if (!isValidEmail(trimmed)) return 'Please enter a valid email address';
    return null;
  };

  const getConsentError = (): string | null => {
    if (!consentTouched) return null;
    if (!isConsentGiven) return 'Parent / Guardian consent is required to proceed';
    return null;
  };

  const nameError = getNameError();
  const relationshipError = getRelationshipError();
  const mobileError = getMobileError();
  const emailError = getEmailError();
  const consentError = getConsentError();

  const isFormValid =
    isValidName(parentName) &&
    relationship !== '' &&
    isValidIndianMobile(parentMobile) &&
    (!userMobile || cleanMobile(parentMobile) !== cleanMobile(userMobile)) &&
    isValidEmail(parentEmail) &&
    isConsentGiven;

  const handleSubmit = async () => {
    setNameTouched(true);
    setRelationshipTouched(true);
    setMobileTouched(true);
    setEmailTouched(true);
    setConsentTouched(true);

    if (!isFormValid) return;

    try {
      let resolvedCustomerId =
        effectiveUser?._id ||
        effectiveUser?.id ||
        user?._id ||
        user?.id ||
        '';

      if (!resolvedCustomerId && useAuthStore.getState().accessToken) {
        try {
          const profileRes = await profileService.getProfile();
          const fetchedCustomer = (profileRes?.data as any)?.customer || profileRes?.data;
          resolvedCustomerId = fetchedCustomer?._id || fetchedCustomer?.id || '';
        } catch {}
      }

      await sendParentOtp.mutateAsync({
        customerId: resolvedCustomerId,
        parentName: parentName.trim(),
        relationship,
        parentMobile,
        parentEmail: parentEmail.trim(),
        consent: isConsentGiven,
      });

      if (onSubmit) {
        onSubmit({
          parentName: parentName.trim(),
          relationship,
          parentMobile,
          parentEmail: parentEmail.trim(),
        });
      } else {
        navigation.navigate('Otp', {
          mobileNumber: parentMobile,
          authMode: 'parentConsent',
          fromSignup: true,
          isParent: true,
        });
      }
    } catch {
    }
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.headerCream} renderBackground={() => <BottomWave />}>
      <FormContainer scrollToEndOnKeyboard>
        <HeaderLogo style={styles.headerWrapper} imageStyle={styles.logoImage} onBack={onBack} />

        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeTitle}>Parent Consent</Text>
          <Text style={styles.welcomeSubtitle}>
            Since you're under 18, we need permission from a parent or legal guardian
            before you can book a counseling session.
          </Text>
        </View>

        <View style={styles.cardContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Parent / Guardian Name</Text>
            <View style={[styles.iconInputWrapper, Boolean(nameError) && styles.inputWrapperError]}>
              <UserIconSvg width={20} height={20} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                placeholder="Enter full name"
                placeholderTextColor={theme.colors.slateGray}
                value={parentName}
                onChangeText={handleNameChange}
                onBlur={() => setNameTouched(true)}
              />
            </View>
            {nameError && <Text style={styles.errorText}>{nameError}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Relationship</Text>
            <TouchableOpacity
              style={[styles.dropdownTrigger, Boolean(relationshipError) && styles.inputWrapperError]}
              activeOpacity={0.8}
              onPress={() => setIsDropdownOpen(true)}
            >
              <View style={styles.dropdownLeft}>
                <HeartIconSvg width={20} height={20} style={{ marginRight: 10 }} />
                <Text
                  style={
                    relationship ? styles.dropdownText : styles.dropdownPlaceholder
                  }
                >
                  {relationship || 'Select relationship'}
                </Text>
              </View>
              <ChevronDownSvg width={16} height={16} />
            </TouchableOpacity>
            {relationshipError && <Text style={styles.errorText}>{relationshipError}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Parent / Guardian Mobile Number</Text>
            <View style={[styles.phoneInputWrapper, Boolean(mobileError) && styles.inputWrapperError]}>
              <IndiaFlagSvg width={24} height={16} style={{ marginRight: 8 }} />
              <Text style={styles.countryCode}>+91</Text>
              <View style={styles.verticalDivider} />
              <TextInput
                style={styles.textInput}
                placeholder="Enter Mobile Number"
                placeholderTextColor={theme.colors.slateGray}
                keyboardType="phone-pad"
                maxLength={18}
                value={parentMobile}
                onChangeText={handleMobileChange}
                onBlur={() => setMobileTouched(true)}
              />
            </View>
            {mobileError && <Text style={styles.errorText}>{mobileError}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Parent / Guardian Email ID</Text>
            <View style={[styles.iconInputWrapper, Boolean(emailError) && styles.inputWrapperError]}>
              <UserIconSvg width={20} height={20} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.textInput}
                placeholder="parent@example.com"
                placeholderTextColor={theme.colors.slateGray}
                keyboardType="email-address"
                autoCapitalize="none"
                value={parentEmail}
                onChangeText={handleEmailChange}
                onBlur={() => setEmailTouched(true)}
              />
            </View>
            {emailError && <Text style={styles.errorText}>{emailError}</Text>}
          </View>

          <View style={styles.infoBox}>
            <InfoIconSvg width={18} height={18} style={{ marginRight: 8, marginTop: 1 }} />
            <Text style={styles.infoText}>
              A verification OTP will be sent to parent/guardian's mobile number.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkboxRow}
            activeOpacity={0.8}
            onPress={() => {
              const updated = !isConsentGiven;
              setIsConsentGiven(updated);
              setConsentTouched(true);
            }}
          >
            <View
              style={[
                styles.checkboxBox,
                isConsentGiven && styles.checkboxChecked,
              ]}
            >
              {isConsentGiven && <CheckIconSvg width={12} height={12} color={theme.colors.white} />}
            </View>
            <Text style={styles.checkboxLabel}>
              I confirm that I am the parent/legal guardian and give consent for the
              minor to use counseling services on{' '}
              <Text style={styles.highlightText}>Welzaa.</Text>
            </Text>
          </TouchableOpacity>
          {consentError && <Text style={[styles.errorText, { marginTop: -14, marginBottom: 14 }]}>{consentError}</Text>}

          <PrimaryButton
            title="SEND OTP"
            onPress={handleSubmit}
            isLoading={sendParentOtp.isPending}
            loadingTitle="Sending OTP..."
            disabled={!isFormValid}
            style={styles.sendButton}
          />
        </View>
      </FormContainer>

      <RelationshipSelectModal
        visible={isDropdownOpen}
        selectedRelationship={relationship}
        onSelect={handleSelectRelationship}
        onClose={() => setIsDropdownOpen(false)}
      />
    </ScreenWrapper>
  );
};

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { HeaderLogo, PrimaryButton, CustomDatePicker, BottomWave, AppFastImage, PhoneInput } from '../../../components/common';
import { ScreenWrapper, FormContainer } from '../../../components/layout';
import CheckIconSvg from '../../../assets/icons/checkIcon.svg';
import { theme } from '../../../config/theme';
import { useSendRegisterOtpMutation } from '../../../hooks/mutations/useAuthMutations';
import useAuthStore from '../../../store/useAuthStore';
import {
  cleanMobile,
  isValidIndianMobile,
  calculateAge,
  formatDobToIso,
} from '../../../utils/validators';
import { styles } from './styles';

interface SignupScreenProps {
  onSendOtp?: (data: {
    mobileNumber: string;
    referralCode: string;
    dob: string;
    is18Plus: boolean;
  }) => void;
  onNavigateToLogin?: () => void;
  onBack?: () => void;
  showBack?: boolean;
  showBackIcon?: boolean;
}

export const SignupScreen: React.FC<SignupScreenProps> = ({
  onSendOtp,
  onNavigateToLogin,
  onBack,
  showBack = false,
  showBackIcon = false,
}) => {
  const navigation = useNavigation<any>();
  const [mobileNumber, setMobileNumber] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [dob, setDob] = useState('');
  const [is18Plus, setIs18Plus] = useState(false);
  const [mobileTouched, setMobileTouched] = useState(false);
  const [dobTouched, setDobTouched] = useState(false);
  const [referralTouched, setReferralTouched] = useState(false);

  const sendRegisterOtp = useSendRegisterOtpMutation();
  const setIsMinor = useAuthStore((state) => state.setIsMinor);

  const computedAge = calculateAge(dob);
  const isAdult = computedAge !== null ? computedAge >= 18 : is18Plus;

  const handleMobileChange = (text: string) => {
    const cleaned = cleanMobile(text, mobileNumber);
    setMobileNumber(cleaned);
    if (!mobileTouched && cleaned.length > 0) {
      setMobileTouched(true);
    }
  };

  const handleReferralChange = (text: string) => {
    const cleaned = text.replace(/[^a-zA-Z0-9]/g, '').slice(0, 15);
    setReferralCode(cleaned);
    if (!referralTouched && cleaned.length > 0) {
      setReferralTouched(true);
    }
  };

  const handleDateSelect = (_: Date, formatted: string) => {
    setDob(formatted);
    setDobTouched(true);
    const age = calculateAge(formatted);
    if (age !== null) {
      const adult = age >= 18;
      setIs18Plus(adult);
      setIsMinor(!adult);
    }
  };

  const getMobileError = (): string | null => {
    if (!mobileTouched) return null;
    if (mobileNumber.length === 0) return 'Mobile number is required';
    if (!/^[6-9]/.test(mobileNumber)) return 'Mobile number must start with 6, 7, 8, or 9';
    if (mobileNumber.length < 10) return 'Please enter a valid 10-digit mobile number';
    return null;
  };

  const getDobError = (): string | null => {
    if (!dobTouched) return null;
    if (!dob || dob.trim().length === 0) return 'Date of birth is required';
    if (computedAge === null) return 'Please select a valid date of birth';
    return null;
  };

  const mobileError = getMobileError();
  const dobError = getDobError();

  const isFormValid =
    isValidIndianMobile(mobileNumber) &&
    dob.trim().length > 0 &&
    computedAge !== null;

  const handleSendOtp = async () => {
    setMobileTouched(true);
    setDobTouched(true);
    if (!isFormValid) return;

    const adult = computedAge !== null ? computedAge >= 18 : false;
    setIs18Plus(adult);
    setIsMinor(!adult);

    const formattedDob = formatDobToIso(dob);
    const trimmedReferral = referralCode.trim() || undefined;

    try {
      const res = await sendRegisterOtp.mutateAsync({
        mobile: mobileNumber,
        countryCode: '+91',
        dateOfBirth: formattedDob,
        dob: formattedDob,
        referralCode: trimmedReferral,
      });

      const minorFromApi = res?.data?.isMinor !== undefined ? Boolean(res.data.isMinor) : !adult;
      const finalIs18 = !minorFromApi;
      setIs18Plus(finalIs18);
      setIsMinor(minorFromApi);

      if (onSendOtp) {
        onSendOtp({
          mobileNumber,
          referralCode: trimmedReferral || '',
          dob: formattedDob || '',
          is18Plus: finalIs18,
        });
      } else {
        navigation.navigate('Otp', {
          mobileNumber,
          authMode: 'signup',
          is18Plus: finalIs18,
          fromSignup: true,
        });
      }
    } catch {
    }
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.headerCream} renderBackground={() => <BottomWave />}>
      <FormContainer scrollToEndOnKeyboard>
        <HeaderLogo
          style={styles.headerWrapper}
          imageStyle={styles.logoImage}
          onBack={showBack ? onBack : undefined}
          showBack={showBack}
          showBackIcon={showBackIcon}
        />

        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeTitle}>Welcome to Welzaa</Text>
          <Text style={styles.welcomeSubtitle}>
            Join as a expert and help people lead better lives.
          </Text>
        </View>

        <View style={styles.illustrationContainer}>
          <AppFastImage
            source={require('../../../assets/illustrations/login.webp')}
            style={styles.illustrationImage}
          />
        </View>

        <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>Signup with Mobile number</Text>

          <PhoneInput
            value={mobileNumber}
            onChangeText={handleMobileChange}
            onBlur={() => setMobileTouched(true)}
            error={mobileError}
          />

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Referral Code (Optional)</Text>
            <TextInput
              style={styles.standardInput}
              placeholder="Enter referral code"
              placeholderTextColor={theme.colors.slateGray}
              value={referralCode}
              onChangeText={handleReferralChange}
              autoCapitalize="characters"
              maxLength={15}
            />
          </View>

          <View style={styles.inputGroup}>
            <CustomDatePicker
              label="Date of Birth"
              placeholder="DD / MM / YYYY"
              onDateSelect={handleDateSelect}
            />
            {dobError && <Text style={styles.errorText}>{dobError}</Text>}
          </View>

          {!(computedAge !== null && computedAge < 18) && (
            <TouchableOpacity
              style={styles.checkboxRow}
              activeOpacity={0.8}
              onPress={() => {
                if (computedAge !== null) {
                  const adult = computedAge >= 18;
                  setIs18Plus(adult);
                  setIsMinor(!adult);
                  return;
                }
                const newConfirmed = !is18Plus;
                setIs18Plus(newConfirmed);
                setIsMinor(!newConfirmed);
              }}
            >
              <View style={[styles.checkboxBox, isAdult && styles.checkboxChecked]}>
                {isAdult && (
                  <CheckIconSvg
                    width={12}
                    height={12}
                    color={theme.colors.white}
                    stroke={theme.colors.white}
                  />
                )}
              </View>
              <Text style={styles.checkboxLabel}>I confirm that I am 18+ years in age</Text>
            </TouchableOpacity>
          )}

          {computedAge !== null && computedAge < 18 && (
            <Text style={styles.minorNoteText}>
              Users below 18 will require parent / guardian consent after OTP verification.
            </Text>
          )}

          <PrimaryButton
            title="SEND OTP"
            onPress={handleSendOtp}
            isLoading={sendRegisterOtp.isPending}
            loadingTitle="Sending OTP..."
            disabled={!isFormValid}
            style={styles.sendButton}
          />

          {onNavigateToLogin && (
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={onNavigateToLogin}
              activeOpacity={0.7}
            >
              <Text style={styles.toggleText}>
                Already have an account? <Text style={styles.toggleLink}>Log in</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </FormContainer>
    </ScreenWrapper>
  );
};

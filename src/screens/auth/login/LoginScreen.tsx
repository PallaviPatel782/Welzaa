import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { HeaderLogo, PrimaryButton, BottomWave, AppFastImage, PhoneInput } from '../../../components/common';
import { ScreenWrapper, FormContainer } from '../../../components/layout';
import { theme } from '../../../config/theme';
import { useSendLoginOtpMutation } from '../../../hooks/mutations/useAuthMutations';
import { cleanMobile, isValidIndianMobile } from '../../../utils/validators';
import { styles } from './styles';

interface LoginScreenProps {
  onSendOtp?: (data: { mobileNumber: string }) => void;
  onNavigateToSignup?: () => void;
  onBack?: () => void;
  showBack?: boolean;
  showBackIcon?: boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSendOtp,
  onNavigateToSignup,
  onBack,
  showBack,
  showBackIcon,
}) => {
  const navigation = useNavigation<any>();
  const [mobileNumber, setMobileNumber] = useState('');
  const [isTouched, setIsTouched] = useState(false);
  const sendLoginOtp = useSendLoginOtpMutation();

  const handleMobileChange = (text: string) => {
    const cleaned = cleanMobile(text, mobileNumber);
    setMobileNumber(cleaned);
    if (!isTouched && cleaned.length > 0) {
      setIsTouched(true);
    }
  };

  const getMobileError = (): string | null => {
    if (!isTouched) return null;
    if (mobileNumber.length === 0) return 'Mobile number is required';
    if (!/^[6-9]/.test(mobileNumber)) return 'Mobile number must start with 6, 7, 8, or 9';
    if (mobileNumber.length < 10) return 'Please enter a valid 10-digit mobile number';
    return null;
  };

  const mobileError = getMobileError();
  const isFormValid = isValidIndianMobile(mobileNumber);

  const handleSendOtp = async () => {
    setIsTouched(true);
    if (!isFormValid) return;

    try {
      await sendLoginOtp.mutateAsync({ mobile: mobileNumber, role: 'customer' });
      if (onSendOtp) {
        onSendOtp({ mobileNumber });
      } else {
        navigation.navigate('Otp', { mobileNumber, authMode: 'login', fromSignup: false });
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
          onBack={onBack}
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
          <Text style={styles.cardTitle}>Login with Mobile number</Text>

          <PhoneInput
            value={mobileNumber}
            onChangeText={handleMobileChange}
            onBlur={() => setIsTouched(true)}
            error={mobileError}
          />

          <PrimaryButton
            title="SEND OTP"
            onPress={handleSendOtp}
            isLoading={sendLoginOtp.isPending}
            loadingTitle="Sending OTP..."
            disabled={!isFormValid}
            style={styles.sendButton}
          />

          {onNavigateToSignup && (
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={onNavigateToSignup}
              activeOpacity={0.7}
            >
              <Text style={styles.toggleText}>
                Don't have an account? <Text style={styles.toggleLink}>Sign up</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </FormContainer>
    </ScreenWrapper>
  );
};

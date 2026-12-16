import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  NativeSyntheticEvent,
  Image,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { HeaderLogo, PrimaryButton, BottomWave } from '../../../components/common';
import { ScreenWrapper, FormContainer } from '../../../components/layout';
import ClockIconSvg from '../../../assets/icons/clockIcon.svg';
import { theme } from '../../../config/theme';
import {
  useVerifyLoginOtpMutation,
  useVerifyRegisterOtpMutation,
  useVerifyParentOtpMutation,
  useSendLoginOtpMutation,
  useResendOtpMutation,
  useResendParentOtpMutation,
} from '../../../hooks/mutations/useAuthMutations';
import useAuthStore from '../../../store/useAuthStore';
import { styles } from './styles';

interface OtpScreenProps {
  mobileNumber?: string;
  onVerifySuccess?: (otp: string) => void;
  onResendOtp?: () => void;
  onBack?: () => void;
}

export const OtpScreen: React.FC<OtpScreenProps> = ({
  mobileNumber: propMobile = '',
  onVerifySuccess,
  onResendOtp,
  onBack,
}) => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const storeMobile = useAuthStore((state) => state.pendingMobile);
  const pendingParentData = useAuthStore((state) => state.pendingParentData);
  const user = useAuthStore((state) => state.user);
  const authFlowType = useAuthStore((state) => state.authFlowType);
  const storeIsMinor = useAuthStore((state) => state.isMinor);

  const activeMobile = propMobile || route.params?.mobileNumber || route.params?.mobile || storeMobile || '';
  const routeAuthMode = route.params?.authMode;
  const isParentFlow = Boolean(route.params?.isParent || routeAuthMode === 'parentConsent');
  const isLoginFlow = !isParentFlow && (route.params?.fromSignup === false || routeAuthMode === 'login' || authFlowType === 'login');
  const isSignupFlow = !isParentFlow && !isLoginFlow;
  const isAdult = route.params?.is18Plus !== undefined ? Boolean(route.params.is18Plus) : !storeIsMinor;
  const resendPurpose: 'register' | 'login' = isLoginFlow ? 'login' : 'register';

  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [timer, setTimer] = useState<number>(30);
  const inputRefs = useRef<Array<any>>([]);

  const sendLoginOtp = useSendLoginOtpMutation();
  const verifyLoginOtp = useVerifyLoginOtpMutation();
  const verifyRegisterOtp = useVerifyRegisterOtpMutation();
  const verifyParentOtp = useVerifyParentOtpMutation();
  const resendOtp = useResendOtpMutation();
  const resendParentOtp = useResendParentOtpMutation();

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer]);

  const handleOtpChange = (text: string, index: number) => {
    const newOtp = [...otp];
    const cleanedText = text.replace(/[^0-9]/g, '');

    if (cleanedText.length > 1) {
      const digits = cleanedText.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        newOtp[i] = digits[i] || '';
      }
      setOtp(newOtp);
      const nextFocus = Math.min(digits.length, 5);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    newOtp[index] = cleanedText;
    setOtp(newOtp);

    if (cleanedText !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<any>,
    index: number
  ) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    try {
      if (isParentFlow) {
        const resolvedParentMobile =
          activeMobile ||
          pendingParentData?.parentMobile ||
          (user as any)?.parentGuardian?.mobile ||
          (user as any)?.parentInfo?.parentMobile ||
          '';
        const resolvedCustomerId =
          pendingParentData?.customerId ||
          user?._id ||
          user?.id ||
          '';
        await resendParentOtp.mutateAsync({
          customerId: resolvedCustomerId,
          parentName:
            pendingParentData?.parentName ||
            (user as any)?.parentGuardian?.name ||
            (user as any)?.parentInfo?.parentName ||
            '',
          relationship:
            pendingParentData?.relationship ||
            (user as any)?.parentGuardian?.relationship ||
            (user as any)?.parentInfo?.relationship ||
            '',
          parentMobile: resolvedParentMobile,
          parentEmail:
            pendingParentData?.parentEmail ||
            (user as any)?.parentGuardian?.email ||
            (user as any)?.parentInfo?.parentEmail,
        });
      } else if (isLoginFlow) {
        await sendLoginOtp.mutateAsync({
          mobile: activeMobile,
          role: 'customer',
        });
      } else {
        await resendOtp.mutateAsync({
          mobile: activeMobile,
          purpose: resendPurpose,
        });
      }

      setTimer(30);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();

      if (onResendOtp) {
        onResendOtp();
      }
    } catch {
    }
  };

  const fullOtp = otp.join('');
  const isComplete = fullOtp.length === 6;
  const isVerifying =
    sendLoginOtp.isPending ||
    verifyLoginOtp.isPending ||
    verifyRegisterOtp.isPending ||
    verifyParentOtp.isPending;

  const handleVerify = async () => {
    if (!isComplete) return;

    try {
      if (isParentFlow) {
        const resolvedParentMobile =
          activeMobile ||
          pendingParentData?.parentMobile ||
          (user as any)?.parentGuardian?.mobile ||
          (user as any)?.parentInfo?.parentMobile ||
          '';
        await verifyParentOtp.mutateAsync({
          parentMobile: resolvedParentMobile,
          otp: fullOtp,
        });
      } else if (isLoginFlow) {
        await verifyLoginOtp.mutateAsync({
          mobile: activeMobile,
          otp: fullOtp,
          role: 'customer',
        });
      } else {
        await verifyRegisterOtp.mutateAsync({
          mobile: activeMobile,
          otp: fullOtp,
          role: 'customer',
        });
      }

      if (onVerifySuccess) {
        onVerifySuccess(fullOtp);
      } else {
        if (isLoginFlow) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
          });
        } else if (isSignupFlow && (!isAdult || useAuthStore.getState().isMinor)) {
          navigation.navigate('ParentConsent');
        } else {
          navigation.navigate('LocationAccess');
        }
      }
    } catch {
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.headerCream} renderBackground={() => <BottomWave />}>
      <FormContainer scrollToEndOnKeyboard>
        <HeaderLogo style={styles.headerWrapper} imageStyle={styles.logoImage} onBack={onBack} />

        <View style={styles.cardContainer}>
          <View style={styles.illustrationWrapper}>
            <Image
              source={require('../../../assets/illustrations/otp.webp')}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.title}>
            {isParentFlow ? 'Verify Your Parent Mobile Number' : 'Verify Your Mobile Number'}
          </Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit OTP sent to {isParentFlow ? 'Your Parent Mobile Number' : 'Your Mobile Number'}
            {activeMobile ? ` (+91 ${activeMobile})` : ''}
          </Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                style={[
                  styles.otpInputBox,
                  focusedIndex === index && styles.otpInputBoxFocused,
                ]}
                keyboardType="number-pad"
                maxLength={index === 0 ? 6 : 1}
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                value={digit}
                onChangeText={(text) => handleOtpChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                onFocus={() => setFocusedIndex(index)}
                selectTextOnFocus
              />
            ))}
          </View>

          <View style={styles.resendContainer}>
            <ClockIconSvg width={18} height={18} style={styles.clockIcon} />
            {timer > 0 ? (
              <Text style={styles.resendText}>
                Resend OTP in <Text style={styles.timerText}>{formatTimer(timer)}</Text>
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
                <Text style={styles.resendLink}>Resend OTP</Text>
              </TouchableOpacity>
            )}
          </View>

          <PrimaryButton
            title="VERIFY & CONTINUE"
            onPress={handleVerify}
            isLoading={isVerifying}
            loadingTitle="Verifying OTP..."
            disabled={!isComplete}
            style={styles.verifyButton}
          />
        </View>
      </FormContainer>
    </ScreenWrapper>
  );
};

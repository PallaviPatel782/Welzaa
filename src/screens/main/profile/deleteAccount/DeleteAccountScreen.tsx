import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import {
  AppHeader,
  AppText,
  AppButton,
  AppGradientBackground,
} from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { styles } from './styles';
import {
  useAccountDeletionInfoQuery,
  useClearAccountDataMutation,
  useSendDeletionOtpMutation,
  useConfirmAccountDeletionMutation,
  useUpdateProfileMutation,
} from '../../../../hooks';
import { queryKeys } from '../../../../hooks/queries/queryKeys';
import { clearSecureTokens } from '../../../../utils/secureStorage';
import { appQueryClient } from '../../../../api/queryClient';
import useAuthStore from '../../../../store/useAuthStore';
import { useAddressStore } from '../../../../store/useAddressStore';
import { getErrorMessage, showApiToast, showAppAlert } from '../../../../utils/error';
import { isValidEmail } from '../../../../utils/validators';

const SCOPE_LABELS: Record<string, string> = {
  mood: 'Mood Logs',
  journal: 'Journal Entries',
  notifications: 'Notifications',
};

export const DeleteAccountScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const {
    data: infoRes,
    isLoading,
    isError,
    refetch,
  } = useAccountDeletionInfoQuery();

  const clearDataMutation = useClearAccountDataMutation();
  const sendOtpMutation = useSendDeletionOtpMutation();
  const confirmMutation = useConfirmAccountDeletionMutation();
  const updateProfileMutation = useUpdateProfileMutation();

  const info = infoRes?.data;

  const [step, setStep] = useState<'info' | 'otp'>('info');
  const [acknowledgeDisclaimer, setAcknowledgeDisclaimer] = useState(false);
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(0);
  const [otpError, setOtpError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEmailModalVisible, setIsEmailModalVisible] = useState(false);
  const [emailInputValue, setEmailInputValue] = useState('');
  const [emailInputError, setEmailInputError] = useState('');
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const otpInputRefs = useRef<Array<any>>([]);

  useFocusEffect(
    useCallback(() => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accountDeletion.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
      refetch();
    }, [queryClient, refetch]),
  );

  useEffect(() => {
    if (info?.clearScopes && info.clearScopes.length > 0) {
      setSelectedScopes((prev) =>
        prev.length === 0 ? info.clearScopes : prev,
      );
    }
  }, [info?.clearScopes]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const handleOpenAddEmail = () => {
    setEmailInputValue(user?.email || '');
    setEmailInputError('');
    setIsEmailModalVisible(true);
  };

  const handleSaveEmail = async () => {
    const trimmed = emailInputValue.trim();
    if (!trimmed || !isValidEmail(trimmed)) {
      setEmailInputError('Please enter a valid email address');
      return;
    }

    setIsSavingEmail(true);
    setEmailInputError('');
    try {
      await updateProfileMutation.mutateAsync({
        name: user?.name || 'Welzaa User',
        ...(user?.gender ? { gender: user.gender } : {}),
        email: trimmed,
      });
      if (user) {
        useAuthStore.getState().setUser({
          ...user,
          email: trimmed,
        });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.accountDeletion.all });
      await refetch();
      setIsEmailModalVisible(false);
      showApiToast('success', 'Email added successfully');
    } catch (err: any) {
      setEmailInputError(getErrorMessage(err) || 'Failed to update email');
    } finally {
      setIsSavingEmail(false);
    }
  };

  const activityItems = useMemo(() => {
    if (!info?.activityData) return [];
    const scopes =
      info.clearScopes && info.clearScopes.length > 0
        ? info.clearScopes
        : Object.keys(info.activityData);
    return scopes
      .map((scope) => ({
        scope,
        label: SCOPE_LABELS[scope] || scope,
        count: Number(info.activityData?.[scope] ?? 0),
      }))
      .filter((item) => item.count > 0);
  }, [info?.activityData, info?.clearScopes]);

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope)
        ? prev.filter((s) => s !== scope)
        : [...prev, scope],
    );
  };

  const handleClearData = async () => {
    const scopesToClear =
      selectedScopes.length > 0 &&
        info?.clearScopes &&
        selectedScopes.length < info.clearScopes.length
        ? selectedScopes
        : undefined;
    try {
      await clearDataMutation.mutateAsync(
        scopesToClear ? { scopes: scopesToClear } : undefined,
      );
      setSelectedScopes([]);
      await refetch();
    } catch {
    }
  };

  const handleSendOtp = async () => {
    setOtpError('');

    if (!info?.canDelete && info?.blockers && info.blockers.length > 0) {
      showAppAlert(
        'Account Deletion Blocked',
        info.blockers.map((b) => `• ${b.message}`).join('\n\n') ||
        'Please cancel or complete your booked sessions before deleting your account.',
      );
      return;
    }

    try {
      const res = await sendOtpMutation.mutateAsync();
      const retryAfter = Number(res?.data?.retryAfter ?? 60);
      setResendTimer(retryAfter > 0 ? retryAfter : 60);
      setOtpDigits(['', '', '', '', '', '']);
      setStep('otp');
    } catch (err: any) {
      const status = err?.statusCode || err?.response?.status;
      const raw = err?.rawResponse || err?.response?.data || {};
      const msg = getErrorMessage(err);
      if (status === 409) {
        showAppAlert('Account Deletion Blocked', msg || 'Cannot delete account at this time.');
        await refetch();
      } else if (status === 429) {
        const retryAfter = Number(raw?.retryAfter ?? raw?.data?.retryAfter ?? 60);
        setResendTimer(retryAfter > 0 ? retryAfter : 60);
      } else if (msg) {
        showAppAlert('Account Deletion Error', msg);
      }
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0 || sendOtpMutation.isPending) return;
    setOtpError('');
    try {
      const res = await sendOtpMutation.mutateAsync();
      const retryAfter = Number(res?.data?.retryAfter ?? 60);
      setResendTimer(retryAfter > 0 ? retryAfter : 60);
      setOtpDigits(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
    } catch (err: any) {
      const status = err?.statusCode || err?.response?.status;
      const raw = err?.rawResponse || err?.response?.data || {};
      if (status === 409) {
        setStep('info');
        await refetch();
      } else if (status === 429) {
        const retryAfter = Number(raw?.retryAfter ?? raw?.data?.retryAfter ?? 60);
        setResendTimer(retryAfter > 0 ? retryAfter : 60);
      }
    }
  };

  const handleOtpChange = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, '');
    setOtpError('');

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((c, idx) => {
        next[idx] = c;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      otpInputRefs.current[focusIdx]?.focus();
      return;
    }

    const updated = [...otpDigits];
    updated[index] = cleaned;
    setOtpDigits(updated);

    if (cleaned && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const clearAllLocalSessionAndGoWelcome = async () => {
    try {
      await clearSecureTokens();
    } catch {
    }
    try {
      await useAddressStore.getState().clearAddresses();
    } catch {
    }
    try {
      await AsyncStorage.clear();
    } catch {
    }
    try {
      appQueryClient.clear();
    } catch {
    }
    try {
      await useAuthStore.getState().logout();
    } catch {
    }

    const rootNav =
      navigation.getParent()?.getParent() ||
      navigation.getParent() ||
      navigation;
    rootNav.reset({
      index: 0,
      routes: [
        {
          name: 'Auth',
          state: {
            routes: [{ name: 'Welcome' }],
          },
        },
      ],
    });
  };

  const handleConfirmDeletion = async () => {
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setOtpError('Please enter the 6-digit OTP.');
      return;
    }
    if (!info) return;

    setOtpError('');
    const walletBalance = Number(info.wallet?.balance ?? 0);

    try {
      await confirmMutation.mutateAsync({
        otp,
        acknowledgeDisclaimer: true,
        disclaimerVersion: info.disclaimer.version,
        forfeitWalletBalance: walletBalance > 0,
      });

      await clearAllLocalSessionAndGoWelcome();
    } catch (err: any) {
      const status = err?.statusCode || err?.response?.status;
      const raw = err?.rawResponse || err?.response?.data || {};
      const msg = getErrorMessage(err);

      if (status === 400) {
        if (msg) setOtpError(msg);
        return;
      }

      if (status === 429) {
        setOtpDigits(['', '', '', '', '', '']);
        setStep('info');
        await refetch();
        return;
      }

      if (status === 409) {
        const hasNewDisclaimer =
          Boolean(raw?.disclaimer) ||
          Boolean(raw?.disclaimerVersion) ||
          Boolean(raw?.data?.disclaimer) ||
          msg.toLowerCase().includes('disclaimer');

        if (hasNewDisclaimer) {
          setAcknowledgeDisclaimer(false);
        }

        setOtpDigits(['', '', '', '', '', '']);
        setStep('info');
        await refetch();
        return;
      }

      if (msg) setOtpError(msg);
    }
  };

  const walletBalance = Number(info?.wallet?.balance ?? 0);
  const canContinue = acknowledgeDisclaimer;
  const hasEmail = Boolean(info?.hasEmail || user?.email);

  const sanitizedPoints = useMemo(() => {
    if (!info?.disclaimer?.points) return [];
    return info.disclaimer.points.map((p) => {
      let text = p;
      text = text.replace(/unless you withdraw it first\.?/gi, 'upon account deletion.');
      text = text.replace(/withdraw it first\.?/gi, 'spend it.');
      text = text.replace(/withdraw/gi, 'spend');
      text = text.replace(/withdrawal/gi, 'spending');
      return text;
    });
  }, [info?.disclaimer?.points]);

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <AppGradientBackground />}
    >
      <AppHeader
        title="Delete Account"
        onBackPress={() => {
          if (step === 'otp') {
            setStep('info');
          } else {
            navigation.goBack();
          }
        }}
      />

      <FormContainer
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={theme.colors.purple} />
            <AppText style={styles.loaderText}>
              Checking account deletion status...
            </AppText>
          </View>
        ) : isError || !info ? (
          <View style={styles.retryCard}>
            <AppText style={styles.retryText}>
              Unable to load account deletion details right now.
            </AppText>
            <AppButton
              title="Retry"
              onPress={() => refetch()}
              size="medium"
            />
          </View>
        ) : step === 'info' ? (
          <>
            {!info.canDelete && info.blockers.length > 0 && (
              <View style={styles.blockerCard}>
                <AppText style={styles.blockerTitle}>
                  Account Deletion Blocked
                </AppText>
                {info.blockers.map((blocker, idx) => (
                  <View key={idx} style={styles.blockerItemRow}>
                    <AppText style={styles.blockerBullet}>•</AppText>
                    <AppText style={styles.blockerMessage}>
                      {blocker.message}
                    </AppText>
                  </View>
                ))}

                {info.blockers.some((b) => b.code === 'SCHEDULED_BOOKING' || b.message?.toLowerCase().includes('session')) && (
                  <TouchableOpacity
                    style={styles.resolveBlockerBtn}
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('Main', { screen: 'Session' })}
                  >
                    <AppText style={styles.resolveBlockerBtnText}>
                      View Booked Sessions
                    </AppText>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {!hasEmail && (
              <View style={styles.emailBanner}>
                <View style={styles.emailTextCol}>
                  <AppText style={styles.emailTitle}>
                    No Email Address Saved
                  </AppText>
                  <AppText style={styles.emailSubtitle}>
                    Add an email to receive an account deletion confirmation
                    receipt (optional).
                  </AppText>
                </View>
                <TouchableOpacity
                  style={styles.addEmailButton}
                  onPress={handleOpenAddEmail}
                >
                  <AppText style={styles.addEmailText}>Add Email</AppText>
                </TouchableOpacity>
              </View>
            )}

            {walletBalance > 0 && (
              <View style={styles.card}>
                <AppText style={styles.cardTitle}>
                  Wallet Balance Remaining
                </AppText>
                <AppText style={styles.walletAmountHighlight}>
                  ₹{walletBalance.toLocaleString('en-IN')}
                </AppText>
                <AppText style={styles.cardSubtitle}>
                  You have money remaining in your Welzaa wallet.
                </AppText>

                <TouchableOpacity
                  style={styles.viewWalletButton}
                  activeOpacity={0.85}
                  onPress={() => navigation.navigate('Wallet')}
                >
                  <AppText style={styles.viewWalletButtonText}>
                    View Wallet
                  </AppText>
                </TouchableOpacity>
              </View>
            )}

            {activityItems.length > 0 && (
              <View style={styles.card}>
                <AppText style={styles.cardTitle}>
                  Clear My Data First (Optional)
                </AppText>
                <AppText style={styles.cardSubtitle}>
                  Remove selected activity data now while keeping your account.
                </AppText>

                <View style={styles.scopesContainer}>
                  {activityItems.map((item) => {
                    const isSelected = selectedScopes.includes(item.scope);
                    return (
                      <TouchableOpacity
                        key={item.scope}
                        style={[
                          styles.scopeChip,
                          isSelected && styles.scopeChipSelected,
                        ]}
                        onPress={() => toggleScope(item.scope)}
                      >
                        <AppText
                          style={[
                            styles.scopeChipText,
                            isSelected && styles.scopeChipTextSelected,
                          ]}
                        >
                          {isSelected ? '✓ ' : ''}
                          {item.label} ({item.count})
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <TouchableOpacity
                  style={styles.clearDataButton}
                  disabled={
                    clearDataMutation.isPending || selectedScopes.length === 0
                  }
                  onPress={handleClearData}
                >
                  <AppText style={styles.clearDataButtonText}>
                    {clearDataMutation.isPending
                      ? 'Clearing Data...'
                      : 'Clear Selected Data'}
                  </AppText>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.card}>
              <AppText style={styles.cardTitle}>
                {info.disclaimer.title}
              </AppText>

              {sanitizedPoints.map((point, index) => (
                <View key={index} style={styles.pointRow}>
                  <AppText style={styles.pointBullet}>•</AppText>
                  <AppText style={styles.pointText}>{point}</AppText>
                </View>
              ))}

              <TouchableOpacity
                style={styles.checkboxRow}
                activeOpacity={0.8}
                onPress={() => setAcknowledgeDisclaimer((prev) => !prev)}
              >
                <View
                  style={[
                    styles.checkboxBox,
                    acknowledgeDisclaimer && styles.checkboxBoxChecked,
                  ]}
                >
                  {acknowledgeDisclaimer && (
                    <AppText style={styles.checkboxCheckMark}>✓</AppText>
                  )}
                </View>
                <AppText style={styles.checkboxLabel}>
                  I understand and want to delete my account
                </AppText>
              </TouchableOpacity>
            </View>

            <AppButton
              title={
                resendTimer > 0
                  ? `CONTINUE (WAIT ${resendTimer}S)`
                  : 'CONTINUE'
              }
              onPress={handleSendOtp}
              isLoading={sendOtpMutation.isPending}
              loadingText="Sending OTP..."
              disabled={!canContinue || resendTimer > 0}
              variant="primary"
              size="large"
              style={styles.continueButton}
            />
          </>
        ) : (
          <View style={styles.otpStepCard}>
            <AppText style={styles.otpTitle}>Verify OTP</AppText>
            <AppText style={styles.otpSubtitle}>
              Enter the 6-digit OTP sent to your registered mobile number via
              SMS to permanently delete your account.
            </AppText>

            <View style={styles.otpRow}>
              {otpDigits.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => {
                    otpInputRefs.current[index] = ref;
                  }}
                  style={[
                    styles.otpInputBox,
                    Boolean(digit) && styles.otpInputBoxFilled,
                  ]}
                  keyboardType="numeric"
                  maxLength={index === 0 ? 6 : 1}
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, index)}
                  onKeyPress={(e) => handleOtpKeyPress(e, index)}
                  selectTextOnFocus
                />
              ))}
            </View>

            {otpError ? (
              <AppText style={styles.otpErrorText}>{otpError}</AppText>
            ) : null}

            <View style={styles.resendRow}>
              {resendTimer > 0 ? (
                <AppText style={styles.resendTimerText}>
                  Resend OTP in {resendTimer}s
                </AppText>
              ) : (
                <TouchableOpacity
                  onPress={handleResendOtp}
                  disabled={sendOtpMutation.isPending}
                >
                  <AppText style={styles.resendLinkText}>
                    {sendOtpMutation.isPending ? 'Sending...' : 'Resend OTP'}
                  </AppText>
                </TouchableOpacity>
              )}
            </View>

            <AppButton
              title="CONFIRM & DELETE ACCOUNT"
              onPress={handleConfirmDeletion}
              isLoading={confirmMutation.isPending}
              loadingText="Deleting Account..."
              disabled={otpDigits.join('').length !== 6}
              variant="primary"
              size="large"
              style={styles.continueButton}
            />

            <TouchableOpacity
              style={styles.backStepButton}
              onPress={() => setStep('info')}
              disabled={confirmMutation.isPending}
            >
              <AppText style={styles.backStepText}>Back to Details</AppText>
            </TouchableOpacity>
          </View>
        )}
      </FormContainer>

      <Modal
        visible={isEmailModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSavingEmail) setIsEmailModalVisible(false);
        }}
      >
        <View style={styles.emailModalOverlay}>
          <View style={styles.emailModalContent}>
            <AppText style={styles.emailModalTitle}>Add Email Address</AppText>
            <AppText style={styles.emailModalSubtitle}>
              Enter your email address to receive an account deletion confirmation receipt.
            </AppText>

            <TextInput
              style={styles.emailInput}
              placeholder="name@example.com"
              placeholderTextColor={theme.colors.gray}
              value={emailInputValue}
              onChangeText={(text) => {
                setEmailInputValue(text);
                if (emailInputError) setEmailInputError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSavingEmail}
            />

            {emailInputError ? (
              <AppText style={styles.emailInputError}>{emailInputError}</AppText>
            ) : null}

            <View style={styles.emailModalButtonsRow}>
              <TouchableOpacity
                style={styles.emailCancelBtn}
                disabled={isSavingEmail}
                onPress={() => setIsEmailModalVisible(false)}
              >
                <AppText style={styles.emailCancelBtnText}>Cancel</AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.emailSaveBtn}
                disabled={isSavingEmail}
                onPress={handleSaveEmail}
              >
                {isSavingEmail ? (
                  <ActivityIndicator size="small" color={theme.colors.white} />
                ) : (
                  <AppText style={styles.emailSaveBtnText}>Save</AppText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

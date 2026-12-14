import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import { AppHeader, AppText, BottomWave } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import { styles } from './styles';
import {
  useWalletConfigQuery,
  useCreateTopupOrderMutation,
  useVerifyTopupMutation,
} from '../../../../hooks';
import useAuthStore from '../../../../store/useAuthStore';
import { getErrorMessage } from '../../../../utils/error';
import RazorpayCheckout from 'react-native-razorpay';

import DocumentIconSvg from '../../../../assets/icons/documentIcon.svg';
import LockIconSvg from '../../../../assets/icons/lockIcon.svg';
import CheckIconSvg from '../../../../assets/icons/checkIcon.svg';

export const AddMoneyScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const user = useAuthStore((state) => state.user);

  const { data: configResponse, isLoading: isConfigLoading } = useWalletConfigQuery();
  const config = configResponse?.data;
  const minTopup = config?.minTopup ?? 10;
  const maxTopup = config?.maxTopup ?? 50000;
  const quickAmounts = useMemo(() => {
    return config?.quickAmounts && config.quickAmounts.length > 0
      ? config.quickAmounts
      : [100, 250, 500, 1000, 2000];
  }, [config?.quickAmounts]);
  const paymentsEnabled = config?.paymentsEnabled ?? true;

  const createOrderMutation = useCreateTopupOrderMutation();
  const verifyTopupMutation = useVerifyTopupMutation();

  const initialAmount = route.params?.amount ? String(route.params.amount) : '500';
  const [amount, setAmount] = useState(initialAmount);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [successData, setSuccessData] = useState<{ amount: number; balance: number } | null>(null);

  useEffect(() => {
    if (route.params?.amount) {
      setAmount(String(route.params.amount));
    }
  }, [route.params?.amount]);

  useEffect(() => {
    if (quickAmounts.length > 0 && !amount) {
      setAmount(String(quickAmounts[0]));
    }
  }, [quickAmounts, amount]);

  const handleQuickSelect = (val: number) => {
    setAmount(String(val));
    setErrorMessage('');
  };

  const handleProceedToPay = async () => {
    setErrorMessage('');
    const numAmount = parseInt(amount, 10);

    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMessage('Please enter a valid whole number amount.');
      return;
    }

    if (numAmount < minTopup) {
      setErrorMessage(`Minimum topup amount is ₹${minTopup}.`);
      return;
    }

    if (numAmount > maxTopup) {
      setErrorMessage(`Maximum topup amount is ₹${maxTopup.toLocaleString('en-IN')}.`);
      return;
    }

    if (!paymentsEnabled) {
      setErrorMessage('Online payments are currently disabled.');
      return;
    }

    try {
      const orderRes = await createOrderMutation.mutateAsync({ amount: numAmount });
      const orderData = orderRes.data;

      if (!orderData || !orderData.orderId) {
        setErrorMessage(orderRes?.message || '');
        return;
      }

      const options = {
        description: 'Add money to Welzaa Wallet',
        image: 'https://welzaa.com/logo.png',
        currency: orderData.currency || 'INR',
        key: orderData.keyId,
        amount: orderData.amountPaise || numAmount * 100,
        name: 'Welzaa',
        order_id: orderData.orderId,
        prefill: {
          email: user?.email || '',
          contact: user?.mobile || '',
          name: user?.name || '',
        },
        theme: { color: theme.colors.purple },
      };

      try {
        const checkoutData: any = await RazorpayCheckout.open(options);
        const verifyRes = await verifyTopupMutation.mutateAsync({
          razorpay_order_id: checkoutData.razorpay_order_id,
          razorpay_payment_id: checkoutData.razorpay_payment_id,
          razorpay_signature: checkoutData.razorpay_signature,
        });
        setSuccessData({
          amount: numAmount,
          balance: verifyRes.data?.balance || numAmount,
        });
        setIsSuccessModalVisible(true);
      } catch (checkoutErr: any) {
        const desc = checkoutErr?.description || checkoutErr?.message || '';
        if (desc) {
          setErrorMessage(desc);
        }
      }
    } catch (err: any) {
      console.log('[AddMoneyScreen] Topup error:', err);
      const apiMessage = getErrorMessage(err);
      if (apiMessage) {
        setErrorMessage(apiMessage);
      }
    }
  };

  const isProcessing = createOrderMutation.isPending || verifyTopupMutation.isPending;

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
      renderBackground={() => <BottomWave />}
    >
      <AppHeader title="Add Money to Wallet" backgroundColor={theme.colors.white} />

      <FormContainer
        contentContainerStyle={styles.scrollContent}
        scrollToEndOnKeyboard={true}
      >
        <View style={styles.topSection}>
          <AppText style={styles.inputSectionLabel}>Enter Amount</AppText>

          <View
            style={[
              styles.amountInputContainer,
              Boolean(errorMessage) && styles.amountInputContainerError,
            ]}
          >
            <AppText style={styles.rupeeSymbol}>₹</AppText>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={(text) => {
                setAmount(text.replace(/[^0-9]/g, ''));
                if (errorMessage) setErrorMessage('');
              }}
              keyboardType="number-pad"
              placeholder="Enter amount"
              placeholderTextColor={theme.colors.gray}
              maxLength={6}
            />
          </View>

          <AppText style={styles.limitsHintText}>
            Min: ₹{minTopup} • Max: ₹{maxTopup.toLocaleString('en-IN')}
          </AppText>

          {Boolean(errorMessage) && (
            <AppText style={styles.errorText}>{errorMessage}</AppText>
          )}

          <AppText style={styles.inputSectionLabel}>Quick Amounts</AppText>

          <View style={styles.quickAmountRow}>
            {quickAmounts.map((val: number) => {
              const isSelected = amount === String(val);
              return (
                <TouchableOpacity
                  key={val}
                  style={[styles.quickPill, isSelected && styles.quickPillActive]}
                  onPress={() => handleQuickSelect(val)}
                  activeOpacity={0.75}
                >
                  <AppText
                    style={[styles.quickPillText, isSelected && styles.quickPillTextActive]}
                  >
                    ₹{val}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.infoCalloutBoxAmber}>
            <DocumentIconSvg width={18} height={18} color={theme.colors.darkText} />
            <AppText style={styles.infoCalloutText}>
              Wallet balance can be used for eligible bookings and refunds.
            </AppText>
          </View>

          <TouchableOpacity
            style={[
              styles.payButton,
              (isProcessing || !paymentsEnabled || isConfigLoading) && styles.payButtonDisabled,
            ]}
            activeOpacity={0.85}
            onPress={handleProceedToPay}
            disabled={isProcessing || !paymentsEnabled || isConfigLoading}
          >
            {isProcessing ? (
              <View style={styles.payButtonLoadingRow}>
                <ActivityIndicator color={theme.colors.white} size="small" />
                <AppText style={styles.payButtonText}>Processing Payment...</AppText>
              </View>
            ) : (
              <AppText style={styles.payButtonText}>
                {paymentsEnabled ? `Proceed to Pay ₹${amount || '0'}` : 'Payments Disabled'}
              </AppText>
            )}
          </TouchableOpacity>

          <View style={styles.securedRow}>
            <LockIconSvg width={14} height={14} color={theme.colors.gray} />
            <AppText style={styles.securedText}>Secured by Razorpay</AppText>
          </View>
        </View>
      </FormContainer>

      <Modal
        visible={isSuccessModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSuccessModalVisible(false)}
      >
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalCard}>
            <View style={styles.successIconCircle}>
              <CheckIconSvg width={32} height={32} color={theme.colors.greenIcon} />
            </View>

            <AppText style={styles.successTitle}>Money Added Successfully!</AppText>
            <AppText style={styles.successSubtitle}>
              ₹{successData?.amount || amount || '0'} has been successfully added to your Welzaa wallet.
            </AppText>

            {successData?.balance !== undefined && (
              <View style={styles.balanceBox}>
                <AppText style={styles.balanceBoxLabel}>Updated Wallet Balance</AppText>
                <AppText style={styles.balanceBoxValue}>
                  ₹{Number(successData.balance).toLocaleString('en-IN')}
                </AppText>
              </View>
            )}

            <TouchableOpacity
              style={styles.successDoneButton}
              activeOpacity={0.85}
              onPress={() => {
                setIsSuccessModalVisible(false);
                navigation.goBack();
              }}
            >
              <AppText style={styles.successDoneButtonText}>Back to Wallet</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

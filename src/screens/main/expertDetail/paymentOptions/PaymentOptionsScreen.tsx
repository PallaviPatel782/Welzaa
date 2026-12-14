import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import {
  AppHeader,
  AppText,
  AppButton,
  AppModal,
  ExpertAvatar,
} from '../../../../components/common';
import { theme } from '../../../../config/theme';
import {
  useCreateInstantBookingMutation,
  useCreateScheduleBookingMutation,
  useCreateBookingPaymentOrderMutation,
  useBookingQuoteQuery,
  useWalletBalanceQuery,
  useExpertCategoriesQuery,
} from '../../../../hooks';
import useAuthStore from '../../../../store/useAuthStore';
import RazorpayCheckout from 'react-native-razorpay';
import { showApiToast, getErrorMessage, showAppAlert } from '../../../../utils/error';
import {
  resolveCategoryName,
  resolveCategoryId,
  checkExpertBookingEligibility,
} from '../../../../utils/categoryHelper';
import WalletIconSvg from '../../../../assets/icons/wallet.svg';
import CreditCardIconSvg from '../../../../assets/icons/creditCardIcon.svg';
import { styles } from './styles';

const roundCurrency = (val: number) => Math.round(val * 100) / 100;
const formatCurrencyValue = (val: number) => {
  const rounded = roundCurrency(val);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
};

export const PaymentOptionsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const expert = route.params?.expert || { name: 'Welzaa Expert' };
  const bookingData = route.params?.bookingData || {};
  const user = useAuthStore((state) => state.user);

  const [selectedMethod, setSelectedMethod] = useState<'wallet' | 'razorpay'>('wallet');
  const [isLoading, setIsLoading] = useState(false);
  const [isConfirmBookingVisible, setIsConfirmBookingVisible] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const [couponCode, setCouponCode] = useState<string | undefined>(
    bookingData?.couponApplied || bookingData?.couponCode || undefined
  );

  const durationNum: 15 | 30 | 45 = useMemo(() => {
    const raw =
      bookingData?.durationMinutes ||
      (bookingData?.duration === '45 mins' || bookingData?.duration === 45
        ? 45
        : bookingData?.duration === '30 mins' || bookingData?.duration === 30
          ? 30
          : 15);
    return raw === 45 ? 45 : raw === 30 ? 30 : 15;
  }, [bookingData?.duration, bookingData?.durationMinutes]);

  const expertId: string | undefined = useMemo(() => {
    return (
      bookingData?.expertId ||
      expert?.id ||
      expert?._id ||
      undefined
    );
  }, [bookingData?.expertId, expert?.id, expert?._id]);

  const quoteParams = useMemo(() => {
    return {
      expertId,
      duration: durationNum,
      couponCode,
    };
  }, [expertId, durationNum, couponCode]);

  const {
    data: quoteResponse,
    isLoading: isQuoteLoading,
    error: quoteError,
    refetch: refetchQuote,
  } = useBookingQuoteQuery(quoteParams, Boolean(durationNum));

  const {
    data: walletResponse,
    refetch: refetchWallet,
  } = useWalletBalanceQuery();

  const { data: categoriesResponse } = useExpertCategoriesQuery();

  useEffect(() => {
    if (quoteError) {
      const err = quoteError as any;
      const msg = getErrorMessage(err);
      if (
        couponCode &&
        (msg?.toLowerCase().includes('coupon') ||
          msg?.toLowerCase().includes('already used') ||
          err?.statusCode === 400)
      ) {
        showApiToast('error', msg || 'Invalid coupon removed.');
        setCouponCode(undefined);
      }
    }
  }, [quoteError, couponCode]);

  const rawBookingAmount = useMemo(() => {
    const raw = bookingData?.amount;
    if (typeof raw === 'object' && raw !== null) {
      return Number(raw.paid ?? raw.original ?? 0);
    }
    if (typeof raw === 'number') return raw;
    const parsed = parseFloat(String(raw || '').replace(/[^0-9.]/g, ''));
    return !isNaN(parsed) && parsed > 0 ? parsed : undefined;
  }, [bookingData?.amount]);

  const quote = quoteResponse?.data;
  const price = quote?.price ?? quote?.subTotal ?? quote?.subtotal ?? rawBookingAmount ?? 0;
  const discount = quote?.discount ?? 0;
  const gstAmountRaw =
    quote?.gstAmount ??
    quote?.gst ??
    quote?.taxAmount ??
    quote?.tax ??
    (typeof quote?.cgst === 'number' || typeof quote?.sgst === 'number' || typeof quote?.igst === 'number'
      ? (quote?.cgst || 0) + (quote?.sgst || 0) + (quote?.igst || 0)
      : undefined);
  const gstAmount =
    typeof gstAmountRaw === 'number' && !isNaN(gstAmountRaw) && gstAmountRaw >= 0
      ? roundCurrency(gstAmountRaw)
      : 0;
  const gstPercent = quote?.gstPercent ?? quote?.gstRate ?? quote?.taxPercent;
  const gstLabel =
    typeof gstPercent === 'number' && gstPercent > 0 ? `GST (${gstPercent}%)` : 'GST';
  const computedPayable =
    typeof gstAmountRaw === 'number' && quote?.finalAmount === undefined
      ? Math.max(0, roundCurrency(price - discount + gstAmount))
      : Math.max(0, roundCurrency(price - discount));
  const finalAmount = roundCurrency(quote?.finalAmount ?? computedPayable);
  const walletBalance = roundCurrency(
    walletResponse?.data?.balance ?? quote?.walletBalance ?? 0,
  );
  const isWalletInSyncWithQuote =
    walletResponse?.data?.balance === undefined ||
    quote?.walletBalance === undefined ||
    roundCurrency(walletResponse.data.balance) === roundCurrency(quote.walletBalance);
  const shortfall =
    isWalletInSyncWithQuote && quote?.shortfall !== undefined
      ? Math.max(0, roundCurrency(quote.shortfall))
      : Math.max(0, roundCurrency(finalAmount - walletBalance));
  const hasSufficientWallet =
    isWalletInSyncWithQuote && quote?.canPayWithWallet !== undefined
      ? Boolean(quote.canPayWithWallet)
      : Boolean(walletBalance >= finalAmount && finalAmount >= 0 && shortfall === 0);

  const instantMutation = useCreateInstantBookingMutation();
  const scheduleMutation = useCreateScheduleBookingMutation();
  const paymentOrderMutation = useCreateBookingPaymentOrderMutation();

  useFocusEffect(
    useCallback(() => {
      setIsLoading(false);
      refetchWallet?.();
    }, [refetchWallet])
  );

  const isSchedule =
    bookingData?.sessionType === 'schedule' ||
    bookingData?.mode === 'Scheduled Session' ||
    Boolean(bookingData?.slotId && bookingData?.date);

  const executeBooking = async (onlinePaymentDetails?: {
    paymentMethod?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  }) => {
    const isOnline = Boolean(onlinePaymentDetails?.razorpay_payment_id);
    const method = isOnline ? 'online' : 'wallet';

    if (isSchedule) {
      if (!bookingData?.slotId) {
        showApiToast('error', 'Please select a time slot first.');
        navigation.goBack();
        return;
      }

      const schedulePayload: any = {
        expertId: expertId || '',
        date: bookingData?.date || new Date().toISOString().split('T')[0],
        slotId: bookingData?.slotId,
        duration: durationNum,
        mode: (bookingData?.consultancyMode || 'online') as 'online' | 'offline',
        channel: (bookingData?.channel || 'video') as 'video' | 'audio' | 'chat' | 'in_person',
        paymentMethod: method,
        ...(couponCode ? { couponCode } : {}),
        ...(onlinePaymentDetails || {}),
      };

      const res = await scheduleMutation.mutateAsync(schedulePayload);
      const serverBookingCode =
        res?.data?.bookingCode || (res?.data as any)?.code || (res?.data as any)?.booking_code;
      const serverBookingId =
        res?.data?.bookingId || res?.data?.id || res?.data?._id;

      const rawResAmount = res?.data?.amount as any;
      const serverAmount =
        typeof rawResAmount === 'object' && rawResAmount !== null
          ? (rawResAmount.finalAmount ?? rawResAmount.paid ?? rawResAmount.original ?? finalAmount)
          : (rawResAmount ?? finalAmount);

      const code =
        serverBookingCode ||
        (serverBookingId && !/^[0-9a-fA-F]{24}$/.test(serverBookingId) ? serverBookingId : '') ||
        bookingData?.bookingCode ||
        (bookingData?.bookingId && !/^[0-9a-fA-F]{24}$/.test(bookingData?.bookingId) ? bookingData?.bookingId : '') ||
        `WZ${Math.floor(1000 + Math.random() * 9000)}`;

      const resolvedCid =
        bookingData?.categoryId ||
        resolveCategoryId(bookingData?.category, expert, categoriesResponse?.data);

      const finalBookingData = {
        ...bookingData,
        ...res?.data,
        id: serverBookingId || bookingData?.id || bookingData?._id,
        _id: serverBookingId || bookingData?._id || bookingData?.id,
        categoryId: resolvedCid || res?.data?.categoryId || bookingData?.categoryId,
        amount: serverAmount,
        expert,
        paymentMethod: method,
        bookingCode: code,
        bookingId: code,
      };

      navigation.navigate('SessionBooked', {
        expert,
        bookingData: finalBookingData,
        categoryId: finalBookingData.categoryId,
      });
      return;
    }

    const isWelzaaGeneral =
      Boolean(
        expert?.isWelzaa ||
        expert?.expertType === 'welzaa' ||
        bookingData?.isWelzaa ||
        expert?.name?.toLowerCase().includes('welzaa') ||
        !expertId
      );

    const resolvedCategory = resolveCategoryName(
      bookingData?.category,
      expert,
      categoriesResponse?.data,
    );

    const instantPayload: any = {
      duration: durationNum,
      expertType: isWelzaaGeneral ? 'welzaa' : 'marketplace',
      expertId: isWelzaaGeneral ? undefined : expertId,
      category: resolvedCategory,
      channel: (bookingData?.channel || 'video') as 'video' | 'audio' | 'chat',
      ...(couponCode ? { couponCode } : {}),
      consultancyMode: (bookingData?.consultancyMode || 'online') as 'online' | 'offline',
      paymentMethod: method,
      ...(onlinePaymentDetails || {}),
    };

    if (bookingData?.subCategory) {
      instantPayload.subCategory = bookingData.subCategory;
    }

    const res = await instantMutation.mutateAsync(instantPayload);
    const serverBookingCode =
      res?.data?.bookingCode || (res?.data as any)?.code || (res?.data as any)?.booking_code;
    const serverBookingId =
      res?.data?.bookingId || res?.data?.id || res?.data?._id;

    const rawResAmount = res?.data?.amount as any;
    const serverAmount =
      typeof rawResAmount === 'object' && rawResAmount !== null
        ? (rawResAmount.finalAmount ?? rawResAmount.paid ?? rawResAmount.original ?? finalAmount)
        : (rawResAmount ?? finalAmount);

    const code =
      serverBookingCode ||
      (serverBookingId && !/^[0-9a-fA-F]{24}$/.test(serverBookingId) ? serverBookingId : '') ||
      bookingData?.bookingCode ||
      (bookingData?.bookingId && !/^[0-9a-fA-F]{24}$/.test(bookingData?.bookingId) ? bookingData?.bookingId : '') ||
      `WZ${Math.floor(1000 + Math.random() * 9000)}`;

    const resolvedInstantCid =
      bookingData?.categoryId ||
      resolveCategoryId(bookingData?.category, expert, categoriesResponse?.data);

    const finalBookingData = {
      ...bookingData,
      ...res?.data,
      id: serverBookingId || bookingData?.id || bookingData?._id,
      _id: serverBookingId || bookingData?._id || bookingData?.id,
      categoryId: resolvedInstantCid || res?.data?.categoryId || bookingData?.categoryId,
      amount: serverAmount,
      expert,
      paymentMethod: method,
      bookingCode: code,
      bookingId: code,
    };

    if (isWelzaaGeneral) {
      navigation.navigate('FindingExpert', {
        expert,
        bookingData: finalBookingData,
        categoryId: finalBookingData.categoryId,
      });
    } else {
      navigation.navigate('SessionBooked', {
        expert,
        bookingData: finalBookingData,
        categoryId: finalBookingData.categoryId,
      });
    }
  };

  const handleRazorpayDirectPayment = async () => {
    const paymentOrderRes = await paymentOrderMutation.mutateAsync({
      expertId,
      duration: durationNum,
      couponCode,
    });
    const orderData = paymentOrderRes?.data;

    if (!orderData || !orderData.orderId) {
      throw new Error(paymentOrderRes?.message || 'Failed to create payment order.');
    }

    const options = {
      description: `Welzaa Session Booking (${durationNum} mins)`,
      image: 'https://welzaa.com/logo.png',
      currency: orderData.currency || 'INR',
      key: orderData.keyId,
      amount:
        orderData.amountPaise ||
        Math.round(Number(orderData.finalAmount ?? orderData.amount ?? finalAmount) * 100),
      name: 'Welzaa',
      order_id: orderData.orderId,
      prefill: {
        email: user?.email || '',
        contact: user?.mobile || '',
        name: user?.name || '',
      },
      theme: { color: theme.colors.purple },
    };

    let checkoutData: any;
    try {
      checkoutData = await RazorpayCheckout.open(options);
    } catch (checkoutErr: any) {
      const isCancelled =
        checkoutErr?.code === 0 ||
        checkoutErr?.description?.toLowerCase?.()?.includes('cancel') ||
        checkoutErr?.message?.toLowerCase?.()?.includes('cancel');

      if (isCancelled) {
        showApiToast('info', 'Payment was cancelled.');
        return;
      }
      throw checkoutErr;
    }

    try {
      await executeBooking({
        paymentMethod: 'online',
        razorpay_order_id: checkoutData.razorpay_order_id,
        razorpay_payment_id: checkoutData.razorpay_payment_id,
        razorpay_signature: checkoutData.razorpay_signature,
      });
    } catch (bookingErr: any) {
      await refetchWallet();
      setSelectedMethod('wallet');
      showAppAlert(
        'Amount Credited to Wallet',
        `Your payment was received successfully, but confirming the session slot encountered an issue: ${getErrorMessage(bookingErr) || 'Booking failed'}.\n\nThe amount has been credited to your Welzaa Wallet. Please tap Continue to retry confirming your session using your wallet balance.`,
        [{ text: 'OK' }],
      );
    }
  };

  const handleBookingError = (err: any) => {
    const rawRes = err?.rawResponse || err?.response?.data || {};
    const statusCode = err?.statusCode || err?.response?.status;
    const errorMsg = getErrorMessage(err);

    if (statusCode === 404) {
      showAppAlert(
        'No Expert Available',
        'No Welzaa Expert is free right now. Would you like to schedule for later?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Schedule for later',
            onPress: () => {
              navigation.navigate('SelectTimeSlot', {
                expert,
                duration: durationNum,
                category: bookingData?.category,
                subCategory: bookingData?.subCategory,
              });
            },
          },
        ],
      );
      return;
    }

    const missingAmount =
      rawRes?.data?.shortfall ?? rawRes?.shortfall ?? shortfall ?? 0;

    if (
      statusCode === 402 ||
      missingAmount > 0 ||
      errorMsg?.toLowerCase().includes('shortfall') ||
      errorMsg?.toLowerCase().includes('insufficient')
    ) {
      showAppAlert(
        'Insufficient Wallet Balance',
        `Your wallet balance is short by ₹${formatCurrencyValue(missingAmount)}. Please add money to your wallet to proceed.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Add to Wallet',
            style: 'default',
            onPress: () =>
              navigation.navigate('AddMoney', {
                amount: String(missingAmount),
              }),
          },
        ],
      );
      return;
    }

    if (
      statusCode === 409 ||
      errorMsg?.toLowerCase().includes('slot') ||
      errorMsg?.toLowerCase().includes('conflict')
    ) {
      showAppAlert(
        'Slot Unavailable',
        'Someone just booked this slot. Please choose another available time slot.',
        [
          {
            text: 'Choose Slot',
            onPress: () => navigation.goBack(),
          },
        ],
      );
      return;
    }

    if (
      errorMsg?.toLowerCase().includes('unknown category') ||
      errorMsg?.toLowerCase().includes('category')
    ) {
      showAppAlert(
        'Category Error',
        'The selected category is not recognized for this expert. Please select a category from the Experts tab.',
      );
      return;
    }

    showApiToast('error', errorMsg || 'Failed to complete booking. Please try again.');
  };

  const handleContinue = async () => {
    if (isLoading) return;

    if (isSchedule && !bookingData?.slotId) {
      showApiToast('error', 'Please select a time slot first.');
      navigation.goBack();
      return;
    }

    if (!isSchedule) {
      const eligibility = checkExpertBookingEligibility(expert, durationNum, 'instant');
      if (!eligibility.canBook) {
        showAppAlert(
          'Booking Unavailable',
          eligibility.reason || 'Expert is not available for an instant session right now.',
        );
        return;
      }
    }

    if (selectedMethod === 'wallet') {
      if (hasSufficientWallet && shortfall === 0) {
        setIsConfirmBookingVisible(true);
      } else {
        navigation.navigate('AddMoney', {
          amount: String(shortfall),
        });
      }
    } else {
      setIsLoading(true);
      try {
        await handleRazorpayDirectPayment();
      } catch (err: any) {
        handleBookingError(err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleConfirmWalletBooking = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await executeBooking();
      setIsConfirmBookingVisible(false);
    } catch (err: any) {
      setIsConfirmBookingVisible(false);
      handleBookingError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const buttonTitle = useMemo(() => {
    const formattedTotal = formatCurrencyValue(finalAmount);
    const formattedShortfall = formatCurrencyValue(shortfall);
    if (selectedMethod === 'razorpay') {
      return `PAY ₹${formattedTotal} VIA RAZORPAY`;
    }
    if (hasSufficientWallet && shortfall === 0) {
      return `PAY ₹${formattedTotal} FROM WALLET`;
    }
    return `ADD ₹${formattedShortfall} TO WALLET`;
  }, [selectedMethod, hasSufficientWallet, shortfall, finalAmount]);

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader
        title="Payment Options"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={async () => {
              setIsManualRefreshing(true);
              try {
                await Promise.all([refetchQuote(), refetchWallet()]);
              } finally {
                setIsManualRefreshing(false);
              }
            }}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <View style={styles.quoteCard}>
          <AppText style={styles.quoteTitle}>Booking Summary</AppText>
          {isQuoteLoading ? (
            <ActivityIndicator size="small" color={theme.colors.purple} />
          ) : (
            <>
              <View style={styles.quoteRow}>
                <AppText style={styles.quoteLabel}>
                  Session Fee ({durationNum} mins)
                </AppText>
                <AppText style={styles.quoteValue}>₹{formatCurrencyValue(price)}</AppText>
              </View>

              {discount > 0 && (
                <View style={styles.quoteRow}>
                  <View style={styles.couponLabelRow}>
                    <AppText style={styles.quoteLabel}>
                      Coupon Discount {couponCode ? `(${couponCode})` : ''}
                    </AppText>
                    <TouchableOpacity
                      onPress={() => setCouponCode(undefined)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <AppText style={styles.couponRemoveText}>
                        [Remove]
                      </AppText>
                    </TouchableOpacity>
                  </View>
                  <AppText style={styles.quoteDiscountValue}>
                    -₹{formatCurrencyValue(discount)}
                  </AppText>
                </View>
              )}

              <View style={styles.quoteRow}>
                <AppText style={styles.quoteLabel}>{gstLabel}</AppText>
                <AppText style={styles.quoteValue}>
                  {typeof gstAmountRaw === 'number'
                    ? `₹${formatCurrencyValue(gstAmount)}`
                    : quote?.gstIncluded
                      ? 'Included'
                      : '₹0'}
                </AppText>
              </View>

              <View style={styles.quoteDivider} />

              <View style={styles.quoteTotalRow}>
                <AppText style={styles.quoteTotalLabel}>Total to Pay</AppText>
                <AppText style={styles.quoteTotalValue}>₹{formatCurrencyValue(finalAmount)}</AppText>
              </View>

              <View style={styles.quoteRow}>
                <AppText style={styles.quoteLabel}>Welzaa Wallet Balance</AppText>
                <AppText style={styles.quoteValue}>₹{formatCurrencyValue(walletBalance)}</AppText>
              </View>

              {shortfall > 0 && selectedMethod === 'wallet' && (
                <View style={styles.shortfallAlert}>
                  <View style={styles.shortfallTextCol}>
                    <AppText style={styles.shortfallTitle}>
                      Shortfall: ₹{formatCurrencyValue(shortfall)}
                    </AppText>
                    <AppText style={styles.shortfallSub}>
                      Add ₹{formatCurrencyValue(shortfall)} to your wallet to proceed
                    </AppText>
                  </View>
                  <TouchableOpacity
                    style={styles.addMoneyInlineBtn}
                    activeOpacity={0.8}
                    onPress={() =>
                      navigation.navigate('AddMoney', {
                        amount: String(shortfall),
                      })
                    }
                  >
                    <AppText style={styles.addMoneyInlineBtnText}>Add Money</AppText>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </View>

        <AppText style={styles.sectionTitle}>Select Payment Method</AppText>

        <View style={styles.methodsContainer}>
          <TouchableOpacity
            style={[
              styles.methodCard,
              selectedMethod === 'wallet' && styles.methodCardSelected,
            ]}
            activeOpacity={0.85}
            onPress={() => setSelectedMethod('wallet')}
          >
            <View style={styles.methodLeftRow}>
              <View style={[styles.methodIconBg, styles.methodIconBgWallet]}>
                <WalletIconSvg width={22} height={22} color={theme.colors.white} />
              </View>
              <View>
                <AppText style={styles.methodName}>Wallet Pay</AppText>
                <AppText style={styles.methodSubtitle}>
                  {hasSufficientWallet && shortfall === 0
                    ? `Available balance: ₹${formatCurrencyValue(walletBalance)}`
                    : `Balance ₹${formatCurrencyValue(walletBalance)} (Shortfall ₹${formatCurrencyValue(shortfall)})`}
                </AppText>
              </View>
            </View>

            <View style={[styles.radioOuter, selectedMethod === 'wallet' && styles.radioOuterSelected]}>
              {selectedMethod === 'wallet' && <View style={styles.radioInnerSelected} />}
            </View>
          </TouchableOpacity>

          {Boolean(quote?.onlinePaymentAvailable) && (
            <TouchableOpacity
              style={[
                styles.methodCard,
                selectedMethod === 'razorpay' && styles.methodCardSelected,
              ]}
              activeOpacity={0.85}
              onPress={() => setSelectedMethod('razorpay')}
            >
              <View style={styles.methodLeftRow}>
                <View style={[styles.methodIconBg, styles.methodIconBgRazorpay]}>
                  <CreditCardIconSvg width={22} height={22} color={theme.colors.white} />
                </View>
                <View>
                  <AppText style={styles.methodName}>UPI / Online (Razorpay)</AppText>
                  <AppText style={styles.methodSubtitle}>
                    Pay full ₹{formatCurrencyValue(finalAmount)} online via UPI or Cards
                  </AppText>
                </View>
              </View>

              <View style={[styles.radioOuter, selectedMethod === 'razorpay' && styles.radioOuterSelected]}>
                {selectedMethod === 'razorpay' && <View style={styles.radioInnerSelected} />}
              </View>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomFooter}>
        <AppButton
          title={buttonTitle}
          onPress={handleContinue}
          isLoading={isLoading}
          variant="primary"
        />
      </View>

      <AppModal
        visible={isConfirmBookingVisible}
        onClose={() => {
          if (!isLoading) setIsConfirmBookingVisible(false);
        }}
        title="Confirm Booking"
        footer={
          <View style={styles.confirmModalFooter}>
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={() => setIsConfirmBookingVisible(false)}
              disabled={isLoading}
              style={styles.confirmCancelBtn}
            />
            <AppButton
              title="Confirm & Book"
              variant="primary"
              onPress={handleConfirmWalletBooking}
              isLoading={isLoading}
              style={styles.confirmSubmitBtn}
            />
          </View>
        }
      >
        <View style={styles.confirmExpertCard}>
          <ExpertAvatar
            uri={expert?.profileImage}
            name={expert?.name || 'Welzaa Expert'}
            width={48}
            height={48}
            borderRadius={24}
            fontSize={18}
          />
          <View style={styles.confirmExpertMeta}>
            <AppText style={styles.confirmExpertName} numberOfLines={1}>
              {expert?.name || 'Welzaa Expert'}
            </AppText>
            <AppText style={styles.confirmSessionMeta} numberOfLines={1}>
              {isSchedule ? 'Scheduled' : 'Instant'} Session • {durationNum} mins
            </AppText>
          </View>
        </View>

        <View style={styles.confirmBreakdownCard}>
          <View style={styles.confirmBreakdownRow}>
            <AppText style={styles.confirmBreakdownLabel}>Wallet Payment</AppText>
            <AppText style={styles.confirmBreakdownAmount}>₹{formatCurrencyValue(finalAmount)}</AppText>
          </View>
          <View style={styles.confirmBreakdownRow}>
            <AppText style={styles.confirmBreakdownLabel}>Available Balance</AppText>
            <AppText style={styles.confirmBreakdownValue}>₹{formatCurrencyValue(walletBalance)}</AppText>
          </View>
          <View style={styles.confirmBreakdownDivider} />
          <View style={styles.confirmBreakdownRow}>
            <AppText style={styles.confirmRemainingLabel}>Balance After Booking</AppText>
            <AppText style={styles.confirmRemainingValue}>
              ₹{formatCurrencyValue(Math.max(0, walletBalance - finalAmount))}
            </AppText>
          </View>
        </View>

        <AppText style={styles.confirmNoteText}>
          ₹{formatCurrencyValue(finalAmount)} will be deducted from your Welzaa Wallet to confirm this booking.
        </AppText>
      </AppModal>
    </ScreenWrapper>
  );
};

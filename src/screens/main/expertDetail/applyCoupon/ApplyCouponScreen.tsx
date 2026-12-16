import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper, FormContainer } from '../../../../components/layout';
import { AppHeader, AppText, AppButton } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import CheckIconSvg from '../../../../assets/icons/checkIcon.svg';
import { styles } from './styles';
import {
  useCustomerCouponsQuery,
  useValidateCouponMutation,
} from '../../../../hooks';
import { Coupon, ValidateCouponData } from '../../../../types/api/couponTypes';
import { getApiErrorMessage } from '../../../../utils/apiResponseHelper';

export const ApplyCouponScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const expert = useMemo(
    () => route.params?.expert || { name: 'Welzaa Expert Counselor' },
    [route.params?.expert]
  );
  const bookingData = useMemo(
    () => route.params?.bookingData || {},
    [route.params?.bookingData]
  );

  const orderAmount = useMemo(() => {
    const raw = bookingData?.amount;
    if (typeof raw === 'number' && !isNaN(raw)) return raw;
    const parsed = parseFloat(String(raw || '500').replace(/[^0-9.]/g, ''));
    return !isNaN(parsed) && parsed > 0 ? parsed : 500;
  }, [bookingData?.amount]);

  const {
    data: couponsResponse,
    isLoading: isCouponsLoading,
    isError: isCouponsError,
    refetch: refetchCoupons,
  } = useCustomerCouponsQuery();

  const validateCouponMutation = useValidateCouponMutation();

  const prefilled = (route.params?.prefilledCode || route.params?.code || '').trim().toUpperCase();
  const [couponCode, setCouponCode] = useState(prefilled);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [validatedData, setValidatedData] = useState<ValidateCouponData | null>(null);
  const [activeApplyingCode, setActiveApplyingCode] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [expandedTerms, setExpandedTerms] = useState<Record<string, boolean>>({});
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleTerms = (code: string) => {
    setExpandedTerms((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const coupons: Coupon[] = couponsResponse?.data || [];

  useFocusEffect(
    useCallback(() => {
      setIsSuccessModalVisible(false);
      setErrorMessage('');
    }, [])
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleProceedToPayment = useCallback(
    (validated?: ValidateCouponData | null) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setIsSuccessModalVisible(false);

      const dataToApply = validated || validatedData;
      const appliedCode = dataToApply?.coupon?.code || appliedCoupon || '';
      const discount = dataToApply ? String(dataToApply.discount) : '0';
      const finalAmount = dataToApply
        ? String(dataToApply.finalAmount)
        : String(orderAmount);

      const updatedBookingData = {
        ...bookingData,
        couponApplied: appliedCode || undefined,
        couponCode: appliedCode || undefined,
        discountAmount: discount,
        finalAmount,
        originalAmount: String(orderAmount),
      };

      navigation.navigate('PaymentOptions', {
        expert,
        bookingData: updatedBookingData,
      });
    },
    [appliedCoupon, bookingData, expert, navigation, orderAmount, validatedData]
  );

  const handleApplyCoupon = async (codeToApply: string) => {
    const trimmedCode = codeToApply.trim().toUpperCase();
    if (!trimmedCode) {
      setErrorMessage('Please enter a coupon code.');
      return;
    }

    setErrorMessage('');
    setActiveApplyingCode(trimmedCode);

    try {
      const response = await validateCouponMutation.mutateAsync({
        code: trimmedCode,
        amount: orderAmount,
      });

      const resData = response?.data;
      if (resData && resData.coupon) {
        setAppliedCoupon(resData.coupon.code);
        setValidatedData(resData);
        setIsSuccessModalVisible(true);

        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        timerRef.current = setTimeout(() => {
          handleProceedToPayment(resData);
        }, 2200);
      } else {
        setErrorMessage(response?.message || '');
      }
    } catch (err: any) {
      console.log('[ApplyCouponScreen] Validation error:', err);
      const apiMessage = getApiErrorMessage(err);
      setErrorMessage(apiMessage);
    } finally {
      setActiveApplyingCode(null);
    }
  };

  const getDiscountLabel = (coupon: Coupon): string => {
    if (coupon.discountType === 'flat') {
      return `₹${coupon.discountValue} Off`;
    }
    if (coupon.discountType === 'percent') {
      if (coupon.maxDiscount !== null && coupon.maxDiscount !== undefined) {
        return `${coupon.discountValue}% Off (Up to ₹${coupon.maxDiscount})`;
      }
      return `${coupon.discountValue}% Off`;
    }
    return `₹${coupon.discountValue} Off`;
  };

  const isInputApplying =
    activeApplyingCode !== null &&
    activeApplyingCode === couponCode.trim().toUpperCase();

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader
        title="Coupon"
        onBackPress={() => navigation.goBack()}
        rightElement={
          <TouchableOpacity
            onPress={() => handleProceedToPayment()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <AppText style={styles.skipHeaderText}>Skip</AppText>
          </TouchableOpacity>
        }
      />

      <FormContainer
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={async () => {
              setIsManualRefreshing(true);
              try {
                await refetchCoupons();
              } finally {
                setIsManualRefreshing(false);
              }
            }}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <View style={styles.topCard}>
          <View style={styles.topCardContent}>
            <View style={styles.topLeftCol}>
              <AppText style={styles.topCardTitle}>Apply Coupon</AppText>
              <AppText style={styles.topCardSubtitle}>
                Enter your coupon code to get exciting discounts on your session
              </AppText>
            </View>

            <View style={styles.topRightCol}>
              <Image
                source={require('../../../../assets/illustrations/coupon.webp')}
                style={{ width: 100, height: 80 }}
                resizeMode="contain"
              />
            </View>
          </View>

          <View
            style={[
              styles.inputContainer,
              Boolean(errorMessage) && styles.inputContainerError,
            ]}
          >
            <TextInput
              style={styles.input}
              placeholder="Enter Coupon Code Here"
              placeholderTextColor={theme.colors.gray}
              value={couponCode}
              onChangeText={(text) => {
                setCouponCode(text.toUpperCase());
                if (errorMessage) setErrorMessage('');
              }}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => handleApplyCoupon(couponCode)}
            />
            <TouchableOpacity
              style={[
                styles.applyInputBtn,
                isInputApplying && styles.applyInputBtnDisabled,
              ]}
              activeOpacity={0.8}
              onPress={() => handleApplyCoupon(couponCode)}
              disabled={isInputApplying || validateCouponMutation.isPending}
            >
              {isInputApplying ? (
                <View style={styles.applyLoadingRow}>
                  <ActivityIndicator
                    color={theme.colors.white}
                    size="small"
                    style={styles.applySpinner}
                  />
                  <AppText style={styles.applyInputBtnText}>Applying...</AppText>
                </View>
              ) : (
                <AppText style={styles.applyInputBtnText}>Apply</AppText>
              )}
            </TouchableOpacity>
          </View>
          {Boolean(errorMessage) && (
            <AppText style={styles.errorText}>{errorMessage}</AppText>
          )}
        </View>

        <AppText style={styles.sectionTitle}>Available Offers</AppText>
        {isCouponsLoading && coupons.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={theme.colors.purple} />
            <AppText style={styles.loadingText}>Fetching available offers...</AppText>
          </View>
        ) : isCouponsError && coupons.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppText style={styles.emptyText}>Unable to load offers right now.</AppText>
            <TouchableOpacity
              style={styles.retryButton}
              activeOpacity={0.8}
              onPress={() => refetchCoupons()}
            >
              <AppText style={styles.retryButtonText}>Retry</AppText>
            </TouchableOpacity>
          </View>
        ) : coupons.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AppText style={styles.emptyText}>No offers right now</AppText>
          </View>
        ) : (
          <View style={styles.offersList}>
            {coupons.map((coupon) => {
              const isApplied = appliedCoupon === coupon.code;
              const isCardApplying = activeApplyingCode === coupon.code;

              return (
                <View
                  key={coupon.code}
                  style={[
                    styles.offerCard,
                    isApplied && styles.offerCardApplied,
                  ]}
                >
                  <View
                    style={[
                      styles.offerTagCol,
                      isApplied && styles.offerTagColApplied,
                    ]}
                  >
                    <AppText
                      style={styles.offerTagText}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {coupon.code}
                    </AppText>
                  </View>

                  <View style={styles.offerInfoCol}>
                    <View style={styles.offerHeaderRow}>
                      <AppText style={styles.offerTitle}>
                        {coupon.title || getDiscountLabel(coupon)}
                      </AppText>
                    </View>

                    <AppText style={styles.offerSubtitle}>
                      {coupon.description || getDiscountLabel(coupon)}
                    </AppText>

                    <View style={styles.metaBadgeRow}>
                      <View style={styles.metaBadge}>
                        <AppText style={styles.metaBadgeText}>
                          {getDiscountLabel(coupon)}
                        </AppText>
                      </View>

                      {coupon.minOrderAmount > 0 && (
                        <View style={styles.metaBadge}>
                          <AppText style={styles.metaBadgeText}>
                            Min ₹{coupon.minOrderAmount}
                          </AppText>
                        </View>
                      )}

                      {coupon.firstSessionOnly && (
                        <View style={styles.metaBadge}>
                          <AppText style={styles.metaBadgeText}>
                            1st Session Only
                          </AppText>
                        </View>
                      )}
                    </View>

                    <TouchableOpacity
                      style={styles.termsToggleBtn}
                      activeOpacity={0.7}
                      onPress={() => toggleTerms(coupon.code)}
                    >
                      <AppText style={styles.termsToggleText}>
                        Terms & Conditions {expandedTerms[coupon.code] ? '▲' : '▼'}
                      </AppText>
                    </TouchableOpacity>

                    {expandedTerms[coupon.code] && (
                      <View style={styles.termsContainer}>
                        {Array.isArray((coupon as any).terms) && (coupon as any).terms.length > 0 ? (
                          (coupon as any).terms.map((t: string, idx: number) => (
                            <AppText key={idx} style={styles.termsBullet}>• {t}</AppText>
                          ))
                        ) : (
                          <>
                            {coupon.minOrderAmount > 0 && (
                              <AppText style={styles.termsBullet}>
                                • Applicable on min booking of ₹{coupon.minOrderAmount}
                              </AppText>
                            )}
                            {coupon.firstSessionOnly && (
                              <AppText style={styles.termsBullet}>
                                • Valid only on your first expert session booking
                              </AppText>
                            )}
                            <AppText style={styles.termsBullet}>
                              • Applicable on both online and scheduled sessions
                            </AppText>
                            <AppText style={styles.termsBullet}>
                              • Cannot be combined with other ongoing promotions
                            </AppText>
                          </>
                        )}
                      </View>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.offerApplyBtn,
                      isApplied && styles.offerApplyBtnApplied,
                      isCardApplying && styles.applyInputBtnDisabled,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => handleApplyCoupon(coupon.code)}
                    disabled={isCardApplying || isApplied}
                  >
                    {isCardApplying ? (
                      <ActivityIndicator
                        size="small"
                        color={theme.colors.white}
                      />
                    ) : (
                      <AppText style={styles.offerApplyBtnText}>
                        {isApplied ? 'Applied' : 'Apply'}
                      </AppText>
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </FormContainer>

      <View style={styles.bottomFooter}>
        <AppButton
          title={appliedCoupon ? `PROCEED WITH ${appliedCoupon}` : 'CONTINUE TO PAYMENT'}
          onPress={() => handleProceedToPayment()}
          variant="primary"
        />
      </View>

      <Modal
        visible={isSuccessModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSuccessModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <View style={styles.checkCircle}>
              <CheckIconSvg
                width={26}
                height={26}
                stroke={theme.colors.white}
                strokeWidth={3}
              />
            </View>

            <AppText style={styles.successCouponCode}>
              {appliedCoupon || 'COUPON APPLIED'}
            </AppText>

            <AppText style={styles.successSubtitle}>
              {validatedData?.coupon?.title || 'Coupon applied successfully!'}
            </AppText>

            {validatedData && (
              <View style={styles.savingsBox}>
                <View style={styles.savingsRow}>
                  <AppText style={styles.savingsLabel}>Order Total</AppText>
                  <AppText style={styles.savingsLabel}>
                    ₹{validatedData.orderAmount}
                  </AppText>
                </View>

                <View style={styles.savingsRow}>
                  <AppText style={styles.savingsLabel}>Coupon Savings</AppText>
                  <AppText style={styles.savingsValue}>
                    - ₹{validatedData.discount}
                  </AppText>
                </View>

                <View style={styles.savingsRow}>
                  <AppText style={styles.finalAmountLabel}>Payable Amount</AppText>
                  <AppText style={styles.finalAmountValue}>
                    ₹{validatedData.finalAmount}
                  </AppText>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.woohooButton}
              activeOpacity={0.85}
              onPress={() => handleProceedToPayment()}
            >
              <AppText style={styles.woohooButtonText}>WOOHOO! THANKS</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

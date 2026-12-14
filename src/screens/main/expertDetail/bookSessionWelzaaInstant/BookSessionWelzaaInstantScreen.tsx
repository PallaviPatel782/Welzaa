import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import LightningIconSvg from '../../../../assets/icons/lightningIcon.svg';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import ChevronDownSvg from '../../../../assets/icons/chevronDown.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import ShieldCheckIconSvg from '../../../../assets/icons/shieldCheckIcon.svg';
import { resolveCategoryName, checkExpertBookingEligibility } from '../../../../utils/categoryHelper';
import {
  useOrgCreditsQuery,
  useCreateOrgInstantBookingMutation,
  useExpertCategoriesQuery,
} from '../../../../hooks';
import { OrgCreditConfirmModal } from '../../../../components/session';
import useAuthStore from '../../../../store/useAuthStore';
import {
  isOrganizationUser,
  getRemainingOrgCredits,
  buildOrgFinalBookingData,
} from '../../../../utils/orgHelper';
import { showAppAlert } from '../../../../utils/error';
import { styles } from './styles';

export const BookSessionWelzaaInstantScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const storeUser = useAuthStore((s) => s.user);
  const isOrgUser = isOrganizationUser(storeUser);
  const [isCreditModalVisible, setIsCreditModalVisible] = useState(false);

  const orgCreditsQuery = useOrgCreditsQuery(isOrgUser);
  const orgInstantMutation = useCreateOrgInstantBookingMutation();
  const categoriesQuery = useExpertCategoriesQuery();
  const remainingCredits = getRemainingOrgCredits(orgCreditsQuery.data?.data, storeUser);

  const rawCategory = route.params?.category;
  const rawCatString =
    typeof rawCategory === 'string'
      ? rawCategory
      : rawCategory?.name || rawCategory?.label;
  const categoryName = resolveCategoryName(rawCatString);
  const subCategoryName =
    route.params?.subCategory ||
    (typeof rawCategory === 'object' ? rawCategory?.subCategory : undefined);
  const categoryId =
    route.params?.categoryId ||
    (typeof rawCategory === 'object' ? rawCategory?.id || rawCategory?._id : undefined) ||
    (typeof rawCategory === 'string' && /^[0-9a-fA-F]{24}$/.test(rawCategory) ? rawCategory : undefined);

  const [sessionType, setSessionType] = useState<'instant' | 'schedule'>('instant');
  const [consultancyMode, setConsultancyMode] = useState<'online' | 'offline'>('online');
  const [selectedDuration, setSelectedDuration] = useState<'15 mins' | '30 mins' | '45 mins'>('15 mins');
  const [isPolicyExpanded, setIsPolicyExpanded] = useState(true);

  const price = selectedDuration === '15 mins' ? 2000 : selectedDuration === '30 mins' ? 3000 : 4000;

  const [isLoading, setIsLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(false);
    }, [])
  );

  const handleBookSession = () => {
    if (isLoading) return;

    const expert = {
      name: 'Welzaa Expert Counselor',
      categoryTag: categoryName,
      isWelzaa: true,
      expertType: 'welzaa',
    };

    const durationNum =
      selectedDuration === '45 mins'
        ? 45
        : selectedDuration === '30 mins'
          ? 30
          : 15;

    const eligibility = checkExpertBookingEligibility(expert, durationNum, sessionType);
    if (!eligibility.canBook) {
      showAppAlert(
        'No Expert Available',
        eligibility.reason ||
          'No counselor is currently available for this session. Please schedule for later or try again shortly.',
      );
      return;
    }

    setIsLoading(true);

    const code = `WZ${Math.floor(1000 + Math.random() * 9000)}`;
    const bookingData = {
      expert,
      sessionType,
      consultancyMode,
      channel: consultancyMode === 'offline' ? 'in_person' : 'video',
      duration: selectedDuration,
      durationMinutes: durationNum,
      amount: price,
      category: categoryName,
      categoryId,
      subCategory: subCategoryName || undefined,
      mode: sessionType === 'instant' ? 'Instant Session' : 'Scheduled Session',
      date: sessionType === 'instant' ? 'Today' : 'Thu, 17 Oct',
      time: sessionType === 'instant' ? 'Immediate' : '10:00 AM',
      bookingCode: code,
      bookingId: code,
    };

    setTimeout(() => {
      setIsLoading(false);
      if (sessionType === 'schedule') {
        navigation.navigate('SelectTimeSlot', {
          expert,
          sessionType,
          consultancyMode,
          channel: consultancyMode === 'offline' ? 'in_person' : 'video',
          duration: selectedDuration,
          category: categoryName,
          categoryId,
          subCategory: subCategoryName || undefined,
        });
      } else if (isOrgUser) {
        setIsCreditModalVisible(true);
      } else {
        navigation.navigate('ApplyCoupon', { expert, bookingData });
      }
    }, 300);
  };

  const handleConfirmOrgInstantBooking = async () => {
    const durationNum =
      selectedDuration === '45 mins'
        ? 45
        : selectedDuration === '30 mins'
          ? 30
          : 15;
    const resolvedCategory =
      resolveCategoryName(categoryName, undefined, categoriesQuery.data?.data) ||
      'Individual Counselling';
    const expert = {
      name: 'Welzaa Expert Counselor',
      categoryTag: resolvedCategory,
      isWelzaa: true,
      expertType: 'welzaa',
    };

    try {
      const res = await orgInstantMutation.mutateAsync({
        duration: durationNum,
        expertType: 'welzaa',
        category: resolvedCategory,
        ...(subCategoryName ? { subCategory: subCategoryName } : {}),
        channel: consultancyMode === 'offline' ? 'in_person' : 'video',
        categoryName: resolvedCategory,
      });

      const baseBookingData = {
        expert,
        sessionType,
        consultancyMode,
        channel: consultancyMode === 'offline' ? 'in_person' : 'video',
        duration: selectedDuration,
        durationMinutes: durationNum,
        category: resolvedCategory,
        categoryName: resolvedCategory,
        categoryId,
        subCategory: subCategoryName || undefined,
        mode: 'Instant Session',
        date: 'Today',
        time: 'Immediate',
      };

      const finalBookingData = buildOrgFinalBookingData({
        bookingData: baseBookingData,
        serverData: res?.data,
        expert,
        resolvedCategoryId: categoryId,
      });

      setIsCreditModalVisible(false);
      navigation.navigate('FindingExpert', {
        expert,
        bookingData: finalBookingData,
        categoryId: finalBookingData.categoryId,
      });
    } catch {
    }
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.bgLight}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader
        title="Book Session"
        onBackPress={() => navigation.goBack()}
        backgroundColor="transparent"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TouchableOpacity
          style={[
            styles.card,
            sessionType === 'instant' && styles.cardSelected,
          ]}
          activeOpacity={0.85}
          onPress={() => setSessionType('instant')}
        >
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconSquareLightning}>
              <LightningIconSvg width={22} height={22} color={theme.colors.goldStar} />
            </View>

            <View style={styles.cardInfo}>
              <View style={styles.titleRow}>
                <AppText style={styles.cardTitle}>Instant Session</AppText>
                <View style={styles.fastestBadgePill}>
                  <AppText style={styles.fastestBadgePillText}>Earliest</AppText>
                </View>
              </View>
              <AppText style={styles.cardSubtitle}>
                Connect via Video or Audio
              </AppText>

              <View style={styles.readyStatusPill}>
                <AppText style={styles.readyStatusPillText}>• Counselor is ready</AppText>
              </View>
            </View>

            <View style={styles.radioCircle}>
              {sessionType === 'instant' && <View style={styles.radioInner} />}
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            sessionType === 'schedule' && styles.cardSelected,
          ]}
          activeOpacity={0.85}
          onPress={() => setSessionType('schedule')}
        >
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconSquareCalendar}>
              <CalendarIconSvg width={22} height={22} color={theme.colors.violetAccent} />
            </View>

            <View style={styles.cardInfo}>
              <AppText style={styles.cardTitle}>Schedule for Later</AppText>
              <AppText style={styles.cardSubtitle}>
                Pick your preferred date, time slot, and consultation mode
              </AppText>
            </View>

            <View style={styles.radioCircle}>
              {sessionType === 'schedule' && <View style={styles.radioInner} />}
            </View>
          </View>
        </TouchableOpacity>

        {sessionType === 'instant' && (
          <View style={styles.cardSection}>
            <AppText style={styles.sectionTitle}>Select Time</AppText>

            <TouchableOpacity
              style={styles.timeOptionRow}
              activeOpacity={0.8}
              onPress={() => setSelectedDuration('15 mins')}
            >
              <View style={styles.radioCircle}>
                {selectedDuration === '15 mins' && <View style={styles.radioInner} />}
              </View>
              <AppText style={styles.timeOptionLabel}>15 mins</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.timeOptionRow}
              activeOpacity={0.8}
              onPress={() => setSelectedDuration('30 mins')}
            >
              <View style={styles.radioCircle}>
                {selectedDuration === '30 mins' && <View style={styles.radioInner} />}
              </View>
              <AppText style={styles.timeOptionLabel}>30 mins</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.timeOptionRow}
              activeOpacity={0.8}
              onPress={() => setSelectedDuration('45 mins')}
            >
              <View style={styles.radioCircle}>
                {selectedDuration === '45 mins' && <View style={styles.radioInner} />}
              </View>
              <AppText style={styles.timeOptionLabel}>45 mins</AppText>
            </TouchableOpacity>
          </View>
        )}

        {sessionType === 'schedule' && (
          <View style={styles.cardSection}>
            <AppText style={styles.sectionTitle}>Consultancy Mode</AppText>
            <View style={styles.radioOptionRow}>
              <TouchableOpacity
                style={styles.radioOption}
                activeOpacity={0.8}
                onPress={() => setConsultancyMode('online')}
              >
                <View style={styles.radioCircle}>
                  {consultancyMode === 'online' && <View style={styles.radioInner} />}
                </View>
                <AppText style={styles.radioText}>Online</AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.radioOption}
                activeOpacity={0.8}
                onPress={() => setConsultancyMode('offline')}
              >
                <View style={styles.radioCircle}>
                  {consultancyMode === 'offline' && <View style={styles.radioInner} />}
                </View>
                <AppText style={styles.radioText}>Offline</AppText>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.cardSection}>
          <TouchableOpacity
            style={styles.accordionHeaderRow}
            activeOpacity={0.8}
            onPress={() => setIsPolicyExpanded(!isPolicyExpanded)}
          >
            <AppText style={styles.accordionHeaderTitle}>Session Guidelines and Policies</AppText>
            <View style={{ transform: [{ rotate: isPolicyExpanded ? '180deg' : '0deg' }] }}>
              <ChevronDownSvg width={18} height={18} color={theme.colors.darkText} />
            </View>
          </TouchableOpacity>

          {isPolicyExpanded && (
            <View style={styles.accordionBody}>
              <AppText style={styles.policySubTitle}>Rescheduled Policy:</AppText>
              <View style={styles.policyBulletRow}>
                <AppText style={styles.bulletDot}>•</AppText>
                <AppText style={styles.policyBulletText}>
                  As per company policy, sessions can only be rescheduled/cancelled at least 4 hours prior to scheduled timing.
                </AppText>
              </View>

              <View style={styles.policyBadgesRow}>
                <View style={styles.policyBadgeItem}>
                  <ClockIconSvg width={13} height={13} color={theme.colors.violetAccent} />
                  <AppText style={styles.policyBadgeText}>Free Reschedule (up to 4h)</AppText>
                </View>

                <View style={styles.policyBadgeItem}>
                  <ShieldCheckIconSvg width={13} height={13} color={theme.colors.violetAccent} />
                  <AppText style={styles.policyBadgeText}>100% Confidential & Encrypted</AppText>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomStickyBar}>
        {sessionType === 'instant' ? (
          <>
            <View style={styles.priceCol}>
              <AppText style={styles.priceValue}>
                {isOrgUser ? '1 Credit ' : `₹ ${price} `}
                <AppText style={styles.perSessionText}>/session</AppText>
              </AppText>
              <AppText style={styles.consultationLabel}>for {selectedDuration} consultation</AppText>
            </View>

            <TouchableOpacity
              style={[styles.bookSessionBtn, isLoading && styles.btnDisabled]}
              activeOpacity={0.85}
              onPress={handleBookSession}
              disabled={isLoading}
            >
              {isLoading ? (
                <View style={styles.loadingBtnRow}>
                  <ActivityIndicator color={theme.colors.white} size="small" style={styles.loadingBtnSpinner} />
                  <AppText style={styles.bookSessionBtnText}>Booking Session...</AppText>
                </View>
              ) : (
                <AppText style={styles.bookSessionBtnText}>Book Session</AppText>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.fullWidthContinueBtn, isLoading && styles.btnDisabled]}
            activeOpacity={0.85}
            onPress={handleBookSession}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingBtnRow}>
                <ActivityIndicator color={theme.colors.white} size="small" style={styles.loadingBtnSpinner} />
                <AppText style={styles.bookSessionBtnText}>Processing...</AppText>
              </View>
            ) : (
              <AppText style={styles.bookSessionBtnText}>CONTINUE</AppText>
            )}
          </TouchableOpacity>
        )}
      </View>

      <OrgCreditConfirmModal
        visible={isCreditModalVisible}
        creditsRequired={1}
        remainingCredits={remainingCredits}
        isLoadingBalance={isOrgUser && orgCreditsQuery.isLoading}
        isSubmitting={orgInstantMutation.isPending}
        onClose={() => setIsCreditModalVisible(false)}
        onConfirm={handleConfirmOrgInstantBooking}
      />
    </ScreenWrapper>
  );
};

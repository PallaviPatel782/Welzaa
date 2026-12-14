import React, { useState, useCallback, useMemo, useEffect } from 'react';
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
import {
  useExpertDetailQuery,
  useExpertCategoriesQuery,
  useOrgCreditsQuery,
  useCreateOrgInstantBookingMutation,
} from '../../../../hooks';
import { OrgCreditConfirmModal } from '../../../../components/session';
import useAuthStore from '../../../../store/useAuthStore';
import {
  isOrganizationUser,
  getRemainingOrgCredits,
  buildOrgFinalBookingData,
} from '../../../../utils/orgHelper';
import { showAppAlert } from '../../../../utils/error';
import { checkExpertBookingEligibility, resolveCategoryName } from '../../../../utils/categoryHelper';
import { styles } from './styles';

export const BookSessionMarketplaceScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const storeUser = useAuthStore((s) => s.user);
  const isOrgUser = isOrganizationUser(storeUser);
  const [isCreditModalVisible, setIsCreditModalVisible] = useState(false);

  const orgCreditsQuery = useOrgCreditsQuery(isOrgUser);
  const orgInstantMutation = useCreateOrgInstantBookingMutation();
  const categoriesQuery = useExpertCategoriesQuery();
  const remainingCredits = getRemainingOrgCredits(orgCreditsQuery.data?.data, storeUser);
  const routeExpert = route.params?.expert;
  const initialExpert = useMemo(() => routeExpert || {}, [routeExpert]);
  const expertId: string = route.params?.expertId || initialExpert?.id || '';
  const categoryParam = route.params?.category;
  const subCategoryParam = route.params?.subCategory;
  const categoryIdParam =
    route.params?.categoryId ||
    (typeof categoryParam === 'object' ? categoryParam?.id || categoryParam?._id : undefined) ||
    (typeof categoryParam === 'string' && /^[0-9a-fA-F]{24}$/.test(categoryParam) ? categoryParam : undefined) ||
    (Array.isArray(initialExpert?.categories) && initialExpert.categories.length > 0
      ? initialExpert.categories[0]?._id || initialExpert.categories[0]?.id
      : undefined);

  const { data: expertDetailRes } = useExpertDetailQuery(expertId, Boolean(expertId));
  const expert = useMemo(() => expertDetailRes?.data || initialExpert, [expertDetailRes?.data, initialExpert]);

  const isInstantAvailable = expert?.isOnline === true;
  const offersOnline = expert?.offersOnline ?? true;
  const offersOffline = expert?.offersOffline ?? false;

  const availableDurations = useMemo<number[]>(() => {
    if (Array.isArray(expert?.durationOptions) && expert.durationOptions.length > 0) {
      const fromOptions = expert.durationOptions
        .map((opt: any) => (typeof opt === 'number' ? opt : Number(opt?.minutes ?? opt?.duration)))
        .filter((d: number) => !isNaN(d) && d > 0);
      if (fromOptions.length > 0) return fromOptions;
    }
    const rawList =
      Array.isArray(expert?.durations) && expert.durations.length > 0
        ? expert.durations
        : [15, 30, 45];
    const valid = rawList.filter((d: number) => {
      const p =
        d === 45
          ? expert?.price45Min
          : d === 30
          ? (expert as any)?.price30Min
          : expert?.price15Min;
      return p !== undefined && p !== null && Number(p) > 0;
    });
    return valid.length > 0 ? valid : rawList;
  }, [expert]);

  const [sessionType, setSessionType] = useState<'instant' | 'schedule'>(
    isInstantAvailable ? 'instant' : 'schedule',
  );
  const [consultancyMode, setConsultancyMode] = useState<'online' | 'offline'>(
    offersOnline ? 'online' : 'offline',
  );
  const [selectedDurationMins, setSelectedDurationMins] = useState<number>(
    availableDurations[0] || 15,
  );
  const [isPolicyExpanded, setIsPolicyExpanded] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isInstantAvailable && sessionType === 'instant') {
      setSessionType('schedule');
    }
  }, [isInstantAvailable, sessionType]);

  useEffect(() => {
    if (!availableDurations.includes(selectedDurationMins) && availableDurations.length > 0) {
      setSelectedDurationMins(availableDurations[0]);
    }
  }, [availableDurations, selectedDurationMins]);

  useEffect(() => {
    if (consultancyMode === 'online' && !offersOnline && offersOffline) {
      setConsultancyMode('offline');
    } else if (consultancyMode === 'offline' && !offersOffline && offersOnline) {
      setConsultancyMode('online');
    }
  }, [consultancyMode, offersOffline, offersOnline]);

  const getPriceForDuration = useCallback(
    (mins: number): number => {
      if (Array.isArray(expert?.durationOptions)) {
        const match = expert.durationOptions.find((opt: any) =>
          typeof opt === 'object'
            ? Number(opt?.minutes ?? opt?.duration) === mins
            : Number(opt) === mins,
        );
        if (match && typeof match === 'object' && match.price !== undefined) {
          return Number(match.price);
        }
      }
      if (mins === 15) {
        return Number(expert?.price15Min ?? expert?.price ?? 0);
      }
      if (mins === 30) {
        return Number((expert as any)?.price30Min ?? expert?.price ?? 0);
      }
      if (mins === 45) {
        return Number(expert?.price45Min ?? expert?.price ?? 0);
      }
      return Number(expert?.price ?? 0);
    },
    [expert],
  );

  const price = getPriceForDuration(selectedDurationMins);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(false);
    }, []),
  );

  const handleBookSession = () => {
    if (isLoading) {
      return;
    }

    const eligibility = checkExpertBookingEligibility(
      isOrgUser ? { ...expert, expertType: 'welzaa', isWelzaa: true } : expert,
      selectedDurationMins,
      sessionType,
    );

    if (!eligibility.canBook) {
      showAppAlert(
        'Booking Unavailable',
        eligibility.reason ||
          'This expert has incomplete configuration and cannot be booked at this time.',
      );
      return;
    }

    const resolvedCategoryId =
      categoryIdParam ||
      (Array.isArray(expert?.categories) && expert.categories.length > 0
        ? expert.categories[0]?._id || expert.categories[0]?.id
        : undefined);

    if (sessionType === 'schedule') {
      navigation.navigate('SelectTimeSlot', {
        expertId,
        expert,
        sessionType,
        consultancyMode,
        channel: consultancyMode === 'offline' ? 'in_person' : 'video',
        duration: selectedDurationMins,
        category: categoryParam,
        categoryId: resolvedCategoryId,
        subCategory: subCategoryParam,
      });
      return;
    }

    if (isOrgUser) {
      setIsCreditModalVisible(true);
      return;
    }

    setIsLoading(true);
    const todayIso = new Date().toISOString().split('T')[0];
    const code = `MK${Math.floor(1000 + Math.random() * 9000)}`;
    const bookingData = {
      expertId,
      expert,
      sessionType,
      consultancyMode,
      channel: consultancyMode === 'offline' ? 'in_person' : 'video',
      duration: `${selectedDurationMins} mins`,
      durationMinutes: selectedDurationMins,
      amount: price,
      mode: 'Instant Session',
      category: categoryParam,
      categoryId: resolvedCategoryId,
      subCategory: subCategoryParam,
      date: todayIso,
      time: 'Immediate',
      bookingCode: code,
      bookingId: code,
    };

    setIsLoading(false);
    navigation.navigate('ApplyCoupon', {
      expertId,
      expert,
      bookingData,
    });
  };

  const handleConfirmOrgInstantBooking = async () => {
    const resolvedCategoryId =
      categoryIdParam ||
      (Array.isArray(expert?.categories) && expert.categories.length > 0
        ? expert.categories[0]?._id || expert.categories[0]?.id
        : undefined);
    const resolvedCategory =
      resolveCategoryName(categoryParam, expert, categoriesQuery.data?.data) ||
      'Individual Counselling';
    const todayIso = new Date().toISOString().split('T')[0];

    try {
      const res = await orgInstantMutation.mutateAsync({
        duration: selectedDurationMins,
        expertId,
        expertType: 'welzaa',
        category: resolvedCategory,
        ...(subCategoryParam ? { subCategory: subCategoryParam } : {}),
        channel: consultancyMode === 'offline' ? 'in_person' : 'video',
        categoryName: resolvedCategory,
      });

      const baseBookingData = {
        expertId,
        expert,
        sessionType,
        consultancyMode,
        channel: consultancyMode === 'offline' ? 'in_person' : 'video',
        duration: `${selectedDurationMins} mins`,
        durationMinutes: selectedDurationMins,
        amount: 0,
        mode: 'Instant Session',
        category: resolvedCategory,
        categoryName: resolvedCategory,
        categoryId: resolvedCategoryId,
        subCategory: subCategoryParam,
        date: todayIso,
        time: 'Immediate',
      };

      const finalBookingData = buildOrgFinalBookingData({
        bookingData: baseBookingData,
        serverData: res?.data,
        expert,
        resolvedCategoryId,
      });

      setIsCreditModalVisible(false);
      navigation.navigate('SessionBooked', {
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
            sessionType === 'instant' && isInstantAvailable && styles.cardSelected,
            !isInstantAvailable && styles.cardDisabled,
          ]}
          activeOpacity={isInstantAvailable ? 0.85 : 1}
          disabled={!isInstantAvailable}
          onPress={() => isInstantAvailable && setSessionType('instant')}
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

              {isInstantAvailable ? (
                <View style={styles.readyStatusPill}>
                  <AppText style={styles.readyStatusPillText}>• Counselor is ready</AppText>
                </View>
              ) : (
                <View style={styles.offlineStatusPill}>
                  <AppText style={styles.offlineStatusPillText}>Currently offline for instant call</AppText>
                </View>
              )}
            </View>

            <View style={[styles.radioCircle, !isInstantAvailable && styles.radioCircleDisabled]}>
              {sessionType === 'instant' && isInstantAvailable && <View style={styles.radioInner} />}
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

        {sessionType === 'instant' && isInstantAvailable && (
          <View style={styles.cardSection}>
            <AppText style={styles.sectionTitle}>Select Time</AppText>

            {availableDurations.map((mins) => {
              const durationPrice = getPriceForDuration(mins);
              return (
                <TouchableOpacity
                  key={mins}
                  style={styles.timeOptionRow}
                  activeOpacity={0.8}
                  onPress={() => setSelectedDurationMins(mins)}
                >
                  <View style={styles.radioCircle}>
                    {selectedDurationMins === mins && <View style={styles.radioInner} />}
                  </View>
                  <AppText style={styles.timeOptionLabel}>{mins} mins</AppText>
                  {!isOrgUser && (
                    <AppText style={styles.timePriceText}>₹{durationPrice}</AppText>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {sessionType === 'schedule' && (
          <View style={styles.cardSection}>
            <AppText style={styles.sectionTitle}>Consultancy Mode</AppText>
            <View style={styles.radioOptionRow}>
              <TouchableOpacity
                style={[styles.radioOption, !offersOnline && styles.radioOptionDisabled]}
                activeOpacity={offersOnline ? 0.8 : 1}
                disabled={!offersOnline}
                onPress={() => offersOnline && setConsultancyMode('online')}
              >
                <View style={[styles.radioCircle, !offersOnline && styles.radioCircleDisabled]}>
                  {consultancyMode === 'online' && offersOnline && <View style={styles.radioInner} />}
                </View>
                <AppText style={[styles.radioText, !offersOnline && styles.radioTextDisabled]}>
                  Online
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.radioOption, !offersOffline && styles.radioOptionDisabled]}
                activeOpacity={offersOffline ? 0.8 : 1}
                disabled={!offersOffline}
                onPress={() => offersOffline && setConsultancyMode('offline')}
              >
                <View style={[styles.radioCircle, !offersOffline && styles.radioCircleDisabled]}>
                  {consultancyMode === 'offline' && offersOffline && <View style={styles.radioInner} />}
                </View>
                <AppText style={[styles.radioText, !offersOffline && styles.radioTextDisabled]}>
                  Offline
                </AppText>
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
            <View style={isPolicyExpanded ? styles.chevronExpanded : styles.chevronCollapsed}>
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
        {sessionType === 'instant' && isInstantAvailable ? (
          <>
            <View style={styles.priceCol}>
              <AppText style={styles.priceValue}>
                {isOrgUser ? '1 Credit ' : `₹ ${price} `}
                <AppText style={styles.perSessionText}>/session</AppText>
              </AppText>
              <AppText style={styles.consultationLabel}>for {selectedDurationMins} mins consultation</AppText>
            </View>

            <TouchableOpacity
              style={[styles.bookSessionBtn, isLoading && styles.loadingButtonDisabled]}
              activeOpacity={0.85}
              onPress={handleBookSession}
              disabled={isLoading}
            >
              {isLoading ? (
                <View style={styles.loadingBtnRow}>
                  <ActivityIndicator color={theme.colors.white} size="small" style={styles.loadingIndicator} />
                  <AppText style={styles.bookSessionBtnText}>Booking Session...</AppText>
                </View>
              ) : (
                <AppText style={styles.bookSessionBtnText}>Book Session</AppText>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.fullWidthContinueBtn, isLoading && styles.loadingButtonDisabled]}
            activeOpacity={0.85}
            onPress={handleBookSession}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingBtnRow}>
                <ActivityIndicator color={theme.colors.white} size="small" style={styles.loadingIndicator} />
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

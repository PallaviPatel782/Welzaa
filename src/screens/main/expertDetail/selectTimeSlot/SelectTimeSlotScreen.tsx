import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import {
  useExpertSlotCalendarQuery,
  useExpertSlotsQuery,
  useExpertDetailQuery,
  useExpertCategoriesQuery,
} from '../../../../hooks/queries/useExpertQueries';
import {
  useOrgCreditsQuery,
  useCreateOrgScheduleBookingMutation,
} from '../../../../hooks';
import { OrgCreditConfirmModal } from '../../../../components/session';
import useAuthStore from '../../../../store/useAuthStore';
import {
  isOrganizationUser,
  getRemainingOrgCredits,
  buildOrgFinalBookingData,
} from '../../../../utils/orgHelper';
import { resolveCategoryName } from '../../../../utils/categoryHelper';
import { SlotCalendarDay, TimeSlotItem } from '../../../../types/api/expertTypes';
import { handleExpertApiError } from '../../../../utils/expertErrorHelper';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import SunIconSvg from '../../../../assets/icons/sunIcon.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import MoonIconSvg from '../../../../assets/icons/moonIcon.svg';
import CloseIconSvg from '../../../../assets/icons/closeIcon.svg';
import { styles } from './styles';

const parseDurationNumber = (rawDuration: unknown, fallback = 15): number => {
  if (typeof rawDuration === 'number' && !Number.isNaN(rawDuration)) {
    return rawDuration;
  }
  if (typeof rawDuration === 'string') {
    const parsed = parseInt(rawDuration, 10);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return fallback;
};

const getTodayIso = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getTomorrowIso = (): string => {
  const tmr = new Date();
  tmr.setDate(tmr.getDate() + 1);
  const y = tmr.getFullYear();
  const m = String(tmr.getMonth() + 1).padStart(2, '0');
  const d = String(tmr.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDateStripLabel = (isoDate: string): { primary: string; secondary: string } => {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { primary: isoDate, secondary: '' };
  }

  const todayIso = getTodayIso();
  const tomorrowIso = getTomorrowIso();
  const dayNum = parsed.getDate();
  const monthShort = parsed.toLocaleDateString('en-US', { month: 'short' });
  const weekdayShort = parsed.toLocaleDateString('en-US', { weekday: 'short' });

  if (isoDate === todayIso) {
    return { primary: 'Today', secondary: `${dayNum} ${monthShort}` };
  }
  if (isoDate === tomorrowIso) {
    return { primary: 'Tomorrow', secondary: `${dayNum} ${monthShort}` };
  }
  return { primary: weekdayShort, secondary: `${dayNum} ${monthShort}` };
};

const formatReadableDate = (isoDate: string): string => {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

export const SelectTimeSlotScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const storeUser = useAuthStore((s) => s.user);
  const isOrgUser = isOrganizationUser(storeUser);
  const [isCreditModalVisible, setIsCreditModalVisible] = useState(false);

  const orgCreditsQuery = useOrgCreditsQuery(isOrgUser);
  const orgScheduleMutation = useCreateOrgScheduleBookingMutation();
  const categoriesQuery = useExpertCategoriesQuery();
  const remainingCredits = getRemainingOrgCredits(orgCreditsQuery.data?.data, storeUser);

  const initialExpert = route.params?.expert || {};
  const expertId: string = route.params?.expertId || initialExpert?.id || '';
  const sessionType = route.params?.sessionType || 'schedule';
  const consultancyMode = route.params?.consultancyMode || 'online';
  const categoryParam = route.params?.category;
  const subCategoryParam = route.params?.subCategory;
  const categoryIdParam =
    route.params?.categoryId ||
    route.params?.bookingData?.categoryId ||
    (typeof categoryParam === 'object' ? categoryParam?.id || categoryParam?._id : undefined) ||
    (typeof categoryParam === 'string' && /^[0-9a-fA-F]{24}$/.test(categoryParam) ? categoryParam : undefined) ||
    (Array.isArray(initialExpert?.categories) && initialExpert.categories.length > 0
      ? initialExpert.categories[0]?._id || initialExpert.categories[0]?.id
      : undefined);

  const { data: expertDetailRes } = useExpertDetailQuery(expertId, Boolean(expertId));
  const expert = expertDetailRes?.data || initialExpert;

  const availableDurations = useMemo<number[]>(() => {
    const rawList =
      Array.isArray(expert?.durations) && expert.durations.length > 0
        ? expert.durations
        : [15, 30, 45];
    const valid = rawList.filter((d: number) => {
      const p = d === 45 ? expert?.price45Min : d === 30 ? (expert?.price30Min ?? expert?.price15Min) : expert?.price15Min;
      return p !== undefined && p !== null && Number(p) > 0;
    });
    return valid.length > 0 ? valid : [15, 30, 45];
  }, [expert?.durations, expert?.price15Min, expert?.price30Min, expert?.price45Min]);

  const initialDuration = useMemo(() => {
    const requested = parseDurationNumber(route.params?.duration, availableDurations[0] || 15);
    return availableDurations.includes(requested)
      ? requested
      : (availableDurations[0] || 15);
  }, [availableDurations, route.params?.duration]);

  const [selectedDuration, setSelectedDuration] = useState<number>(initialDuration);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotItem | null>(null);
  const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const calendarQuery = useExpertSlotCalendarQuery(
    expertId,
    selectedDuration,
    14,
    Boolean(expertId),
  );

  const calendarDays = useMemo<SlotCalendarDay[]>(() => {
    return calendarQuery.data?.data?.days || [];
  }, [calendarQuery.data]);

  const slotsQuery = useExpertSlotsQuery(
    expertId,
    selectedDate,
    selectedDuration,
    Boolean(expertId && selectedDate),
  );

  const refetchCalendar = calendarQuery.refetch;
  const refetchSlots = slotsQuery.refetch;

  useFocusEffect(
    useCallback(() => {
      if (expertId) {
        refetchCalendar();
        if (selectedDate) {
          refetchSlots();
        }
      }
    }, [expertId, refetchCalendar, refetchSlots, selectedDate]),
  );

  useEffect(() => {
    if (calendarQuery.error) {
      handleExpertApiError(calendarQuery.error, navigation);
    }
  }, [calendarQuery.error, navigation]);

  useEffect(() => {
    if (slotsQuery.error) {
      handleExpertApiError(slotsQuery.error, navigation);
    }
  }, [navigation, slotsQuery.error]);

  useEffect(() => {
    if (calendarDays.length === 0) {
      return;
    }
    const currentDay = calendarDays.find((d) => d.date === selectedDate);
    if (!currentDay || !currentDay.hasSlots || currentDay.isOff) {
      const firstAvailable = calendarDays.find((d) => d.hasSlots && !d.isOff);
      setSelectedDate(firstAvailable ? firstAvailable.date : calendarDays[0].date);
      setSelectedSlot(null);
    }
  }, [calendarDays, selectedDate]);

  const slotsData = slotsQuery.data?.data;

  useEffect(() => {
    if (!selectedSlot || !slotsData) {
      return;
    }
    const allSlots = [
      ...(slotsData.morning || []),
      ...(slotsData.afternoon || []),
      ...(slotsData.evening || []),
    ];
    if (!allSlots.some((s) => s.slotId === selectedSlot.slotId)) {
      setSelectedSlot(null);
    }
  }, [selectedSlot, slotsData]);

  const handleSelectDuration = (mins: number) => {
    if (mins === selectedDuration) {
      return;
    }
    setSelectedDuration(mins);
    setSelectedSlot(null);
  };

  const handleSelectDate = (day: SlotCalendarDay) => {
    if (!day.hasSlots || day.isOff) {
      return;
    }
    setSelectedDate(day.date);
    setSelectedSlot(null);
    setIsCalendarModalVisible(false);
  };

  const getFallbackPrice = useCallback(
    (mins: number): number => {
      if (mins === 15) {
        return Number(expert?.price15Min ?? expert?.price ?? 0);
      }
      if (mins === 45) {
        return Number(expert?.price45Min ?? expert?.price ?? 0);
      }
      return Number(expert?.price ?? 0);
    },
    [expert?.price, expert?.price15Min, expert?.price45Min],
  );

  const sessionPrice =
    slotsData?.price ??
    calendarQuery.data?.data?.price ??
    getFallbackPrice(selectedDuration);

  const fastestSlotId = slotsData?.fastest?.slotId;

  const renderSlotSection = (
    title: string,
    slots: TimeSlotItem[],
    icon: React.ReactNode,
    isFirst = false,
  ) => {
    if (!slots || slots.length === 0) {
      return null;
    }

    return (
      <View style={isFirst ? styles.slotPeriodFirstBlock : styles.slotPeriodBlock}>
        <View style={styles.periodHeaderRow}>
          {icon}
          <AppText style={styles.periodTitle}>
            {title} ({slots.length})
          </AppText>
        </View>

        <View style={styles.slotsGrid}>
          {slots.map((slot) => {
            const isSelected = selectedSlot?.slotId === slot.slotId;
            const isFastest = Boolean(fastestSlotId && slot.slotId === fastestSlotId);
            return (
              <TouchableOpacity
                key={slot.slotId}
                style={[styles.slotPill, isSelected && styles.slotPillSelected]}
                activeOpacity={0.8}
                onPress={() => setSelectedSlot(slot)}
              >
                <AppText
                  style={[styles.slotPillText, isSelected && styles.slotPillTextSelected]}
                >
                  {slot.startTime} - {slot.endTime}
                </AppText>
                {isFastest && (
                  <View style={styles.fastestTag}>
                    <AppText style={styles.fastestTagText}>EARLIEST</AppText>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const handleContinue = () => {
    if (!selectedDate || !selectedSlot) {
      return;
    }

    if (isOrgUser) {
      setIsCreditModalVisible(true);
      return;
    }

    const resolvedCid =
      categoryIdParam ||
      (Array.isArray(expert?.categories) && expert.categories.length > 0
        ? expert.categories[0]?._id || expert.categories[0]?.id
        : undefined);

    const bookingData = {
      expertId,
      expert,
      slotId: selectedSlot.slotId,
      date: selectedDate,
      displayDate: formatReadableDate(selectedDate),
      duration: `${selectedDuration} mins`,
      durationMinutes: selectedDuration,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      time: `${selectedSlot.startTime} - ${selectedSlot.endTime}`,
      amount: sessionPrice,
      sessionType,
      consultancyMode,
      category: categoryParam || expert?.categoryTag,
      categoryId: resolvedCid,
      subCategory: subCategoryParam,
      mode:
        consultancyMode === 'offline'
          ? 'In-Person Session'
          : 'Scheduled Video/Audio Session',
    };

    navigation.navigate('ApplyCoupon', {
      expertId,
      expert,
      bookingData,
    });
  };

  const handleConfirmOrgScheduleBooking = async () => {
    if (!selectedDate || !selectedSlot || !expertId) {
      return;
    }

    const resolvedCid =
      categoryIdParam ||
      (Array.isArray(expert?.categories) && expert.categories.length > 0
        ? expert.categories[0]?._id || expert.categories[0]?.id
        : undefined);

    const categoryLabel =
      resolveCategoryName(
        categoryParam || expert?.categoryTag,
        expert,
        categoriesQuery.data?.data,
      ) || 'Individual Counselling';

    try {
      const res = await orgScheduleMutation.mutateAsync({
        expertId,
        date: selectedDate,
        slotId: selectedSlot.slotId,
        duration: selectedDuration,
        mode: consultancyMode === 'offline' ? 'offline' : 'online',
        channel: consultancyMode === 'offline' ? 'in_person' : 'video',
        categoryName: categoryLabel,
      });

      const baseBookingData = {
        expertId,
        expert,
        slotId: selectedSlot.slotId,
        date: selectedDate,
        displayDate: formatReadableDate(selectedDate),
        duration: `${selectedDuration} mins`,
        durationMinutes: selectedDuration,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        time: `${selectedSlot.startTime} - ${selectedSlot.endTime}`,
        amount: 0,
        sessionType,
        consultancyMode,
        channel: consultancyMode === 'offline' ? 'in_person' : 'video',
        category: categoryLabel,
        categoryName: categoryLabel,
        categoryId: resolvedCid,
        subCategory: subCategoryParam,
        mode:
          consultancyMode === 'offline'
            ? 'In-Person Session'
            : 'Scheduled Video/Audio Session',
      };

      const finalBookingData = buildOrgFinalBookingData({
        bookingData: baseBookingData,
        serverData: res?.data,
        expert,
        resolvedCategoryId: resolvedCid,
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

  const canContinue = Boolean(selectedDate && selectedSlot);
  const morningSlots = slotsData?.morning || [];
  const afternoonSlots = slotsData?.afternoon || [];
  const eveningSlots = slotsData?.evening || [];
  const hasAnySlots =
    morningSlots.length > 0 || afternoonSlots.length > 0 || eveningSlots.length > 0;

  return (
    <ScreenWrapper backgroundColor={theme.colors.bgLight} edges={['top', 'left', 'right', 'bottom']}>
      <AppHeader
        title="Select Date & Time"
        onBackPress={() => navigation.goBack()}
        backgroundColor="transparent"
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
                await Promise.all([
                  calendarQuery.refetch(),
                  slotsQuery.refetch(),
                ]);
              } finally {
                setIsManualRefreshing(false);
              }
            }}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <View style={styles.cardSection}>
          <AppText style={styles.sectionTitle}>Session Duration</AppText>
          <View style={styles.radioOptionRow}>
            {availableDurations.map((mins) => {
              const isSelected = selectedDuration === mins;
              const priceHint = getFallbackPrice(mins);
              return (
                <TouchableOpacity
                  key={mins}
                  style={styles.radioOption}
                  activeOpacity={0.8}
                  onPress={() => handleSelectDuration(mins)}
                >
                  <View style={styles.radioCircle}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                  <View>
                    <AppText style={styles.radioText}>{mins} mins</AppText>
                    {!isOrgUser && priceHint > 0 && (
                      <AppText style={styles.durationPriceHint}>₹{priceHint}</AppText>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <AppText style={styles.sectionTitleNoMargin}>Select Date</AppText>
            {calendarDays.length > 0 && (
              <TouchableOpacity
                style={styles.calendarTriggerBtn}
                activeOpacity={0.8}
                onPress={() => setIsCalendarModalVisible(true)}
              >
                <CalendarIconSvg width={14} height={14} color={theme.colors.purple} />
                <AppText style={styles.calendarTriggerText}>14 Days</AppText>
              </TouchableOpacity>
            )}
          </View>

          {calendarQuery.isLoading ? (
            <View style={styles.stateContainer}>
              <ActivityIndicator size="small" color={theme.colors.purple} />
              <AppText style={styles.stateText}>Loading available dates...</AppText>
            </View>
          ) : calendarQuery.isError ? (
            <View style={styles.stateContainer}>
              <AppText style={styles.errorText}>
                Unable to load slot calendar right now.
              </AppText>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={() => calendarQuery.refetch()}
              >
                <AppText style={styles.retryBtnText}>Retry</AppText>
              </TouchableOpacity>
            </View>
          ) : calendarDays.length === 0 ? (
            <View style={styles.stateContainer}>
              <AppText style={styles.stateText}>No calendar dates available.</AppText>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateStripContent}
            >
              {calendarDays.map((day) => {
                const isDisabled = !day.hasSlots || day.isOff;
                const isSelected = selectedDate === day.date && !isDisabled;
                const { primary, secondary } = formatDateStripLabel(day.date);

                return (
                  <TouchableOpacity
                    key={day.date}
                    style={[
                      styles.dateCard,
                      isSelected && styles.dateCardSelected,
                      isDisabled && styles.dateCardDisabled,
                    ]}
                    activeOpacity={isDisabled ? 1 : 0.8}
                    disabled={isDisabled}
                    onPress={() => handleSelectDate(day)}
                  >
                    <AppText
                      style={[
                        styles.datePrimaryText,
                        isSelected && styles.dateTextSelected,
                      ]}
                    >
                      {primary}
                    </AppText>
                    <AppText
                      style={[
                        styles.dateSecondaryText,
                        isSelected && styles.dateTextSelected,
                      ]}
                    >
                      {secondary}
                    </AppText>
                    {day.isOff ? (
                      <AppText style={styles.dateOffText}>Off</AppText>
                    ) : !day.hasSlots || day.slotCount === 0 ? (
                      <AppText style={styles.dateNoSlotsText}>No slots</AppText>
                    ) : (
                      <AppText style={styles.dateSlotsText}>
                        {day.slotCount} {day.slotCount === 1 ? 'Slot' : 'Slots'}
                      </AppText>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        <View style={styles.cardSection}>
          <AppText style={styles.sectionTitle}>Available Slots</AppText>

          {slotsQuery.isLoading || (slotsQuery.isFetching && !slotsData) ? (
            <View style={styles.stateContainer}>
              <ActivityIndicator size="small" color={theme.colors.purple} />
              <AppText style={styles.stateText}>Fetching available time slots...</AppText>
            </View>
          ) : slotsQuery.isError ? (
            <View style={styles.stateContainer}>
              <AppText style={styles.errorText}>
                Unable to load slots for this date.
              </AppText>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={() => slotsQuery.refetch()}
              >
                <AppText style={styles.retryBtnText}>Retry</AppText>
              </TouchableOpacity>
            </View>
          ) : slotsData?.isOff ? (
            <View style={styles.stateContainer}>
              <AppText style={styles.stateText}>
                Expert is off on this date. Please select another day.
              </AppText>
            </View>
          ) : !selectedDate || !hasAnySlots ? (
            <View style={styles.stateContainer}>
              <AppText style={styles.stateText}>
                No available slots on this date for a {selectedDuration} min session.
              </AppText>
            </View>
          ) : (
            <>
              {renderSlotSection(
                'Morning',
                morningSlots,
                <SunIconSvg width={16} height={16} color={theme.colors.goldStar} />,
                true,
              )}
              {renderSlotSection(
                'Afternoon',
                afternoonSlots,
                <ClockIconSvg width={16} height={16} color={theme.colors.violetAccent} />,
                morningSlots.length === 0,
              )}
              {renderSlotSection(
                'Evening',
                eveningSlots,
                <MoonIconSvg width={16} height={16} color={theme.colors.infoBlue} />,
                morningSlots.length === 0 && afternoonSlots.length === 0,
              )}
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomFooter}>
        <View style={styles.footerInfoCol}>
          <AppText style={styles.footerPriceText}>
            {isOrgUser ? '1 Credit' : `₹ ${sessionPrice}`}
          </AppText>
          <AppText style={styles.footerSubText} numberOfLines={1}>
            {selectedSlot
              ? `${formatReadableDate(selectedDate)} • ${selectedSlot.startTime}`
              : `${selectedDuration} mins session`}
          </AppText>
        </View>

        <TouchableOpacity
          style={[styles.continueBtn, !canContinue && styles.continueBtnDisabled]}
          activeOpacity={0.85}
          disabled={!canContinue}
          onPress={handleContinue}
        >
          <AppText style={styles.continueBtnText}>CONTINUE</AppText>
        </TouchableOpacity>
      </View>

      <Modal
        visible={isCalendarModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCalendarModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.calendarModalCard}>
            <View style={styles.calendarModalHeader}>
              <AppText style={styles.calendarModalTitle}>Select Date</AppText>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsCalendarModalVisible(false)}
              >
                <CloseIconSvg width={20} height={20} color={theme.colors.navy} />
              </TouchableOpacity>
            </View>

            <View style={styles.calendarGrid}>
              {calendarDays.map((day) => {
                const isDisabled = !day.hasSlots || day.isOff;
                const isSelected = selectedDate === day.date && !isDisabled;
                const { primary, secondary } = formatDateStripLabel(day.date);

                return (
                  <TouchableOpacity
                    key={day.date}
                    style={[
                      styles.calendarDateCell,
                      isSelected && styles.calendarDateCellSelected,
                      isDisabled && styles.calendarDateCellDisabled,
                    ]}
                    activeOpacity={isDisabled ? 1 : 0.8}
                    disabled={isDisabled}
                    onPress={() => handleSelectDate(day)}
                  >
                    <AppText
                      style={[
                        styles.calendarDateCellDay,
                        isSelected && styles.dateTextSelected,
                      ]}
                    >
                      {secondary || primary}
                    </AppText>
                    <AppText style={styles.calendarDateCellSub}>
                      {day.isOff
                        ? 'Off'
                        : !day.hasSlots
                        ? 'No slots'
                        : `${day.slotCount} slots`}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      <OrgCreditConfirmModal
        visible={isCreditModalVisible}
        creditsRequired={1}
        remainingCredits={remainingCredits}
        isLoadingBalance={isOrgUser && orgCreditsQuery.isLoading}
        isSubmitting={orgScheduleMutation.isPending}
        onClose={() => setIsCreditModalVisible(false)}
        onConfirm={handleConfirmOrgScheduleBooking}
      />
    </ScreenWrapper>
  );
};

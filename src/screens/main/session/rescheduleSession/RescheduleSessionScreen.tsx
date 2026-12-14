import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import ChevronDownSvg from '../../../../assets/icons/chevronDown.svg';
import ShieldCheckIconSvg from '../../../../assets/icons/shieldCheckIcon.svg';
import SunIconSvg from '../../../../assets/icons/sunIcon.svg';
import MoonIconSvg from '../../../../assets/icons/moonIcon.svg';
import EditIconSvg from '../../../../assets/icons/Edit.svg';
import {
  DoctorSummaryCard,
  RescheduleNotAllowedModal,
  FutureDatePickerModal,
} from '../../../../components/session';
import {
  useExpertSlotsQuery,
  useRescheduleBookingMutation,
  useExpertDetailQuery,
} from '../../../../hooks';
import { showApiToast, getErrorMessage } from '../../../../utils/error';
import { styles } from './styles';

const formatDateIso = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const RescheduleSessionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const isEligible = route.params?.isEligible !== undefined ? route.params.isEligible : true;
  const session = route.params?.session || {
    doctorName: 'Expert',
    specialty: '',
  };

  const sessionId: string =
    session.id ||
    session._id ||
    session.bookingId ||
    '';

  const expertId: string =
    session.expertId ||
    session.expert?.id ||
    session.expert?._id ||
    '';

  const { data: expertDetailRes, refetch: refetchExpertDetail } = useExpertDetailQuery(expertId, Boolean(expertId));
  const expertDetail = expertDetailRes?.data;

  const initialDuration = useMemo<number>(() => {
    const raw = session?.durationMinutes ?? session?.duration;
    if (typeof raw === 'number' && !isNaN(raw)) return raw;
    if (typeof raw === 'string') {
      const parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 45;
  }, [session?.duration, session?.durationMinutes]);

  const availableDurations = useMemo<number[]>(() => {
    if (Array.isArray(session?.expert?.durations) && session.expert.durations.length > 0) {
      return session.expert.durations;
    }
    if (Array.isArray(expertDetail?.durations) && expertDetail.durations.length > 0) {
      return expertDetail.durations;
    }
    return [initialDuration];
  }, [session?.expert?.durations, expertDetail?.durations, initialDuration]);

  const [selectedDuration, setSelectedDuration] = useState<number>(initialDuration);

  useEffect(() => {
    if (availableDurations.includes(initialDuration)) {
      setSelectedDuration(initialDuration);
    } else if (availableDurations.length > 0) {
      setSelectedDuration(availableDurations[0]);
    }
  }, [availableDurations, initialDuration]);

  const [showNotAllowedModal, setShowNotAllowedModal] = useState(!isEligible);
  const [isPolicyExpanded, setIsPolicyExpanded] = useState(true);

  const sevenDays = useMemo(() => {
    const list: Array<{ date: Date; dateIso: string; dayName: string; dateNum: string }> = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      list.push({
        date: d,
        dateIso: formatDateIso(d),
        dayName: i === 0 ? 'TODAY' : i === 1 ? 'TMRW' : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
        dateNum: String(d.getDate()),
      });
    }
    return list;
  }, []);

  const [selectedDate, setSelectedDate] = useState<Date>(sevenDays[0].date);
  const selectedDateIso = useMemo(() => formatDateIso(selectedDate), [selectedDate]);

  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const { data: slotsResponse, isLoading: isSlotsLoading, refetch: refetchSlots } = useExpertSlotsQuery(
    expertId,
    selectedDateIso,
    selectedDuration,
    Boolean(expertId && selectedDateIso),
  );

  const slotsData = slotsResponse?.data;
  const morningSlots = useMemo(() => slotsData?.morning || [], [slotsData?.morning]);
  const afternoonSlots = useMemo(() => slotsData?.afternoon || [], [slotsData?.afternoon]);
  const eveningSlots = useMemo(() => slotsData?.evening || [], [slotsData?.evening]);
  const totalSlotsCount = morningSlots.length + afternoonSlots.length + eveningSlots.length;

  useEffect(() => {
    if (slotsData?.fastest) {
      setSelectedSlotId(slotsData.fastest.slotId);
      setSelectedTimeSlot(slotsData.fastest.startTime);
    } else if (morningSlots.length > 0) {
      setSelectedSlotId(morningSlots[0].slotId);
      setSelectedTimeSlot(morningSlots[0].startTime);
    }
  }, [slotsData, morningSlots]);

  const rescheduleMutation = useRescheduleBookingMutation();

  const handleConfirmReschedule = async () => {
    if (!isEligible) {
      setShowNotAllowedModal(true);
      return;
    }

    if (!selectedSlotId) {
      showApiToast('error', 'Please select an available time slot.');
      return;
    }

    setIsLoading(true);

    try {
      await rescheduleMutation.mutateAsync({
        id: sessionId,
        payload: {
          date: selectedDateIso,
          slotId: selectedSlotId,
        },
      });

      setIsLoading(false);
      showApiToast('success', 'Session rescheduled successfully!');
      navigation.goBack();
    } catch (err: any) {
      setIsLoading(false);
      showApiToast('error', getErrorMessage(err, 'Failed to reschedule session.'));
    }
  };

  const monthYearTitle = selectedDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <ScreenWrapper backgroundColor={theme.colors.bgLight} edges={['top', 'left', 'right', 'bottom']}>
      <AppHeader
        title="Reschedule Session"
        onBackPress={() => navigation.goBack()}
        backgroundColor={theme.colors.bgLight}
      />

      <View style={styles.mainContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isManualRefreshing}
              onRefresh={async () => {
                setIsManualRefreshing(true);
                try {
                  await Promise.all([refetchSlots(), refetchExpertDetail()]);
                } finally {
                  setIsManualRefreshing(false);
                }
              }}
              colors={[theme.colors.purple]}
              tintColor={theme.colors.purple}
            />
          }
        >
          <AppText style={styles.headingTitle}>
            Choose a new date and time for session
          </AppText>

          <View style={styles.noticeBox}>
            <EditIconSvg width={16} height={16} color={theme.colors.dark} style={styles.noticeIcon} />
            <AppText style={styles.noticeText}>
              Your session will be rescheduled to the selected date and time slot. Rescheduling is allowed once within 7 days.
            </AppText>
          </View>

          <View style={styles.expertCard}>
            <DoctorSummaryCard
              doctorName={session.expert?.name || session.doctorName || 'Expert'}
              specialty={session.expert?.professionalTitle || session.specialty || ''}
              profileImage={session.expert?.profileImage || session.profileImage || null}
              AvatarComponent={session.AvatarComponent}
            />
          </View>

          <View style={styles.accordionCard}>
            <TouchableOpacity
              style={styles.accordionHeader}
              activeOpacity={0.8}
              onPress={() => setIsPolicyExpanded(!isPolicyExpanded)}
            >
              <AppText style={styles.accordionTitle}>Session Guidelines and Policies</AppText>
              <ChevronDownSvg
                width={16}
                height={16}
                color={theme.colors.dark}
                style={{ transform: [{ rotate: isPolicyExpanded ? '180deg' : '0deg' }] }}
              />
            </TouchableOpacity>

            {isPolicyExpanded && (
              <View style={styles.accordionContent}>
                <AppText style={styles.policySubtitle}>Rescheduled Policy:</AppText>
                <AppText style={styles.policyBody}>
                  • Sessions can be rescheduled at least 4 hours prior to scheduled timing. Rescheduling is allowed once per booking within 7 days.
                </AppText>

                <View style={styles.policyBadgesRow}>
                  <View style={styles.policyPill}>
                    <AppText style={styles.policyPillText}>Free Reschedule (up to 4h)</AppText>
                  </View>

                  <View style={styles.securePill}>
                    <ShieldCheckIconSvg width={14} height={14} color={theme.colors.purple} />
                    <AppText style={styles.securePillText}>100% Confidential & Encrypted</AppText>
                  </View>
                </View>
              </View>
            )}
          </View>

          <View style={styles.durationCard}>
            <AppText style={styles.cardLabel}>Session Duration</AppText>
            <View style={styles.radioOptionRow}>
              {availableDurations.map((mins) => {
                const isSelected = selectedDuration === mins;
                return (
                  <TouchableOpacity
                    key={mins}
                    style={styles.radioOption}
                    activeOpacity={0.8}
                    onPress={() => {
                      setSelectedDuration(mins);
                      setSelectedSlotId('');
                      setSelectedTimeSlot('');
                    }}
                  >
                    <View style={styles.radioCircle}>
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <AppText style={styles.radioText}>{mins} mins</AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.dateCard}>
            <View style={styles.dateHeaderRow}>
              <AppText style={styles.cardLabel}>Select Date</AppText>
              <TouchableOpacity
                style={styles.dateHeaderRow}
                activeOpacity={0.7}
                onPress={() => setShowCalendarModal(true)}
              >
                <AppText style={styles.monthTitle}>{monthYearTitle}</AppText>
                <View style={styles.calendarIconBtn}>
                  <CalendarIconSvg width={16} height={16} color={theme.colors.purple} />
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.datePillsRow}>
              {sevenDays.map((pill, idx) => {
                const active = pill.dateIso === selectedDateIso;
                const isLong = pill.dayName.length > 3;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.datePill, active && styles.selectedDatePill]}
                    activeOpacity={0.8}
                    onPress={() => setSelectedDate(pill.date)}
                  >
                    <AppText
                      style={[
                        styles.dayText,
                        isLong && styles.dayTextCompact,
                        active && styles.selectedDayText,
                      ]}
                      numberOfLines={1}
                    >
                      {pill.dayName}
                    </AppText>
                    <AppText
                      style={[styles.dateNumText, active && styles.selectedDateNumText]}
                      numberOfLines={1}
                    >
                      {pill.dateNum}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.timeSlotCard}>
            <View style={styles.timeSlotHeaderRow}>
              <AppText style={styles.cardLabel}>Available Time Slot</AppText>
              <View style={styles.openSlotsBadge}>
                <ClockIconSvg width={12} height={12} color={theme.colors.purple} />
                <AppText style={styles.openSlotsText}>
                  {isSlotsLoading ? 'Checking...' : `${totalSlotsCount} slots open`}
                </AppText>
              </View>
            </View>

            <AppText style={styles.timeSubtext}>All times shown in IST (GMT+5:30)</AppText>

            {isSlotsLoading ? (
              <ActivityIndicator size="small" color={theme.colors.purple} style={styles.slotsLoader} />
            ) : totalSlotsCount === 0 ? (
              <AppText style={styles.emptySlotsText}>
                No slots available on this date. Please choose another date.
              </AppText>
            ) : (
              <>
                {morningSlots.length > 0 && (
                  <View style={styles.periodSection}>
                    <View style={styles.periodHeader}>
                      <SunIconSvg width={14} height={14} color={theme.colors.goldStar} />
                      <AppText style={styles.periodTitle}>Morning</AppText>
                    </View>
                    <View style={styles.slotsGrid}>
                      {morningSlots.map((slot) => {
                        const isSelected = selectedSlotId === slot.slotId;
                        return (
                          <TouchableOpacity
                            key={slot.slotId}
                            style={[styles.timeSlotBtn, isSelected && styles.selectedTimeSlotBtn]}
                            activeOpacity={0.8}
                            onPress={() => {
                              setSelectedSlotId(slot.slotId);
                              setSelectedTimeSlot(slot.startTime);
                            }}
                          >
                            <AppText style={[styles.timeSlotText, isSelected && styles.selectedTimeSlotText]}>
                              {slot.startTime}
                            </AppText>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                {afternoonSlots.length > 0 && (
                  <View style={styles.periodSection}>
                    <View style={styles.periodHeader}>
                      <SunIconSvg width={14} height={14} color={theme.colors.goldStar} />
                      <AppText style={styles.periodTitle}>Afternoon</AppText>
                    </View>
                    <View style={styles.slotsGrid}>
                      {afternoonSlots.map((slot) => {
                        const isSelected = selectedSlotId === slot.slotId;
                        return (
                          <TouchableOpacity
                            key={slot.slotId}
                            style={[styles.timeSlotBtn, isSelected && styles.selectedTimeSlotBtn]}
                            activeOpacity={0.8}
                            onPress={() => {
                              setSelectedSlotId(slot.slotId);
                              setSelectedTimeSlot(slot.startTime);
                            }}
                          >
                            <AppText style={[styles.timeSlotText, isSelected && styles.selectedTimeSlotText]}>
                              {slot.startTime}
                            </AppText>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                {eveningSlots.length > 0 && (
                  <View style={styles.periodSection}>
                    <View style={styles.periodHeader}>
                      <MoonIconSvg width={14} height={14} color={theme.colors.purple} />
                      <AppText style={styles.periodTitle}>Evening</AppText>
                    </View>
                    <View style={styles.slotsGrid}>
                      {eveningSlots.map((slot) => {
                        const isSelected = selectedSlotId === slot.slotId;
                        return (
                          <TouchableOpacity
                            key={slot.slotId}
                            style={[styles.timeSlotBtn, isSelected && styles.selectedTimeSlotBtn]}
                            activeOpacity={0.8}
                            onPress={() => {
                              setSelectedSlotId(slot.slotId);
                              setSelectedTimeSlot(slot.startTime);
                            }}
                          >
                            <AppText style={[styles.timeSlotText, isSelected && styles.selectedTimeSlotText]}>
                              {slot.startTime}
                            </AppText>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.confirmBtn, (isLoading || !selectedSlotId) && styles.confirmBtnDisabled]}
            activeOpacity={0.85}
            onPress={handleConfirmReschedule}
            disabled={isLoading || !selectedSlotId}
          >
            {isLoading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={theme.colors.white} size="small" style={styles.loadingIndicator} />
                <AppText style={styles.confirmBtnText}>Rescheduling...</AppText>
              </View>
            ) : (
              <>
                <CalendarIconSvg width={18} height={18} color={theme.colors.white} stroke={theme.colors.white} />
                <AppText style={styles.confirmBtnText}>
                  {selectedTimeSlot ? `RESCHEDULE TO ${selectedTimeSlot}` : 'CONFIRM RESCHEDULE'}
                </AppText>
              </>
            )}
          </TouchableOpacity>
        </View>

        <FutureDatePickerModal
          visible={showCalendarModal}
          onClose={() => setShowCalendarModal(false)}
          selectedDate={selectedDate}
          onDateSelect={(date) => setSelectedDate(date)}
        />

        <RescheduleNotAllowedModal
          visible={showNotAllowedModal}
          onClose={() => {
            setShowNotAllowedModal(false);
            navigation.goBack();
          }}
          session={session}
          message={session?.rescheduleMessage}
        />
      </View>
    </ScreenWrapper>
  );
};

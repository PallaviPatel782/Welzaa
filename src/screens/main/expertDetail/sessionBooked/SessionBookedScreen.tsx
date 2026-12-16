import React, { useEffect, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  BackHandler,
  Image,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText, ExpertAvatar } from '../../../../components/common';
import { theme } from '../../../../config/theme';
import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import VideoIconSvg from '../../../../assets/icons/videoIcon.svg';
import BanknoteIconSvg from '../../../../assets/icons/banknoteIcon.svg';
import IdCardIconSvg from '../../../../assets/icons/idCardIcon.svg';
import EditIconSvg from '../../../../assets/icons/Edit.svg';
import { styles } from './styles';
import { addSessionToCalendar } from '../../../../utils/calendarHelper';

export const SessionBookedScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const expert = route.params?.expert || {
    name: '',
    categoryTag: '',
  };
  const bookingData = route.params?.bookingData || {};
  const isQuestionnaireCompleted = route.params?.isQuestionnaireCompleted || false;

  const AvatarComponent = expert.AvatarSvg || null;

  const handleGoToHome = useCallback(() => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  }, [navigation]);

  useEffect(() => {
    const onBackPress = () => {
      handleGoToHome();
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [handleGoToHome]);

  const handleLetExpertKnow = () => {
    navigation.navigate('GetToKnowYou', {
      expert,
      bookingData,
      categoryId: bookingData?.categoryId || route.params?.categoryId,
      isQuestionnaireCompleted,
      isViewMode: isQuestionnaireCompleted,
    });
  };

  const displayAmountPaid = useMemo(() => {
    const isOrgCredit =
      bookingData?.isOrgCreditBooking ||
      bookingData?.paymentMethod === 'org_credits' ||
      Number(bookingData?.creditsUsed ?? 0) > 0;
    if (isOrgCredit) {
      return `${Number(bookingData?.creditsUsed ?? 1)} Credit`;
    }
    const amt = bookingData?.amountPaid ?? bookingData?.amount;
    if (typeof amt === 'object' && amt !== null) {
      const val = amt.finalAmount ?? amt.paid ?? amt.original;
      if (val === undefined || val === null) return '';
      const numVal = Number(val);
      return Number.isFinite(numVal)
        ? Number.isInteger(numVal)
          ? String(numVal)
          : numVal.toFixed(2)
        : String(val);
    }
    return amt !== undefined && amt !== null ? String(amt) : '';
  }, [
    bookingData?.amount,
    bookingData?.amountPaid,
    bookingData?.creditsUsed,
    bookingData?.isOrgCreditBooking,
    bookingData?.paymentMethod,
  ]);

  const displayDuration = useMemo(() => {
    const dur = bookingData?.durationMinutes ?? bookingData?.duration;
    if (typeof dur === 'object' && dur !== null) {
      return `${dur.minutes || dur.duration || ''} Minutes`;
    }
    if (typeof dur === 'number') {
      return `${dur} Minutes`;
    }
    return String(dur || '');
  }, [bookingData?.duration, bookingData?.durationMinutes]);

  const displayDate = useMemo(() => {
    const d = bookingData?.date;
    if (typeof d === 'object' && d !== null) {
      return String(d.formatted || d.date || '');
    }
    return String(d || '');
  }, [bookingData?.date]);

  const displayTime = useMemo(() => {
    const t = bookingData?.time || bookingData?.startTime;
    if (typeof t === 'object' && t !== null) {
      return String(t.formatted || t.time || t.startTime || '');
    }
    return String(t || '');
  }, [bookingData?.time, bookingData?.startTime]);

  const handleAddToCalendar = () => {
    const rawDur = Number(
      typeof bookingData?.durationMinutes === 'number'
        ? bookingData.durationMinutes
        : String(bookingData?.duration || '').replace(/[^0-9]/g, ''),
    );
    const rawDate =
      typeof bookingData?.date === 'object' && bookingData?.date !== null
        ? bookingData.date.date || bookingData.date.formatted
        : bookingData?.date;
    const rawStartTime =
      typeof bookingData?.time === 'object' && bookingData?.time !== null
        ? bookingData.time.startTime || bookingData.time.time || bookingData.time.formatted
        : bookingData?.startTime || bookingData?.time;

    addSessionToCalendar({
      expertName: expert?.name,
      category: expert?.categoryTag || expert?.professionalTitle || bookingData?.category,
      date: rawDate ? String(rawDate) : undefined,
      startTime: rawStartTime ? String(rawStartTime) : undefined,
      scheduledAt: bookingData?.scheduledAt,
      durationMinutes: rawDur > 0 ? rawDur : 15,
      mode: bookingData?.mode || 'Online Session',
      bookingId:
        bookingData?.bookingCode ||
        bookingData?.code ||
        bookingData?.bookingId ||
        bookingData?.id,
    });
  };

  return (
    <ScreenWrapper
      backgroundColor={theme.colors.white}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <AppHeader
        title=""
        onBackPress={handleGoToHome}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.illustrationWrapper}>
          <Image
            source={require('../../../../assets/illustrations/sessionbooked.webp')}
            style={{ width: 160, height: 140 }}
            resizeMode="contain"
          />
        </View>

        <AppText style={styles.mainTitle}>Your Session is Booked!</AppText>
        <AppText style={styles.mainSubtitle}>
          Your Expert session has been successfully scheduled.
        </AppText>

        <View style={styles.detailsCard}>
          <View style={styles.doctorHeaderRow}>
            <View style={styles.doctorAvatarWrapper}>
              <ExpertAvatar
                uri={expert.profileImage}
                name={expert.name}
                AvatarComponent={AvatarComponent}
                width={52}
                height={52}
                borderRadius={26}
              />
              <View style={styles.onlineDot} />
            </View>

            <View style={styles.doctorMeta}>
              <AppText style={styles.doctorLabel}>Expert Session</AppText>
              <AppText style={styles.doctorName}>{expert.name || 'Expert'}</AppText>
              {expert.categoryTag || expert.professionalTitle ? (
                <AppText style={styles.doctorCategory}>{expert.categoryTag || expert.professionalTitle}</AppText>
              ) : null}
            </View>

            <View style={styles.successBadge}>
              <AppText style={styles.successBadgeText}>Successful</AppText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.metaList}>
            <View style={styles.metaRow}>
              <View style={styles.metaLabelRow}>
                <CalendarIconSvg width={15} height={15} color={theme.colors.darkText} />
                <AppText style={styles.metaLabel}>Date & Time</AppText>
              </View>
              <AppText style={[styles.metaValue, { textAlign: 'right' }]}>
                {displayDate}{'\n'}
                <AppText style={styles.metaTimeSubValue}>
                  {displayTime}
                </AppText>
              </AppText>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaLabelRow}>
                <ClockIconSvg width={15} height={15} color={theme.colors.darkText} />
                <AppText style={styles.metaLabel}>Duration</AppText>
              </View>
              <AppText style={styles.metaValue}>{displayDuration}</AppText>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaLabelRow}>
                <VideoIconSvg width={15} height={15} color={theme.colors.darkText} />
                <AppText style={styles.metaLabel}>Mode</AppText>
              </View>
              <AppText style={styles.metaValue}>Online Session</AppText>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaLabelRow}>
                <BanknoteIconSvg width={15} height={15} color={theme.colors.darkText} />
                <AppText style={styles.metaLabel}>Amount Paid</AppText>
              </View>
              <AppText style={styles.metaValue}>
                {String(displayAmountPaid).toLowerCase().includes('credit')
                  ? displayAmountPaid
                  : `₹${displayAmountPaid}`}
              </AppText>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaLabelRow}>
                <IdCardIconSvg width={15} height={15} color={theme.colors.darkText} />
                <AppText style={styles.metaLabel}>Booking ID</AppText>
              </View>
              <AppText style={styles.metaValue}>
                {bookingData.bookingCode ||
                  bookingData.code ||
                  bookingData.booking_code ||
                  (bookingData.bookingId && !/^[0-9a-fA-F]{24}$/.test(bookingData.bookingId) ? bookingData.bookingId : '') ||
                  `WZ${String(bookingData.bookingId || bookingData.id || bookingData._id || '1012').slice(-4).toUpperCase()}`}
              </AppText>
            </View>
          </View>

          <View style={styles.yellowNoteBox}>
            <View style={styles.noteIconWrapper}>
              <EditIconSvg width={14} height={14} color={theme.colors.amberNoteText} />
            </View>
            <AppText style={styles.yellowNoteText}>
              Amount has been deducted from your wallet/selected payment method.
            </AppText>
          </View>
        </View>

        <TouchableOpacity
          style={styles.letExpertKnowBtn}
          activeOpacity={0.85}
          onPress={handleLetExpertKnow}
        >
          <AppText style={styles.letExpertKnowText}>
            {isQuestionnaireCompleted ? 'View Your Answers  ≫' : 'let Expert know about you  ≫'}
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addCalendarBtn}
          activeOpacity={0.85}
          onPress={handleAddToCalendar}
        >
          <CalendarIconSvg width={16} height={16} color={theme.colors.purple} />
          <AppText style={styles.addCalendarText}>Add to Calendar</AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.goToHomeBtn}
          activeOpacity={0.85}
          onPress={handleGoToHome}
        >
          <AppText style={styles.goToHomeText}>Go to Home</AppText>
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
};

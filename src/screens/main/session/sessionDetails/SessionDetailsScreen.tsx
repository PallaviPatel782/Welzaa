import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { ScreenWrapper } from '../../../../components/layout';
import { AppHeader, AppText, AppModal, AppButton } from '../../../../components/common';
import {
  DoctorSummaryCard,
  SessionGridDetails,
  SessionGoalsSection,
  RescheduleNotAllowedModal,
  CancelNotAllowedModal,
} from '../../../../components/session';
import { theme } from '../../../../config/theme';
import { ENV } from '../../../../config/env';
import { addSessionToCalendar } from '../../../../utils/calendarHelper';
import { shareInvoiceAsPdf } from '../../../../utils/invoicePdfHelper';
import {
  useSessionDetailQuery,
  useJoinBookingMutation,
} from '../../../../hooks';
import { queryKeys } from '../../../../hooks/queries/queryKeys';
import { bookingService } from '../../../../services/bookingService';
import { showApiToast, getErrorMessage, showAppAlert } from '../../../../utils/error';
import { useCallStore, hasSessionBeenJoined } from '../../../../store/useCallStore';
import { InvoiceData } from '../../../../types/api/bookingTypes';
import { Linking } from 'react-native';

import CalendarIconSvg from '../../../../assets/icons/calendarIcon.svg';
import ClockIconSvg from '../../../../assets/icons/clockIcon.svg';
import VideoIconSvg from '../../../../assets/icons/videoIcon.svg';
import CreditCardIconSvg from '../../../../assets/icons/creditCardIcon.svg';
import DocumentIconSvg from '../../../../assets/icons/documentIcon.svg';
import EditIconSvg from '../../../../assets/icons/Edit.svg';
import DownloadIconSvg from '../../../../assets/icons/downloadIcon.svg';
import CancelSvg from '../../../../assets/icons/cancel.svg';
import NoteSvg from '../../../../assets/icons/note.svg';
import InfoIconSvg from '../../../../assets/icons/infoIcon.svg';
import { styles } from './styles';

export const SessionDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const queryClient = useQueryClient();

  const routeSession = route.params?.session;
  const initialSession = useMemo(() => routeSession || {}, [routeSession]);

  const sessionId: string =
    initialSession.id ||
    initialSession._id ||
    initialSession.bookingId ||
    '';

  const isInitialInstant =
    initialSession.bookingType === 'instant' ||
    (initialSession as any).isInstant ||
    (initialSession as any).sessionType === 'instant';

  const [isPollingActive, setIsPollingActive] = useState<boolean>(
    Boolean(sessionId && isInitialInstant),
  );

  const { data: detailResponse, isLoading: isDetailLoading, refetch: refetchDetail } = useSessionDetailQuery(
    sessionId,
    Boolean(sessionId),
    isPollingActive ? 4000 : false,
  );

  useFocusEffect(
    useCallback(() => {
      if (sessionId) {
        refetchDetail();
      }
    }, [sessionId, refetchDetail]),
  );

  const detail = detailResponse?.data;
  const session = useMemo(() => ({
    ...initialSession,
    ...detail,
  }), [initialSession, detail]);

  const status = String(session.status || 'upcoming').toLowerCase().trim();
  const statusLabelLower = String(session.statusLabel || '').toLowerCase().trim();
  const review = session.review;
  const isCompletedStatus =
    status === 'completed' ||
    status === 'ended' ||
    status === 'finished' ||
    status === 'closed' ||
    statusLabelLower === 'completed' ||
    Boolean(session.completedAt) ||
    Boolean(review);
  const isCancelledStatus = status === 'cancelled' || status === 'canceled';
  const isMissedStatus =
    status === 'missed' ||
    statusLabelLower.includes('missed') ||
    statusLabelLower.includes('not attended');
  const isOngoingStatus =
    status === 'ongoing' ||
    status === 'in_progress' ||
    status === 'active' ||
    status === 'live';
  const bookingType = session.bookingType || (session as any).isInstant ? 'instant' : 'scheduled';
  const isInstant = bookingType === 'instant';
  const joinedSessionIds = useCallStore((s) => s.joinedSessionIds);
  const isRejoinSession = hasSessionBeenJoined(session, joinedSessionIds);

  const timer = (detail as any)?.timer || (session as any)?.timer;
  const timerPhase = timer?.phase;
  const totalSeconds = timer?.totalSeconds ?? (timerPhase === 'join' ? 300 : 180);

  const getInitialSeconds = (): number => {
    if (typeof timer?.secondsLeft === 'number') {
      return Math.max(0, timer.secondsLeft);
    }
    if (session.acceptBy && (status === 'pending' || timerPhase === 'waiting_for_expert')) {
      try {
        const acceptTime = new Date(session.acceptBy).getTime();
        const diff = Math.floor((acceptTime - Date.now()) / 1000);
        return Math.max(0, diff);
      } catch {
        return 180;
      }
    }
    return timerPhase === 'join' ? 300 : 180;
  };

  const [secondsLeft, setSecondsLeft] = useState<number>(getInitialSeconds);

  useEffect(() => {
    if (typeof timer?.secondsLeft === 'number') {
      setSecondsLeft(Math.max(0, timer.secondsLeft));
    }
  }, [timer?.secondsLeft]);

  useEffect(() => {
    if (isCompletedStatus || isCancelledStatus || isMissedStatus) {
      setIsPollingActive(false);
      return;
    }

    const shouldPoll =
      isOngoingStatus ||
      (isInstant &&
        (status === 'pending' ||
          status === 'searching' ||
          timerPhase === 'waiting_for_expert' ||
          timerPhase === 'join'));

    setIsPollingActive(shouldPoll);
  }, [
    isCompletedStatus,
    isCancelledStatus,
    isMissedStatus,
    isOngoingStatus,
    isInstant,
    status,
    timerPhase,
  ]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft]);

  const formattedTimer = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  const timerRatio = useMemo(() => {
    if (totalSeconds <= 0) return 0;
    return Math.max(0, Math.min(1, secondsLeft / totalSeconds));
  }, [secondsLeft, totalSeconds]);

  const displayAmountPaid = useMemo(() => {
    const formatAmtVal = (numVal: number) =>
      Number.isInteger(numVal) ? String(numVal) : numVal.toFixed(2);
    const isOrgCredit =
      (session as any)?.paymentMethod === 'org_credits' ||
      Boolean((session as any)?.isOrgCreditBooking) ||
      Number((session as any)?.creditsUsed ?? (session as any)?.creditUsed ?? 0) > 0;
    if (isOrgCredit) {
      const credits = Number(
        (session as any)?.creditsUsed ?? (session as any)?.creditUsed ?? 1,
      );
      return `${credits} Credit`;
    }
    const amt = session?.amountPaid ?? session?.amount;
    if (typeof amt === 'object' && amt !== null) {
      const val = amt.finalAmount ?? amt.paid ?? amt.original;
      const gstVal = amt.gstAmount ?? amt.gst ?? amt.tax ?? amt.taxAmount;
      if (val !== undefined && val !== null) {
        const numVal = Number(val);
        const formattedVal = Number.isFinite(numVal) ? formatAmtVal(numVal) : String(val);
        const numGst = Number(gstVal);
        return Number.isFinite(numGst) && numGst > 0
          ? `₹${formattedVal} (incl. ₹${formatAmtVal(numGst)} GST)`
          : `₹${formattedVal}`;
      }
      return '';
    }
    if (amt !== undefined && amt !== null) {
      const strAmt = String(amt);
      if (strAmt.toLowerCase().includes('credit')) {
        return strAmt;
      }
      return strAmt.startsWith('₹') ? strAmt : `₹${strAmt}`;
    }
    return '';
  }, [session]);

  const displayBookingCode = useMemo(() => {
    return (
      session.bookingCode ||
      detail?.bookingCode ||
      (session as any).code ||
      (detail as any)?.code ||
      (session as any).booking_code ||
      (session.bookingId && !/^[0-9a-fA-F]{24}$/.test(session.bookingId) ? session.bookingId : '') ||
      `WZ${String(sessionId || session.id || session._id || '1012').slice(-4).toUpperCase()}`
    );
  }, [session, detail, sessionId]);

  const canJoin = session.canJoin === true;
  const canCancel = session.canCancel !== false;
  const canReschedule = session.canReschedule !== false;
  const joinMessage = session.joinMessage || '';
  const refundPreview = session.refundPreview || session.refundIfCancelledNow;
  const expertSummary = session.expertSummary || session.summary;

  const cancellationData = session.cancellation;
  const cancelledAtFormatted = useMemo(() => {
    const rawAt = cancellationData?.at || session.cancelledDate || session.cancelledAt;
    if (!rawAt) return '';
    try {
      const d = new Date(rawAt);
      if (isNaN(d.getTime())) return String(rawAt);
      const datePart = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `${datePart} at ${timePart}`;
    } catch {
      return String(rawAt);
    }
  }, [cancellationData?.at, session.cancelledDate, session.cancelledAt]);

  const cancelledByText = useMemo(() => {
    const by = (cancellationData?.by || '').toLowerCase();
    if (by === 'system') return 'Automatically cancelled by system';
    if (by === 'expert') return 'Cancelled by expert';
    if (by === 'customer' || by === 'user') return 'Cancelled by you';
    return '';
  }, [cancellationData?.by]);

  const cancellationReason =
    cancellationData?.reason ||
    session.cancelReason ||
    'Session Cancelled';

  const cancellationSubtext = useMemo(() => {
    if (cancellationData?.additionalNote) return cancellationData.additionalNote;
    if (session.cancelReasonSubtext) return session.cancelReasonSubtext;
    if (cancellationData?.by === 'system') {
      return 'The expert did not accept the request within the waiting time.';
    }
    return '';
  }, [cancellationData?.additionalNote, cancellationData?.by, session.cancelReasonSubtext]);

  const refundAmount =
    cancellationData?.refundAmount ??
    session.amount?.refunded ??
    0;

  const isRefunded =
    session.amount?.status === 'refunded' ||
    refundAmount > 0;

  const joinMutation = useJoinBookingMutation();
  const [isJoining, setIsJoining] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [isDownloadingInvoice, setIsDownloadingInvoice] = useState(false);
  const [showRescheduleNotAllowedModal, setShowRescheduleNotAllowedModal] = useState(false);
  const [showCancelNotAllowedModal, setShowCancelNotAllowedModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const getCleanSession = () => {
    const { ...rest } = session;
    return rest;
  };

  const handleJoinSession = async () => {
    if (!canJoin) {
      showAppAlert(
        'Session Not Ready',
        joinMessage || 'You can join 5 minutes before the scheduled start time.',
      );
      return;
    }

    if (isJoining) return;
    setIsJoining(true);

    try {
      const res = await joinMutation.mutateAsync(sessionId);
      setIsJoining(false);

      const joinData = (res?.data || {}) as any;
      const roomId = joinData.roomId || `room_${sessionId}`;
      const channel = joinData.channel || session.channel || 'video';
      const token = joinData.token || joinData.livekitToken || joinData.accessToken;
      const wsUrl = joinData.wsUrl || joinData.serverUrl || ENV.LIVEKIT_WS_URL;

      if (channel === 'chat') {
        navigation.navigate('SessionChat', {
          bookingId: sessionId,
          session: {
            ...getCleanSession(),
            roomId,
            channel,
          },
        });
        return;
      }

      navigation.navigate('JoinSession', {
        session: {
          ...getCleanSession(),
          roomId,
          channel,
          token,
          wsUrl,
          serverUrl: wsUrl,
        },
      });
    } catch (err: any) {
      setIsJoining(false);
      const msg = getErrorMessage(err);
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.detail(sessionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.list() });

      const isEnded =
        msg.toLowerCase().includes('ended') ||
        msg.toLowerCase().includes('completed') ||
        msg.toLowerCase().includes('missed') ||
        msg.toLowerCase().includes('cancel') ||
        msg.toLowerCase().includes('expire');

      showAppAlert(
        isEnded ? 'Session Ended' : 'Unable to Join',
        msg || joinMessage || 'Session room opens 5 minutes before the scheduled time.',
      );
    }
  };

  const handleDownloadInvoice = async () => {
    if (isDownloadingInvoice) return;
    setIsDownloadingInvoice(true);

    try {
      const res = await bookingService.getInvoice(sessionId);
      setIsDownloadingInvoice(false);
      if (res?.data) {
        setInvoiceData(res.data);
        setIsInvoiceModalVisible(true);
      }
    } catch (err: any) {
      setIsDownloadingInvoice(false);
      const amt = typeof session?.amount === 'object' && session?.amount !== null
        ? session.amount
        : null;
      const paidVal = Number(amt?.paid ?? 0);
      if (amt && paidVal > 0) {
        const original = Number(amt.original ?? paidVal);
        const discount = Number(amt.discount ?? 0);
        const taxable = Number(amt.taxable ?? 0);
        const gstPercent = Number(amt.gstPercent ?? 0);
        const gstAmount = Number(amt.gstAmount ?? 0);
        const finalAmount = Number(amt.finalAmount ?? paidVal);
        const isGstInclusive =
          gstAmount > 0 &&
          taxable > 0 &&
          Math.abs(taxable + gstAmount - finalAmount) < 0.5 &&
          Math.abs(original - discount - finalAmount) < 0.5;
        const lines: Array<{ label: string; amount: number }> = isGstInclusive
          ? [
            {
              label: `${session.durationMinutes || 15} minute session`,
              amount: original,
            },
            ...(discount > 0 ? [{ label: 'Discount', amount: -discount }] : []),
            {
              label: `Taxable value`,
              amount: taxable,
            },
            {
              label:
                gstPercent > 0 ? `GST (${gstPercent}% included)` : 'GST (included)',
              amount: gstAmount,
            },
          ]
          : [
            {
              label: `${session.durationMinutes || 15} minute session`,
              amount: original,
            },
            ...(discount > 0 ? [{ label: 'Discount', amount: -discount }] : []),
            ...(gstAmount > 0
              ? [
                {
                  label: gstPercent > 0 ? `GST (${gstPercent}%)` : 'GST',
                  amount: gstAmount,
                },
              ]
              : []),
          ];
        setInvoiceData({
          invoiceNumber: displayBookingCode,
          price: original,
          discount,
          taxableAmount: taxable,
          gstPercent,
          gstAmount,
          finalAmount,
          total: paidVal,
          refunded: Number(amt.refunded ?? 0),
          paymentStatus: 'paid',
          lines,
        });
        setIsInvoiceModalVisible(true);
        return;
      }
      showApiToast('error', getErrorMessage(err, 'Failed to fetch invoice.'));
    }
  };

  const formatInvoiceCurrency = (val: number) => {
    const rounded = Math.round(val * 100) / 100;
    const absStr = Number.isInteger(Math.abs(rounded))
      ? String(Math.abs(rounded))
      : Math.abs(rounded).toFixed(2);
    return rounded < 0 ? `-₹${absStr}` : `₹${absStr}`;
  };

  const invoiceLineItems = useMemo(() => {
    if (!invoiceData) return [];
    const gstVal = Number(invoiceData.gstAmount ?? invoiceData.tax ?? 0);
    if (Array.isArray(invoiceData.lines) && invoiceData.lines.length > 0) {
      return invoiceData.lines.filter((line) => {
        if (gstVal <= 0 && /gst|tax/i.test(line.label || '')) {
          return false;
        }
        return true;
      });
    }
    const items: Array<{ label: string; amount: number }> = [];
    const basePrice = Number(invoiceData.price ?? invoiceData.amount ?? 0);
    items.push({
      label: invoiceData.serviceName || `${session.durationMinutes || 15} minute session`,
      amount: basePrice,
    });
    const disc = Number(invoiceData.discount ?? 0);
    if (disc > 0) {
      items.push({ label: 'Discount', amount: -disc });
    }
    if (gstVal > 0) {
      const pct = Number(invoiceData.gstPercent ?? 0);
      items.push({
        label: pct > 0 ? `GST (${pct}%)` : 'GST',
        amount: gstVal,
      });
    }
    return items;
  }, [invoiceData, session.durationMinutes]);

  const handleShareInvoice = async () => {
    if (!invoiceData) return;
    const invNum = invoiceData.invoiceNumber || invoiceData.invoiceId || displayBookingCode;
    const totalAmt = formatInvoiceCurrency(
      Number(invoiceData.total ?? invoiceData.finalAmount ?? invoiceData.amount ?? 0),
    );
    const expertName =
      invoiceData.expertName || session.doctorName || session.expert?.name || 'Welzaa Expert';
    const refundedVal = Number(invoiceData.refunded ?? 0);

    try {
      await shareInvoiceAsPdf({
        invoiceNumber: String(invNum),
        bookingId: displayBookingCode,
        expertName,
        category: session.categoryName || session.category || session.specialty || '',
        date: session.date ? String(session.date) : '',
        time: session.startTime || session.time || '',
        duration: session.durationMinutes
          ? `${session.durationMinutes} mins`
          : session.duration
            ? String(session.duration)
            : '',
        paymentMethod: invoiceData.paymentMethod || '',
        paymentStatus: String(invoiceData.paymentStatus || 'PAID').toUpperCase(),
        totalFormatted: totalAmt,
        refundedFormatted: refundedVal > 0 ? formatInvoiceCurrency(refundedVal) : '',
        pdfUrl: invoiceData.downloadUrl || invoiceData.pdfUrl,
        lines: invoiceLineItems.map((line) => {
          const val = Number(line.amount ?? 0);
          return {
            label: line.label,
            amountFormatted: formatInvoiceCurrency(val),
            isNegative: val < 0,
          };
        }),
      });
    } catch (err: any) {
      showApiToast('error', getErrorMessage(err, 'Unable to share invoice PDF.'));
    }
  };

  const handleLeaveReview = () => {
    navigation.navigate('LeaveReview', {
      session: getCleanSession(),
      expert: session.expert,
    });
  };

  return (
    <ScreenWrapper backgroundColor={theme.colors.bgLight} edges={['top', 'left', 'right', 'bottom']}>
      <AppHeader
        title="Session"
        onBackPress={() => navigation.goBack()}
        backgroundColor={theme.colors.bgLight}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={async () => {
              if (!sessionId) return;
              setIsManualRefreshing(true);
              try {
                await refetchDetail();
              } finally {
                setIsManualRefreshing(false);
              }
            }}
            colors={[theme.colors.purple]}
            tintColor={theme.colors.purple}
          />
        }
      >
        <View style={styles.card}>
          <DoctorSummaryCard
            doctorName={session.expert?.name || session.doctorName || 'Expert'}
            specialty={session.expert?.professionalTitle || session.specialty || ''}
            AvatarComponent={session.AvatarComponent}
            profileImage={session.expert?.profileImage || session.profileImage || null}
            rightElement={
              isCompletedStatus ? (
                <TouchableOpacity
                  style={styles.downloadInvoiceBtn}
                  activeOpacity={0.8}
                  onPress={handleDownloadInvoice}
                  disabled={isDownloadingInvoice}
                >
                  {isDownloadingInvoice ? (
                    <ActivityIndicator size="small" color={theme.colors.pureBlack} />
                  ) : (
                    <>
                      <AppText style={styles.downloadInvoiceText}>Invoice</AppText>
                      <DownloadIconSvg width={12} height={12} color={theme.colors.black} />
                    </>
                  )}
                </TouchableOpacity>
              ) : (status === 'upcoming' || status === 'accepted' || status === 'confirmed' || isOngoingStatus) ? (
                <View style={styles.statusBadge}>
                  <AppText style={styles.statusText}>{session.statusLabel || 'Upcoming'}</AppText>
                </View>
              ) : (status === 'pending' || session.searchStatus === 'searching') ? (
                <View style={styles.pendingStatusBadge}>
                  <AppText style={styles.pendingStatusText}>{session.statusLabel || 'Waiting for Expert'}</AppText>
                </View>
              ) : isCancelledStatus ? (
                <View style={styles.cancelledStatusBadge}>
                  <AppText style={styles.cancelledStatusText}>{session.statusLabel || 'Cancelled'}</AppText>
                </View>
              ) : isMissedStatus ? (
                <View style={styles.missedStatusBadge}>
                  <AppText style={styles.missedStatusText}>{session.statusLabel || 'Not attended'}</AppText>
                </View>
              ) : null
            }
          />

          {isDetailLoading && (
            <ActivityIndicator size="small" color={theme.colors.purple} style={{ marginVertical: 8 }} />
          )}

          {isMissedStatus ? (
            <>
              <SessionGridDetails
                dateTime={session.date ? (session.startTime ? `${session.date} ${session.startTime}` : session.date) : (session.dateTime || '')}
                duration={session.durationMinutes ? `${session.durationMinutes} min` : session.duration}
                mode={session.sessionType || session.mode || 'Online Session'}
              />

              <View style={styles.missedAlertBox}>
                <View style={styles.missedAlertTitleRow}>
                  <InfoIconSvg width={18} height={18} color={theme.colors.moodConfusedText} />
                  <AppText style={styles.missedAlertTitle}>Session Missed</AppText>
                </View>
                <AppText style={styles.missedAlertMessage}>
                  {session.missed?.message || session.missedMessage || 'You missed this scheduled session.'}
                </AppText>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailsList}>
                <View style={styles.detailRow}>
                  <View style={styles.leftLabelGroup}>
                    <CreditCardIconSvg width={16} height={16} color={theme.colors.navy} />
                    <AppText style={styles.detailLabel}>Amount Paid</AppText>
                  </View>
                  <AppText style={styles.detailValue}>{displayAmountPaid}</AppText>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.leftLabelGroup}>
                    <DocumentIconSvg width={16} height={16} color={theme.colors.navy} />
                    <AppText style={styles.detailLabel}>Booking ID</AppText>
                  </View>
                  <AppText style={styles.detailValue}>{displayBookingCode}</AppText>
                </View>
              </View>
            </>
          ) : isCompletedStatus ? (
            <>
              <SessionGridDetails
                dateTime={session.date ? (session.startTime ? `${session.date} ${session.startTime}` : session.date) : (session.dateTime || '')}
                duration={session.durationMinutes ? `${session.durationMinutes} min` : session.duration}
                mode={session.sessionType || session.mode || 'Online Session'}
              />

              <View style={styles.summaryBox}>
                <EditIconSvg width={18} height={18} color={theme.colors.ochreText} style={styles.noteIcon} />
                <View style={styles.summaryContent}>
                  <AppText style={styles.summaryTitle}>Session Summary</AppText>
                  <AppText style={styles.summaryText}>
                    {expertSummary || 'No summary available yet for this session.'}
                  </AppText>
                </View>
              </View>

              {session.goals && session.goals.length > 0 ? (
                <SessionGoalsSection goals={session.goals} />
              ) : null}

              {review ? (
                <View style={styles.reviewCard}>
                  <View style={styles.reviewHeaderRow}>
                    <AppText style={styles.summaryTitle}>Your Review</AppText>
                    <AppText style={styles.reviewRatingText}>★ {review.rating}/5</AppText>
                  </View>
                  {review.comment ? (
                    <AppText style={styles.reviewCommentText}>{review.comment}</AppText>
                  ) : null}
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.reviewButton}
                  activeOpacity={0.85}
                  onPress={handleLeaveReview}
                >
                  <AppText style={styles.reviewButtonText}>Write Session Review</AppText>
                </TouchableOpacity>
              )}
            </>
          ) : isCancelledStatus ? (
            <>
              <SessionGridDetails
                dateTime={session.date ? (session.startTime ? `${session.date} ${session.startTime}` : session.date) : (session.dateTime || '')}
                duration={session.durationMinutes ? `${session.durationMinutes} min` : session.duration}
                mode={session.bookingType === 'instant' ? 'Instant Session' : (session.sessionType || session.mode || 'Online Session')}
              />

              <View style={styles.cancelledAlertBox}>
                <AppText style={styles.cancelledAlertTitle}>Session Cancelled</AppText>
                <AppText style={styles.cancelledAlertSubtext}>
                  {cancelledAtFormatted && cancelledByText
                    ? `This session was ${cancelledByText.toLowerCase()} on ${cancelledAtFormatted}.`
                    : cancelledAtFormatted
                      ? `This session was cancelled on ${cancelledAtFormatted}.`
                      : cancelledByText
                        ? `This session was ${cancelledByText.toLowerCase()}.`
                        : 'This session was cancelled.'}
                </AppText>
              </View>

              <View style={styles.reasonHeaderRow}>
                <CancelSvg width={18} height={18} style={{ marginTop: 2 }} />
                <View>
                  <AppText style={styles.reasonHeaderTitle}>Reason for Cancellation</AppText>
                  <AppText style={styles.reasonHeaderSubtitle}>Selected reason for canceling session.</AppText>
                </View>
              </View>

              <View style={styles.reasonCardBox}>
                <View style={styles.reasonIconBox}>
                  <CalendarIconSvg width={18} height={18} />
                </View>
                <View style={styles.reasonTextCol}>
                  <AppText style={styles.reasonTitle}>
                    {cancellationReason}
                  </AppText>
                  {cancellationSubtext ? (
                    <AppText style={styles.reasonSubtext}>
                      {cancellationSubtext}
                    </AppText>
                  ) : null}
                </View>
              </View>

              {isRefunded && (
                <View style={styles.refundCardBox}>
                  <View style={styles.refundHeaderRow}>
                    <View style={styles.refundIconCircle}>
                      <CreditCardIconSvg width={16} height={16} color={theme.colors.toastSuccessText} />
                    </View>
                    <View style={styles.refundTextCol}>
                      <AppText style={styles.refundTitle}>Refund Status: Refunded</AppText>
                      <AppText style={styles.refundSubtext}>
                        {(session as any)?.paymentMethod === 'org_credits' ||
                          Boolean((session as any)?.isOrgCreditBooking)
                          ? `${refundAmount || 1} Credit has been credited back to your organization pool.`
                          : `Full refund of ₹${refundAmount} has been credited back to your Welzaa Wallet.`}
                      </AppText>
                    </View>
                    <View style={styles.refundPill}>
                      <AppText style={styles.refundPillText}>₹{refundAmount}</AppText>
                    </View>
                  </View>
                </View>
              )}

              <View style={styles.cancelledMetaRow}>
                <View style={styles.cancelledMetaItem}>
                  <AppText style={styles.cancelledMetaLabel}>Booking ID</AppText>
                  <AppText style={styles.cancelledMetaValue} numberOfLines={1}>
                    {displayBookingCode}
                  </AppText>
                </View>
                <View style={styles.cancelledMetaItem}>
                  <AppText style={styles.cancelledMetaLabel}>Amount Paid</AppText>
                  <AppText style={styles.cancelledMetaValue}>
                    {displayAmountPaid || `₹${session.amount?.paid ?? 0}`}
                  </AppText>
                </View>
                <View style={styles.cancelledMetaItem}>
                  <AppText style={styles.cancelledMetaLabel}>Refund</AppText>
                  <AppText style={[styles.cancelledMetaValue, { color: theme.colors.moodHappyText }]}>
                    {refundAmount > 0 ? `₹${refundAmount}` : '₹0'}
                  </AppText>
                </View>
              </View>

              {session.additionalNote ? (
                <>
                  <View style={styles.reasonHeaderRow}>
                    <NoteSvg width={18} height={18} style={{ marginTop: 2 }} />
                    <View>
                      <AppText style={styles.reasonHeaderTitle}>Additional Note</AppText>
                      <AppText style={styles.reasonHeaderSubtitle}>Message for counselor.</AppText>
                    </View>
                  </View>

                  <View style={styles.noteDisplayContainer}>
                    <AppText style={styles.noteDisplayText}>
                      {session.additionalNote}
                    </AppText>
                  </View>
                </>
              ) : null}
            </>
          ) : (
            <>
              <View style={styles.divider} />

              <View style={styles.detailsList}>
                <View style={styles.detailRow}>
                  <View style={styles.leftLabelGroup}>
                    <CalendarIconSvg width={16} height={16} color={theme.colors.navy} />
                    <AppText style={styles.detailLabel}>Date & Time</AppText>
                  </View>
                  <AppText style={styles.detailValue}>
                    {session.date
                      ? (session.startTime ? `${session.date} ${session.startTime}` : session.date)
                      : (session.dateTime || '')}
                  </AppText>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.leftLabelGroup}>
                    <ClockIconSvg width={16} height={16} color={theme.colors.navy} />
                    <AppText style={styles.detailLabel}>Duration</AppText>
                  </View>
                  <AppText style={styles.detailValue}>
                    {session.durationMinutes ? `${session.durationMinutes} Minutes` : (session.duration || '')}
                  </AppText>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.leftLabelGroup}>
                    <VideoIconSvg width={16} height={16} color={theme.colors.navy} />
                    <AppText style={styles.detailLabel}>Mode</AppText>
                  </View>
                  <AppText style={styles.detailValue}>{session.mode || session.sessionType || 'Online Session'}</AppText>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.leftLabelGroup}>
                    <CreditCardIconSvg width={16} height={16} color={theme.colors.navy} />
                    <AppText style={styles.detailLabel}>Amount Paid</AppText>
                  </View>
                  <AppText style={styles.detailValue}>{displayAmountPaid}</AppText>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.leftLabelGroup}>
                    <DocumentIconSvg width={16} height={16} color={theme.colors.navy} />
                    <AppText style={styles.detailLabel}>Booking ID</AppText>
                  </View>
                  <AppText style={styles.detailValue}>{displayBookingCode}</AppText>
                </View>
              </View>

              <View style={styles.noteBox}>
                <EditIconSvg width={16} height={16} color={theme.colors.dark} style={styles.noteIcon} />
                <AppText style={styles.noteText}>
                  Amount has been deducted from your wallet/selected payment method.
                </AppText>
              </View>

              {isInstant && (timerPhase === 'waiting_for_expert' || status === 'pending') && (
                <View style={styles.timerCard}>
                  <View style={styles.timerHeaderRow}>
                    <ClockIconSvg width={18} height={18} color={theme.colors.purple} />
                    <AppText style={styles.timerTitle}>Waiting for Expert</AppText>
                  </View>
                  <AppText style={styles.timerSubtitle}>
                    The expert has {Math.round(totalSeconds / 60)} minutes to accept your request. Please stay on this screen.
                  </AppText>

                  <View style={styles.timerCircleContainer}>
                    <AppText style={styles.timerCountdownText}>{formattedTimer}</AppText>
                    <AppText style={styles.timerTotalText}>{totalSeconds}s total</AppText>
                  </View>

                  <View style={styles.timerProgressTrack}>
                    <View
                      style={[
                        styles.timerProgressFill,
                        { width: `${Math.round(timerRatio * 100)}%` },
                      ]}
                    />
                  </View>
                </View>
              )}

              {isInstant && (timerPhase === 'join' || (canJoin && (status === 'accepted' || status === 'confirmed'))) && (
                <View style={styles.joinCountdownCard}>
                  <AppText style={styles.joinCountdownTitle}>Expert Accepted! Session Ready</AppText>
                  <AppText style={styles.joinCountdownSubtitle}>
                    The expert is ready. You have 5 minutes to join the consultation room.
                  </AppText>

                  <View style={styles.joinBadgeLarge}>
                    <ClockIconSvg width={16} height={16} color={theme.colors.moodHappyText} />
                    <AppText style={styles.joinBadgeLargeText}>
                      {secondsLeft > 0 ? `Time Left: ${formattedTimer}` : 'Window Closing'}
                    </AppText>
                  </View>
                </View>
              )}

              {((isInstant && !canJoin && (secondsLeft <= 0 || joinMessage.toLowerCase().includes('ended') || joinMessage.toLowerCase().includes('expire'))) ||
                (status === 'missed')) && (
                  <View style={styles.notAttendedCard}>
                    <View style={styles.notAttendedTitleRow}>
                      <InfoIconSvg width={18} height={18} color={theme.colors.toastWarningText} />
                      <AppText style={styles.notAttendedTitle}>Session Not Attended</AppText>
                    </View>
                    <AppText style={styles.notAttendedMessage}>
                      {joinMessage || 'The 5-minute joining window has expired. The session has ended.'}
                    </AppText>
                    <TouchableOpacity
                      style={styles.historyBtn}
                      activeOpacity={0.85}
                      onPress={() => {
                        queryClient.invalidateQueries({ queryKey: queryKeys.sessions.list() });
                        navigation.navigate('Main', { screen: 'Session' });
                      }}
                    >
                      <AppText style={styles.historyBtnText}>View Session History</AppText>
                    </TouchableOpacity>
                  </View>
                )}

              {Boolean(joinMessage && !canJoin && !isInstant) && (
                <View style={styles.joinMessageBanner}>
                  <InfoIconSvg width={14} height={14} color={theme.colors.toastInfoText} />
                  <AppText style={styles.joinMessageText}>{joinMessage}</AppText>
                </View>
              )}

              <View style={styles.buttonRow}>
                {canJoin && (
                  <TouchableOpacity
                    style={styles.joinButton}
                    activeOpacity={0.85}
                    onPress={handleJoinSession}
                    disabled={isJoining}
                  >
                    {isJoining ? (
                      <ActivityIndicator size="small" color={theme.colors.white} />
                    ) : (
                      <AppText style={styles.joinButtonText}>
                        {isRejoinSession
                          ? 'Rejoin Session'
                          : isInstant
                            ? 'Join Now'
                            : 'Join Session'}
                      </AppText>
                    )}
                  </TouchableOpacity>
                )}

                {!isOngoingStatus && timerPhase !== 'ended' && canReschedule && (
                  <TouchableOpacity
                    style={styles.outlinedButton}
                    activeOpacity={0.8}
                    onPress={() => {
                      navigation.navigate('RescheduleSession', {
                        session: getCleanSession(),
                        isEligible: true,
                      });
                    }}
                  >
                    <AppText style={styles.outlinedButtonText}>Reschedule</AppText>
                  </TouchableOpacity>
                )}

                {!isOngoingStatus && timerPhase !== 'ended' && canCancel && (
                  <TouchableOpacity
                    style={styles.outlinedButton}
                    activeOpacity={0.8}
                    onPress={() => {
                      navigation.navigate('CancelSession', {
                        session: getCleanSession(),
                        isEligible: true,
                        refundPreview,
                      });
                    }}
                  >
                    <AppText style={styles.outlinedButtonText}>Cancel Session</AppText>
                  </TouchableOpacity>
                )}
              </View>

              {!isOngoingStatus &&
                timerPhase !== 'ended' &&
                status !== 'completed' &&
                status !== 'cancelled' &&
                status !== 'missed' && (
                  <TouchableOpacity
                    style={styles.addCalendarButton}
                    activeOpacity={0.85}
                    onPress={() =>
                      addSessionToCalendar({
                        expertName: session.doctorName || session.expert?.name || 'Welzaa Expert',
                        category: session.specialty || session.category || session.categoryName,
                        date: session.date,
                        startTime: session.startTime,
                        scheduledAt: session.scheduledAt,
                        dateTime: session.dateTime,
                        durationMinutes: Number(session.durationMinutes || 15),
                        mode: session.mode || session.sessionType || 'Online Session',
                        bookingId: displayBookingCode,
                      })
                    }
                  >
                    <CalendarIconSvg width={16} height={16} color={theme.colors.purple} />
                    <AppText style={styles.addCalendarButtonText}>Add to Calendar</AppText>
                  </TouchableOpacity>
                )}
            </>
          )}
        </View>
      </ScrollView>

      <RescheduleNotAllowedModal
        visible={showRescheduleNotAllowedModal}
        onClose={() => setShowRescheduleNotAllowedModal(false)}
        session={session}
        message={session?.rescheduleMessage}
      />

      <CancelNotAllowedModal
        visible={showCancelNotAllowedModal}
        onClose={() => setShowCancelNotAllowedModal(false)}
        session={session}
        message={session?.cancelMessage}
      />

      <AppModal
        visible={isInvoiceModalVisible}
        onClose={() => setIsInvoiceModalVisible(false)}
        title="Invoice Details"
        footer={
          <View style={styles.invoiceFooterRow}>
            <AppButton
              title="Share"
              variant="outline"
              onPress={handleShareInvoice}
              style={styles.invoiceHalfBtn}
            />
            {Boolean(invoiceData?.downloadUrl || invoiceData?.pdfUrl) && (
              <AppButton
                title="PDF"
                variant="outline"
                onPress={() => {
                  const url = invoiceData?.downloadUrl || invoiceData?.pdfUrl;
                  if (url) {
                    Linking.openURL(url).catch(() => {
                      showApiToast('error', 'Unable to open invoice link.');
                    });
                  }
                }}
                style={styles.invoiceHalfBtn}
              />
            )}
            <AppButton
              title="Done"
              variant="primary"
              onPress={() => setIsInvoiceModalVisible(false)}
              style={styles.invoiceHalfBtn}
            />
          </View>
        }
      >
        {invoiceData && (
          <View>
            <View style={styles.invoiceTopCard}>
              <View>
                <AppText style={styles.invoiceNumLabel}>Invoice Number</AppText>
                <AppText style={styles.invoiceNumValue}>
                  #{invoiceData.invoiceNumber || invoiceData.invoiceId || displayBookingCode}
                </AppText>
              </View>
              <View style={styles.invoiceStatusPill}>
                <AppText style={styles.invoiceStatusText}>
                  {String(invoiceData.paymentStatus || 'Paid').toUpperCase()}
                </AppText>
              </View>
            </View>

            <View style={styles.invoiceLinesCard}>
              {invoiceLineItems.map((line, idx) => (
                <View key={`${line.label}_${idx}`} style={styles.invoiceLineRow}>
                  <AppText style={styles.invoiceLineLabel}>{line.label}</AppText>
                  <AppText
                    style={[
                      styles.invoiceLineValue,
                      line.amount < 0 && styles.invoiceDiscountValue,
                    ]}
                  >
                    {formatInvoiceCurrency(Number(line.amount ?? 0))}
                  </AppText>
                </View>
              ))}

              <View style={styles.invoiceDivider} />

              <View style={styles.invoiceTotalRow}>
                <AppText style={styles.invoiceTotalLabel}>Total Paid</AppText>
                <AppText style={styles.invoiceTotalValue}>
                  {formatInvoiceCurrency(
                    Number(invoiceData.total ?? invoiceData.finalAmount ?? invoiceData.amount ?? 0),
                  )}
                </AppText>
              </View>
            </View>

            {Boolean(invoiceData.paymentMethod) && (
              <View style={styles.invoiceMetaRow}>
                <AppText style={styles.invoiceMetaLabel}>Payment Method</AppText>
                <AppText style={styles.invoiceMetaValue}>{invoiceData.paymentMethod}</AppText>
              </View>
            )}

            {Number(invoiceData.refunded ?? 0) > 0 && (
              <View style={styles.invoiceMetaRow}>
                <AppText style={styles.invoiceMetaLabel}>Refunded Amount</AppText>
                <AppText style={styles.invoiceDiscountValue}>
                  {formatInvoiceCurrency(Number(invoiceData.refunded))}
                </AppText>
              </View>
            )}
          </View>
        )}
      </AppModal>
    </ScreenWrapper>
  );
};
